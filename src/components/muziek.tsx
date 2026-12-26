/** Tekeningen voor de wereld Muziek: een concertposter in drie kleuren inkt. Zelf getekend. */
import { Strook } from "./nederland";
import type { Stand, Uitslagen } from "./werelden";

const INKT = "#2a1656";
const ROZE = "#ff5d8f";
const MINT = "#35c9b5";
const GEEL = "#ffd22e";
const WIT = "#fffdf4";

/** Cas, een cassettebandje met koptelefoon. */
export function Cassette({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 210" className={className} aria-hidden>
      <g stroke={INKT} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M30 128Q8 140 14 164M170 128Q194 112 184 86" fill="none" strokeWidth="9" />
        <path d="M74 166L68 200H52M126 166L132 200H148" fill="none" strokeWidth="9" />
        <path d="M34 88C30 10 170 10 166 88" fill="none" strokeWidth="11" />
        <rect x="24" y="62" width="152" height="106" rx="12" fill={ROZE} />
        <rect x="38" y="74" width="124" height="66" rx="8" fill={WIT} />
        <path d="M38 126H162" stroke={MINT} strokeWidth="7" strokeLinecap="butt" />
        <circle cx="72" cy="98" r="15" fill={INKT} /><circle cx="128" cy="98" r="15" fill={INKT} />
        <path d="M88 110Q100 122 112 110" fill="none" />
        <path d="M56 168L62 150H138L144 168Z" fill={GEEL} />
        <rect x="10" y="78" width="24" height="42" rx="10" fill={MINT} /><rect x="166" y="78" width="24" height="42" rx="10" fill={MINT} />
      </g>
      <circle cx="76" cy="94" r="5" fill={WIT} /><circle cx="132" cy="94" r="5" fill={WIT} />
      <g fill={INKT}><path d="M176 30V58a9 7 0 1 1 -5 -6V22L192 16V28Z" /></g>
    </svg>
  );
}

export function Versterker({ stand, className = "" }: { stand: Stand; className?: string }) {
  const hoek = stand === "rust" ? -40 : stand === "heet" ? 28 : 52;
  return (
    <svg viewBox="0 0 170 150" className={`${className} ${stand === "heet" ? "pruttel" : ""}`} aria-hidden>
      {stand !== "rust" && (
        <g className="stoom" fill={GEEL} stroke={INKT} strokeWidth="4" strokeLinejoin="round">
          <path d="M34 2L22 20H32L26 34L44 14H34L40 2Z" /><path d="M142 2L130 20H140L134 34L152 14H142L148 2Z" />
          {stand === "mis" && <path d="M90 -2L74 16H86L78 34L102 10H90L98 -2Z" fill={ROZE} />}
        </g>
      )}
      <g stroke={INKT} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M62 38Q85 22 108 38" fill="none" strokeWidth="7" />
        <rect x="12" y="38" width="146" height="100" rx="12" fill={stand === "mis" ? ROZE : MINT} />
        <rect x="24" y="48" width="122" height="28" rx="6" fill={WIT} />
        <path d="M56 70A24 24 0 0 1 98 70" fill="none" strokeWidth="3" />
        <path d="M77 74V56" transform={`rotate(${hoek} 77 74)`} stroke={ROZE} strokeWidth="4" />
        <circle cx="38" cy="62" r="6" fill={GEEL} strokeWidth="4" /><circle cx="116" cy="62" r="6" fill={GEEL} strokeWidth="4" /><circle cx="134" cy="62" r="6" fill={ROZE} strokeWidth="4" />
        <circle cx="54" cy="106" r="22" fill={INKT} /><circle cx="116" cy="106" r="22" fill={INKT} />
        <circle cx="54" cy="106" r="9" fill={WIT} /><circle cx="116" cy="106" r="9" fill={WIT} />
        <path d="M30 140V146M140 140V146" strokeWidth="8" />
      </g>
    </svg>
  );
}

