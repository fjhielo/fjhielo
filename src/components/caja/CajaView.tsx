"use client";

import { useOptimistic, useState, useTransition } from "react";
import { MonthSelector } from "./MonthSelector";
import { MonthSummaryCard } from "./MonthSummaryCard";
import { MovementList } from "./MovementList";
import { MovementForm } from "./MovementForm";
import { CajaFab } from "./CajaFab";
import { summarize } from "@/lib/cash/summary";
import { parsePesosToCents } from "@/lib/money";
import {
  createMovement,
  updateMovement,
  deleteMovement,
  type MovementInput,
} from "@/app/caja/actions";
import type { CashMovementDTO, CategoriesByKind, MonthSelection } from "@/lib/cash/types";

type FormState =
  | { mode: "create" }
  | { mode: "edit"; movement: CashMovementDTO }
  | null;

type OptimisticAction =
  | { kind: "upsert"; movement: CashMovementDTO }
  | { kind: "delete"; id: string };

function applyAction(state: CashMovementDTO[], action: OptimisticAction): CashMovementDTO[] {
  if (action.kind === "delete") {
    return state.filter((m) => m.id !== action.id);
  }
  const others = state.filter((m) => m.id !== action.movement.id);
  return [action.movement, ...others].sort((a, b) => b.dateISO.localeCompare(a.dateISO));
}

export function CajaView({
  selection,
  categories,
  movements,
}: {
  selection: MonthSelection;
  categories: CategoriesByKind;
  movements: CashMovementDTO[];
}) {
  const [optimisticMovements, applyOptimistic] = useOptimistic(movements, applyAction);
  const [form, setForm] = useState<FormState>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const summary = summarize(optimisticMovements);

  function openCreate() {
    setError(null);
    setForm({ mode: "create" });
  }

  function openEdit(movement: CashMovementDTO) {
    setError(null);
    setForm({ mode: "edit", movement });
  }

  function closeForm() {
    setForm(null);
    setError(null);
  }

  function buildOptimistic(input: MovementInput, id: string): CashMovementDTO {
    const cents = parsePesosToCents(input.amount) ?? 0;
    const categoryName =
      [...categories.income, ...categories.expense].find((c) => c.id === input.categoryId)?.name ??
      "—";
    const note = input.note && input.note.trim() !== "" ? input.note.trim() : null;
    return {
      id,
      type: input.type,
      categoryId: input.categoryId,
      categoryName,
      amountCents: cents,
      paymentMethod: input.paymentMethod,
      dateISO: new Date(`${input.date}T00:00:00.000Z`).toISOString(),
      note,
    };
  }

  function handleSubmit(input: MovementInput) {
    const editing = form?.mode === "edit" ? form.movement : null;
    const tempId = editing?.id ?? `temp-${Date.now()}`;
    startTransition(async () => {
      applyOptimistic({ kind: "upsert", movement: buildOptimistic(input, tempId) });
      const res = editing
        ? await updateMovement(editing.id, input)
        : await createMovement(input);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setForm(null);
      setError(null);
    });
  }

  function handleDelete() {
    if (!form || form.mode !== "edit") return;
    const id = form.movement.id;
    if (!window.confirm("¿Eliminar este movimiento? No se puede deshacer.")) return;
    startTransition(async () => {
      applyOptimistic({ kind: "delete", id });
      const res = await deleteMovement(id);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setForm(null);
      setError(null);
    });
  }

  return (
    <section>
      <header className="mb-4">
        <h1 className="mb-3 text-2xl font-bold tracking-tight">Caja</h1>
        <MonthSelector selection={selection} />
      </header>

      <div className="space-y-4">
        <MonthSummaryCard summary={summary} />
        <MovementList movements={optimisticMovements} onEdit={openEdit} />
      </div>

      <CajaFab onClick={openCreate} />

      {form && (
        <MovementForm
          key={form.mode === "edit" ? form.movement.id : "create"}
          mode={form.mode}
          categories={categories}
          initial={form.mode === "edit" ? form.movement : undefined}
          pending={pending}
          error={error}
          onSubmit={handleSubmit}
          onDelete={form.mode === "edit" ? handleDelete : undefined}
          onClose={closeForm}
        />
      )}
    </section>
  );
}
