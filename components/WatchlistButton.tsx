'use client';

import { useEffect, useState } from 'react';
import { isWatched, subscribeWatchlist, toggleWatchlistItem, WatchlistKind } from '@/lib/watchlist';

interface Props {
  kind: WatchlistKind;
  address: string;
  label: string;
  symbol?: string;
}

export default function WatchlistButton({ kind, address, label, symbol }: Props) {
  const [watched, setWatched] = useState(false);

  useEffect(() => {
    setWatched(isWatched(kind, address));
    return subscribeWatchlist(() => setWatched(isWatched(kind, address)));
  }, [kind, address]);

  const handleClick = () => {
    const next = toggleWatchlistItem({ kind, address, label, symbol });
    setWatched(next);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.4rem',
        padding: '0.45rem 0.9rem',
        borderRadius: 8,
        fontSize: '0.82rem',
        fontWeight: 600,
        cursor: 'pointer',
        border: watched ? '1px solid var(--primary)' : '1px solid var(--border)',
        background: watched ? 'rgba(255,79,46,0.12)' : 'var(--surface)',
        color: watched ? 'var(--primary)' : 'var(--foreground)',
      }}
    >
      <span>{watched ? '★' : '☆'}</span>
      <span>{watched ? 'Watching' : 'Add to Watchlist'}</span>
    </button>
  );
}
