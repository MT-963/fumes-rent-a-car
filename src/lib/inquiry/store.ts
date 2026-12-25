"use client";
import { useSyncExternalStore } from "react";
import { istanbulNow } from "./dates.ts";
import { EMPTY_INQUIRY, restoreInquiry, type InquiryState } from "./state.ts";

/**
 * The customer's request, kept only in this browser tab (sessionStorage). It is
 * never sent to the server, to the statistics or into the page address, and it
 * is removed when the tab closes or after twelve hours without a change.
 */
const KEY = "fumes-inquiry";
const VERSION = 1;
const MAX_AGE = 12 * 60 * 60 * 1000;

let state: InquiryState | null = null;
const listeners = new Set<() => void>();

function load(): InquiryState {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return EMPTY_INQUIRY;
    const saved = JSON.parse(raw) as { v?: unknown; at?: unknown; state?: unknown };
    if (saved.v === VERSION && typeof saved.at === "number" && Date.now() - saved.at < MAX_AGE) return restoreInquiry(saved.state, istanbulNow());
    window.sessionStorage.removeItem(KEY);
  } catch {
    // Blocked storage or a damaged value: start empty, keep the choices in memory.
  }
  return EMPTY_INQUIRY;
}

const read = () => (state ??= load());

export function updateInquiry(change: (s: InquiryState) => InquiryState) {
  state = change(read());
  try {
    if (state === EMPTY_INQUIRY) window.sessionStorage.removeItem(KEY);
    else window.sessionStorage.setItem(KEY, JSON.stringify({ v: VERSION, at: Date.now(), state }));
  } catch {
    // kept in memory only
  }
  listeners.forEach((l) => l());
}
export const patchInquiry = (patch: Partial<InquiryState>) => updateInquiry((s) => ({ ...s, ...patch }));
export const resetInquiry = () => updateInquiry(() => EMPTY_INQUIRY);
export const currentInquiry = () => read();

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useInquiry = () => useSyncExternalStore(subscribe, read, () => EMPTY_INQUIRY);

/* The clock in Türkiye, to the minute. Null on the server. */
const minuteKey = () => {
  const n = istanbulNow();
  return `${n.date}T${n.time}`;
};
const everyMinute = (l: () => void) => {
  const timer = setInterval(l, 15_000);
  return () => clearInterval(timer);
};
export function useIstanbulNow() {
  const key = useSyncExternalStore(everyMinute, minuteKey, () => null);
  return key ? { date: key.slice(0, 10), time: key.slice(11) } : null;
}
