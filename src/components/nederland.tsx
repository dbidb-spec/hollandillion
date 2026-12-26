/** Alle tekeningen van Ketelkoorts: Delfts blauw met oranje. Zelf getekend in SVG. */
import type { ReactNode } from "react";

const BLAUW = "#1d3f94";
const DIEP = "#12265c";
const LICHT = "#cfdcf3";
const ORANJE = "#ff7a1a";
const GEEL = "#ffd166";
const WIT = "#fbfdff";

type Gevel = "trap" | "klok" | "tuit" | "hals" | "lijst" | "punt";
const GEVELS: Gevel[] = ["trap", "klok", "tuit", "hals", "lijst", "punt"];
const DAK: Record<Gevel, string> = {
  trap: "M0 40V30H8V21H16V12H24V4H36V12H44V21H52V30H60V40Z",
  klok: "M0 40C10 38 12 28 14 20C16 10 22 5 30 5S44 10 46 20C48 28 50 38 60 40Z",
  tuit: "M0 40L24 12V4H36V12L60 40Z",
  hals: "M0 40V34C10 34 16 30 16 22V10L30 2L44 10V22C44 30 50 34 60 34V40Z",
  lijst: "M-3 40V31H63V40ZM4 31V26H56V31Z",
  punt: "M0 40L30 6L60 40Z",
};

/** Eén grachtenpand. `licht` = aantal verlichte rijen ramen (0 tot 3). */
function Pand({ x, gevel, hoogte, licht, kleur, kroon, actief }: {
  x: number; gevel: Gevel; hoogte: number; licht: number; kleur: string; kroon?: boolean; actief?: boolean;
}) {
  const top = 170 - hoogte;
  return (
    <g transform={`translate(${x} ${top})`}>
      <path d={DAK[gevel]} fill={kleur} stroke={DIEP} strokeWidth="2" strokeLinejoin="round" />
      <rect y="40" width="60" height={hoogte - 40} fill={kleur} stroke={DIEP} strokeWidth="2" />
      <circle cx="30" cy="25" r="4.5" fill={licht >= 3 ? GEEL : WIT} stroke={DIEP} strokeWidth="1.5" />
      {[0, 1, 2].map((r) => {
        const y = 48 + r * ((hoogte - 78) / 3);
        const aan = licht > 2 - r;
        return [8, 34].map((rx) => (
          <g key={`${r}-${rx}`}>
            <rect x={rx} y={y} width="18" height="17" fill={aan ? GEEL : WIT} stroke={DIEP} strokeWidth="1.5" />
            <path d={`M${rx + 9} ${y}v17M${rx} ${y + 7}h18`} stroke={DIEP} strokeWidth="1" />
          </g>
        ));
      })}
      <path d={`M22 ${hoogte}v-20a8 8 0 0 1 16 0v20z`} fill={actief ? ORANJE : DIEP} stroke={DIEP} strokeWidth="1.5" />
      {kroon && <Kroontje x={16} y={-17} />}
    </g>
  );
}

