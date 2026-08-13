interface StatusTextProps {
  children: React.ReactNode;
  tone?: 'muted' | 'error';
}

export function StatusText({ children, tone = 'muted' }: StatusTextProps) {
  return <p className={`status-text status-text--${tone}`}>{children}</p>;
}
