/** Koppelt elke wereld aan zijn tekeningen, en het kader om elke pagina. */
import type { ComponentType, ReactNode } from "react";
import { THEMA, type Thema } from "@/game/themas";
import { Batterij, Pixelland, Robot, Speelhal, Spelcomputer } from "./games";
import { Doeken, Kaartje, Popcornpan, Popje, Publiek, Valletje } from "./film";
import { Cassette, Meters, Pianotoetsen, Plectrum, Podium, Versterker } from "./muziek";
import { Biertje, Gracht, Horizon, Ketel, KoningLeeuw, Vlaggetjes } from "./nederland";

export type Stand = "heet" | "mis" | "rust";
export type Uitslagen = ({ soort: 1 | 2 | 3 } | null)[];

type Wereld = {
  Mascotte: ComponentType<{ className?: string }>;
  Ding: ComponentType<{ stand: Stand; className?: string }>;
  Leven: ComponentType<{ leeg?: boolean }>;
  Voortgang: ComponentType<{ uitslagen: Uitslagen; nu: number | null }>;
  Boven: ComponentType;
  Onder: ComponentType;
};
export const WERELD: Record<Thema, Wereld> = {
  nederland: { Mascotte: KoningLeeuw, Ding: Ketel, Leven: Biertje, Voortgang: Gracht, Boven: Vlaggetjes, Onder: Horizon },
  games: { Mascotte: Robot, Ding: Spelcomputer, Leven: Batterij, Voortgang: Speelhal, Boven: () => null, Onder: Pixelland },
  film: { Mascotte: Popje, Ding: Popcornpan, Leven: Kaartje, Voortgang: Doeken, Boven: Valletje, Onder: Publiek },
  muziek: { Mascotte: Cassette, Ding: Versterker, Leven: Plectrum, Voortgang: Meters, Boven: Pianotoetsen, Onder: Podium },
};

export function Levens({ thema, aantal }: { thema: Thema; aantal: number }) {
  const { Leven } = WERELD[thema];
  const { leven, levens } = THEMA[thema];
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${aantal} ${aantal === 1 ? leven : levens} over`}>
      {aantal > 0 ? Array.from({ length: aantal }, (_, i) => <Leven key={i} />) : <Leven leeg />}
    </span>
  );
}

export function Kader({ thema, children, breed = "max-w-3xl", grond = true }: { thema: Thema; children: ReactNode; breed?: string; grond?: boolean }) {
  const { Boven, Onder } = WERELD[thema];
  return (
    <div data-thema={thema} className="wereld flex min-h-screen flex-col overflow-x-clip">
      <Boven />
      <main className={`mx-auto flex w-full ${breed} flex-1 flex-col gap-5 px-4 pt-6 pb-10`}>{children}</main>
      {grond && <Onder />}
    </div>
  );
}
