/** Personages die spelers kunnen kiezen. Bewaard als "naam-kleurnummer"; de tekeningen staan in components/personage.tsx. */
export const FIGUREN = ["kogelvis", "kat", "kikker", "eend", "koe", "vos", "uil", "konijn", "octopus", "spook", "cactus", "draak"] as const;
export type Figuur = (typeof FIGUREN)[number];
export const KLEUREN = [
  { naam: "oranje", hex: "#ff8a2b" }, { naam: "geel", hex: "#ffcf3f" }, { naam: "groen", hex: "#58bf74" }, { naam: "turquoise", hex: "#35c3bb" },
  { naam: "blauw", hex: "#5b96f5" }, { naam: "paars", hex: "#9b7bf0" }, { naam: "roze", hex: "#f673b4" }, { naam: "rood", hex: "#ee5a5a" },
] as const;

export function leesPersonage(s: unknown): { figuur: Figuur; kleur: number } | null {
  const [f, k] = typeof s === "string" ? s.split("-") : [];
  const figuur = FIGUREN.find((x) => x === f);
  return figuur && /^[0-7]$/.test(k ?? "") ? { figuur, kleur: Number(k) } : null;
}
export const willekeurig = () => `${FIGUREN[Math.floor(Math.random() * FIGUREN.length)]}-${Math.floor(Math.random() * KLEUREN.length)}`;
