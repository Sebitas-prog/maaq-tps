export type Row = Record<string, any>;
export type ModuleId = "dashboard" | "contratacion" | "contratos" | "asistencia" | "reportes" | "proyectos" | "logistica" | "documentacion" | "obras";

export type RrhhDashboardData = {
  kpis: Row;
  semaforo: Row[];
  ultimos_contratos: Row[];
};

export type RrhhReportes = {
  personal_activo: Row[];
  planilla_total: Row[];
  contratos_por_vencer: Row[];
};

export type DocumentoGenerado = {
  tipo: string;
  filename: string;
  html: string;
  data: Row;
};

export type ObraOption = {
  id?: number | null;
  IDproyecto?: number | null;
  NombreObra: string;
  label: string;
  Origen?: string;
  TotalContratos?: number;
};

export type ChartDatum = {
  label: string;
  value: number;
  color?: string;
};

export type LoginResponse = {
  token: string;
  usuario: {
    id: number;
    nombre: string;
    email: string;
    rol: string;
  };
};
