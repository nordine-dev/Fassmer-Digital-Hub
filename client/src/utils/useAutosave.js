import { useCallback, useEffect, useRef, useState } from 'react';
import { readApiError } from './apiError.js';

/**
 * Saves a value shortly after it changes. Saves run one at a time, in order.
 * status: 'saved' | 'pending' | 'saving' | 'error'
 */
export function useAutosave(value, save, delay = 1000) {
  const [state, setState] = useState({ status: 'saved', error: '' });
  const latest = useRef(value);
  const saved = useRef(value);
  const saveRef = useRef(save);
  const queue = useRef(Promise.resolve(true));

  /** Saves outstanding changes now. Resolves to false if that failed. */
  const flush = useCallback(() => {
    queue.current = queue.current.then(async () => {
      const snapshot = latest.current;
      if (snapshot === saved.current) return true;
      setState({ status: 'saving', error: '' });
      try {
        await saveRef.current(snapshot);
        saved.current = snapshot;
        setState({ status: latest.current === snapshot ? 'saved' : 'pending', error: '' });
        return true;
      } catch (error) {
        setState({ status: 'error', error: readApiError(error).message });
        return false;
      }
    });
    return queue.current;
  }, []);

  useEffect(() => {
    latest.current = value;
    saveRef.current = save;
  });

  useEffect(() => {
    if (value === saved.current) return undefined;
    setState({ status: 'pending', error: '' });
    const timer = setTimeout(flush, delay);
    return () => clearTimeout(timer);
  }, [value, delay, flush]);

  // Leaving the page inside the app still saves the last change.
  useEffect(() => () => void flush(), [flush]);

  // Closing the tab cannot wait for a save, so the browser asks first.
  const unsaved = state.status !== 'saved';
  useEffect(() => {
    if (!unsaved) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  return { ...state, flush };
}
