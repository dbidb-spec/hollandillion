import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Teller, Vonken, rustig } from "@/components/beweging";
import { Onthulling, duur } from "@/components/onthulling";
import { Kader, WERELD } from "@/components/werelden";
import { Input } from "@/components/ui/input";
import { DAG_BONUS, DAG_MAX, DAG_PUNTEN, DAG_SECONDEN, DAG_VRAGEN, MAX_ANSWER_LENGTH } from "@/game/constants";
import { THEMA, isThema, type Thema } from "@/game/themas";
import { LEEG, bewaarSpel, leesSpel, leesStand, telMee, totaal, type Spel, type Stand, type Uitslag } from "@/game-client/dagopslag";
import { foutTekst } from "@/game-client/teksten";
import { dagAntwoord, dagVandaag, dagVoorbeelden, dagVraag } from "@/lib/party.functions";

export const Route = createFileRoute("/$thema/dag")({
  beforeLoad: ({ params }) => {
    if (!isThema(params.thema)) throw notFound();
  },
  head: ({ params }) => {
    const info = isThema(params.thema) ? THEMA[params.thema] : THEMA.nederland;
    return { meta: [{ title: `${info.dag} · Ketelkoorts` }, { name: "description", content: `Elke dag zes vragen. ${info.dagUitleg}` }] };
  },
  component: Dag,
});

const GRENZEN = [500, 400, 280, 150, 0];

function Dag() {
  const thema = Route.useParams().thema as Thema;
  // Andere wereld, ander spel: begin met schone staat.
  return <Ronde key={thema} thema={thema} />;
}

