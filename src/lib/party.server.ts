/** Koppelt verzoeken aan de spelregels. Elke wijziging is lezen, rekenen, bewaren; bij een botsing opnieuw. */
import { QUICK_PLAY_TABLES, POINTS_PER_LIFE, type QueueSize } from "@/game/constants";
import { getVraag } from "@/game/antwoorden";
import type { Thema } from "@/game/themas";
import * as E from "@/game/engine";
import { getStore, type Result } from "./store.server";

export type Wie = { name: string; figuur: string };
const SEEN_MS = 4_000;
const NOT_FOUND = { ok: false as const, error: "notfound" };

export const ratingOf = async (key: string) => (await getStore()).rating(key);

function settle(r: E.Room): Result[] {
  if (r.phase !== "finished" || r.settled) return [];
  r.settled = true;
  if (!r.rated) return [];
  const ps = E.ranking(r).map((id) => r.players.find((p) => p.id === id)!);
  const deltas = E.eloDeltas(ps.map((p) => p.rating));
  return ps.map((p, i) => {
    const rating = Math.max(100, p.rating + deltas[i]);
    p.delta = rating - p.rating;
    p.rating = rating;
    return { key: p.key, delta: p.delta, win: i === 0 ? 1 : 0 };
  });
}

async function mutate<T>(code: string, fn: (r: E.Room, now: number) => T): Promise<T | typeof NOT_FOUND> {
  const store = await getStore();
  for (let i = 0; i < 12; i++) {
    const s = await store.get(code);
    if (!s) return NOT_FOUND;
    const before = JSON.stringify(s.room);
    const now = Date.now();
    E.tick(s.room, now);
    const out = fn(s.room, now);
    const results = settle(s.room);
    if (JSON.stringify(s.room) === before || (await store.save(s, results))) return out;
    await new Promise((ok) => setTimeout(ok, Math.random() * 25 * (i + 1)));
  }
  throw new Error("Kamer is te druk");
}

const member = (r: E.Room, key: string) => r.players.find((p) => p.key === key && !p.left);
/** Niet bij elk verzoek bewaren, dat scheelt veel databaseverkeer. */
function touch(p: E.Player, now: number) {
  if (now - p.lastSeen > SEEN_MS) p.lastSeen = now;
}

async function openRoom(o: Parameters<typeof E.newRoom>[2], key: string, wie: Wie, rating: number) {
  await (await getStore()).clean();
  for (;;) {
    const letters = crypto.getRandomValues(new Uint32Array(4));
    const r = E.newRoom(Array.from(letters, (n) => "ABCDEFGHJKLMNPRSTUVWXYZ"[n % 23]).join(""), Date.now(), o);
    E.addPlayer(r, { key, ...wie, rating }, Date.now());
    if (await (await getStore()).insert(r)) return r;
  }
}
const enter = (code: string, key: string, wie: Wie, rating: number) =>
  mutate(code, (r, now) => {
    const res = E.addPlayer(r, { key, ...wie, rating }, now);
    return res.ok ? { ok: true as const, code } : res;
  });

export async function create(key: string, wie: Wie, thema: Thema, isPrivate: boolean) {
  const r = await openRoom({ thema, isPrivate }, key, wie, (await ratingOf(key)).rating);
  return { ok: true as const, code: r.code };
}
export const join = async (key: string, wie: Wie, code: string) => enter(code, key, wie, (await ratingOf(key)).rating);

/** Kamers zoals ze nu zijn; het bijwerken zelf gebeurt door de spelers in die kamer. */
async function current() {
  const rooms = await (await getStore()).list();
  for (const r of rooms) E.tick(r, Date.now());
  return rooms.filter((r) => r.players.some((p) => !p.bot && !p.left));
}

