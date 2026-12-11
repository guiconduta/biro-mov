"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import type { Category, PublicVideo } from "@/lib/types";
import { IconArrow, IconPlay } from "@/components/icons";
import { nudgeYouTubeQuality, ytEmbedSrc } from "@/lib/youtube";
import type { Strings } from "@/content/i18n";

type ClientLite = { id: string; name: string };

const pad = (n: number) => String(n).padStart(2, "0");
const duration = (s: number) => `${Math.floor(s / 60)}:${pad(s % 60)}`;

/**
 * Capas possíveis do card, da melhor para a pior: a própria; o quadro vertical em alta que o YouTube
 * guarda dos Shorts (oar2); e as capas comuns. Nem todo vídeo tem todas — quando uma falta, o YouTube
 * devolve um cinza de 120px em vez de erro, então quem decide é o tamanho da imagem que chegou.
 */
function covers(v: PublicVideo) {
  if (!v.youtubeId) return v.poster ? [v.poster] : [v.thumbnail]; // vídeo só no site: a capa é dele
  const yt = (name: string) => `https://i.ytimg.com/vi/${v.youtubeId}/${name}.jpg`;
  // vídeo deitado não tem o quadro vertical (oar2): começa pela capa grande comum
  const list = v.format === "16:9" ? [yt("maxresdefault"), yt("sddefault"), v.thumbnail] : [yt("oar2"), yt("maxresdefault"), yt("sddefault"), v.thumbnail];
  return v.poster ? [v.poster, ...list] : list;
}

function nextCover(img: HTMLImageElement, list: string[]) {
  const at = Number(img.dataset.at ?? 0) + 1;
  if (at >= list.length) return;
  img.dataset.at = String(at);
  img.src = list[at];
}

/** Onde cada card fica no espaço, pela distância até o card do centro (em larguras de card). */
function place(o: number) {
  const a = Math.abs(o);
  const s = Math.sign(o);
  if (a === 0) return { x: 0, z: 0, ry: 0, sc: 1, op: 1 };
  if (a === 1) return { x: s * 1.02, z: -190, ry: -s * 38, sc: 0.86, op: 1 };
  if (a === 2) return { x: s * 1.7, z: -400, ry: -s * 46, sc: 0.78, op: 0.42 };
  return { x: s * 2.2, z: -600, ry: -s * 50, sc: 0.7, op: 0 };
}

/** "Todas" fica no fim da roleta de categorias */
const ALL = "all";

/** Roleta de categorias: tamanho, opacidade e giro de cada título pela distância até o do centro. */
const T_SCALE = [1, 0.46, 0.36, 0.3];
const T_OP = [1, 0.5, 0.2, 0];
const T_RY = [0, 24, 36, 44];

/**
 * Biblioteca em "palco 3D" (só vídeos em pé, 9:16 — quem filtra é a página): os vídeos são cartões
 * flutuando em perspectiva. O do centro é o da vez;
 * setas, teclado (← →), arrastar ou clicar num cartão ao lado trocam de vídeo. Clicar no do centro
 * dá play ali mesmo. No topo, a roleta de categorias (mesmo gesto dos cartões): o título da vez no
 * centro, com uma explicação curta embaixo; os vizinhos giram para os lados. Trocar de categoria troca
 * a fila inteira. "Todas" vem por último.
 */
