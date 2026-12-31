'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export class ApiError extends Error {
  constructor(readonly code: string, readonly details?: any) { super(code); }
}

const BASE = '/api/dashboard';

export async function api<T = unknown>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown): Promise<T> {
  const form = body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(BASE + path, { method, ...(body !== undefined && { body: form ? body : JSON.stringify(body), ...(!form && { headers: { 'content-type': 'application/json' } }) }) });
  } catch {
    throw new ApiError('OFFLINE');
  }
  if (res.ok) return (res.status === 204 ? undefined : await res.json()) as T;
  const { error } = await res.json().catch(() => ({ error: { code: 'INTERNAL' } }));
  if (res.status === 401 && error.code === 'UNAUTHORIZED') window.location.assign('/dashboard/login');
  throw new ApiError(error.code, error.details);
}

export const download = (path: string) => `${BASE}${path}`;
/** '?a=1&b=2', leaving out what is empty. */
export const query = (values: Record<string, string | number | boolean | undefined>) => {
  const used = Object.entries(values).filter(([, v]) => v !== undefined && v !== '' && v !== false);
  return used.length ? `?${new URLSearchParams(used.map(([k, v]) => [k, String(v)]))}` : '';
};

/** Reads one address. Old data stays on screen while new data loads; an answer that arrives too late is dropped. */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<{ data?: T; error?: ApiError; loading: boolean }>({ loading: path !== null });
  const turn = useRef(0);
  const reload = useCallback(async () => {
    const mine = ++turn.current;
    if (path === null) return setState({ loading: false });
    setState((s) => ({ ...s, loading: true }));
    try {
      const data = await api<T>('GET', path);
      if (mine === turn.current) setState({ data, loading: false });
    } catch (error) {
      if (mine === turn.current) setState((s) => ({ ...s, error: error as ApiError, loading: false }));
    }
  }, [path]);
  useEffect(() => { void reload(); return () => { turn.current++; }; }, [reload]);
  return { ...state, reload };
}

/** A value that follows typing with a short delay. */
export function useSlow<T>(value: T, ms = 250) {
  const [slow, setSlow] = useState(value);
  useEffect(() => { const t = setTimeout(() => setSlow(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return slow;
}

export const newKey = () => crypto.randomUUID();
