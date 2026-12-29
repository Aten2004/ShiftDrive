import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language, TripRecord } from '../types';

export type GpsStatus = 'searching' | 'ready' | 'denied';

interface UseTelemetryOptions {
  lang: Language;
  onTripComplete: (trip: Omit<TripRecord, 'id'>) => void;
}

const AUTO_SAVE_STOP_MS = 3 * 60 * 1000; // 3 minutes stopped
const MIN_TRIP_KM = 0.5;

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatHm(ts: number): string {
  const d = new Date(ts);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

export function useTelemetry({ lang, onTripComplete }: UseTelemetryOptions) {
  const [speedKmh, setSpeedKmh] = useState<number>(0);
  const [headingDeg, setHeadingDeg] = useState<number>(0);
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>('searching');
  const [tripDistanceKm, setTripDistanceKm] = useState<number>(0);
  const [tripDurationSec, setTripDurationSec] = useState<number>(0);
  const [currentDestination, setCurrentDestination] = useState<string>('');

  const lastFixRef = useRef<{ lat: number; lng: number; time: number } | null>(null);
  const tripStartRef = useRef<{ lat: number; lng: number; time: number } | null>(null);
  const tripDistRef = useRef<number>(0);
  const tripDurRef = useRef<number>(0);
  const stoppedSinceRef = useRef<number | null>(null);
  const destRef = useRef<string>('');
  const onTripCompleteRef = useRef(onTripComplete);
  onTripCompleteRef.current = onTripComplete;
  destRef.current = currentDestination;

  const setRouteDestination = useCallback((destination: string) => {
    setCurrentDestination(destination);
  }, []);

  const commitTrip = useCallback((): Omit<TripRecord, 'id'> | null => {
    const distance = Number(tripDistRef.current.toFixed(1));
    const start = tripStartRef.current;
    const end = lastFixRef.current;
    if (distance < 0.1 || !start || !end) return null;

    const durationSec = Math.max(1, Math.round(tripDurRef.current || (end.time - start.time) / 1000));
    const avgSpeedKmh = Math.max(1, Math.round(distance / (durationSec / 3600)));

    const payload: Omit<TripRecord, 'id'> = {
      date: new Date(end.time).toISOString(),
      startTime: formatHm(start.time),
      endTime: formatHm(end.time),
      startCoords: `${start.lat.toFixed(3)},${start.lng.toFixed(3)}`,
      endCoords: `${end.lat.toFixed(3)},${end.lng.toFixed(3)}`,
      origin: lang === 'th' ? 'จุดเริ่มต้น' : 'Start',
      destination:
        destRef.current || (lang === 'th' ? 'ปลายทาง (GPS)' : 'Destination (GPS)'),
      distanceKm: distance,
      durationSec,
      avgSpeedKmh,
      synced: false,
    };

    onTripCompleteRef.current(payload);
    tripStartRef.current = null;
    tripDistRef.current = 0;
    tripDurRef.current = 0;
    stoppedSinceRef.current = null;
    setTripDistanceKm(0);
    setTripDurationSec(0);
    return payload;
  }, [lang]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const now = pos.timestamp || Date.now();
        const { latitude, longitude, speed, heading } = pos.coords;

        setGpsStatus('ready');

        const rawSpeedKmh =
          typeof speed === 'number' && Number.isFinite(speed) && speed >= 0 ? speed * 3.6 : 0;
        const cleanSpeed = rawSpeedKmh < 2 ? 0 : Math.min(220, Math.round(rawSpeedKmh));
        setSpeedKmh(cleanSpeed);

        if (cleanSpeed >= 3 && typeof heading === 'number' && Number.isFinite(heading)) {
          setHeadingDeg(((Math.round(heading) % 360) + 360) % 360);
        }

        const prev = lastFixRef.current;
        if (prev) {
          const dtSec = Math.max(0, (now - prev.time) / 1000);
          const distM = haversineMeters(prev.lat, prev.lng, latitude, longitude);

          // Filter GPS jitter: count only real vehicle movement segments
          if (cleanSpeed >= 3 && distM >= 8 && distM < 500) {
            if (!tripStartRef.current) {
              tripStartRef.current = { lat: prev.lat, lng: prev.lng, time: prev.time };
            }
            tripDistRef.current += distM / 1000;
            tripDurRef.current += Math.min(dtSec, 15);
            setTripDistanceKm(tripDistRef.current);
            setTripDurationSec(tripDurRef.current);
            stoppedSinceRef.current = null;
          } else if (tripDistRef.current >= MIN_TRIP_KM && cleanSpeed < 2) {
            if (stoppedSinceRef.current === null) {
              stoppedSinceRef.current = now;
            } else if (now - stoppedSinceRef.current >= AUTO_SAVE_STOP_MS) {
              commitTrip();
            }
          }
        }

        lastFixRef.current = { lat: latitude, lng: longitude, time: now };
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus('denied');
        } else {
          setGpsStatus('searching');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 10000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [commitTrip]);

  return {
    speedKmh,
    headingDeg,
    gpsStatus,
    currentDestination,
    tripDistanceKm,
    tripDurationSec,
    setRouteDestination,
    finishCurrentTrip: commitTrip,
  };
}
