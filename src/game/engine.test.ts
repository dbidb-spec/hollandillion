import { describe, expect, it } from "vitest";
import { getVraag, plat, alleVraagIds, zoekAntwoord } from "./antwoorden";
import * as E from "./engine";

function kamer(n: number) {
  const r = E.newRoom("ABCD", 0, { thema: "games" });
  for (let i = 0; i < n; i++) E.addPlayer(r, { key: `k${i}`, name: `S${i}`, figuur: "kat-1", rating: 1000 }, 0);
  E.start(r, 0);
  return r;
}
const seen = (r: E.Room, now: number) => r.players.forEach((p) => (p.lastSeen = now));

describe("antwoorden", () => {
  it("elk antwoord vindt zichzelf", () => {
    for (const id of alleVraagIds)
      for (const a of getVraag(id).lijst) {
        expect(a.vormen.length, `${id}: ${a.label}`).toBeGreaterThan(0);
        expect(zoekAntwoord(id, a.label)?.label, `${id}: ${a.label}`).toBe(a.label);
      }
  });
  it("accenten, lidwoorden en één typfout mogen", () => {
    expect(plat("De Übung!")).toBe("ubung");
    expect(zoekAntwoord("europa", "belgie")?.label).toBe("België");
    expect(zoekAntwoord("europa", "Duitslnad")?.label).toBe("Duitsland");
    expect(zoekAntwoord("groente", "de wortel")?.label).toBe("wortel");
    expect(zoekAntwoord("europa", "Japan")).toBeNull();
    expect(zoekAntwoord("film", "Schindlers lisst")?.label).toBe("Schindler's List");
    expect(zoekAntwoord("film", "beatles")).toBeNull();
    expect(zoekAntwoord("artiest", "beatles")?.label).toBe("The Beatles");
    expect(zoekAntwoord("console", "playstation 6")).toBeNull();
  });
});

describe("spel", () => {
  it("goed antwoord geeft door; dubbel of buiten de beurt mag niet", () => {
    const r = kamer(3);
    const h = r.holderId!;
    const a = getVraag(r.questionId!).lijst[0];
    expect(E.answer(r, r.players.find((p) => p.id !== h)!.id, a.label, 1)).toMatchObject({ error: "beurt" });
    expect(E.answer(r, h, "xqzwv", 1)).toMatchObject({ error: "fout" });
    expect(E.answer(r, h, a.label, 1)).toMatchObject({ ok: true });
    expect(r.holderId).not.toBe(h);
    expect(E.answer(r, r.holderId!, a.label, 1)).toMatchObject({ error: "gebruikt" });
  });
  it("het voorwerp zwelt gelijkmatig op, los van het echte moment", () => {
    const r = kamer(2);
    const eerst = E.druk(r, 9_000);
    r.boilAt = 9_001;
    expect(E.druk(r, 9_000)).toBe(eerst);
    expect([E.druk(r, 0), E.druk(r, 15_000), E.druk(r, 99_000)]).toEqual([0, 0.5, 1]);
  });
  it("overkoken kost een hart en uiteindelijk wint er één", () => {
    const r = kamer(3);
    const h = r.players.find((p) => p.id === r.holderId)!;
    let now = r.boilAt;
    seen(r, now);
    E.tick(r, now);
    expect(h.lives).toBe(2);
    expect(r.phase).toBe("pause");
    for (let i = 0; i < 100 && r.phase !== "finished"; i++) {
      now += 30_001;
      seen(r, now);
      E.tick(r, now);
    }
    expect(r.phase).toBe("finished");
    expect(new Set(E.ranking(r)).size).toBe(3);
  });
  it("10 punten geven een extra hart", () => {
    const r = kamer(2);
    const p = r.players.find((x) => x.id === r.holderId)!;
    p.points = 9;
    E.answer(r, p.id, getVraag(r.questionId!).lijst[0].label, 1);
    expect([p.lives, p.points]).toEqual([4, 0]);
  });
  it("weglopen met de ketel geeft hem door, of beëindigt het spel", () => {
    const r = kamer(3);
    E.removePlayer(r, r.holderId!, 1);
    expect(E.alive(r).some((p) => p.id === r.holderId)).toBe(true);
    E.removePlayer(r, r.holderId!, 2);
    expect(r.phase).toBe("finished");
    expect(r.winnerId).toBe(E.alive(r)[0].id);
  });
  it("potten met alleen bots lopen altijd af", () => {
    for (let k = 0; k < 20; k++) {
      const r = E.newRoom("ABCD", 0, { thema: "games" });
      for (let i = 0; i < 6; i++) E.addBot(r, 0);
      E.start(r, 0);
      let now = 0;
      while (r.phase !== "finished" && now < 3_600_000) E.tick(r, (now += 500));
      expect(r.phase).toBe("finished");
    }
  });
  it("elo: winnaar stijgt, verliezer daalt", () => expect(E.eloDeltas([1000, 1000])).toEqual([16, -16]));
});
