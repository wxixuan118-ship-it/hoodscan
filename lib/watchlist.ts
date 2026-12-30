export type WatchlistKind = 'token' | 'address';

export interface WatchlistItem {
  kind: WatchlistKind;
  address: string;
  label: string;
  symbol?: string;
  addedAt: number;
}

const STORAGE_KEY = 'hoodscan_watchlist_v1';
const EVENT_NAME = 'hoodscan:watchlist-changed';

export function getWatchlist(): WatchlistItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWatchlist(items: WatchlistItem[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 50)));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // ignore storage errors
  }
}

export function isWatched(kind: WatchlistKind, address: string): boolean {
  const norm = address.toLowerCase();
  return getWatchlist().some((item) => item.kind === kind && item.address.toLowerCase() === norm);
}

export function toggleWatchlistItem(item: Omit<WatchlistItem, 'addedAt'>): boolean {
  const norm = item.address.toLowerCase();
  const list = getWatchlist();
  const exists = list.some((x) => x.kind === item.kind && x.address.toLowerCase() === norm);
  if (exists) {
    saveWatchlist(list.filter((x) => !(x.kind === item.kind && x.address.toLowerCase() === norm)));
    return false;
  }
  saveWatchlist([{ ...item, address: norm, addedAt: Date.now() }, ...list]);
  return true;
}

export function removeWatchlistItem(kind: WatchlistKind, address: string) {
  const norm = address.toLowerCase();
  saveWatchlist(getWatchlist().filter((x) => !(x.kind === kind && x.address.toLowerCase() === norm)));
}

export function subscribeWatchlist(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb();
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener('storage', handler);
  };
}
