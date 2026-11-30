"use client";

import { useSyncExternalStore } from "react";

/**
 * Shopping cart kept in localStorage. Lines carry a display snapshot (title,
 * price, image) only; the server re-prices everything at checkout.
 */

export type CartLine = {
  slug: string;
  title: string;
  priceGnf: number;
  unit: string | null;
  image: string | null;
  qty: number;
};

type State = { lines: CartLine[]; open: boolean };

const KEY = "ad_cart_v1";
const EMPTY: State = { lines: [], open: false };
let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(raw)) state = { ...state, lines: raw.filter((l) => l && typeof l.slug === "string" && l.qty > 0) };
  } catch {
    /* ignore a corrupt cart */
  }
}

function set(next: Partial<State>) {
  state = { ...state, ...next };
  if (next.lines) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state.lines));
    } catch {
      /* private mode */
    }
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    state = { ...state, lines: [] };
    load();
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return state;
}

export const cart = {
  add(line: Omit<CartLine, "qty">, qty = 1) {
    load();
    const existing = state.lines.find((l) => l.slug === line.slug);
    const lines = existing
      ? state.lines.map((l) => (l.slug === line.slug ? { ...l, ...line, qty: Math.min(l.qty + qty, 99) } : l))
      : [...state.lines, { ...line, qty: Math.min(qty, 99) }];
    set({ lines, open: true });
  },
  setQty(slug: string, qty: number) {
    load();
    set({ lines: qty <= 0 ? state.lines.filter((l) => l.slug !== slug) : state.lines.map((l) => (l.slug === slug ? { ...l, qty: Math.min(qty, 99) } : l)) });
  },
  remove(slug: string) {
    load();
    set({ lines: state.lines.filter((l) => l.slug !== slug) });
  },
  clear() {
    set({ lines: [] });
  },
  open() {
    set({ open: true });
  },
  close() {
    set({ open: false });
  },
};

export function useCart() {
  const s = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  const count = s.lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = s.lines.reduce((n, l) => n + l.qty * l.priceGnf, 0);
  return { ...s, count, subtotal };
}

const noopSubscribe = () => () => {};
/** false during SSR and hydration, true afterwards (avoids an « empty cart » flash). */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
