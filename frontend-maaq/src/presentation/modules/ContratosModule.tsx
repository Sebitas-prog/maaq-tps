import { Row } from "../../core/domain/models";
import { formatValue } from "../../core/utils/formatters";
import { Field, Modal, SemaforoBadge } from "../components/UI";
import { AreaTabbedDataTable, GroupedDataTable } from "../components/Tables";
import { Save, Search, CalendarClock, AlertTriangle, Users, FileText } from "lucide-react";
import { FormEvent } from "react";

export function ContratosModule({
  contratosVista,
  setContratosVista,
  busqueda,
  setBusqueda,
  buscarEmpleado,
  saving,
  editEmpleadoForm,
  setEditEmpleadoForm,
  AREA_OPTIONS,
  saveEditEmpleado,
  resultadosBusqueda,
  cargarEdicion,
  rrhhDashboard,
  showRenovacionModal,
  setShowRenovacionModal,
  renovacionForm,
  setRenovacionForm,
  contratoOptions,
  saveRenovacion,
  showBoletaModal,
  setShowBoletaModal,
  boletaForm,
  setBoletaForm,
  rrhhContratos,
  saveBoleta,
  abrirDocumento,
  liquidarContrato,
  rrhhReportes
}: {
  contratosVista: "contratos" | "fichas";
  setContratosVista: (val: "contratos" | "fichas") => void;
  busqueda: string;
  setBusqueda: (val: string) => void;
  buscarEmpleado: (e: FormEvent) => void;
  saving: string | null;
  editEmpleadoForm: any;
  setEditEmpleadoForm: (val: any) => void;
  AREA_OPTIONS: string[];
  saveEditEmpleado: (e: FormEvent) => void;
  resultadosBusqueda: Row[];
  cargarEdicion: (row: any) => void;
  rrhhDashboard: any;
  showRenovacionModal: boolean;
  setShowRenovacionModal: (val: boolean) => void;
  renovacionForm: any;
  setRenovacionForm: (val: any) => void;
  contratoOptions: any[];
  saveRenovacion: (e: FormEvent) => void;
  showBoletaModal: boolean;
  setShowBoletaModal: (val: boolean) => void;
  boletaForm: any;
  setBoletaForm: (val: any) => void;
  rrhhContratos: Row[];
  saveBoleta: (e: FormEvent) => void;
  abrirDocumento: (path: string) => void;
  liquidarContrato: (id: number) => void;
  rrhhReportes: any;
}) {
  return (
    <section className="section-grid">
      <section className="surface contratos-view-switch">
        <div className="surface-head">
          <div>
            <h2>Control de contratos</h2>
            <p className="form-help">Alterna entre el control de vigencia y la edicion de fichas del personal.</p>
          </div>
          <div className="inline-actions">
            <button className={contratosVista === "contratos" ? "primary" : "ghost"} type="button" onClick={() => setContratosVista("contratos")}>
              <CalendarClock size={16} />
              Contratos
            </button>
            <button className={contratosVista === "fichas" ? "primary" : "ghost"} type="button" onClick={() => setContratosVista("fichas")}>
              <Save size={16} />
              Editar ficha
            </button>
          </div>
        </div>
      </section>

      {contratosVista === "fichas" ? (
        <>
          <div className="split">
            <form className="surface form-grid" onSubmit={buscarEmpleado}>
              <div className="form-title">
                <div>
                  <h2>Buscar empleado</h2>
                  <p className="form-help">Busca por DNI o nombre para cargar la ficha editable.</p>
                </div>
              </div>
              <Field label="DNI o nombre" wide>
                <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} required maxLength={80} />
              </Field>
              <div className="form-actions">
                <button className="primary" disabled={saving === "busqueda"}>
                  <Search size={17} />
                  Buscar
                </button>
              </div>
            </form>

            <form className="surface form-grid" onSubmit={saveEditEmpleado}>
              <div className="form-title">
                <div>
                  <h2>Editar ficha</h2>
                  <p className="form-help">Los cambios quedan auditados en el historial del sistema.</p>
                </div>
              </div>
              <Field label="Empleado ID">
                <input value={editEmpleadoForm.id_empleado} readOnly />
              </Field>
              <Field label="Documento">
                <input value={editEmpleadoForm.numero_documento} readOnly />
              </Field>
              <Field label="Nombres">
                <input value={editEmpleadoForm.nombres} onChange={(e) => setEditEmpleadoForm({ ...editEmpleadoForm, nombres: e.target.value })} required maxLength={50} />
              </Field>
              <Field label="Apellido paterno">
                <input value={editEmpleadoForm.apellido_paterno} onChange={(e) => setEditEmpleadoForm({ ...editEmpleadoForm, apellido_paterno: e.target.value })} required maxLength={50} />
              </Field>
              <Field label="Apellido materno">
                <input value={editEmpleadoForm.apellido_materno} onChange={(e) => setEditEmpleadoForm({ ...editEmpleadoForm, apellido_materno: e.target.value })} required maxLength={50} />
              </Field>
              <Field label="Email">
                <input value={editEmpleadoForm.email} onChange={(e) => setEditEmpleadoForm({ ...editEmpleadoForm, email: e.target.value })} type="email" required maxLength={100} />
              </Field>
              <Field label="Celular">
                <input value={editEmpleadoForm.celular} onChange={(e) => setEditEmpleadoForm({ ...editEmpleadoForm, celular: e.target.value })} required maxLength={20} />
              </Field>
              <Field label="Area">
                <select value={editEmpleadoForm.area} onChange={(e) => setEditEmpleadoForm({ ...editEmpleadoForm, area: e.target.value })} required>
                  <option value="">Seleccionar area</option>
                  {AREA_OPTIONS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="form-actions">
                <button className="primary" disabled={saving === "editar-empleado" || !editEmpleadoForm.id_empleado}>
                  <Save size={17} />
                  Guardar ficha
                </button>
              </div>
            </form>
          </div>

          <section className="surface">
            <h2>Resultados de busqueda</h2>
            <GroupedDataTable
              columns={[
                { key: "IDempleado", label: "ID" },
                { key: "NumeroDocumento", label: "Documento" },
                { key: "Nombres", label: "Nombres" },
                { key: "ApellidoPaterno", label: "Paterno" },
                { key: "Obra", label: "Obra" },
                { key: "EstadoContrato", label: "Contrato" },
                { key: "accion", label: "Accion", render: (row) => <button className="ghost ghost--compact" onClick={() => cargarEdicion(row)}>Editar</button> }
              ]}
              rows={resultadosBusqueda}
              empty="Busca un empleado para ver resultados"
              collapsible={resultadosBusqueda.length > 20}
              defaultOpen
              scrollRows={resultadosBusqueda.length > 20}
              searchable={resultadosBusqueda.length > 20}
              searchPlaceholder="Buscar por nombre"
            />
          </section>
        </>
      ) : (
        <>
      <section className="surface action-panel" style={{ marginBottom: '24px' }}>
        <h2>Alertas activas</h2>
        <div className="action-grid">
          <article>
            <AlertTriangle size={18} />
            <span>Por vencer</span>
            <strong>{formatValue(rrhhDashboard?.kpis?.contratos_por_vencer)}</strong>
          </article>
          <article>
            <AlertTriangle size={18} />
            <span>Vencidos</span>
            <strong>{formatValue(rrhhDashboard?.kpis?.contratos_vencidos)}</strong>
          </article>
          <article>
            <Users size={18} />
            <span>Personal activo</span>
            <strong>{formatValue(rrhhDashboard?.kpis?.personal_activo)}</strong>
          </article>
        </div>
      </section>

      <Modal isOpen={showRenovacionModal} onClose={() => setShowRenovacionModal(false)} title="Renovar contrato">
        <form className="form-grid" onSubmit={saveRenovacion}>
          <Field label="Contrato" wide>
            <select value={renovacionForm.id_contrato} onChange={(e) => setRenovacionForm({ ...renovacionForm, id_contrato: e.target.value })} required>
              <option value="">Seleccionar</option>
              {contratoOptions.map((item) => (
                <option key={String(item.IDcontrato)} value={String(item.IDcontrato)}>
                  {formatValue(item.CodigoContrato)} - {formatValue(item.Empleado)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Nueva fecha fin" wide>
            <input value={renovacionForm.fecha_fin} onChange={(e) => setRenovacionForm({ ...renovacionForm, fecha_fin: e.target.value })} type="date" required />
          </Field>
          <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
            <button className="primary" disabled={saving === "renovacion"}>
              <CalendarClock size={17} />
              Renovar
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showBoletaModal} onClose={() => setShowBoletaModal(false)} title="Generar boleta de cese">
        <form className="form-grid" onSubmit={saveBoleta}>
          <Field label="Contrato" wide>
            <select value={boletaForm.id_contrato} onChange={(e) => setBoletaForm({ ...boletaForm, id_contrato: e.target.value })} required>
              <option value="">Seleccionar</option>
              {rrhhContratos.map((item) => (
                <option key={String(item.IDcontrato)} value={String(item.IDcontrato)}>
                  {formatValue(item.CodigoContrato)} - {formatValue(item.Empleado)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Fecha cese">
            <input value={boletaForm.fecha_cese} onChange={(e) => setBoletaForm({ ...boletaForm, fecha_cese: e.target.value })} type="date" required />
          </Field>
          <Field label="Motivo">
            <select value={boletaForm.motivo} onChange={(e) => setBoletaForm({ ...boletaForm, motivo: e.target.value })}>
              <option value="renuncia">Renuncia</option>
              <option value="despido">Despido</option>
            </select>
          </Field>
          <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
            <button className="primary" disabled={saving === "documento"}>
              <FileText size={17} />
              Generar boleta
            </button>
          </div>
        </form>
      </Modal>

      <AreaTabbedDataTable
        title="Lista de contratos"
        enableSemaforoFilter={true}
        actions={
          <div className="inline-actions">
            <button className="ghost" onClick={() => setShowBoletaModal(true)}>
              <FileText size={16} /> Boleta de cese
            </button>
            <button className="primary" onClick={() => setShowRenovacionModal(true)}>
              <CalendarClock size={16} /> Renovar contrato
            </button>
          </div>
        }
        columns={[
          { key: "Semaforo", label: "Semaforo", render: (row) => <SemaforoBadge value={row.Semaforo} /> },
          { key: "CodigoContrato", label: "Contrato" },
          { key: "Empleado", label: "Empleado" },
          { key: "Obra", label: "Obra" },
          { key: "Cargo", label: "Cargo" },
          { key: "DiasRestantes", label: "Dias" },
          { key: "Estado", label: "Estado" },
          {
            key: "acciones",
            label: "Acciones",
            render: (row) => (
              <div className="row-actions">
                <button className="ghost ghost--compact action-button action-button--green" type="button" onClick={() => abrirDocumento(`/rrhh/contratos/${row.IDcontrato}/documentos/contrato`)}>
                  Contrato
                </button>
                <button className="ghost ghost--compact action-button action-button--green" type="button" onClick={() => abrirDocumento(`/rrhh/contratos/${row.IDcontrato}/documentos/certificado`)}>
                  Certificado
                </button>
                <button
                  className="ghost ghost--compact action-button action-button--yellow"
                  type="button"
                  onClick={() =>
                    abrirDocumento(
                      `/rrhh/contratos/${row.IDcontrato}/documentos/boleta?fecha_cese=${encodeURIComponent(String(row.FechaLiquidacion ?? boletaForm.fecha_cese))}&motivo=${encodeURIComponent(boletaForm.motivo)}`
                    )
                  }
                >
                  Boleta
                </button>
                <button className="ghost ghost--compact action-button action-button--red" type="button" onClick={() => liquidarContrato(Number(row.IDcontrato))} disabled={String(row.Estado) === "liquidado"}>
                  Liquidar
                </button>
              </div>
            )
          }
        ]}
        rows={rrhhContratos}
        empty="No hay contratos registrados"
      />
      <AreaTabbedDataTable
        title="Reporte de vigencia y bajas"
        enableSemaforoFilter={true}
        columns={[
          { key: "CodigoContrato", label: "Contrato" },
          { key: "Empleado", label: "Empleado" },
          { key: "FechaFin", label: "Fin" },
          { key: "DiasRestantes", label: "Dias" },
          { key: "Semaforo", label: "Semaforo", render: (row) => <SemaforoBadge value={row.Semaforo} /> },
          { key: "TotalLiquidacion", label: "Liquidacion" }
        ]}
        rows={rrhhReportes.contratos_por_vencer}
        empty="No hay contratos por vencer en los proximos 30 dias"
      />
        </>
      )}
    </section>
  );
}
