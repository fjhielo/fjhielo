// PULSO — etiquetas en español para enums de Caja.
import { PaymentMethod } from "@/generated/prisma/enums";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.CASH]: "Efectivo",
  [PaymentMethod.TRANSFER]: "Transferencia",
  [PaymentMethod.OTHER]: "Otro",
};

export const PAYMENT_METHOD_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: PaymentMethod.CASH, label: "Efectivo" },
  { value: PaymentMethod.TRANSFER, label: "Transferencia" },
  { value: PaymentMethod.OTHER, label: "Otro" },
];
