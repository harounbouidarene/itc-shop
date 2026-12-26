import { useEffect, useState } from 'react';

/** Returns `value` only after it stopped changing for `delay` ms. Keeps us from firing a request per keystroke. */
export function useDebounce<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // cleanup cancels the pending update when the user keeps typing
  }, [value, delay]);
  return debounced;
}
