import { useCallback, useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS, formatDuration } from '../i18n/translations';
import type { Language, TripRecord } from '../types';

const STORAGE_KEY = 'shiftdrive_mileage_log_v3';
const WEBHOOK_KEY = 'shiftdrive_trip_webhook_v1';

function loadInitialTrips(): TripRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as TripRecord[]) : [];
  } catch {
    return [];
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function useMileageLog() {
  const [trips, setTrips] = useState<TripRecord[]>(loadInitialTrips);
  const [webhookUrl, setWebhookUrlState] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return window.localStorage.getItem(WEBHOOK_KEY) ?? '';
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
    } catch {
      // Ignore storage quota
    }
  }, [trips]);

  const setWebhookUrl = useCallback((url: string) => {
    const trimmed = url.trim();
    setWebhookUrlState(trimmed);
    try {
      window.localStorage.setItem(WEBHOOK_KEY, trimmed);
    } catch {
      // Ignore
    }
  }, []);

  const addTrip = useCallback(
    (trip: Omit<TripRecord, 'id'>) => {
      const id = `trip-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const hasValidWebhook =
        webhookUrl.startsWith('http://') || webhookUrl.startsWith('https://');
      const record: TripRecord = {
        ...trip,
        id,
        synced: false,
      };
      setTrips((prev) => [record, ...prev]);

      if (hasValidWebhook) {
        const payload = {
          ...trip,
          vehicle: 'Toyota Yaris Cross HEV',
        };
        void fetch(webhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
          .then(() => {
            setTrips((prev) =>
              prev.map((item) => (item.id === id ? { ...item, synced: true } : item))
            );
          })
          .catch(() => {
            // Keep synced: false when offline
          });
      }

      return record;
    },
    [webhookUrl]
  );

  const deleteTrip = useCallback((id: string) => {
    setTrips((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearTrips = useCallback(() => {
    setTrips([]);
  }, []);

  const testWebhook = useCallback(
    async (urlOverride?: string) => {
      const targetUrl = (urlOverride ?? webhookUrl).trim();
      const payload = {
        date: new Date().toISOString().slice(0, 10),
        startTime: new Date().toTimeString().slice(0, 8),
        endTime: new Date().toTimeString().slice(0, 8),
        distanceKm: 0,
        durationSec: 0,
        destination: 'Webhook Test',
        vehicle: 'Toyota Yaris Cross HEV',
      };

      if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        return { ok: false, simulated: false, payload };
      }

      try {
        await fetch(targetUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        return { ok: true, simulated: false, payload };
      } catch {
        return { ok: false, simulated: false, payload };
      }
    },
    [webhookUrl]
  );

  const totals = useMemo(() => {
    const now = new Date();
    const todayKey = now.toDateString();
    const monthIdx = now.getMonth();
    const year = now.getFullYear();

    let todayKm = 0;
    let todayTrips = 0;
    let monthKm = 0;
    let monthTrips = 0;
    let totalDistanceKm = 0;
    let totalDurationSec = 0;

    for (const t of trips) {
      totalDistanceKm += t.distanceKm;
      totalDurationSec += t.durationSec;
      const d = new Date(t.date);
      if (d.toDateString() === todayKey) {
        todayKm += t.distanceKm;
        todayTrips += 1;
      }
      if (d.getFullYear() === year && d.getMonth() === monthIdx) {
        monthKm += t.distanceKm;
        monthTrips += 1;
      }
    }

    return {
      totalTrips: trips.length,
      totalDistanceKm,
      totalDurationSec,
      todayKm,
      todayTrips,
      monthKm,
      monthTrips,
    };
  }, [trips]);

  const exportCsv = useCallback(
    (lang: Language) => {
      const headers = TRANSLATIONS[lang].mileageModal.csvHeaders;
      const rows = trips.map((t) => {
        const formattedDate = new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(new Date(t.date));

        return [
          escapeCsvCell(formattedDate),
          escapeCsvCell(t.startTime),
          escapeCsvCell(t.endTime),
          escapeCsvCell(t.origin),
          escapeCsvCell(t.destination),
          escapeCsvCell(t.startCoords),
          escapeCsvCell(t.endCoords),
          escapeCsvCell(t.distanceKm.toFixed(1)),
          escapeCsvCell(formatDuration(t.durationSec)),
          escapeCsvCell(t.synced ? 'yes' : 'no'),
        ].join(',');
      });

      const csv = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `shiftdrive-trips-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return trips.length;
    },
    [trips]
  );

  return {
    trips,
    totals,
    webhookUrl,
    setWebhookUrl,
    testWebhook,
    addTrip,
    deleteTrip,
    clearTrips,
    exportCsv,
  };
}
