import { createServerFn } from "@tanstack/react-start";
import { DAG_VRAGEN, MAX_ANSWER_LENGTH, QUICK_PLAY_SIZES, normalizeCode, normalizeName, type QueueSize } from "@/game/constants";
import { controleer, voorbeelden, vraagVan, vandaag, geldigeReeks } from "@/game/dagtreksel";
import { leesPersonage } from "@/game/personages";
import { isThema, type Thema } from "@/game/themas";
import * as party from "./party.server";

// De browser is niet te vertrouwen: alles wordt hier opnieuw gecontroleerd.
function bad(): never {
  throw new Error("Ongeldige invoer");
}
const vKey = (k: unknown) => (typeof k === "string" && /^[a-f0-9]{32}$/.test(k) ? k : bad());
const vName = (n: unknown) => (typeof n === "string" && normalizeName(n)) || bad();
const vFiguur = (f: unknown) => (leesPersonage(f) ? (f as string) : bad());
const vCode = (c: unknown) => (typeof c === "string" && normalizeCode(c)) || bad();
const vSize = (s: unknown) => (QUICK_PLAY_SIZES.includes(s as QueueSize) ? (s as QueueSize) : bad());
const vThema = (t: unknown) => (isThema(t) ? t : bad());
const ACTIONS: party.RoomAction[] = ["start", "bot", "kick", "again", "leave"];

export const listRooms = createServerFn({ method: "GET" }).handler(async () => ({ ok: true as const, rooms: await party.list() }));

export const myRating = createServerFn({ method: "POST" })
  .validator((d: { key: string }) => ({ key: vKey(d.key) }))
  .handler(async ({ data }) => ({ ok: true as const, ...(await party.ratingOf(data.key)) }));

export const createRoom = createServerFn({ method: "POST" })
  .validator((d: { key: string; name: string; figuur: string; thema: Thema; isPrivate: boolean }) => ({ thema: vThema(d.thema), key: vKey(d.key), name: vName(d.name), figuur: vFiguur(d.figuur), isPrivate: d.isPrivate === true }))
  .handler(async ({ data }) => party.create(data.key, data, data.thema, data.isPrivate));

export const joinRoom = createServerFn({ method: "POST" })
  .validator((d: { key: string; name: string; figuur: string; code: string }) => ({ key: vKey(d.key), name: vName(d.name), figuur: vFiguur(d.figuur), code: vCode(d.code) }))
  .handler(async ({ data }) => party.join(data.key, data, data.code));

export const quickPlay = createServerFn({ method: "POST" })
  .validator((d: { key: string; name: string; figuur: string; thema: Thema; size: QueueSize; rated: boolean }) => ({
    key: vKey(d.key), name: vName(d.name), figuur: vFiguur(d.figuur), thema: vThema(d.thema), size: vSize(d.size), rated: d.rated === true,
  }))
  .handler(async ({ data }) => party.quick(data.key, data, data.thema, data.size, data.rated));

export const roomState = createServerFn({ method: "POST" })
  .validator((d: { key: string; code: string }) => ({ key: vKey(d.key), code: vCode(d.code) }))
  .handler(async ({ data }) => party.view(data.key, data.code));

export const roomAction = createServerFn({ method: "POST" })
  .validator((d: { key: string; code: string; action: party.RoomAction; target?: string }) => ({
    key: vKey(d.key), code: vCode(d.code), action: ACTIONS.includes(d.action) ? d.action : bad(),
    target: typeof d.target === "string" ? d.target : undefined,
  }))
  .handler(async ({ data }) => party.act(data.key, data.code, data.action, data.target));

export const sendAnswer = createServerFn({ method: "POST" })
  .validator((d: { key: string; code: string; text: string }) => ({
    key: vKey(d.key), code: vCode(d.code), text: typeof d.text === "string" ? d.text.slice(0, MAX_ANSWER_LENGTH) : bad(),
  }))
  .handler(async ({ data }) => party.reply(data.key, data.code, data.text));

const vDag = (d: { reeks: string; index: number }) => ({
  reeks: typeof d.reeks === "string" && geldigeReeks(d.reeks) ? d.reeks : bad(),
  index: Number.isInteger(d.index) && d.index >= 0 && d.index < DAG_VRAGEN ? d.index : bad(),
});
export const dagVandaag = createServerFn({ method: "GET" }).handler(async () => ({ datum: vandaag() }));

export const dagVraag = createServerFn({ method: "POST" })
  .validator(vDag)
  .handler(async ({ data }) => ({ tekst: vraagVan(data.reeks, data.index).tekst }));

export const dagAntwoord = createServerFn({ method: "POST" })
  .validator((d: { reeks: string; index: number; tekst: string }) => ({
    ...vDag(d), tekst: typeof d.tekst === "string" ? d.tekst.slice(0, MAX_ANSWER_LENGTH) : bad(),
  }))
  .handler(async ({ data }) => controleer(data.reeks, data.index, data.tekst));

/** Pas opvragen als de vraag voorbij is. */
export const dagVoorbeelden = createServerFn({ method: "POST" })
  .validator(vDag)
  .handler(async ({ data }) => voorbeelden(data.reeks, data.index));
