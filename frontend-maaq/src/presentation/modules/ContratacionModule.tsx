import { Row } from "../../core/domain/models";
import { formatMoney } from "../../core/utils/formatters";
import { Field, Modal, CatalogField, SemaforoBadge } from "../components/UI";
import { AreaTabbedDataTable } from "../components/Tables";
import { Save } from "lucide-react";
import { FormEvent } from "react";
import { Catalogs } from "../../infrastructure/http/api";

export function ContratacionModule({
  showContratacionModal,
  setShowContratacionModal,
  contratacionForm,
  updateContratacion,
  saveContratacion,
  catalogs,
  AREA_OPTIONS,
  obraSeleccionadaKey,
  selectObraContratacion,
  obras,
  obraOptionKey,
  salarioMensualArea,
  saving,
  rrhhAltas,
  abrirDocumento
}: {
  showContratacionModal: boolean;
  setShowContratacionModal: (val: boolean) => void;
  contratacionForm: any;
  updateContratacion: (field: any, value: any) => void;
  saveContratacion: (e: FormEvent) => void;
  catalogs: any;
  AREA_OPTIONS: string[];
  obraSeleccionadaKey: string;
  selectObraContratacion: (val: string) => void;
  obras: any[];
  obraOptionKey: (obra: any) => string;
  salarioMensualArea: (area: string) => number;
  saving: string | null;
  rrhhAltas: Row[];
  abrirDocumento: (path: string) => void;
}) {
  return (
    <section className="section-grid">
      <Modal isOpen={showContratacionModal} onClose={() => setShowContratacionModal(false)} title="Nuevo empleado + contrato" maxWidth="800px">
        <form className="form-grid" onSubmit={saveContratacion}>
          <CatalogField label="Documento" value={contratacionForm.id_tipo_documento} onChange={(v) => updateContratacion("id_tipo_documento", v)} items={catalogs["tipo-documento"]} />
          <Field label="DNI / documento">
            <input value={contratacionForm.numero_documento} onChange={(e) => updateContratacion("numero_documento", e.target.value)} required maxLength={15} />
          </Field>
          <Field label="Nombres">
            <input value={contratacionForm.nombres} onChange={(e) => updateContratacion("nombres", e.target.value)} required maxLength={50} />
          </Field>
          <Field label="Apellido paterno">
            <input value={contratacionForm.apellido_paterno} onChange={(e) => updateContratacion("apellido_paterno", e.target.value)} required maxLength={50} />
          </Field>
          <Field label="Apellido materno">
            <input value={contratacionForm.apellido_materno} onChange={(e) => updateContratacion("apellido_materno", e.target.value)} required maxLength={50} />
          </Field>
          <Field label="Email">
            <input value={contratacionForm.email} onChange={(e) => updateContratacion("email", e.target.value)} type="email" required maxLength={100} />
          </Field>
          <Field label="Celular">
            <input value={contratacionForm.celular} onChange={(e) => updateContratacion("celular", e.target.value)} required maxLength={20} />
          </Field>
          <CatalogField label="Tipo empleado" value={contratacionForm.id_tipo_empleado} onChange={(v) => updateContratacion("id_tipo_empleado", v)} items={catalogs["tipo-empleado"]} required={false} />
          <Field label="Area">
            <select value={contratacionForm.area} onChange={(e) => updateContratacion("area", e.target.value)} required>
              <option value="">Seleccionar area</option>
              {AREA_OPTIONS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Obra">
            <select value={obraSeleccionadaKey} onChange={(e) => selectObraContratacion(e.target.value)} required>
              <option value="">Seleccionar obra</option>
              {obras.map((obra) => (
                <option key={obraOptionKey(obra)} value={obraOptionKey(obra)}>
                  {obra.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Cargo">
            <input value={contratacionForm.cargo} onChange={(e) => updateContratacion("cargo", e.target.value)} required maxLength={80} />
          </Field>
          <Field label="Inicio">
            <input value={contratacionForm.fecha_inicio} onChange={(e) => updateContratacion("fecha_inicio", e.target.value)} type="date" required />
          </Field>
          <Field label="Fin contrato">
            <input value={contratacionForm.fecha_fin} onChange={(e) => updateContratacion("fecha_fin", e.target.value)} type="date" required />
          </Field>
          <Field label="Sueldo mensual simulado">
            <input value={formatMoney(salarioMensualArea(contratacionForm.area))} readOnly />
          </Field>
          <Field label="Jornal diario">
            <input value={contratacionForm.salario_diario} type="number" min="0" step="0.01" readOnly required />
          </Field>
          <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
            <button className="primary" disabled={saving === "contratacion"}>
              <Save size={17} />
              Guardar empleado
            </button>
          </div>
        </form>
      </Modal>
      <AreaTabbedDataTable
        title="Reporte de altas"
        actions={
          <button className="primary" onClick={() => setShowContratacionModal(true)}>
            + Nuevo empleado
          </button>
        }
        columns={[
          { key: "IDcontrato", label: "ID" },
          { key: "CodigoContrato", label: "Contrato" },
          { key: "Empleado", label: "Empleado" },
          { key: "NumeroDocumento", label: "Documento" },
          { key: "Obra", label: "Obra" },
          { key: "FechaFin", label: "Fin" },
          { key: "Semaforo", label: "Semaforo", render: (row) => <SemaforoBadge value={row.Semaforo} /> },
          {
            key: "documentos",
            label: "Documentos",
            render: (row) => (
              <div className="row-actions">
                <button className="ghost ghost--compact" type="button" onClick={() => abrirDocumento(`/rrhh/contratos/${row.IDcontrato}/documentos/contrato`)}>
                  Contrato
                </button>
                <button className="ghost ghost--compact" type="button" onClick={() => abrirDocumento(`/rrhh/contratos/${row.IDcontrato}/documentos/certificado`)}>
                  Certificado
                </button>
              </div>
            )
          }
        ]}
        rows={rrhhAltas}
        empty="Todavia no hay altas de personal"
      />
    </section>
  );
}
