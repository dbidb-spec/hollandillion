/** Tekeningen voor de wereld Films & series: een oud filmpaleis. Zelf getekend. */
import { Strook } from "./nederland";
import type { Stand, Uitslagen } from "./werelden";

const INKT = "#2b0a10";
const ROOD = "#a3192e";
const CREME = "#fff1d0";
const GOUD = "#f0b43c";

const Korrel = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-9 3C-15 -3 -9 -12 -2 -9C0 -16 11 -14 10 -6C17 -5 16 5 9 6C8 13 -3 13 -4 7C-7 8 -10 6 -9 3Z" fill={CREME} stroke={INKT} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M-1 1Q3 -4 6 0" fill="none" stroke={GOUD} strokeWidth="3" strokeLinecap="round" />
  </g>
);

/** Popje, een emmer popcorn met zonnebril die alle premières afloopt. */
export function Popje({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 210" className={className} aria-hidden>
      <g stroke={INKT} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M52 128Q22 128 20 98M148 128Q174 136 180 112" fill="none" strokeWidth="9" />
        <path d="M78 186V204H62M122 186V204H138" fill="none" strokeWidth="9" />
        {[[58, 66], [80, 50], [104, 44], [128, 52], [146, 68], [70, 78], [95, 70], [120, 74], [138, 82]].map(([x, y]) => <Korrel key={x} x={x} y={y} s={1.5} />)}
        <path d="M44 84H156L140 190H60Z" fill={CREME} />
        <path d="M66 84H88L90 190H76ZM112 84H134L124 190H110Z" fill={ROOD} />
        <path d="M44 84H156L154 98H46Z" fill={GOUD} />
        <path d="M58 112H142L138 134Q124 142 112 134L104 118H96L88 134Q76 142 62 134Z" fill={INKT} />
        <path d="M70 118L80 118M116 118L126 118" stroke={CREME} strokeWidth="3" />
        <path d="M86 144Q100 156 114 144" fill="none" />
        <path d="M100 174L84 166V184ZM100 174L116 166V184Z" fill={INKT} strokeWidth="3" />
        <circle cx="20" cy="92" r="9" fill={CREME} />
        <path d="M172 112L186 112L183 96H175Z" fill={GOUD} />
        <path d="M179 58L184 70L197 71L187 80L190 93L179 86L168 93L171 80L161 71L174 70Z" fill={GOUD} />
      </g>
    </svg>
  );
}

export function Popcornpan({ stand, className = "" }: { stand: Stand; className?: string }) {
  return (
    <svg viewBox="0 0 180 150" className={`${className} ${stand === "heet" ? "pruttel" : ""}`} aria-hidden>
      {stand !== "rust" && (
        <g className="stoom">
          <Korrel x={42} y={40} /><Korrel x={78} y={22} s={1.2} /><Korrel x={108} y={36} />
          {stand === "mis" && <><Korrel x={20} y={18} s={1.3} /><Korrel x={130} y={14} s={1.4} /><Korrel x={56} y={12} /><Korrel x={156} y={44} s={1.1} /></>}
        </g>
      )}
      <g stroke={INKT} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d={stand === "rust" ? "M22 72Q72 34 122 72Z" : "M16 62Q60 22 116 46Z"} fill={GOUD} />
        <circle cx={stand === "rust" ? 72 : 63} cy={stand === "rust" ? 50 : 35} r="6" fill={INKT} />
        <path d="M118 88L170 78V90L118 102Z" fill={INKT} />
        <path d="M18 74H126V112Q126 132 106 132H38Q18 132 18 112Z" fill={ROOD} />
        <path d="M12 74H132V84H12Z" fill={GOUD} />
        <path d="M32 98V112" stroke={CREME} fill="none" />
      </g>
      {stand !== "rust" && <path d="M34 148q6 -14 12 0q6 -14 12 0q6 -14 12 0q6 -14 12 0q6 -14 12 0q6 -14 12 0" fill="none" stroke={GOUD} strokeWidth="5" strokeLinejoin="round" />}
    </svg>
  );
}

export const Kaartje = ({ leeg = false }: { leeg?: boolean }) => (
  <svg viewBox="0 0 30 20" className="inline-block h-5 w-auto" aria-hidden>
    <path d="M2 2H28V7A3 3 0 0 0 28 13V18H2V13A3 3 0 0 0 2 7Z" fill={leeg ? "none" : GOUD} stroke={INKT} strokeWidth="2" strokeLinejoin="round" transform={leeg ? "rotate(-8 15 10)" : undefined} />
    {!leeg && <path d="M15 5L16.4 8.4L20 8.6L17.2 11L18.2 14.5L15 12.6L11.8 14.5L12.8 11L10 8.6L13.6 8.4Z" fill={ROOD} />}
  </svg>
);

