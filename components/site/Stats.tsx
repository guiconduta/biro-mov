"use client";

import { useEffect, useRef, useState } from "react";
import type { Stat } from "@/content/home.config";

/** 300 → "300" · 1 + "M" → "1M" · na contagem, 0,4 + "M" → "400K" (o número "cresce" de verdade). */
function format(n: number, unit?: string) {
  if (unit === "M") {
    // perto do fim (0,9996 arredondaria para "1000K") já mostra "1M": a contagem nunca passa por "1000K"
    const k = Math.round(n * 1000);
    if (k >= 1000) return `${Number.isInteger(n) || Math.round(n * 10) % 10 === 0 ? Math.round(n) : n.toFixed(1)}M`;
    return `${k}K`;
  }
  return String(Math.round(n));
}

const DUR = 1900;
/** desacelera no fim, como uma agulha parando */
const ease = (k: number) => 1 - Math.pow(1 - k, 4);
/** a partir daqui (92% do valor) o "K" sobe e sai e o "M" entra por baixo, ainda no embalo da contagem */
const ROLL = 0.92;

/**
 * Os números do fim do Sobre. Contam do zero até o valor quando entram na tela, como um contador
 * de quadros parando no timecode final. O desfoque acompanha a velocidade (forte na largada, zero
 * quando o número pousa). No "1M", a troca de K para M é uma rolagem contínua, sem corte.
 * Antes de entrar (e para quem desliga animações) mostram o valor final — o servidor já entrega
 * o número certo, nada fica em branco sem JavaScript.
 */
export function Stats({ items, labels }: { items: readonly Stat[]; labels: readonly string[] }) {
  const ref = useRef<HTMLDListElement>(null);
  const [k, setK] = useState(1); // 0–1: quanto do tempo da contagem já passou

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return; // já está na tela: fica no final
    setK(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - t0) / DUR);
          setK(t);
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const p = ease(k);
  // desfoque de movimento: proporcional à velocidade da contagem (cai junto com ela)
  const blur = k < 1 ? 2 * Math.pow(1 - k, 2.2) : 0;
  const filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined;
  const r = Math.min(1, Math.max(0, (p - ROLL) / (1 - ROLL))); // 0–1: quanto a rolagem K→M já andou

  return (
    <dl ref={ref} className="stats" data-done={k >= 1 || undefined}>
      {items.map((s, i) => (
        <div key={i} className="stats__item" style={{ ["--i" as string]: i }}>
          {/* rótulo antes do número no código (como pede a lista <dl>); o CSS mostra o número em cima.
              O leitor de tela lê o valor final, não a contagem. */}
          <dt className="stats__label">
            <span className="sr-only">{format(s.value, s.unit)}+ </span>
            {labels[i] ?? s.label}
          </dt>
          {s.unit === "M" ? (
            <dd className="stats__n" aria-hidden style={{ filter }}>
              {/* duas faces no mesmo lugar: a contagem em K sobe e sai, o valor em M sobe e entra */}
              <span className="stats__reel">
                <span className="stats__face" style={{ transform: `translateY(${(-r * 118).toFixed(2)}%)` }}>
                  {`${Math.min(999, Math.round(s.value * p * 1000))}K`}
                  <span className="stats__plus">+</span>
                </span>
                <span className="stats__face stats__face--end" style={{ transform: `translateY(${((1 - r) * 118).toFixed(2)}%)` }}>
                  {format(s.value, s.unit)}
                  <span className="stats__plus">+</span>
                </span>
              </span>
            </dd>
          ) : (
            <dd className="stats__n" aria-hidden style={{ filter }}>
              {format(s.value * p, s.unit)}
              <span className="stats__plus">+</span>
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
