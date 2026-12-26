/** Tekeningen voor de wereld Games: alles op een pixelraster. Zelf getekend. */
import { Strook } from "./nederland";
import type { Stand, Uitslagen } from "./werelden";

const INKT = "#1f2a1c";
const PALET: Record<string, string> = {
  "#": INKT, l: "#d5e0a9", m: "#9db56a", d: "#5d7a45", r: "#ff5470", w: "#fbfaf2", g: "#c9c5b8", y: "#ffd24a", p: "#4a3b82", b: "#5ec8d8",
};

/** Tekent een plaatje uit tekst: elk teken is een pixel, een punt is doorzichtig. */
function Pixels({ rijen, x = 0, y = 0, maat = 1 }: { rijen: string[]; x?: number; y?: number; maat?: number }) {
  const vakken = [];
  for (let r = 0; r < rijen.length; r++)
    for (let c = 0; c < rijen[r].length; ) {
      const t = rijen[r][c];
      let n = 1;
      while (rijen[r][c + n] === t) n++;
      if (PALET[t]) vakken.push(<rect key={`${r}-${c}`} x={x + c * maat} y={y + r * maat} width={n * maat} height={maat} fill={PALET[t]} />);
      c += n;
    }
  return <g shapeRendering="crispEdges">{vakken}</g>;
}

const ROBOT = [
  "........rr........", "........##........", "........##........", "...############...", "..#gggggggggggg#..", "..#g##########g#..", ".##g#llllllll#g##.",
  "#r#g#l##ll##l#g#r#", "#r#g#l##ll##l#g#r#", ".##g#llllllll#g##.", "..#g#l#llll#l#g#..", "..#g#ll####ll#g#..", "..#g##########g#..", "..#gggggggggggg#..",
  "...############...", ".....##gggg##.....", "..############.##.", ".#g#wwwwwwww#g##g#", ".#g#wrrwwyyw#g##g#", ".#g#wrrwwyyw#.#g#.", ".#g#wwwwwwww###g#.", "..##wbbbbbbw#.##..", "...#wwwwwwww#.....",
  "...##########.....", "...#gg#..#gg#.....", "..####....####....",
];
export const Robot = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 18 26" className={className} aria-hidden><Pixels rijen={ROBOT} /></svg>
);

const APPARAAT = [
  ".##################.", "#gggggggggggggggggg#", "#g################g#", "#g#llllllllllllll#g#", "#g#llllllllllllll#g#", "#g#lll##llll##lll#g#", "#g#lll##llll##lll#g#",
  "#g#llllllllllllll#g#", "#g#llll######llll#g#", "#g#llllllllllllll#g#", "#g################g#", "#gggggggggggggggggg#", "#ggg##ggggggggrrggg#", "#gg####ggggggrrrrgg#",
  "#gg####ggrrggrrrrgg#", "#ggg##ggrrrrggrrggg#", "#gggggggrrrrggggggg#", "#ggggggggrrgg#g#g#g#", "#ggggggggggggggggg#.", ".#################..",
];
export function Spelcomputer({ stand, className = "" }: { stand: Stand; className?: string }) {
  const boos = APPARAAT.map((r, i) => (i > 2 && i < 10 ? r.replace(/l/g, stand === "mis" ? "r" : "y") : r));
  return (
    <svg viewBox="-3 -6 26 27" className={`${className} ${stand === "heet" ? "pruttel" : ""}`} aria-hidden>
      {stand !== "rust" && (
        <g className="stoom"><Pixels y={-6} rijen={["...w......w.....w...", "..w......w.....w....", "...w......w.....w...", "..w......w.....w...."]} /></g>
      )}
      <Pixels rijen={stand === "rust" ? APPARAAT : boos} />
    </svg>
  );
}

export const Batterij = ({ leeg = false }: { leeg?: boolean }) => (
  <svg viewBox="0 0 8 12" className="inline-block h-6 w-auto" aria-hidden>
    <Pixels rijen={["..####..", "########", "#......#", ...Array<string>(2).fill(leeg ? "#......#" : "#.dddd.#"), leeg ? "#......#" : "#......#", ...Array<string>(2).fill(leeg ? "#......#" : "#.dddd.#"), "#......#", leeg ? "#.rrrr.#" : "#.dddd.#", "#......#", "########"]} />
  </svg>
);

