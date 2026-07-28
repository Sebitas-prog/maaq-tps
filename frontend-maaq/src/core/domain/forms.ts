import { today, addDays } from "../utils/formatters";

export const emptyContratacion = {
  id_tipo_documento: "1",
  numero_documento: "",
  apellido_paterno: "",
  apellido_materno: "",
  nombres: "",
  email: "",
  celular: "",
  id_tipo_empleado: "",
  area: "",
  id_proyecto: "",
  obra: "",
  cargo: "",
  fecha_inicio: today(),
  fecha_fin: addDays(30),
  salario_diario: "60.00"
};

export const emptyBoleta = {
  id_contrato: "",
  fecha_cese: today(),
  motivo: "renuncia"
};

export const emptyAsistencia = {
  id_empleado: "",
  id_contrato: "",
  fecha: today(),
  obra: "",
  estado: "presente",
  horas: "8.00",
  extras: "0.00",
  observacion: ""
};

export const emptyDestajo = {
  id_empleado: "",
  id_contrato: "",
  fecha: today(),
  obra: "",
  partida: "",
  metrado: "",
  tarifa: "",
  observacion: ""
};

export const emptyEditEmpleado = {
  id_empleado: "",
  numero_documento: "",
  nombres: "",
  apellido_paterno: "",
  apellido_materno: "",
  email: "",
  celular: "",
  area: ""
};

export const emptyReporte = {
  tipo: "contratos",
  area: "",
  estado: "",
  desde: "",
  hasta: "",
  mes_pago: today().slice(0, 7),
  q: "",
  dias: "30",
  limit: "1000"
};

export const emptyObraFisica = {
  id_proyecto: "",
  ubicacion: "",
  fecha_movilizacion: today(),
  fecha_entrega_estimada: addDays(180),
  jefe_proyecto: "",
  residente_obra: "",
  supervisor_obra: "",
  maestro_obra: "",
  avance_fisico: "0",
  valorizacion_actual: "0",
  estado_inventario: "Movilizacion",
  estado_operativo: "En Planificacion"
};
