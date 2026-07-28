import { Row } from "../../core/domain/models";
import { formatValue } from "../../core/utils/formatters";
import { Field, Modal, SemaforoBadge } from "../components/UI";
import { AreaTabbedDataTable } from "../components/Tables";
import { Save, Building2, Activity, BarChart2, Percent, Eye, Edit2 } from "lucide-react";
import { FormEvent } from "react";

export function ObrasModule({
  obrasFisicasList,
  proyectosList,
  obraFisicaForm,
  setObraFisicaForm,
  showObraFisicaModal,
  setShowObraFisicaModal,
  saveObraFisica,
  saving
}: {
  obrasFisicasList: Row[];
  proyectosList: Row[];
  obraFisicaForm: any;
  setObraFisicaForm: (val: any) => void;
  showObraFisicaModal: boolean;
  setShowObraFisicaModal: (val: boolean) => void;
  saveObraFisica: (e: FormEvent) => void;
  saving: string | null;
}) {
  return (
    <section className="section-grid">
      <Modal isOpen={showObraFisicaModal} onClose={() => setShowObraFisicaModal(false)} title="Nueva Obra Fisica" maxWidth="800px">
        <form className="form-grid" onSubmit={saveObraFisica}>
          <Field label="Proyecto vinculado" wide>
            <select value={obraFisicaForm.id_proyecto} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, id_proyecto: e.target.value })} required>
              <option value="">Seleccionar</option>
              {proyectosList.map((item) => (
                <option key={String(item.IDproyecto)} value={String(item.IDproyecto)}>
                  {formatValue(item.IDproyecto)} - {formatValue(item.Nombre)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Ubicacion">
            <input value={obraFisicaForm.ubicacion} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, ubicacion: e.target.value })} required maxLength={255} />
          </Field>
          <Field label="Fecha Movilizacion">
            <input value={obraFisicaForm.fecha_movilizacion} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, fecha_movilizacion: e.target.value })} type="date" required />
          </Field>
          <Field label="Fecha Entrega">
            <input value={obraFisicaForm.fecha_entrega_estimada} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, fecha_entrega_estimada: e.target.value })} type="date" required />
          </Field>
          <Field label="Jefe de Proyecto">
            <input value={obraFisicaForm.jefe_proyecto} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, jefe_proyecto: e.target.value })} required maxLength={150} />
          </Field>
          <Field label="Residente de Obra">
            <input value={obraFisicaForm.residente_obra} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, residente_obra: e.target.value })} required maxLength={150} />
          </Field>
          <Field label="Supervisor de Obra">
            <input value={obraFisicaForm.supervisor_obra} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, supervisor_obra: e.target.value })} required maxLength={150} />
          </Field>
          <Field label="Maestro de Obra">
            <input value={obraFisicaForm.maestro_obra} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, maestro_obra: e.target.value })} required maxLength={150} />
          </Field>
          <Field label="Avance Fisico (%)">
            <input value={obraFisicaForm.avance_fisico} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, avance_fisico: e.target.value })} type="number" min="0" max="100" step="0.01" required />
          </Field>
          <Field label="Valorizacion S/">
            <input value={obraFisicaForm.valorizacion_actual} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, valorizacion_actual: e.target.value })} type="number" min="0" step="0.01" required />
          </Field>
          <Field label="Estado Inventario">
            <select value={obraFisicaForm.estado_inventario} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, estado_inventario: e.target.value })} required>
              <option value="Movilizacion">Movilizacion</option>
              <option value="En Uso">En Uso</option>
              <option value="Desmovilizacion">Desmovilizacion</option>
            </select>
          </Field>
          <Field label="Estado Operativo">
            <select value={obraFisicaForm.estado_operativo} onChange={(e) => setObraFisicaForm({ ...obraFisicaForm, estado_operativo: e.target.value })} required>
              <option value="En Planificacion">En Planificacion</option>
              <option value="Ejecucion">Ejecucion</option>
              <option value="Paralizada">Paralizada</option>
              <option value="Entregada">Entregada</option>
            </select>
          </Field>
          <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
            <button className="primary" disabled={saving === "obra-fisica"}>
              <Save size={17} />
              Guardar Obra
            </button>
          </div>
        </form>
      </Modal>

      <section className="surface action-panel" style={{ marginBottom: '24px' }}>
        <h2>Resumen Global</h2>
        <div className="action-grid">
          <article>
            <Building2 size={18} />
            <span>Total de Obras</span>
            <strong>{obrasFisicasList.length}</strong>
          </article>
          <article>
            <Activity size={18} />
            <span>En Ejecución</span>
            <strong>{obrasFisicasList.filter(o => o.EstadoOperativo === 'En Ejecución').length}</strong>
          </article>
          <article>
            <BarChart2 size={18} />
            <span>Inversión Total</span>
            <strong>S/ {formatValue(obrasFisicasList.reduce((acc, o) => acc + (Number(o.ValorizacionActual) || 0), 0))}</strong>
          </article>
          <article>
            <Percent size={18} />
            <span>Avance Promedio</span>
            <strong>{formatValue(obrasFisicasList.length ? obrasFisicasList.reduce((acc, o) => acc + (Number(o.AvanceFisico) || 0), 0) / obrasFisicasList.length : 0)}%</strong>
          </article>
        </div>
      </section>

      <AreaTabbedDataTable
        title="Obras Fisicas Registradas"
        hideAreaTabs={true}
        enableSemaforoFilter={true}
        actions={
          <button className="primary" onClick={() => setShowObraFisicaModal(true)}>
            + Nueva Obra
          </button>
        }
        columns={[
          { key: "IDobra", label: "ID" },
          { key: "NombreProyecto", label: "Proyecto" },
          { key: "Ubicacion", label: "Ubicacion" },
          { key: "JefeProyecto", label: "Jefe Proyecto" },
          { key: "ResidenteObra", label: "Residente" },
          { 
            key: "AvanceFisico", 
            label: "Avance (%)", 
            render: (row) => {
              const progress = Number(row.AvanceFisico) || 0;
              const color = progress < 30 ? "#ef4444" : progress <= 70 ? "#eab308" : "#22c55e";
              return (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '120px' }}>
                  <div style={{ flex: 1, background: 'var(--border)', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
                    <div style={{ width: `${progress}%`, background: color, height: '100%', transition: 'width 0.5s' }} />
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--ink)' }}>{progress}%</span>
                </div>
              );
            }
          },
          { 
            key: "EstadoOperativo", 
            label: "Estado",
            render: (row) => <SemaforoBadge value={String(row.EstadoOperativo)} />
          },
          {
            key: "actions",
            label: "Acciones",
            render: () => (
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="ghost" style={{ padding: '4px', color: 'var(--muted)' }} title="Ver detalles"><Eye size={16} /></button>
                <button className="ghost" style={{ padding: '4px', color: 'var(--muted)' }} title="Editar obra"><Edit2 size={16} /></button>
              </div>
            )
          }
        ]}
        rows={obrasFisicasList}
        empty="No hay obras fisicas registradas"
      />
    </section>
  );
}
