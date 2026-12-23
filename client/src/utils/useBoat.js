import { getBoat } from '../api/boats.js';
import { useLoad } from './useLoad.js';

/** Loads one boat. Without an id it stays idle. */
export function useBoat(id) {
  const { data, error } = useLoad((signal) => getBoat(id, signal), id);
  return { boat: data, error };
}
