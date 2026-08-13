import { useState } from 'react';
import { RefreshButton } from '../atoms/RefreshButton';
import { StatusText } from '../atoms/StatusText';

export function RefreshControl() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await window.climavgb.refresh();
      if ('error' in result) {
        setError(result.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="refresh-control">
      <RefreshButton busy={busy} onClick={handleClick} />
      {error && <StatusText tone="error">{error}</StatusText>}
    </div>
  );
}
