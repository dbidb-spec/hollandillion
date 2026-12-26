import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DAG_BONUS, DAG_MAX, DAG_PUNTEN, DAG_SECONDEN, DAG_VRAGEN, MAX_ANSWER_LENGTH } from "@/game/constants";
import { LEEG, bewaarSpel, leesSpel, leesStand, telMee, totaal, type Spel, type Stand, type Uitslag } from "@/game-client/dagopslag";
import { foutTekst } from "@/game-client/teksten";
import { dagAntwoord, dagVandaag, dagVoorbeelden, dagVraag } from "@/lib/party.functions";

export const Route = createFileRoute("/dagtreksel")({
  head: () => ({
    meta: [
      { title: "Het Dagtreksel · Ketelkoorts" },
      { name: "description", content: "Elke dag zes Nederlandse vragen. Hoe zeldzamer je antwoord, hoe sterker je thee." },
    ],
  }),
  component: Dagtreksel,
});

const SOORT = {
  1: { naam: "Slap bakkie", teken: "🟡" },
  2: { naam: "Stevig bakkie", teken: "🟠" },
  3: { naam: "Sterk spul", teken: "🟤" },
} as const;
const EINDE: [number, string][] = [[500, "Meester van de theepot"], [400, "Gitzwart gezet"], [280, "Goed doorgetrokken"], [150, "Een nette kop thee"], [0, "Vooral heet water"]];

