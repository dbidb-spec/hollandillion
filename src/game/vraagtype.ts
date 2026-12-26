/**
 * Antwoorden staan in drie groepen: gewoon (1 punt), minder bekend (2), zeldzaam (3).
 * Scheid antwoorden met een komma; met "=" geef je andere schrijfwijzen op.
 */
export type Vraag = { id: string; tekst: string; antwoorden: [string, string, string] };

/** Maakt uit één grote lijst extra vragen per beginletter, als er genoeg antwoorden zijn. */
export function metLetters(id: string, tekst: string, bron: Vraag["antwoorden"], minimaal = 12): Vraag[] {
  const begin = (deel: string) => deel.split("=")[0].trim().replace(/^the /i, "").normalize("NFD")[0].toUpperCase();
  const groepen = bron.map((g) => g.split(",").filter((d) => d.trim()));
  return [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].flatMap((l) => {
    const per = groepen.map((g) => g.filter((d) => begin(d) === l));
    if (per.flat().length < minimaal) return [];
    const uitleg = per.flat().some((d) => /^the /i.test(d.trim())) ? ` ${l} ("The" telt niet mee)` : ` ${l}`;
    return [{ id: `${id}-${l.toLowerCase()}`, tekst: tekst + uitleg, antwoorden: per.map((g) => g.join(",")) as Vraag["antwoorden"] }];
  });
}
