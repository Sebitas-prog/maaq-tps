import { Row } from "../../core/domain/models";
import { formatValue, formatMoney } from "../../core/utils/formatters";
import { Field, Modal, CatalogField } from "../components/UI";
import { AreaTabbedDataTable, DataTable } from "../components/Tables";
import { Save, Building2, Activity, BarChart2, Eye, Edit2, WalletCards, Coins, TrendingUp, HardHat, FileText } from "lucide-react";
import { FormEvent } from "react";
import { Catalogs } from "../../infrastructure/http/api";

export function ProyectosModule({
  proyectoSeleccionado,
  setProyectoSeleccionado,
  showProyectoModal,
  setShowProyectoModal,
  proyectoForm,
  setProyectoForm,
  saveProyecto,
  saving,
  catalogs,
  proyectosList,
  cargarProyecto,
  proyectoValorizacion,
  showAvanceModal,
  setShowAvanceModal,
  proyectoAvanceForm,
  setProyectoAvanceForm,
  saveProyectoAvance,
  proyectoAvances,
  showCambioModal,
  setShowCambioModal,
  proyectoCambioForm,
  setProyectoCambioForm,
  saveProyectoCambio,
  proyectoCambios,
  aprobarProyectoCambio
}: {
  proyectoSeleccionado: any;
  setProyectoSeleccionado: (val: any) => void;
  showProyectoModal: boolean;
  setShowProyectoModal: (val: boolean) => void;
  proyectoForm: any;
  setProyectoForm: (val: any) => void;
  saveProyecto: (e: FormEvent) => void;
  saving: string | null;
  catalogs: Catalogs;
  proyectosList: Row[];
  cargarProyecto: (id: number) => void;
  proyectoValorizacion: any;
  showAvanceModal: boolean;
  setShowAvanceModal: (val: boolean) => void;
  proyectoAvanceForm: any;
  setProyectoAvanceForm: (val: any) => void;
  saveProyectoAvance: (e: FormEvent) => void;
  proyectoAvances: Row[];
  showCambioModal: boolean;
  setShowCambioModal: (val: boolean) => void;
  proyectoCambioForm: any;
  setProyectoCambioForm: (val: any) => void;
  saveProyectoCambio: (e: FormEvent) => void;
  proyectoCambios: Row[];
  aprobarProyectoCambio: (idCambio: number, estado: any) => Promise<void>;
}) {
  return (
    <section className="section-grid">
      {!proyectoSeleccionado ? (
        <>
          <Modal isOpen={showProyectoModal} onClose={() => setShowProyectoModal(false)} title="Nuevo Proyecto" maxWidth="800px">
            <form className="form-grid" onSubmit={saveProyecto}>
              <Field label="Nombre del Proyecto">
                <input value={proyectoForm.nombre} onChange={(e) => setProyectoForm({ ...proyectoForm, nombre: e.target.value })} required maxLength={100} />
              </Field>
              <CatalogField label="Sector" value={proyectoForm.id_sector} onChange={(v) => setProyectoForm({ ...proyectoForm, id_sector: v })} items={catalogs["tipo-sector"]} />
              <CatalogField label="Tipo de Edificación" value={proyectoForm.id_tipo_edificacion} onChange={(v) => setProyectoForm({ ...proyectoForm, id_tipo_edificacion: v })} items={catalogs["tipo-edificacion"]} />
              <Field label="Objetivo" wide>
                <textarea value={proyectoForm.objetivo} onChange={(e) => setProyectoForm({ ...proyectoForm, objetivo: e.target.value })} required maxLength={250} />
              </Field>
              <Field label="Presupuesto Inicial (S/)">
                <input value={proyectoForm.presupuesto} onChange={(e) => setProyectoForm({ ...proyectoForm, presupuesto: e.target.value })} type="number" min="0" step="0.01" required />
              </Field>
              <Field label="Jefe de Proyecto">
                <input value={proyectoForm.jefe_proyecto} onChange={(e) => setProyectoForm({ ...proyectoForm, jefe_proyecto: e.target.value })} required maxLength={80} />
              </Field>
              <Field label="Descripción Historial" wide>
                <input value={proyectoForm.historial_descripcion} onChange={(e) => setProyectoForm({ ...proyectoForm, historial_descripcion: e.target.value })} required maxLength={200} />
              </Field>
              <Field label="Fecha de Actualización">
                <input value={proyectoForm.fecha_actualizacion} onChange={(e) => setProyectoForm({ ...proyectoForm, fecha_actualizacion: e.target.value })} type="date" required />
              </Field>
              <CatalogField label="Estado" value={proyectoForm.id_tipo_estado} onChange={(v) => setProyectoForm({ ...proyectoForm, id_tipo_estado: v })} items={catalogs["tipo-estado"]} />
              
              <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
                <button className="primary" disabled={saving === "proyecto"}>
                  <Save size={17} />
                  Guardar Proyecto
                </button>
              </div>
            </form>
          </Modal>

          <section className="surface action-panel" style={{ marginBottom: '24px' }}>
            <h2>Resumen Global de Proyectos</h2>
            <div className="action-grid">
              <article>
                <Building2 size={18} />
                <span>Total de Proyectos</span>
                <strong>{proyectosList.length}</strong>
              </article>
              <article>
                <Activity size={18} />
                <span>Proyectos Activos</span>
                <strong>{proyectosList.filter(p => p.Estado === 'Activo' || p.Estado === 'En Ejecución').length}</strong>
              </article>
              <article>
                <BarChart2 size={18} />
                <span>Presupuesto Global</span>
                <strong>S/ {formatValue(proyectosList.reduce((acc, p) => acc + (Number(p.Presupuesto) || 0), 0))}</strong>
              </article>
            </div>
          </section>

          <AreaTabbedDataTable
            title="Directorio de Proyectos"
            hideAreaTabs={false}
            enableSemaforoFilter={false}
            actions={
              <button className="primary" onClick={() => setShowProyectoModal(true)}>
                + Nuevo Proyecto
              </button>
            }
            columns={[
              { key: "IDproyecto", label: "ID" },
              { key: "NombreProyecto", label: "Nombre" },
              { key: "Sector", label: "Sector" },
              { key: "Presupuesto", label: "Presupuesto", render: (row) => `S/ ${formatMoney(Number(row.Presupuesto))}` },
              { key: "JefeProyecto", label: "Jefe" },
              { key: "Estado", label: "Estado" },
              {
                key: "acciones",
                label: "Acciones",
                render: (row) => (
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="ghost" style={{ padding: '4px', color: 'var(--muted)' }} title="Ver Detalle" onClick={() => cargarProyecto(Number(row.IDproyecto))}>
                      <Eye size={16} />
                    </button>
                    <button className="ghost" style={{ padding: '4px', color: 'var(--muted)' }} title="Editar proyecto">
                      <Edit2 size={16} />
                    </button>
                  </div>
                )
              }
            ]}
            rows={proyectosList}
            empty="No hay proyectos registrados"
          />
        </>
      ) : (
        <div className="section-grid">
          <div className="surface" style={{ padding: '32px' }}>
            <div className="surface-head" style={{ marginBottom: '32px' }}>
              <div>
                <p className="eyebrow" style={{ color: 'var(--primary)', fontWeight: 600 }}>Proyecto #{proyectoSeleccionado.IDproyecto}</p>
                <h2 style={{ fontSize: '1.8rem', letterSpacing: '-0.02em', margin: '4px 0 0 0' }}>{proyectoSeleccionado.NombreProyecto ?? proyectoSeleccionado.Nombre}</h2>
              </div>
              <button className="ghost" onClick={() => setProyectoSeleccionado(null)}>
                Volver a la lista
              </button>
            </div>
            
            {proyectoValorizacion && (
              <div className="action-grid" style={{ marginBottom: '32px' }}>
                <article style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <WalletCards size={18} style={{ color: 'var(--teal)' }} />
                  <span style={{ color: 'var(--muted)' }}>Presupuesto Base</span>
                  <strong style={{ fontSize: '1.25rem' }}>{formatMoney(Number(proyectoValorizacion.presupuesto_base))}</strong>
                </article>
                <article style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <Coins size={18} style={{ color: 'var(--amber)' }} />
                  <span style={{ color: 'var(--muted)' }}>Presupuesto Adicional</span>
                  <strong style={{ fontSize: '1.25rem' }}>{formatMoney(Number(proyectoValorizacion.presupuesto_adicional))}</strong>
                </article>
                <article style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <TrendingUp size={18} style={{ color: 'var(--teal)' }} />
                  <span style={{ color: 'var(--muted)' }}>Presupuesto Total</span>
                  <strong style={{ fontSize: '1.25rem' }}>{formatMoney(Number(proyectoValorizacion.presupuesto_total))}</strong>
                </article>
                <article style={{ background: 'linear-gradient(135deg, var(--rose) 0%, #be123c 100%)', color: '#fff', border: 'none' }}>
                  <Activity size={18} style={{ color: '#fff' }} />
                  <span style={{ color: 'rgba(255,255,255,0.8)' }}>Valorización ({proyectoValorizacion.ultimo_avance_pct}%)</span>
                  <strong style={{ fontSize: '1.25rem', color: '#fff' }}>{formatMoney(Number(proyectoValorizacion.valorizacion))}</strong>
                </article>
              </div>
            )}
            
            <div className="action-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
              <article style={{ padding: '16px', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px' }}>
                <div style={{ padding: '10px', background: 'var(--surface-hover)', borderRadius: '8px' }}><HardHat size={20} style={{ color: 'var(--ink)' }} /></div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Jefe de Proyecto</span>
                  <strong style={{ fontSize: '1rem', color: 'var(--ink)' }}>{proyectoSeleccionado.JefeProyecto}</strong>
                </div>
              </article>
              <article style={{ padding: '16px', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px' }}>
                <div style={{ padding: '10px', background: 'var(--surface-hover)', borderRadius: '8px' }}><Building2 size={20} style={{ color: 'var(--ink)' }} /></div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Sector / Edificación</span>
                  <strong style={{ fontSize: '1rem', color: 'var(--ink)' }}>{proyectoSeleccionado.Sector} — {proyectoSeleccionado.TipoEdificacion}</strong>
                </div>
              </article>
              <article style={{ padding: '16px', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px', gridColumn: '1 / -1' }}>
                <div style={{ padding: '10px', background: 'var(--surface-hover)', borderRadius: '8px' }}><FileText size={20} style={{ color: 'var(--ink)' }} /></div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Objetivo</span>
                  <strong style={{ fontSize: '1rem', color: 'var(--ink)', fontWeight: 400 }}>{proyectoSeleccionado.Objetivo}</strong>
                </div>
              </article>
            </div>
          </div>

          <div>
            <Modal isOpen={showAvanceModal} onClose={() => setShowAvanceModal(false)} title="Registrar Avance (Metrados)">
              <form className="form-grid" onSubmit={saveProyectoAvance}>
                <Field label="Fecha">
                  <input value={proyectoAvanceForm.fecha} onChange={(e) => setProyectoAvanceForm({ ...proyectoAvanceForm, fecha: e.target.value })} type="date" required />
                </Field>
                <Field label="Partida">
                  <input value={proyectoAvanceForm.partida} onChange={(e) => setProyectoAvanceForm({ ...proyectoAvanceForm, partida: e.target.value })} required maxLength={120} />
                </Field>
                <Field label="Metrado">
                  <input value={proyectoAvanceForm.metrado} onChange={(e) => setProyectoAvanceForm({ ...proyectoAvanceForm, metrado: e.target.value })} type="number" min="0" step="0.01" required />
                </Field>
                <Field label="Porcentaje Completado (%)">
                  <input value={proyectoAvanceForm.porcentaje_completado} onChange={(e) => setProyectoAvanceForm({ ...proyectoAvanceForm, porcentaje_completado: e.target.value })} type="number" min="0" max="100" step="0.01" required />
                </Field>
                <Field label="Observación" wide>
                  <textarea value={proyectoAvanceForm.observacion} onChange={(e) => setProyectoAvanceForm({ ...proyectoAvanceForm, observacion: e.target.value })} maxLength={250} />
                </Field>
                <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
                  <button className="primary" disabled={saving === "proyecto-avance"}>
                    <Save size={17} />
                    Registrar Avance
                  </button>
                </div>
              </form>
            </Modal>

            <div className="section-grid">
              <section className="surface">
                <div className="surface-head">
                  <h2>Historial de Avances</h2>
                  <button className="primary" onClick={() => setShowAvanceModal(true)}>
                    + Registrar Avance
                  </button>
                </div>
                <DataTable
                  columns={[
                    { key: "Fecha", label: "Fecha" },
                    { key: "Partida", label: "Partida" },
                    { key: "Metrado", label: "Metrado" },
                    { key: "PorcentajeCompletado", label: "Porcentaje", render: (row) => `${row.PorcentajeCompletado}%` },
                    { key: "Observacion", label: "Observación" }
                  ]}
                  rows={proyectoAvances}
                  empty="No hay avances registrados para este proyecto"
                />
              </section>
            </div>

            <Modal isOpen={showCambioModal} onClose={() => setShowCambioModal(false)} title="Solicitar Adicional / RFI">
              <form className="form-grid" onSubmit={saveProyectoCambio}>
                <Field label="Tipo" wide>
                  <select value={proyectoCambioForm.tipo} onChange={(e) => setProyectoCambioForm({ ...proyectoCambioForm, tipo: e.target.value })} required>
                    <option value="RFI">RFI (Consulta Técnica)</option>
                    <option value="Adicional">Adicional de Obra</option>
                  </select>
                </Field>
                <Field label="Monto Adicional (S/)" wide>
                  <input value={proyectoCambioForm.monto_adicional} onChange={(e) => setProyectoCambioForm({ ...proyectoCambioForm, monto_adicional: e.target.value })} type="number" min="0" step="0.01" required />
                </Field>
                <Field label="Descripción" wide>
                  <textarea value={proyectoCambioForm.descripcion} onChange={(e) => setProyectoCambioForm({ ...proyectoCambioForm, descripcion: e.target.value })} required maxLength={250} />
                </Field>
                <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
                  <button className="primary" disabled={saving === "proyecto-cambio"}>
                    <Save size={17} />
                    Enviar Solicitud
                  </button>
                </div>
              </form>
            </Modal>

            <div className="section-grid">
              <section className="surface">
                <div className="surface-head">
                  <h2>Control de Cambios y RFIs</h2>
                  <button className="primary" onClick={() => setShowCambioModal(true)}>
                    + Solicitar Adicional / RFI
                  </button>
                </div>
                <DataTable
                  columns={[
                    { key: "Tipo", label: "Tipo" },
                    { key: "Descripcion", label: "Descripción" },
                    { key: "MontoAdicional", label: "Monto", render: (row) => formatMoney(Number(row.MontoAdicional)) },
                    { key: "Estado", label: "Estado" },
                    {
                      key: "acciones",
                      label: "Acciones",
                      render: (row) => (
                        <div className="row-actions">
                          {String(row.Estado).toLowerCase() === "pendiente" && (
                            <>
                              <button className="ghost ghost--compact action-button action-button--green" onClick={() => aprobarProyectoCambio(Number(row.IDcambio), "aprobado")}>
                                Aprobar
                              </button>
                              <button className="ghost ghost--compact action-button action-button--red" onClick={() => aprobarProyectoCambio(Number(row.IDcambio), "rechazado")}>
                                Rechazar
                              </button>
                            </>
                          )}
                        </div>
                      )
                    }
                  ]}
                  rows={proyectoCambios}
                  empty="No hay cambios o RFIs registrados"
                />
              </section>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
