interface MetricCardProps {
  label: string;
  children: React.ReactNode;
}

export function MetricCard({ label, children }: MetricCardProps) {
  return (
    <div className="metric-card">
      <span className="metric-card__label">{label}</span>
      <div className="metric-card__value">{children}</div>
    </div>
  );
}
