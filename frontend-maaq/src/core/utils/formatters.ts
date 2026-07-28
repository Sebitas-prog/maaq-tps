import { ObraOption, Row } from "../domain/models";
import { AREA_OPTIONS, AREA_SALARIOS_MENSUALES } from "../domain/constants";

export const toInputDate = (value: Date) => {
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

export const today = () => toInputDate(new Date());

export const addDays = (days: number) => {
  const value = new Date();
  value.setDate(value.getDate() + days);
  return toInputDate(value);
};

export const formatModuleName = (name: string): string => {
  if (!name) return "";
  const lower = name.toLowerCase();
  if (lower === "rrhh" || lower === "sst" || lower === "rfi" || lower === "erp" || lower === "kpi") {
    return name.toUpperCase();
  }
  return name.charAt(0).toUpperCase() + lower.slice(1);
};

export function optionalText(value: string) {
  return value.trim() ? value.trim() : null;
}

export function formatValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "number") return value.toLocaleString("es-PE");
  return String(value);
}

export function numericValue(value: unknown) {
  const numberValue = Number(value ?? 0);
  return Number.isFinite(numberValue) ? numberValue : 0;
}

export function countLabel(count: number) {
  return `${count} registro${count === 1 ? "" : "s"}`;
}

export function areaLabel(row: Row) {
  const value = String(row.Area ?? row.area ?? row.Sector ?? row.NombreProyecto ?? "Sin area").trim();
  return value || "Sin area";
}

export function areaRank(area: string) {
  const index = AREA_OPTIONS.findIndex((item) => item.toLowerCase() === area.toLowerCase());
  return index === -1 ? AREA_OPTIONS.length : index;
}

export function salarioMensualArea(area: string) {
  return AREA_SALARIOS_MENSUALES[area.trim().toLowerCase()] ?? 1800;
}

export function salarioDiarioArea(area: string) {
  return (salarioMensualArea(area) / 30).toFixed(2);
}

export function obraOptionKey(item: ObraOption) {
  return item.IDproyecto ? `proyecto:${item.IDproyecto}` : `obra:${item.NombreObra}`;
}

export function formatMoney(value: number) {
  return value.toLocaleString("es-PE", { style: "currency", currency: "PEN" });
}

export function shortLabel(value: string, maxLength = 18) {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}...` : value;
}

export function groupRowsByArea(rows: Row[]) {
  const grouped = new Map<string, Row[]>();
  rows.forEach((row) => {
    const area = areaLabel(row);
    grouped.set(area, [...(grouped.get(area) ?? []), row]);
  });
  return Array.from(grouped.entries()).sort(([areaA], [areaB]) => {
    const rankDiff = areaRank(areaA) - areaRank(areaB);
    return rankDiff || areaA.localeCompare(areaB);
  });
}
