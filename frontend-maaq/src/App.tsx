import {
  AlertTriangle,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Download,
  FileText,
  HardHat,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  UserRoundPlus,
  Users,
  WalletCards,
  ShieldAlert,
  Activity,
  BarChart2,
  Percent,
  Eye,
  Edit2,
  TrendingUp,
  Package,
  Truck,
  Coins
} from "lucide-react";
import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { API_URL, CatalogItem, Catalogs, api } from "./infrastructure/http/api";
import { Field, SemaforoBadge, Modal, CatalogField, ContractSearchField } from "./presentation/components/UI";
import { DataTable, AreaTabbedDataTable, GroupedDataTable } from "./presentation/components/Tables";
import { ChartCard, BarChart, PieChart, LineChart } from "./presentation/components/Charts";
import { DashboardModule } from "./presentation/modules/DashboardModule";
import { ObrasModule } from "./presentation/modules/ObrasModule";
import { ProyectosModule } from "./presentation/modules/ProyectosModule";
import { LogisticaModule } from "./presentation/modules/LogisticaModule";
import { ContratacionModule } from "./presentation/modules/ContratacionModule";
import { ContratosModule } from "./presentation/modules/ContratosModule";
import { AsistenciaModule } from "./presentation/modules/AsistenciaModule";
import { ReportesModule } from "./presentation/modules/ReportesModule";
import { DocumentacionModule } from "./presentation/modules/DocumentacionModule";
import {
  Row,
  ModuleId,
  RrhhDashboardData,
  RrhhReportes,
  DocumentoGenerado,
  ObraOption,
  ChartDatum,
  LoginResponse
} from "./core/domain/models";

import {
  modules,
  moduleMenus,
  AREA_OPTIONS,
  AREA_COLORS,
  reporteTipos,
  CHART_COLORS
} from "./core/domain/constants";

import {
  emptyContratacion,
  emptyBoleta,
  emptyAsistencia,
  emptyDestajo,
  emptyEditEmpleado,
  emptyReporte,
  emptyObraFisica
} from "./core/domain/forms";

import {
  toInputDate,
  formatModuleName,
  today,
  addDays,
  countLabel,
  areaLabel,
  areaRank,
  salarioMensualArea,
  salarioDiarioArea,
  obraOptionKey,
  formatMoney,
  shortLabel,
  groupRowsByArea,
  formatValue,
  numericValue,
  optionalText
} from "./core/utils/formatters";


const asistenciaEstados = [
  { value: "presente", label: "Presente" },
  { value: "tardanza", label: "Tardanza" },
  { value: "inasistencia", label: "Falta" },
  { value: "permiso", label: "Permiso" },
  { value: "descanso", label: "Descanso" }
];



const companyPurpose = [
  {
    title: "Mision",
    body:
      "Brindar servicios integrales de arquitectura, ingenieria y construccion civil para desarrollar infraestructura local de calidad, gestionando proyectos con control operativo, trazabilidad y uso eficiente de recursos."
  },
  {
    title: "Vision",
    body:
      "Ser una constructora referente en la selva alta peruana por ejecutar obras confiables, sostenibles y bien documentadas, apoyada en procesos BPM estandarizados y mejora continua."
  }
];

const bpmFocus = [
  "Contratacion con DNI unico y contrato generado.",
  "Control de contratos con alertas por vencimiento.",
  "Asistencia y destajo integrados a planilla."
];



function asNumber(value: string) {
  return Number(value);
}

function optionalNumber(value: string) {
  return value.trim() ? Number(value) : undefined;
}

// formatters imported












function htmlValue(value: unknown) {
  return formatValue(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function downloadExcel(filename: string, rows: Row[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const table = [
    "<table>",
    `<thead><tr>${headers.map((header) => `<th>${htmlValue(header)}</th>`).join("")}</tr></thead>`,
    `<tbody>${rows
      .map((row) => `<tr>${headers.map((header) => `<td>${htmlValue(row[header])}</td>`).join("")}</tr>`)
      .join("")}</tbody>`,
    "</table>"
  ].join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"></head><body>${table}</body></html>`;
  const blob = new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function filenameFromDisposition(disposition: string | null, fallback: string) {
  if (!disposition) return fallback;
  const match = disposition.match(/filename="?([^"]+)"?/i);
  return match?.[1] ?? fallback;
}

async function downloadApiFile(path: string, fallbackFilename: string) {
  const token = localStorage.getItem("maaq_demo_token");
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });
  } catch {
    throw new Error(`No se pudo conectar con el backend en ${API_URL}. Verifica que uvicorn este ejecutandose en el puerto 8000.`);
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => ({ error: `Error HTTP ${response.status}` }));
    throw new Error(payload.error ?? `Error HTTP ${response.status}`);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filenameFromDisposition(response.headers.get("Content-Disposition"), fallbackFilename);
  link.click();
  URL.revokeObjectURL(url);
}

