import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext.jsx';
import { readApiError } from './apiError.js';

/** A filtered, paged list whose filters live in the address, so reload and back work. */
export function useListQuery(fetchPage) {
  const { pageSize } = useSettings().settings;
  const [params, setParams] = useSearchParams();
  const [state, setState] = useState({ data: null, error: '' });
  const [attempt, setAttempt] = useState(0);
  const query = params.toString();

  useEffect(() => {
    const controller = new AbortController();
    // The short delay avoids one request per keystroke while searching.
    const timer = setTimeout(async () => {
      try {
        const data = await fetchPage({ limit: pageSize, ...Object.fromEntries(new URLSearchParams(query)) }, controller.signal);
        if (!controller.signal.aborted) setState({ data, error: '' });
      } catch (error) {
        if (!controller.signal.aborted) setState({ data: null, error: readApiError(error).message });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fetchPage, query, pageSize, attempt]);

  const update = (name, value) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        if (name !== 'page') next.delete('page');
        return next;
      },
      { replace: name === 'search' },
    );

  return { ...state, params, update, reset: () => setParams({}), retry: () => setAttempt((n) => n + 1) };
}
