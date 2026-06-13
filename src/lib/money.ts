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

/**
 * Parsea un monto en pesos escrito por el usuario y lo devuelve en centavos.
 * Acepta formato argentino ("1.234,56"), simple ("1234.56" / "1234,56"),
 * ignora "$" y espacios. Devuelve `null` si no es un número finito ≥ 0.
 */
export function parsePesosToCents(input: string): number | null {
  const cleaned = input.trim().replace(/[\s$]/g, "");
  if (cleaned === "") return null;

  // Normalizar separadores: el último de "," o "." es el decimal; el resto, miles.
  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");
  let normalized: string;
  if (lastComma === -1 && lastDot === -1) {
    normalized = cleaned;
  } else {
    const decimalSep = lastComma > lastDot ? "," : ".";
    const thousandSep = decimalSep === "," ? "." : ",";
    normalized = cleaned
      .split(thousandSep)
      .join("")
      .replace(decimalSep, ".");
  }

  if (!/^\d*\.?\d*$/.test(normalized) || normalized === "." || normalized === "") {
    return null;
  }

  const pesos = Number(normalized);
  if (!Number.isFinite(pesos) || pesos < 0) return null;

  return toCents(pesos);
}
