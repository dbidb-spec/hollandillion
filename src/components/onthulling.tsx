/**
 * De onthulling na een antwoord in de dagelijkse ronde. Elke wereld klimt op zijn eigen manier door drie niveaus:
 * een luchtballon boven de gracht, een robot over platforms, sterren op het doek, een plaat die steeds harder gaat.
 * Alles eindigt in de gewone stand van de tekening, dus zonder animatie klopt het plaatje ook.
 */
import type { CSSProperties } from "react";
import type { Thema } from "@/game/themas";
import { Vonken } from "./beweging";
import { Robot } from "./games";

type Soort = 0 | 1 | 2 | 3;
/** Wanneer niveau n bereikt is, in seconden. */
const tijd = (n: number) => 0.25 + n * 0.5;
export const duur = (soort: Soort) => (soort ? tijd(soort) + 0.55 : 0.9);
const na = (s: number, extra: Record<string, string> = {}) => ({ animationDelay: `${s}s`, ...extra }) as CSSProperties;

function Ballon({ soort }: { soort: Soort }) {
  const y = [0, -30, -58, -86][soort];
  const huizen = [[0, 54, 78], [58, 46, 96], [108, 52, 70], [252, 48, 88], [304, 44, 102], [352, 52, 74]];
  return (
    <>
      <rect width="400" height="220" fill="#142a66" />
      {Array.from({ length: 26 }, (_, i) => <circle key={i} className="fonkel" style={na((i % 7) * 0.3)} cx={(i * 71) % 397} cy={(i * 29) % 96 + 6} r={i % 4 ? 1.2 : 2.2} fill="#fff6d8" />)}
      <circle cx="344" cy="34" r="17" fill="#ffe9a8" /><circle cx="337" cy="29" r="15" fill="#142a66" />
      {huizen.map(([x, b, h], i) => (
        <g key={x}>
          <path d={i % 2 ? `M${x} 196V${196 - h}H${x + 8}V${184 - h}H${x + b - 8}V${196 - h}H${x + b}V196Z` : `M${x} 196V${196 - h}Q${x + b / 2} ${170 - h} ${x + b} ${196 - h}V196Z`} fill={["#3c62b8", "#2b4fa3", "#5479c9"][i % 3]} stroke="#0c1a44" strokeWidth="3" />
          {[0, 1, 2].map((v) => [0, 1].map((k) => (
            <rect key={`${v}${k}`} className={v < soort ? "aangaan" : ""} style={na(tijd(v + 1) + i * 0.04)} x={x + 9 + k * (b - 28)} y={202 - h + v * 22} width="10" height="14" fill={v < soort ? "#ffd563" : "#13265c"} />
          )))}
        </g>
      ))}
      <rect y="194" width="400" height="26" fill="#1d3f94" />
      <path className="golf" d="M-40 204q10 -6 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" fill="none" stroke="#88a4dd" strokeWidth="2.5" />
      <g style={{ transform: `translateY(${y}px)` }}>
        <g className={soort ? "stijg" : "zak"} style={{ "--van": `${-y}px`, animationDuration: `${tijd(soort) + 0.1}s` } as CSSProperties}>
          <g className="deint"><g transform="translate(200 194) scale(.64) translate(-200 -192)">
            <path d="M186 172L178 142M214 172L222 142" stroke="#0c1a44" strokeWidth="2.5" />
            <path d="M200 68C172 68 160 90 160 108C160 126 176 138 184 148H216C224 138 240 126 240 108C240 90 228 68 200 68Z" fill="#ff7a1a" stroke="#0c1a44" strokeWidth="3.5" />
            <path d="M200 68C186 74 182 92 182 108S188 138 192 148H208C212 138 218 124 218 108S214 74 200 68Z" fill="#fffdf6" stroke="#0c1a44" strokeWidth="2.5" />
            <path d="M184 172H216L212 192H188Z" fill="#c98b4a" stroke="#0c1a44" strokeWidth="3" />
            {soort === 3 && <path className="plof-in" style={na(tijd(3))} d="M182 70L178 48L190 57L200 42L210 57L222 48L218 70Z" fill="#ffc94a" stroke="#0c1a44" strokeWidth="3" strokeLinejoin="round" />}
          </g></g>
        </g>
      </g>
    </>
  );
}

