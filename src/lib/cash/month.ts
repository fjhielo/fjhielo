// PULSO — helpers de mes para Caja.
// Las fechas se manejan en UTC de punta a punta: el `date` de un movimiento se
// guarda como Date.UTC(y, m, d) (medianoche UTC del día elegido) y los rangos de
// mes se calculan en UTC, evitando drift por zona horaria.
import type { MonthRange, MonthSelection } from "./types";

const MONTH_PARAM_RE = /^(\d{4})-(\d{2})$/;

/** Mes actual (UTC) como selección 1-based. */
export function currentMonth(): MonthSelection {
  const now = new Date();
  return { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 };
}

/**
 * Parsea el query param `month` ("YYYY-MM"). Si falta o es inválido, devuelve el
 * mes actual.
 */
export function parseMonthParam(param: string | undefined): MonthSelection {
  if (!param) return currentMonth();
  const match = MONTH_PARAM_RE.exec(param);
  if (!match) return currentMonth();
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return currentMonth();
  return { year, month };
}

/** Serializa una selección de mes como "YYYY-MM". */
export function formatMonthParam({ year, month }: MonthSelection): string {
  return `${year.toString().padStart(4, "0")}-${month.toString().padStart(2, "0")}`;
}

/** Rango UTC [primer día 00:00, primer día del mes siguiente). */
export function monthRangeUTC({ year, month }: MonthSelection): MonthRange {
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end };
}

/** Desplaza el mes `delta` posiciones (puede cruzar de año). */
export function shiftMonth({ year, month }: MonthSelection, delta: number): MonthSelection {
  const zeroBased = month - 1 + delta;
  const newYear = year + Math.floor(zeroBased / 12);
  const newMonth = ((zeroBased % 12) + 12) % 12;
  return { year: newYear, month: newMonth + 1 };
}

const MONTH_LABEL_FMT = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Etiqueta legible: "Junio 2026". */
export function monthLabel({ year, month }: MonthSelection): string {
  const raw = MONTH_LABEL_FMT.format(new Date(Date.UTC(year, month - 1, 1)));
  // es-AR devuelve "junio de 2026"; lo normalizamos a "Junio 2026".
  const clean = raw.replace(" de ", " ");
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}
