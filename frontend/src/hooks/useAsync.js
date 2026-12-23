import { useCallback, useEffect, useState } from 'react';

/** Runs `load(signal)` when `key` changes. Stale responses are aborted and ignored. */
export default function useAsync(load, key) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ id: null, data: null, error: null });
  const id = `${key}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => !controller.signal.aborted && setState({ id, data, error: null }),
      (error) => !controller.signal.aborted && setState({ id, data: null, error })
    );
    return () => controller.abort();
    // `load` is recreated each render; `id` captures everything it depends on.
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const loading = state.id !== id;
  return { loading, data: loading ? null : state.data, error: loading ? null : state.error, retry };
}
