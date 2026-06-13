"use client";

import { formatARS } from "@/lib/money";
import { MovementType } from "@/generated/prisma/enums";
import { PAYMENT_METHOD_LABELS } from "@/lib/cash/labels";
import type { CashMovementDTO } from "@/lib/cash/types";

const DAY_FMT = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

function dayLabel(iso: string): string {
  return DAY_FMT.format(new Date(iso));
}

export function MovementList({
  movements,
  onEdit,
}: {
  movements: CashMovementDTO[];
  onEdit: (movement: CashMovementDTO) => void;
}) {
  if (movements.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
        <p className="text-sm text-slate-500">Sin movimientos este mes.</p>
        <p className="mt-1 text-xs text-slate-400">Tocá el botón + para cargar el primero.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {movements.map((m) => {
        const isIncome = m.type === MovementType.INCOME;
        return (
          <li key={m.id}>
            <button
              type="button"
              onClick={() => onEdit(m)}
              className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm transition-colors active:bg-slate-50"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">{m.categoryName}</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {dayLabel(m.dateISO)} · {PAYMENT_METHOD_LABELS[m.paymentMethod]}
                  {m.note ? ` · ${m.note}` : ""}
                </p>
              </div>
              <span className={`shrink-0 text-sm font-semibold tabular-nums ${isIncome ? "text-emerald-600" : "text-rose-600"}`}>
                {isIncome ? "+" : "−"}
                {formatARS(m.amountCents)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
