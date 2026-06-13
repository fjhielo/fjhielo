"use client";

import { useState } from "react";
import { MovementType } from "@/generated/prisma/enums";
import type { PaymentMethod } from "@/generated/prisma/enums";
import { PAYMENT_METHOD_OPTIONS } from "@/lib/cash/labels";
import type { CashMovementDTO, CategoriesByKind } from "@/lib/cash/types";
import type { MovementInput } from "@/app/caja/actions";

type Props = {
  mode: "create" | "edit";
  categories: CategoriesByKind;
  initial?: CashMovementDTO;
  pending: boolean;
  error: string | null;
  onSubmit: (input: MovementInput) => void;
  onDelete?: () => void;
  onClose: () => void;
};

/** Pesos legibles desde centavos para precargar el input ("1234,50" / "1234"). */
function centsToInput(cents: number): string {
  const whole = Math.floor(cents / 100);
  const frac = cents % 100;
  return frac === 0 ? String(whole) : `${whole},${String(frac).padStart(2, "0")}`;
}

function todayLocalISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function MovementForm({
  mode,
  categories,
  initial,
  pending,
  error,
  onSubmit,
  onDelete,
  onClose,
}: Props) {
  const [type, setType] = useState<MovementType>(initial?.type ?? MovementType.INCOME);
  const [categoryId, setCategoryId] = useState<string>(initial?.categoryId ?? "");
  const [amount, setAmount] = useState<string>(initial ? centsToInput(initial.amountCents) : "");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initial?.paymentMethod ?? "CASH",
  );
  const [date, setDate] = useState<string>(
    initial ? initial.dateISO.slice(0, 10) : todayLocalISO(),
  );
  const [note, setNote] = useState<string>(initial?.note ?? "");
  const [localError, setLocalError] = useState<string | null>(null);

  const visibleCategories =
    type === MovementType.INCOME ? categories.income : categories.expense;

  function switchType(next: MovementType) {
    if (next === type) return;
    setType(next);
    // Si la categoría elegida no pertenece al nuevo tipo, la limpiamos.
    const stillValid = (next === MovementType.INCOME ? categories.income : categories.expense).some(
      (c) => c.id === categoryId,
    );
    if (!stillValid) setCategoryId("");
  }

  function handleSubmit() {
    if (!categoryId) {
      setLocalError("Elegí una categoría.");
      return;
    }
    if (amount.trim() === "") {
      setLocalError("Ingresá un monto.");
      return;
    }
    setLocalError(null);
    onSubmit({ type, categoryId, amount, paymentMethod, date, note });
  }

  const shownError = localError ?? error;

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Cerrar"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40"
      />

      {/* Panel */}
      <div className="relative mx-auto w-full max-w-md rounded-t-3xl bg-white p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200" />

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight">
            {mode === "edit" ? "Editar movimiento" : "Nuevo movimiento"}
          </h2>
        </div>

        {/* Toggle Ingreso / Egreso */}
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchType(MovementType.INCOME)}
            className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
              type === MovementType.INCOME ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500"
            }`}
          >
            Ingreso
          </button>
          <button
            type="button"
            onClick={() => switchType(MovementType.EXPENSE)}
            className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
              type === MovementType.EXPENSE ? "bg-white text-rose-600 shadow-sm" : "text-slate-500"
            }`}
          >
            Egreso
          </button>
        </div>

        {/* Categorías como chips */}
        <fieldset className="mt-4">
          <legend className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
            Categoría
          </legend>
          <div className="flex flex-wrap gap-2">
            {visibleCategories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategoryId(c.id)}
                aria-pressed={categoryId === c.id}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  categoryId === c.id
                    ? "border-cyan-600 bg-cyan-600 text-white"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Monto */}
        <div className="mt-4">
          <label htmlFor="mv-amount" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Monto (pesos)
          </label>
          <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3 focus-within:border-cyan-500">
            <span className="text-base text-slate-400">$</span>
            <input
              id="mv-amount"
              inputMode="decimal"
              type="text"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              autoComplete="off"
              className="w-full bg-transparent px-2 py-2.5 text-lg font-semibold tabular-nums outline-none"
            />
          </div>
        </div>

        {/* Medio de pago */}
        <fieldset className="mt-4">
          <legend className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
            Medio de pago
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {PAYMENT_METHOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPaymentMethod(opt.value)}
                aria-pressed={paymentMethod === opt.value}
                className={`rounded-xl border py-2 text-sm font-medium transition-colors ${
                  paymentMethod === opt.value
                    ? "border-cyan-600 bg-cyan-50 text-cyan-700"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Fecha */}
        <div className="mt-4">
          <label htmlFor="mv-date" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Fecha
          </label>
          <input
            id="mv-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500"
          />
        </div>

        {/* Nota */}
        <div className="mt-4">
          <label htmlFor="mv-note" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-slate-400">
            Nota (opcional)
          </label>
          <input
            id="mv-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Detalle…"
            maxLength={500}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-cyan-500"
          />
        </div>

        {shownError && <p className="mt-3 text-sm font-medium text-rose-600">{shownError}</p>}

        {/* Acciones */}
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={pending}
            className="flex-1 rounded-xl bg-cyan-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {pending ? "Guardando…" : "Guardar"}
          </button>
        </div>

        {mode === "edit" && onDelete && (
          <button
            type="button"
            onClick={onDelete}
            disabled={pending}
            className="mt-3 w-full py-2 text-sm font-medium text-rose-600 disabled:opacity-50"
          >
            Eliminar movimiento
          </button>
        )}
      </div>
    </div>
  );
}
