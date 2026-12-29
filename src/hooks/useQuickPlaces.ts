import { useCallback, useEffect, useState } from 'react';
import { SAVED_PLACES } from '../data/defaults';
import type { SavedPlace } from '../types';

const STORAGE_KEY = 'shiftdrive_quick_places_v1';

function loadPlaces(): SavedPlace[] {
  if (typeof window === 'undefined') return SAVED_PLACES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SAVED_PLACES;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length === 4) {
      return parsed as SavedPlace[];
    }
    return SAVED_PLACES;
  } catch {
    return SAVED_PLACES;
  }
}

export function useQuickPlaces() {
  const [places, setPlaces] = useState<SavedPlace[]>(loadPlaces);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
    } catch {
      // Ignore storage quota
    }
  }, [places]);

  const updatePlace = useCallback((index: number, patch: Partial<SavedPlace>) => {
    setPlaces((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  }, []);

  const resetPlaces = useCallback(() => {
    setPlaces(SAVED_PLACES);
  }, []);

  return { places, updatePlace, resetPlaces };
}
