/** De speeltafel: het voorwerp zwelt op in het midden, de spelers zitten eromheen. Jij zit altijd onderaan. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Thema } from "@/game/themas";
import { Vonken } from "./beweging";
import { Personage, type Stemming } from "./personage";
import { Levens, WERELD } from "./werelden";

export type Zitplaats = { id: string; name: string; figuur: string; lives: number; points: number; left: boolean };
type Fase = "lobby" | "playing" | "pause" | "finished";

/** Het blad van de tafel, uitgerekt tot een ovaal. */
function Blad({ thema }: { thema: Thema }) {
  const rond = (n: number) => Array.from({ length: n }, (_, i) => (i * 360) / n);
  if (thema === "nederland")
    return (
      <>
        <circle r="150" fill="#fbfdff" stroke="#1d3f94" strokeWidth="5" /><circle r="138" fill="none" stroke="#88a4dd" strokeWidth="2" /><circle r="98" fill="#eef3fc" stroke="#1d3f94" strokeWidth="2.5" />
        <g className="draai" style={{ animationDuration: "90s" }}>{rond(16).map((h) => (
          <g key={h} transform={`rotate(${h})`}><path d="M0 -102C-12 -112 -10 -128 0 -134C10 -128 12 -112 0 -102Z" fill={h % 45 ? "#b3c6ec" : "#ff9345"} stroke="#1d3f94" strokeWidth="2" /><circle cy="-118" r="3" fill="#1d3f94" /></g>
        ))}</g>
      </>
    );
  if (thema === "games")
    return (
      <>
        <circle r="150" fill="#1f2a1c" /><circle r="142" fill="#9db56a" /><circle r="126" fill="#1f2a1c" /><circle r="118" fill="#d5e0a9" />
        <path d="M-100 -60H100M-114 -30H114M-118 0H118M-114 30H114M-100 60H100M-60 -100V100M-30 -114V114M0 -118V118M30 -114V114M60 -100V100" stroke="#b9ca86" strokeWidth="3" />
        <g className="draai" style={{ animationDuration: "24s", animationTimingFunction: "steps(48)" }}>{rond(12).map((h, i) => <rect key={h} x="-6" y="-140" width="12" height="12" fill={["#ff5470", "#ffd24a", "#5ec8d8"][i % 3]} transform={`rotate(${h})`} />)}</g>
      </>
    );
  if (thema === "film")
    return (
      <>
        <circle r="150" fill="#2b0a10" /><circle r="146" fill="none" stroke="#f0b43c" strokeWidth="4" /><circle r="122" fill="#a3192e" stroke="#f0b43c" strokeWidth="4" /><circle r="100" fill="#c2213a" /><circle r="70" fill="#d93a51" />
        {rond(24).map((h, i) => <circle key={h} className="lampje" style={{ animationDelay: `${(i % 2) * 0.6}s` }} cy="-134" r="6" fill="#ffe7ad" transform={`rotate(${h})`} />)}
      </>
    );
  return (
    <g className="draai" style={{ animationDuration: "9s" }}>
      <circle r="150" fill="#1b0d3d" stroke="#fffdf4" strokeWidth="5" />
      {[136, 124, 112, 100, 88].map((r) => <circle key={r} r={r} fill="none" stroke="#3b2572" strokeWidth="2.5" />)}
      <path d="M0 -146A146 146 0 0 1 90 -115L45 -57A73 73 0 0 0 0 -73ZM0 146A146 146 0 0 1 -90 115L-45 57A73 73 0 0 0 0 73Z" fill="#fff" opacity=".12" />
      <circle r="72" fill="#ff5d8f" stroke="#fffdf4" strokeWidth="4" /><path d="M-56 -26A62 62 0 0 1 -26 -56M56 26A62 62 0 0 1 26 56" fill="none" stroke="#ffd22e" strokeWidth="8" strokeLinecap="round" />
    </g>
  );
}

