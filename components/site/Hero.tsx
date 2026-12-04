import Image from "next/image";
import { HAS_SHOWREEL, HERO } from "@/content/home.config";
import type { Locale, Strings } from "@/content/i18n";
import { HeroParallax } from "@/components/ui/HeroParallax";
import { Magnetic } from "@/components/ui/Magnetic";
import { IconArrow, IconMouse } from "@/components/icons";
import { BRANDS, type BrandVariant } from "@/components/site/brandmark.generated";

/** BIRO + descritor de uma variante; os dois SVGs têm a mesma largura de viewBox = alinhamento exato. */
function Mark({ v, className }: { v: BrandVariant; className: string }) {
  return (
    <span className={`hero__mark ${className}`}>
      <svg className="hero__biro" viewBox={`0 0 ${v.W} ${v.H}`} aria-hidden focusable="false">
        {/* o contorno da mesma cor engrossa a letra (versão "bold" da American Captain) */}
        {v.letters.map((d, i) => (
          <path key={i} d={d} stroke="currentColor" strokeWidth={v.stroke} strokeLinejoin="miter" />
        ))}
      </svg>
      <svg className="hero__desc" viewBox={`0 0 ${v.W} ${v.descH}`} aria-hidden focusable="false">
        {/* cada par nasce junto e se abre quando o retrato entra (--dx/--dy = estado fechado) */}
        {v.desc.map((w, i) => (
          <path key={i} className="hero__dw" d={w.d} style={{ ["--dx" as string]: w.dx, ["--dy" as string]: w.dy, ["--o0" as string]: w.dy ? 0 : 1 }} />
        ))}
        {v.dots.map((d, i) => (
          <path key={`dot${i}`} className="hero__dot" d={d} />
        ))}
      </svg>
    </span>
  );
}

/** Linha com máscara: o texto sobe de dentro dela (reveal). */
function Lines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span className="line" key={line}>
          <span style={{ ["--i" as string]: i }}>{line}</span>
        </span>
      ))}
    </>
  );
}

export function Hero({ t, locale }: { t: Strings; locale: Locale }) {
  // o descritor (DIREÇÃO · PRODUÇÃO / AUDIO · VISUAL) é desenhado na fonte da marca, um por idioma
  const { wide: BRAND_WIDE, tight: BRAND_TIGHT, descText: DESC_TEXT } = BRANDS[locale];
  return (
    <HeroParallax className="hero">
      {/* palco: fundo + BIRO + retrato (camadas separadas, todas reais) */}
      <div className="hero__stage">
        <div className="hero__bg" aria-hidden />

        <div className="hero__brand-wrap">
          {/* contornos (não texto): mesmo viewBox de largura nos dois SVGs = alinhamento exato */}
          <h1
            className="hero__brand"
            style={{
              ["--ar-wide" as string]: BRAND_WIDE.W / BRAND_WIDE.H,
              ["--ar-tight" as string]: BRAND_TIGHT.W / BRAND_TIGHT.H,
            }}
          >
            <span className="sr-only">BIRO — {DESC_TEXT}</span>
            {/* desktop: letras espaçadas em volta do rosto · celular: BIRO junto */}
            <Mark v={BRAND_WIDE} className="hero__mark--wide" />
            <Mark v={BRAND_TIGHT} className="hero__mark--tight" />
          </h1>
        </div>

        <div className="hero__figure-wrap">
          <div className="hero__figure">
            <Image
              src={HERO.figure}
              alt={t.hero.figureAlt}
              width={HERO.figureWidth}
              height={HERO.figureHeight}
              priority
              sizes="(min-width: 820px) 113vh, 66vh"
              quality={90}
              style={{ height: "100%", width: "auto" }}
            />
          </div>
        </div>
        <div className="hero__fade" aria-hidden />
      </div>

      {/* texto à esquerda */}
      <p className="hero__left hero__tagline">
        <Lines lines={t.hero.tagline} />
      </p>

      {/* texto principal à direita */}
      <p className="hero__statement">
        <Lines lines={t.hero.statement} />
      </p>

      {/* CTA: centralizado horizontalmente, sob o rosto */}
      <div className="hero__cta">
        <Magnetic>
          <a href="#contato" className="btn btn--solid">
            {t.hero.cta}
            <IconArrow size={18} />
          </a>
        </Magnetic>
      </div>

      {/* "role para explorar" leva à próxima seção (o showreel, quando existir; senão os trabalhos) */}
      <a href={HAS_SHOWREEL ? "#showreel" : "#trabalhos"} className="hero__scroll">
        <IconMouse size={22} />
        <span>{t.hero.scroll}</span>
      </a>
    </HeroParallax>
  );
}
