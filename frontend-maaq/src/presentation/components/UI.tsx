import { ReactNode, useState, useRef, useEffect } from "react";
import { CatalogItem } from "../../infrastructure/http/api";
import { Row } from "../../core/domain/models";
import { Search } from "lucide-react";
import { formatValue } from "../../core/utils/formatters";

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

export function Modal({ isOpen, onClose, title, subtitle, children, maxWidth = "700px" }: { isOpen: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode; maxWidth?: string }) {
  if (!isOpen) return null;

  return (
    <div className="document-modal" role="dialog" aria-modal="true" style={{ zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <section className="document-modal__panel" style={{ width: `min(${maxWidth}, 96vw)`, height: 'auto', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <header className="document-modal__head" style={{ padding: '20px 24px', flexShrink: 0, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
          <div>
            {subtitle && <p className="eyebrow">{subtitle}</p>}
            <h2 style={{ fontSize: '1.25rem', margin: 0, fontWeight: 600 }}>{title}</h2>
          </div>
          <button className="primary" type="button" onClick={onClose} aria-label="Cerrar modal">
            Cerrar
          </button>
        </header>
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {children}
        </div>
      </section>
    </div>
  );
}

export function CatalogField({
  label,
  value,
  onChange,
  items,
  required = true
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  items?: CatalogItem[];
  required?: boolean;
}) {
  if (!items?.length) {
    return (
      <Field label={label}>
        <input value={value} onChange={(event) => onChange(event.target.value)} type="number" min="1" required={required} />
      </Field>
    );
  }

  return (
    <Field label={label}>
      <select value={value} onChange={(event) => onChange(event.target.value)} required={required}>
        {!required && <option value="">Sin asignar</option>}
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

function contractOptionLabel(row: Row) {
  return `${formatValue(row.CodigoContrato)} - ${formatValue(row.Empleado)} - ${formatValue(row.Obra)}`;
}

export function ContractSearchField({
  id,
  label,
  value,
  contratos,
  onChange
}: {
  id: string;
  label: string;
  value: string;
  contratos: Row[];
  onChange: (idContrato: string) => void;
}) {
  const selected = contratos.find((item) => String(item.IDcontrato) === value);
  const selectedLabel = selected ? contractOptionLabel(selected) : "";
  const [query, setQuery] = useState(selectedLabel);
  const lastSelectedLabel = useRef(selectedLabel);
  const listId = `${id}-options`;

  useEffect(() => {
    if (selectedLabel) {
      setQuery(selectedLabel);
      lastSelectedLabel.current = selectedLabel;
    } else if (!value && query === lastSelectedLabel.current) {
      setQuery("");
      lastSelectedLabel.current = "";
    }
  }, [query, selectedLabel, value]);

  function handleQueryChange(nextQuery: string) {
    setQuery(nextQuery);
    const exact = contratos.find((item) => contractOptionLabel(item) === nextQuery);
    onChange(exact ? String(exact.IDcontrato) : "");
  }

  return (
    <Field label={label} wide className="contract-field">
      <div className="contract-search">
        <Search size={17} />
        <input
          value={query}
          list={listId}
          onChange={(event) => handleQueryChange(event.target.value)}
          placeholder="Escribe codigo, nombre u obra"
          autoComplete="off"
          required
        />
      </div>
      <datalist id={listId}>
        {contratos.map((item) => (
          <option key={String(item.IDcontrato)} value={contractOptionLabel(item)} />
        ))}
      </datalist>
    </Field>
  );
}
