import { Row } from "../../core/domain/models";
import { DataTable } from "../components/Tables";
import { BookOpen, ShieldAlert } from "lucide-react";
import { useLocation } from "react-router-dom";

export function DocumentacionModule({
  docTab,
  setDocTab,
  modules,
  docActiveModule,
  moduleMenus,
  formatModuleName,
  rrhhAuditoria
}: {
  docTab: "guia" | "auditoria";
  setDocTab: (val: "guia" | "auditoria") => void;
  modules: any[];
  docActiveModule: string;
  moduleMenus: any;
  formatModuleName: (name: string) => string;
  rrhhAuditoria: Row[];
}) {
  const location = useLocation();
  const tps = location.pathname.startsWith("/recursos_humanos") ? "tps1" : "tps2";
  const allowedModules = tps === "tps1"
    ? ["dashboard", "contratacion", "contratos", "asistencia", "reportes", "documentacion"]
    : ["dashboard", "proyectos", "logistica", "obras", "reportes", "documentacion"];
  
  const visibleModules = modules.filter(m => allowedModules.includes(m.id));

  return (
    <section className="section-grid">
      <div className="surface" style={{ padding: "28px", paddingBottom: "0" }}>
        <div className="inline-actions" style={{ borderBottom: "1px solid var(--border)", marginBottom: "24px" }}>
          <button 
            className={docTab === "guia" ? "primary" : "ghost"} 
            onClick={() => setDocTab("guia")}
            style={docTab === "guia" ? {} : { color: "var(--muted)" }}
          >
            <BookOpen size={16} />
            Guía de Procesos Integrados
          </button>
          <button 
            className={docTab === "auditoria" ? "primary" : "ghost"} 
            onClick={() => setDocTab("auditoria")}
            style={docTab === "auditoria" ? {} : { color: "var(--muted)" }}
          >
            <ShieldAlert size={16} />
            Auditoría del Sistema
          </button>
        </div>
      </div>

      {docTab === "guia" && (
        <div className="surface" style={{ padding: "28px" }}>
          <h2 style={{ fontSize: "2rem", letterSpacing: "-0.02em", margin: "0 0 12px 0" }}>
            Flujo de Trabajo: {visibleModules.find(m => m.id === docActiveModule)?.label || "Módulo no encontrado"}
          </h2>
          <p style={{ color: "var(--muted)", margin: "0 0 32px 0", fontSize: "1.05rem", maxWidth: "700px" }}>
            A continuación se presentan los pasos operativos documentados para el módulo de {modules.find(m => m.id === docActiveModule)?.label.toLowerCase()}. Cada paso describe el rol, las acciones requeridas y el resultado esperado dentro del sistema.
          </p>

          <div style={{ display: "grid", gap: "24px" }}>
            {moduleMenus[docActiveModule]?.map((item: any, index: number) => (
              <article key={item.label} className="surface" style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "20px",
                padding: "24px",
                borderLeft: "4px solid var(--accent)",
                background: "rgba(24, 27, 23, 0.01)",
                boxShadow: "inset 0 0 0 1px rgba(24, 27, 23, 0.06)",
                borderRadius: "8px"
              }}>
                <div style={{
                  display: "grid",
                  placeItems: "center",
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  background: "var(--accent)",
                  color: "#fff",
                  fontWeight: "bold",
                  fontSize: "1.15rem",
                  boxShadow: "0 4px 12px rgba(255, 63, 98, 0.25)",
                  flexShrink: 0
                }}>
                  {(index + 1).toString().padStart(2, "0")}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: "0 0 6px 0", fontSize: "1.25rem", color: "var(--ink)", fontWeight: 600 }}>{item.label}</h3>
                  <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.975rem", lineHeight: 1.5 }}>{item.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {docTab === "auditoria" && (
        <section className="surface">
          <div className="surface-head" style={{ marginBottom: "16px" }}>
            <div>
              <h2>Historial Auditado: {formatModuleName(visibleModules.find(m => m.id === docActiveModule)?.label || docActiveModule)}</h2>
              <p className="form-help">Registro de eventos y acciones realizadas en este módulo.</p>
            </div>
          </div>
          <DataTable
            columns={[
              { key: "IDaudit", label: "ID" },
              { key: "Modulo", label: "Módulo", render: (row) => formatModuleName(String(row.Modulo)) },
              { key: "Accion", label: "Acción" },
              { key: "Entidad", label: "Entidad" },
              { key: "Descripcion", label: "Descripción" },
              { key: "Fecha", label: "Fecha" }
            ]}
            rows={rrhhAuditoria.filter(a => String(a.Modulo).toLowerCase() === docActiveModule.toLowerCase() || String(a.Modulo).toLowerCase() === (visibleModules.find(m => m.id === docActiveModule)?.label || "").toLowerCase())}
            empty="No hay historial registrado para este módulo"
          />
        </section>
      )}
    </section>
  );
}
