import { RrhhDashboardData, Row } from "../../core/domain/models";
import { formatValue, formatMoney } from "../../core/utils/formatters";
import { SemaforoBadge } from "../components/UI";
import { GroupedDataTable } from "../components/Tables";
import { PieChart, BarChart } from "../components/Charts";
import { useLocation } from "react-router-dom";

const companyFacts = [
  { label: "Organizacion", value: "Constructora MAAQ Arquitectos e Ingenieros S.A.C." },
  { label: "Ubicacion", value: "Tingo Maria, provincia de Leoncio Prado, Peru" },
  { label: "Especialidad", value: "Arquitectura, ingenieria y construccion civil" },
  { label: "Sistema", value: "TPS para control de personal, contratos, asistencia y destajo" }
];

export function DashboardModule({
  rrhhDashboard,
  proyectosList,
  obrasFisicasList
}: {
  rrhhDashboard: RrhhDashboardData | null;
  proyectosList: Row[];
  obrasFisicasList: Row[];
}) {
  const location = useLocation();
  const isTPS2 = location.pathname.startsWith("/logistica_empresarial");

  const tps2Facts = [
    { label: "Organización", value: "Constructora MAAQ Arquitectos e Ingenieros S.A.C." },
    { label: "Módulo", value: "Logística y Obras" },
    { label: "Enfoque", value: "Control de ejecuciones, presupuestos, valorizaciones y requerimientos" }
  ];

  const currentFacts = isTPS2 ? tps2Facts : companyFacts;
  return (
    <section className="section-grid">
      <section className="company-hero">
        <div className="company-hero__copy">
          <p className="eyebrow">Panel de Control Ejecutivo</p>
          <h2>{isTPS2 ? "Dashboard de Logística y Proyectos" : "Dashboard de Operaciones y Recursos Humanos"}</h2>
          <p>
            {isTPS2 
              ? "Métricas en tiempo real sobre ejecución de obras, presupuestos y control logístico para la toma de decisiones ágil."
              : "Métricas en tiempo real sobre contratos, personal y proyectos en curso para la toma de decisiones ágil."}
          </p>
        </div>
        <div className="fact-grid">
          {currentFacts.map((fact) => (
            <article className="fact" key={fact.label}>
              <span>{fact.label}</span>
              <strong>{fact.value}</strong>
            </article>
          ))}
        </div>
      </section>

      {!isTPS2 ? (
        <>
          <div className="kpi-grid">
            {Object.entries(rrhhDashboard?.kpis ?? {}).map(([key, value]) => (
              <article className="kpi" key={key}>
                <span>{key.replace(/_/g, " ")}</span>
                <strong>{formatValue(value)}</strong>
              </article>
            ))}
          </div>

          <div className="split">
            <section className="surface">
              <h2>Semáforo de contratos</h2>
              <PieChart
                data={(rrhhDashboard?.semaforo ?? []).map(row => ({
                  label: String(row.Semaforo),
                  value: Number(row.total),
                  color: String(row.Semaforo).toLowerCase() === 'rojo' ? '#ef4444' : String(row.Semaforo).toLowerCase() === 'verde' ? '#10b981' : '#f59e0b'
                }))}
              />
            </section>
            <section className="surface">
              <h2>Últimos contratos</h2>
              <GroupedDataTable
                columns={[
                  { key: "CodigoContrato", label: "Contrato" },
                  { key: "Empleado", label: "Empleado" },
                  { key: "Obra", label: "Obra" },
                  { key: "Semaforo", label: "Estado", render: (row) => <SemaforoBadge value={row.Semaforo} /> }
                ]}
                rows={rrhhDashboard?.ultimos_contratos ?? []}
                empty="No hay contratos registrados"
              />
            </section>
          </div>
        </>
      ) : (
        <>
          <div className="kpi-grid">
            <article className="kpi">
              <span>Total Proyectos</span>
              <strong>{formatValue(proyectosList.length)}</strong>
            </article>
            <article className="kpi">
              <span>Presupuesto Total (Estimado)</span>
              <strong>{formatMoney(proyectosList.reduce((acc, p) => acc + (Number(p.Presupuesto) || 0), 0))}</strong>
            </article>
            <article className="kpi">
              <span>Obras Físicas en Ejecución</span>
              <strong>{formatValue(obrasFisicasList.filter(o => o.EstadoOperativo === 'En Ejecución').length)}</strong>
            </article>
          </div>

          <div className="split">
            <section className="surface">
              <h2>Estado de Obras Físicas</h2>
              <PieChart
                data={[
                  { label: 'Verde (Ejecución)', value: obrasFisicasList.filter(o => o.EstadoOperativo === 'En Ejecución').length, color: '#22c55e' },
                  { label: 'Amarillo (Pausa/Plan)', value: obrasFisicasList.filter(o => o.EstadoOperativo === 'En Planificación' || o.EstadoOperativo === 'En Pausa').length, color: '#eab308' },
                  { label: 'Rojo (Suspendido)', value: obrasFisicasList.filter(o => o.EstadoOperativo === 'Suspendido' || o.EstadoOperativo === 'Cancelado').length, color: '#ef4444' }
                ].filter(x => x.value > 0)}
              />
            </section>
            <section className="surface">
              <h2>Proyectos con Mayor Presupuesto</h2>
              <BarChart 
                data={proyectosList.slice().sort((a,b) => (Number(b.Presupuesto)||0) - (Number(a.Presupuesto)||0)).slice(0, 5).map(p => ({ label: p.NombreProyecto?.substring(0, 15) || 'Proyecto', value: Number(p.Presupuesto) || 0 }))} 
                valueLabel="S/" 
              />
            </section>
          </div>
        </>
      )}
    </section>
  );
}
