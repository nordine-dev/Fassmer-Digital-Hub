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

  const retry = () => setAttempt((n) => n + 1);
  /** After deleting one entry. Deleting the last one of a page leads to the page before it. */
  const removed = () => {
    const { page, pages, total } = state.data;
    if (page > 1 && page === pages && (total - 1) % pageSize === 0) update('page', String(page - 1));
    else retry();
  };

  return { ...state, params, update, removed, reset: () => setParams({}), retry };
}
