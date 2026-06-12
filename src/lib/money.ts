// PULSO — utilidades de dinero.
// REGLA INNEGOCIABLE: todo monto se guarda y opera en centavos (Int). Nunca Float.
// Todo formateo/parseo de pesos pasa por acá.

const ARS = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formatea centavos como pesos argentinos. Ej: 123456 → "$ 1.234,56". */
export function formatARS(cents: number): string {
  return ARS.format(cents / 100);
}

/** Convierte un monto en pesos (número) a centavos enteros. Ej: 1234.56 → 123456. */
export function toCents(pesos: number): number {
  return Math.round(pesos * 100);
}

/** Convierte centavos a pesos (número con decimales). Ej: 123456 → 1234.56. */
export function toPesos(cents: number): number {
  return cents / 100;
}
