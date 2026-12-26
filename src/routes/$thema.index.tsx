import { Link, createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Kader, WERELD } from "@/components/werelden";
import { PersonageKiezer } from "@/components/personage";
import { Input } from "@/components/ui/input";
import {
  MAX_NAME_LENGTH,
  QUICK_PLAY_SIZES,
  QUICK_PLAY_TABLES,
  ROOM_CODE_LENGTH,
  normalizeCode,
  normalizeName,
  type QueueSize,
} from "@/game/constants";
import { THEMA, THEMAS, isThema, type Thema } from "@/game/themas";
import { createRoom, joinRoom, listRooms, myRating, quickPlay } from "@/lib/party.functions";
import { playerKey, saveName, saveFiguur, saveSize, useFiguur, useStoredName, useStoredSize } from "@/game-client/identity";
import { foutTekst } from "@/game-client/teksten";

export const Route = createFileRoute("/$thema/")({
  beforeLoad: ({ params }) => {
    if (!isThema(params.thema)) throw notFound();
  },
  head: ({ params }) => {
    const info = isThema(params.thema) ? THEMA[params.thema] : THEMA.nederland;
    return { meta: [{ title: `${info.naam} · Ketelkoorts` }, { name: "description", content: info.pitch }] };
  },
  component: Lobby,
});

const SIZE_HINT: Record<QueueSize, string> = {
  duel: "één tegen één",
  trio: "met z'n drieën aan tafel",
  party: "4 tot 6 spelers",
  crowd: "8 tot 10 spelers",
};

