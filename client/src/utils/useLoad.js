import { useCallback, useEffect, useState } from 'react';
import { readApiError } from './apiError.js';

/**
 * Loads data when the key changes and cancels outdated requests.
 * @param {(signal: AbortSignal) => Promise<any>} load
 * @param {string | undefined} key identifies the data; without a key nothing is loaded
 */
export function useLoad(load, key) {
  const [state, setState] = useState({ data: null, error: '' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    setState({ data: null, error: '' });
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ data, error: '' });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setState({ data: null, error: readApiError(error).message });
      });
    return () => controller.abort();
    // "load" is usually an inline function, so the key alone decides when to reload.
  }, [key, attempt]);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const setData = useCallback((data) => setState({ data, error: '' }), []);
  return { ...state, retry, setData };
}
