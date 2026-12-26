/** De personages: zelf getekend, elk in acht kleuren en met vier stemmingen. */
import type { ReactNode } from "react";
import { FIGUREN, KLEUREN, leesPersonage, type Figuur } from "@/game/personages";

export type Stemming = "blij" | "denkt" | "schrik" | "uit";
type Verf = { k: string; donker: string; licht: string };
type Tekening = {
  /** Midden tussen de ogen, afstand tot het midden, straal; daarna de plek en breedte van de mond (0 = geen). */
  oog: [number, number, number, number]; mond: [number, number, number];
  lijf: (v: Verf) => ReactNode; voor?: (v: Verf) => ReactNode;
};
const WIT = "#fffdf6";
const stekels = Array.from({ length: 32 }, (_, i) => {
  const r = i % 2 ? 34 : 42;
  const h = (i / 32) * Math.PI * 2;
  return `${(50 + r * Math.cos(h)).toFixed(1)} ${(55 + r * Math.sin(h)).toFixed(1)}`;
}).join("L");

const TEKENING: Record<Figuur, Tekening> = {
  kogelvis: { oog: [50, 46, 15, 9], mond: [50, 64, 10], lijf: (v) => (
    <><path d="M10 48L0 40V66L12 62ZM90 48L100 40V66L88 62Z" fill={v.donker} /><path d={`M${stekels}Z`} fill={v.k} /><path d="M20 66Q50 100 80 66Q50 80 20 66Z" fill={WIT} stroke="none" /></>
  ) },
  kat: { oog: [50, 52, 15, 8], mond: [50, 70, 12], lijf: (v) => (
    <><path d="M14 92C10 70 12 50 15 40L18 10L40 24Q50 21 60 24L82 10L85 40C88 50 90 70 86 92Z" fill={v.k} /><path d="M23 20L25 34L35 27ZM77 20L75 34L65 27Z" fill={v.licht} strokeWidth="2" /><path d="M44 24V34M50 23V37M56 24V34" stroke={v.donker} /></>
  ), voor: () => <><path d="M46 62H54L50 66Z" fill="#ff8fa8" strokeWidth="2" /><path d="M4 60L22 63M4 72L22 70M96 60L78 63M96 72L78 70" strokeWidth="2" /></> },
  kikker: { oog: [50, 32, 21, 10], mond: [50, 62, 34], lijf: (v) => (
    <><circle cx="29" cy="32" r="17" fill={v.k} /><circle cx="71" cy="32" r="17" fill={v.k} /><path d="M8 66C8 44 28 38 50 38S92 44 92 66S76 94 50 94S8 88 8 66Z" fill={v.k} /><path d="M22 76Q50 98 78 76Q70 92 50 92T22 76Z" fill={v.licht} stroke="none" /><path d="M29 44Q50 32 71 44" stroke={v.k} strokeWidth="10" /></>
  ), voor: () => <><circle cx="17" cy="62" r="5" fill="#ff8fa8" stroke="none" opacity=".7" /><circle cx="83" cy="62" r="5" fill="#ff8fa8" stroke="none" opacity=".7" /></> },
  eend: { oog: [50, 42, 13, 8], mond: [50, 0, 0], lijf: (v) => (
    <><path d="M48 14Q40 2 50 0Q52 8 58 4Q60 10 54 14" fill={v.k} /><path d="M12 94C12 78 26 76 28 68C16 60 14 12 50 12S84 60 72 68C74 76 88 78 88 94Z" fill={v.k} /><path d="M28 94Q50 74 72 94Z" fill={v.licht} stroke="none" /></>
  ), voor: () => <><path d="M28 60Q50 46 72 60Q74 68 62 69Q50 64 38 69Q26 68 28 60Z" fill="#ffa62b" /><path d="M38 69Q50 82 62 69Q50 64 38 69Z" fill="#e0701a" /><circle cx="45" cy="57" r="1.5" fill="currentColor" stroke="none" /><circle cx="55" cy="57" r="1.5" fill="currentColor" stroke="none" /></> },
  koe: { oog: [50, 42, 15, 8], mond: [50, 78, 12], lijf: (v) => (
    <><path d="M26 22Q12 20 14 4Q22 12 34 14ZM74 22Q88 20 86 4Q78 12 66 14Z" fill="#f3e3bd" /><path d="M22 34Q2 26 2 40Q8 52 24 46ZM78 34Q98 26 98 40Q92 52 76 46Z" fill={v.donker} /><path d="M20 34C20 14 80 14 80 34L78 74C76 98 24 98 22 74Z" fill={WIT} /><path d="M21 36C20 18 40 16 50 20Q54 40 40 54Q26 56 22 50Z" fill={v.k} stroke="none" /><path d="M20 34C20 14 80 14 80 34L78 74C76 98 24 98 22 74Z" /></>
  ), voor: () => <><ellipse cx="50" cy="74" rx="32" ry="18" fill="#ffb3c1" /><ellipse cx="38" cy="69" rx="3" ry="4" fill="currentColor" stroke="none" /><ellipse cx="62" cy="69" rx="3" ry="4" fill="currentColor" stroke="none" /></> },
  vos: { oog: [50, 50, 16, 8], mond: [50, 80, 10], lijf: (v) => (
    <><path d="M50 96C36 94 8 74 8 54L14 6L38 26Q50 23 62 26L86 6L92 54C92 74 64 94 50 96Z" fill={v.k} /><path d="M19 18L20 36L32 28ZM81 18L80 36L68 28Z" fill={v.donker} strokeWidth="2" /><path d="M9 58Q34 54 50 74Q66 54 91 58C88 76 64 94 50 95C36 94 12 76 9 58Z" fill={WIT} stroke="none" /></>
  ), voor: () => <path d="M43 68H57L50 76Z" fill="currentColor" /> },
  uil: { oog: [50, 42, 17, 10], mond: [50, 0, 0], lijf: (v) => (
    <><path d="M12 58C10 40 12 24 14 6L34 16Q50 11 66 16L86 6C88 24 90 40 88 58C88 82 74 95 50 95S12 82 12 58Z" fill={v.k} /><path d="M12 56Q4 74 22 86M88 56Q96 74 78 86" fill={v.donker} /><circle cx="33" cy="42" r="17" fill={v.licht} /><circle cx="67" cy="42" r="17" fill={v.licht} /><path d="M32 72q6 7 12 0q6 7 12 0q6 7 12 0M38 83q6 7 12 0q6 7 12 0" stroke={v.donker} /></>
  ), voor: () => <path d="M42 50H58L50 64Z" fill="#ffa62b" /> },
  konijn: { oog: [50, 58, 15, 8], mond: [50, 74, 12], lijf: (v) => (
    <><path d="M34 40C20 30 18 0 30 0S44 20 44 38Z" fill={v.k} /><path d="M56 38C56 20 58 2 72 2C90 2 96 22 86 28C82 18 74 18 68 40Z" fill={v.k} /><path d="M34 32C28 24 27 8 31 7S38 20 39 32Z" fill={v.licht} stroke="none" /><path d="M50 34C78 34 88 50 88 66S74 95 50 95S12 82 12 66S22 34 50 34Z" fill={v.k} /><ellipse cx="50" cy="76" rx="22" ry="15" fill={WIT} stroke="none" /></>
  ), voor: () => <><path d="M45 66H55L50 71Z" fill="#ff8fa8" strokeWidth="2" /><path d="M45 80H55V89H45ZM50 80V89" fill={WIT} strokeWidth="2" /></> },
  octopus: { oog: [50, 44, 15, 9], mond: [50, 62, 12], lijf: (v) => (
    <><path d="M16 64C12 26 26 6 50 6S88 26 84 64Q98 70 96 84Q88 94 82 84Q80 96 68 94Q60 92 60 84Q58 97 50 97T40 84Q40 92 32 94Q20 96 18 84Q12 94 4 84Q2 70 16 64Z" fill={v.k} /><circle cx="34" cy="20" r="5" fill={v.licht} stroke="none" /><circle cx="50" cy="15" r="3.5" fill={v.licht} stroke="none" /><circle cx="68" cy="24" r="4" fill={v.licht} stroke="none" /><path d="M27 78v4M72 78v4M50 82v4" stroke={v.donker} /></>
  ) },
  spook: { oog: [50, 40, 14, 8], mond: [50, 58, 14], lijf: (v) => (
    <><path d="M18 92V44C18 18 32 6 50 6S82 18 82 44Q96 40 97 52Q94 62 82 62V92Q74 82 66 92Q58 100 50 90Q42 100 34 92Q26 82 18 92ZM18 62Q6 62 3 52Q4 40 18 44" fill={WIT} /><path d="M18 74H82V92Q74 82 66 92Q58 100 50 90Q42 100 34 92Q26 82 18 92Z" fill={v.k} /><path d="M30 26Q36 14 48 14" stroke={v.k} strokeWidth="5" /></>
  ), voor: (v) => <><circle cx="26" cy="54" r="5" fill={v.k} stroke="none" /><circle cx="74" cy="54" r="5" fill={v.k} stroke="none" /></> },
  cactus: { oog: [50, 42, 12, 7], mond: [50, 56, 12], lijf: (v) => (
    <><path d="M27 60H16Q4 60 4 46V38Q4 31 10 31T16 38V46H27ZM73 52H84V34Q84 27 90 27T96 34V52Q96 66 84 66H73Z" fill={v.k} /><path d="M26 78V32C26 12 38 8 50 8S74 12 74 32V78Z" fill={v.k} /><path d="M38 14V24M50 11V22M62 14V24M34 66V74M66 66V74M10 42v5M90 38v6" stroke={v.licht} /><path d="M20 74H80V82H76L72 97H28L24 82H20Z" fill="#d9774a" /><path d="M60 8C54 2 60 -3 65 1C68 -5 77 -1 74 5C81 7 78 15 71 13C68 19 60 16 60 8Z" fill="#ff8fb8" /><circle cx="67" cy="7" r="2.5" fill="#ffcf3f" stroke="none" /></>
  ) },
  draak: { oog: [50, 40, 16, 8], mond: [50, 82, 18], lijf: (v) => (
    <><path d="M40 16L44 2L50 12L56 2L60 16Z" fill="#ffcf3f" /><path d="M24 24Q8 18 10 2Q22 6 34 16ZM76 24Q92 18 90 2Q78 6 66 16Z" fill="#f3e3bd" /><path d="M20 44Q2 36 2 54Q8 60 20 58ZM80 44Q98 36 98 54Q92 60 80 58Z" fill={v.donker} /><path d="M18 42C18 20 32 14 50 14S82 20 82 42C82 56 88 62 88 74C88 90 72 96 50 96S12 90 12 74C12 62 18 56 18 42Z" fill={v.k} /></>
  ), voor: (v) => <><path d="M16 72C16 56 34 56 50 56S84 56 84 72" stroke={v.donker} /><ellipse cx="36" cy="66" rx="4" ry="5" fill="currentColor" stroke="none" /><ellipse cx="64" cy="66" rx="4" ry="5" fill="currentColor" stroke="none" /><path d="M30 80L34 87L38 81M62 81L66 87L70 80" fill={WIT} strokeWidth="2" /></> },
};

