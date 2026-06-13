import { getActiveTenant } from "@/lib/cash/tenant";
import { listCategories, listMovements } from "@/lib/cash/queries";
import { parseMonthParam, monthRangeUTC } from "@/lib/cash/month";
import { CajaView } from "@/components/caja/CajaView";

// El resumen del mes se deriva en el cliente desde la lista (ver summarize),
// para que las actualizaciones optimistas queden consistentes.
export default async function CajaPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { month } = await searchParams;
  const selection = parseMonthParam(month);
  const range = monthRangeUTC(selection);

  const tenant = await getActiveTenant();
  const [categories, movements] = await Promise.all([
    listCategories(tenant.id),
    listMovements(tenant.id, range),
  ]);

  return (
    <CajaView selection={selection} categories={categories} movements={movements} />
  );
}
