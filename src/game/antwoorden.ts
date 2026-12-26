import { VRAGEN } from "./vragen";

export type Antwoord = { id: number; label: string; punten: 1 | 2 | 3; vormen: string[] };

/** Maakt invoer vergelijkbaar: kleine letters, zonder accenten, leestekens, spaties en lidwoord. */
export function plat(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/^(een|de|het)\s+/, "")
    .replace(/&/g, "en")
    .replace(/[^a-z0-9]/g, "");
}

const INDEX = new Map(
  VRAGEN.map((v) => {
    const lijst: Antwoord[] = [];
    const gezien = new Set<string>();
    v.antwoorden.forEach((groep, g) => {
      for (const deel of groep.split(",")) {
        const vormen = deel.split("=").map((x) => x.trim()).filter(Boolean);
        if (!vormen.length || gezien.has(plat(vormen[0]))) continue;
        vormen.forEach((f) => gezien.add(plat(f)));
        lijst.push({ id: lijst.length, label: vormen[0], punten: (g + 1) as 1 | 2 | 3, vormen: vormen.map(plat) });
      }
    });
    return [v.id, { ...v, lijst }] as const;
  }),
);

export const vraagIds = [...INDEX.keys()];
export const getVraag = (id: string) => INDEX.get(id)!;

/** Hooguit één toevoeging, weglating, vervanging of verwisseling van buren. */
function bijnaGelijk(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const ra = a.slice(i);
  const rb = b.slice(i);
  return (
    ra.slice(1) === rb.slice(1) ||
    ra === rb.slice(1) ||
    ra.slice(1) === rb ||
    (ra.length > 1 && ra[0] === rb[1] && ra[1] === rb[0] && ra.slice(2) === rb.slice(2))
  );
}

/** Zoekt het antwoord; één typfout mag vanaf 5 letters, als maar één antwoord past. */
export function zoekAntwoord(vraagId: string, invoer: string): Antwoord | null {
  const p = plat(invoer);
  if (!p) return null;
  const { lijst } = getVraag(vraagId);
  const exact = lijst.find((a) => a.vormen.includes(p));
  if (exact) return exact;
  if (p.length < 5) return null;
  const bijna = lijst.filter((a) => a.vormen.some((f) => f.length >= 5 && bijnaGelijk(p, f)));
  return bijna.length === 1 ? bijna[0] : null;
}
