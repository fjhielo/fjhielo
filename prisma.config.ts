// PULSO — Configuración de Prisma 7.
// El CLI de Prisma usa este archivo para schema, migraciones y datasource.
//
// REGLAS (DECISIONES.md T3/T4):
// - Todo DDL/migración va por DIRECT_URL (no por el pooler DATABASE_URL).
// - shadowDatabaseUrl: base local `pulso_shadow` (ver .env.local).
// - Variables de entorno se cargan desde .env.local (no .env).
//   La app Next.js carga .env.local automáticamente; acá lo hacemos explícito
//   para el CLI de Prisma y para los scripts (seed) corridos con tsx.
import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local" });

import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // DDL/introspección/migrate resolve → conexión directa, no el pooler.
    url: process.env["DIRECT_URL"],
    // Shadow DB local para validar/derivar migraciones.
    shadowDatabaseUrl: process.env["SHADOW_DATABASE_URL"],
  },
});