function Ogen({ plek: [x, y, d, r], stemming }: { plek: Tekening["oog"]; stemming: Stemming }) {
  if (stemming === "uit") return <>{[x - d, x + d].map((c) => <path key={c} d={`M${c - 6} ${y - 6}L${c + 6} ${y + 6}M${c + 6} ${y - 6}L${c - 6} ${y + 6}`} strokeWidth="4" />)}</>;
  const groot = stemming === "schrik" ? r * 1.25 : r;
  return (
    <g className="knipper">
      {[x - d, x + d].map((c) => (
        <g key={c}>
          <circle cx={c} cy={y} r={groot} fill={WIT} strokeWidth="2.5" />
          <g className={stemming === "denkt" ? "zoekt" : ""}>
            <circle cx={c} cy={stemming === "denkt" ? y - 2 : y + 1} r={stemming === "schrik" ? 2.5 : r * 0.55} fill="currentColor" stroke="none" />
            {stemming !== "schrik" && <circle cx={c + r * 0.2} cy={y - r * 0.25} r={r * 0.2} fill={WIT} stroke="none" />}
          </g>
        </g>
      ))}
    </g>
  );
}

function Mond({ plek: [x, y, b], stemming }: { plek: Tekening["mond"]; stemming: Stemming }) {
  if (!b) return null;
  const h = b / 2;
  if (stemming === "schrik") return <ellipse cx={x} cy={y + 2} rx={Math.min(7, h)} ry="6" fill="currentColor" stroke="none" />;
  if (stemming === "denkt") return <path d={`M${x - h * 0.6} ${y + 2}Q${x} ${y - 2} ${x + h * 0.7} ${y + 1}`} />;
  return <path d={stemming === "uit" ? `M${x - h} ${y + 3}Q${x} ${y - 4} ${x + h} ${y + 3}` : `M${x - h} ${y - 1}Q${x} ${y + 3 + h * 0.55} ${x + h} ${y - 1}`} />;
}

