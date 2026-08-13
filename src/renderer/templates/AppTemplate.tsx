import { WeatherReading } from '../../shared/weather-reading';
import { HeaderBar } from '../organisms/HeaderBar';
import { CurrentConditionsGrid } from '../organisms/CurrentConditionsGrid';
import { HistoryTable } from '../organisms/HistoryTable';

interface AppTemplateProps {
  reading: WeatherReading | null;
  history: WeatherReading[];
}

export function AppTemplate({ reading, history }: AppTemplateProps) {
  return (
    <div className="app-template">
      <HeaderBar reading={reading} />
      <main>
        <CurrentConditionsGrid reading={reading} />
        <section className="history-section">
          <h2>History</h2>
          <HistoryTable history={history} />
        </section>
      </main>
    </div>
  );
}