function Ronde({ thema }: { thema: Thema }) {
  const info = THEMA[thema];
  const SOORT = info.soorten;
  const { Voortgang, Mascotte } = WERELD[thema];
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
  /** Loopt de onthulling, dan verklappen de tekening en de lijst nog niets. */
  const [onthult, setOnthult] = useState(false);
  const [vers, setVers] = useState(false);
  const [gedeeld, setGedeeld] = useState(false);
  const invoer = useRef<HTMLInputElement>(null);

  const oefenen = spel?.reeks.startsWith("oefen-") ?? false;
  const index = spel?.uitslagen.length ?? 0;
  const loopt = !!spel?.deadline;
  const klaar = index >= DAG_VRAGEN;
  const rest = loopt ? Math.max(0, spel!.deadline! - nu) : 0;

  function zet(s: Spel) {
    setSpel(s);
    if (!s.reeks.startsWith("oefen-")) bewaarSpel(thema, s);
  }

  async function laad() {
    setFout(null);
    try {
      const d = (await haalDatum()).datum;
      const reeks = `dag-${thema}-${d}`;
      const oud = leesSpel(thema);
      const s = oud?.reeks === reeks ? oud : { reeks, uitslagen: [], deadline: null };
      // Midden in een vraag ververst: de klok liep gewoon door.
      if (s.deadline) setVraag((await haalVraag({ data: { reeks, index: s.uitslagen.length } })).tekst);
      setNu(Date.now());
      setStand(leesStand(thema));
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
    if (!onthult) return;
    const t = setTimeout(() => setOnthult(false), duur(spel?.uitslagen.at(-1)?.soort ?? 0) * 1000);
    return () => clearTimeout(t);
  }, [onthult]);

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
    setVers(!rustig());
    setOnthult(!rustig());
    haalVoorbeelden({ data: { reeks: s.reeks, index: s.uitslagen.length - 1 } }).then(setTips, () => {});
    if (s.uitslagen.length >= DAG_VRAGEN && s.reeks.startsWith("dag-")) setStand(telMee(thema, s.reeks.slice(-10), totaal(s.uitslagen)));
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
    void volgende({ reeks: `oefen-${thema}-${zaad}`, uitslagen: [], deadline: null });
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

  const getoond = spel ? (onthult ? spel.uitslagen.slice(0, -1) : spel.uitslagen) : [];
  const punten = totaal(getoond);
  async function deel() {
    const rij = spel!.uitslagen.map((u) => (u ? SOORT[u.soort].teken : "⚪")).join("");
    const bericht = `Ketelkoorts · ${info.dag} ${datum!.split("-").reverse().join("-")}\n${rij} ${punten}/${DAG_MAX}\n${window.location.href}`;
    try {
      await navigator.clipboard.writeText(bericht);
      setGedeeld(true);
    } catch {
      setFout("Kopiëren lukt niet in deze browser.");
    }
  }

  const laatste = index > 0 ? spel!.uitslagen[index - 1] : null;
  return (
    <Kader thema={thema} breed="max-w-xl">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-[1.7rem] sm:text-4xl">{oefenen ? "Oefenronde" : info.dag}</h1>
        <Link to="/$thema" params={{ thema }} className="shrink-0 text-sm font-semibold underline">Lobby</Link>
      </header>

      {!spel && <p>{fout ?? "Even geduld…"} {fout && <Button size="sm" onClick={laad}>Opnieuw</Button>}</p>}

      {spel && <div className="voortgang -mb-2"><Voortgang uitslagen={getoond} nu={onthult ? index - 1 : klaar ? null : index} /></div>}

      {spel && !loopt && index === 0 && (
        <section className="tegel space-y-3">
          <ul className="list-disc space-y-1 pl-5 text-sm">
            <li>Zes vragen, {DAG_SECONDEN} seconden per vraag. Iedereen krijgt vandaag dezelfde.</li>
            <li>Een fout antwoord kost alleen tijd: probeer het gewoon opnieuw.</li>
            <li>{([1, 2, 3] as const).map((s) => `${SOORT[s].teken} ${SOORT[s].naam} ${DAG_PUNTEN[s]}`).join(" · ")}</li>
            <li>Snel zijn levert tot {DAG_BONUS} bonuspunten op.</li>
          </ul>
          <Button disabled={bezig} onClick={() => volgende(spel)}>Begin</Button>
        </section>
      )}

      {spel && loopt && (
        <section key={index} className={`tegel tegel-oranje schuif-in space-y-3 ${rest < 8000 ? "haast" : ""}`}>
          <p className="flex justify-between text-sm text-muted-foreground">
            <span>Vraag {index + 1} van {DAG_VRAGEN}</span>
            <span data-testid="klok">{Math.ceil(rest / 1000)} s</span>
          </p>
          <div className="h-2 overflow-hidden rounded bg-secondary" aria-hidden>
            <div className="klokbalk h-full origin-left bg-primary" style={{ transform: `scaleX(${Math.min(1, rest / (DAG_SECONDEN * 1000))})` }} />
          </div>
          <h2 className="text-3xl">{vraag}</h2>
          <form onSubmit={antwoord} className={`flex gap-2 ${fout ? "mis" : ""}`}>
            <Input
              ref={invoer} aria-label="Jouw antwoord" value={tekst} maxLength={MAX_ANSWER_LENGTH} autoComplete="off"
              autoCorrect="off" spellCheck={false} enterKeyHint="send" placeholder="Iets wat niet iedereen noemt…"
              onChange={(e) => { setTekst(e.target.value); setFout(null); }}
            />
            <Button type="submit" disabled={bezig}>Antwoord</Button>
          </form>
          <Button variant="outline" size="sm" disabled={bezig} onClick={() => rondAf(null)}>Overslaan</Button>
        </section>
      )}

      {spel && !loopt && index > 0 && (
        <section key={`uitslag-${index}`} className="tegel overflow-hidden" aria-live="polite">
          <div className="-mx-1 rounded-lg" onClick={() => { setOnthult(false); setVers(false); }}>
            <Onthulling thema={thema} soort={laatste?.soort ?? 0} stil={!vers} />
          </div>
          {onthult ? (
            <p className="pt-3 text-center font-krul text-3xl"><span className="spannend">{laatste ? laatste.label : "Geen antwoord"}</span></p>
          ) : (
            <div className="space-y-2 pt-3 text-center">
              <p className="font-krul text-3xl leading-tight">{laatste ? laatste.label : "Geen antwoord"}</p>
              {laatste ? (
                <p className="stempel mx-auto w-fit rounded-md border-3 border-lijn bg-primary px-3 py-1 text-lg font-bold text-primary-foreground">
                  {SOORT[laatste.soort].teken} {SOORT[laatste.soort].naam} · +{vers ? <Teller tot={laatste.punten} /> : laatste.punten}
                </p>
              ) : <p>0 punten</p>}
              {tips.length > 0 && <p className="schuif-in text-sm text-muted-foreground">{SOORT[3].naam} was bijvoorbeeld: {tips.join(", ")}</p>}
              {!klaar && <Button autoFocus disabled={bezig} onClick={() => volgende(spel)}>Volgende vraag</Button>}
            </div>
          )}
        </section>
      )}

      {spel && klaar && !onthult && (
        <section className="tegel tegel-oranje schuif-in space-y-3 text-center">
          <div className="relative mx-auto w-32">
            <Mascotte className="hupst w-full" />
            {vers && <Vonken thema={thema} aantal={50} ver={240} wacht={0.3} />}
          </div>
          <p className="font-krul text-6xl" data-testid="score"><Teller tot={punten} wacht={0.3} /><span className="text-lg text-muted-foreground"> / {DAG_MAX}</span></p>
          <p className="font-semibold">{info.einde[GRENZEN.findIndex((n) => punten >= n)]}</p>
          {!oefenen && (
            <>
              <p className="text-sm text-muted-foreground">
                {stand.gespeeld}× gespeeld · {stand.reeks} {stand.reeks === 1 ? "dag" : "dagen"} op rij · beste {stand.beste}
              </p>
              <p className="text-sm text-muted-foreground">Om middernacht staat er een nieuwe ronde klaar.</p>
              <Button onClick={deel}>{gedeeld ? "Gekopieerd!" : "Deel je uitslag"}</Button>{" "}
            </>
          )}
          <Button variant="outline" disabled={bezig} onClick={oefen}>Oefenronde</Button>
          {oefenen && <> <Button variant="outline" onClick={laad}>Terug naar vandaag</Button></>}
        </section>
      )}

      {spel && fout && <p role="alert" className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive">{fout}</p>}

      {spel && getoond.length > 0 && (
        <section className="tegel">
          <h2 className="mb-2 text-xl">Jouw antwoorden · {punten} punten</h2>
          <ol className="list-decimal pl-6 text-sm">
            {getoond.map((u, i) => (
              <li key={i}>{u ? `${SOORT[u.soort].teken} ${u.label} · ${u.punten}` : "⚪ geen antwoord · 0"}</li>
            ))}
          </ol>
        </section>
      )}
    </Kader>
  );
}
