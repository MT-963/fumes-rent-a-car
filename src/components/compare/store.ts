"use client";
import { useSyncExternalStore } from "react";

/** Vehicles the visitor is comparing. A temporary choice of the visitor, kept only in this browser. */
export const MAX_COMPARE = 3;
const KEY = "fumes-compare";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: string[] } = { raw: null, value: EMPTY };

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cache.value; // storage is blocked: keep the choice in memory
  }
  if (raw !== cache.raw) {
    let value = EMPTY;
    try {
      const parsed: unknown = JSON.parse(raw ?? "[]");
      if (Array.isArray(parsed)) value = parsed.filter((x): x is string => typeof x === "string").slice(0, MAX_COMPARE);
    } catch {
      // ignore a damaged value
    }
    cache = { raw, value };
  }
  return cache.value;
}

export function setCompare(slugs: string[]) {
  const value = [...new Set(slugs)].slice(0, MAX_COMPARE);
  const raw = JSON.stringify(value);
  cache = { raw, value };
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // kept in memory only
  }
  listeners.forEach((l) => l());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};

export const useCompare = () => useSyncExternalStore(subscribe, read, () => EMPTY);
