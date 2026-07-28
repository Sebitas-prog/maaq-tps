import { ReactNode } from "react";
import { ChartDatum } from "../../core/domain/models";
import { CHART_COLORS } from "../../core/domain/constants";
import { formatValue, shortLabel } from "../../core/utils/formatters";

export function ChartCard({ title, detail, children }: { title: string; detail: string; children: ReactNode }) {
  return (
    <article className="chart-card">
      <header>
        <div>
          <span>Analisis</span>
          <h3>{title}</h3>
        </div>
        <p>{detail}</p>
      </header>
      {children}
    </article>
  );
}

export function BarChart({ data, valueLabel = "registros" }: { data: ChartDatum[]; valueLabel?: string }) {
  const max = Math.max(...data.map((item) => item.value), 1);
  if (!data.length) return <div className="empty">No hay datos para graficar</div>;
  return (
    <div className="stat-bars">
      {data.map((item, index) => (
        <div className="stat-bar-row" key={item.label}>
          <span title={item.label}>{shortLabel(item.label, 24)}</span>
          <div>
            <i style={{ width: `${Math.max((item.value / max) * 100, 2)}%`, background: item.color ?? CHART_COLORS[index % CHART_COLORS.length] }} />
          </div>
          <strong>
            {valueLabel === "S/" ? `S/ ${formatValue(item.value)}` : `${formatValue(item.value)} ${valueLabel}`}
          </strong>
        </div>
      ))}
    </div>
  );
}

export function PieChart({ data }: { data: ChartDatum[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  if (!total) return <div className="empty">No hay datos para graficar</div>;

  return (
    <div className="pie-layout">
      <svg className="pie-chart" viewBox="0 0 120 120" role="img" aria-label="Grafico circular">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#edf1ea" strokeWidth="22" />
        {data.map((item, index) => {
          const length = (item.value / total) * circumference;
          const segment = (
            <circle
              key={item.label}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={item.color ?? CHART_COLORS[index % CHART_COLORS.length]}
              strokeDasharray={`${length} ${circumference - length}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              strokeWidth="22"
              transform="rotate(-90 60 60)"
            />
          );
          offset += length;
          return segment;
        })}
        <text x="60" y="57" textAnchor="middle" className="pie-chart__total">
          {formatValue(total)}
        </text>
        <text x="60" y="73" textAnchor="middle" className="pie-chart__label">
          total
        </text>
      </svg>
      <div className="pie-legend">
        {data.map((item, index) => (
          <span key={item.label}>
            <i style={{ background: item.color ?? CHART_COLORS[index % CHART_COLORS.length] }} />
            {item.label}
            <strong>{formatValue(item.value)}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

export function LineChart({ data }: { data: ChartDatum[] }) {
  if (!data.length) return <div className="empty">No hay datos para graficar</div>;

  const width = 340;
  const height = 190;
  const paddingX = 34;
  const paddingY = 24;
  const max = Math.max(...data.map((item) => item.value), 1);
  const points = data.map((item, index) => {
    const x = data.length === 1 ? width / 2 : paddingX + (index * (width - paddingX * 2)) / (data.length - 1);
    const y = height - paddingY - (item.value / max) * (height - paddingY * 2);
    return { ...item, x, y };
  });

  return (
    <div className="line-chart-wrap">
      <svg className="line-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Grafico de lineas">
        <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} />
        <line x1={paddingX} y1={paddingY} x2={paddingX} y2={height - paddingY} />
        <polyline points={points.map((point) => `${point.x},${point.y}`).join(" ")} />
        {points.map((point) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r="4" />
            <text x={point.x} y={height - 6} textAnchor="middle">
              {shortLabel(point.label, 7)}
            </text>
            <text x={point.x} y={Math.max(point.y - 9, 12)} textAnchor="middle" className="line-chart__value">
              {formatValue(point.value)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
