export default function DashboardPage() {
  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Pulso</h1>
        <p className="text-sm text-slate-500">El pulso de tu fábrica.</p>
      </header>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
        <p className="text-sm text-slate-500">
          Dashboard en construcción. Acá vas a ver la caja del mes, el margen
          por producto, el stock y el semáforo de punto de equilibrio.
        </p>
      </div>
    </section>
  );
}
