"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type TouchEvent } from "react";
import { WORKFLOW_DATA } from "@/content/home.config";
import type { Strings } from "@/content/i18n";
import { IconArrow } from "@/components/icons";

const FPS = 24;
const SECONDS_PER_STEP = 8; // só visual: cada etapa "dura" 8s na régua

/** a passagem guiada acontece uma vez por visita: depois disso a seção fica manual (até fechar a aba) */
const SEEN_KEY = "biro-como-trabalho-visto";

const pad = (n: number) => String(n).padStart(2, "0");
function timecode(frames: number) {
  const s = Math.floor(frames / FPS);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(frames % FPS)}`;
}

/** Forma de onda decorativa da trilha de áudio — determinística (igual no servidor e no browser). */
function waveform(bars: number) {
  return Array.from({ length: bars }, (_, i) => {
    const x = i / bars;
    const v =
      0.35 +
      0.3 * Math.abs(Math.sin(x * 23.1)) +
      0.2 * Math.abs(Math.sin(x * 61.7 + 1.3)) +
      0.15 * Math.abs(Math.sin(x * 139.3 + 0.4));
    // 3 casas: sem isso o último dígito difere entre servidor e navegador e a hidratação acusa erro
    return Math.round(Math.min(1, v * (0.55 + 0.45 * Math.abs(Math.sin(x * 7.3 + 0.8)))) * 1000) / 1000;
  });
}

function Wave({ bars }: { bars: number[] }) {
  const w = bars.length * 3;
  return (
    <svg viewBox={`0 0 ${w} 40`} preserveAspectRatio="none" className="wtl__wave-svg">
      {bars.map((v, i) => (
        <rect key={i} x={i * 3} y={+(20 - v * 18).toFixed(2)} width={1.6} height={+(v * 36).toFixed(2)} rx={0.8} />
      ))}
    </svg>
  );
}

/**
 * "Como trabalho" como a timeline de um editor: as etapas são clipes na trilha de vídeo e a etapa
 * sob a agulha aparece grande no monitor.
 *
 * Dois modos (pedido de 2026-12-10):
 * - **guiado**, na primeira descida: a seção é alta e o palco fica preso na tela; a rolagem "toca" a
 *   timeline e passa pelas 6 etapas, então todo mundo vê todas.
 * - **manual**, depois: quando a agulha chega ao fim (ou a pessoa pula a seção por um link), a seção
 *   encolhe para uma tela de altura, sem pular o que está na tela, e passa a andar por clique (clipes,
 *   setas, teclado, arrastar no celular). Subir de volta não prende mais. Vale até fechar a aba.
 * Quem pede "reduzir movimento" já começa no manual.
 */
export function Workflow({ t }: { t: Strings }) {
  // texto no idioma da página; foto e enquadramento vêm do home.config, etapa por etapa
  const steps = WORKFLOW_DATA.map((s, i) => ({ ...s, ...t.how.steps[i] }));
  const n = steps.length;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<"guided" | "manual">("guided");
  const [mode, setMode] = useState<"guided" | "manual">("guided");
  const tcRef = useRef<HTMLSpanElement>(null);
  const pRef = useRef(n ? 0.5 / n : 0); // posição atual da agulha (0–1)
  const rafRef = useRef(0);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState(0);
  const bars = useMemo(() => waveform(180), []);

  const paint = (p: number) => {
    pRef.current = p;
    stageRef.current?.style.setProperty("--p", p.toFixed(5));
    if (tcRef.current) tcRef.current.textContent = timecode(Math.round(p * n * SECONDS_PER_STEP * FPS));
  };

  useEffect(() => {
    if (n) paint(pRef.current);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  // modo guiado: a rolagem move a agulha; no fim, a seção vira manual
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec || !n) return;
    let raf = 0;
    let last = -1;

    const toManual = () => {
      if (modeRef.current === "manual") return;
      const r = sec.getBoundingClientRect();
      const oldH = sec.offsetHeight;
      modeRef.current = "manual";
      sec.dataset.mode = "manual"; // já encolhe agora, antes do React, para corrigir a rolagem no mesmo quadro
      const newH = sec.offsetHeight;
      // se a seção já começou acima da tela, compensa o encolhimento para nada pular:
      // no fim da passagem, o palco continua exatamente onde estava; se a pessoa pulou a seção, o que
      // está na tela continua no lugar
      if (r.top < 0) window.scrollBy({ top: r.bottom > 0 ? r.top : newH - oldH, behavior: "instant" as ScrollBehavior });
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      const idx = last < 0 ? 0 : last;
      paint((idx + 0.5) / n);
      setActive(idx);
      setMode("manual");
    };

    const update = () => {
      raf = 0;
      if (modeRef.current !== "guided") return;
      const r = sec.getBoundingClientRect();
      if (r.bottom <= 0) return toManual(); // passou direto (link do menu, salto)
      const total = sec.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      paint(p);
      const idx = Math.min(n - 1, Math.floor(p * n));
      if (idx !== last) {
        last = idx;
        setActive(idx);
      }
      if (p >= 1) toManual(); // viu a última etapa: daqui em diante é manual
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      toManual();
      return;
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  // a agulha corre até o meio do clipe escolhido, como num "jump" do editor
  const goTo = (i: number) => {
    if (!n) return;
    const idx = Math.max(0, Math.min(n - 1, i));
    // no guiado, clicar numa etapa rola a página até ela (a rolagem é quem manda na agulha)
    const sec = sectionRef.current;
    if (modeRef.current === "guided" && sec) {
      const top = sec.getBoundingClientRect().top + window.scrollY;
      const total = sec.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + ((idx + 0.5) / n) * total, behavior: "smooth" });
      return;
    }
    setActive(idx);
    const from = pRef.current;
    const to = (idx + 0.5) / n;
    cancelAnimationFrame(rafRef.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || from === to) {
      paint(to);
      return;
    }
    const dur = Math.min(900, 380 + Math.abs(to - from) * n * 140);
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      paint(from + (to - from) * e);
      if (k < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(active + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(active - 1);
    }
  };

  // celular: arrastar o dedo para o lado no monitor troca de etapa
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    swipeRef.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    const s = swipeRef.current;
    swipeRef.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(t.clientY - s.y) * 1.4) goTo(active + (dx < 0 ? 1 : -1));
  };

  if (!n) {
    return (
      <section id="como-trabalho" className="workflow workflow--empty" aria-labelledby="workflow-label">
        <h2 id="workflow-label" className="label">{t.labels.how}</h2>
        <p className="workflow__empty todo">[WORKFLOW_DATA]</p>
      </section>
    );
  }

  const step = steps[active];
  return (
    <section
      id="como-trabalho"
      ref={sectionRef}
      className="workflow"
      data-mode={mode}
      aria-labelledby="workflow-label"
      style={{ "--n": n } as CSSProperties}
      data-timeline-takeover
    >
      <div ref={stageRef} className="workflow__stage" onKeyDown={onKey}>
        <div className="workflow__top">
          <h2 id="workflow-label" className="label">{t.labels.how}</h2>
          <span className="workflow__tc" aria-hidden>
            <span className="workflow__rec" />
            <span ref={tcRef}>00:00:00:00</span>
          </span>
        </div>

        {/* monitor de programa: a foto da etapa em tela de cinema, o texto como legenda de entrada */}
        <div className="workflow__monitor" aria-live="polite" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <div className="workflow__screen" aria-hidden>
            {steps.map((s, i) =>
              s.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={i} src={s.photo} alt="" className="workflow__shot" style={s.focus ? { objectPosition: s.focus } : undefined} data-on={i === active ? "1" : undefined} loading={i === 0 ? "eager" : "lazy"} />
              ) : null,
            )}
          </div>
          <span className="workflow__safe" aria-hidden />
          <div className="workflow__copy">
            <span className="workflow__count">
              {pad(active + 1)} <span>/ {pad(n)}</span>
            </span>
            <p className="workflow__title" key={`t${active}`}>{step.title}</p>
            {step.text ? (
              <p className="workflow__text" key={`x${active}`}>{step.text}</p>
            ) : (
              <p className="workflow__text todo" key={`x${active}`}>{t.how.todo}</p>
            )}
          </div>
          <div className="workflow__ctrl">
            <button type="button" className="workflow__nav" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label={t.how.prev}>
              <IconArrow size={16} className="workflow__nav-back" />
            </button>
            <button type="button" className="workflow__nav" onClick={() => goTo(active + 1)} disabled={active === n - 1} aria-label={t.how.next}>
              <IconArrow size={16} />
            </button>
          </div>
        </div>

        {/* timeline do editor */}
        <div className="wtl">
          <div className="wtl__heads" aria-hidden>
            <span />
            <span>V1</span>
            <span>A1</span>
          </div>
          <div className="wtl__lanes">
            <div className="wtl__ruler" aria-hidden>
              {Array.from({ length: n + 1 }, (_, i) => (
                <span key={i} style={{ left: `${(i / n) * 100}%` }}>
                  {timecode(i * SECONDS_PER_STEP * FPS)}
                </span>
              ))}
            </div>
            <ol className="wtl__lane wtl__lane--v">
              {steps.map((s, i) => (
                <li key={i}>
                  <button
                    type="button"
                    className="wtl__clip"
                    data-state={i < active ? "past" : i === active ? "on" : "next"}
                    aria-current={i === active ? "step" : undefined}
                    onClick={() => goTo(i)}
                  >
                    <span className="wtl__clip-n">{pad(i + 1)}</span>
                    <span className="wtl__clip-t">{s.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="wtl__lane wtl__lane--a" aria-hidden>
              <div className="wtl__wave">
                <Wave bars={bars} />
              </div>
              <div className="wtl__wave wtl__wave--lit">
                <Wave bars={bars} />
              </div>
            </div>
            <span className="wtl__playhead" aria-hidden />
          </div>
        </div>
      </div>

      {/* leitores de tela recebem a lista inteira, sem depender da rolagem */}
      <ol className="sr-only">
        {steps.map((s, i) => (
          <li key={i}>
            {s.title}
            {s.text ? ` — ${s.text}` : ""}
          </li>
        ))}
      </ol>
    </section>
  );
}
