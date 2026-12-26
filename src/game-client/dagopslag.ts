import type { Thema } from "@/game/themas";

/** Voortgang en statistieken van de dagelijkse ronde per wereld, bewaard in deze browser. */
export type Uitslag = { label: string; soort: 1 | 2 | 3; punten: number } | null;
export type Spel = { reeks: string; uitslagen: Uitslag[]; deadline: number | null };
export type Stand = { gespeeld: number; reeks: number; beste: number; laatste: string };

const spelSleutel = (t: Thema) => (t === "nederland" ? "ketelkoorts:dagtreksel" : `ketelkoorts:dag:${t}`);
const standSleutel = (t: Thema) => (t === "nederland" ? "ketelkoorts:dagstand" : `ketelkoorts:stand:${t}`);
export const LEEG: Stand = { gespeeld: 0, reeks: 0, beste: 0, laatste: "" };

function lees<T>(k: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "null");
  } catch {
    return null;
  }
}
export const leesSpel = (t: Thema) => lees<Spel>(spelSleutel(t));
export const bewaarSpel = (t: Thema, s: Spel) => localStorage.setItem(spelSleutel(t), JSON.stringify(s));
export const leesStand = (t: Thema) => lees<Stand>(standSleutel(t)) ?? LEEG;
export const totaal = (u: Uitslag[]) => u.reduce((n, x) => n + (x?.punten ?? 0), 0);

export function telMee(t: Thema, datum: string, punten: number): Stand {
  const s = leesStand(t);
  if (s.laatste === datum) return s;
  const gisteren = new Date(Date.parse(datum) - 86_400_000).toISOString().slice(0, 10);
  const nieuw = {
    gespeeld: s.gespeeld + 1, reeks: s.laatste === gisteren ? s.reeks + 1 : 1, beste: Math.max(s.beste, punten), laatste: datum,
  };
  localStorage.setItem(standSleutel(t), JSON.stringify(nieuw));
  return nieuw;
}
