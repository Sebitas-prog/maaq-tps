import { Row } from "../../core/domain/models";
import { formatValue, formatMoney } from "../../core/utils/formatters";
import { Field } from "../components/UI";
import { AreaTabbedDataTable, GroupedDataTable } from "../components/Tables";
import { ChartCard, BarChart, PieChart, LineChart } from "../components/Charts";
import { LayoutDashboard, Download, FileText, Search } from "lucide-react";
import { FormEvent } from "react";
import { useLocation } from "react-router-dom";

export function ReportesModule({
  generarReporte,
  reporteCategoria,
  setReporteCategoria,
  reporteTipos,
  updateReporte,
  reporteForm,
  AREA_OPTIONS,
  usaMesPago,
  saving,
  descargarReportePersonalizado,
  reportePersonalizado,
  analisisVisible,
  setAnalisisVisible,
  analisisEstadistico,
  countLabel,
  obrasFisicasList,
  proyectosList,
  reporteTitulo,
  reporteKpis,
  reporteResumen,
  reportePersonalizadoColumns,
  rrhhReportes
}: {
  generarReporte: (e: FormEvent) => void;
  reporteCategoria: string;
  setReporteCategoria: (val: string) => void;
  reporteTipos: { value: string; label: string; categoria: string }[];
  updateReporte: (field: any, value: any) => void;
  reporteForm: any;
  AREA_OPTIONS: string[];
  usaMesPago: boolean;
  saving: string | null;
  descargarReportePersonalizado: (tipo: any) => void;
  reportePersonalizado: Row[];
  analisisVisible: boolean;
  setAnalisisVisible: (val: any) => void;
  analisisEstadistico: any;
  countLabel: (n: number) => string;
  obrasFisicasList: Row[];
  proyectosList: Row[];
  reporteTitulo: string;
  reporteKpis: any[];
  reporteResumen: any;
  reportePersonalizadoColumns: any[];
  rrhhReportes: any;
}) {
  const location = useLocation();
  const tps = location.pathname.startsWith("/recursos_humanos") ? "tps1" : "tps2";
  const allowedCategories = tps === "tps1" ? ['rrhh'] : ['obras', 'proyectos'];

  return (
    <section className="section-grid">
      <form className="surface form-grid report-builder" onSubmit={generarReporte}>
        <div className="form-title" style={{ gridColumn: '1 / -1', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2>Generador de reportes</h2>
              <p className="form-help">Filtra por tipo de reporte, fechas, estado o busqueda libre.</p>
            </div>
            <div style={{ display: 'flex', gap: '8px', background: 'var(--surface-hover)', padding: '4px', borderRadius: '8px' }}>
              {allowedCategories.map(cat => (
                <button 
                  key={cat} 
                  type="button" 
                  className={reporteCategoria === cat ? 'primary' : 'ghost'} 
                  style={{ padding: '6px 12px', fontSize: '0.9rem', textTransform: 'capitalize' }}
                  onClick={() => {
                    setReporteCategoria(cat);
                    const firstReport = reporteTipos.find(r => r.categoria === cat);
                    if (firstReport) updateReporte("tipo", firstReport.value);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
        <Field label="Tipo de reporte">
          <select value={reporteForm.tipo} onChange={(e) => updateReporte("tipo", e.target.value)}>
            {reporteTipos.filter(item => item.categoria === reporteCategoria).map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
        {reporteCategoria === "rrhh" && (
          <Field label="Area">
            <select value={reporteForm.area} onChange={(e) => updateReporte("area", e.target.value)}>
              <option value="">Todas</option>
              {AREA_OPTIONS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Estado">
          <select value={reporteForm.estado} onChange={(e) => updateReporte("estado", e.target.value)}>
            <option value="">Todos</option>
            <option value="activo">Activo</option>
            <option value="renovado">Renovado</option>
            <option value="liquidado">Liquidado</option>
          </select>
        </Field>
        {usaMesPago ? (
          <Field label="Mes de pago">
            <input value={reporteForm.mes_pago} onChange={(e) => updateReporte("mes_pago", e.target.value)} type="month" />
          </Field>
        ) : (
          <>
            <Field label="Desde">
              <input value={reporteForm.desde} onChange={(e) => updateReporte("desde", e.target.value)} type="date" />
            </Field>
            <Field label="Hasta">
              <input value={reporteForm.hasta} onChange={(e) => updateReporte("hasta", e.target.value)} type="date" />
            </Field>
          </>
        )}
        {!usaMesPago && (
          <Field label="Dias alerta">
            <input value={reporteForm.dias} onChange={(e) => updateReporte("dias", e.target.value)} type="number" min="1" max="365" />
          </Field>
        )}
        <Field label="Limite">
          <input value={reporteForm.limit} onChange={(e) => updateReporte("limit", e.target.value)} type="number" min="1" max="5000" />
        </Field>
        <Field label="Buscar" wide>
          <input value={reporteForm.q} onChange={(e) => updateReporte("q", e.target.value)} placeholder="Nombre, DNI, contrato, obra o cargo" maxLength={80} />
        </Field>
        <div className="form-actions report-builder__actions">
          <button className="primary" disabled={saving === "reporte-personalizado"}>
            <Search size={17} />
            Generar reporte
          </button>
          <button className="ghost" type="button" onClick={() => descargarReportePersonalizado("excel")} disabled={!reportePersonalizado.length || saving === "reporte-excel"}>
            <Download size={16} />
            Excel
          </button>
          <button className="ghost" type="button" onClick={() => descargarReportePersonalizado("pdf")} disabled={!reportePersonalizado.length || saving === "reporte-pdf"}>
            <FileText size={16} />
            PDF
          </button>
          <button className={analisisVisible ? "primary" : "ghost"} type="button" onClick={() => setAnalisisVisible((current: boolean) => !current)}>
            <LayoutDashboard size={16} />
            ANALISIS ESTADISTICO
          </button>
        </div>
      </form>

      {analisisVisible && reporteCategoria === "rrhh" && (
        <section className="surface analytics-panel">
          <div className="surface-head">
            <div>
              <h2>Analisis estadistico de Recursos Humanos</h2>
              <p className="form-help">Resumen visual de contratos activos, obras, alertas y costos mensuales estimados.</p>
            </div>
            <span className="report-count">{countLabel(analisisEstadistico.contratosActivos.length)}</span>
          </div>
          <div className="analytics-kpi-grid">
            <article>
              <span>Personal activo</span>
              <strong>{formatValue(analisisEstadistico.personalActivo)}</strong>
            </article>
            <article>
              <span>Areas con personal</span>
              <strong>{formatValue(analisisEstadistico.totalAreas)}</strong>
            </article>
            <article>
              <span>Obras activas</span>
              <strong>{formatValue(analisisEstadistico.totalObras)}</strong>
            </article>
            <article>
              <span>Costo mensual estimado</span>
              <strong>{formatMoney(analisisEstadistico.totalCostoMensual)}</strong>
            </article>
          </div>
          <div className="chart-grid">
            <ChartCard title="Contratos por area" detail="Grafico de barras para comparar la carga de personal por departamento.">
              <BarChart data={analisisEstadistico.contratosPorArea} />
            </ChartCard>
            <ChartCard title="Semaforo de contratos" detail="Grafico circular segun estado de vencimiento y alerta.">
              <PieChart data={analisisEstadistico.semaforoContratos} />
            </ChartCard>
            <ChartCard title="Altas por mes" detail="Grafico de lineas con la evolucion de ingresos de personal.">
              <LineChart data={analisisEstadistico.altasPorMes} />
            </ChartCard>
            <ChartCard title="Bajas por mes" detail="Grafico de lineas con contratos liquidados segun fecha de baja.">
              <LineChart data={analisisEstadistico.bajasPorMes} />
            </ChartCard>
            <ChartCard title="Contratos por obra" detail="Ranking de obras con mayor cantidad de trabajadores asignados.">
              <BarChart data={analisisEstadistico.contratosPorObra} />
            </ChartCard>
            <ChartCard title="Costo mensual por area" detail="Estimacion calculada desde el jornal diario registrado en cada contrato activo.">
              <BarChart data={analisisEstadistico.costoMensualPorArea} valueLabel="S/" />
            </ChartCard>
          </div>
        </section>
      )}

      {analisisVisible && reporteCategoria === "obras" && (
        <section className="surface analytics-panel">
          <div className="surface-head">
            <div>
              <h2>Analisis estadistico de Obras Físicas</h2>
              <p className="form-help">Resumen de avance fisico y estado de obras.</p>
            </div>
          </div>
          <div className="chart-grid">
            <ChartCard title="Estado Operativo" detail="Distribución según el estado de las obras.">
              <PieChart data={[
                { label: 'Verde (Ejecución)', value: obrasFisicasList.filter(o => o.EstadoOperativo === 'En Ejecución').length, color: '#22c55e' },
                { label: 'Amarillo (Pausa/Plan)', value: obrasFisicasList.filter(o => o.EstadoOperativo === 'En Planificación' || o.EstadoOperativo === 'En Pausa').length, color: '#eab308' },
                { label: 'Rojo (Suspendido)', value: obrasFisicasList.filter(o => o.EstadoOperativo === 'Suspendido' || o.EstadoOperativo === 'Cancelado').length, color: '#ef4444' }
              ].filter(x => x.value > 0)} />
            </ChartCard>
            <ChartCard title="Top Obras por Avance" detail="Ranking de las 5 obras con mayor progreso.">
              <BarChart data={obrasFisicasList.slice().sort((a,b) => (Number(b.AvanceFisico)||0) - (Number(a.AvanceFisico)||0)).slice(0, 5).map(o => ({ label: String(o.NombreProyecto || 'Obra').substring(0, 15), value: Number(o.AvanceFisico) || 0 }))} valueLabel="%" />
            </ChartCard>
            <ChartCard title="Valorización por Obra" detail="Top 5 obras con mayor valorización actual.">
              <BarChart data={obrasFisicasList.slice().sort((a,b) => (Number(b.ValorizacionActual)||0) - (Number(a.ValorizacionActual)||0)).slice(0, 5).map(o => ({ label: String(o.NombreProyecto || 'Obra').substring(0, 15), value: Number(o.ValorizacionActual) || 0 }))} valueLabel="S/" />
            </ChartCard>
            <ChartCard title="Obras por Jefe" detail="Distribución de obras por Jefe de Proyecto.">
              <PieChart data={Object.entries(obrasFisicasList.reduce((acc:any, o) => { const jefe = o.JefeProyecto || 'Sin Asignar'; acc[jefe] = (acc[jefe] || 0) + 1; return acc; }, {})).map(([k,v]) => ({ label: k, value: v as number }))} />
            </ChartCard>
          </div>
        </section>
      )}

      {analisisVisible && reporteCategoria === "proyectos" && (
        <section className="surface analytics-panel">
          <div className="surface-head">
            <div>
              <h2>Analisis estadistico de Proyectos</h2>
              <p className="form-help">Distribución de presupuestos por sector y principales proyectos.</p>
            </div>
          </div>
          <div className="chart-grid">
            <ChartCard title="Proyectos por Sector" detail="Distribución de proyectos según sector.">
              <PieChart data={Object.entries(proyectosList.reduce((acc:any, p) => { acc[p.Sector] = (acc[p.Sector] || 0) + 1; return acc; }, {})).map(([k,v]) => ({ label: k, value: v as number }))} />
            </ChartCard>
            <ChartCard title="Top Presupuestos" detail="Proyectos con mayor presupuesto asignado.">
              <BarChart data={proyectosList.slice().sort((a,b) => (Number(b.Presupuesto)||0) - (Number(a.Presupuesto)||0)).slice(0, 5).map(p => ({ label: String(p.NombreProyecto || 'Proyecto').substring(0, 15), value: Number(p.Presupuesto) || 0 }))} valueLabel="S/" />
            </ChartCard>
            <ChartCard title="Proyectos por Jefe" detail="Carga de proyectos por responsable.">
              <PieChart data={Object.entries(proyectosList.reduce((acc:any, p) => { const jefe = p.JefeProyecto || p.jefe_proyecto || 'Sin Asignar'; acc[jefe] = (acc[jefe] || 0) + 1; return acc; }, {})).map(([k,v]) => ({ label: k, value: v as number }))} />
            </ChartCard>
          </div>
        </section>
      )}

      <section className="surface report-surface">
        <div className="surface-head">
          <h2>Resultado del reporte</h2>
          <span className="report-count">{countLabel(reportePersonalizado.length)}</span>
        </div>
        {reportePersonalizado.length > 0 && (
          <div className="report-model">
            <div className="report-model__cover">
              <span>Modelo de reporte</span>
              <h3>{reporteTitulo}</h3>
              <p>Resumen ejecutivo, filtros aplicados y detalle operativo agrupado por area.</p>
            </div>
            <div className="action-grid" style={{ marginBottom: '24px' }}>
              {reporteKpis.map((item) => (
                <article style={{ background: 'var(--surface)', border: '1px solid var(--border)' }} key={`${item.label}-${item.value}`}>
                  <span style={{ color: 'var(--muted)', display: 'block', marginBottom: '8px', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</span>
                  <strong style={{ fontSize: '1.4rem', color: `var(--${item.tone === 'positive' ? 'teal' : item.tone === 'negative' ? 'rose' : 'ink'})` }}>{item.value}</strong>
                </article>
              ))}
            </div>
            <div className="report-filter-strip">
              <span>Area: <strong>{reporteForm.area || "Todas"}</strong></span>
              <span>Estado: <strong>{reporteForm.estado || "Todos"}</strong></span>
              <span>Desde: <strong>{reporteForm.desde || "-"}</strong></span>
              <span>Hasta: <strong>{reporteForm.hasta || "-"}</strong></span>
              <span>Mes: <strong>{usaMesPago ? reporteForm.mes_pago : "-"}</strong></span>
              <span>Busqueda: <strong>{reporteForm.q || "-"}</strong></span>
            </div>
            <div className="report-area-summary">
              {reporteResumen.areas.slice(0, 8).map((area: any) => (
                <span key={area.area}>
                  {area.area}
                  <strong>{countLabel(area.registros)}</strong>
                </span>
              ))}
            </div>
          </div>
        )}
        <GroupedDataTable
          columns={reportePersonalizadoColumns}
          rows={reportePersonalizado}
          empty="Genera un reporte para ver resultados"
          collapsible={reportePersonalizado.length > 80}
          defaultOpen
          scrollRows={reportePersonalizado.length > 80}
          searchable={reportePersonalizado.length > 80}
          searchPlaceholder="Filtrar por nombre"
        />
      </section>

      {tps === "tps1" && (
        <div className="report-sections">
        <AreaTabbedDataTable
          title="Personal activo por area"
          hideAreaTabs={false}
          enableSemaforoFilter={false}
          actions={<span className="report-count">{countLabel(rrhhReportes.personal_activo.length)}</span>}
          columns={[
            { key: "Empleado", label: "Empleado" },
            { key: "NumeroDocumento", label: "Documento" },
            { key: "Obra", label: "Obra" },
            { key: "Cargo", label: "Cargo" },
            { key: "FechaFin", label: "Fin" }
          ]}
          rows={rrhhReportes.personal_activo}
          empty="No hay personal activo"
        />
        <br />
        <AreaTabbedDataTable
          title="Planilla total por area"
          hideAreaTabs={false}
          enableSemaforoFilter={false}
          actions={<span className="report-count">{countLabel(rrhhReportes.planilla_total.length)}</span>}
          columns={[
            { key: "Empleado", label: "Empleado" },
            { key: "Jornal", label: "Jornal" },
            { key: "Extras", label: "Extras" },
            { key: "TotalDestajo", label: "Destajo" },
            { key: "TotalPlanilla", label: "Total" }
          ]}
          rows={rrhhReportes.planilla_total}
          empty="No hay planilla acumulada"
        />
      </div>
      )}
    </section>
  );
}
