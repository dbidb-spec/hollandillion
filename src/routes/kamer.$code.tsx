import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { PersonageKiezer } from "@/components/personage";
import { Erepodium, Speeltafel } from "@/components/speeltafel";
import { Kader } from "@/components/werelden";
import { Input } from "@/components/ui/input";
import { MAX_ANSWER_LENGTH, MAX_NAME_LENGTH, normalizeCode, normalizeName } from "@/game/constants";
import { THEMA } from "@/game/themas";
import { playerKey, saveFiguur, saveName, useFiguur, useStoredName } from "@/game-client/identity";
import { foutTekst } from "@/game-client/teksten";
import { joinRoom, roomAction, roomState, sendAnswer } from "@/lib/party.functions";

export const Route = createFileRoute("/kamer/$code")({
  head: ({ params }) => ({ meta: [{ title: `Kamer ${params.code} · Ketelkoorts` }] }),
  component: Kamer,
});

type Action = "start" | "bot" | "kick" | "again" | "leave";

function Kamer() {
  const params = Route.useParams();
  const code = normalizeCode(params.code);
  const navigate = useNavigate();
  const storedName = useStoredName();
  const figuur = useFiguur();
  const getState = useServerFn(roomState);
  const doAction = useServerFn(roomAction);
  const doAnswer = useServerFn(sendAnswer);
  const doJoin = useServerFn(joinRoom);

  const [hydrated, setHydrated] = useState(false);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    if (storedName) setName(storedName);
  }, [storedName]);

  const q = useQuery({
    queryKey: ["party", "room", code],
    queryFn: () => getState({ data: { key: playerKey(), code: code! } }),
    enabled: hydrated && code !== null,
    refetchInterval: 700,
    // Ook pollen in een tabblad op de achtergrond, anders val je uit de kamer.
    refetchIntervalInBackground: true,
    retry: false,
  });
  const room = q.data?.ok ? q.data : null;
  const me = room?.players.find((p) => p.id === room.meId);
  const myTurn = !!room && room.phase === "playing" && room.meId !== null && room.holderId === room.meId;

  useEffect(() => {
    setText("");
    setError(null);
    if (!myTurn) return;
    inputRef.current?.focus({ preventScroll: true });
    navigator.vibrate?.(60);
  }, [myTurn, room?.round]);

  async function run(fn: () => Promise<{ ok: true } | { ok: false; error: string }>) {
    setSending(true);
    setError(null);
    try {
      const res = await fn();
      if (!res.ok) setError(foutTekst(res.error));
      await q.refetch();
      return res.ok;
    } catch {
      setError(foutTekst("network"));
      return false;
    } finally {
      setSending(false);
    }
  }
  const act = (action: Action, target?: string) =>
    run(() => doAction({ data: { key: playerKey(), code: code!, action, target } }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    if (!(await run(() => doAnswer({ data: { key: playerKey(), code: code!, text } })))) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }
  function submitJoin(e: FormEvent) {
    e.preventDefault();
    const clean = normalizeName(name);
    if (!clean) return setError(foutTekst("name"));
    saveName(clean);
    void run(() => doJoin({ data: { key: playerKey(), name: clean, figuur, code: code! } }));
  }
  /** Opnieuw aanmelden in de lobby werkt je personage bij. */
  function wissel(f: string) {
    saveFiguur(f);
    if (me) void run(() => doJoin({ data: { key: playerKey(), name: me.name, figuur: f, code: code! } }));
  }
  async function leave() {
    if (room?.meId) await act("leave");
    await navigate(room ? { to: "/$thema", params: { thema: room.thema } } : { to: "/" });
  }

  if (code === null || (q.data && !q.data.ok))
    return (
      <Kader thema="nederland">
        <p role="alert">{foutTekst(code === null ? "code" : "notfound")}</p>
        <Link to="/" className="underline">Terug naar de lobby</Link>
      </Kader>
    );
  if (!room) return <Kader thema="nederland"><p>{q.isError ? foutTekst("network") : "Kamer laden…"}</p></Kader>;

  const info = THEMA[room.thema];
  const alert = error && (
    <p role="alert" className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive">{error}</p>
  );
  const nameOf = (id: string | null) => room.players.find((p) => p.id === id)?.name ?? "";
  const isHost = room.meId === room.hostId && !room.queue;
  const seats = room.players.filter((p) => !p.spectator);
  const uitslag = room.ranking.flatMap((id) => room.players.find((p) => p.id === id) ?? []);
  const watchers = room.players.length - seats.length;

  return (
    <Kader thema={room.thema} grond={room.phase === "lobby" || room.phase === "finished"}>
      <header className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-3xl">Kamer <span className="font-mono">{room.code}</span></h1>
          <p className="text-sm text-muted-foreground">
            {info.naam} · {room.queue ? (room.rated ? "gewaardeerd" : "snel spelen") : room.isPrivate ? "privé" : "openbaar"}
            {watchers > 0 && ` · ${watchers} ${watchers === 1 ? "kijker" : "kijkers"}`}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={leave}>Verlaten</Button>
      </header>
      {q.isError && <p role="alert" className="text-sm text-destructive">Verbinding weg. We proberen het opnieuw…</p>}

      {!room.meId && (
        <form onSubmit={submitJoin} className="tegel space-y-2">
          {room.phase === "lobby" && <PersonageKiezer wie={figuur} kies={saveFiguur} />}
          <label htmlFor="naam" className="font-semibold">Doe mee: jouw naam</label>
          <div className="flex gap-2">
            <Input id="naam" value={name} maxLength={MAX_NAME_LENGTH} onChange={(e) => setName(e.target.value)} />
            <Button type="submit" disabled={sending}>{room.phase === "lobby" ? "Meedoen" : "Kijken"}</Button>
          </div>
        </form>
      )}

      {room.phase !== "finished" && (
        <Speeltafel
          thema={room.thema} fase={room.phase} ronde={room.round} spelers={seats} meId={room.meId} hostId={room.queue ? null : room.hostId}
          holderId={room.holderId} druk={room.druk} laatste={room.laatste} perLeven={room.pointsPerLife}
          leeg={room.phase === "lobby" ? (room.queue ? room.maxPlayers : Math.max(3, Math.min(seats.length + 1, room.maxPlayers))) - seats.length : 0}
          midden={room.phase === "lobby" && room.startsIn !== null ? <span key={room.startsIn} className="aftel font-krul">{room.startsIn}</span> : undefined}
          weg={isHost && room.phase === "lobby" ? (id) => void act("kick", id) : undefined}
        />
      )}

      {room.phase === "lobby" && (
        <section className="tegel space-y-3">
          <p className="font-semibold">
            {room.queue
              ? room.startsIn !== null ? `Het spel begint over ${room.startsIn}…` : "Wachten op andere spelers…"
              : isHost ? "Deel de kamercode met je vrienden, of voeg bots toe." : "Wachten tot de host begint…"}
          </p>
          {!room.queue && <DeelLink />}
          {isHost && (
            <div className="flex flex-wrap gap-2">
              <Button disabled={sending || seats.length < 2} onClick={() => act("start")}>Start het spel</Button>
              <Button variant="outline" disabled={sending || seats.length >= room.maxPlayers} onClick={() => act("bot")}>+ Bot toevoegen</Button>
            </div>
          )}
          {me && (
            <details className="wissel">
              <summary className="cursor-pointer font-semibold underline underline-offset-4">Ander personage kiezen</summary>
              <div className="pt-3"><PersonageKiezer wie={figuur} kies={wissel} /></div>
            </details>
          )}
        </section>
      )}

      {(room.phase === "playing" || room.phase === "pause") && (
        <section className={`tegel space-y-3 text-center ${myTurn ? "tegel-oranje mijn-beurt" : ""}`}>
          <div key={`${room.round}-${room.phase}`} className="schuif-in space-y-1">
            <p className="text-sm text-muted-foreground">Ronde {room.round}</p>
            <h2 className="text-2xl sm:text-3xl">{room.phase === "pause" ? room.message : room.question}</h2>
          </div>
          {room.phase === "pause" ? (
            room.missed.length > 0 && <p className="text-sm text-muted-foreground">Dit kon ook nog: {room.missed.join(", ")}</p>
          ) : (
            <p aria-live="polite" className="font-semibold">{myTurn ? `Hup, jij hebt ${info.ding}!` : `${nameOf(room.holderId)} heeft ${info.ding}`}</p>
          )}
          {me && !me.spectator && me.lives > 0 && (
            <form onSubmit={submit} className={`flex gap-2 ${error ? "mis" : ""}`}>
              <Input
                ref={inputRef} aria-label="Jouw antwoord" value={text} maxLength={MAX_ANSWER_LENGTH} disabled={!myTurn}
                autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="send"
                placeholder={myTurn ? "Typ je antwoord…" : "Wacht op je beurt"}
                onChange={(e) => { setText(e.target.value); setError(null); }}
              />
              <Button type="submit" disabled={!myTurn || sending}>Geef door</Button>
            </form>
          )}
        </section>
      )}

      {room.phase === "finished" && (
        <section className="tegel space-y-4 text-center">
          <h2 className="schuif-in text-3xl">
            {room.winnerId === null ? "Geen winnaar" : room.winnerId === room.meId ? `${info.winst}, jij wint!` : `Hulde! ${nameOf(room.winnerId)} wint!`}
          </h2>
          <Erepodium thema={room.thema} top={uitslag.slice(0, 3)} />
          {(uitslag.length > 3 || room.rated) && (
            <ol className="mx-auto w-fit list-decimal pl-6 text-left">
              {uitslag.map((p) => (
                <li key={p.id}>{p.name}{p.delta !== null && ` · rating ${p.rating} (${p.delta >= 0 ? "+" : ""}${p.delta})`}</li>
              ))}
            </ol>
          )}
          {isHost ? <Button disabled={sending} onClick={() => act("again")}>Nog een keer</Button>
            : room.queue ? <Button onClick={leave}>Nieuwe pot zoeken</Button>
            : <p className="text-sm text-muted-foreground">Wachten op de host voor een nieuwe pot…</p>}
        </section>
      )}

      {alert}

      {room.used.length > 0 && room.phase !== "finished" && (
        <section className="tegel">
          <h2 className="mb-2 text-xl">Al genoemd</h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            {room.used.map((u) => <li key={u.label} className="plof-in rounded bg-secondary px-2 py-1">{u.label} +{u.points}</li>)}
          </ul>
        </section>
      )}
    </Kader>
  );
}

function DeelLink() {
  const [klaar, setKlaar] = useState(false);
  const link = window.location.href;
  if (["localhost", "127.0.0.1"].includes(window.location.hostname))
    return (
      <p className="text-sm text-muted-foreground">
        Dit adres werkt alleen op deze computer. Open het spel via het internet- of wifi-adres om een link te delen.
      </p>
    );
  return (
    <div className="flex gap-2">
      <Input readOnly aria-label="Link naar deze kamer" value={link} onFocus={(e) => e.target.select()} />
      <Button
        variant="outline"
        onClick={() => navigator.clipboard?.writeText(link).then(() => setKlaar(true), () => {})}
      >
        {klaar ? "Gekopieerd!" : "Kopieer"}
      </Button>
    </div>
  );
}
