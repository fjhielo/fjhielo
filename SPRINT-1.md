# PULSO — Sprint 1: Fundaciones + Caja + Costos/Pricing

Objetivo: en 2–3 semanas Joaquín puede (a) registrar cada peso que entra y sale de la fábrica, y (b) ver el costo exacto de producir cada producto y el precio mínimo de venta en tres escenarios estacionales.

## Bloques

### Bloque 1 — Fundaciones
- Proyecto Next.js (App Router) + TypeScript strict + Prisma 7 (`engineType=client` + PrismaPg) + Supabase + Vercel.
- Schema inicial (abajo) + seed: tenant "FJ Hielo", usuario OWNER Joaquín, 3 productos, categorías de caja default.
- Auth mínima (un usuario) + layout PWA mobile-first con navegación: Dashboard / Caja / Costos / Configuración.

### Bloque 2 — Caja
- ABM de movimientos: tipo (ingreso/egreso), categoría, monto, medio de pago, fecha, nota, foto de comprobante opcional.
- Carga en ≤10 segundos desde el celular (formulario de una pantalla, categorías como chips).
- Vista mensual: total ingresos, total egresos, neto, desglose por categoría. Navegación entre meses.
- Categorías default — Ingresos: Venta hielo, Venta agua, Venta bidón (envase), Otros. Egresos: Electricidad, Sueldo y cargas, Combustible, Bolsas e insumos, Mantenimiento, Impuestos, Retiro del dueño, Otros.

### Bloque 3 — Motor de costos
- ABM de gastos fijos mensuales (incluye activos amortizables: valor + vida útil → cuota mensual).
- ABM de costos variables por producto (ítems: bolsa, precinto, tapa, etiqueta, lavado, electricidad como kWh×tarifa).
- ABM de escenarios de volumen (VERANO / INVIERNO / PROMEDIO: kg hielo/mes y bidones/mes).
- Config: % de reparto de fijos entre líneas (default 70/30), tarifa kWh, ratios kWh/kg y kWh/bidón.
- Pantalla **Costos**: tabla producto × escenario → costo unitario desglosado (variable + fijo absorbido), precio mínimo, margen vs precio actual de venta.
- **Punto de equilibrio** por escenario: unidades necesarias para cubrir fijos al precio actual.
- **Simulador**: slider/input de precio por producto → margen % y ganancia mensual proyectada en vivo, por escenario.
- Costo de reparto: config (precio combustible, litros/100km, km promedio por entrega) → costo por entrega, mostrado junto al precio domicilio vs planta.

### Criterio de cierre del sprint
Joaquín carga sus números reales (factura de luz, sueldo, precio de bolsas, etc.) y el sistema le responde: "la bolsa de 3,5 kg te cuesta $X en verano y $Y en invierno; tu precio actual de $Z te deja margen de N% / te hace perder plata en invierno".

---

## Schema Prisma — Fase 1

```prisma
enum UserRole {
  OWNER
  EMPLOYEE
  SUPERADMIN
}

enum MovementType {
  INCOME
  EXPENSE
}

enum PaymentMethod {
  CASH
  TRANSFER
  OTHER
}

enum ProductLine {
  ICE
  WATER
}

enum VolumeScenario {
  SUMMER
  WINTER
  AVERAGE
}

model Tenant {
  id        String   @id @default(cuid())
  name      String
  slug      String   @unique
  createdAt DateTime @default(now())

  users          User[]
  products       Product[]
  categories     MovementCategory[]
  movements      CashMovement[]
  fixedCosts     FixedCost[]
  settings       TenantSettings?
  volumes        VolumeAssumption[]
}

model TenantSettings {
  id                  String @id @default(cuid())
  tenantId            String @unique
  tenant              Tenant @relation(fields: [tenantId], references: [id])
  fixedSplitIcePct    Int    @default(70)  // % de fijos asignado a línea HIELO (resto → AGUA)
  kwhPriceCents       Int    @default(0)   // tarifa por kWh en centavos
  kwhPerKgIce         Float  @default(0)   // kWh por kg de hielo
  kwhPerJug           Float  @default(0)   // kWh por bidón llenado
  fuelPriceCents      Int    @default(0)   // precio litro combustible
  fuelLitersPer100Km  Float  @default(0)
  avgKmPerDelivery    Float  @default(0)
}

model User {
  id        String   @id @default(cuid())
  tenantId  String
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  name      String
  email     String   @unique
  role      UserRole @default(OWNER)
  createdAt DateTime @default(now())

  movements CashMovement[]
}

model Product {
  id              String      @id @default(cuid())
  tenantId        String
  tenant          Tenant      @relation(fields: [tenantId], references: [id])
  name            String      // "Bolsa 3,5 kg", "Bolsa 9 kg", "Bidón 20L"
  line            ProductLine
  unitsPerItem    Float       // kg por bolsa (3.5 / 9) o 1 para bidón
  salePriceCents  Int         @default(0) // precio de venta actual
  isActive        Boolean     @default(true)

  variableCosts   VariableCostItem[]

  @@index([tenantId])
}

model MovementCategory {
  id       String       @id @default(cuid())
  tenantId String
  tenant   Tenant       @relation(fields: [tenantId], references: [id])
  name     String
  kind     MovementType
  isSystem Boolean      @default(false)

  movements CashMovement[]

  @@unique([tenantId, name, kind])
}

model CashMovement {
  id            String        @id @default(cuid())
  tenantId      String
  tenant        Tenant        @relation(fields: [tenantId], references: [id])
  type          MovementType
  categoryId    String
  category      MovementCategory @relation(fields: [categoryId], references: [id])
  amountCents   Int           // siempre positivo; el signo lo da `type`
  paymentMethod PaymentMethod @default(CASH)
  date          DateTime
  note          String?
  receiptUrl    String?
  createdById   String
  createdBy     User          @relation(fields: [createdById], references: [id])
  createdAt     DateTime      @default(now())

  @@index([tenantId, date])
  @@index([tenantId, type, date])
}

model FixedCost {
  id                String   @id @default(cuid())
  tenantId          String
  tenant            Tenant   @relation(fields: [tenantId], references: [id])
  name              String   // "Sueldo", "Seguro", "Amortización máquina hielo"
  monthlyCents      Int      // cuota mensual (calculada si es amortización)
  isAmortization    Boolean  @default(false)
  assetValueCents   Int?     // solo amortizaciones
  usefulLifeMonths  Int?     // solo amortizaciones
  isActive          Boolean  @default(true)

  @@index([tenantId])
}

model VariableCostItem {
  id            String  @id @default(cuid())
  tenantId      String
  productId     String
  product       Product @relation(fields: [productId], references: [id])
  name          String  // "Bolsa plástica", "Precinto", "Tapa", "Lavado"
  unitCostCents Int     // costo por unidad de producto terminado
  isActive      Boolean @default(true)

  @@index([tenantId, productId])
}

model VolumeAssumption {
  id           String         @id @default(cuid())
  tenantId     String
  tenant       Tenant         @relation(fields: [tenantId], references: [id])
  scenario     VolumeScenario
  iceKgMonthly Int            // kg de hielo producidos/mes en el escenario
  jugsMonthly  Int            // bidones llenados/mes en el escenario

  @@unique([tenantId, scenario])
}
```

