export default function ConfigPage() {
  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Configuración</h1>
        <p className="text-sm text-slate-500">Parámetros de la fábrica.</p>
      </header>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
        <p className="text-sm text-slate-500">
          Tarifa de kWh, ratios kWh/kg y kWh/bidón, % de reparto de fijos entre
          líneas y costo de reparto.
        </p>
      </div>
    </section>
  );
}
