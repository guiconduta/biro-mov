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

/**
 * Os números do fim do Sobre. Contam do zero até o valor quando entram na tela, como um contador
 * de quadros parando no timecode final. Antes de entrar (e para quem desliga animações) mostram o
 * valor final — o servidor já entrega o número certo, nada fica em branco sem JavaScript.
 */
export function Stats({ items, labels }: { items: readonly Stat[]; labels: readonly string[] }) {
  const ref = useRef<HTMLDListElement>(null);
  const [p, setP] = useState(1); // 0–1: quanto da contagem já andou

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return; // já está na tela: fica no final
    setP(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const DUR = 1800;
        const tick = (now: number) => {
          const k = Math.min(1, (now - t0) / DUR);
          setP(1 - Math.pow(1 - k, 4)); // desacelera no fim, como uma agulha parando
          if (k < 1) raf = requestAnimationFrame(tick);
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

  return (
    <dl ref={ref} className="stats" data-done={p >= 1 || undefined}>
      {items.map((s, i) => (
        <div key={i} className="stats__item" style={{ ["--i" as string]: i }}>
          {/* rótulo antes do número no código (como pede a lista <dl>); o CSS mostra o número em cima.
              O leitor de tela lê o valor final, não a contagem. */}
          <dt className="stats__label">
            <span className="sr-only">{format(s.value, s.unit)}+ </span>
            {labels[i] ?? s.label}
          </dt>
          <dd className="stats__n" aria-hidden>
            {format(s.value * p, s.unit)}
            <span className="stats__plus">+</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