export const Plectrum = ({ leeg = false }: { leeg?: boolean }) => (
  <svg viewBox="0 0 24 26" className="inline-block h-6 w-auto" aria-hidden>
    <path d="M12 24C6 19 2 11 2 7C2 1 22 1 22 7C22 11 18 19 12 24Z" fill={leeg ? "none" : ROZE} stroke={INKT} strokeWidth="2.5" strokeLinejoin="round" strokeDasharray={leeg ? "3 3" : undefined} />
    {!leeg && <path d="M7 8Q12 5 17 8" fill="none" stroke={WIT} strokeWidth="2" strokeLinecap="round" />}
  </svg>
);

/** Zes geluidsmeters; hoe zeldzamer het antwoord, hoe harder ze uitslaan. */
export function Meters({ uitslagen, nu }: { uitslagen: Uitslagen; nu: number | null }) {
  return (
    <svg viewBox="0 0 400 150" className="block w-full" role="img" aria-label={`Geluidsmeters: ${uitslagen.filter(Boolean).length} van 6 slaan uit`}>
      <rect x="3" y="3" width="394" height="144" rx="16" fill={WIT} stroke={INKT} strokeWidth="5" />
      {Array.from({ length: 6 }, (_, i) => {
        const vol = [0, 3, 6, 9][uitslagen[i]?.soort ?? 0];
        return (
          <g key={i} transform={`translate(${22 + i * 61} 0)`}>
            {Array.from({ length: 9 }, (_, b) => (
              <rect key={b} x="0" y={122 - b * 13} width="50" height="9" rx="4.5" fill={b < vol ? (b < 3 ? MINT : b < 6 ? GEEL : ROZE) : "#e6dff2"} stroke={b < vol ? INKT : "none"} strokeWidth="2" />
            ))}
            <circle cx="25" cy="138" r={nu === i ? 5 : 3} fill={nu === i ? ROZE : INKT} />
          </g>
        );
      })}
    </svg>
  );
}

export function Pianotoetsen() {
  return (
    <Strook>
      <svg viewBox="0 0 840 44" className="block h-11 w-[840px]">
        {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${i * 40} 0h40v34a6 6 0 0 1 -6 6h-28a6 6 0 0 1 -6 -6z`} fill={WIT} stroke={INKT} strokeWidth="3" />)}
        {Array.from({ length: 21 }, (_, i) => ![2, 6].includes(i % 7) && <rect key={i} x={i * 40 + 28} y="-4" width="24" height="29" rx="4" fill={INKT} />)}
      </svg>
    </Strook>
  );
}

/** Podium met speakertorens en een publiek met de handen omhoog. */
export function Podium() {
  const Toren = ({ x }: { x: number }) => (
    <g transform={`translate(${x} 22)`} stroke={INKT} strokeWidth="4">
      {[0, 58, 116].map((y, i) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <rect width="84" height="58" rx="6" fill={[MINT, ROZE, MINT][i]} />
          <circle cx="42" cy="29" r="22" fill={INKT} /><circle cx="42" cy="29" r="9" fill={GEEL} className="dreun" />
        </g>
      ))}
    </g>
  );
  return (
    <Strook>
      <svg viewBox="0 0 800 200" className="block h-40 w-[640px] sm:h-50 sm:w-[800px]">
        <g fill={WIT} opacity="0.55"><path d="M200 0L110 200H250Z" /><path d="M400 0L310 200H490Z" /><path d="M600 0L550 200H700Z" /></g>
        <Toren x={16} /><Toren x={416} />
        {Array.from({ length: 21 }, (_, i) => {
          const x = i * 40;
          const y = 158 + ((i * 7) % 5) * 5;
          return (
            <g key={i} transform={`translate(${x} ${y})`} fill={INKT} stroke={INKT}>
              <path d="M-24 60Q-24 14 0 14T24 60Z" stroke={GEEL} strokeWidth="2" />
              <circle r="14" stroke={GEEL} strokeWidth="2" />
              {i % 3 !== 1 && <path d={i % 2 ? "M16 30L28 -14" : "M-16 30L-24 -22"} strokeWidth="9" strokeLinecap="round" />}
            </g>
          );
        })}
      </svg>
    </Strook>
  );
}