function Lobby() {
  const thema = Route.useParams().thema as Thema;
  const info = THEMA[thema];
  const { Mascotte, Ding, Voortgang } = WERELD[thema];
  const navigate = useNavigate();
  const storedName = useStoredName();
  const size = useStoredSize();
  const figuur = useFiguur();
  const [name, setName] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (storedName) setName(storedName);
  }, [storedName]);

  const list = useServerFn(listRooms);
  const rating = useServerFn(myRating);
  const create = useServerFn(createRoom);
  const join = useServerFn(joinRoom);
  const quick = useServerFn(quickPlay);

  const rooms = useQuery({
    queryKey: ["party", "rooms"],
    queryFn: () => list(),
    refetchInterval: 4000,
    enabled: hydrated,
  });
  const myRatingQuery = useQuery({
    queryKey: ["party", "rating"],
    queryFn: () => rating({ data: { key: playerKey() } }),
    enabled: hydrated,
  });

  /** Controleert de naam en voert daarna een actie uit die naar een kamer leidt. */
  async function go(
    what: string,
    run: (cleanName: string) => Promise<{ ok: true; code: string } | { ok: false; error: string }>,
  ) {
    const clean = normalizeName(name);
    if (!clean) {
      setError(foutTekst("name"));
      return;
    }
    saveName(clean);
    setBusy(what);
    setError(null);
    try {
      const res = await run(clean);
      if (!res.ok) {
        setError(foutTekst(res.error));
        return;
      }
      await navigate({ to: "/kamer/$code", params: { code: res.code } });
    } catch {
      setError(foutTekst("network"));
    } finally {
      setBusy(null);
    }
  }

  const joinByCode = (raw: string) => {
    const clean = normalizeCode(raw);
    if (!clean) {
      setError(foutTekst("code"));
      return;
    }
    void go(`join-${clean}`, (n) => join({ data: { key: playerKey(), name: n, figuur, code: clean } }));
  };

  const r = myRatingQuery.data?.ok ? myRatingQuery.data : null;

  return (
    <Kader thema={thema}>
      <nav aria-label="Werelden" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold">
        <Link to="/" className="underline underline-offset-4">Ketelkoorts</Link>
        {THEMAS.filter((t) => t !== thema).map((t) => (
          <Link key={t} to="/$thema" params={{ thema: t }} className="opacity-85 hover:underline hover:opacity-100">{THEMA[t].naam}</Link>
        ))}
      </nav>
      <header className="flex items-end gap-3 sm:gap-6">
        <div className="min-w-0 flex-1 space-y-2 pb-2">
          <h1 className="text-4xl leading-none sm:text-7xl">{info.naam}</h1>
          <p className="text-lg font-semibold">{info.pitch}</p>
        </div>
        <div className="w-28 shrink-0 sm:w-44" style={{ viewTransitionName: `mascotte-${thema}` }}><Mascotte className="deint w-full" /></div>
      </header>

      <section className="tegel tegel-blauw" aria-labelledby="dag">
        <h2 id="dag" className="mb-1 text-2xl sm:text-3xl">{info.dag}</h2>
        <div className="my-3 overflow-hidden rounded bg-[color-mix(in_srgb,var(--color-background)_88%,var(--color-lijn))] p-2">
          <Voortgang uitslagen={[{ soort: 3 }, { soort: 1 }, { soort: 2 }]} nu={3} />
        </div>
        <p className="mb-3">In je eentje: elke dag zes vragen, voor iedereen dezelfde. {info.dagUitleg}</p>
        <Link to="/$thema/dag" params={{ thema }} className="inline-block rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground transition-colors hover:bg-zweef">
          {info.dagKnop}
        </Link>
      </section>

      <div className="mt-4 flex items-center gap-3 sm:gap-4"><Ding stand="heet" className="w-14 shrink-0 sm:w-20" /><h2 className="min-w-0 text-2xl sm:text-3xl">Samen: geef {info.ding} door</h2></div>

      <section className="tegel" aria-labelledby="uitleg">
        <h2 id="uitleg" className="mb-2 text-xl">
          Zo speel je
        </h2>
        <ol className="list-decimal space-y-1 pl-5 text-sm">
          <li>Geef een goed antwoord en geef {info.ding} door {info.doorgeven}. Te laat? Dat kost je een {info.leven}.</li>
          <li>Zeldzamere antwoorden brengen je dichter bij een extra {info.leven}.</li>
          <li>Een antwoord mag bij dezelfde vraag maar één keer gebruikt worden.</li>
        </ol>
      </section>

      <section className="tegel">
        <h2 className="mb-3 text-xl">Kies je personage</h2>
        <PersonageKiezer wie={figuur} kies={saveFiguur} />
        <label htmlFor="naam" className="mt-5 mb-1 block font-semibold">
          Jouw naam
        </label>
        <Input
          id="naam"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="off"
          placeholder="bijnaam"
          onChange={(e) => setName(e.target.value)}
          aria-describedby="naam-hulp"
        />
        <p id="naam-hulp" className="mt-1 text-xs text-muted-foreground">
          2 tot 16 letters, cijfers of spaties
        </p>
        {r && (
          <p className="mt-2 text-sm" data-testid="mijn-rating">
            Rating <b>{r.rating}</b>
            {r.games > 0 && (
              <span className="text-muted-foreground">
                {" "}
                · {r.games} gewaardeerde {r.games === 1 ? "pot" : "potten"} · {r.wins}{" "}
                {r.wins === 1 ? "zege" : "zeges"} · beste {r.peak}
              </span>
            )}
            <span className="block text-xs text-muted-foreground">je rating wordt in deze browser bewaard</span>
          </p>
        )}
      </section>

      {error && (
        <p role="alert" className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <section className="tegel" aria-labelledby="nu-spelen">
        <h2 id="nu-spelen" className="mb-2 text-xl">
          Nu spelen
        </h2>
        <div role="radiogroup" aria-label="Tafelgrootte" className="mb-1 flex flex-wrap gap-2">
          {QUICK_PLAY_SIZES.map((s) => (
            <Button
              key={s}
              type="button"
              role="radio"
              aria-checked={size === s}
              variant={size === s ? "default" : "outline"}
              size="sm"
              onClick={() => saveSize(s)}
            >
              {QUICK_PLAY_TABLES[s].label}
            </Button>
          ))}
        </div>
        <p className="mb-3 text-xs text-muted-foreground">{SIZE_HINT[size]}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <div>
            <Button
              className="w-full"
              disabled={busy !== null}
              onClick={() => go("rated", (n) => quick({ data: { key: playerKey(), name: n, figuur, thema, size, rated: true } }))}
            >
              {busy === "rated" ? "Zoeken…" : "▶ Gewaardeerd ◀"}
            </Button>
            <p className="mt-1 text-xs text-muted-foreground">rond jouw rating · die verandert mee</p>
          </div>
          <div>
            <Button
              className="w-full"
              variant="secondary"
              disabled={busy !== null}
              onClick={() => go("quick", (n) => quick({ data: { key: playerKey(), name: n, figuur, thema, size, rated: false } }))}
            >
              {busy === "quick" ? "Zoeken…" : "Snel spelen"}
            </Button>
            <p className="mt-1 text-xs text-muted-foreground">ongewaardeerd · gewoon voor de lol</p>
          </div>
        </div>
      </section>

      <section className="tegel" aria-labelledby="hosten">
        <h2 id="hosten" className="mb-2 text-xl">
          Zelf hosten
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            disabled={busy !== null}
            onClick={() => go("host", (n) => create({ data: { key: playerKey(), name: n, figuur, thema, isPrivate } }))}
          >
            {busy === "host" ? "Openen…" : "▼ Host een kamer ▼"}
          </Button>
          <Button variant="outline" onClick={() => setIsPrivate((v) => !v)}>
            {isPrivate ? "Privé · alleen met code" : "Openbaar · in de lijst"}
          </Button>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {isPrivate ? "vrienden doen mee met de code" : "iedereen kan meedoen vanuit de lijst"}
        </p>
      </section>

      <section className="tegel" aria-labelledby="met-code">
        <h2 id="met-code" className="mb-2 text-xl">
          Meedoen met code
        </h2>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            joinByCode(code);
          }}
        >
          <Input
            aria-label="Kamercode"
            className="max-w-32 uppercase"
            value={code}
            maxLength={ROOM_CODE_LENGTH}
            autoComplete="off"
            placeholder="ABCD"
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
          <Button type="submit" disabled={busy !== null}>
            Meedoen
          </Button>
        </form>
        <p className="mt-1 text-xs text-muted-foreground">kamercodes zijn 4 letters</p>
      </section>

      <section className="tegel" aria-labelledby="openbaar">
        <h2 id="openbaar" className="mb-2 text-xl">
          Openbare kamers{" "}
          {rooms.data?.ok && rooms.data.rooms.length > 0 && (
            <span className="text-sm font-normal text-muted-foreground">· {rooms.data.rooms.length}</span>
          )}
        </h2>
        {rooms.isError ? (
          <p className="text-sm text-muted-foreground">De kamers zijn nu niet bereikbaar. We proberen het opnieuw…</p>
        ) : !rooms.data ? (
          <p className="text-sm text-muted-foreground">Kamers laden…</p>
        ) : rooms.data.rooms.length === 0 ? (
          <p className="text-sm text-muted-foreground">Er zijn nu geen open kamers. Host er zelf één!</p>
        ) : (
          <ul className="divide-y" data-testid="kamerlijst">
            {rooms.data.rooms.map((room) => {
              const full = room.players >= room.maxPlayers;
              const playing = room.phase !== "lobby";
              return (
                <li key={room.code} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2 text-sm">
                  <div className="min-w-0">
                    <span className="font-mono font-semibold">{room.code}</span>{" "}
                    <span className="break-words">{room.host}</span>
                    <span className="text-muted-foreground"> · {THEMA[room.thema].naam}</span>
                    <span className="block text-xs text-muted-foreground">
                      {room.players}/{room.maxPlayers} · {playing ? "BEZIG" : "IN DE LOBBY"}
                      {room.queue ? ` · ${room.rated ? "gewaardeerd" : "snel spelen"}` : ""}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy !== null || (full && !playing)}
                    onClick={() => joinByCode(room.code)}
                  >
                    {playing ? "Kijken ▸" : full ? "Vol" : "Meedoen ▸"}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Kader>
  );
}
