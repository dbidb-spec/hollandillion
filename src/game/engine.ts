/**
 * Alle spelregels, zonder netwerk of opslag. Kamers zijn gewone JSON-objecten;
 * tick() haalt een kamer bij tot `now`, dus er is geen achtergrondproces nodig.
 */
import { MAX_LIVES, MAX_PLAYERS, MIN_PLAYERS, POINTS_PER_LIFE, QUICK_PLAY_TABLES, START_LIVES, type QueueSize } from "./constants";
import { THEMA, type Thema } from "./themas";
import { FIGUREN, KLEUREN } from "./personages";
import { getVraag, vraagIds, zoekAntwoord } from "./antwoorden";

export type Player = {
  id: string; key: string; name: string; figuur: string; bot: boolean; spectator: boolean; left: boolean;
  lives: number; points: number; rating: number; delta: number | null; lastSeen: number;
};
export type Phase = "lobby" | "playing" | "pause" | "finished";
export type Room = {
  code: string; thema: Thema; isPrivate: boolean; queue: QueueSize | null; rated: boolean; maxPlayers: number;
  createdAt: number; hostId: string; nextId: number; phase: Phase; players: Player[];
  startAt: number | null; round: number; questionId: string | null; usedQuestions: string[];
  usedAnswers: { id: number; by: string }[]; holderId: string | null; roundAt: number; boilAt: number; passes: number;
  botAt: number; pauseUntil: number; message: string; out: string[]; winnerId: string | null; settled: boolean;
};
export type ActionResult = { ok: true } | { ok: false; error: string };

const LOBBY_TIMEOUT = 15_000;
const GAME_TIMEOUT = 30_000;
const PAUSE_MS = 4_000;
const MAX_RONDE_MS = 30_000;
const BOT_FILL_MS = 12_000;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const fail = (error: string): ActionResult => ({ ok: false, error });
const BOTNAMEN = ["Bot Theo", "Bot Kaatje", "Bot Sjors", "Bot Miep", "Bot Joop", "Bot Truus", "Bot Henk", "Bot Bep", "Bot Kees", "Bot Ria"];

export function newRoom(code: string, now: number, o: { thema: Thema; isPrivate?: boolean; queue?: QueueSize; rated?: boolean }): Room {
  return {
    code, thema: o.thema, isPrivate: !!o.isPrivate, queue: o.queue ?? null, rated: !!o.rated,
    maxPlayers: o.queue ? QUICK_PLAY_TABLES[o.queue].max : MAX_PLAYERS,
    createdAt: now, hostId: "", nextId: 1, phase: "lobby", players: [], startAt: null, round: 0, questionId: null,
    usedQuestions: [], usedAnswers: [], holderId: null, roundAt: 0, boilAt: 0, passes: 0, botAt: 0, pauseUntil: 0,
    message: "", out: [], winnerId: null, settled: false,
  };
}

export const seated = (r: Room) => r.players.filter((p) => !p.spectator);
export const alive = (r: Room) => seated(r).filter((p) => p.lives > 0 && !p.left);
const inGame = (r: Room) => r.phase === "playing" || r.phase === "pause";

export function addPlayer(r: Room, o: { key: string; name: string; figuur: string; rating: number; bot?: boolean }, now: number): ActionResult {
  const old = r.players.find((p) => p.key === o.key);
  if (old) {
    old.left = false;
    old.lastSeen = now;
    if (r.phase === "lobby") Object.assign(old, { name: o.name, figuur: o.figuur });
    return { ok: true };
  }
  const spectator = r.phase !== "lobby";
  if (!spectator && seated(r).length >= r.maxPlayers) return fail("full");
  if (r.players.length >= 40) return fail("full");
  const p: Player = {
    id: `p${r.nextId++}`, key: o.key, name: o.name, figuur: o.figuur, bot: !!o.bot, spectator, left: false,
    lives: START_LIVES, points: 0, rating: o.rating, delta: null, lastSeen: now,
  };
  r.players.push(p);
  if (!r.hostId && !p.bot) r.hostId = p.id;
  return { ok: true };
}

