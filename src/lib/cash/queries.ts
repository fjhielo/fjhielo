// PULSO — queries de Caja (lectura). TODAS filtradas por tenantId.
import { prisma } from "@/lib/prisma";
import { MovementType } from "@/generated/prisma/enums";
import type {
  CashMovementDTO,
  CategoriesByKind,
  CategoryDTO,
  MonthRange,
  MonthSummary,
  CategoryBreakdownRow,
} from "./types";

/** Ordena categorías por nombre, dejando "Otros" al final. */
function sortCategories(a: CategoryDTO, b: CategoryDTO): number {
  const aOtros = a.name.toLowerCase() === "otros";
  const bOtros = b.name.toLowerCase() === "otros";
  if (aOtros !== bOtros) return aOtros ? 1 : -1;
  return a.name.localeCompare(b.name, "es-AR");
}

/** Categorías del tenant agrupadas por tipo (ingreso/egreso). */
export async function listCategories(tenantId: string): Promise<CategoriesByKind> {
  const rows = await prisma.movementCategory.findMany({
    where: { tenantId },
    select: { id: true, name: true, kind: true },
  });
  const income = rows.filter((c) => c.kind === MovementType.INCOME).sort(sortCategories);
  const expense = rows.filter((c) => c.kind === MovementType.EXPENSE).sort(sortCategories);
  return { income, expense };
}

/** Movimientos del mes (rango UTC), orden fecha desc. Devuelve DTOs serializables. */
export async function listMovements(
  tenantId: string,
  range: MonthRange,
): Promise<CashMovementDTO[]> {
  const rows = await prisma.cashMovement.findMany({
    where: { tenantId, date: { gte: range.start, lt: range.end } },
    include: { category: { select: { name: true } } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  return rows.map((m) => ({
    id: m.id,
    type: m.type,
    categoryId: m.categoryId,
    categoryName: m.category.name,
    amountCents: m.amountCents,
    paymentMethod: m.paymentMethod,
    dateISO: m.date.toISOString(),
    note: m.note,
  }));
}

/** Resumen del mes: totales ingresos/egresos/neto + desglose por categoría. */
export async function getMonthSummary(
  tenantId: string,
  range: MonthRange,
): Promise<MonthSummary> {
  const grouped = await prisma.cashMovement.groupBy({
    by: ["categoryId", "type"],
    where: { tenantId, date: { gte: range.start, lt: range.end } },
    _sum: { amountCents: true },
  });

  if (grouped.length === 0) {
    return { incomeCents: 0, expenseCents: 0, netCents: 0, byCategory: [] };
  }

  const categoryIds = [...new Set(grouped.map((g) => g.categoryId))];
  const categories = await prisma.movementCategory.findMany({
    where: { tenantId, id: { in: categoryIds } },
    select: { id: true, name: true },
  });
  const nameById = new Map(categories.map((c) => [c.id, c.name]));

  let incomeCents = 0;
  let expenseCents = 0;
  const byCategory: CategoryBreakdownRow[] = [];

  for (const g of grouped) {
    const total = g._sum.amountCents ?? 0;
    if (g.type === MovementType.INCOME) incomeCents += total;
    else expenseCents += total;
    byCategory.push({
      categoryId: g.categoryId,
      categoryName: nameById.get(g.categoryId) ?? "—",
      kind: g.type,
      totalCents: total,
    });
  }

  byCategory.sort((a, b) => b.totalCents - a.totalCents);

  return {
    incomeCents,
    expenseCents,
    netCents: incomeCents - expenseCents,
    byCategory,
  };
}
