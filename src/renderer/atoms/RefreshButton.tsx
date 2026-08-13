interface RefreshButtonProps {
  busy: boolean;
  onClick: () => void;
}

export function RefreshButton({ busy, onClick }: RefreshButtonProps) {
  return (
    <button className="refresh-button" onClick={onClick} disabled={busy}>
      {busy ? 'Refreshing…' : 'Refresh'}
    </button>
  );
}
