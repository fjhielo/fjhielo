# PULSO — Decisiones cerradas

Decisiones tomadas que NO se rediscuten salvo pedido explícito de Joaquín.

## Producto

| # | Decisión | Detalle |
|---|----------|---------|
| D1 | Nombre: **Pulso** | Repo `pulso`. Dominio se resuelve después (pulso.app / pulsoapp.com.ar / etc.). |
| D2 | Prioridad: finanzas primero | Caja + Costos/Pricing es Fase 1. Fichaje de empleado pasa a Fase 5 (era prioridad A en el diseño de mayo 2026, se reordenó por decisión de Joaquín el 12/06/2026). |
| D3 | Sin interfaz de clientes | Pedidos siguen por WhatsApp. No hay e-commerce ni portal de cliente. |
| D4 | Single-tenant en producto, multi-tenant en schema | `tenantId` en todos los modelos desde la migración inicial. Cero features SaaS (onboarding, planes, billing) hasta Fase 6. |
| D5 | PWA mobile-first | El uso principal es desde el celular en la planta. |
| D6 | Idioma: español rioplatense | UI, código en inglés, comentarios y docs en español. |

## Técnicas

| # | Decisión | Detalle |
|---|----------|---------|
| T1 | Stack | Next.js (App Router) + React + TypeScript strict + Prisma + PostgreSQL (Supabase) + Vercel. Mismo stack que GO! Delivery / Acreditar. |
| T2 | Dinero: **centavos en Int** | Nunca Float. Campos `*Cents Int`. Helpers de formato centralizados. (Misma regla que la unificación monetaria de GO! y el Cotizador de Acreditar.) |
| T3 | Migraciones: workflow shadow DB | NUNCA `prisma migrate dev`. Workflow: `prisma migrate diff --script` → aplicar con `psql "$DIRECT_URL"` → `migrate resolve --applied`. Shadow DB local: `pulso_shadow` (recordar `sudo service postgresql start` en WSL). |
| T4 | `DIRECT_URL` para DDL | Todo DDL y `pg_dump` van por `DIRECT_URL`, no `DATABASE_URL` (pooler). |
| T5 | Prisma 7.x | `engineType=client` + adapter `PrismaPg` (como GO!). Gotchas: `new PrismaClient({})` requiere objeto explícito; `shadowDatabaseUrl` en `prisma.config.ts`; usar `--to-config-datasource`; `tsx --env-file=.env.local`. |
| T6 | Auth simple en V1 | Un solo usuario real (Joaquín). Auth con email+password o Google OAuth, sin OTP por SMS (no hay clientes finales). Modelo `User` con roles ya definidos para el futuro. |
| T7 | Sin Mapbox, sin MercadoPago, sin Twilio en Fase 1 | No se necesitan. Se agregan cuando una fase los pida. |
| T8 | Build con Turbopack | No hay service worker / push en Fase 1, no hace falta el tradeoff `--webpack` de GO!. |

## Modelo de costos (núcleo del sistema)

| # | Decisión | Detalle |
|---|----------|---------|
| C1 | Dos líneas de producto | HIELO y AGUA. Los gastos fijos se reparten entre líneas por **porcentaje configurable** (default 70% hielo / 30% agua, ajustable por Joaquín). |
| C2 | Absorción dentro de la línea HIELO: por kg | `fijoHieloPorKg = fijoMensualHielo / kgProducidosMes`. Bolsa 3,5 kg absorbe 3,5 × fijoPorKg; bolsa 9 kg absorbe 9 × fijoPorKg. |
| C3 | Absorción dentro de la línea AGUA: por bidón | `fijoAguaPorBidon = fijoMensualAgua / bidonesLlenadosMes`. |
| C4 | Tres escenarios de volumen | VERANO / INVIERNO / PROMEDIO. Cada escenario define kg de hielo y bidones mensuales. En Fase 1 los carga Joaquín a mano; en Fase 2 se alimentan del histórico real de producción. |
| C5 | Electricidad = costo variable | Se modela como kWh por kg de hielo (y kWh por bidón) × tarifa por kWh. Es el costo variable dominante del negocio. Joaquín estima el ratio inicial (kWh del mes ÷ kg del mes de una factura real). |
| C6 | Amortización de máquinas = gasto fijo | Cada activo: valor de reposición + vida útil en meses → cuota mensual automática dentro de los fijos. |
| C7 | Costo de reparto separado | No se mezcla en el costo de producción. Se calcula aparte (combustible + tiempo por entrega) para justificar el diferencial domicilio vs retiro en planta. |
| C8 | Precio mínimo y simulador | Precio mínimo = costo unitario del escenario elegido. Simulador: Joaquín mueve el precio y ve margen % y ganancia mensual proyectada por escenario. |

## Proceso de trabajo

| # | Decisión | Detalle |
|---|----------|---------|
| P1 | Claude Chat planifica, Claude Code ejecuta | Igual que GO!: prompts generados acá, ejecución en CLI (WSL Ubuntu), Joaquín audita diffs línea por línea y commitea manualmente con conventional commits. |
| P2 | CLAUDE.md como contexto persistente | En la raíz del repo desde el commit inicial. |
| P3 | Backup antes de refactors grandes | `pg_dump --inserts` vía `DIRECT_URL`. |
