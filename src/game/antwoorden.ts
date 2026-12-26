import type { Thema } from "./themas";
import { VRAGEN } from "./vragen";
import { FILMVRAGEN } from "./vragen-film";
import { GAMEVRAGEN } from "./vragen-games";
import { MUZIEKVRAGEN } from "./vragen-muziek";

const PER_THEMA = { nederland: VRAGEN, games: GAMEVRAGEN, film: FILMVRAGEN, muziek: MUZIEKVRAGEN } satisfies Record<Thema, unknown>;

export type Antwoord = { id: number; label: string; punten: 1 | 2 | 3; vormen: string[] };

/** Maakt invoer vergelijkbaar: kleine letters, zonder accenten, leestekens, spaties en lidwoord. */
export function plat(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/^(een|de|het|the)\s+/, "")
    .replace(/&/g, "en")
    .replace(/[^a-z0-9]/g, "");
}

const INDEX = new Map(
  Object.values(PER_THEMA).flat().map((v) => {
    const lijst: Antwoord[] = [];
    const gezien = new Set<string>();
    v.antwoorden.forEach((groep, g) => {
      for (const deel of groep.split(",")) {
        const vormen = deel.split("=").map((x) => x.trim()).filter(Boolean);
        if (!vormen.length || gezien.has(plat(vormen[0]))) continue;
        // Een schrijfwijze hoort bij het eerste antwoord dat hem gebruikt.
        const vrij = vormen.map(plat).filter((f) => f && !gezien.has(f));
        vrij.forEach((f) => gezien.add(f));
        lijst.push({ id: lijst.length, label: vormen[0], punten: (g + 1) as 1 | 2 | 3, vormen: vrij });
      }
    });
    return [v.id, { ...v, lijst }] as const;
  }),
);

export const vraagIds = (t: Thema): string[] => PER_THEMA[t].map((v) => v.id);
export const alleVraagIds = [...INDEX.keys()];
export const getVraag = (id: string) => INDEX.get(id)!;

/** Aantal typfouten tussen twee woorden; twee verwisselde buren tellen als één. */
function afstand(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}
const cijfers = (s: string) => s.replace(/\D/g, "");

/**
 * Zoekt het antwoord. Vanaf 5 letters mag er één typfout in zitten, vanaf 9 letters twee,
 * als er één beste kandidaat is. Cijfers moeten altijd kloppen (Frozen 2 is geen Frozen 3).
 */
export function zoekAntwoord(vraagId: string, invoer: string): Antwoord | null {
  const p = plat(invoer);
  if (!p) return null;
  const { lijst } = getVraag(vraagId);
  const exact = lijst.find((a) => a.vormen.includes(p));
  if (exact) return exact;
  if (p.length < 5) return null;
  const mag = p.length >= 9 ? 2 : 1;
  let beste: Antwoord[] = [];
  let laagst = mag;
  for (const a of lijst)
    for (const f of a.vormen) {
      if (f.length < 5 || Math.abs(f.length - p.length) > laagst || cijfers(f) !== cijfers(p)) continue;
      const n = afstand(p, f);
      if (n < laagst) [beste, laagst] = [[a], n];
      else if (n === laagst && !beste.includes(a)) beste.push(a);
    }
  return beste.length === 1 ? beste[0] : null;
}
