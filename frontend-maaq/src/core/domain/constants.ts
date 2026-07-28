import { ModuleId } from "./models";

export const modules: Array<{ id: ModuleId; label: string; iconName: string }> = [
  { id: "dashboard", label: "Inicio", iconName: "LayoutDashboard" },
  { id: "contratacion", label: "Contratacion", iconName: "UserRoundPlus" },
  { id: "contratos", label: "Contratos", iconName: "CalendarClock" },
  { id: "asistencia", label: "Asistencia", iconName: "ClipboardCheck" },
  { id: "proyectos", label: "Proyectos", iconName: "Building2" },
  { id: "logistica", label: "Logistica", iconName: "BriefcaseBusiness" },
  { id: "reportes", label: "Reportes", iconName: "FileText" },
  { id: "obras", label: "Obras", iconName: "HardHat" },
  { id: "documentacion", label: "Documentacion", iconName: "BookOpen" }
];

export const moduleMenus: Record<ModuleId, Array<{ label: string; detail: string }>> = {
  dashboard: [
    { label: "Dashboard principal", detail: "Plantilla activa, alertas y planilla" },
    { label: "Mapa de flujo", detail: "Tres modulos RRHH conectados" },
    { label: "Acciones globales", detail: "Busqueda, historial y exportacion" }
  ],
  contratacion: [
    { label: "Nuevo empleado", detail: "Admin llena el formulario" },
    { label: "Validacion", detail: "DNI unico y campos completos" },
    { label: "Reporte de altas", detail: "Empleado guardado con contrato" }
  ],
  contratos: [
    { label: "Lista semaforo", detail: "Verde, amarillo y rojo" },
    { label: "Acciones", detail: "Renovar, liquidar o revisar detalle" },
    { label: "Vigencia y bajas", detail: "Alertas por vencimiento" }
  ],
  asistencia: [
    { label: "Registrar asistencia", detail: "Fecha, obra y trabajador" },
    { label: "Ingresar destajo", detail: "Partida, metrado y tarifa" },
    { label: "Planilla", detail: "Jornal, destajo y extras" }
  ],
  proyectos: [
    { label: "Nuevo proyecto", detail: "Registrar codigo, sector y jefe" },
    { label: "Control de avance", detail: "Ingresar metrados y avances" },
    { label: "Valorizacion", detail: "Reportes de avance y adicionales" }
  ],
  logistica: [
    { label: "Requerimientos", detail: "Materiales y partidas de obra" },
    { label: "Aprobacion ERP", detail: "Validacion y control de stock" },
    { label: "Recepcion obra", detail: "Ingreso de guias y OC" }
  ],
  reportes: [
    { label: "Personal activo", detail: "Por obra y contrato vigente" },
    { label: "Planilla total", detail: "Exportacion Excel y PDF" },
    { label: "Historial", detail: "Cambios auditados" }
  ],
  obras: [
    { label: "Ejecucion Fisica", detail: "Control de ubicacion, fechas, avance y responsables" }
  ],
  documentacion: [
    { label: "Guía de Procesos", detail: "Pasos detallados de todos los módulos" }
  ]
};

export const AREA_OPTIONS = [
  "Gerencia",
  "Administracion",
  "Recursos Humanos",
  "Operaciones",
  "Logistica",
  "Ingenieria y Planeamiento",
  "Ejecucion de Obras",
  "Seguridad y Salud"
];

export const AREA_COLORS: Record<string, string> = {
  "Gerencia": "linear-gradient(135deg, #374151, #111827)", // Dark Gray
  "Administracion": "linear-gradient(135deg, #0f766e, #14b8a6)", // Teal
  "Recursos Humanos": "linear-gradient(135deg, #be123c, #f97316)", // Red/Orange
  "Operaciones": "linear-gradient(135deg, #0369a1, #0ea5e9)", // Blue
  "Logistica": "linear-gradient(135deg, #a16207, #eab308)", // Yellow
  "Ingenieria y Planeamiento": "linear-gradient(135deg, #4f46e5, #7c3aed)", // Indigo
  "Ejecucion de Obras": "linear-gradient(135deg, #059669, #10b981)", // Green
  "Seguridad y Salud": "linear-gradient(135deg, #db2777, #f43f5e)", // Pink/Rose (Distinct)
  "Todos": "linear-gradient(135deg, #64748b, #94a3b8)" // Slate
};

export const AREA_SALARIOS_MENSUALES: Record<string, number> = {
  gerencia: 4500,
  administracion: 2300,
  "recursos humanos": 2500,
  operaciones: 2800,
  logistica: 2200,
  "ingenieria y planeamiento": 3500,
  "ejecucion de obras": 3000,
  "seguridad y salud": 2600
};

export const reporteTipos = [
  { value: "contratos", label: "Contratos generales", categoria: "rrhh" },
  { value: "contratos_activos", label: "Contratos activos", categoria: "rrhh" },
  { value: "contratos_vencidos", label: "Contratos vencidos", categoria: "rrhh" },
  { value: "contratos_por_vencer", label: "Contratos por vencer", categoria: "rrhh" },
  { value: "asistencias_mes", label: "Asistencias del mes", categoria: "rrhh" },
  { value: "altas_mes", label: "Altas del mes (Nuevos)", categoria: "rrhh" },
  { value: "bajas_mes", label: "Bajas del mes (Ceses)", categoria: "rrhh" },
  { value: "obras_activas", label: "Obras activas y suspendidas", categoria: "obras" },
  { value: "obras_por_jefe", label: "Obras agrupadas por jefe/residente", categoria: "obras" },
  { value: "proyectos_presupuesto", label: "Proyectos por presupuesto", categoria: "proyectos" },
  { value: "proyectos_sector", label: "Proyectos agrupados por sector", categoria: "proyectos" }
];

export const CHART_COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#f43f5e", "#8b5cf6", "#ec4899", "#14b8a6", "#64748b"];
