// PULSO — resolución de la URL de conexión de la APP.
// En producción se usa siempre DATABASE_URL (pooler de Supabase).
// En desarrollo, si DATABASE_URL todavía es el placeholder de .env.local
// (contiene "<...>") o está vacío, se cae a SHADOW_DATABASE_URL (pulso_shadow)
// para poder correr/probar localmente sin tocar Supabase ni .env.local.

/** Devuelve la connection string que debe usar la APP en runtime. */
export function resolveAppDatabaseUrl(): string {
  const dbUrl = process.env.DATABASE_URL?.trim();
  const isProd = process.env.NODE_ENV === "production";
  const isPlaceholder = !dbUrl || dbUrl.includes("<");

  if (!isProd && isPlaceholder) {
    const shadow = process.env.SHADOW_DATABASE_URL?.trim();
    if (shadow) return shadow;
  }

  if (dbUrl && !isPlaceholder) return dbUrl;

  throw new Error(
    "No hay connection string usable: definí DATABASE_URL (o SHADOW_DATABASE_URL en dev) en .env.local.",
  );
}
