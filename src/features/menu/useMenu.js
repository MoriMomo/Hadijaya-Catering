import { useSyncExternalStore } from 'react';
import { MenuResponseSchema } from './menu.schema';

// One menu for the whole app: pages share it, so moving between them does not fetch again.
let state = { data: null, isLoading: true, isError: false, error: null };
let started = false;
const listeners = new Set();

const setState = (next) => {
  state = next;
  listeners.forEach((listener) => listener());
};

async function load() {
  started = true;
  if (!state.isLoading) setState({ data: null, isLoading: true, isError: false, error: null });

  try {
    const res = await fetch('/data/menu.json');
    if (!res.ok) throw new Error(`Gagal memuat data menu (HTTP ${res.status})`);

    const parsed = MenuResponseSchema.safeParse(await res.json());
    if (!parsed.success) {
      if (import.meta.env?.DEV) console.error('Menu schema mismatch:', parsed.error.issues);
      throw new Error('Format data menu tidak valid sesuai skema');
    }
    setState({ data: parsed.data, isLoading: false, isError: false, error: null });
  } catch (error) {
    setState({ data: null, isLoading: false, isError: true, error });
  }
}

const subscribe = (listener) => {
  listeners.add(listener);
  if (!started) load();
  return () => listeners.delete(listener);
};

const getState = () => state;

export function useMenu() {
  return { ...useSyncExternalStore(subscribe, getState, getState), refetch: load };
}
