import { Row } from "../../core/domain/models";
import { Field, Modal } from "../components/UI";
import { AreaTabbedDataTable } from "../components/Tables";
import { Save, ClipboardCheck, AlertTriangle, Package, ShieldCheck, Truck } from "lucide-react";
import { FormEvent } from "react";

export function LogisticaModule({
  showLogisticaReqModal,
  setShowLogisticaReqModal,
  logisticaReqForm,
  setLogisticaReqForm,
  saveLogisticaReq,
  proyectosList,
  saving,
  showLogisticaRecepcionModal,
  setShowLogisticaRecepcionModal,
  logisticaRecepcionForm,
  setLogisticaRecepcionForm,
  saveLogisticaRecepcion,
  logisticaReqs,
  logisticaKardex,
  aprobarLogisticaReqStock
}: {
  showLogisticaReqModal: boolean;
  setShowLogisticaReqModal: (val: boolean) => void;
  logisticaReqForm: any;
  setLogisticaReqForm: (val: any) => void;
  saveLogisticaReq: (e: FormEvent) => void;
  proyectosList: Row[];
  saving: string | null;
  showLogisticaRecepcionModal: boolean;
  setShowLogisticaRecepcionModal: (val: boolean) => void;
  logisticaRecepcionForm: any;
  setLogisticaRecepcionForm: (val: any) => void;
  saveLogisticaRecepcion: (e: FormEvent) => void;
  logisticaReqs: Row[];
  logisticaKardex: Row[];
  aprobarLogisticaReqStock: (idReq: number, estado: any) => Promise<void>;
}) {
  return (
    <section className="section-grid">
      <Modal isOpen={showLogisticaReqModal} onClose={() => setShowLogisticaReqModal(false)} title="Solicitud de Materiales">
        <form className="form-grid" onSubmit={saveLogisticaReq}>
          <Field label="Proyecto" wide>
            <select value={logisticaReqForm.id_proyecto} onChange={(e) => setLogisticaReqForm({ ...logisticaReqForm, id_proyecto: e.target.value })} required>
              <option value="">Seleccionar Proyecto</option>
              {proyectosList.map((p) => (
                <option key={String(p.IDproyecto)} value={String(p.IDproyecto)}>
                  {p.NombreProyecto ?? p.Nombre}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Partida">
            <input value={logisticaReqForm.partida} onChange={(e) => setLogisticaReqForm({ ...logisticaReqForm, partida: e.target.value })} required maxLength={120} />
          </Field>
          <Field label="Material / Insumo">
            <input value={logisticaReqForm.material} onChange={(e) => setLogisticaReqForm({ ...logisticaReqForm, material: e.target.value })} required maxLength={120} />
          </Field>
          <Field label="Cantidad Solicitada">
            <input value={logisticaReqForm.cantidad} onChange={(e) => setLogisticaReqForm({ ...logisticaReqForm, cantidad: e.target.value })} type="number" min="0" step="0.01" required />
          </Field>
          <Field label="Unidad de Medida">
            <select value={logisticaReqForm.unidad_medida} onChange={(e) => setLogisticaReqForm({ ...logisticaReqForm, unidad_medida: e.target.value })} required>
              <option value="GLB">Global (GLB)</option>
              <option value="UND">Unidad (UND)</option>
              <option value="M3">Metro Cúbico (M3)</option>
              <option value="KG">Kilogramo (KG)</option>
              <option value="BOL">Bolsa (BOL)</option>
              <option value="M">Metro (M)</option>
              <option value="PLG">Pulgada (PLG)</option>
            </select>
          </Field>
          <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
            <button className="primary" disabled={saving === "logistica-req"}>
              <Save size={17} />
              Solicitar Material
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showLogisticaRecepcionModal} onClose={() => setShowLogisticaRecepcionModal(false)} title="Recepción de Materiales (Obra)" maxWidth="800px">
        <form className="form-grid" onSubmit={saveLogisticaRecepcion}>
          <Field label="Requerimiento Aprobado" wide>
            <select value={logisticaRecepcionForm.id_requerimiento} onChange={(e) => setLogisticaRecepcionForm({ ...logisticaRecepcionForm, id_requerimiento: e.target.value })} required>
              <option value="">Seleccionar Requerimiento Aprobado</option>
              {logisticaReqs.filter(r => String(r.Estado).toLowerCase() === "aprobado").map((r) => (
                <option key={String(r.IDrequerimiento)} value={String(r.IDrequerimiento)}>
                  #{r.IDrequerimiento} - {r.Material} - {r.Cantidad} {r.UnidadMedida} ({r.NombreProyecto})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Inspector responsable">
            <input value={logisticaRecepcionForm.inspector} onChange={(e) => setLogisticaRecepcionForm({ ...logisticaRecepcionForm, inspector: e.target.value })} required maxLength={80} />
          </Field>
          <Field label="Orden de Compra (OC)">
            <input value={logisticaRecepcionForm.orden_compra} onChange={(e) => setLogisticaRecepcionForm({ ...logisticaRecepcionForm, orden_compra: e.target.value })} required maxLength={30} />
          </Field>
          <Field label="Guía de Remisión">
            <input value={logisticaRecepcionForm.guia_remision} onChange={(e) => setLogisticaRecepcionForm({ ...logisticaRecepcionForm, guia_remision: e.target.value })} required maxLength={30} />
          </Field>
          <Field label="Cantidad Recibida">
            <input value={logisticaRecepcionForm.cantidad_recibida} onChange={(e) => setLogisticaRecepcionForm({ ...logisticaRecepcionForm, cantidad_recibida: e.target.value })} type="number" min="0" step="0.01" required />
          </Field>
          <Field label="Estado de Calidad">
            <select value={logisticaRecepcionForm.estado_calidad} onChange={(e) => setLogisticaRecepcionForm({ ...logisticaRecepcionForm, estado_calidad: e.target.value })} required>
              <option value="conforme">Conforme</option>
              <option value="no_conforme">No Conforme</option>
            </select>
          </Field>
          <Field label="Fecha de Recepción">
            <input value={logisticaRecepcionForm.fecha_recepcion} onChange={(e) => setLogisticaRecepcionForm({ ...logisticaRecepcionForm, fecha_recepcion: e.target.value })} type="date" required />
          </Field>
          <Field label="Observación" wide>
            <textarea value={logisticaRecepcionForm.observacion} onChange={(e) => setLogisticaRecepcionForm({ ...logisticaRecepcionForm, observacion: e.target.value })} maxLength={250} />
          </Field>
          <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
            <button className="primary" disabled={saving === "logistica-recepcion"}>
              <Save size={17} />
              Registrar Recepción
            </button>
          </div>
        </form>
      </Modal>

      <section className="surface" style={{ gridColumn: '1 / -1' }}>
        <div className="surface-head" style={{ padding: '24px 24px 0' }}>
          <h2>Resumen Logístico</h2>
        </div>
        <div className="action-grid" style={{ padding: '24px', marginBottom: '8px' }}>
          <article style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div style={{ background: 'var(--surface-hover)', padding: '8px', borderRadius: '8px', color: 'var(--ink)' }}>
                <ClipboardCheck size={20} />
              </div>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Total Requerimientos</span>
            </div>
            <strong style={{ fontSize: '1.8rem', color: 'var(--ink)' }}>{logisticaReqs.length}</strong>
          </article>
          <article style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div style={{ background: 'var(--rose)20', padding: '8px', borderRadius: '8px', color: 'var(--rose)' }}>
                <AlertTriangle size={20} />
              </div>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Req. Pendientes</span>
            </div>
            <strong style={{ fontSize: '1.8rem', color: 'var(--rose)' }}>{logisticaReqs.filter(r => String(r.Estado).toLowerCase() === 'pendiente').length}</strong>
          </article>
          <article style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div style={{ background: 'var(--teal)20', padding: '8px', borderRadius: '8px', color: 'var(--teal)' }}>
                <Package size={20} />
              </div>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Entregas Recibidas</span>
            </div>
            <strong style={{ fontSize: '1.8rem', color: 'var(--teal)' }}>{logisticaKardex.length}</strong>
          </article>
          <article style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div style={{ background: 'var(--teal)20', padding: '8px', borderRadius: '8px', color: 'var(--teal)' }}>
                <ShieldCheck size={20} />
              </div>
              <span style={{ color: 'var(--muted)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>Conformidad</span>
            </div>
            <strong style={{ fontSize: '1.8rem', color: 'var(--teal)' }}>
              {logisticaKardex.length > 0 
                ? Math.round((logisticaKardex.filter(k => k.EstadoCalidad === 'conforme').length / logisticaKardex.length) * 100) 
                : 0}%
            </strong>
          </article>
        </div>
      </section>

      <div style={{ gridColumn: '1 / -1' }}>
        <AreaTabbedDataTable
          title="Bandeja de Requerimientos (Aprobación ERP)"
          hideAreaTabs={false}
          enableSemaforoFilter={false}
          actions={
            <button className="primary" onClick={() => setShowLogisticaReqModal(true)}>
              + Solicitar Material
            </button>
          }
          columns={[
            { key: "IDrequerimiento", label: "ID" },
            { key: "NombreProyecto", label: "Proyecto" },
            { key: "Partida", label: "Partida" },
            { key: "Material", label: "Material" },
            { key: "Cantidad", label: "Cant.", render: (row) => `${row.Cantidad} ${row.UnidadMedida}` },
            { key: "Estado", label: "Estado" },
            {
              key: "acciones",
              label: "Acciones ERP",
              render: (row) => (
                <div className="row-actions">
                  {String(row.Estado).toLowerCase() === "pendiente" && (
                    <>
                      <button className="ghost ghost--compact action-button action-button--green" onClick={() => aprobarLogisticaReqStock(Number(row.IDrequerimiento), "aprobado")}>
                        Aprobar
                      </button>
                      <button className="ghost ghost--compact action-button action-button--red" onClick={() => aprobarLogisticaReqStock(Number(row.IDrequerimiento), "rechazado")}>
                        Rechazar
                      </button>
                    </>
                  )}
                </div>
              )
            }
          ]}
          rows={logisticaReqs}
          empty="No hay solicitudes de requerimientos"
        />
      </div>

      <section className="surface" style={{ gridColumn: '1 / -1' }}>
        <div className="surface-head">
          <h2>Kardex de Entradas (Recepción en Obra)</h2>
          <button className="primary" onClick={() => setShowLogisticaRecepcionModal(true)}>
            + Registrar Recepción
          </button>
        </div>
        <div className="timeline" style={{ padding: '10px 0' }}>
          {!logisticaKardex.length ? (
            <div className="empty">No hay ingresos registrados en el Kardex</div>
          ) : (
            logisticaKardex.map((item) => (
              <div key={item.IDrecepcion} className="timeline-item" style={{ background: 'var(--surface-hover)', borderRadius: '12px', padding: '16px', marginBottom: '16px', borderLeft: `4px solid var(--${item.EstadoCalidad === 'conforme' ? 'teal' : 'rose'})`, position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'var(--surface)', padding: '8px', borderRadius: '50%', color: `var(--${item.EstadoCalidad === 'conforme' ? 'teal' : 'rose'})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Truck size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--ink)' }}>
                        {item.Material} - {item.CantidadRecibida} {item.UnidadMedida}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginTop: '2px' }}>
                        {item.FechaRecepcion}
                      </div>
                    </div>
                  </div>
                  <span className={`semaforo semaforo--${item.EstadoCalidad === 'conforme' ? 'verde' : 'rojo'}`}>{item.EstadoCalidad}</span>
                </div>
                
                <div className="action-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px', marginBottom: '12px' }}>
                  <div style={{ background: 'var(--surface)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Proyecto & Partida</span>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--ink)' }}>{item.NombreProyecto}</strong>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{item.Partida}</div>
                  </div>
                  <div style={{ background: 'var(--surface)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Documentación</span>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--ink)' }}>OC: {item.OrdenCompra}</strong>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Guía: {item.GuiaRemision}</div>
                  </div>
                  <div style={{ background: 'var(--surface)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '4px' }}>Inspector</span>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--ink)' }}>{item.Inspector}</strong>
                  </div>
                </div>

                {item.Observacion && (
                  <div style={{ background: 'var(--surface)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '0.9rem', fontStyle: 'italic', color: 'var(--muted)' }}>
                    "{item.Observacion}"
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </section>
  );
}
