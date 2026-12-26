/** Kleine bouwstenen voor animaties. De bewegingen zelf staan onderaan styles.css. */
import { useEffect, useState, type CSSProperties } from "react";
import type { Thema } from "@/game/themas";

export const rustig = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const VONKEN: Record<Thema, { kleuren: string[]; tekens: string[] }> = {
  nederland: { kleuren: ["#ff7a1a", "#c8102e", "#ffffff", "#1d3f94", "#ffc94a"], tekens: [] },
  games: { kleuren: ["#ff5470", "#ffd24a", "#5ec8d8", "#d5e0a9"], tekens: [] },
  film: { kleuren: ["#f0b43c", "#fff1d0", "#ffd97a"], tekens: ["★", "✦"] },
  muziek: { kleuren: ["#ff5d8f", "#35c9b5", "#2a1656", "#ffffff"], tekens: ["♪", "♫"] },
};

/** Een uitbarsting van confetti vanuit het midden. Start opnieuw als je hem een nieuwe key geeft. */
export function Vonken({ thema, aantal = 24, ver = 170, wacht = 0 }: { thema: Thema; aantal?: number; ver?: number; wacht?: number }) {
  const { kleuren, tekens } = VONKEN[thema];
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
      {Array.from({ length: aantal }, (_, i) => {
        const hoek = i * 2.39996;
        const r = ver * (0.45 + ((i * 37) % 60) / 100);
        const teken = tekens.length && i % 3 ? tekens[i % tekens.length] : null;
        const kleur = kleuren[i % kleuren.length];
        const maat = 7 + ((i * 13) % 7);
        const stijl = {
          "--x": `${Math.cos(hoek) * r}px`, "--y": `${Math.sin(hoek) * r * 0.85}px`, "--r": `${(i % 2 ? 1 : -1) * (180 + ((i * 53) % 360))}deg`,
          animationDelay: `${wacht + (i % 5) * 0.03}s`, color: kleur, fontSize: maat * 2.4,
          ...(teken ? {} : { background: kleur, width: maat, height: thema === "nederland" ? maat * 1.8 : maat, borderRadius: thema === "muziek" ? "50%" : 1 }),
        } as CSSProperties;
        return <span key={i} className="vonk col-start-1 row-start-1 leading-none" style={stijl}>{teken}</span>;
      })}
    </span>
  );
}

/** Telt vloeiend op naar een getal. */
export function Teller({ tot, wacht = 0 }: { tot: number; wacht?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (rustig()) return setN(tot);
    let id = 0;
    const begin = performance.now() + wacht * 1000;
    const stap = (t: number) => {
      const f = Math.min(1, Math.max(0, (t - begin) / 900));
      setN(Math.round(tot * (1 - (1 - f) ** 3)));
      if (f < 1) id = requestAnimationFrame(stap);
    };
    id = requestAnimationFrame(stap);
    return () => cancelAnimationFrame(id);
  }, [tot, wacht]);
  return <>{n}</>;
}