function Dagtreksel() {
  const haalDatum = useServerFn(dagVandaag);
  const haalVraag = useServerFn(dagVraag);
  const stuur = useServerFn(dagAntwoord);
  const haalVoorbeelden = useServerFn(dagVoorbeelden);

  const [datum, setDatum] = useState<string | null>(null);
  const [spel, setSpel] = useState<Spel | null>(null);
  const [stand, setStand] = useState<Stand>(LEEG);
  const [vraag, setVraag] = useState("");
  const [tips, setTips] = useState<string[]>([]);
  const [tekst, setTekst] = useState("");
  const [fout, setFout] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);
  const [nu, setNu] = useState(0);
  const [gedeeld, setGedeeld] = useState(false);
  const invoer = useRef<HTMLInputElement>(null);

  const oefenen = spel?.reeks.startsWith("oefen-") ?? false;
  const index = spel?.uitslagen.length ?? 0;
  const loopt = !!spel?.deadline;
  const klaar = index >= DAG_VRAGEN;
  const rest = loopt ? Math.max(0, spel!.deadline! - nu) : 0;

  function zet(s: Spel) {
    setSpel(s);
    if (!s.reeks.startsWith("oefen-")) bewaarSpel(s);
  }

  async function laad() {
    setFout(null);
    try {
      const d = (await haalDatum()).datum;
      const reeks = `dag-${d}`;
      const oud = leesSpel();
      const s = oud?.reeks === reeks ? oud : { reeks, uitslagen: [], deadline: null };
      // Midden in een vraag ververst: de klok liep gewoon door.
      if (s.deadline) setVraag((await haalVraag({ data: { reeks, index: s.uitslagen.length } })).tekst);
      setNu(Date.now());
      setStand(leesStand());
      setDatum(d);
      setSpel(s);
    } catch {
      setFout(foutTekst("network"));
    }
  }
  useEffect(() => void laad(), []);

  useEffect(() => {
    if (!loopt) return;
    invoer.current?.focus();
    const t = setInterval(() => setNu(Date.now()), 200);
    return () => clearInterval(t);
  }, [loopt]);

  useEffect(() => {
    // Een antwoord dat al onderweg is, mag nog binnenkomen.
    if (spel?.deadline && nu >= spel.deadline && !bezig) rondAf(null);
  }, [nu, bezig, spel]);

  function rondAf(uitslag: Uitslag) {
    if (!spel) return;
    const s = { ...spel, uitslagen: [...spel.uitslagen, uitslag], deadline: null };
    zet(s);
    setFout(null);
    setTips([]);
    haalVoorbeelden({ data: { reeks: s.reeks, index: s.uitslagen.length - 1 } }).then(setTips, () => {});
    if (s.uitslagen.length >= DAG_VRAGEN && s.reeks.startsWith("dag-")) setStand(telMee(s.reeks.slice(4), totaal(s.uitslagen)));
  }

  async function volgende(s: Spel) {
    setBezig(true);
    setFout(null);
    try {
      const v = await haalVraag({ data: { reeks: s.reeks, index: s.uitslagen.length } });
      setVraag(v.tekst);
      setTekst("");
      setNu(Date.now());
      zet({ ...s, deadline: Date.now() + DAG_SECONDEN * 1000 });
    } catch {
      setFout(foutTekst("network"));
    } finally {
      setBezig(false);
    }
  }

  function oefen() {
    const zaad = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, "0")).join("");
    setGedeeld(false);
    void volgende({ reeks: `oefen-${zaad}`, uitslagen: [], deadline: null });
  }

  async function antwoord(e: FormEvent) {
    e.preventDefault();
    if (!spel?.deadline || bezig || !tekst.trim()) return;
    const over = spel.deadline - Date.now();
    if (over <= 0) return;
    setBezig(true);
    setFout(null);
    try {
      const r = await stuur({ data: { reeks: spel.reeks, index, tekst } });
      if (r.ok) rondAf({ label: r.label, soort: r.soort, punten: DAG_PUNTEN[r.soort] + Math.round((DAG_BONUS * over) / (DAG_SECONDEN * 1000)) });
      else {
        setFout(foutTekst("fout"));
        invoer.current?.select();
      }
    } catch {
      setFout(foutTekst("network"));
    } finally {
      setBezig(false);
    }
  }

  const punten = totaal(spel?.uitslagen ?? []);
  async function deel() {
    const rij = spel!.uitslagen.map((u) => (u ? SOORT[u.soort].teken : "⚪")).join("");
    const bericht = `Ketelkoorts · Het Dagtreksel ${datum!.split("-").reverse().join("-")}\n${rij} ${punten}/${DAG_MAX}\n${window.location.href}`;
    try {
      await navigator.clipboard.writeText(bericht);
      setGedeeld(true);
    } catch {
      setFout("Kopiëren lukt niet in deze browser.");
    }
  }

  const laatste = index > 0 ? spel!.uitslagen[index - 1] : null;
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-4 px-4 py-8">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">🍵 {oefenen ? "Oefentreksel" : "Het Dagtreksel"}</h1>
        <Link to="/" className="text-sm underline">Lobby</Link>
      </header>

      {!spel && <p>{fout ?? "Water opzetten…"} {fout && <Button size="sm" onClick={laad}>Opnieuw</Button>}</p>}

      {spel && !loopt && index === 0 && (
        <section className="space-y-3 rounded-lg border p-4">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>Zes vragen, {DAG_SECONDEN} seconden per vraag. Iedereen krijgt vandaag dezelfde.</li>
            <li>Een fout antwoord kost alleen tijd: probeer het gewoon opnieuw.</li>
            <li>{([1, 2, 3] as const).map((s) => `${SOORT[s].teken} ${SOORT[s].naam} ${DAG_PUNTEN[s]}`).join(" · ")}</li>
            <li>Snel zijn levert tot {DAG_BONUS} punten heetwaterbonus op.</li>
          </ul>
          <Button disabled={bezig} onClick={() => volgende(spel)}>Begin</Button>
        </section>
      )}

      {spel && loopt && (
        <section className="space-y-3 rounded-lg border-2 border-primary p-4">
          <p className="flex justify-between text-sm text-muted-foreground">
            <span>Vraag {index + 1} van {DAG_VRAGEN}</span>
            <span data-testid="klok">{Math.ceil(rest / 1000)} s</span>
          </p>
          <div className="h-2 overflow-hidden rounded bg-secondary" aria-hidden>
            <div className="h-full bg-primary" style={{ width: `${Math.min(100, rest / (DAG_SECONDEN * 10))}%` }} />
          </div>
          <h2 className="text-2xl font-bold">{vraag}</h2>
          <form onSubmit={antwoord} className="flex gap-2">
            <Input
              ref={invoer} aria-label="Jouw antwoord" value={tekst} maxLength={MAX_ANSWER_LENGTH} autoComplete="off"
              autoCorrect="off" spellCheck={false} enterKeyHint="send" placeholder="Iets wat niet iedereen noemt…"
              onChange={(e) => setTekst(e.target.value)}
            />
            <Button type="submit" disabled={bezig}>Schenk in</Button>
          </form>
          <Button variant="outline" size="sm" disabled={bezig} onClick={() => rondAf(null)}>Overslaan</Button>
        </section>
      )}

      {spel && !loopt && index > 0 && (
        <section className="space-y-2 rounded-lg border p-4" aria-live="polite">
          {laatste ? (
            <p className="text-lg"><b>{laatste.label}</b> · {SOORT[laatste.soort].teken} {SOORT[laatste.soort].naam} · +{laatste.punten}</p>
          ) : (
            <p className="text-lg">⚪ Geen antwoord · 0 punten</p>
          )}
          {tips.length > 0 && <p className="text-sm text-muted-foreground">Sterk spul was bijvoorbeeld: {tips.join(", ")}</p>}
          {!klaar && <Button disabled={bezig} onClick={() => volgende(spel)}>Volgende vraag</Button>}
        </section>
      )}

      {spel && klaar && (
        <section className="space-y-3 rounded-lg border-2 border-primary p-4 text-center">
          <p className="text-4xl font-bold" data-testid="score">{punten}<span className="text-lg text-muted-foreground"> / {DAG_MAX}</span></p>
          <p className="font-semibold">{EINDE.find(([n]) => punten >= n)![1]}</p>
          {!oefenen && (
            <>
              <p className="text-sm text-muted-foreground">
                {stand.gespeeld}× gespeeld · {stand.reeks} {stand.reeks === 1 ? "dag" : "dagen"} op rij · beste {stand.beste}
              </p>
              <p className="text-sm text-muted-foreground">Om middernacht staat er een nieuw treksel klaar.</p>
              <Button onClick={deel}>{gedeeld ? "Gekopieerd!" : "Deel je uitslag"}</Button>{" "}
            </>
          )}
          <Button variant="outline" disabled={bezig} onClick={oefen}>Oefenronde</Button>
          {oefenen && <> <Button variant="outline" onClick={laad}>Terug naar vandaag</Button></>}
        </section>
      )}

      {spel && fout && <p role="alert" className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive">{fout}</p>}

      {spel && index > 0 && (
        <section className="rounded-lg border p-4">
          <h2 className="mb-2 font-semibold">Jouw bakkies · {punten} punten</h2>
          <ol className="list-decimal pl-6 text-sm">
            {spel.uitslagen.map((u, i) => (
              <li key={i}>{u ? `${SOORT[u.soort].teken} ${u.label} · ${u.punten}` : "⚪ geen antwoord · 0"}</li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
