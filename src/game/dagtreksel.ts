/**
 * De dagelijkse ronde: elke dag dezelfde vragen voor iedereen. Er wordt niets opgeslagen:
 * de vragen volgen uit de naam van de reeks ("dag-games-2026-12-26" of "oefen-film-1a2b3c4d").
 */
import { DAG_VRAGEN } from "./constants";
import { isThema, type Thema } from "./themas";
import { getVraag, vraagIds, zoekAntwoord } from "./antwoorden";

export const vandaag = (nu = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Amsterdam" }).format(nu);

export function geldigeReeks(reeks: string): boolean {
  const m = /^(dag|oefen)-([a-z]+)-(.+)$/.exec(reeks);
  if (!m || !isThema(m[2])) return false;
  if (m[1] === "oefen") return /^[a-f0-9]{8}$/.test(m[3]);
  // Morgen verklappen we niet.
  return /^\d{4}-\d{2}-\d{2}$/.test(m[3]) && !Number.isNaN(Date.parse(m[3])) && m[3] >= "2026-01-01" && m[3] <= vandaag();
}

/** Voorspelbaar schudden op basis van een tekst. */
function schud<T>(lijst: readonly T[], zaad: string): T[] {
  let h = 2166136261;
  for (const c of zaad) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const uit = [...lijst];
  for (let i = uit.length - 1; i > 0; i--) {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const j = ((t ^ (t >>> 14)) >>> 0) % (i + 1);
    [uit[i], uit[j]] = [uit[j], uit[i]];
  }
  return uit;
}

const LETTERVRAAG = /-[a-z]$/;
/** Na zoveel dagen begint de lijst opnieuw, in een andere volgorde. */
export function dagenPerRonde(t: Thema): number {
  const letters = vraagIds(t).filter((id) => LETTERVRAAG.test(id)).length;
  const gewoon = vraagIds(t).length - letters;
  return letters ? Math.min(Math.floor(gewoon / (DAG_VRAGEN - 2)), Math.floor(letters / 2)) : Math.floor(gewoon / DAG_VRAGEN);
}

export function vragenVan(reeks: string): string[] {
  const [soort, thema, ...rest] = reeks.split("-");
  const ids = vraagIds(thema as Thema);
  // Vragen als "begint met de letter S" lijken op elkaar: hooguit twee per keer.
  const gewoon = ids.filter((id) => !LETTERVRAAG.test(id));
  const letters = ids.filter((id) => LETTERVRAAG.test(id));
  const perDag = letters.length ? 2 : 0;
  const kies = (zaad: string, plek: number) => {
    const g = DAG_VRAGEN - perDag;
    const set = [...schud(gewoon, zaad).slice(plek * g, (plek + 1) * g), ...schud(letters, zaad).slice(plek * perDag, (plek + 1) * perDag)];
    return perDag ? schud(set, `${zaad}-${plek}`) : set;
  };
  if (soort === "oefen") return kies(reeks, 0);
  // Eerst zo veel mogelijk vragen een keer langs, dan pas opnieuw schudden.
  const dag = Math.floor(Date.parse(rest.join("-")) / 86_400_000);
  const dagen = dagenPerRonde(thema as Thema);
  const ronde = Math.floor(dag / dagen);
  return kies(thema === "nederland" ? `ronde-${ronde}` : `ronde-${thema}-${ronde}`, dag % dagen);
}
export const vraagVan = (reeks: string, index: number) => getVraag(vragenVan(reeks)[index]);

export function controleer(reeks: string, index: number, invoer: string) {
  const a = zoekAntwoord(vragenVan(reeks)[index], invoer);
  return a ? { ok: true as const, label: a.label, soort: a.punten } : { ok: false as const, error: "fout" };
}
export const voorbeelden = (reeks: string, index: number) =>
  schud(vraagVan(reeks, index).lijst.filter((a) => a.punten === 3), `${reeks}-${index}`).slice(0, 4).map((a) => a.label);