export function addBot(r: Room, now: number): ActionResult {
  if (r.phase !== "lobby" || r.rated) return fail("nietnu");
  const naam = BOTNAMEN.find((n) => !r.players.some((p) => p.name === n)) ?? "Bot";
  const vrij = FIGUREN.filter((f) => !r.players.some((p) => p.figuur.startsWith(f)));
  const figuur = `${pick(vrij.length ? vrij : [...FIGUREN])}-${Math.floor(Math.random() * KLEUREN.length)}`;
  return addPlayer(r, { key: `bot:${r.nextId}`, name: naam, figuur, rating: 0, bot: true }, now);
}

export function removePlayer(r: Room, id: string, now: number) {
  const p = r.players.find((x) => x.id === id);
  if (!p) return;
  if (inGame(r) && !p.spectator) {
    p.left = true;
    if (p.lives > 0) {
      const volgende = nextAlive(r, p.id);
      p.lives = 0;
      r.out.push(p.id);
      if (alive(r).length <= 1) finish(r);
      else if (r.phase === "playing" && r.holderId === p.id) giveTo(r, volgende, now);
    }
  } else if (r.phase === "finished" && !p.spectator) p.left = true;
  else r.players = r.players.filter((x) => x.id !== id);
  if (r.hostId === id) r.hostId = r.players.find((x) => !x.bot && !x.left)?.id ?? "";
}

function nextAlive(r: Room, fromId: string): Player {
  const all = seated(r);
  const i = all.findIndex((p) => p.id === fromId);
  for (let k = 1; k <= all.length; k++) {
    const p = all[(i + k) % all.length];
    if (p.lives > 0 && !p.left) return p;
  }
  return all[i];
}

export function start(r: Room, now: number): ActionResult {
  if (r.phase !== "lobby") return fail("nietnu");
  if (seated(r).length < MIN_PLAYERS) return fail("weinig");
  for (const p of seated(r)) Object.assign(p, { lives: START_LIVES, points: 0, delta: null });
  Object.assign(r, { round: 0, out: [], winnerId: null, settled: false, message: "", startAt: null });
  newRound(r, pick(seated(r)), now);
  return { ok: true };
}

function newRound(r: Room, holder: Player, now: number) {
  const ids = vraagIds(r.thema);
  if (r.usedQuestions.length >= ids.length) r.usedQuestions = [];
  const id = pick(ids.filter((v) => !r.usedQuestions.includes(v)));
  r.usedQuestions.push(id);
  r.questionId = id;
  r.usedAnswers = [];
  r.round++;
  r.passes = 0;
  r.phase = "playing";
  // De ketel kookt elke ronde wat sneller over.
  r.roundAt = now;
  r.boilAt = now + rand(14_000, MAX_RONDE_MS) * tempo(r);
  giveTo(r, holder, now);
}

const tempo = (r: Room) => Math.max(0.5, 1 - (r.round - 1) * 0.05);
/** Hoe ver het voorwerp is opgezwollen (0 tot 1). Hangt alleen af van de verstreken tijd en verklapt het echte moment dus niet. */
export const druk = (r: Room, now: number) => Math.min(1, Math.max(0, (now - r.roundAt) / (MAX_RONDE_MS * tempo(r))));

function giveTo(r: Room, p: Player, now: number) {
  r.holderId = p.id;
  // Wie de ketel krijgt, heeft altijd even tijd; die marge krimpt per keer doorgeven.
  r.boilAt = Math.max(r.boilAt, now + Math.max(2_500, 7_000 - r.passes * 400));
  r.botAt = p.bot ? now + rand(1_500, 6_000) : 0;
}

