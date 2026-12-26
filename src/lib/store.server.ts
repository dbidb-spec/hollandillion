/**
 * Opslag. Met SUPABASE_URL en SUPABASE_SERVICE_ROLE_KEY: de database (nodig voor Lovable/serverless).
 * Zonder: lokaal op deze computer. Kamers in het geheugen, ratings in data/ratings.json.
 */
import { START_RATING } from "@/game/constants";
import type { Room } from "@/game/engine";

export type Rating = { rating: number; games: number; wins: number; peak: number };
export type Result = { key: string; delta: number; win: number };
export type Saved = { room: Room; version: number };
export interface Store {
  get(code: string): Promise<Saved | null>;
  /** false als de code al bestaat */
  insert(room: Room): Promise<boolean>;
  /** false als een ander verzoek de kamer intussen wijzigde */
  save(s: Saved, results: Result[]): Promise<boolean>;
  list(): Promise<Room[]>;
  clean(): Promise<void>;
  rating(key: string): Promise<Rating>;
}

const FRESH: Rating = { rating: START_RATING, games: 0, wins: 0, peak: START_RATING };
/** Zolang er iemand is, wordt een kamer elke paar seconden bewaard. Ouder is dus verlaten. */
const STALE_MS = 60_000;

function supabase(url: string, key: string): Store {
  async function call(path: string, init: RequestInit = {}): Promise<Response> {
    const headers: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
    if (key.startsWith("eyJ")) headers.Authorization = `Bearer ${key}`;
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${path}`, { ...init, headers });
    if (!res.ok && res.status !== 409) throw new Error(`Database ${res.status}: ${await res.text()}`);
    return res;
  }
  const since = () => new Date(Date.now() - STALE_MS).toISOString();
  return {
    async get(code) {
      const [row] = await (await call(`ketel_rooms?code=eq.${code}&select=state,version`)).json();
      return row ? { room: row.state, version: row.version } : null;
    },
    async insert(room) {
      const res = await call("ketel_rooms", { method: "POST", body: JSON.stringify({ code: room.code, state: room }) });
      return res.status !== 409;
    },
    async save({ room, version }, results) {
      const body = JSON.stringify({ p_code: room.code, p_version: version, p_state: room, p_results: results });
      return (await call("rpc/ketel_save", { method: "POST", body })).json();
    },
    async list() {
      const rows = await (await call(`ketel_rooms?updated_at=gt.${since()}&select=state&order=updated_at.desc&limit=200`)).json();
      return rows.map((r: { state: Room }) => r.state);
    },
    async clean() {
      await call(`ketel_rooms?updated_at=lt.${since()}`, { method: "DELETE" });
    },
    async rating(k) {
      const [row] = await (await call(`ketel_ratings?key=eq.${k}&select=rating,games,wins,peak`)).json();
      return row ?? FRESH;
    },
  };
}

const FILE = "data/ratings.json";

async function local(): Promise<Store> {
  const fs = await import("node:fs");
  const rooms = new Map<string, { json: string; version: number; at: number }>();
  const ratings = new Map<string, Rating>(
    fs.existsSync(FILE) ? Object.entries(JSON.parse(fs.readFileSync(FILE, "utf8")) as Record<string, Rating>) : [],
  );
  function write() {
    try {
      fs.mkdirSync("data", { recursive: true });
      fs.writeFileSync(`${FILE}.tmp`, JSON.stringify(Object.fromEntries(ratings)));
      fs.renameSync(`${FILE}.tmp`, FILE);
    } catch (e) {
      console.error("Ratings opslaan mislukt", e);
    }
  }
  return {
    async get(code) {
      const r = rooms.get(code);
      return r ? { room: JSON.parse(r.json), version: r.version } : null;
    },
    async insert(room) {
      if (rooms.has(room.code)) return false;
      rooms.set(room.code, { json: JSON.stringify(room), version: 1, at: Date.now() });
      return true;
    },
    async save({ room, version }, results) {
      if (rooms.get(room.code)?.version !== version) return false;
      rooms.set(room.code, { json: JSON.stringify(room), version: version + 1, at: Date.now() });
      for (const { key, delta, win } of results) {
        const o = ratings.get(key) ?? FRESH;
        const rating = Math.max(100, o.rating + delta);
        ratings.set(key, { rating, games: o.games + 1, wins: o.wins + win, peak: Math.max(o.peak, rating) });
      }
      if (results.length) write();
      return true;
    },
    async list() {
      return [...rooms.values()].filter((r) => Date.now() - r.at < STALE_MS).map((r) => JSON.parse(r.json));
    },
    async clean() {
      for (const [code, r] of rooms) if (Date.now() - r.at > STALE_MS) rooms.delete(code);
    },
    rating: async (k) => ratings.get(k) ?? FRESH,
  };
}

// Op globalThis, zodat lokale kamers blijven bestaan als Vite de code herlaadt.
const g = globalThis as unknown as { __ketelStore?: Promise<Store> };
/** Pas bij een verzoek lezen: op serverless zijn de variabelen er soms niet eerder. */
export function getStore(): Promise<Store> {
  if (g.__ketelStore) return g.__ketelStore;
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  return (g.__ketelStore = url && key ? Promise.resolve(supabase(url, key)) : local());
}
