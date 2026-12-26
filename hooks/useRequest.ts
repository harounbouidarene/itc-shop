import { useCallback, useEffect, useState, type DependencyList } from 'react';

interface RequestState<T> { data?: T; loading: boolean; error?: Error }

/**
 * Minimal data-fetching hook built on plain promise chains.
 *  - Re-runs when `deps` change (e.g. the debounced search term).
 *  - Ignores stale responses via the `cancelled` flag (a slow earlier request can't overwrite a newer one).
 *  - Keeps previous `data` while reloading, so lists don't flash empty.
 * In a larger app replace with TanStack Query (caching, retries, dedupe) — the call sites barely change.
 */
export function useRequest<T>(fetcher: () => Promise<T>, deps: DependencyList) {
  const [state, setState] = useState<RequestState<T>>({ loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ data: s.data, loading: true }));
    fetcher()
      .then((data) => { if (!cancelled) setState({ data, loading: false }); })
      .catch((error: Error) => { if (!cancelled) setState((s) => ({ data: s.data, loading: false, error })); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload };
}
