import { useSyncExternalStore } from "react";
import { QUICK_PLAY_SIZES, type QueueSize } from "@/game/constants";

const KEY = "ketelkoorts:key";
const NAME = "ketelkoorts:naam";
const SIZE = "ketelkoorts:tafel";
const listeners = new Set<() => void>();

function save(k: string, v: string) {
  localStorage.setItem(k, v);
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  window.addEventListener("storage", l);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", l);
  };
}

/** Geheime sleutel van deze browser; hoort alleen naar de server te gaan. */
export function playerKey(): string {
  let k = localStorage.getItem(KEY);
  if (!k) {
    k = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(KEY, k);
  }
  return k;
}
export const saveName = (n: string) => save(NAME, n);
export const saveSize = (s: QueueSize) => save(SIZE, s);
export const useStoredName = () => useSyncExternalStore(subscribe, () => localStorage.getItem(NAME) ?? "", () => "");
export const useStoredSize = (): QueueSize =>
  useSyncExternalStore(
    subscribe,
    () => QUICK_PLAY_SIZES.find((s) => s === localStorage.getItem(SIZE)) ?? "duel",
    () => "duel" as const,
  );
