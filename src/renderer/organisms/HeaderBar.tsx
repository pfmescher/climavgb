import { WeatherReading } from '../../shared/weather-reading';
import { LastUpdated } from '../molecules/LastUpdated';
import { RefreshControl } from '../molecules/RefreshControl';

interface HeaderBarProps {
  reading: WeatherReading | null;
}

export function HeaderBar({ reading }: HeaderBarProps) {
  return (
    <header className="header-bar">
      <div>
        <h1>climavgb</h1>
        <LastUpdated reading={reading} />
      </div>
      <RefreshControl />
    </header>
  );
}
