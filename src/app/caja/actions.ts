"use server";

// PULSO — server actions de Caja (CRUD de CashMovement).
// Reglas: tenantId en toda query; montos a centavos Int solo en el borde
// (parsePesosToCents); validación con zod. La UI no expone tenantId.
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { parsePesosToCents } from "@/lib/money";
import { getActiveTenant, getActiveOwner } from "@/lib/cash/tenant";

export type ActionResult = { ok: true } | { ok: false; error: string };

const movementSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  categoryId: z.string().min(1, "Elegí una categoría."),
  amount: z.string().min(1, "Ingresá un monto."),
  paymentMethod: z.enum(["CASH", "TRANSFER", "OTHER"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida."),
  note: z.string().trim().max(500).optional(),
});

export type MovementInput = z.input<typeof movementSchema>;

/** Datos listos para persistir (montos en centavos, date en UTC). */
type PersistData = {
  type: "INCOME" | "EXPENSE";
  categoryId: string;
  amountCents: number;
  paymentMethod: "CASH" | "TRANSFER" | "OTHER";
  date: Date;
  note: string | null;
};

/** Valida input + reglas de negocio. Devuelve datos a persistir o un error. */
async function buildPersistData(
  tenantId: string,
  input: unknown,
): Promise<{ data: PersistData } | { error: string }> {
  const parsed = movementSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }
  const v = parsed.data;

  const amountCents = parsePesosToCents(v.amount);
  if (amountCents === null || amountCents <= 0) {
    return { error: "El monto debe ser mayor a cero." };
  }

  // La categoría debe pertenecer al tenant y su kind coincidir con el tipo.
  const category = await prisma.movementCategory.findFirst({
    where: { id: v.categoryId, tenantId },
    select: { kind: true },
  });
  if (!category) return { error: "Categoría inexistente." };
  if (category.kind !== v.type) {
    return { error: "La categoría no corresponde al tipo de movimiento." };
  }

  const [year, month, day] = v.date.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return {
    data: {
      type: v.type,
      categoryId: v.categoryId,
      amountCents,
      paymentMethod: v.paymentMethod,
      date,
      note: v.note && v.note.length > 0 ? v.note : null,
    },
  };
}

export async function createMovement(input: unknown): Promise<ActionResult> {
  try {
    const tenant = await getActiveTenant();
    const built = await buildPersistData(tenant.id, input);
    if ("error" in built) return { ok: false, error: built.error };

    const owner = await getActiveOwner(tenant.id);
    await prisma.cashMovement.create({
      data: { ...built.data, tenantId: tenant.id, createdById: owner.id },
    });
    revalidatePath("/caja");
    return { ok: true };
  } catch {
    return { ok: false, error: "No se pudo guardar el movimiento." };
  }
}

export async function updateMovement(id: string, input: unknown): Promise<ActionResult> {
  try {
    if (!id) return { ok: false, error: "Falta el identificador." };
    const tenant = await getActiveTenant();

    const existing = await prisma.cashMovement.findFirst({
      where: { id, tenantId: tenant.id },
      select: { id: true },
    });
    if (!existing) return { ok: false, error: "El movimiento no existe." };

    const built = await buildPersistData(tenant.id, input);
    if ("error" in built) return { ok: false, error: built.error };

    await prisma.cashMovement.update({ where: { id }, data: built.data });
    revalidatePath("/caja");
    return { ok: true };
  } catch {
    return { ok: false, error: "No se pudo actualizar el movimiento." };
  }
}

export async function deleteMovement(id: string): Promise<ActionResult> {
  try {
    if (!id) return { ok: false, error: "Falta el identificador." };
    const tenant = await getActiveTenant();

    const result = await prisma.cashMovement.deleteMany({
      where: { id, tenantId: tenant.id },
    });
    if (result.count === 0) return { ok: false, error: "El movimiento no existe." };

    revalidatePath("/caja");
    return { ok: true };
  } catch {
    return { ok: false, error: "No se pudo eliminar el movimiento." };
  }
}
