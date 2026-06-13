// PULSO — resumen del mes derivado de la lista de movimientos (función pura).
// La lista de un mes es completa (sin paginar), así que el resumen se calcula
// directamente desde ella; esto mantiene consistente la UI optimista.
import { MovementType } from "@/generated/prisma/enums";
import type { CashMovementDTO, CategoryBreakdownRow, MonthSummary } from "./types";

export function summarize(movements: CashMovementDTO[]): MonthSummary {
  let incomeCents = 0;
  let expenseCents = 0;
  const byCat = new Map<string, CategoryBreakdownRow>();

  for (const m of movements) {
    if (m.type === MovementType.INCOME) incomeCents += m.amountCents;
    else expenseCents += m.amountCents;

    const existing = byCat.get(m.categoryId);
    if (existing) {
      existing.totalCents += m.amountCents;
    } else {
      byCat.set(m.categoryId, {
        categoryId: m.categoryId,
        categoryName: m.categoryName,
        kind: m.type,
        totalCents: m.amountCents,
      });
    }
  }

  const byCategory = [...byCat.values()].sort((a, b) => b.totalCents - a.totalCents);
  return { incomeCents, expenseCents, netCents: incomeCents - expenseCents, byCategory };
}