export function Personage({ wie, stemming = "blij", className = "" }: { wie: string; stemming?: Stemming; className?: string }) {
  const { figuur, kleur } = leesPersonage(wie) ?? { figuur: "spook" as const, kleur: 4 };
  const k = KLEUREN[kleur].hex;
  const v = { k, donker: `color-mix(in oklab, ${k} 72%, #1b1036)`, licht: `color-mix(in oklab, ${k} 40%, white)` };
  const t = TEKENING[figuur];
  return (
    <svg viewBox="-3 -8 106 108" className={`text-lijn ${className}`} aria-hidden>
      <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" fill="none">
        {t.lijf(v)}
        {t.voor?.(v)}
        <Ogen plek={t.oog} stemming={stemming} />
        <Mond plek={t.mond} stemming={stemming} />
      </g>
    </svg>
  );
}

/** Kies een figuur en een kleur. */
export function PersonageKiezer({ wie, kies }: { wie: string; kies: (w: string) => void }) {
  const nu = leesPersonage(wie) ?? { figuur: "spook" as const, kleur: 4 };
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
      <div key={wie} className="plof-in w-32 shrink-0 sm:w-40"><Personage wie={wie} className="deint w-full" /></div>
      <div className="w-full min-w-0 space-y-3">
        <div role="radiogroup" aria-label="Personage" className="grid grid-cols-6 gap-1.5">
          {FIGUREN.map((f) => (
            <button
              key={f} type="button" role="radio" aria-checked={f === nu.figuur} aria-label={f} onClick={() => kies(`${f}-${nu.kleur}`)}
              className={`keus aspect-square rounded-lg border-2 p-1 ${f === nu.figuur ? "border-lijn bg-secondary" : "border-transparent"}`}
            >
              <Personage wie={`${f}-${nu.kleur}`} className="h-full w-full" />
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="Kleur" className="flex justify-between gap-1">
          {KLEUREN.map((c, i) => (
            <button
              key={c.naam} type="button" role="radio" aria-checked={i === nu.kleur} aria-label={c.naam} onClick={() => kies(`${nu.figuur}-${i}`)}
              className={`keus size-8 rounded-full border-2 border-lijn ${i === nu.kleur ? "ring-3 ring-lijn ring-offset-2 ring-offset-background" : ""}`}
              style={{ background: c.hex }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
