import { Row } from "../../core/domain/models";
import { Field, Modal, ContractSearchField } from "../components/UI";
import { GroupedDataTable } from "../components/Tables";
import { Save, WalletCards, Download } from "lucide-react";
import { FormEvent } from "react";

export function AsistenciaModule({
  showAsistenciaModal,
  setShowAsistenciaModal,
  asistenciaForm,
  contratoOptions,
  selectContrato,
  asistenciaContrato,
  updateAsistencia,
  asistenciaEstados,
  saveAsistencia,
  saving,
  showDestajoModal,
  setShowDestajoModal,
  destajoForm,
  destajoContrato,
  updateDestajo,
  saveDestajo,
  downloadExcel,
  rrhhPlanilla
}: {
  showAsistenciaModal: boolean;
  setShowAsistenciaModal: (val: boolean) => void;
  asistenciaForm: any;
  contratoOptions: any[];
  selectContrato: (idContrato: string, formType: any) => void;
  asistenciaContrato: any;
  updateAsistencia: (field: any, value: any) => void;
  asistenciaEstados: { value: string; label: string }[];
  saveAsistencia: (e: FormEvent) => void;
  saving: string | null;
  showDestajoModal: boolean;
  setShowDestajoModal: (val: boolean) => void;
  destajoForm: any;
  destajoContrato: any;
  updateDestajo: (field: any, value: any) => void;
  saveDestajo: (e: FormEvent) => void;
  downloadExcel: (filename: string, data: any[]) => void;
  rrhhPlanilla: Row[];
}) {
  return (
    <section className="section-grid">
      <Modal isOpen={showAsistenciaModal} onClose={() => setShowAsistenciaModal(false)} title="Registrar asistencia" subtitle="Busca el contrato y el sistema completa empleado y obra.">
        <form className="form-grid work-form" onSubmit={saveAsistencia}>
          <ContractSearchField id="asistencia-contrato" label="Contrato" value={asistenciaForm.id_contrato} contratos={contratoOptions} onChange={(idContrato) => selectContrato(idContrato, "asistencia")} />
          <Field label="Empleado" className="field--readonly">
            <input value={String(asistenciaContrato?.Empleado ?? "")} placeholder="Se completa con el contrato" readOnly />
          </Field>
          <Field label="Obra" className="field--readonly">
            <input value={asistenciaForm.obra} placeholder="Se completa con el contrato" readOnly />
          </Field>
          <Field label="Fecha">
            <input value={asistenciaForm.fecha} onChange={(e) => updateAsistencia("fecha", e.target.value)} type="date" required />
          </Field>
          <div className="field field--wide">
            <span>Estado</span>
            <div className="status-choice" role="group" aria-label="Estado de asistencia">
              {asistenciaEstados.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={asistenciaForm.estado === item.value ? "active" : ""}
                  onClick={() => updateAsistencia("estado", item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <Field label="Horas">
            <input value={asistenciaForm.horas} onChange={(e) => updateAsistencia("horas", e.target.value)} type="number" min="0" max="24" step="0.01" required />
          </Field>
          <Field label="Extras">
            <input value={asistenciaForm.extras} onChange={(e) => updateAsistencia("extras", e.target.value)} type="number" min="0" step="0.01" />
          </Field>
          <Field label="Observacion" wide>
            <textarea value={asistenciaForm.observacion} onChange={(e) => updateAsistencia("observacion", e.target.value)} maxLength={250} />
          </Field>
          <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
            <button className="primary" disabled={saving === "asistencia"}>
              <Save size={17} />
              Registrar
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showDestajoModal} onClose={() => setShowDestajoModal(false)} title="Ingresar destajo" subtitle="Contrato buscable, datos de empleado y obra bloqueados.">
        <form className="form-grid work-form" onSubmit={saveDestajo}>
          <ContractSearchField id="destajo-contrato" label="Contrato" value={destajoForm.id_contrato} contratos={contratoOptions} onChange={(idContrato) => selectContrato(idContrato, "destajo")} />
          <Field label="Empleado" className="field--readonly">
            <input value={String(destajoContrato?.Empleado ?? "")} placeholder="Se completa con el contrato" readOnly />
          </Field>
          <Field label="Obra" className="field--readonly">
            <input value={destajoForm.obra} placeholder="Se completa con el contrato" readOnly />
          </Field>
          <Field label="Fecha">
            <input value={destajoForm.fecha} onChange={(e) => updateDestajo("fecha", e.target.value)} type="date" required />
          </Field>
          <Field label="Partida">
            <input value={destajoForm.partida} onChange={(e) => updateDestajo("partida", e.target.value)} required maxLength={120} />
          </Field>
          <Field label="Metrado">
            <input value={destajoForm.metrado} onChange={(e) => updateDestajo("metrado", e.target.value)} type="number" min="0" step="0.01" required />
          </Field>
          <Field label="Tarifa">
            <input value={destajoForm.tarifa} onChange={(e) => updateDestajo("tarifa", e.target.value)} type="number" min="0" step="0.01" required />
          </Field>
          <Field label="Observacion" wide>
            <textarea value={destajoForm.observacion} onChange={(e) => updateDestajo("observacion", e.target.value)} maxLength={250} />
          </Field>
          <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
            <button className="primary" disabled={saving === "destajo"}>
              <WalletCards size={17} />
              Guardar destajo
            </button>
          </div>
        </form>
      </Modal>

      <section className="surface">
        <div className="surface-head">
          <h2>Planilla generada</h2>
          <div className="inline-actions">
            <button className="ghost" onClick={() => downloadExcel("planilla-maaq.xls", rrhhPlanilla)}>
              <Download size={16} />
              Exportar Excel
            </button>
            <button className="primary" onClick={() => setShowAsistenciaModal(true)}>
              <Save size={16} /> Registrar asistencia
            </button>
            <button className="primary" onClick={() => setShowDestajoModal(true)}>
              <WalletCards size={16} /> Ingresar destajo
            </button>
          </div>
        </div>
        <GroupedDataTable
          columns={[
            { key: "Fecha", label: "Fecha" },
            { key: "Empleado", label: "Empleado" },
            { key: "Obra", label: "Obra" },
            { key: "HorasLaboradas", label: "Horas" },
            { key: "Jornal", label: "Jornal" },
            { key: "Extras", label: "Extras" },
            { key: "TotalDestajo", label: "Destajo" },
            { key: "TotalPlanilla", label: "Total" }
          ]}
          rows={rrhhPlanilla}
          empty="Registra asistencia o destajo para generar planilla"
        />
      </section>
    </section>
  );
}
