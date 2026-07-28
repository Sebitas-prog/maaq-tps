import { ReactNode, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { Row } from "../../core/domain/models";
import { AREA_COLORS } from "../../core/domain/constants";
import { formatValue, areaLabel } from "../../core/utils/formatters";

export function DataTable({
  columns,
  rows,
  empty
}: {
  columns: Array<{ key: string; label: string; render?: (row: Row) => ReactNode }>;
  rows: Row[];
  empty: string;
}) {
  if (!rows.length) return <div className="empty">{empty}</div>;

  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={`${columns[0]?.key}-${index}`}>
              {columns.map((column) => (
                <td key={column.key}>{column.render ? column.render(row) : formatValue(row[column.key])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AreaTabbedDataTable({
  title,
  subTitle,
  actions,
  columns,
  rows,
  empty,
  enableSemaforoFilter = false,
  hideAreaTabs = false
}: {
  title: string;
  subTitle?: string;
  actions?: ReactNode;
  columns: Array<{ key: string; label: string; render?: (row: Row) => ReactNode }>;
  rows: Row[];
  empty: string;
  enableSemaforoFilter?: boolean;
  hideAreaTabs?: boolean;
}) {
  const [areaFilter, setAreaFilter] = useState<string>("Todos");
  const [semaforoFilter, setSemaforoFilter] = useState<string>("Todos");
  const [search, setSearch] = useState<string>("");

  const uniqueAreas = ["Todos", ...Array.from(new Set(rows.map(a => areaLabel(a))))];
  const activeBg = AREA_COLORS[areaFilter] || "linear-gradient(135deg, #64748b, #94a3b8)";
  const auraColor = activeBg.match(/#[a-fA-F0-9]{6}/)?.[0] || 'transparent';
  const showAura = areaFilter !== "Todos" && auraColor !== 'transparent';

  return (
    <section className="surface" style={{ 
      gridColumn: '1 / -1', 
      padding: 0, 
      background: "transparent", 
      border: "none", 
      boxShadow: showAura ? `0 0 160px 30px ${auraColor}20, 0 0 60px 10px ${auraColor}15` : "none",
      transition: "box-shadow 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
      borderRadius: "16px"
    }}>
      <div className="surface" style={{ padding: "24px", marginBottom: "20px" }}>
        <div className="surface-head" style={{ marginBottom: "20px" }}>
          <h2>{title}</h2>
          {actions}
        </div>
        {!hideAreaTabs && (
          <div style={{ display: "flex", gap: "12px", overflowX: "auto", padding: "16px 4px", margin: "-16px -4px", minHeight: "90px" }}>
            {uniqueAreas.map((area) => {
              const count = area === "Todos" ? rows.length : rows.filter(a => areaLabel(a) === area).length;
              const isActive = areaFilter === area || (area === "Todos" && !uniqueAreas.includes(areaFilter));
              const bgGradient = AREA_COLORS[area] || "linear-gradient(135deg, #374151, #111827)";
              const glowColor = bgGradient.match(/#[a-fA-F0-9]{6}/)?.[0] || '#94a3b8';
              
              return (
                <button
                  key={area}
                  onClick={() => setAreaFilter(area)}
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "flex-start",
                    padding: "12px 16px", minWidth: "140px",
                    border: `1px solid ${isActive ? 'transparent' : 'var(--border)'}`,
                    borderRadius: "8px",
                    background: isActive ? bgGradient : 'var(--surface)',
                    color: isActive ? '#fff' : 'var(--ink)',
                    boxShadow: isActive ? `0 8px 24px ${glowColor}80, 0 4px 8px ${glowColor}4D` : 'none',
                    cursor: "pointer", transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    position: "relative", overflow: "hidden"
                  }}
                >
                  <span style={{ fontSize: "0.85rem", fontWeight: isActive ? 600 : 500, marginBottom: "4px", color: isActive ? 'rgba(255,255,255,0.8)' : 'var(--muted)' }}>{area}</span>
                  <strong style={{ fontSize: "1.25rem", color: isActive ? '#fff' : 'var(--ink)' }}>{count}</strong>
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "4px", background: bgGradient, opacity: isActive ? 0 : 1 }} />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="surface">
        <div style={{ padding: "16px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          {subTitle ? (
            <h3 style={{ margin: 0, fontSize: "1.1rem", color: "var(--ink)" }}>{subTitle}</h3>
          ) : (
            <div />
          )}
          <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
            {enableSemaforoFilter && (
               <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                {["Todos", "verde", "amarillo", "rojo"].map(s => {
                  const isActive = semaforoFilter === s;
                  const colorClass = s === "Todos" ? "gris" : s;
                  return (
                    <button 
                      key={s} 
                      onClick={() => setSemaforoFilter(s)}
                      className={`semaforo semaforo--${colorClass}`}
                      style={{
                        cursor: "pointer",
                        opacity: isActive ? 1 : 0.35,
                        border: "none",
                        fontFamily: "inherit",
                        transition: "opacity 0.2s",
                        boxShadow: isActive ? "0 4px 12px rgba(0,0,0,0.1)" : "none"
                      }}
                    >
                      {s.toUpperCase()}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="search-field" style={{ minWidth: "250px", margin: 0 }}>
              <Search size={16} />
              <input 
                type="text" 
                placeholder="Buscar..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div style={{ maxHeight: "520px", overflowY: "auto" }}>
          <DataTable
            columns={columns}
            rows={rows.filter(a => {
              const areaMatch = areaFilter === "Todos" ? true : areaLabel(a) === areaFilter;
              const searchMatch = !search ? true : Object.values(a).some(v => String(v || "").toLowerCase().includes(search.toLowerCase()));
              const semaforoMatch = semaforoFilter === "Todos" ? true : String(a.Semaforo || "").toLowerCase() === semaforoFilter;
              return areaMatch && searchMatch && semaforoMatch;
            })}
            empty={empty}
          />
        </div>
      </div>
    </section>
  );
}

export function GroupedDataTable({
  columns,
  rows,
  empty,
  collapsible = false,
  defaultOpen = true,
  scrollRows = false,
  searchable = false,
  searchPlaceholder = "Buscar"
}: {
  columns: Array<{ key: string; label: string; render?: (row: Row) => ReactNode }>;
  rows: Row[];
  empty: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  scrollRows?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
}) {
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState<string>("");

  if (!rows.length) return <div className="empty">{empty}</div>;

  const toggleGroup = (groupLabel: string) => {
    setCollapsedGroups(prev => ({
      ...prev,
      [groupLabel]: !(prev[groupLabel] ?? !defaultOpen)
    }));
  };

  const filteredRows = searchable && search 
    ? rows.filter(r => Object.values(r).some(v => String(v || "").toLowerCase().includes(search.toLowerCase())))
    : rows;

  return (
    <div className="table-shell" style={{ border: 'none', background: 'transparent', boxShadow: 'none' }}>
      {searchable && (
        <div style={{ padding: '0 0 16px 0', display: 'flex', justifyContent: 'flex-end' }}>
          <div className="search-field" style={{ minWidth: "300px", margin: 0 }}>
            <Search size={16} />
            <input 
              type="text" 
              placeholder={searchPlaceholder} 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      )}
      <div style={{ ...(scrollRows ? { maxHeight: "600px", overflowY: "auto" } : {}) }}>
        <table style={{ background: 'var(--surface)', borderRadius: '12px', overflow: 'hidden' }}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key}>{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row, index) => {
              const isGroupHeader = row.isGroupHeader;
              const groupLabel = row.groupLabel;
              
              if (isGroupHeader) {
                const isCollapsed = collapsedGroups[groupLabel] ?? !defaultOpen;
                return (
                  <tr key={`group-${index}`} className="group-header" onClick={() => collapsible && toggleGroup(groupLabel)} style={{ cursor: collapsible ? 'pointer' : 'default', background: 'rgba(0,0,0,0.02)' }}>
                    <td colSpan={columns.length} style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ 
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            background: 'var(--ink)', color: '#fff', borderRadius: '6px',
                            padding: '4px 10px', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.05em'
                          }}>
                            {row.groupCategory || 'GRUPO'}
                          </span>
                          <strong style={{ fontSize: '1.05rem', color: 'var(--ink)' }}>{groupLabel}</strong>
                          <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>({row.count} items)</span>
                        </div>
                        {collapsible && (
                          <ChevronDown size={20} style={{ 
                            color: 'var(--muted)', 
                            transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                            transition: 'transform 0.2s'
                          }} />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              }

              if (collapsible && (collapsedGroups[row._groupLabel] ?? !defaultOpen)) {
                return null;
              }

              return (
                <tr key={`${columns[0]?.key}-${index}`} style={{ transition: 'background 0.2s' }}>
                  {columns.map((column) => (
                    <td key={column.key}>{column.render ? column.render(row) : formatValue(row[column.key])}</td>
                  ))}
                </tr>
              );
            })}
            {filteredRows.length === 0 && (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: 'center', padding: '40px', color: 'var(--muted)' }}>
                  No se encontraron resultados
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
