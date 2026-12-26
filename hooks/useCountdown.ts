import { useEffect, useState } from 'react';
import { pad } from '@/utils/format';

/** "HH:MM:SS" until `endsAtIso`. One interval per mounted timer; cleared on unmount. */
export function useCountdown(endsAtIso?: string) {
  const [left, setLeft] = useState(() => (endsAtIso ? Date.parse(endsAtIso) - Date.now() : 0));
  useEffect(() => {
    if (!endsAtIso) return;
    const tick = () => setLeft(Math.max(0, Date.parse(endsAtIso) - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAtIso]);
  const s = Math.floor(left / 1000);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