function Platforms({ soort }: { soort: Soort }) {
  const plek = [[24, 178], [112, 146], [212, 108], [312, 70]];
  const [x, y] = plek[soort];
  return (
    <g shapeRendering="crispEdges">
      <rect width="400" height="220" fill="#4a3b82" />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} className="fonkel" style={na((i % 5) * 0.35)} x={((i * 67) % 98) * 4} y={((i * 23) % 40) * 4} width="4" height="4" fill="#8d7cd0" />)}
      <rect y="204" width="400" height="16" fill="#5d7a45" /><rect y="200" width="400" height="6" fill="#9db56a" />
      {plek.slice(1).map(([px, py], i) => {
        const n = i + 1;
        return (
          <g key={n}>
            <rect x={px - 14} y={py + 26} width="68" height="16" fill="#1f2a1c" />
            <rect className={n <= soort ? "aangaan" : ""} style={na(tijd(n))} x={px - 10} y={py + 30} width="60" height="8" fill={n <= soort ? ["#9db56a", "#5ec8d8", "#ffd24a"][i] : "#6a5aa8"} />
            {Array.from({ length: n }, (_, m) => (
              <g key={m} style={{ transform: `translate(${px + 20 - n * 8 + m * 16}px, ${py - 44}px)` }}>
                <g className={n <= soort ? "munt" : ""} style={na(tijd(n) + m * 0.07)} opacity={n <= soort ? 0 : 0.45}>
                  <path d="M4 0H12V4H16V16H12V20H4V16H0V4H4Z" fill="#ffd24a" /><path d="M6 4H10V16H6Z" fill="#b97a10" />
                </g>
              </g>
            ))}
          </g>
        );
      })}
      <g style={{ transform: `translate(${x}px, ${y}px)` }}>
        <g className={soort ? `hop-${soort}` : "wankel"} style={{ animationDuration: `${tijd(soort)}s` }}>
          <svg x="0" y="-32" width="40" height="58" viewBox="0 0 18 26"><Robot /></svg>
        </g>
      </g>
      {soort === 3 && <g className="plof-in" style={na(tijd(3))}><path d="M364 24H396V32H364ZM364 32H372V60H364ZM372 32H392V48H372Z" fill="#ff5470" /></g>}
    </g>
  );
}

