import { useSearchParams } from 'react-router-dom';

/** The choices above a list are kept in the address, so that going back shows the same list. */
export const useFilters = () => {
  const [params, setParams] = useSearchParams();
  const set = (key, value) => setParams((now) => { if (value) now.set(key, value); else now.delete(key); return now; }, { replace: true });
  return [(key) => params.get(key) ?? '', set, params.toString()];
};
