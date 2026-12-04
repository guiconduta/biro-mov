import { Fragment } from "react";
import Image from "next/image";
import { ABOUT, STATS } from "@/content/home.config";
import type { Strings } from "@/content/i18n";
import { Reveal } from "@/components/ui/Reveal";
import { Stats } from "@/components/site/Stats";

/** Cada palavra vira um <span class="w"> com a sua posição (--wi), para o texto entrar palavra por palavra. */
function words(text: string, start: number) {
  return text.split(/\s+/).map((w, i) => (
    <Fragment key={i}>
      <span className="w" style={{ ["--wi" as string]: start + i }}>{w}</span>{" "}
    </Fragment>
  ));
}

export function About({ t }: { t: Strings }) {
  const SOBRE_HEADLINE = t.about.headline;
  const SOBRE_TEXT = t.about.text;
  const paragraphs = SOBRE_TEXT.trim() ? SOBRE_TEXT.trim().split(/\n\s*\n/) : [];
  // a contagem das palavras continua de um parágrafo para o outro
  const offsets = paragraphs.map((_, i) => paragraphs.slice(0, i).reduce((n, p) => n + p.split(/\s+/).length, 0));

  return (
    <section id="sobre" className="about" aria-labelledby="sobre-label">
      <div className="about__grid">
        <div className="about__copy">
          <Reveal mode="mask">
            <h2 id="sobre-label" className="about__headline">{SOBRE_HEADLINE || <span className="todo">[SOBRE_HEADLINE]</span>}</h2>
          </Reveal>
          <Reveal delay={200} mode="words">
            <div className="about__text">
              {paragraphs.length > 0 ? (
                paragraphs.map((p, i) => <p key={i}>{words(p, offsets[i])}</p>)
              ) : (
                <p className="todo">[SOBRE_TEXT]</p>
              )}
            </div>
          </Reveal>
        </div>

        {/* mosaico: a foto em pé à esquerda, as duas deitadas empilhadas à direita */}
        <div className="about__photos">
          {ABOUT.photos.map((p, i) => (
            <Reveal key={p.src} className={`about__photo-wrap about__photo-wrap--${i}`} delay={150 + i * 120} mode="wipe">
              <div className="about__photo">
                <Image
                  src={p.src}
                  alt={t.about.photoAlts[i] ?? ""}
                  width={p.width}
                  height={p.height}
                  quality={90}
                  sizes={i === 0 ? "(min-width: 900px) 24vw, 50vw" : "(min-width: 900px) 22vw, 50vw"}
                  style={{ objectPosition: p.focus }}
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* a história acima, a prova embaixo: projetos, visualizações e anos */}
      <Reveal delay={100}>
        <Stats items={STATS} labels={t.about.stats} />
      </Reveal>
    </section>
  );
}
