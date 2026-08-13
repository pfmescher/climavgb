import { useEffect, useState } from 'react';
import { WeatherReading } from '../../shared/weather-reading';
import { AppTemplate } from '../templates/AppTemplate';

const HISTORY_LIMIT = 50;

export function AppPage() {
  const [reading, setReading] = useState<WeatherReading | null>(null);
  const [history, setHistory] = useState<WeatherReading[]>([]);

  useEffect(() => {
    let cancelled = false;

    window.climavgb.getHistory(HISTORY_LIMIT).then((rows) => {
      if (cancelled) return;
      const mostRecentFirst = [...rows].reverse();
      setHistory(mostRecentFirst);
      setReading(mostRecentFirst[0] ?? null);
    });

    const unsubscribe = window.climavgb.onUpdate((newReading) => {
      setReading(newReading);
      setHistory((prev) => [newReading, ...prev].slice(0, HISTORY_LIMIT));
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  return <AppTemplate reading={reading} history={history} />;
}
