/**
 * Het Dagtreksel: elke dag dezelfde vragen voor iedereen. Er wordt niets opgeslagen:
 * de vragen volgen uit de naam van de reeks ("dag-2026-12-26" of "oefen-1a2b3c4d").
 */
import { DAG_VRAGEN } from "./constants";
import { getVraag, vraagIds, zoekAntwoord } from "./antwoorden";

export const vandaag = (nu = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Amsterdam" }).format(nu);

export function geldigeReeks(reeks: string): boolean {
  if (/^oefen-[a-f0-9]{8}$/.test(reeks)) return true;
  const d = /^dag-(\d{4}-\d{2}-\d{2})$/.exec(reeks)?.[1];
  // Morgen verklappen we niet.
  return !!d && !Number.isNaN(Date.parse(d)) && d >= "2026-01-01" && d <= vandaag();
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

export function vragenVan(reeks: string): string[] {
  if (reeks.startsWith("oefen-")) return schud(vraagIds, reeks).slice(0, DAG_VRAGEN);
  // Eerst alle vragen een keer langs, dan pas opnieuw schudden.
  const dag = Math.floor(Date.parse(reeks.slice(4)) / 86_400_000);
  const dagenPerRonde = Math.floor(vraagIds.length / DAG_VRAGEN);
  const plek = (dag % dagenPerRonde) * DAG_VRAGEN;
  return schud(vraagIds, `ronde-${Math.floor(dag / dagenPerRonde)}`).slice(plek, plek + DAG_VRAGEN);
}
export const vraagVan = (reeks: string, index: number) => getVraag(vragenVan(reeks)[index]);

export function controleer(reeks: string, index: number, invoer: string) {
  const a = zoekAntwoord(vragenVan(reeks)[index], invoer);
  return a ? { ok: true as const, label: a.label, soort: a.punten } : { ok: false as const, error: "fout" };
}
export const voorbeelden = (reeks: string, index: number) =>
  schud(vraagVan(reeks, index).lijst.filter((a) => a.punten === 3), `${reeks}-${index}`).slice(0, 4).map((a) => a.label);