function Kroontje({ x, y, schaal = 1 }: { x: number; y: number; schaal?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${schaal})`} stroke={DIEP} strokeWidth="1.5" strokeLinejoin="round">
      <path d="M1 18L0 5L8 11L14 1L20 11L28 5L27 18Z" fill={GEEL} />
      <circle cx="14" cy="13" r="2" fill={ORANJE} stroke="none" />
      <circle cx="7" cy="14" r="1.5" fill={BLAUW} stroke="none" />
      <circle cx="21" cy="14" r="1.5" fill={BLAUW} stroke="none" />
    </g>
  );
}

const HOOGTES = [120, 134, 112, 128, 116, 126];
const KLEUREN = ["#5f82cc", LICHT, "#88a4dd", BLAUW, "#b3c6ec", "#4669b9"];

/** Zes panden voor Het Dagtreksel: hoe zeldzamer het antwoord, hoe meer ramen branden. */
export function Gracht({ uitslagen, nu }: { uitslagen: ({ soort: 1 | 2 | 3 } | null)[]; nu: number | null }) {
  const goed = uitslagen.filter(Boolean).length;
  return (
    <svg viewBox="0 0 400 200" className="block w-full" role="img" aria-label={`Gracht: ${goed} van 6 panden verlicht`}>
      <Water breed={400} />
      {GEVELS.map((g, i) => (
        <Pand key={g} x={8 + i * 65} gevel={g} hoogte={HOOGTES[i]} kleur={KLEUREN[i]} licht={uitslagen[i]?.soort ?? 0}
          kroon={uitslagen[i]?.soort === 3} actief={nu === i} />
      ))}
    </svg>
  );
}

const Water = ({ breed }: { breed: number }) => (
  <g>
    <rect y="170" width={breed} height="30" fill={BLAUW} />
    <rect y="168" width={breed} height="5" fill={DIEP} />
    {Array.from({ length: Math.ceil(breed / 50) }, (_, i) => (
      <path key={i} d={`M${i * 50 + (i % 2) * 14} ${181 + (i % 3) * 6}q6 -4 12 0t12 0`} fill="none" stroke={LICHT} strokeWidth="1.5" strokeLinecap="round" />
    ))}
  </g>
);

function Molen() {
  return (
    <g transform="translate(325 0)" stroke={DIEP} strokeWidth="2" strokeLinejoin="round">
      <path d="M20 170L31 84H69L80 170Z" fill={WIT} />
      <path d="M14 134H86V141H14Z" fill={BLAUW} />
      <path d="M29 84C29 66 38 60 50 60S71 66 71 84Z" fill={BLAUW} />
      <path d="M43 170v-15a7 7 0 0 1 14 0v15z" fill={ORANJE} />
      <rect x="44" y="104" width="12" height="13" fill={GEEL} />
      <g className="wieken">
        {[45, 135, 225, 315].map((h) => (
          <g key={h} transform={`rotate(${h} 50 76)`}>
            <path d="M50 76V12" strokeWidth="3" />
            <path d="M51 58V13H64V58Z" fill={WIT} strokeWidth="1.5" />
            <path d="M51 24H64M51 35H64M51 46H64" strokeWidth="1" />
          </g>
        ))}
      </g>
      <circle cx="50" cy="76" r="4" fill={ORANJE} />
    </g>
  );
}

/** Herhaalt een tekening op vaste grootte, zodat er op geen enkel scherm iets wordt afgesneden. */
function Strook({ children }: { children: ReactNode }) {
  return <div className="flex overflow-hidden" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <div key={i} className="shrink-0">{children}</div>)}</div>;
}

function Fiets({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 142)`} fill="none" stroke={DIEP} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="18" r="8.5" />
      <circle cx="41" cy="18" r="8.5" />
      <path d="M9 18L17 5H35M17 5L24 18H9M24 18L36 7M41 18L34 0H40M13 5H20" stroke={ORANJE} strokeWidth="2.5" />
    </g>
  );
}