Notas:
- La electricidad NO es un `VariableCostItem` en DB: se calcula en el motor desde `TenantSettings` (kWh/kg × tarifa) para que un cambio de tarifa impacte todos los productos.
- `costoUnitario(producto, escenario)` =
  `Σ variableCosts + electricidadUnitaria + fijoAbsorbido`, donde
  `fijoAbsorbido` (hielo) = `(fijosTotales × splitIce% / iceKgMonthly) × unitsPerItem`,
  `fijoAbsorbido` (agua) = `(fijosTotales × (100−splitIce)% ) / jugsMonthly`.
- El motor vive en `src/lib/costing/` puro y testeado (funciones sin I/O), separado de las queries.

---

## Prompt para Claude Code — Bloque 1

```
Proyecto nuevo: PULSO — sistema de gestión para fábrica de hielo y embotelladora de agua.
Leé primero VISION.md, DECISIONES.md y SPRINT-1.md en la raíz del repo. Las decisiones de DECISIONES.md son ley.

TAREA — Bloque 1 (fundaciones):
1. Inicializar proyecto: Next.js App Router + TypeScript strict + Tailwind + Prisma 7 con engineType=client y adapter PrismaPg (mismo patrón que conocés de proyectos similares). prisma.config.ts con datasource y shadowDatabaseUrl (DB local pulso_shadow).
2. Crear el schema Prisma exacto que está en SPRINT-1.md (sección "Schema Prisma — Fase 1"). No agregues ni quites modelos ni campos sin avisar.
3. Migración inicial con el workflow shadow DB:
   - prisma migrate diff --from-empty --to-config-datasource --script > prisma/migrations/<timestamp>_init/migration.sql
   - NO ejecutes prisma migrate dev bajo ninguna circunstancia.
   - Pasame el SQL para revisión ANTES de aplicar. La aplicación a Supabase la hace Joaquín con psql "$DIRECT_URL" y después migrate resolve --applied.
4. Seed (tsx --env-file=.env.local): tenant "FJ Hielo" (slug fj-hielo), user OWNER (email lo pasa Joaquín), productos [Bolsa 3,5 kg ICE unitsPerItem=3.5; Bolsa 9 kg ICE unitsPerItem=9; Bidón 20L WATER unitsPerItem=1], categorías default de caja (ver SPRINT-1 Bloque 2), TenantSettings con defaults, y los 3 VolumeAssumption en cero.
5. Layout PWA mobile-first: bottom nav con Dashboard / Caja / Costos / Config. Páginas placeholder.
6. Todo monto en centavos Int. Helper formatARS(cents) centralizado en src/lib/money.ts.

REGLAS DE PARADA:
- Si algo del entorno no coincide con lo esperado (versión de Prisma, estructura, env vars), frenás y preguntás.
- Diff completo antes de cualquier cambio destructivo.
- No commitees: Joaquín audita y commitea manualmente.
```

Los prompts de Bloque 2 (Caja) y Bloque 3 (Motor de costos) se generan cuando Bloque 1 esté mergeado.

---

## Checklist de datos que Joaquín tiene que juntar (para cargar al cerrar Bloque 3)

- [ ] Última factura de luz: total $ y kWh consumidos del mes.
- [ ] Kg de hielo producidos ese mismo mes (estimado) → para el ratio kWh/kg.
- [ ] Sueldo + cargas mensuales del empleado.
- [ ] Costo de bolsa 3,5 kg, bolsa 9 kg, precintos (por unidad).
- [ ] Costo de tapa + etiqueta de bidón, costo estimado de lavado por bidón.
- [ ] Valor de reposición de la máquina de hielo y vida útil estimada (años) — ídem llenadora y cámara.
- [ ] Otros fijos: seguro, impuestos fijos, internet, mantenimiento preventivo promedio.
- [ ] Volúmenes estimados: kg/mes y bidones/mes en verano, en invierno y promedio.
- [ ] Precios de venta actuales de los 3 productos.
- [ ] Combustible: precio del litro, consumo de la camioneta, km promedio por reparto.
