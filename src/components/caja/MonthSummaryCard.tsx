"use client";

import { useState } from "react";
import { formatARS } from "@/lib/money";
import { MovementType } from "@/generated/prisma/enums";
import type { MonthSummary } from "@/lib/cash/types";

export function MonthSummaryCard({ summary }: { summary: MonthSummary }) {
  const [open, setOpen] = useState(false);
  const netPositive = summary.netCents >= 0;
  const hasBreakdown = summary.byCategory.length > 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Ingresos</p>
          <p className="text-lg font-semibold text-emerald-600">{formatARS(summary.incomeCents)}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Egresos</p>
          <p className="text-lg font-semibold text-rose-600">{formatARS(summary.expenseCents)}</p>
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between border-t border-slate-100 pt-3">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Neto</p>
        <p className={`text-2xl font-bold ${netPositive ? "text-emerald-600" : "text-rose-600"}`}>
          {formatARS(summary.netCents)}
        </p>
      </div>

      {hasBreakdown && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="flex w-full items-center justify-between text-sm font-medium text-slate-500"
          >
            <span>Desglose por categoría</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {open && (
            <ul className="mt-2 space-y-1.5">
              {summary.byCategory.map((row) => {
                const isIncome = row.kind === MovementType.INCOME;
                return (
                  <li key={row.categoryId} className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">{row.categoryName}</span>
                    <span className={`font-medium tabular-nums ${isIncome ? "text-emerald-600" : "text-rose-600"}`}>
                      {isIncome ? "+" : "−"}
                      {formatARS(row.totalCents)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