export function WorkStage({
  videos,
  categories,
  clients,
  heading,
  t,
}: {
  videos: PublicVideo[];
  categories: Category[];
  clients: ClientLite[];
  /** rótulo no topo ("TRABALHOS", "WORK"...) */
  heading: string;
  /** textos da página no idioma dela (categorias e funções traduzidas pelo id) */
  t: Strings["workPage"];
}) {
  // "Todas" junta só os vídeos em pé; os deitados (VSL) ficam na aba deles, com o palco horizontal
  const upright = useMemo(() => videos.filter((v) => v.format !== "16:9"), [videos]);
  const clientName = useMemo(() => new Map(clients.map((c) => [c.id, c.name])), [clients]);
  const catLabel = useMemo(() => new Map(categories.map((c) => [c.id, t.categories[c.id] ?? c.label])), [categories, t]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    videos.forEach((v) => m.set(v.category, (m.get(v.category) ?? 0) + 1));
    return m;
  }, [videos]);
  // categoria sem vídeo nenhum fica fora da roleta (aparece sozinha quando ganhar vídeos)
  const tabs = useMemo(
    () => [
      ...categories
        .filter((c) => counts.has(c.id))
        .map((c) => ({ id: c.id, label: catLabel.get(c.id) ?? c.label, info: t.catInfo[c.id] ?? c.description, n: counts.get(c.id) ?? 0 })),
      { id: ALL, label: t.all, info: t.allInfo, n: upright.length },
    ],
    [categories, counts, catLabel, t, upright.length],
  );

  const [cat, setCat] = useState(() => tabs[0].id);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const rigRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const seen = useRef(new Set<string>());
  const drag = useRef({ on: false, x: 0, moved: false });

  const wheelRef = useRef<HTMLDivElement>(null);
  const wheelDrag = useRef({ on: false, x: 0 });
  const [tabW, setTabW] = useState<{ w: number[]; gap: number } | null>(null);

  const ci = Math.max(0, tabs.findIndex((x) => x.id === cat));
  const tab = tabs[ci];
  const list = useMemo(() => (cat === ALL ? upright : videos.filter((v) => v.category === cat)), [videos, upright, cat]);
  /** a fila da vez é de vídeos deitados: cartões 16:9 */
  const wide = list.length > 0 && list.every((v) => v.format === "16:9");
  const n = list.length;
  const cur = list[Math.min(idx, n - 1)];

  const go = useCallback(
    (to: number) => {
      setPlaying(false);
      setIdx(Math.max(0, Math.min(n - 1, to)));
    },
    [n],
  );

  const pickTab = (i: number) => {
    const next = tabs[Math.max(0, Math.min(tabs.length - 1, i))];
    if (!next || next.id === cat) return;
    setPlaying(false);
    setCat(next.id);
    setIdx(0);
  };

  // link compartilhável: ?cat= guarda a categoria ("all" = Todas), #id guarda o vídeo
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("cat") ?? "";
    const h = window.location.hash.slice(1);
    const hit = videos.find((v) => v.id === h);
    const has = (id: string) => tabs.some((x) => x.id === id);
    let useCat = has(c) ? c : "";
    if (hit && useCat && useCat !== ALL && hit.category !== useCat) useCat = "";
    if (!useCat) useCat = hit ? (has(hit.category) ? hit.category : ALL) : tabs[0].id;
    setCat(useCat);
    if (hit) setIdx(Math.max(0, (useCat === ALL ? upright : videos.filter((v) => v.category === useCat)).indexOf(hit)));
  }, [videos, upright, tabs]);

  useEffect(() => {
    if (!cur) return;
    const q = cat === tabs[0].id ? "" : `?cat=${cat}`;
    window.history.replaceState(null, "", `${window.location.pathname}${q}#${cur.id}`);
  }, [cat, cur, tabs]);

  // mede a largura natural de cada título da roleta (fonte carregada, tela redimensionada) para
  // encostar os vizinhos no do centro sem sobrepor, qualquer que seja o tamanho do nome
  useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;
    const measure = () => {
      const btns = [...el.querySelectorAll<HTMLElement>(".wk__tab")];
      setTabW({ w: btns.map((b) => b.offsetWidth), gap: parseFloat(getComputedStyle(el).fontSize) * 0.7 });
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [tabs]);

  /** posição de cada título: o da vez no centro; os outros enfileirados para os lados, menores e girando */
  const tabPlace = (i: number) => {
    const d = i - ci;
    const a = Math.min(3, Math.abs(d));
    if (!tabW) return { x: 0, s: d === 0 ? 1 : 0.3, op: d === 0 ? 1 : 0, ry: 0, a };
    const dir = Math.sign(d);
    let x = 0;
    for (let k = 1; k <= Math.abs(d); k++) {
      const sp = T_SCALE[Math.min(3, k - 1)];
      const sn = T_SCALE[Math.min(3, k)];
      x += ((tabW.w[ci + dir * (k - 1)] ?? 0) * sp) / 2 + (tabW.gap * (sp + sn)) / 2 + ((tabW.w[ci + dir * k] ?? 0) * sn) / 2;
    }
    return { x: dir * x, s: T_SCALE[a], op: T_OP[a], ry: -dir * T_RY[a], a };
  };

  // arrastar a roleta para o lado troca de categoria
  const onWheelDown = (e: RPointerEvent<HTMLDivElement>) => {
    wheelDrag.current = { on: true, x: e.clientX };
  };
  const onWheelUp = (e: RPointerEvent<HTMLDivElement>) => {
    if (!wheelDrag.current.on) return;
    wheelDrag.current.on = false;
    const dx = e.clientX - wheelDrag.current.x;
    if (Math.abs(dx) > 40) pickTab(ci + (dx < 0 ? 1 : -1));
  };

  useEffect(() => {
    if (playing) return nudgeYouTubeQuality(iframeRef.current);
  }, [playing, cur]);

  // teclado: ← → trocam de vídeo, Esc para o play
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest?.("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") go(idx + 1);
      else if (e.key === "ArrowLeft") go(idx - 1);
      else if (e.key === "Escape") setPlaying(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, idx]);

  // o palco inclina de leve acompanhando o mouse (só com mouse e sem "reduzir movimento")
  useEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let raf = 0;
    const pos = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.07;
      pos.y += (target.y - pos.y) * 0.07;
      rig.style.transform = `rotateY(${(pos.x * 5).toFixed(3)}deg) rotateX(${(-pos.y * 3.5).toFixed(3)}deg)`;
      raf = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.002 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  // arrastar o palco para o lado troca de vídeo
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    drag.current = { on: true, x: e.clientX, moved: false };
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (drag.current.on && Math.abs(e.clientX - drag.current.x) > 8) drag.current.moved = true;
  };
  const onUp = (e: RPointerEvent<HTMLDivElement>) => {
    if (!drag.current.on) return;
    drag.current.on = false;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 48) go(idx + (dx < 0 ? 1 : -1));
  };

  if (!cur) return null;

  const from = Math.max(0, Math.min(idx - 2, n - 5));
  const around = list.slice(from, from + 5);

  return (
    <div className="wk" data-shape={wide ? "wide" : undefined}>
      <div className="wk__head">
        <h1 className="label">{heading}</h1>
        <div className="wk__wheel" role="group" aria-label={t.categoryGroup}>
          <button type="button" className="wk__nav wk__nav--prev wk__wheel-nav" onClick={() => pickTab(ci - 1)} disabled={ci === 0} aria-label={t.prevCat}>
            <IconArrow size={16} />
          </button>
          <div
            ref={wheelRef}
            className="wk__track"
            data-ready={tabW ? "1" : undefined}
            onPointerDown={onWheelDown}
            onPointerUp={onWheelUp}
            onPointerLeave={() => (wheelDrag.current.on = false)}
          >
            {tabs.map((x, i) => {
              const p = tabPlace(i);
              return (
                <button
                  key={x.id}
                  type="button"
                  className="wk__tab"
                  data-pos={p.a}
                  aria-pressed={i === ci}
                  tabIndex={p.a > 2 ? -1 : 0}
                  onClick={() => pickTab(i)}
                  style={{ transform: `translateX(${p.x.toFixed(1)}px) rotateY(${p.ry}deg) scale(${p.s})`, opacity: p.op }}
                >
                  {x.label}
                  <sup>{x.n}</sup>
                </button>
              );
            })}
          </div>
          <button type="button" className="wk__nav wk__wheel-nav" onClick={() => pickTab(ci + 1)} disabled={ci >= tabs.length - 1} aria-label={t.nextCat}>
            <IconArrow size={16} />
          </button>
        </div>
        <p className="wk__about" key={tab.id} aria-live="polite">
          {tab.info}
        </p>
      </div>

      <div className="wk__stage" data-playing={playing || undefined}>
        <div className="wk__glow" aria-hidden />

        {/* painel flutuante esquerdo: a fila */}
        <aside className="wk__panel wk__panel--list" aria-label={t.queue}>
          <p className="wk__counter">
            <b>{pad(idx + 1)}</b>
            <span>/ {pad(n)}</span>
          </p>
          <ol className="wk__queue">
            {around.map((v, i) => {
              const at = from + i;
              return (
                <li key={v.id}>
                  <button type="button" aria-current={at === idx || undefined} onClick={() => go(at)}>
                    <span>{pad(at + 1)}</span>
                    <span>{v.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* cartões em perspectiva */}
        <div
          className="wk__scene"
          role="group"
          aria-roledescription="carrossel"
          aria-label={t.videos}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={() => (drag.current.on = false)}
        >
          <div ref={rigRef} className="wk__rig">
            {list.map((v, i) => {
              const o = Math.max(-3, Math.min(3, i - idx));
              const a = Math.abs(o);
              const p = place(o);
              if (Math.abs(i - idx) <= 3) seen.current.add(v.id);
              const style = {
                transform: `translate3d(calc(var(--cw) * ${p.x}), 0, ${p.z}px) rotateY(${p.ry}deg) scale(${p.sc})`,
                opacity: p.op,
                zIndex: 10 - a,
                "--d": `${(i % 5) * -1.3}s`,
              } as CSSProperties;
              const isCur = o === 0;
              return (
                <div
                  key={v.id}
                  className="wk__card"
                  data-pos={a}
                  style={style}
                  aria-hidden={a > 2 || undefined}
                >
                  <div className="wk__card-in">
                    {isCur && playing && v.file ? (
                      // documentário: toca o arquivo do próprio site (o mesmo da grade da Home)
                      <video src={v.file} poster={v.poster ?? undefined} controls autoPlay playsInline preload="auto" />
                    ) : isCur && playing ? (
                      <iframe
                        ref={iframeRef}
                        src={ytEmbedSrc(v.youtubeId)}
                        title={v.title}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                      />
                    ) : (
                      <button
                        type="button"
                        className="wk__card-btn"
                        tabIndex={a > 2 ? -1 : 0}
                        aria-label={isCur ? `${t.play}: ${v.title}` : `${t.goTo}: ${v.title}`}
                        onClick={() => {
                          if (drag.current.moved) return;
                          if (isCur) setPlaying(true);
                          else go(i);
                        }}
                      >
                        {seen.current.has(v.id) && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={covers(v)[0]}
                            alt=""
                            draggable={false}
                            decoding="async"
                            ref={(el) => {
                              // imagem que terminou de carregar antes do React assumir a página: onLoad não dispara
                              if (el?.complete && el.naturalWidth <= 120) nextCover(el, covers(v));
                            }}
                            onError={(e) => nextCover(e.currentTarget, covers(v))}
                            onLoad={(e) => {
                              if (e.currentTarget.naturalWidth <= 120) nextCover(e.currentTarget, covers(v));
                            }}
                          />
                        )}
                        <span className="wk__card-shade" aria-hidden />
                        <span className="wk__card-n" aria-hidden>{pad(i + 1)}</span>
                        <span className="wk__card-play" aria-hidden>
                          <IconPlay size={20} />
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* painel flutuante direito: ficha do vídeo da vez */}
        <aside className="wk__panel wk__panel--info" aria-live="polite">
          {cur.clientId && clientName.get(cur.clientId) && <p className="wk__client">{clientName.get(cur.clientId)}</p>}
          <h2 className="wk__title" key={cur.id}>{cur.title}</h2>
          <dl className="wk__facts">
            <div>
              <dt>{t.category}</dt>
              <dd className="wk__dd-name">{catLabel.get(cur.category) ?? cur.category}</dd>
            </div>
            {cur.role.length > 0 && (
              <div>
                <dt>{t.role}</dt>
                <dd>{cur.role.map((r) => t.roles[r] ?? r).join(" · ")}</dd>
              </div>
            )}
            {cur.durationSec > 0 && (
              <div>
                <dt>{t.duration}</dt>
                <dd>{duration(cur.durationSec)}</dd>
              </div>
            )}
            <div>
              <dt>{t.format}</dt>
              <dd>{cur.format}</dd>
            </div>
          </dl>
          {cur.url && (
            <a href={cur.url} target="_blank" rel="noopener noreferrer" className="wk__yt">
              Abrir no YouTube
              <IconArrow size={14} />
            </a>
          )}
        </aside>
      </div>

      {/* controles: setas + régua para pular direto */}
      <div className="wk__bar">
        <button type="button" className="wk__nav wk__nav--prev" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label={t.prev}>
          <IconArrow size={18} />
        </button>
        <span className="wk__bar-n" aria-hidden>
          {pad(idx + 1)} / {pad(n)}
        </span>
        <input
          className="wk__range"
          type="range"
          min={1}
          max={n}
          value={idx + 1}
          onChange={(e) => go(Number(e.target.value) - 1)}
          aria-label={t.position}
          style={{ "--f": n > 1 ? idx / (n - 1) : 0 } as CSSProperties}
        />
        <button type="button" className="wk__nav" onClick={() => go(idx + 1)} disabled={idx >= n - 1} aria-label={t.next}>
          <IconArrow size={18} />
        </button>
      </div>
    </div>
  );
}
