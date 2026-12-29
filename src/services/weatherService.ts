import { DEFAULT_COORDS, WEATHER_FALLBACK } from '../data/defaults';
import type { WeatherCondition, WeatherData } from '../types';

const WEATHER_CACHE_KEY = 'shiftdrive_weather_cache_v1';

function mapWmoCodeToCondition(code: number): WeatherCondition {
  if (code === 0 || code === 1) return 'clear';
  if (code === 2) return 'partlyCloudy';
  if (code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'haze';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 95) return 'storm';
  return 'partlyCloudy';
}

interface ForecastApiResponse {
  current?: {
    temperature_2m?: number;
    apparent_temperature?: number;
    weather_code?: number;
  };
  hourly?: {
    precipitation_probability?: number[];
  };
}

interface AirQualityApiResponse {
  current?: {
    pm2_5?: number;
  };
}

export function loadCachedWeather(): WeatherData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherData;
    if (typeof parsed?.tempC === 'number' && typeof parsed?.rainChance === 'number') {
      return { ...parsed, source: 'fallback' };
    }
    return null;
  } catch {
    return null;
  }
}

function saveCachedWeather(data: WeatherData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

function getCurrentCoords(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({ lat: DEFAULT_COORDS.lat, lng: DEFAULT_COORDS.lng });
      return;
    }

    const timer = window.setTimeout(() => {
      resolve({ lat: DEFAULT_COORDS.lat, lng: DEFAULT_COORDS.lng });
    }, 2000);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        window.clearTimeout(timer);
        resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        window.clearTimeout(timer);
        resolve({ lat: DEFAULT_COORDS.lat, lng: DEFAULT_COORDS.lng });
      },
      { maximumAge: 300_000, timeout: 1800 }
    );
  });
}

function pickCurrentRainChance(hourly?: ForecastApiResponse['hourly']): number {
  const probs = hourly?.precipitation_probability;
  if (!probs || probs.length === 0) return 0;
  const nowHour = new Date().getHours();
  const value = probs[nowHour] ?? probs[0];
  return typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : 0;
}

export async function fetchLiveWeather(): Promise<WeatherData> {
  const coords = await getCurrentCoords();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);

  try {
    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${coords.lat.toFixed(4)}&longitude=${coords.lng.toFixed(4)}` +
      `&current=temperature_2m,apparent_temperature,weather_code` +
      `&hourly=precipitation_probability&forecast_days=1&timezone=auto`;

    const airUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality` +
      `?latitude=${coords.lat.toFixed(4)}&longitude=${coords.lng.toFixed(4)}` +
      `&current=pm2_5&timezone=auto`;

    const [forecastRes, airRes] = await Promise.all([
      fetch(forecastUrl, { signal: controller.signal }),
      fetch(airUrl, { signal: controller.signal }).catch(() => null),
    ]);

    if (!forecastRes.ok) {
      throw new Error(`Forecast HTTP ${forecastRes.status}`);
    }

    const forecast = (await forecastRes.json()) as ForecastApiResponse;
    const airJson = airRes && airRes.ok ? ((await airRes.json()) as AirQualityApiResponse) : null;

    const weatherCode = forecast.current?.weather_code ?? 2;
    const tempC = Math.round(forecast.current?.temperature_2m ?? WEATHER_FALLBACK.tempC);
    const feelsLikeC = Math.round(forecast.current?.apparent_temperature ?? tempC);
    const rainChance = pickCurrentRainChance(forecast.hourly);
    const pm25Raw = airJson?.current?.pm2_5;
    const pm25 = typeof pm25Raw === 'number' && Number.isFinite(pm25Raw) ? Math.round(pm25Raw) : 0;

    const live: WeatherData = {
      tempC,
      feelsLikeC,
      rainChance,
      pm25,
      condition: pm25 >= 100 && weatherCode <= 3 ? 'haze' : mapWmoCodeToCondition(weatherCode),
      weatherCode,
      locationName:
        Math.abs(coords.lat - DEFAULT_COORDS.lat) < 0.35 &&
        Math.abs(coords.lng - DEFAULT_COORDS.lng) < 0.35
          ? 'Bangkok'
          : `${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)}`,
      source: 'api',
      updatedAt: new Date().toISOString(),
    };

    saveCachedWeather(live);
    return live;
  } catch {
    const cached = loadCachedWeather();
    if (cached) return cached;
    return {
      ...WEATHER_FALLBACK,
      updatedAt: new Date().toISOString(),
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
