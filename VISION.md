# PULSO — Visión del proyecto

> "El pulso de tu fábrica." Sistema de control total para la fábrica de hielo y embotelladora de agua FJ Hielo (Bandera, Santiago del Estero).

## Qué es

Plataforma web (PWA) que le da al dueño control absoluto de su fábrica: cada peso que entra y sale, el costo real de producir cada unidad, el precio mínimo de venta para no perder dinero, stock, clientes y cuenta corriente.

**Usuario principal en V1: Joaquín (OWNER).** El empleado y otros roles vienen después. No hay interfaz para clientes finales: los pedidos siguen llegando por WhatsApp.

## El problema que resuelve

La fábrica opera hace años sin ningún sistema digital:
- No se sabe con precisión cuánto cuesta producir una bolsa de 3,5 kg, una de 9 kg o un bidón de 20L.
- El precio de venta se fija por intuición/mercado, no por costos.
- No hay registro de ingresos/egresos → no se sabe el resultado neto del mes.
- No hay control de stock, ni cuenta corriente de clientes, ni trazabilidad de bidones retornables ni de heladeras prestadas.

## La pregunta central que responde el sistema

**"¿A cuánto tengo que vender cada producto para no perder plata, considerando que mi volumen cambia 4x entre verano e invierno?"**

El costo unitario NO es fijo: los gastos fijos se absorben según volumen. El sistema calcula el costo unitario en tres escenarios (verano / invierno / promedio anual) y muestra el precio mínimo en cada uno.

## Módulos (visión completa)

1. **Caja** — libro de movimientos: todo ingreso y egreso, categorizado, con medio de pago. Resultado neto mensual.
2. **Costos y Pricing** — gastos fijos (incl. amortización de máquinas), costos variables por unidad (incl. kWh/kg), absorción de fijos por escenario estacional, punto de equilibrio, simulador de precio, costo de reparto separado.
3. **Producción y Stock** — registro diario de producción, stock auto-calculado, histórico estacional que alimenta el módulo de costos.
4. **Clientes y Cuenta Corriente** — ficha, deuda/pagos, ranking de morosos, trazabilidad de bidones por cliente y heladeras prestadas.
5. **Ventas** — carga rápida (cliente + producto + cantidad) que descuenta stock y mueve caja o cta. cte.
6. **Dashboard** — caja del mes, margen por producto, stock, top deudores, semáforo de punto de equilibrio.

## Roadmap

| Fase | Contenido | Estado |
|------|-----------|--------|
| 1 | Fundaciones + Caja + Costos/Pricing | ← ACTUAL |
| 2 | Producción + Stock | Pendiente |
| 3 | Clientes + Cta. Cte. + Ventas rápidas | Pendiente |
| 4 | Bidones retornables + heladeras prestadas | Pendiente |
| 5 | Fichaje empleado (GPS + tareas) | Pendiente |
| 6 | SaaS público multi-tenant | Solo si el sistema demuestra valor |

## Contexto del negocio real (datos de referencia)

- Máquina de hielo: ~2.500 kg/día de capacidad. Producción según demanda, fuerte estacionalidad.
- Productos: bolsa 3,5 kg, bolsa 9 kg, bidón retornable 20L (llenado semiautomático). Bidón nuevo ≈ $7.000 (depósito/envase).
- ~20 clientes de hielo (estaciones YPF/Puma en Bandera, YPF en Los Juríes a 60 km, supermercados, kioscos 24hs) con heladeras prestadas; 10–15 clientes de agua.
- 1 empleado, turno cortado.
- Facturación formal para clientes grandes; efectivo/transferencia para chicos.

## Principio rector

Multi-tenant en el **schema** desde el día 1 (`tenantId` en todo), single-tenant en el **producto**. No se construye onboarding, planes ni billing SaaS hasta que el sistema demuestre valor en la fábrica propia.
