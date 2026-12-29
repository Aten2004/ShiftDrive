import { useCallback, useEffect, useState } from 'react';
import { WEATHER_FALLBACK } from '../data/defaults';
import { fetchLiveWeather, loadCachedWeather } from '../services/weatherService';
import type { WeatherData } from '../types';

const REFRESH_INTERVAL_MS = 15 * 60 * 1000;

export function useWeather() {
  const [weather, setWeather] = useState<WeatherData>(
    () => loadCachedWeather() ?? WEATHER_FALLBACK
  );
  const [loading, setLoading] = useState<boolean>(false);

  const refreshWeather = useCallback(async (): Promise<WeatherData> => {
    setLoading(true);
    try {
      const data = await fetchLiveWeather();
      setWeather(data);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshWeather();

    const intervalId = window.setInterval(() => {
      void refreshWeather();
    }, REFRESH_INTERVAL_MS);

    const handleOnline = () => {
      void refreshWeather();
    };
    window.addEventListener('online', handleOnline);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('online', handleOnline);
    };
  }, [refreshWeather]);

  return {
    weather,
    loading,
    refreshWeather,
  };
}
