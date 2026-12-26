import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WERELD } from "@/components/werelden";
import { ROOM_CODE_LENGTH, normalizeCode } from "@/game/constants";
import { THEMA, THEMAS } from "@/game/themas";
import { foutTekst } from "@/game-client/teksten";

const OMSCHRIJVING = "Quizzen over Nederland, games, films & series en muziek. Speel de dagelijkse ronde of geef samen de ketel door.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ketelkoorts · kies je wereld" },
      { name: "description", content: OMSCHRIJVING },
      { property: "og:title", content: "Ketelkoorts" },
      { property: "og:description", content: OMSCHRIJVING },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Start,
});

function Start() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [fout, setFout] = useState<string | null>(null);

  function meedoen(e: FormEvent) {
    e.preventDefault();
    const schoon = normalizeCode(code);
    if (!schoon) return setFout(foutTekst("code"));
    void navigate({ to: "/kamer/$code", params: { code: schoon } });
  }

  return (
    <main className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 px-5 py-5 sm:px-8">
        <div>
          <h1 className="text-5xl leading-none sm:text-6xl">Ketelkoorts</h1>
          <p className="mt-2 font-semibold">Weet jij iets wat niemand anders noemt? Kies je wereld.</p>
        </div>
        <form onSubmit={meedoen} className="flex flex-wrap items-center gap-2">
          <Input
            aria-label="Kamercode" className="max-w-36 uppercase" value={code} maxLength={ROOM_CODE_LENGTH} autoComplete="off"
            placeholder="Kamercode" onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
          <Button type="submit">Meedoen</Button>
          {fout && <p role="alert" className="w-full text-sm text-destructive">{fout}</p>}
        </form>
      </header>
      <nav aria-label="Werelden" className="flex flex-1 flex-col md:flex-row">
        {THEMAS.map((t) => {
          const { Mascotte } = WERELD[t];
          return (
            <Link
              key={t} to="/$thema" params={{ thema: t }} data-thema={t}
              className="wereld paneel flex items-center gap-4 overflow-hidden px-5 py-5 md:flex-col md:items-stretch md:justify-between md:px-6 md:pt-8 md:pb-0"
            >
              <span className="min-w-0 flex-1 md:flex-none">
                <span className="block font-krul text-3xl leading-tight lg:text-4xl">{THEMA[t].naam}</span>
                <span className="mt-2 block text-sm font-medium md:text-base">{THEMA[t].pitch}</span>
              </span>
              <span className="figuur block w-24 shrink-0 md:mx-auto md:w-full md:max-w-60"><span className="block" style={{ viewTransitionName: `mascotte-${t}` }}><Mascotte className="deint block max-h-[46vh] w-full" /></span></span>
            </Link>
          );
        })}
      </nav>
    </main>
  );
}