export async function quick(key: string, wie: Wie, thema: Thema, size: QueueSize, rated: boolean) {
  const mine = (await ratingOf(key)).rating;
  const gap = (r: E.Room) => {
    const s = E.seated(r);
    return Math.abs(s.reduce((n, p) => n + p.rating, 0) / s.length - mine);
  };
  const find = async () =>
    (await current())
      .filter((x) => x.thema === thema && x.queue === size && x.rated === rated && x.phase === "lobby")
      .filter((x) => E.seated(x).length < QUICK_PLAY_TABLES[size].max || member(x, key))
      // Hoe langer een tafel wacht, hoe groter het ratingverschil mag zijn.
      .filter((x) => !rated || gap(x) <= 200 + (Date.now() - x.createdAt) / 100)
      .sort((a, b) => (rated ? gap(a) - gap(b) : 0) || a.createdAt - b.createdAt || a.code.localeCompare(b.code));
  const tryEnter = async (rooms: E.Room[]) => {
    for (const r of rooms) {
      const res = await enter(r.code, key, wie, mine);
      if (!res.ok) continue;
      // Begon het spel net voordat we binnenkwamen, dan zijn we kijker: zoek verder.
      const s = await (await getStore()).get(r.code);
      if (s && s.room.players.some((p) => p.key === key && !p.spectator)) return res;
      await act(key, r.code, "leave");
    }
    return null;
  };
  const found = await tryEnter(await find());
  if (found) return found;
  const own = await openRoom({ thema, queue: size, rated }, key, wie, mine);
  // Openden twee spelers tegelijk een tafel, dan verhuist de jongste naar de oudste.
  const older = (await find()).filter(
    (x) => x.code !== own.code && (x.createdAt < own.createdAt || (x.createdAt === own.createdAt && x.code < own.code)),
  );
  const moved = await tryEnter(older);
  if (moved) await act(key, own.code, "leave");
  return moved ?? { ok: true as const, code: own.code };
}

export async function list() {
  return (await current())
    .filter((r) => !r.isPrivate && r.phase !== "finished")
    // Wachtende gewaardeerde tafels niet tonen, anders omzeil je de koppeling op rating.
    .filter((r) => !(r.rated && r.phase === "lobby"))
    .map((r) => ({
      code: r.code, thema: r.thema, host: r.players.find((p) => p.id === r.hostId)?.name ?? "", players: E.seated(r).length,
      maxPlayers: r.maxPlayers, phase: r.phase, queue: r.queue, rated: r.rated,
    }));
}

/** Wat een speler mag zien: nooit de sleutels van anderen of het moment van overkoken. */
export async function view(key: string, code: string) {
  let room: E.Room | null = null;
  await mutate(code, (r, now) => {
    const me = member(r, key);
    if (me) touch(me, now);
    room = r;
  });
  const r = room as E.Room | null;
  if (!r) return NOT_FOUND;
  const me = member(r, key);
  const q = r.questionId ? getVraag(r.questionId) : null;
  const last = r.usedAnswers.at(-1);
  return {
    ok: true as const, code: r.code, thema: r.thema, phase: r.phase, isPrivate: r.isPrivate, queue: r.queue, rated: r.rated,
    maxPlayers: r.maxPlayers, hostId: r.hostId, meId: me?.id ?? null, round: r.round, message: r.message,
    holderId: r.holderId, druk: r.phase === "playing" ? E.druk(r, Date.now()) : 0, winnerId: r.winnerId, ranking: r.phase === "finished" ? E.ranking(r) : [],
    startsIn: r.startAt ? Math.max(0, Math.ceil((r.startAt - Date.now()) / 1000)) : null,
    question: q?.tekst ?? null, pointsPerLife: POINTS_PER_LIFE,
    used: q ? r.usedAnswers.map((u) => ({ label: q.lijst[u.id].label, points: q.lijst[u.id].punten })) : [],
    laatste: q && last ? { nr: r.usedAnswers.length, by: last.by, label: q.lijst[last.id].label, punten: q.lijst[last.id].punten } : null,
    missed: q && r.phase === "pause"
      ? q.lijst.filter((a) => !r.usedAnswers.some((u) => u.id === a.id)).slice(-5).map((a) => a.label) : [],
    players: r.players.filter((p) => !p.left || !p.spectator).map((p) => ({
      id: p.id, name: p.name, figuur: p.figuur, bot: p.bot, spectator: p.spectator, left: p.left, lives: p.lives,
      points: p.points, rating: p.rating, delta: p.delta,
    })),
  };
}

export type RoomAction = "start" | "bot" | "kick" | "again" | "leave";
export const act = (key: string, code: string, action: RoomAction, target?: string) =>
  mutate(code, (r, now): E.ActionResult => {
    const me = member(r, key);
    if (!me) return NOT_FOUND;
    touch(me, now);
    if (action === "leave") {
      E.removePlayer(r, me.id, now);
      return { ok: true };
    }
    if (r.hostId !== me.id || r.queue) return { ok: false, error: "host" };
    if (action === "start") return E.start(r, now);
    if (action === "bot") return E.addBot(r, now);
    if (action === "again") return E.backToLobby(r);
    if (r.phase !== "lobby" || !target || target === me.id) return { ok: false, error: "nietnu" };
    E.removePlayer(r, target, now);
    return { ok: true };
  });
export const reply = (key: string, code: string, text: string) =>
  mutate(code, (r, now): E.ActionResult => {
    const me = member(r, key);
    if (!me) return NOT_FOUND;
    touch(me, now);
    return E.answer(r, me.id, text, now);
  });
