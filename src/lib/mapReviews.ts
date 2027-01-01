import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'ekys_map_reviews_v1';
const REVIEWS_EVENT = 'ekys-map-reviews-changed';

export interface MapReviewRecord {
  count: number;
  lastReviewedAt: string;
}

export function loadMapReviews(): Record<string, MapReviewRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, MapReviewRecord> = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (
        val &&
        typeof val === 'object' &&
        typeof (val as MapReviewRecord).count === 'number' &&
        (val as MapReviewRecord).count > 0 &&
        typeof (val as MapReviewRecord).lastReviewedAt === 'string'
      ) {
        result[key] = {
          count: (val as MapReviewRecord).count,
          lastReviewedAt: (val as MapReviewRecord).lastReviewedAt,
        };
      }
    }
    return result;
  } catch {
    return {};
  }
}

function saveMapReviews(records: Record<string, MapReviewRecord>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    window.dispatchEvent(new Event(REVIEWS_EVENT));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function markMapReviewed(mapId: string): Record<string, MapReviewRecord> {
  const current = loadMapReviews();
  const prev = current[mapId];
  const next: Record<string, MapReviewRecord> = {
    ...current,
    [mapId]: {
      count: (prev?.count ?? 0) + 1,
      lastReviewedAt: new Date().toISOString(),
    },
  };
  saveMapReviews(next);
  return next;
}

export function resetMapReview(mapId: string): Record<string, MapReviewRecord> {
  const current = loadMapReviews();
  if (!(mapId in current)) return current;
  const next = { ...current };
  delete next[mapId];
  saveMapReviews(next);
  return next;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatRelativeReview(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  if (diffMs < 60_000) {
    return 'Az önce';
  }

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const dayDiff = Math.round((startOfToday - startOfDate) / 86_400_000);

  if (dayDiff === 0) {
    return `Bugün ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }
  if (dayDiff === 1) {
    return 'Dün';
  }
  if (dayDiff > 1 && dayDiff <= 30) {
    return `${dayDiff} gün önce`;
  }
  return `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}.${date.getFullYear()}`;
}

export function formatExactReview(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function useMapReviews() {
  const [reviews, setReviews] = useState<Record<string, MapReviewRecord>>(() => loadMapReviews());

  useEffect(() => {
    const sync = () => setReviews(loadMapReviews());
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === STORAGE_KEY) {
        sync();
      }
    };
    window.addEventListener(REVIEWS_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(REVIEWS_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const markReviewed = useCallback((mapId: string) => {
    const next = markMapReviewed(mapId);
    setReviews(next);
    return next;
  }, []);

  const resetReview = useCallback((mapId: string) => {
    const next = resetMapReview(mapId);
    setReviews(next);
    return next;
  }, []);

  return { reviews, markReviewed, resetReview };
}
