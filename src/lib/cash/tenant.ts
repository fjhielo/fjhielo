// PULSO — resolución del tenant/usuario activo.
// Fase 1: un solo tenant (FJ Hielo) y un solo OWNER, ambos del seed. La UI no
// expone tenantId; estas funciones lo resuelven internamente para las queries.
import { prisma } from "@/lib/prisma";
import { UserRole } from "@/generated/prisma/enums";

const ACTIVE_TENANT_SLUG = "fj-hielo";

/** Devuelve el tenant activo (FJ Hielo). Lanza si el seed no corrió. */
export async function getActiveTenant(): Promise<{ id: string; name: string }> {
  const tenant = await prisma.tenant.findUnique({
    where: { slug: ACTIVE_TENANT_SLUG },
    select: { id: true, name: true },
  });
  if (!tenant) {
    throw new Error(
      `No existe el tenant "${ACTIVE_TENANT_SLUG}". ¿Corriste el seed (npm run db:seed)?`,
    );
  }
  return tenant;
}

/** Devuelve el OWNER del tenant (para createdById de los movimientos). */
export async function getActiveOwner(tenantId: string): Promise<{ id: string }> {
  const owner = await prisma.user.findFirst({
    where: { tenantId, role: UserRole.OWNER },
    select: { id: true },
  });
  if (!owner) {
    throw new Error("No hay usuario OWNER para el tenant activo. ¿Corriste el seed?");
  }
  return owner;
}
