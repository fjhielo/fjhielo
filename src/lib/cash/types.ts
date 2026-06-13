// PULSO — tipos compartidos del módulo Caja.
import type { MovementType, PaymentMethod } from "@/generated/prisma/enums";

/** Rango de un mes en UTC: [start, end). */
export type MonthRange = { start: Date; end: Date };

/** Mes seleccionado (1-based: month 1 = enero). */
export type MonthSelection = { year: number; month: number };

/** Categoría serializable para la UI. */
export type CategoryDTO = {
  id: string;
  name: string;
  kind: MovementType;
};

/** Categorías agrupadas por tipo de movimiento. */
export type CategoriesByKind = {
  income: CategoryDTO[];
  expense: CategoryDTO[];
};

/** Movimiento serializable para pasar al cliente (date como ISO string). */
export type CashMovementDTO = {
  id: string;
  type: MovementType;
  categoryId: string;
  categoryName: string;
  amountCents: number;
  paymentMethod: PaymentMethod;
  dateISO: string;
  note: string | null;
};

/** Subtotal de una categoría dentro del mes. */
export type CategoryBreakdownRow = {
  categoryId: string;
  categoryName: string;
  kind: MovementType;
  totalCents: number;
};

/** Resumen del mes: totales + desglose por categoría. */
export type MonthSummary = {
  incomeCents: number;
  expenseCents: number;
  netCents: number;
  byCategory: CategoryBreakdownRow[];
};
