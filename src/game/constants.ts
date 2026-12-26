export const MAX_NAME_LENGTH = 16;
export const ROOM_CODE_LENGTH = 4;
export const MAX_PLAYERS = 10;
export const MIN_PLAYERS = 2;
export const START_LIVES = 3;
export const MAX_LIVES = 5;
/** Zoveel punten leveren een extra hart op. */
export const POINTS_PER_LIFE = 10;
export const MAX_ANSWER_LENGTH = 60;
export const START_RATING = 1000;

export const QUICK_PLAY_SIZES = ["duel", "trio", "party", "crowd"] as const;
export type QueueSize = (typeof QUICK_PLAY_SIZES)[number];
export const QUICK_PLAY_TABLES: Record<QueueSize, { label: string; min: number; max: number }> = {
  duel: { label: "Duel", min: 2, max: 2 },
  trio: { label: "Trio", min: 3, max: 3 },
  party: { label: "Feestje", min: 4, max: 6 },
  crowd: { label: "Volle bak", min: 8, max: 10 },
};

/** Geeft de opgeschoonde naam, of null als hij niet mag. */
export function normalizeName(raw: string): string | null {
  const s = raw.normalize("NFC").trim().replace(/\s+/g, " ");
  return s.length >= 2 && s.length <= MAX_NAME_LENGTH && /^[\p{L}\p{N} ]+$/u.test(s) ? s : null;
}

export function normalizeCode(raw: string): string | null {
  const s = raw.trim().toUpperCase();
  return /^[A-Z]{4}$/.test(s) ? s : null;
}

/** Het Dagtreksel */
export const DAG_VRAGEN = 6;
export const DAG_SECONDEN = 30;
/** Punten per zeldzaamheid (gewoon, minder bekend, zeldzaam). */
export const DAG_PUNTEN = { 1: 30, 2: 60, 3: 90 } as const;
/** Extra punten bij een direct antwoord; loopt gelijk op met de klok af. */
export const DAG_BONUS = 10;
export const DAG_MAX = DAG_VRAGEN * (DAG_PUNTEN[3] + DAG_BONUS);
