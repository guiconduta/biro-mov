"use client";

import { useEffect, useRef, useState } from "react";
import type { Stat } from "@/content/home.config";

/** Valor final: 300 → "300" · 1 + "M" → "1M". */
function format(n: number, unit?: string) {
  if (unit === "M") return `${Number.isInteger(n) ? n : n.toFixed(1)}M`;
  return String(Math.round(n));
}

/** Um número inteiro do jeito que um contador escreve: 1 … 999, 1K … 999K, 1M. Nunca "1000K". */
function counter(n: number) {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return `${Math.floor(n / 1000)}K`;
  const m = Math.floor(n / 100_000) / 10;
  return `${Number.isInteger(m) ? m : m.toFixed(1)}M`;
}

const DUR = 1900;
/** desacelera no fim, como uma agulha parando */
const ease = (k: number) => 1 - Math.pow(1 - k, 4);
const easeM = (k: number) => 1 - Math.pow(1 - k, 3);

/**
 * Os números do fim do Sobre. Contam do zero até o valor quando entram na tela, como um contador
 * de quadros parando no timecode final. O desfoque acompanha a velocidade (forte na largada, zero
 * quando o número pousa).
 *
 * O "1M" é uma contagem de verdade, sem troca de camada (pedido de 2026-12-10): 1, 2, 3 … 999,
 * 1K, 2K … 999K, 1M. Para passar por todas as casas no mesmo tempo dos outros números, ele sobe em
 * escala de ordem de grandeza (unidades, milhares, milhões), e desacelera chegando no milhão.
 * Antes de entrar (e para quem desliga animações) todos mostram o valor final — o servidor já entrega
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

  // desfoque de movimento: proporcional à velocidade da contagem (cai junto com ela)
  const blur = k < 1 ? 2 * Math.pow(1 - k, 2.2) : 0;
  const filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined;

  const shown = (s: Stat) => {
    if (k >= 1) return format(s.value, s.unit);
    if (s.unit === "M") {
      const total = s.value * 1_000_000;
      return counter(Math.floor(Math.pow(total, easeM(k)))); // 1 → total, casa por casa
    }
    return String(Math.round(s.value * ease(k)));
  };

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
          <dd className="stats__n" aria-hidden style={{ filter }}>
            {shown(s)}
            <span className="stats__plus">+</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
