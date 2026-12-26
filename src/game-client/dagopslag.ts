/** Voortgang en statistieken van Het Dagtreksel, bewaard in deze browser. */
export type Uitslag = { label: string; soort: 1 | 2 | 3; punten: number } | null;
export type Spel = { reeks: string; uitslagen: Uitslag[]; deadline: number | null };
export type Stand = { gespeeld: number; reeks: number; beste: number; laatste: string };

const SPEL = "ketelkoorts:dagtreksel";
const STAND = "ketelkoorts:dagstand";
export const LEEG: Stand = { gespeeld: 0, reeks: 0, beste: 0, laatste: "" };

function lees<T>(k: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(k) ?? "null");
  } catch {
    return null;
  }
}
export const leesSpel = () => lees<Spel>(SPEL);
export const bewaarSpel = (s: Spel) => localStorage.setItem(SPEL, JSON.stringify(s));
export const leesStand = () => lees<Stand>(STAND) ?? LEEG;
export const totaal = (u: Uitslag[]) => u.reduce((n, x) => n + (x?.punten ?? 0), 0);

export function telMee(datum: string, punten: number): Stand {
  const s = leesStand();
  if (s.laatste === datum) return s;
  const gisteren = new Date(Date.parse(datum) - 86_400_000).toISOString().slice(0, 10);
  const nieuw = {
    gespeeld: s.gespeeld + 1, reeks: s.laatste === gisteren ? s.reeks + 1 : 1, beste: Math.max(s.beste, punten), laatste: datum,
  };
  localStorage.setItem(STAND, JSON.stringify(nieuw));
  return nieuw;
}