function Tulpen({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 140)`} strokeLinejoin="round">
      {[0, 14, 28].map((d, i) => (
        <g key={d} transform={`translate(${d} ${i % 2 ? -5 : 0})`}>
          <path d="M5 12V34M5 28Q-1 24 -2 16M5 28Q11 24 12 16" fill="none" stroke="#3b7a57" strokeWidth="2.5" />
          <path d="M-1 0L2 4L5 -2L8 4L11 0V8Q11 14 5 14T-1 8Z" fill={i % 2 ? "#d7263d" : ORANJE} stroke={DIEP} strokeWidth="1.5" />
        </g>
      ))}
    </g>
  );
}

/** De horizon onderaan elke pagina. */
export function Horizon() {
  return (
    <Strook><svg viewBox="0 0 800 200" className="block h-40 w-[640px] sm:h-50 sm:w-[800px]">
      <Water breed={800} />
      <path d="M262 170Q380 156 525 170Z" fill="#8fb996" stroke={DIEP} strokeWidth="2" />
      {[...GEVELS, ...GEVELS.slice(0, 2)].map((g, i) => (
        <Pand key={i} x={(i < 4 ? 6 : 284) + i * 62} gevel={g} hoogte={HOOGTES[(i * 5) % 6]} kleur={KLEUREN[(i * 7 + 1) % 6]} licht={[1, 3, 0, 2][i % 4]} actief={i % 3 === 0} />
      ))}
      <Fiets x={266} />
      <Tulpen x={426} />
      <Tulpen x={476} />
      <Molen />
    </svg></Strook>
  );
}

/** Vlaggetjeslijn: rood-wit-blauw met oranje. */
export function Vlaggetjes() {
  const kleuren = ["#c8202f", WIT, BLAUW, ORANJE];
  return (
    <Strook><svg viewBox="0 0 800 44" className="block h-11 w-[800px]">
      {[0, 200, 400, 600].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 2Q100 26 200 2" fill="none" stroke={DIEP} strokeWidth="2" />
          {Array.from({ length: 8 }, (_, i) => {
            const vx = 12 + i * 25;
            const t = vx / 200;
            const y = 2 + 48 * t * (1 - t);
            return <path key={i} d={`M${vx - 9} ${y}H${vx + 9}L${vx} ${y + 21}Z`} fill={kleuren[i % 4]} stroke={DIEP} strokeWidth="1.5" strokeLinejoin="round" />;
          })}
        </g>
      ))}
    </svg></Strook>
  );
}

/** De ketel: Delfts blauw porselein, met een kroon als deksel. */
export function Ketel({ stand, className = "" }: { stand: "pruttelt" | "kookt" | "rust"; className?: string }) {
  return (
    <svg viewBox="0 0 160 140" className={`${className} ${stand === "pruttelt" ? "pruttel" : ""}`} aria-hidden>
      {stand !== "rust" && (
        <g fill="none" stroke={stand === "kookt" ? ORANJE : "#88a4dd"} strokeWidth="5" strokeLinecap="round" className="stoom">
          <path d="M146 40q-8 -8 0 -16t0 -16" />
          {stand === "kookt" && <path d="M58 24q-8 -7 0 -13M102 24q8 -7 0 -13M132 34q-8 -8 0 -16" />}
        </g>
      )}
      <g stroke={DIEP} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M34 62C2 54 2 108 38 104" fill="none" strokeWidth="10" />
        <path d="M34 62C2 54 2 108 38 104" fill="none" stroke={ORANJE} strokeWidth="5" />
        <path d="M116 92C134 92 128 58 148 50L154 58C142 68 146 112 112 112Z" fill={WIT} />
        <path d="M80 50C38 50 26 76 26 94C26 118 48 130 80 130S134 118 134 94C134 76 122 50 80 50Z" fill={WIT} />
        <path d="M50 54Q80 40 110 54Q80 63 50 54Z" fill={BLAUW} />
      </g>
      <Kroontje x={57} y={13} schaal={1.65} />
      <g fill="none" stroke={BLAUW} strokeWidth="2.5" strokeLinecap="round">
        <path d="M34 78Q80 92 126 78M36 116Q80 128 124 116" />
        <path d="M80 112V98M80 108Q70 108 68 100M80 108Q90 108 92 100" />
        <path d="M44 104q5 -8 10 0t10 0M96 104q5 -8 10 0t10 0" />
      </g>
      <path d="M72 88L76 92L80 86L84 92L88 88V95Q88 101 80 101T72 95Z" fill={ORANJE} stroke={DIEP} strokeWidth="1.5" />
    </svg>
  );
}

/** Een vaasje bier: één leven. */
export function Biertje({ leeg = false }: { leeg?: boolean }) {
  return (
    <svg viewBox="0 0 20 28" className="inline-block h-6 w-auto" aria-hidden>
      <path d="M3 7H17L15 26H5Z" fill={leeg ? "none" : "#f5a623"} stroke={DIEP} strokeWidth="1.8" strokeLinejoin="round" />
      {!leeg && <path d="M2 9C0 5 4 2 6 4C7 1 12 1 13 4C16 2 20 5 18 9Q14 12 10 9T2 9Z" fill={WIT} stroke={DIEP} strokeWidth="1.5" strokeLinejoin="round" />}
    </svg>
  );
}
export const Biertjes = ({ aantal }: { aantal: number }) => (
  <span className="inline-flex items-end gap-0.5" role="img" aria-label={aantal === 1 ? "1 biertje over" : `${aantal} biertjes over`}>
    {aantal > 0 ? Array.from({ length: aantal }, (_, i) => <Biertje key={i} />) : <Biertje leeg />}
  </span>
);

/** Koning Leeuw, de gastheer. Verzonnen figuur, naar de leeuw als nationaal symbool. */
export function KoningLeeuw({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 210" className={className} aria-hidden>
      <g stroke={DIEP} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M40 210C40 168 64 150 98 150S156 168 156 210Z" fill={BLAUW} />
        <path d="M62 160L128 210H98L48 174Z" fill={ORANJE} />
        <circle cx="122" cy="178" r="8" fill={GEEL} />
        <path d="M98 34C112 24 124 32 128 42C142 40 152 50 150 62C162 68 166 82 158 92C164 106 156 118 146 120C144 134 130 142 120 138C110 150 86 150 76 138C66 142 52 134 50 120C40 118 32 106 38 92C30 82 34 68 46 62C44 50 54 40 68 42C72 32 84 24 98 34Z" fill={ORANJE} />
        <circle cx="66" cy="66" r="10" fill="#ffc987" />
        <circle cx="130" cy="66" r="10" fill="#ffc987" />
        <path d="M98 54C124 54 136 72 136 92C136 116 118 130 98 130S60 116 60 92C60 72 72 54 98 54Z" fill="#ffc987" />
        <path d="M98 98C112 92 124 100 121 111C118 122 104 121 98 115C92 121 78 122 75 111C72 100 84 92 98 98Z" fill={WIT} strokeWidth="2.5" />
        <path d="M88 93H108L98 103Z" fill={DIEP} />
        <path d="M74 73Q81 68 87 73M109 73Q115 68 122 73" fill="none" />
      </g>
      <g fill={DIEP}>
        <circle cx="81" cy="83" r="4.5" />
        <circle cx="115" cy="83" r="4.5" />
        <path d="M91 119Q98 128 105 119Z" />
        <circle cx="84" cy="110" r="1.6" /><circle cx="89" cy="113" r="1.6" /><circle cx="112" cy="110" r="1.6" /><circle cx="107" cy="113" r="1.6" />
      </g>
      <Kroontje x={65} y={0} schaal={2.35} />
      <g transform="translate(150 118)" stroke={DIEP} strokeWidth="3.5" strokeLinejoin="round">
        <path d="M-10 84C-8 66 -2 58 6 56L16 74C8 80 6 88 6 92Z" fill={BLAUW} />
        <path d="M2 12H36L32 58H6Z" fill="#f5a623" />
        <path d="M0 16C-6 6 4 0 9 4C12 -4 25 -4 27 4C34 0 43 8 37 16Q28 24 19 16T0 16Z" fill={WIT} />
        <path d="M0 36Q10 30 20 35Q24 40 19 43Q23 48 17 51Q19 57 11 59Q2 60 -2 52Z" fill="#ffc987" />
      </g>
    </svg>
  );
}

/** Kader om elke pagina: vlaggetjes boven, gracht en molen onder. */
export function Plein({ children, breed = "max-w-3xl" }: { children: ReactNode; breed?: string }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <Vlaggetjes />
      <main className={`mx-auto flex w-full ${breed} flex-1 flex-col gap-5 px-4 pt-4 pb-10`}>{children}</main>
      <Horizon />
    </div>
  );
}
