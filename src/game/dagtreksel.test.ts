import { expect, it } from "vitest";
import { dagenPerRonde, geldigeReeks, vandaag, vragenVan } from "./dagtreksel";
import { THEMAS } from "./themas";

const dag = (n: number, t = "nederland") => `dag-${t}-${new Date(Date.UTC(2026, 11, 26 + n)).toISOString().slice(0, 10)}`;
it("dezelfde dag geeft dezelfde zes verschillende vragen", () => {
  for (let i = 0; i < 100; i++) {
    expect(vragenVan(dag(i))).toEqual(vragenVan(dag(i)));
    expect(new Set(vragenVan(dag(i))).size).toBe(6);
  }
});
it.each(THEMAS)("binnen een ronde komt elke vraag hooguit één keer: %s", (t) => {
  const per = dagenPerRonde(t);
  const start = Math.floor(Date.UTC(2026, 11, 26) / 86_400_000);
  const n = (per - (start % per)) % per;
  const alle = Array.from({ length: per }, (_, i) => vragenVan(dag(n + i, t))).flat();
  expect(per).toBeGreaterThanOrEqual(4);
  expect(new Set(alle).size).toBe(per * 6);
});
it("de dag wisselt om middernacht in Nederland en morgen blijft geheim", () => {
  expect(vandaag(new Date("2026-12-26T22:59:00Z"))).toBe("2026-12-26");
  expect(vandaag(new Date("2026-12-26T23:01:00Z"))).toBe("2026-12-27");
  expect(geldigeReeks(`dag-film-${vandaag()}`)).toBe(true);
  expect(geldigeReeks("dag-film-2999-01-01")).toBe(false);
  expect(geldigeReeks("oefen-muziek-1a2b3c4d")).toBe(true);
  expect(geldigeReeks("oefen-koken-1a2b3c4d")).toBe(false);
});
