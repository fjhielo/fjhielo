// PULSO — cliente Prisma (singleton).
// Prisma 7: engineType=client + driver adapter PrismaPg.
// La APP usa DATABASE_URL (pooler de Supabase). El DDL/migraciones van por
// DIRECT_URL vía el CLI (ver prisma.config.ts), no por acá.
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Falta DATABASE_URL en el entorno (.env.local).");
}

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

// Evita múltiples instancias en dev por el hot-reload de Next.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma: PrismaClient = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
