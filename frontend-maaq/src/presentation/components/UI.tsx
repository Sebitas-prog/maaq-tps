import { ReactNode } from "react";

export function Field({ label, children, wide = false, className = "" }: { label: string; children: ReactNode; wide?: boolean; className?: string }) {
  const classes = [wide ? "field field--wide" : "field", className].filter(Boolean).join(" ");
  return (
    <label className={classes}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export function SemaforoBadge({ value }: { value: unknown }) {
  const color = String(value || "verde");
  return <span className={`semaforo semaforo--${color}`}>{color}</span>;
}
