// PULSO — seed inicial.
// Correr con: npm run db:seed  (tsx --env-file=.env.local prisma/seed.ts)
// Idempotente: se puede correr varias veces sin duplicar.
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  MovementType,
  ProductLine,
  VolumeScenario,
} from "../src/generated/prisma/enums";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Falta DATABASE_URL en el entorno (.env.local).");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const TENANT_SLUG = "fj-hielo";
const TENANT_NAME = "FJ Hielo";
const OWNER_NAME = process.env.OWNER_NAME ?? "Joaquín";
const OWNER_EMAIL = process.env.OWNER_EMAIL ?? "owner@fj-hielo.local";

// Categorías default de Caja (SPRINT-1 Bloque 2).
const INCOME_CATEGORIES = [
  "Venta hielo",
  "Venta agua",
  "Venta bidón (envase)",
  "Otros",
];
const EXPENSE_CATEGORIES = [
  "Electricidad",
  "Sueldo y cargas",
  "Combustible",
  "Bolsas e insumos",
  "Mantenimiento",
  "Impuestos",
  "Retiro del dueño",
  "Otros",
];

// Productos iniciales.
const PRODUCTS = [
  { name: "Bolsa 3,5 kg", line: ProductLine.ICE, unitsPerItem: 3.5 },
  { name: "Bolsa 9 kg", line: ProductLine.ICE, unitsPerItem: 9 },
  { name: "Bidón 20L", line: ProductLine.WATER, unitsPerItem: 1 },
];

const VOLUME_SCENARIOS = [
  VolumeScenario.SUMMER,
  VolumeScenario.WINTER,
  VolumeScenario.AVERAGE,
];

async function main() {
  // Tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: TENANT_SLUG },
    update: { name: TENANT_NAME },
    create: { name: TENANT_NAME, slug: TENANT_SLUG },
  });
  console.log(`✔ Tenant: ${tenant.name} (${tenant.slug})`);

  // Usuario OWNER
  const owner = await prisma.user.upsert({
    where: { email: OWNER_EMAIL },
    update: { name: OWNER_NAME, tenantId: tenant.id, role: "OWNER" },
    create: {
      tenantId: tenant.id,
      name: OWNER_NAME,
      email: OWNER_EMAIL,
      role: "OWNER",
    },
  });
  console.log(`✔ Owner: ${owner.name} <${owner.email}>`);

  // TenantSettings (defaults del schema)
  await prisma.tenantSettings.upsert({
    where: { tenantId: tenant.id },
    update: {},
    create: { tenantId: tenant.id },
  });
  console.log("✔ TenantSettings (defaults)");

  // Categorías de Caja
  for (const name of INCOME_CATEGORIES) {
    await prisma.movementCategory.upsert({
      where: {
        tenantId_name_kind: { tenantId: tenant.id, name, kind: MovementType.INCOME },
      },
      update: { isSystem: true },
      create: { tenantId: tenant.id, name, kind: MovementType.INCOME, isSystem: true },
    });
  }
  for (const name of EXPENSE_CATEGORIES) {
    await prisma.movementCategory.upsert({
      where: {
        tenantId_name_kind: { tenantId: tenant.id, name, kind: MovementType.EXPENSE },
      },
      update: { isSystem: true },
      create: { tenantId: tenant.id, name, kind: MovementType.EXPENSE, isSystem: true },
    });
  }
  console.log(
    `✔ Categorías: ${INCOME_CATEGORIES.length} ingresos + ${EXPENSE_CATEGORIES.length} egresos`,
  );

  // Productos (sin unique natural → buscar por (tenantId, name) antes de crear)
  for (const p of PRODUCTS) {
    const existing = await prisma.product.findFirst({
      where: { tenantId: tenant.id, name: p.name },
    });
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: { line: p.line, unitsPerItem: p.unitsPerItem },
      });
    } else {
      await prisma.product.create({
        data: {
          tenantId: tenant.id,
          name: p.name,
          line: p.line,
          unitsPerItem: p.unitsPerItem,
        },
      });
    }
  }
  console.log(`✔ Productos: ${PRODUCTS.length}`);

  // VolumeAssumption en cero para los 3 escenarios
  for (const scenario of VOLUME_SCENARIOS) {
    await prisma.volumeAssumption.upsert({
      where: { tenantId_scenario: { tenantId: tenant.id, scenario } },
      update: {},
      create: { tenantId: tenant.id, scenario, iceKgMonthly: 0, jugsMonthly: 0 },
    });
  }
  console.log(`✔ Escenarios de volumen: ${VOLUME_SCENARIOS.length} (en cero)`);

  console.log("\n🌱 Seed completado.");
}

main()
  .catch((e) => {
    console.error("✖ Error en el seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