const Ster = ({ x, y, aan }: { x: number; y: number; aan: boolean }) => (
  <path transform={`translate(${x} ${y})`} d="M0 -7L2 -2.2L7 -2L3 1.4L4.4 6.4L0 3.6L-4.4 6.4L-3 1.4L-7 -2L-2 -2.2Z" fill={aan ? GOUD : "none"} stroke={aan ? INKT : "#8a6d5a"} strokeWidth="1.2" />
);

/** Zes beeldjes op een filmstrook; hoe zeldzamer het antwoord, hoe meer sterren. */
export function Doeken({ uitslagen, nu }: { uitslagen: Uitslagen; nu: number | null }) {
  const beelden = ["M6 44L20 22L30 36L38 26L54 44Z", "M14 44V26H22V18H30V30H38V22H46V44Z", "M6 44Q18 30 30 38T54 34V44Z", "M30 16L36 30H24ZM10 44Q30 26 50 44Z", "M12 44C12 24 48 24 48 44ZM27 27V14H33V27Z", "M8 44L16 34H44L52 44ZM20 34V24H40V34Z"];
  return (
    <svg viewBox="0 0 400 104" className="block w-full" role="img" aria-label={`Filmstrook: ${uitslagen.filter(Boolean).length} van 6 beelden belicht`}>
      <rect width="400" height="104" rx="4" fill={INKT} />
      {Array.from({ length: 25 }, (_, i) => <g key={i} fill={CREME}><rect x={4 + i * 16} y="5" width="8" height="8" rx="2" /><rect x={4 + i * 16} y="91" width="8" height="8" rx="2" /></g>)}
      {beelden.map((d, i) => {
        const s = uitslagen[i]?.soort ?? 0;
        return (
          <g key={i} transform={`translate(${5 + i * 65.5} 19)`}>
            <rect width="62" height="66" rx="3" fill={s ? CREME : "#5b2a30"} stroke={nu === i ? GOUD : "none"} strokeWidth="4" />
            <circle cx="46" cy="12" r="5" fill={s ? GOUD : "#7a4048"} />
            <path d={d} fill={s ? ROOD : "#7a4048"} />
            {nu === i && <path d="M24 18L42 28L24 38Z" fill={GOUD} />}
            {[0, 1, 2].map((n) => <Ster key={n} x={14 + n * 17} y={55} aan={n < s} />)}
          </g>
        );
      })}
    </svg>
  );
}

/** Gordijnval met gouden franje. */
export function Valletje() {
  return (
    <Strook>
      <svg viewBox="0 0 800 52" className="block h-13 w-[800px]">
        {Array.from({ length: 10 }, (_, i) => (
          <g key={i} transform={`translate(${i * 80} 0)`}>
            <path d="M0 0H80V22Q40 64 0 22Z" fill={GOUD} />
            <path d="M0 0H80V16Q40 58 0 16Z" fill="#c2213a" stroke={INKT} strokeWidth="2" />
            <path d="M20 0Q24 18 32 34M60 0Q56 18 48 34M40 0V36" fill="none" stroke="#8c1427" strokeWidth="3" />
          </g>
        ))}
        <rect width="800" height="7" fill={GOUD} stroke={INKT} strokeWidth="2" />
      </svg>
    </Strook>
  );
}

/** Rijen stoelen met publiek, van achteren gezien, in het licht van het doek. */
export function Publiek() {
  const hoofden = ["M-13 0C-15 -30 15 -30 13 0Z", "M-14 6C-22 -34 22 -34 14 6Z", "M-13 0C-15 -28 15 -28 13 0ZM-4 -22a7 7 0 1 1 8 0Z", "M-13 0V-14H-20V-18H20V-14H13V0ZM-11 -18V-31H11V-18Z"];
  return (
    <Strook>
      <svg viewBox="0 0 800 200" className="block h-40 w-[640px] sm:h-50 sm:w-[800px]">
        <path d="M400 0L40 200H760Z" fill={GOUD} opacity="0.16" />
        {[0, 1].map((rij) => (
          <g key={rij} transform={`translate(${rij * -40} ${100 + rij * 52})`}>
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={`translate(${30 + i * 80} 0)`}>
                {(i * 5 + rij) % 7 !== 3 && <path d={hoofden[(i + rij * 2) % 4]} fill={INKT} stroke={GOUD} strokeWidth="1.5" strokeOpacity="0.55" />}
                <path d="M-34 60V14Q-34 -4 -18 -4H18Q34 -4 34 14V60Z" fill={rij ? "#7d1226" : "#5f0d1d"} stroke={INKT} strokeWidth="3" />
                <path d="M-22 60V18Q-22 8 -12 8H12Q22 8 22 18V60" fill="none" stroke={INKT} strokeOpacity="0.45" strokeWidth="2" />
              </g>
            ))}
          </g>
        ))}
      </svg>
    </Strook>
  );
}