export function answer(r: Room, playerId: string, raw: string, now: number): ActionResult & { points?: number } {
  if (r.phase !== "playing" || !r.questionId || r.holderId !== playerId) return fail("beurt");
  const p = r.players.find((x) => x.id === playerId)!;
  const a = zoekAntwoord(r.questionId, raw);
  if (!a) return fail("fout");
  if (r.usedAnswers.some((u) => u.id === a.id)) return fail("gebruikt");
  r.usedAnswers.push({ id: a.id, by: p.id });
  p.points += a.punten;
  r.message = `${p.name}: ${a.label} (+${a.punten})`;
  if (p.points >= POINTS_PER_LIFE) {
    if (p.lives < MAX_LIVES) {
      p.lives++;
      r.message += ` en een extra ${THEMA[r.thema].leven}!`;
    }
    p.points -= POINTS_PER_LIFE;
  }
  r.passes++;
  const next = nextAlive(r, p.id);
  if (r.usedAnswers.length >= getVraag(r.questionId).lijst.length) {
    r.message = "Alle antwoorden zijn genoemd! Nieuwe vraag.";
    newRound(r, next, now);
  } else giveTo(r, next, now);
  return { ok: true, points: a.punten };
}

function boil(r: Room, now: number) {
  const p = r.players.find((x) => x.id === r.holderId)!;
  p.lives--;
  r.message = `${THEMA[r.thema].mis} ${p.name}!`;
  if (p.lives <= 0) {
    r.out.push(p.id);
    r.message += " Die ligt eruit.";
  }
  if (alive(r).length <= 1) return finish(r);
  r.phase = "pause";
  r.pauseUntil = now + PAUSE_MS;
}

function finish(r: Room) {
  r.phase = "finished";
  r.winnerId = alive(r)[0]?.id ?? null;
  r.holderId = null;
}

/** Eindstand, winnaar eerst. */
export const ranking = (r: Room): string[] => [...(r.winnerId ? [r.winnerId] : []), ...[...r.out].reverse()];

export function backToLobby(r: Room): ActionResult {
  if (r.phase !== "finished" || r.queue) return fail("nietnu");
  r.players = r.players.filter((p) => !p.left);
  r.players.forEach((p, i) => Object.assign(p, { spectator: i >= r.maxPlayers, lives: START_LIVES, points: 0, delta: null }));
  Object.assign(r, { phase: "lobby", questionId: null, usedAnswers: [], message: "", winnerId: null, out: [] });
  return { ok: true };
}

export function tick(r: Room, now: number) {
  const limit = r.phase === "lobby" ? LOBBY_TIMEOUT : GAME_TIMEOUT;
  for (const p of [...r.players]) if (!p.bot && !p.left && now - p.lastSeen > limit) removePlayer(r, p.id, now);

  if (r.phase === "lobby" && r.queue) {
    const { min, max } = QUICK_PLAY_TABLES[r.queue];
    if (!r.rated && r.hostId && now - r.createdAt > BOT_FILL_MS) while (seated(r).length < min) addBot(r, now);
    const n = seated(r).length;
    if (n < min) r.startAt = null;
    else {
      const t = now + (n >= max ? 3_000 : 10_000);
      r.startAt = r.startAt === null ? t : n >= max ? Math.min(r.startAt, t) : r.startAt;
      if (now >= r.startAt) start(r, now);
    }
  }
  if (r.phase === "pause" && now >= r.pauseUntil) newRound(r, nextAlive(r, r.holderId!), now);
  if (r.phase === "playing") {
    if (r.botAt && now >= r.botAt && r.botAt < r.boilAt) {
      const vrij = getVraag(r.questionId!).lijst.filter((a) => !r.usedAnswers.some((u) => u.id === a.id));
      const gewoon = vrij.filter((a) => a.punten === 1);
      if (Math.random() < 0.8) answer(r, r.holderId!, pick(gewoon.length && Math.random() < 0.7 ? gewoon : vrij).label, now);
      else r.botAt = now + rand(2_000, 5_000);
    } else if (now >= r.boilAt) boil(r, now);
  }
}

/** Elo, paarsgewijs verdeeld over alle tegenstanders. Invoer: winnaar eerst. */
export function eloDeltas(ratings: number[]): number[] {
  const k = 32 / Math.max(1, ratings.length - 1);
  return ratings.map((a, i) =>
    Math.round(ratings.reduce((s, b, j) => (i === j ? s : s + k * ((i < j ? 1 : 0) - 1 / (1 + 10 ** ((b - a) / 400)))), 0)),
  );
}
