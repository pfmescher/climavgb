interface MetricValueProps {
  value: number | null;
  unit: string;
  digits?: number;
}

export function MetricValue({ value, unit, digits = 1 }: MetricValueProps) {
  return <span className="metric-value">{value !== null ? `${value.toFixed(digits)} ${unit}` : '—'}</span>;
}