export function Speeltafel({ thema, fase, ronde, spelers, meId, hostId, holderId, druk, laatste, leeg = 0, perLeven, midden, weg }: {
  thema: Thema; fase: Fase; ronde: number; spelers: Zitplaats[]; meId: string | null; hostId: string | null; holderId: string | null;
  /** 0 = net begonnen, 1 = op knappen. */
  druk: number; laatste: { nr: number; by: string; label: string; punten: 1 | 2 | 3 } | null;
  leeg?: number; perLeven: number; midden?: ReactNode; weg?: (id: string) => void;
}) {
  const { Ding } = WERELD[thema];
  const n = Math.max(2, spelers.length + leeg);
  const ik = Math.max(0, spelers.findIndex((p) => p.id === meId));
  const graden = (i: number) => 90 + ((i - ik) * 360) / n;
  const plek = (i: number) => {
    const h = (graden(i) * Math.PI) / 180;
    return { left: `${(50 + 40 * Math.cos(h)).toFixed(3)}%`, top: `${(50 + 40 * Math.sin(h)).toFixed(3)}%` };
  };
  // De lichtbundel draait altijd langs de kortste weg naar wie aan de beurt is.
  const wie = spelers.findIndex((p) => p.id === holderId);
  const doel = wie < 0 ? null : graden(wie);
  const vorige = useRef(90);
  const [draai, setDraai] = useState(90);
  useEffect(() => {
    if (doel === null) return;
    vorige.current += ((((doel - vorige.current) % 360) + 540) % 360) - 180;
    setDraai(vorige.current);
  }, [doel]);

  const speelt = fase === "playing";
  const knal = fase === "pause";
  const maat = 0.72 + druk * 0.62;
  return (
    <div className={`tafel relative mx-auto w-full max-w-3xl ${knal ? "schud" : ""}`} style={{ "--druk": druk } as CSSProperties}>
      <svg viewBox="-200 -200 400 400" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <circle r="152" cy="9" fill="#000" opacity=".22" />
        <Blad thema={thema} />
        {speelt && doel !== null && (
          <g className="bundel" style={{ transform: `rotate(${draai}deg)` }}><path d="M20 -8L168 -44A174 174 0 0 1 168 44L20 8Z" /></g>
        )}
      </svg>

      <div className="absolute inset-0 grid place-items-center">
        <div className="relative grid w-[34cqmin] min-w-30 place-items-center">
          {speelt && <div className="gloed" />}
          {midden ?? (
            <div key={knal ? `knal-${ronde}` : `ronde-${ronde}`} className={knal ? "knal w-full" : "plof-in w-full"}>
              <div className="zwel" style={{ transform: `scale(${speelt ? maat : knal ? 1 : 0.9})` }}>
                <div className={speelt ? "beef" : "deint"}><Ding stand={speelt ? "heet" : knal ? "mis" : "rust"} className="w-full" /></div>
              </div>
            </div>
          )}
          {knal && <><div key={`flits-${ronde}`} className="schokgolf" /><Vonken key={ronde} thema={thema} aantal={44} ver={230} /></>}
          {speelt && laatste && <Vonken key={`${ronde}-${laatste.nr}`} thema={thema} aantal={laatste.punten * 8} ver={70 + laatste.punten * 30} wacht={0.35} />}
        </div>
      </div>

      <ul data-testid="spelers" aria-label="Spelers">
        {spelers.map((p, i) => {
          const beurt = p.id === holderId && (speelt || knal);
          const uit = fase !== "lobby" && (p.left || p.lives <= 0);
          const stemming: Stemming = uit ? "uit" : beurt ? (knal ? "schrik" : "denkt") : "blij";
          return (
            <li key={p.id} className="stoel" style={plek(i)} data-beurt={beurt || undefined} data-spreekt={(speelt && laatste?.by === p.id) || undefined}>
              <div className={`plof-in relative origin-bottom transition-[scale,opacity,filter] duration-400 ${beurt && speelt ? "scale-118" : ""} ${uit ? "opacity-60 grayscale" : ""}`}>
                <div className="schijf">
                  <div className={beurt && speelt ? "hupst" : uit ? "" : "deint"} style={{ animationDelay: `${-i * 0.7}s` }}><Personage wie={p.figuur} stemming={stemming} className="w-full" /></div>
                </div>
                {weg && p.id !== meId && (
                  <button type="button" onClick={() => weg(p.id)} aria-label={`${p.name} verwijderen`} className="keus absolute -top-1 -right-1 z-10 grid size-7 place-items-center rounded-full border-2 border-lijn bg-background text-sm font-bold text-foreground">×</button>
                )}
                {speelt && laatste?.by === p.id && (
                  <span key={`${ronde}-${laatste.nr}`} className={`ballon ${Math.sin((graden(i) * Math.PI) / 180) < -0.3 ? "ballon-onder" : ""}`} data-soort={laatste.punten}>{laatste.label} <b>+{laatste.punten}</b></span>
                )}
              </div>
              <span className="naam">{p.name}{p.id === meId ? " (jij)" : p.id === hostId ? " ·\u00a0host" : ""}</span>
              {fase !== "lobby" && (
                <span className="flex items-center gap-1 rounded-full bg-background/90 px-1.5 text-[0.65rem] leading-4 text-foreground [&_svg]:h-3!" title={`${p.points} van ${perLeven} punten voor een extra leven`}>
                  <span key={p.lives} className="plof-in inline-flex"><Levens thema={thema} aantal={p.lives} /></span>{p.points}/{perLeven}
                </span>
              )}
            </li>
          );
        })}
        {Array.from({ length: leeg }, (_, i) => (
          <li key={`leeg-${i}`} className="stoel" style={plek(spelers.length + i)} aria-hidden><div className="schijf schijf-leeg">?</div></li>
        ))}
      </ul>
    </div>
  );
}

/** De eerste drie op het podium. */
export function Erepodium({ thema, top }: { thema: Thema; top: { id: string; name: string; figuur: string }[] }) {
  return (
    <div className="relative mx-auto flex max-w-md items-end justify-center gap-2 pt-10">
      <Vonken thema={thema} aantal={60} ver={260} wacht={0.7} />
      {[1, 0, 2].map((i) => top[i] && (
        <div key={top[i].id} className="flex w-1/3 max-w-32 flex-col items-center" style={{ order: [1, 0, 2].indexOf(i) }}>
          <div className="plof-in relative w-4/5" style={{ animationDelay: `${0.9 - i * 0.25}s` }}>
            {i === 0 && <svg viewBox="0 0 50 34" className="absolute -top-5 left-1/2 z-10 w-1/2 -translate-x-1/2" aria-hidden><path d="M5 30L2 8L14 17L25 2L36 17L48 8L45 30Z" fill="#ffc94a" stroke="var(--color-lijn)" strokeWidth="3" strokeLinejoin="round" /></svg>}
            <Personage wie={top[i].figuur} className={`w-full ${i === 0 ? "hupst" : "deint"}`} />
          </div>
          <span className="max-w-full truncate text-sm font-bold">{top[i].name}</span>
          <div className="trede grid w-full place-items-start justify-center rounded-t-[10px] border-2 border-b-0 border-lijn bg-primary pt-1 font-krul text-2xl text-primary-foreground" style={{ height: [92, 64, 44][i], animationDelay: `${0.5 - i * 0.25}s` }}>{i + 1}</div>
        </div>
      ))}
    </div>
  );
}