/** Zes speelkasten; hoe zeldzamer het antwoord, hoe voller de scorebalk. */
export function Speelhal({ uitslagen, nu }: { uitslagen: Uitslagen; nu: number | null }) {
  const zijkant = ["r", "b", "y", "m", "g", "r"];
  return (
    <svg viewBox="0 0 132 44" className="block w-full" role="img" aria-label={`Speelhal: ${uitslagen.filter(Boolean).length} van 6 kasten gehaald`}>
      <rect y="41" width="132" height="3" fill={INKT} />
      {zijkant.map((k, i) => {
        const s = uitslagen[i]?.soort ?? 0;
        const scherm = s ? "l" : "#";
        const kast = [
          "..################..", ".#kkkkkkkkkkkkkkkk#.", ".#k##############k#.", ".#k#SSSSSSSSSSSS#k#.", ".#k#SSSSSSSSSSSS#k#.", ".#k#SSSSSSSSSSSS#k#.", ".#k#SSSSSSSSSSSS#k#.", ".#k#SSSSSSSSSSSS#k#.", ".#k#SSSSSSSSSSSS#k#.", ".#k#SSSSSSSSSSSS#k#.", ".#k##############k#.",
          "##################..", "#ww##wwwwwwrrwwbbw#.", "#ww##wwwwwwrrwwbbw#.", "####################", ".#kkkkkkkkkkkkkkkk#.", ".#kkkkkkkkkkkkkkkk#.", ".#kkkkkk####kkkkkk#.", ".#kkkkkk#yy#kkkkkk#.", ".#kkkkkk####kkkkkk#.", ".#kkkkkkkkkkkkkkkk#.", ".#kkkkkkkkkkkkkkkk#.", ".#kkkkkkkkkkkkkkkk#.", ".##################.", ".##..............##.",
        ].map((r) => r.replace(/k/g, k).replace(/S/g, scherm));
        return (
          <g key={i} transform={`translate(${1 + i * 22} 16)`}>
            <Pixels rijen={kast} />
            {[0, 1, 2].map((b) => b < s && <rect key={b} x={5 + b * 4} y={8 - b * 2} width="3" height={2 + b * 2} fill={PALET.d} />)}
            {nu === i && <Pixels x={6} y={-9} rijen={["..wwww..", "..wwww..", "..wwww..", "wwwwwwww", ".wwwwww.", "..wwww..", "...ww..."]} />}
            {s === 3 && <Pixels x={5} y={-8} rijen={["y...yy...y", "yy.yyyy.yy", "yyyyyyyyyy", "yyyyyyyyyy", "yryybbyyry", "yyyyyyyyyy"]} />}
          </g>
        );
      })}
    </svg>
  );
}

/** Landschap van blokken onderaan de pagina. */
export function Pixelland() {
  const boom = ["...dddd...", "..dmmmmd..", ".dmmmmmmd.", "dmmmddmmmd", "dmmmmmmmmd", ".dddmmddd.", "....##....", "....##....", "....##...."];
  const wolk = ["...wwww.....", ".wwwwwwwww..", "wwwwwwwwwwww"];
  const slak = ["..........w.", "...yyyy..#.#", "..yy##yy.###", ".yy#yy#y.#w#", ".yy#y##y.###", "rrrrrrrrrrr.", ".rrrrrrrrr.."];
  return (
    <Strook>
      <svg viewBox="0 0 160 40" className="block h-40 w-[640px] sm:h-50 sm:w-[800px]">
        <Pixels x={12} y={3} rijen={wolk} /><Pixels x={70} y={8} rijen={wolk} /><Pixels x={126} y={2} rijen={wolk} />
        <g shapeRendering="crispEdges">
          <path d="M0 32H28V26H44V20H60V32H92V24H112V32H160V40H0Z" fill={PALET.d} />
          <path d="M0 32H28V34H0ZM28 26H44V28H28ZM44 20H60V22H44ZM60 32H92V34H60ZM92 24H112V26H92ZM112 32H160V34H112Z" fill={PALET.m} />
          {Array.from({ length: 20 }, (_, i) => <rect key={i} x={(i * 37) % 158} y={36 + (i % 2) * 2} width="2" height="1" fill={INKT} />)}
        </g>
        <Pixels x={8} y={23} rijen={boom} /><Pixels x={97} y={15} rijen={boom} /><Pixels x={138} y={23} rijen={boom} />
        <Pixels x={68} y={25} rijen={slak} />
        <Pixels x={48} y={11} rijen={["#rrrr.", "#rrrrr", "#rrrr.", "#.....", "#.....", "#.....", "#.....", "#.....", "#....."]} />
        <Pixels x={118} y={16} rijen={[".yyy.", "yyryy", "yryry", "yyryy", ".yyy."]} />
      </svg>
    </Strook>
  );
}