export function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;
  let tps: "tps1" | "tps2" | null = null;
  if (path.startsWith("/recursos_humanos")) tps = "tps1";
  if (path.startsWith("/logistica_empresarial")) tps = "tps2";

  const allowedModules = tps === "tps1"
    ? ["dashboard", "contratacion", "contratos", "asistencia", "reportes", "documentacion"]
    : tps === "tps2"
    ? ["dashboard", "proyectos", "logistica", "obras", "reportes", "documentacion"]
    : [];
  
  const visibleModules = tps ? modules.filter((m) => allowedModules.includes(m.id)) : [];

  const [authenticated, setAuthenticated] = useState(() => Boolean(localStorage.getItem("maaq_demo_token")));
  const [loginVisible, setLoginVisible] = useState(false);
  const [usuario, setUsuario] = useState<Row | null>(() => {
    const raw = localStorage.getItem("maaq_demo_user");
    return raw ? (JSON.parse(raw) as Row) : null;
  });
  const [loginForm, setLoginForm] = useState({ email: "admin@maaq.pe", password: "demo123" });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [active, setActive] = useState<ModuleId>("dashboard");
  const [docActiveModule, setDocActiveModule] = useState<ModuleId>("contratacion");
  const [docTab, setDocTab] = useState<"guia" | "auditoria">("guia");
  const [altasAreaFilter, setAltasAreaFilter] = useState<string>("Todos");
  const [altasSearch, setAltasSearch] = useState<string>("");
  const [auditActionFilter, setAuditActionFilter] = useState<string>("Todos");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const [catalogs, setCatalogs] = useState<Catalogs>({});
  const [rrhhDashboard, setRrhhDashboard] = useState<RrhhDashboardData | null>(null);
  const [rrhhContratos, setRrhhContratos] = useState<Row[]>([]);
  const [rrhhAltas, setRrhhAltas] = useState<Row[]>([]);
  const [rrhhPlanilla, setRrhhPlanilla] = useState<Row[]>([]);
  const [rrhhReportes, setRrhhReportes] = useState<RrhhReportes>({ personal_activo: [], planilla_total: [], contratos_por_vencer: [] });
  const [rrhhAuditoria, setRrhhAuditoria] = useState<Row[]>([]);
  const [empleados, setEmpleados] = useState<Row[]>([]);
  const [obras, setObras] = useState<ObraOption[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [resultadosBusqueda, setResultadosBusqueda] = useState<Row[]>([]);
  const [documentoActual, setDocumentoActual] = useState<DocumentoGenerado | null>(null);
  const [reporteForm, setReporteForm] = useState(emptyReporte);
  const [reporteCategoria, setReporteCategoria] = useState("rrhh");
  const [reportePersonalizado, setReportePersonalizado] = useState<Row[]>([]);

  const [contratacionForm, setContratacionForm] = useState(emptyContratacion);
  const [renovacionForm, setRenovacionForm] = useState({ id_contrato: "", fecha_fin: addDays(60) });
  const [boletaForm, setBoletaForm] = useState(emptyBoleta);
  const [asistenciaForm, setAsistenciaForm] = useState(emptyAsistencia);
  const [destajoForm, setDestajoForm] = useState(emptyDestajo);
  const [editEmpleadoForm, setEditEmpleadoForm] = useState(emptyEditEmpleado);
  const [analisisVisible, setAnalisisVisible] = useState(false);
  const [contratosVista, setContratosVista] = useState<"contratos" | "fichas">("contratos");

  // Project extra states
  const [proyectosList, setProyectosList] = useState<Row[]>([]);
  const [proyectoSeleccionado, setProyectoSeleccionado] = useState<Row | null>(null);
  const [proyectoAvances, setProyectoAvances] = useState<Row[]>([]);
  const [proyectoCambios, setProyectoCambios] = useState<Row[]>([]);
  const [proyectoValorizacion, setProyectoValorizacion] = useState<Row | null>(null);

  // Logistics states
  const [logisticaReqs, setLogisticaReqs] = useState<Row[]>([]);
  const [logisticaRecepciones, setLogisticaRecepciones] = useState<Row[]>([]);
  const [logisticaKardex, setLogisticaKardex] = useState<Row[]>([]);

  // SST & Proveedores
  const [sstList, setSstList] = useState<Row[]>([]);
  const [proveedoresScoreList, setProveedoresScoreList] = useState<Row[]>([]);
  const [proveedoresList, setProveedoresList] = useState<Row[]>([]);

  // Modals visibility
  const [sstModalVisible, setSstModalVisible] = useState(false);
  const [validarProveedorModalVisible, setValidarProveedorModalVisible] = useState(false);
  
  const [showContratacionModal, setShowContratacionModal] = useState(false);
  const [showRenovacionModal, setShowRenovacionModal] = useState(false);
  const [showBoletaModal, setShowBoletaModal] = useState(false);
  const [showAsistenciaModal, setShowAsistenciaModal] = useState(false);
  const [showDestajoModal, setShowDestajoModal] = useState(false);
  const [showProyectoModal, setShowProyectoModal] = useState(false);
  const [showAvanceModal, setShowAvanceModal] = useState(false);
  const [showCambioModal, setShowCambioModal] = useState(false);
  const [showLogisticaReqModal, setShowLogisticaReqModal] = useState(false);
  const [showLogisticaRecepcionModal, setShowLogisticaRecepcionModal] = useState(false);
  const [showObraFisicaModal, setShowObraFisicaModal] = useState(false);

  // Obras Fisicas
  const [obrasFisicasList, setObrasFisicasList] = useState<Row[]>([]);
  const [obraFisicaForm, setObraFisicaForm] = useState(emptyObraFisica);

  // Form states
  const [proyectoForm, setProyectoForm] = useState({
    nombre: "",
    id_sector: "1",
    id_tipo_edificacion: "1",
    objetivo: "",
    presupuesto: "",
    jefe_proyecto: "",
    historial_descripcion: "Creacion inicial del proyecto",
    fecha_actualizacion: today(),
    id_tipo_estado: "1"
  });

  const [proyectoAvanceForm, setProyectoAvanceForm] = useState({
    fecha: today(),
    partida: "",
    metrado: "",
    porcentaje_completado: "",
    observacion: ""
  });

  const [proyectoCambioForm, setProyectoCambioForm] = useState({
    tipo: "RFI",
    descripcion: "",
    monto_adicional: "0.00"
  });

  const [logisticaReqForm, setLogisticaReqForm] = useState({
    id_proyecto: "",
    partida: "",
    material: "",
    cantidad: "",
    unidad_medida: "GLB"
  });

  const [logisticaRecepcionForm, setLogisticaRecepcionForm] = useState({
    id_requerimiento: "",
    inspector: "",
    orden_compra: "",
    guia_remision: "",
    cantidad_recibida: "",
    estado_calidad: "conforme",
    fecha_recepcion: today(),
    observacion: ""
  });

  const [sstForm, setSstForm] = useState({
    id_empleado: "",
    tipo: "EPP",
    descripcion: "",
    fecha: today(),
    estado: "entregado"
  });

  const [validarProveedorForm, setValidarProveedorForm] = useState({
    id_socio: "",
    estado_sunat: "activo",
    estado_rnp: "vigente",
    score_riesgo: "bajo",
    detalles: ""
  });

  const activeModule = modules.find((item) => item.id === active);
  const activeMenu = moduleMenus[active];
  const contratoOptions = useMemo(() => rrhhContratos.filter((item) => String(item.Estado) !== "liquidado"), [rrhhContratos]);
  const asistenciaContrato = rrhhContratos.find((item) => String(item.IDcontrato) === asistenciaForm.id_contrato);
  const destajoContrato = rrhhContratos.find((item) => String(item.IDcontrato) === destajoForm.id_contrato);
  const obraSeleccionadaKey = contratacionForm.id_proyecto ? `proyecto:${contratacionForm.id_proyecto}` : contratacionForm.obra ? `obra:${contratacionForm.obra}` : "";
  const usaMesPago = reporteForm.tipo === "asistencia_mes_pago";
  const reportePersonalizadoColumns =
    reporteForm.tipo === "asistencia_mes_pago"
      ? [
          { key: "CodigoContrato", label: "Contrato" },
          { key: "Empleado", label: "Empleado" },
          { key: "NumeroDocumento", label: "Documento" },
          { key: "Obra", label: "Obra" },
          { key: "PeriodoPago", label: "Periodo" },
          { key: "DiasPeriodo", label: "Dias" },
          { key: "DiasRegistrados", label: "Reg." },
          { key: "Presentes", label: "Presentes" },
          { key: "Faltas", label: "Faltas" },
          { key: "Tardanzas", label: "Tardanzas" },
          { key: "Descansos", label: "Descansos" },
          { key: "Permisos", label: "Permisos" },
          { key: "Horas", label: "Horas" },
          { key: "Extras", label: "Extras" },
          { key: "FechasFalta", label: "Fechas falta" }
        ]
      : reporteForm.tipo === "planilla_rango"
      ? [
          { key: "Fecha", label: "Fecha" },
          { key: "Empleado", label: "Empleado" },
          { key: "NumeroDocumento", label: "Documento" },
          { key: "Obra", label: "Obra" },
          { key: "HorasLaboradas", label: "Horas" },
          { key: "Jornal", label: "Jornal" },
          { key: "Extras", label: "Extras" },
          { key: "TotalDestajo", label: "Destajo" },
          { key: "TotalPlanilla", label: "Total" }
        ]
      : reporteForm.tipo === "kpis_obra"
      ? [
          { key: "IDproyecto", label: "ID" },
          { key: "NombreObra", label: "Obra" },
          { key: "JefeProyecto", label: "Jefe de Proyecto" },
          { key: "PresupuestoBase", label: "Presupuesto Base", render: (row: Row) => formatMoney(Number(row.PresupuestoBase)) },
          { key: "PresupuestoAdicional", label: "Monto Adicional", render: (row: Row) => formatMoney(Number(row.PresupuestoAdicional)) },
          { key: "PresupuestoTotal", label: "Presupuesto Total", render: (row: Row) => formatMoney(Number(row.PresupuestoTotal)) },
          { key: "UltimoAvancePct", label: "Avance", render: (row: Row) => `${formatValue(row.UltimoAvancePct)}%` },
          { key: "Valorizacion", label: "Valorizacion", render: (row: Row) => formatMoney(Number(row.Valorizacion)) }
        ]
      : reporteForm.tipo === "proveedores_score"
      ? [
          { key: "IDsocio", label: "ID" },
          { key: "NumeroDocumento", label: "RUC / Doc" },
          { key: "SupplierName", label: "Proveedor" },
          { key: "Email", label: "Email" },
          { key: "Celular", label: "Celular" },
          { key: "EstadoSunat", label: "Estado SUNAT" },
          { key: "EstadoRnp", label: "Vigencia RNP" },
          { key: "ScoreRiesgo", label: "Riesgo" }
        ]
      : [
          { key: "CodigoContrato", label: "Contrato" },
          { key: "Empleado", label: "Empleado" },
          { key: "NumeroDocumento", label: "Documento" },
          { key: "Obra", label: "Obra" },
          { key: "Cargo", label: "Cargo" },
          { key: "FechaInicio", label: "Ingreso" },
          { key: "FechaFin", label: "Fin" },
          { key: "DiasRestantes", label: "Dias" },
          { key: "Estado", label: "Estado" },
          { key: "Semaforo", label: "Semaforo", render: (row: Row) => <SemaforoBadge value={row.Semaforo} /> }
        ];
  const reporteTitulo = reporteTipos.find((item) => item.value === reporteForm.tipo)?.label ?? "Reporte personalizado";
  const reporteResumen = useMemo(() => {
    const grouped = groupRowsByArea(reportePersonalizado);
    const semaforo = { rojo: 0, amarillo: 0, verde: 0 };
    const estados: Record<string, number> = {};
    let totalPlanilla = 0;
    let totalDestajo = 0;
    let totalHoras = 0;
    let totalFaltas = 0;
    let totalTardanzas = 0;
    let totalSinRegistro = 0;
    const areas = grouped.map(([area, rows]) => {
      const areaData = { area, registros: rows.length, rojo: 0, amarillo: 0, verde: 0, totalPlanilla: 0, faltas: 0, tardanzas: 0, sinRegistro: 0 };
      rows.forEach((row) => {
        const sem = String(row.Semaforo ?? "").toLowerCase();
        if (sem === "rojo" || sem === "amarillo" || sem === "verde") {
          semaforo[sem] += 1;
          areaData[sem] += 1;
        }
        const estado = String(row.Estado ?? "sin dato").toLowerCase();
        estados[estado] = (estados[estado] ?? 0) + 1;
        const planilla = Number(row.TotalPlanilla ?? 0);
        const destajo = Number(row.TotalDestajo ?? 0);
        const horas = Number(row.HorasLaboradas ?? row.Horas ?? 0);
        const faltas = Number(row.Faltas ?? 0);
        const tardanzas = Number(row.Tardanzas ?? 0);
        const sinRegistro = Number(row.DiasSinRegistro ?? 0);
        totalPlanilla += Number.isFinite(planilla) ? planilla : 0;
        totalDestajo += Number.isFinite(destajo) ? destajo : 0;
        totalHoras += Number.isFinite(horas) ? horas : 0;
        totalFaltas += Number.isFinite(faltas) ? faltas : 0;
        totalTardanzas += Number.isFinite(tardanzas) ? tardanzas : 0;
        totalSinRegistro += Number.isFinite(sinRegistro) ? sinRegistro : 0;
        areaData.totalPlanilla += Number.isFinite(planilla) ? planilla : 0;
        areaData.faltas += Number.isFinite(faltas) ? faltas : 0;
        areaData.tardanzas += Number.isFinite(tardanzas) ? tardanzas : 0;
        areaData.sinRegistro += Number.isFinite(sinRegistro) ? sinRegistro : 0;
      });
      return areaData;
    });
    return {
      areas,
      estados,
      semaforo,
      totalPlanilla,
      totalDestajo,
      totalHoras,
      totalFaltas,
      totalTardanzas,
      totalSinRegistro
    };
  }, [reportePersonalizado]);
  const reporteKpis =
    reporteForm.tipo === "asistencia_mes_pago"
      ? [
          { label: "Contratos", value: formatValue(reportePersonalizado.length), tone: "rose" },
          { label: "Areas", value: formatValue(reporteResumen.areas.length), tone: "teal" },
          { label: "Faltas", value: formatValue(reporteResumen.totalFaltas), tone: "red" },
          { label: "Tardanzas", value: formatValue(reporteResumen.totalTardanzas), tone: "amber" },
          { label: "Horas", value: formatValue(Number(reporteResumen.totalHoras.toFixed(2))), tone: "blue" },
          { label: "Sin registro", value: formatValue(reporteResumen.totalSinRegistro), tone: "green" }
        ]
      : reporteForm.tipo === "planilla_rango"
      ? [
          { label: "Registros", value: formatValue(reportePersonalizado.length), tone: "rose" },
          { label: "Areas", value: formatValue(reporteResumen.areas.length), tone: "teal" },
          { label: "Horas", value: formatValue(Number(reporteResumen.totalHoras.toFixed(2))), tone: "amber" },
          { label: "Planilla", value: formatMoney(reporteResumen.totalPlanilla), tone: "blue" }
        ]
      : reporteForm.tipo === "kpis_obra"
      ? [
          { label: "Proyectos", value: formatValue(reportePersonalizado.length), tone: "rose" },
          { label: "Presupuesto Total", value: formatMoney(reportePersonalizado.reduce((sum, r) => sum + Number(r.PresupuestoTotal ?? 0), 0)), tone: "blue" },
          { label: "Valorizacion Acumulada", value: formatMoney(reportePersonalizado.reduce((sum, r) => sum + Number(r.Valorizacion ?? 0), 0)), tone: "teal" }
        ]
      : reporteForm.tipo === "proveedores_score"
      ? [
          { label: "Proveedores", value: formatValue(reportePersonalizado.length), tone: "rose" },
          { label: "Riesgo Alto", value: formatValue(reportePersonalizado.filter((r) => String(r.ScoreRiesgo).toLowerCase() === "alto").length), tone: "red" },
          { label: "SUNAT Activos", value: formatValue(reportePersonalizado.filter((r) => String(r.EstadoSunat).toLowerCase() === "activo").length), tone: "green" }
        ]
      : [
          { label: "Registros", value: formatValue(reportePersonalizado.length), tone: "rose" },
          { label: "Areas", value: formatValue(reporteResumen.areas.length), tone: "teal" },
          { label: "Rojo", value: formatValue(reporteResumen.semaforo.rojo), tone: "red" },
          { label: "Amarillo", value: formatValue(reporteResumen.semaforo.amarillo ?? 0), tone: "amber" },
          { label: "Verde", value: formatValue(reporteResumen.semaforo.verde), tone: "green" },
          { label: "Activos", value: formatValue(reporteResumen.estados.activo ?? 0), tone: "blue" }
        ];
  const analisisEstadistico = useMemo(() => {
    let baseContratos = rrhhContratos;
    if (reporteForm.area) {
      baseContratos = rrhhContratos.filter(row => {
        const area = String(row.Area ?? "").toLowerCase().trim();
        return area === reporteForm.area.toLowerCase().trim();
      });
    }

    const contratosActivos = baseContratos.filter((row) => String(row.Estado ?? "").toLowerCase() !== "liquidado");
    const contratosPorArea = groupRowsByArea(contratosActivos).map(([area, rows], index) => ({
      label: area,
      value: rows.length,
      color: CHART_COLORS[index % CHART_COLORS.length]
    }));

    const obrasMap = new Map<string, number>();
    const costoAreaMap = new Map<string, number>();
    const altasMesMap = new Map<string, number>();
    const bajasMesMap = new Map<string, number>();
    const semaforoMap = new Map<string, number>();

    baseContratos.forEach((row) => {
      const fechaBaja = String(row.FechaLiquidacion ?? "");
      const mesBaja = fechaBaja.slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(mesBaja)) {
        bajasMesMap.set(mesBaja, (bajasMesMap.get(mesBaja) ?? 0) + 1);
      }
    });

    contratosActivos.forEach((row) => {
      const obra = String(row.Obra ?? "Sin obra");
      const area = areaLabel(row);
      const semaforo = String(row.Semaforo ?? "sin dato").toLowerCase();
      const fechaInicio = String(row.FechaInicio ?? "");
      const mes = fechaInicio.slice(0, 7);
      const costoMensual = numericValue(row.SalarioDiario) * 30;

      obrasMap.set(obra, (obrasMap.get(obra) ?? 0) + 1);
      costoAreaMap.set(area, (costoAreaMap.get(area) ?? 0) + costoMensual);
      semaforoMap.set(semaforo, (semaforoMap.get(semaforo) ?? 0) + 1);
      if (/^\d{4}-\d{2}$/.test(mes)) {
        altasMesMap.set(mes, (altasMesMap.get(mes) ?? 0) + 1);
      }
    });

    const contratosPorObra = Array.from(obrasMap.entries())
      .map(([label, value], index) => ({ label, value, color: CHART_COLORS[index % CHART_COLORS.length] }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
    const costoMensualPorArea = Array.from(costoAreaMap.entries())
      .map(([label, value], index) => ({ label, value: Math.round(value), color: CHART_COLORS[index % CHART_COLORS.length] }))
      .sort((a, b) => b.value - a.value);
    const altasPorMes = Array.from(altasMesMap.entries())
      .sort(([mesA], [mesB]) => mesA.localeCompare(mesB))
      .slice(-10)
      .map(([label, value]) => ({ label, value, color: "#ff3f62" }));
    const bajasPorMes = Array.from(bajasMesMap.entries())
      .sort(([mesA], [mesB]) => mesA.localeCompare(mesB))
      .slice(-10)
      .map(([label, value]) => ({ label, value, color: "#2563eb" }));
    const semaforoContratos = ["rojo", "amarillo", "verde", "gris"]
      .map((label, index) => ({
        label,
        value: semaforoMap.get(label) ?? 0,
        color: ["#be123c", "#f59e0b", "#0f766e", "#6b7280"][index]
      }))
      .filter((item) => item.value > 0);

    return {
      contratosActivos,
      contratosPorArea,
      contratosPorObra,
      costoMensualPorArea,
      altasPorMes,
      bajasPorMes,
      semaforoContratos,
      totalCostoMensual: costoMensualPorArea.reduce((sum, item) => sum + item.value, 0),
      totalObras: obrasMap.size,
      totalAreas: contratosPorArea.length,
      personalActivo: new Set(contratosActivos.map((row) => row.IDempleado)).size
    };
  }, [rrhhContratos, reporteForm.area]);

  async function refreshAll() {
    if (!authenticated) return;
    setLoading(true);
    setNotice(null);
    try {
      const [
        catalogData,
        dashboardData,
        contratosData,
        altasData,
        planillaData,
        reportesData,
        auditoriaData,
        empleadosData,
        obrasData,
        proyectosData,
        logisticaReqsData,
        logisticaRecepcionesData,
        logisticaKardexData,
        sstData,
        proveedoresScoreData,
        sociosData,
        obrasFisicasData
      ] = await Promise.all([
        api<Catalogs>("/catalogos"),
        api<RrhhDashboardData>("/rrhh/dashboard"),
        api<Row[]>("/rrhh/contratos"),
        api<Row[]>("/rrhh/altas"),
        api<Row[]>("/rrhh/planilla"),
        api<RrhhReportes>("/rrhh/reportes/globales"),
        api<Row[]>("/rrhh/auditoria"),
        api<Row[]>("/empleados"),
        api<ObraOption[]>("/rrhh/obras"),
        api<Row[]>("/proyectos"),
        api<Row[]>("/logistica/requerimientos"),
        api<Row[]>("/logistica/recepciones"),
        api<Row[]>("/logistica/kardex"),
        api<Row[]>("/rrhh/sst"),
        api<Row[]>("/socios/score"),
        api<Row[]>("/socios"),
        api<Row[]>("/obras")
      ]);
      setCatalogs(catalogData);
      setRrhhDashboard(dashboardData);
      setRrhhContratos(contratosData);
      setRrhhAltas(altasData);
      setRrhhPlanilla(planillaData);
      setRrhhReportes(reportesData);
      setRrhhAuditoria(auditoriaData);
      setEmpleados(empleadosData);
      setObras(obrasData);
      setProyectosList(proyectosData);
      setLogisticaReqs(logisticaReqsData);
      setLogisticaRecepciones(logisticaRecepcionesData);
      setLogisticaKardex(logisticaKardexData);
      setSstList(sstData);
      setProveedoresScoreList(proveedoresScoreData);
      setProveedoresList(sociosData);
      setObrasFisicasList(obrasFisicasData);
      setApiError(null);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "No se pudo conectar con la API");
    } finally {
      setLoading(false);
    }
  }

  async function cargarProyecto(idProyecto: number) {
    setLoading(true);
    setApiError(null);
    try {
      const [proyecto, avances, cambios, valorizacion] = await Promise.all([
        api<Row>(`/proyectos/${idProyecto}`),
        api<Row[]>(`/proyectos/${idProyecto}/avance`),
        api<Row[]>(`/proyectos/${idProyecto}/cambios`),
        api<Row>(`/proyectos/${idProyecto}/valorizacion`)
      ]);
      setProyectoSeleccionado(proyecto);
      setProyectoAvances(avances);
      setProyectoCambios(cambios);
      setProyectoValorizacion(valorizacion);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "No se pudieron cargar los detalles del proyecto");
    } finally {
      setLoading(false);
    }
  }

  async function submit(label: string, action: () => Promise<void>) {
    setSaving(label);
    setNotice(null);
    setApiError(null);
    try {
      await action();
      setNotice("Operacion registrada");
      await refreshAll();
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "No se pudo completar la operacion");
    } finally {
      setSaving(null);
    }
  }

  useEffect(() => {
    api<{ email: string; password: string }>("/auth/demo")
      .then((data) => setLoginForm(data))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (authenticated) refreshAll();
  }, [authenticated]);

  async function saveLogin(event: FormEvent) {
    event.preventDefault();
    setSaving("login");
    setApiError(null);
    try {
      const data = await api<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(loginForm)
      });
      localStorage.setItem("maaq_demo_token", data.token);
      localStorage.setItem("maaq_demo_user", JSON.stringify(data.usuario));
      setUsuario(data.usuario);
      setAuthenticated(true);
      setActive("dashboard");
      window.scrollTo(0, 0);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "No se pudo iniciar sesion");
    } finally {
      setSaving(null);
    }
  }

  function logout() {
    localStorage.removeItem("maaq_demo_token");
    localStorage.removeItem("maaq_demo_user");
    setAuthenticated(false);
    setLoginVisible(false);
    setUsuario(null);
    setActive("dashboard");
    navigate("/");
    window.scrollTo(0, 0);
  }

  function updateContratacion(key: keyof typeof contratacionForm, value: string) {
    setContratacionForm((current) => {
      if (key === "area") {
        return { ...current, area: value, salario_diario: salarioDiarioArea(value) };
      }
      return { ...current, [key]: value };
    });
  }

  function selectObraContratacion(value: string) {
    const selected = obras.find((item) => obraOptionKey(item) === value);
    setContratacionForm((current) => ({
      ...current,
      id_proyecto: selected?.IDproyecto ? String(selected.IDproyecto) : "",
      obra: selected?.NombreObra ?? ""
    }));
  }

  function updateAsistencia(key: keyof typeof asistenciaForm, value: string) {
    setAsistenciaForm((current) => ({ ...current, [key]: value }));
  }

  function updateDestajo(key: keyof typeof destajoForm, value: string) {
    setDestajoForm((current) => ({ ...current, [key]: value }));
  }

  function updateReporte(key: keyof typeof reporteForm, value: string) {
    setReporteForm((current) => ({ ...current, [key]: value }));
  }

  function selectContrato(idContrato: string, target: "asistencia" | "destajo") {
    const contrato = rrhhContratos.find((item) => String(item.IDcontrato) === idContrato);
    const next = {
      id_contrato: idContrato,
      id_empleado: String(contrato?.IDempleado ?? ""),
      obra: String(contrato?.Obra ?? "")
    };
    if (target === "asistencia") {
      setAsistenciaForm((current) => ({ ...current, ...next }));
    } else {
      setDestajoForm((current) => ({ ...current, ...next }));
    }
  }

  async function saveContratacion(event: FormEvent) {
    event.preventDefault();
    const confirmar = window.confirm(
      `Confirma la contratacion de ${contratacionForm.nombres} ${contratacionForm.apellido_paterno} para la obra ${contratacionForm.obra}?`
    );
    if (!confirmar) return;
    await submit("contratacion", async () => {
      await api("/rrhh/contratacion", {
        method: "POST",
        body: JSON.stringify({
          id_tipo_documento: asNumber(contratacionForm.id_tipo_documento),
          numero_documento: contratacionForm.numero_documento,
          apellido_paterno: contratacionForm.apellido_paterno,
          apellido_materno: contratacionForm.apellido_materno,
          nombres: contratacionForm.nombres,
          email: contratacionForm.email,
          celular: contratacionForm.celular,
          id_tipo_empleado: optionalNumber(contratacionForm.id_tipo_empleado),
          area: optionalText(contratacionForm.area),
          id_proyecto: optionalNumber(contratacionForm.id_proyecto),
          obra: contratacionForm.obra,
          cargo: contratacionForm.cargo,
          fecha_inicio: contratacionForm.fecha_inicio,
          fecha_fin: contratacionForm.fecha_fin,
          salario_diario: Number(contratacionForm.salario_diario)
        })
      });
      setContratacionForm({ ...emptyContratacion, id_tipo_documento: contratacionForm.id_tipo_documento });
      setShowContratacionModal(false);
    });
  }

  async function saveRenovacion(event: FormEvent) {
    event.preventDefault();
    if (!renovacionForm.id_contrato) {
      setApiError("Selecciona un contrato para renovar");
      return;
    }
    await submit("renovacion", async () => {
      await api(`/rrhh/contratos/${renovacionForm.id_contrato}/renovar`, {
        method: "POST",
        body: JSON.stringify({ fecha_fin: renovacionForm.fecha_fin })
      });
      setRenovacionForm({ id_contrato: "", fecha_fin: addDays(60) });
      setShowRenovacionModal(false);
    });
  }

  async function liquidarContrato(idContrato: unknown) {
    if (!idContrato) return;
    const contrato = rrhhContratos.find((item) => String(item.IDcontrato) === String(idContrato));
    const confirmar = window.confirm(
      `Confirma liquidar el contrato ${formatValue(contrato?.CodigoContrato ?? idContrato)} de ${formatValue(contrato?.Empleado)}? Esta accion cambiara el estado del contrato.`
    );
    if (!confirmar) return;
    await submit("liquidacion", async () => {
      await api(`/rrhh/contratos/${idContrato}/liquidar`, { method: "POST" });
    });
  }

  async function abrirDocumento(path: string) {
    setSaving("documento");
    setNotice(null);
    setApiError(null);
    try {
      const documento = await api<DocumentoGenerado>(path);
      setDocumentoActual(documento);
      setNotice(`Documento listo para exportar: ${documento.filename}`);
      await refreshAll();
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "No se pudo generar el documento");
    } finally {
      setSaving(null);
    }
  }

  async function descargarPdf(path: string, fallback: string) {
    setSaving("pdf");
    setNotice(null);
    setApiError(null);
    try {
      const token = localStorage.getItem("maaq_demo_token");
      const response = await fetch(`${API_URL}${path}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? `No se pudo descargar el PDF (${response.status})`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filenameFromDisposition(response.headers.get("Content-Disposition"), fallback);
      link.click();
      URL.revokeObjectURL(url);
      setNotice("PDF descargado");
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "No se pudo descargar el PDF");
    } finally {
      setSaving(null);
    }
  }

  function pdfPathDocumento(documento: DocumentoGenerado | null) {
    const contrato = documento?.data?.contrato as Row | undefined;
    const idContrato = contrato?.IDcontrato;
    if (!idContrato) return null;
    if (documento?.tipo === "contrato") {
      return `/rrhh/contratos/${idContrato}/documentos/contrato/pdf`;
    }
    if (documento?.tipo === "certificado") {
      return `/rrhh/contratos/${idContrato}/documentos/certificado/pdf`;
    }
    return null;
  }

  function imprimirDocumento() {
    const iframe = document.getElementById("documento-preview") as HTMLIFrameElement | null;
    iframe?.contentWindow?.focus();
    iframe?.contentWindow?.print();
  }

  function descargarDocumentoHtml() {
    if (!documentoActual) return;
    const blob = new Blob([documentoActual.html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = documentoActual.filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function saveObraFisica(event: FormEvent) {
    event.preventDefault();
    await submit("obra-fisica", async () => {
      await api("/obras", {
        method: "POST",
        body: JSON.stringify({
          IDproyecto: asNumber(obraFisicaForm.id_proyecto),
          Ubicacion: obraFisicaForm.ubicacion,
          FechaMovilizacion: obraFisicaForm.fecha_movilizacion,
          FechaEntregaEstimada: obraFisicaForm.fecha_entrega_estimada,
          JefeProyecto: obraFisicaForm.jefe_proyecto,
          ResidenteObra: obraFisicaForm.residente_obra,
          SupervisorObra: obraFisicaForm.supervisor_obra,
          MaestroObra: obraFisicaForm.maestro_obra,
          AvanceFisico: Number(obraFisicaForm.avance_fisico),
          ValorizacionActual: Number(obraFisicaForm.valorizacion_actual),
          EstadoInventario: obraFisicaForm.estado_inventario,
          EstadoOperativo: obraFisicaForm.estado_operativo
        })
      });
      setObraFisicaForm(emptyObraFisica);
      setShowObraFisicaModal(false);
    });
  }

  async function saveProyecto(event: FormEvent) {
    event.preventDefault();
    await submit("proyecto", async () => {
      await api("/proyectos", {
        method: "POST",
        body: JSON.stringify({
          nombre: proyectoForm.nombre,
          id_sector: asNumber(proyectoForm.id_sector),
          id_tipo_edificacion: asNumber(proyectoForm.id_tipo_edificacion),
          objetivo: proyectoForm.objetivo,
          presupuesto: Number(proyectoForm.presupuesto),
          jefe_proyecto: proyectoForm.jefe_proyecto,
          historial_descripcion: proyectoForm.historial_descripcion,
          fecha_actualizacion: proyectoForm.fecha_actualizacion,
          id_tipo_estado: asNumber(proyectoForm.id_tipo_estado)
        })
      });
      setProyectoForm({
        nombre: "",
        id_sector: "1",
        id_tipo_edificacion: "1",
        objetivo: "",
        presupuesto: "",
        jefe_proyecto: "",
        historial_descripcion: "Creacion inicial del proyecto",
        fecha_actualizacion: today(),
        id_tipo_estado: "1"
      });
      setShowProyectoModal(false);
    });
  }

  async function saveProyectoAvance(event: FormEvent) {
    event.preventDefault();
    if (!proyectoSeleccionado?.IDproyecto) return;
    const id = Number(proyectoSeleccionado.IDproyecto);
    await submit("proyecto-avance", async () => {
      await api(`/proyectos/${id}/avance`, {
        method: "POST",
        body: JSON.stringify({
          fecha: proyectoAvanceForm.fecha,
          partida: proyectoAvanceForm.partida,
          metrado: Number(proyectoAvanceForm.metrado),
          porcentaje_completado: Number(proyectoAvanceForm.porcentaje_completado),
          observacion: optionalText(proyectoAvanceForm.observacion)
        })
      });
      setProyectoAvanceForm({
        fecha: today(),
        partida: "",
        metrado: "",
        porcentaje_completado: "",
        observacion: ""
      });
      await cargarProyecto(id);
      setShowAvanceModal(false);
    });
  }

  async function saveProyectoCambio(event: FormEvent) {
    event.preventDefault();
    if (!proyectoSeleccionado?.IDproyecto) return;
    const id = Number(proyectoSeleccionado.IDproyecto);
    await submit("proyecto-cambio", async () => {
      await api(`/proyectos/${id}/cambios`, {
        method: "POST",
        body: JSON.stringify({
          tipo: proyectoCambioForm.tipo,
          descripcion: proyectoCambioForm.descripcion,
          monto_adicional: Number(proyectoCambioForm.monto_adicional)
        })
      });
      setProyectoCambioForm({
        tipo: "RFI",
        descripcion: "",
        monto_adicional: "0.00"
      });
      await cargarProyecto(id);
      setShowCambioModal(false);
    });
  }

  async function aprobarProyectoCambio(idCambio: number, estado: "aprobado" | "rechazado") {
    if (!proyectoSeleccionado?.IDproyecto) return;
    const id = Number(proyectoSeleccionado.IDproyecto);
    const msg = estado === "aprobado" ? "aprobar" : "rechazar";
    const confirmar = window.confirm(`¿Confirma ${msg} este cambio de proyecto?`);
    if (!confirmar) return;
    await submit("proyecto-cambio-estado", async () => {
      await api(`/proyectos/${id}/cambios/${idCambio}/estado`, {
        method: "PUT",
        body: JSON.stringify({ estado })
      });
      await cargarProyecto(id);
    });
  }

  async function saveLogisticaReq(event: FormEvent) {
    event.preventDefault();
    await submit("logistica-req", async () => {
      await api("/logistica/requerimientos", {
        method: "POST",
        body: JSON.stringify({
          id_proyecto: asNumber(logisticaReqForm.id_proyecto),
          partida: logisticaReqForm.partida,
          material: logisticaReqForm.material,
          cantidad: Number(logisticaReqForm.cantidad),
          unidad_medida: logisticaReqForm.unidad_medida
        })
      });
      setLogisticaReqForm({
        id_proyecto: "",
        partida: "",
        material: "",
        cantidad: "",
        unidad_medida: "GLB"
      });
      setShowLogisticaReqModal(false);
    });
  }

  async function aprobarLogisticaReqStock(idReq: number, estado: "aprobado" | "rechazado") {
    const actionText = estado === "aprobado" ? "aprobar stock para" : "rechazar";
    if (!window.confirm(`¿Seguro que deseas ${actionText} este requerimiento (ID ${idReq})?`)) return;
    await submit("logistica-req-validar", async () => {
      await api(`/logistica/requerimientos/${idReq}/validar`, {
        method: "POST",
        body: JSON.stringify({ estado })
      });
    });
  }

  async function saveLogisticaRecepcion(event: FormEvent) {
    event.preventDefault();
    await submit("logistica-recepcion", async () => {
      await api("/logistica/recepciones", {
        method: "POST",
        body: JSON.stringify({
          id_requerimiento: asNumber(logisticaRecepcionForm.id_requerimiento),
          inspector: logisticaRecepcionForm.inspector,
          orden_compra: logisticaRecepcionForm.orden_compra,
          guia_remision: logisticaRecepcionForm.guia_remision,
          cantidad_recibida: Number(logisticaRecepcionForm.cantidad_recibida),
          estado_calidad: logisticaRecepcionForm.estado_calidad,
          fecha_recepcion: logisticaRecepcionForm.fecha_recepcion,
          observacion: optionalText(logisticaRecepcionForm.observacion)
         })
       });
       setLogisticaRecepcionForm({
         id_requerimiento: "",
         inspector: "",
         orden_compra: "",
         guia_remision: "",
         cantidad_recibida: "",
         estado_calidad: "conforme",
         fecha_recepcion: today(),
         observacion: ""
       });
       setShowLogisticaRecepcionModal(false);
    });
  }

  async function saveSst(event: FormEvent) {
    event.preventDefault();
    await submit("sst", async () => {
      await api("/rrhh/sst", {
        method: "POST",
        body: JSON.stringify({
          id_empleado: asNumber(sstForm.id_empleado),
          tipo: sstForm.tipo,
          descripcion: sstForm.descripcion,
          fecha: sstForm.fecha,
          estado: sstForm.estado
        })
      });
      setSstForm({
        id_empleado: "",
        tipo: "EPP",
        descripcion: "",
        fecha: today(),
        estado: "entregado"
      });
      setSstModalVisible(false);
    });
  }

  async function saveValidarProveedor(event: FormEvent) {
    event.preventDefault();
    if (!validarProveedorForm.id_socio) return;
    const id = Number(validarProveedorForm.id_socio);
    await submit("proveedor-validar", async () => {
      await api(`/socios/${id}/validar`, {
        method: "POST",
        body: JSON.stringify({
          estado_sunat: validarProveedorForm.estado_sunat,
          estado_rnp: validarProveedorForm.estado_rnp,
          score_riesgo: validarProveedorForm.score_riesgo,
          detalles: optionalText(validarProveedorForm.detalles)
        })
      });
      setValidarProveedorForm({
        id_socio: "",
        estado_sunat: "activo",
        estado_rnp: "vigente",
        score_riesgo: "bajo",
        detalles: ""
      });
      setValidarProveedorModalVisible(false);
    });
  }

  async function saveBoleta(event: FormEvent) {
    event.preventDefault();
    if (!boletaForm.id_contrato) {
      setApiError("Selecciona un contrato para generar la boleta");
      return;
    }
    await abrirDocumento(
      `/rrhh/contratos/${boletaForm.id_contrato}/documentos/boleta?fecha_cese=${encodeURIComponent(boletaForm.fecha_cese)}&motivo=${encodeURIComponent(boletaForm.motivo)}`
    );
    setShowBoletaModal(false);
  }

  async function saveAsistencia(event: FormEvent) {
    event.preventDefault();
    if (!asistenciaForm.id_contrato) {
      setApiError("Selecciona un contrato valido para registrar asistencia");
      return;
    }
    await submit("asistencia", async () => {
      await api("/rrhh/asistencia", {
        method: "POST",
        body: JSON.stringify({
          id_empleado: asNumber(asistenciaForm.id_empleado),
          id_contrato: optionalNumber(asistenciaForm.id_contrato),
          fecha: asistenciaForm.fecha,
          obra: asistenciaForm.obra,
          estado: asistenciaForm.estado,
          horas: Number(asistenciaForm.horas),
          extras: Number(asistenciaForm.extras),
          observacion: optionalText(asistenciaForm.observacion)
        })
      });
      setAsistenciaForm(emptyAsistencia);
      setShowAsistenciaModal(false);
    });
  }

  async function saveDestajo(event: FormEvent) {
    event.preventDefault();
    if (!destajoForm.id_contrato) {
      setApiError("Selecciona un contrato valido para registrar destajo");
      return;
    }
    await submit("destajo", async () => {
      await api("/rrhh/destajo", {
        method: "POST",
        body: JSON.stringify({
          id_empleado: asNumber(destajoForm.id_empleado),
          id_contrato: optionalNumber(destajoForm.id_contrato),
          fecha: destajoForm.fecha,
          obra: destajoForm.obra,
          partida: destajoForm.partida,
          metrado: Number(destajoForm.metrado),
          tarifa: Number(destajoForm.tarifa),
          observacion: optionalText(destajoForm.observacion)
        })
      });
      setDestajoForm(emptyDestajo);
      setShowDestajoModal(false);
    });
  }

  async function buscarEmpleado(event: FormEvent) {
    event.preventDefault();
    if (!busqueda.trim()) return;
    await submit("busqueda", async () => {
      const data = await api<Row[]>(`/rrhh/buscar?q=${encodeURIComponent(busqueda.trim())}`);
      setResultadosBusqueda(data);
    });
  }

  function reporteParams() {
    const params = new URLSearchParams();
    params.set("tipo", reporteForm.tipo);
    if (reporteForm.area) params.set("area", reporteForm.area);
    if (reporteForm.estado) params.set("estado", reporteForm.estado);
    if (reporteForm.desde) params.set("desde", reporteForm.desde);
    if (reporteForm.hasta) params.set("hasta", reporteForm.hasta);
    if (reporteForm.mes_pago) params.set("mes_pago", reporteForm.mes_pago);
    if (reporteForm.q.trim()) params.set("q", reporteForm.q.trim());
    if (reporteForm.dias) params.set("dias", reporteForm.dias);
    if (reporteForm.limit) params.set("limit", reporteForm.limit);
    return params;
  }

  async function generarReporte(event: FormEvent) {
    event.preventDefault();
    setSaving("reporte-personalizado");
    setNotice(null);
    setApiError(null);
    try {
      const data = await api<Row[]>(`/rrhh/reportes/personalizado?${reporteParams().toString()}`);
      setReportePersonalizado(data);
      setNotice(`Reporte generado: ${countLabel(data.length)}`);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "No se pudo generar el reporte");
    } finally {
      setSaving(null);
    }
  }

  async function descargarReportePersonalizado(formato: "excel" | "pdf") {
    const params = reporteParams();
    params.set("formato", formato);
    setSaving(`reporte-${formato}`);
    setNotice(null);
    setApiError(null);
    try {
      await downloadApiFile(
        `/rrhh/reportes/personalizado/export?${params.toString()}`,
        formato === "excel" ? "reporte-personalizado-maaq.xlsx" : "reporte-personalizado-maaq.pdf"
      );
      setNotice(`Reporte descargado en ${formato === "excel" ? "Excel" : "PDF"}`);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "No se pudo descargar el reporte");
    } finally {
      setSaving(null);
    }
  }

  function cargarEdicion(row: Row) {
    setEditEmpleadoForm({
      id_empleado: String(row.IDempleado ?? ""),
      numero_documento: String(row.NumeroDocumento ?? ""),
      nombres: String(row.Nombres ?? ""),
      apellido_paterno: String(row.ApellidoPaterno ?? ""),
      apellido_materno: String(row.ApellidoMaterno ?? ""),
      email: String(row.Email ?? ""),
      celular: String(row.Celular ?? ""),
      area: areaLabel(row)
    });
  }

  async function saveEditEmpleado(event: FormEvent) {
    event.preventDefault();
    if (!editEmpleadoForm.id_empleado) {
      setApiError("Selecciona un empleado desde la busqueda");
      return;
    }
    await submit("editar-empleado", async () => {
      await api(`/empleados/${editEmpleadoForm.id_empleado}`, {
        method: "PATCH",
        body: JSON.stringify({
          nombres: editEmpleadoForm.nombres,
          apellido_paterno: editEmpleadoForm.apellido_paterno,
          apellido_materno: editEmpleadoForm.apellido_materno,
          email: editEmpleadoForm.email,
          celular: editEmpleadoForm.celular,
          usuario: "admin-demo"
        })
      });
      await api(`/rrhh/empleados/${editEmpleadoForm.id_empleado}/area`, {
        method: "PATCH",
        body: JSON.stringify({ area: editEmpleadoForm.area })
      });
      setEditEmpleadoForm(emptyEditEmpleado);
    });
  }

  const documentoPdfPath = pdfPathDocumento(documentoActual);

  if (!authenticated) {
    return (
      <main className="login-page" id="inicio">
        <section className={loginVisible ? "login-panel" : "login-panel login-panel--home"}>
          <div className="login-showcase">
            <div className="login-topline">
              <div className="brand brand--login">
                <span className="brand__mark">MQ</span>
                <div>
                  <strong>TPS MAAQ</strong>
                  <small>Constructora MAAQ S.A.C.</small>
                </div>
              </div>
              <nav className="public-nav-links" aria-label="Navegacion publica">
                <a href="#inicio">Inicio</a>
                <a href="#empresa">Empresa</a>
                <a href="#mision">Mision</a>
                <a href="#vision">Vision</a>
              </nav>
              {!loginVisible && (
                <button className="primary login-top-button" onClick={() => setLoginVisible(true)}>
                  <LogIn size={18} />
                  Iniciar sesion
                </button>
              )}
            </div>

            <div className="login-hero-copy">
              <p className="eyebrow">Portal RRHH para obra</p>
              <h1>Contrata, controla contratos y calcula planillas desde un TPS conectado a SQL Server.</h1>
              <p>
                Plataforma demo orientada a Constructora MAAQ S.A.C. para manejar personal, alertas de contrato,
                asistencia diaria y destajo por obra.
              </p>
            </div>

            <div className="login-feature-grid" id="empresa">
              <article>
                <UserRoundPlus size={20} />
                <span>Modulo 1</span>
                <strong>Contratacion e incorporacion de personal</strong>
              </article>
              <article>
                <CalendarClock size={20} />
                <span>Modulo 2</span>
                <strong>Control de contratos con alertas de vigencia</strong>
              </article>
              <article>
                <WalletCards size={20} />
                <span>Modulo 3</span>
                <strong>Asistencia, destajo y costo de mano de obra</strong>
              </article>
            </div>

            <div className="login-purpose-strip">
              {companyPurpose.map((item) => (
                <article key={item.title} id={item.title === "Mision" ? "mision" : "vision"}>
                  <span>{item.title}</span>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>

          {loginVisible && (
            <aside className="login-access">
              <div className="login-access__top">
                <span className="login-badge">
                  <ShieldCheck size={16} />
                  Demo segura
                </span>
                <button className="login-link-button" onClick={() => setLoginVisible(false)} type="button">
                  Volver al inicio
                </button>
              </div>
              <form className="login-card" onSubmit={saveLogin}>
                <div>
                  <p className="eyebrow">Credenciales precargadas</p>
                  <h2>Ingreso al sistema</h2>
                  <p className="login-muted">Accede al panel RRHH conectado a la base `maaq_db`.</p>
                </div>
                {apiError && <div className="alert">{apiError}</div>}
                <Field label="Gmail">
                  <input value={loginForm.email} onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })} type="email" autoComplete="username" required />
                </Field>
                <Field label="Contrasena">
                  <input value={loginForm.password} onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })} type="password" autoComplete="current-password" required />
                </Field>
                <button className="primary login-submit" disabled={saving === "login"}>
                  <LogIn size={18} />
                  Ingresar demo
                </button>
              </form>
              <div className="login-checklist">
                {bpmFocus.map((item) => (
                  <span key={item}>
                    <CheckCircle2 size={15} />
                    {item}
                  </span>
                ))}
              </div>
            </aside>
          )}
        </section>
        <footer className="public-footer">
          <div>
            <strong>TPS MAAQ</strong>
            <span>Gestion RRHH para Constructora MAAQ S.A.C.</span>
          </div>
          <span className="public-footer__meta">Tingo Maria, Peru</span>
        </footer>
      </main>
    );
  }

  if (authenticated && !tps) {
    return (
      <main style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center', 
        background: 'var(--bg)',
        color: 'var(--ink)',
        padding: '2rem'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <div className="brand" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
            <img src="/logo.jpg" alt="MAAQ Logo" style={{ height: '48px', width: 'auto', borderRadius: '8px' }} />
            <div className="brand__text" style={{ textAlign: 'left' }}>
              <strong>Constructora MAAQ S.A.C.</strong>
              <small>Plataforma de Gestión Integrada</small>
            </div>
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '1rem' }}>Seleccione su entorno de trabajo</h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
            Elija el sistema al que desea ingresar de acuerdo a su rol y funciones dentro de la empresa.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', width: '100%', maxWidth: '900px' }}>
          
          <button 
            className="surface" 
            onClick={() => navigate("/recursos_humanos")}
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              padding: '3rem 2rem', 
              textAlign: 'center',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
              background: 'linear-gradient(180deg, var(--surface) 0%, rgba(24, 27, 23, 0.02) 100%)'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)'; e.currentTarget.style.borderColor = 'var(--accent)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
          >
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(190, 18, 60, 0.1)', color: '#be123c', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <Users size={32} />
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--ink)' }}>Recursos Humanos</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem', lineHeight: 1.5, margin: 0 }}>
              Administración de personal, control de contratos, asistencia, destajo y planillas.
            </p>
          </button>

          <button 
            className="surface" 
            onClick={() => navigate("/logistica_empresarial")}
            style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              padding: '3rem 2rem', 
              textAlign: 'center',
              border: '1px solid var(--border)',
              borderRadius: '16px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
              background: 'linear-gradient(180deg, var(--surface) 0%, rgba(24, 27, 23, 0.02) 100%)'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)'; e.currentTarget.style.borderColor = '#0ea5e9'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
          >
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(14, 165, 233, 0.1)', color: '#0ea5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <Building2 size={32} />
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--ink)' }}>Logística y Obras</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem', lineHeight: 1.5, margin: 0 }}>
              Gestión de proyectos, ejecución física de obras, requerimientos y control de materiales.
            </p>
          </button>

        </div>

        <button 
          className="ghost" 
          onClick={logout} 
          style={{ marginTop: '4rem', color: 'var(--muted)', display: 'flex', gap: '8px', alignItems: 'center' }}
        >
          <LogOut size={16} />
          Cerrar sesión segura
        </button>
      </main>
    );
  }

  return (
    <div className={sidebarOpen ? "app" : "app app--sidebar-collapsed"}>
      <aside className={sidebarOpen ? "sidebar" : "sidebar sidebar--collapsed"}>
        <div className="brand" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src="/logo.jpg" alt="MAAQ Logo" style={{ height: '36px', width: 'auto', borderRadius: '6px' }} />
            <div className="brand__text">
              <strong>MAAQ</strong>
              <small>{tps === "tps1" ? "Gestión RRHH" : tps === "tps2" ? "Logística y Obras" : "Gestión"}</small>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#fff', display: 'flex', padding: '4px' }}>
            <Menu size={20} />
          </button>
        </div>

        <nav className="nav">
          {visibleModules.map((item) => (
            <button
              key={item.id}
              className={active === item.id ? "nav__item nav__item--active" : "nav__item"}
              onClick={() => setActive(item.id)}
              title={item.label}
            >
              {item.iconName === 'LayoutDashboard' && <LayoutDashboard size={18} />}
              {item.iconName === 'UserRoundPlus' && <UserRoundPlus size={18} />}
              {item.iconName === 'CalendarClock' && <CalendarClock size={18} />}
              {item.iconName === 'ClipboardCheck' && <ClipboardCheck size={18} />}
              {item.iconName === 'Building2' && <Building2 size={18} />}
              {item.iconName === 'BriefcaseBusiness' && <BriefcaseBusiness size={18} />}
              {item.iconName === 'FileText' && <FileText size={18} />}
              {item.iconName === 'HardHat' && <HardHat size={18} />}
              {item.iconName === 'BookOpen' && <BookOpen size={18} />}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="nav-actions">
          <button className="nav-action-button" onClick={() => setSstModalVisible(true)} title="Gestión SST">
            <HardHat size={18} />
          </button>
          <button className="nav-action-button" onClick={() => setValidarProveedorModalVisible(true)} title="Validar Proveedor">
            <ShieldCheck size={18} />
          </button>
          <button className="nav-action-button" onClick={refreshAll} disabled={loading} title="Actualizar datos">
            <RefreshCw size={18} />
          </button>
          <button className="nav-action-button" onClick={logout} title="Cerrar sesion">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>{activeModule?.label}</h1>
          </div>
        </header>

        <div className={active === "documentacion" ? "workspace workspace--with-sidebar" : "workspace"}>
          {active === "documentacion" && (
            <aside className="module-sidebar">
              <p className="eyebrow">Menú de Módulos</p>
              <h2>Documentación</h2>
              <div className="module-menu">
                {modules
                  .filter((m) => m.id !== "documentacion" && m.id !== "dashboard")
                  .map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={docActiveModule === item.id ? "module-menu__item module-menu__item--active" : "module-menu__item"}
                      onClick={() => setDocActiveModule(item.id)}
                    >
                      <strong>{item.label}</strong>
                      <small>Ver flujo y pasos</small>
                    </button>
                  ))}
              </div>
            </aside>
          )}

          <div className="workspace-body">
            {apiError && <div className="alert">{apiError}</div>}
            {notice && <div className="notice">{notice}</div>}

            {active === "dashboard" && <DashboardModule rrhhDashboard={rrhhDashboard} proyectosList={proyectosList} obrasFisicasList={obrasFisicasList} />}

            {active === "contratacion" && (
              <ContratacionModule
                showContratacionModal={showContratacionModal}
                setShowContratacionModal={setShowContratacionModal}
                contratacionForm={contratacionForm}
                updateContratacion={updateContratacion}
                saveContratacion={saveContratacion}
                catalogs={catalogs}
                AREA_OPTIONS={AREA_OPTIONS}
                obraSeleccionadaKey={obraSeleccionadaKey}
                selectObraContratacion={selectObraContratacion}
                obras={obras}
                obraOptionKey={obraOptionKey}
                salarioMensualArea={salarioMensualArea}
                saving={saving}
                rrhhAltas={rrhhAltas}
                abrirDocumento={abrirDocumento}
              />
            )}

            {active === "contratos" && (
              <ContratosModule
                contratosVista={contratosVista}
                setContratosVista={setContratosVista}
                busqueda={busqueda}
                setBusqueda={setBusqueda}
                buscarEmpleado={buscarEmpleado}
                saving={saving}
                editEmpleadoForm={editEmpleadoForm}
                setEditEmpleadoForm={setEditEmpleadoForm}
                AREA_OPTIONS={AREA_OPTIONS}
                saveEditEmpleado={saveEditEmpleado}
                resultadosBusqueda={resultadosBusqueda}
                cargarEdicion={cargarEdicion}
                rrhhDashboard={rrhhDashboard}
                showRenovacionModal={showRenovacionModal}
                setShowRenovacionModal={setShowRenovacionModal}
                renovacionForm={renovacionForm}
                setRenovacionForm={setRenovacionForm}
                contratoOptions={contratoOptions}
                saveRenovacion={saveRenovacion}
                showBoletaModal={showBoletaModal}
                setShowBoletaModal={setShowBoletaModal}
                boletaForm={boletaForm}
                setBoletaForm={setBoletaForm}
                rrhhContratos={rrhhContratos}
                saveBoleta={saveBoleta}
                abrirDocumento={abrirDocumento}
                liquidarContrato={liquidarContrato}
                rrhhReportes={rrhhReportes}
              />
            )}

            {active === "asistencia" && (
              <AsistenciaModule
                showAsistenciaModal={showAsistenciaModal}
                setShowAsistenciaModal={setShowAsistenciaModal}
                asistenciaForm={asistenciaForm}
                contratoOptions={contratoOptions}
                selectContrato={selectContrato}
                asistenciaContrato={asistenciaContrato}
                updateAsistencia={updateAsistencia}
                asistenciaEstados={asistenciaEstados}
                saveAsistencia={saveAsistencia}
                saving={saving}
                showDestajoModal={showDestajoModal}
                setShowDestajoModal={setShowDestajoModal}
                destajoForm={destajoForm}
                destajoContrato={destajoContrato}
                updateDestajo={updateDestajo}
                saveDestajo={saveDestajo}
                downloadExcel={downloadExcel}
                rrhhPlanilla={rrhhPlanilla}
              />
            )}

            {active === "proyectos" && (
              <ProyectosModule
                proyectoSeleccionado={proyectoSeleccionado}
                setProyectoSeleccionado={setProyectoSeleccionado}
                showProyectoModal={showProyectoModal}
                setShowProyectoModal={setShowProyectoModal}
                proyectoForm={proyectoForm}
                setProyectoForm={setProyectoForm}
                saveProyecto={saveProyecto}
                saving={saving}
                catalogs={catalogs}
                proyectosList={proyectosList}
                cargarProyecto={cargarProyecto}
                proyectoValorizacion={proyectoValorizacion}
                showAvanceModal={showAvanceModal}
                setShowAvanceModal={setShowAvanceModal}
                proyectoAvanceForm={proyectoAvanceForm}
                setProyectoAvanceForm={setProyectoAvanceForm}
                saveProyectoAvance={saveProyectoAvance}
                proyectoAvances={proyectoAvances}
                showCambioModal={showCambioModal}
                setShowCambioModal={setShowCambioModal}
                proyectoCambioForm={proyectoCambioForm}
                setProyectoCambioForm={setProyectoCambioForm}
                saveProyectoCambio={saveProyectoCambio}
                proyectoCambios={proyectoCambios}
                aprobarProyectoCambio={aprobarProyectoCambio}
              />
            )}

            {active === "logistica" && (
              <LogisticaModule
                showLogisticaReqModal={showLogisticaReqModal}
                setShowLogisticaReqModal={setShowLogisticaReqModal}
                logisticaReqForm={logisticaReqForm}
                setLogisticaReqForm={setLogisticaReqForm}
                saveLogisticaReq={saveLogisticaReq}
                proyectosList={proyectosList}
                saving={saving}
                showLogisticaRecepcionModal={showLogisticaRecepcionModal}
                setShowLogisticaRecepcionModal={setShowLogisticaRecepcionModal}
                logisticaRecepcionForm={logisticaRecepcionForm}
                setLogisticaRecepcionForm={setLogisticaRecepcionForm}
                saveLogisticaRecepcion={saveLogisticaRecepcion}
                logisticaReqs={logisticaReqs}
                logisticaKardex={logisticaKardex}
                aprobarLogisticaReqStock={aprobarLogisticaReqStock}
              />
            )}

            {active === "reportes" && (
              <ReportesModule
                generarReporte={generarReporte}
                reporteCategoria={reporteCategoria}
                setReporteCategoria={setReporteCategoria}
                reporteTipos={reporteTipos}
                updateReporte={updateReporte}
                reporteForm={reporteForm}
                AREA_OPTIONS={AREA_OPTIONS}
                usaMesPago={usaMesPago}
                saving={saving}
                descargarReportePersonalizado={descargarReportePersonalizado}
                reportePersonalizado={reportePersonalizado}
                analisisVisible={analisisVisible}
                setAnalisisVisible={setAnalisisVisible}
                analisisEstadistico={analisisEstadistico}
                countLabel={countLabel}
                obrasFisicasList={obrasFisicasList}
                proyectosList={proyectosList}
                reporteTitulo={reporteTitulo}
                reporteKpis={reporteKpis}
                reporteResumen={reporteResumen}
                reportePersonalizadoColumns={reportePersonalizadoColumns}
                rrhhReportes={rrhhReportes}
              />
            )}

            {active === "obras" && (
              <ObrasModule
                obrasFisicasList={obrasFisicasList}
                proyectosList={proyectosList}
                obraFisicaForm={obraFisicaForm}
                setObraFisicaForm={setObraFisicaForm}
                showObraFisicaModal={showObraFisicaModal}
                setShowObraFisicaModal={setShowObraFisicaModal}
                saveObraFisica={saveObraFisica}
                saving={saving}
              />
            )}
            
            {active === "documentacion" && (
              <DocumentacionModule
                docTab={docTab}
                setDocTab={setDocTab}
                modules={modules}
                docActiveModule={docActiveModule}
                moduleMenus={moduleMenus}
                formatModuleName={formatModuleName}
                rrhhAuditoria={rrhhAuditoria}
              />
            )}
          </div>
        </div>
      </main>
      {documentoActual && (
        <div className="document-modal" role="dialog" aria-modal="true" aria-label="Documento generado">
          <section className="document-modal__panel">
            <header className="document-modal__head">
              <div>
                <p className="eyebrow">Documento generado</p>
                <h2>{documentoActual.filename}</h2>
              </div>
              <div className="inline-actions">
                <button className="ghost" type="button" onClick={imprimirDocumento}>
                  <FileText size={16} />
                  Imprimir / PDF
                </button>
                {documentoPdfPath && (
                  <button
                    className="ghost"
                    type="button"
                    onClick={() => descargarPdf(documentoPdfPath, documentoActual.filename.replace(/\.html$/i, ".pdf"))}
                    disabled={saving === "pdf"}
                  >
                    <Download size={16} />
                    Descargar PDF
                  </button>
                )}
                <button className="ghost" type="button" onClick={descargarDocumentoHtml}>
                  <Download size={16} />
                  HTML
                </button>
                <button className="primary" type="button" onClick={() => setDocumentoActual(null)}>
                  Cerrar
                </button>
              </div>
            </header>
            <iframe id="documento-preview" title={documentoActual.filename} srcDoc={documentoActual.html} />
          </section>
        </div>
      )}

      {sstModalVisible && (
        <div className="document-modal" role="dialog" aria-modal="true" aria-label="Gestión de Seguridad y Salud (SST)">
          <section className="document-modal__panel" style={{ width: 'min(700px, 96vw)', height: 'auto', maxHeight: '90vh' }}>
            <header className="document-modal__head">
              <div>
                <p className="eyebrow">Acción Global SST</p>
                <h2>Seguridad y Salud en el Trabajo (SST)</h2>
              </div>
              <button className="primary" type="button" onClick={() => setSstModalVisible(false)}>
                Cerrar
              </button>
            </header>
            <div style={{ padding: '20px', overflowY: 'auto' }}>
              <form className="form-grid" onSubmit={saveSst}>
                <Field label="Trabajador / Empleado" wide>
                  <select value={sstForm.id_empleado} onChange={(e) => setSstForm({ ...sstForm, id_empleado: e.target.value })} required>
                    <option value="">Seleccionar Trabajador</option>
                    {empleados.map((emp) => (
                      <option key={String(emp.IDempleado)} value={String(emp.IDempleado)}>
                        {emp.Nombres} {emp.ApellidoPaterno} {emp.ApellidoMaterno} ({emp.NumeroDocumento})
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Tipo de Registro">
                  <select value={sstForm.tipo} onChange={(e) => setSstForm({ ...sstForm, tipo: e.target.value })} required>
                    <option value="EPP">Entrega de EPP (Equipos de Protección)</option>
                    <option value="capacitacion">Capacitación de Seguridad</option>
                  </select>
                </Field>
                <Field label="Estado">
                  <select value={sstForm.estado} onChange={(e) => setSstForm({ ...sstForm, estado: e.target.value })} required>
                    <option value="entregado">Entregado / Completado</option>
                    <option value="pendiente">Pendiente</option>
                    <option value="programado">Programado</option>
                  </select>
                </Field>
                <Field label="Fecha">
                  <input value={sstForm.fecha} onChange={(e) => setSstForm({ ...sstForm, fecha: e.target.value })} type="date" required />
                </Field>
                <Field label="Detalle / Descripción" wide>
                  <textarea value={sstForm.descripcion} onChange={(e) => setSstForm({ ...sstForm, descripcion: e.target.value })} required maxLength={250} placeholder="Ej: Casco, botas de seguridad talla 41 o capacitación sobre trabajo en altura." />
                </Field>
                <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
                  <button className="primary" disabled={saving === "sst"}>
                    <Save size={17} />
                    Guardar Registro SST
                  </button>
                </div>
              </form>

              <section className="surface" style={{ marginTop: '20px', boxShadow: 'none', border: '1px solid var(--line)' }}>
                <h3>Historial Reciente de Registros SST</h3>
                <DataTable
                  columns={[
                    { key: "Empleado", label: "Trabajador" },
                    { key: "NumeroDocumento", label: "Documento" },
                    { key: "Tipo", label: "Tipo" },
                    { key: "Descripcion", label: "Detalles" },
                    { key: "Fecha", label: "Fecha" },
                    { key: "Estado", label: "Estado" }
                  ]}
                  rows={sstList}
                  empty="No hay registros SST guardados"
                />
              </section>
            </div>
          </section>
        </div>
      )}

      {validarProveedorModalVisible && (
        <div className="document-modal" role="dialog" aria-modal="true" aria-label="Validación de Proveedores (Socio)">
          <section className="document-modal__panel" style={{ width: 'min(800px, 96vw)', height: 'auto', maxHeight: '90vh' }}>
            <header className="document-modal__head">
              <div>
                <p className="eyebrow">Acción Global Proveedores</p>
                <h2>Simulación de Validación Tributaria y Riesgo</h2>
              </div>
              <button className="primary" type="button" onClick={() => setValidarProveedorModalVisible(false)}>
                Cerrar
              </button>
            </header>
            <div style={{ padding: '20px', overflowY: 'auto' }}>
              <form className="form-grid" onSubmit={saveValidarProveedor}>
                <Field label="Proveedor (Socio)" wide>
                  <select value={validarProveedorForm.id_socio} onChange={(e) => setValidarProveedorForm({ ...validarProveedorForm, id_socio: e.target.value })} required>
                    <option value="">Seleccionar Proveedor</option>
                    {proveedoresList.map((prov) => (
                      <option key={String(prov.IDsocio)} value={String(prov.IDsocio)}>
                        {prov.Nombres} {prov.ApellidoPaterno} {prov.ApellidoMaterno} (RUC: {prov.NumeroDocumento})
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Estado SUNAT">
                  <select value={validarProveedorForm.estado_sunat} onChange={(e) => setValidarProveedorForm({ ...validarProveedorForm, estado_sunat: e.target.value })} required>
                    <option value="activo">Activo (Habilitado)</option>
                    <option value="no_activo">No Activo / Suspendido</option>
                  </select>
                </Field>
                <Field label="Estado RNP (Registro Nacional de Proveedores)">
                  <select value={validarProveedorForm.estado_rnp} onChange={(e) => setValidarProveedorForm({ ...validarProveedorForm, estado_rnp: e.target.value })} required>
                    <option value="vigente">Vigente</option>
                    <option value="no_vigente">No Vigente / Inhabilitado</option>
                  </select>
                </Field>
                <Field label="Score de Riesgo">
                  <select value={validarProveedorForm.score_riesgo} onChange={(e) => setValidarProveedorForm({ ...validarProveedorForm, score_riesgo: e.target.value })} required>
                    <option value="bajo">Riesgo Bajo (Recomendado)</option>
                    <option value="medio">Riesgo Medio</option>
                    <option value="alto">Riesgo Alto (Crítico)</option>
                  </select>
                </Field>
                <Field label="Detalles de Validación" wide>
                  <textarea value={validarProveedorForm.detalles} onChange={(e) => setValidarProveedorForm({ ...validarProveedorForm, detalles: e.target.value })} maxLength={250} placeholder="Detalles de la consulta de riesgo, Sunat o RNP..." />
                </Field>
                <div className="form-actions" style={{ gridColumn: '1 / -1' }}>
                  <button className="primary" disabled={saving === "proveedor-validar"}>
                    <Save size={17} />
                    Registrar Validación
                  </button>
                </div>
              </form>

              <section className="surface" style={{ marginTop: '20px', boxShadow: 'none', border: '1px solid var(--line)' }}>
                <h3>Historial de Validaciones de Proveedores</h3>
                <DataTable
                  columns={[
                    { key: "SupplierName", label: "Proveedor" },
                    { key: "NumeroDocumento", label: "RUC / Doc" },
                    { key: "EstadoSunat", label: "SUNAT" },
                    { key: "EstadoRnp", label: "RNP" },
                    { key: "ScoreRiesgo", label: "Score Riesgo" },
                    { key: "FechaValidacion", label: "Fecha" },
                    { key: "ValidacionDetalles", label: "Detalles" }
                  ]}
                  rows={proveedoresScoreList}
                  empty="No hay validaciones registradas"
                />
              </section>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