function Doek({ soort }: { soort: Soort }) {
  const ster = "M0 -30L8.5 -10L30 -8.5L13 5.5L18.5 27L0 15L-18.5 27L-13 5.5L-30 -8.5L-8.5 -10Z";
  return (
    <>
      <rect width="400" height="220" fill="#1c0509" />
      <rect x="40" y="22" width="320" height="150" fill="#fff1d0" stroke="#f0b43c" strokeWidth="6" />
      {soort > 0 && <g className="zwaai"><path d="M200 230L60 10H340Z" fill="#ffd97a" opacity=".45" /></g>}
      {[1, 2, 3].map((n) => (
        <g key={n} style={{ transform: `translate(${200 + (n - 2) * 88}px, ${n === 2 ? 88 : 100}px) scale(${n === 2 ? 1.25 : 1})` }}>
          <path d={ster} fill="none" stroke="#caa15a" strokeWidth="3" strokeLinejoin="round" strokeDasharray="5 5" />
          {n <= soort && <path className="ster-in" style={na(tijd(n))} d={ster} fill="#f0b43c" stroke="#2b0a10" strokeWidth="4" strokeLinejoin="round" />}
        </g>
      ))}
      {soort === 3 && [[70, 48], [330, 60], [96, 150], [300, 148], [200, 40]].map(([x, y], i) => (
        <path key={x} className="flits" style={na(tijd(3) + i * 0.14)} opacity="0" d={`M${x} ${y - 22}L${x + 5} ${y - 5}L${x + 22} ${y}L${x + 5} ${y + 5}L${x} ${y + 22}L${x - 5} ${y + 5}L${x - 22} ${y}L${x - 5} ${y - 5}Z`} fill="#fff" />
      ))}
      {[0, 1].map((k) => (
        <g key={k} transform={k ? "translate(400 0) scale(-1 1)" : undefined}>
          <g style={{ transform: soort ? "translateX(-148px)" : "translateX(-52px)" }}>
            <g className={soort ? "gordijn" : ""}>
              <path d="M-20 0H204Q196 60 200 110T196 190H-20Z" fill="#a3192e" stroke="#2b0a10" strokeWidth="3" />
              {[20, 60, 100, 140, 176].map((x) => <path key={x} d={`M${x} 0Q${x + 8} 90 ${x - 4} 188`} fill="none" stroke="#6f0d1d" strokeWidth="9" />)}
              <path d="M-20 184H196" stroke="#f0b43c" strokeWidth="7" />
            </g>
          </g>
        </g>
      ))}
      <path d="M0 0H400V16Q380 34 360 18Q340 36 320 18Q300 36 280 18Q260 36 240 18Q220 36 200 18Q180 36 160 18Q140 36 120 18Q100 36 80 18Q60 36 40 18Q20 36 0 16Z" fill="#c2213a" stroke="#f0b43c" strokeWidth="3" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 48 - 4} 220V200a20 20 0 0 1 40 0V220Z`} fill="#4b0a16" stroke="#2b0a10" strokeWidth="3" />)}
    </>
  );
}

function Plaat({ soort }: { soort: Soort }) {
  return (
    <>
      <rect width="400" height="220" fill="#2a1656" />
      {Array.from({ length: 9 }, (_, i) => {
        const vorm = [0.55, 0.8, 0.65, 1, 0.75, 0.9, 0.6, 0.95, 0.7][i];
        const hoog = soort ? Math.round((soort * 3 + 1) * vorm) : 1;
        return Array.from({ length: 10 }, (_, b) => (
          <rect key={`${i}-${b}`} className={b < hoog ? "aangaan" : ""} style={na(0.2 + b * 0.15 + (i % 3) * 0.05)} x={196 + i * 22} y={194 - b * 19} width="17" height="14" rx="5"
            fill={b < hoog ? (b < 4 ? "#35c9b5" : b < 7 ? "#ffd22e" : "#ff5d8f") : "#3b2572"} />
        ));
      })}
      <g style={{ transform: "translate(98px, 112px)" }}>
        <g className={soort ? "draai" : ""} style={{ animationDuration: `${[4, 2.6, 1.7, 1][soort]}s` }}>
          <circle r="82" fill="#160a33" stroke="#fffdf4" strokeWidth="4" />
          {[70, 60, 50, 40].map((r) => <circle key={r} r={r} fill="none" stroke="#3b2572" strokeWidth="2" />)}
          <path d="M0 -78A78 78 0 0 1 48 -61L18 -23A29 29 0 0 0 0 -29ZM0 78A78 78 0 0 1 -48 61L-18 23A29 29 0 0 0 0 29Z" fill="#fff" opacity=".13" />
          <circle r="28" fill="#ff5d8f" stroke="#fffdf4" strokeWidth="3" /><path d="M-15 -4H15M-10 6H10" stroke="#2a1656" strokeWidth="4" strokeLinecap="round" /><circle r="4" fill="#fffdf4" />
        </g>
      </g>
      <g style={{ transform: `translate(176px, 28px) rotate(${soort ? 0 : -24}deg)` }}>
        <g className={soort ? "naald" : ""}><path d="M0 0V70L-28 104" fill="none" stroke="#fffdf4" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><path d="M-24 92L-38 110L-28 116L-16 100Z" fill="#ffd22e" stroke="#2a1656" strokeWidth="2" /></g>
        <circle r="11" fill="#35c9b5" stroke="#fffdf4" strokeWidth="4" />
      </g>
      {soort > 0 && Array.from({ length: soort * 2 }, (_, i) => (
        <text key={i} className="noot" style={na(0.4 + i * 0.32)} opacity="0" x={60 + (i * 41) % 90} y="60" fontSize="30" fill={["#ffd22e", "#ff5d8f", "#35c9b5"][i % 3]}>{i % 2 ? "♫" : "♪"}</text>
      ))}
    </>
  );
}

const SCENE = { nederland: Ballon, games: Platforms, film: Doek, muziek: Plaat };

/** `stil` toont meteen het eindbeeld, bijvoorbeeld na verversen. */
export function Onthulling({ thema, soort, stil }: { thema: Thema; soort: Soort; stil: boolean }) {
  const Scene = SCENE[thema];
  return (
    <div className={`relative ${stil ? "stil" : ""}`}>
      <svg viewBox="0 0 400 220" className={`block w-full overflow-hidden rounded-[inherit] ${soort ? "" : "saturate-50"}`} aria-hidden><Scene soort={soort} /></svg>
      {soort > 0 && !stil && <Vonken thema={thema} aantal={[0, 10, 22, 46][soort]} ver={[0, 90, 150, 230][soort]} wacht={tijd(soort)} />}
    </div>
  );
}
