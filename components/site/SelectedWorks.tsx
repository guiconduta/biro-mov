import Link from "next/link";
import { FEATURED_WORKS } from "@/content/home.config";
import { localePath, type Locale, type Strings } from "@/content/i18n";
import { Reveal } from "@/components/ui/Reveal";
import { IconArrow } from "@/components/icons";
import { ProjectFeature } from "./ProjectFeature";

// ritmo de montagem: o 1º abre em tela cheia, os seguintes entram assimétricos, alternando o lado
const variantFor = (i: number) => (i === 0 ? "full" : "asym");

export function SelectedWorks({ t, locale }: { t: Strings; locale: Locale }) {
  const labels = { seeProject: t.works.seeProject, category: t.works.category, year: t.works.year, role: t.works.role, close: t.works.close };
  return (
    <section id="trabalhos" className="works" aria-labelledby="trabalhos-label">
      <Reveal className="works__head">
        <h2 id="trabalhos-label" className="label">{t.labels.work}</h2>
      </Reveal>

      {FEATURED_WORKS.map((work, i) => (
        <Reveal key={i} mode="wipe" className={`works__item works__item--${variantFor(i)}`}>
          {/* título, categoria e função no idioma da página; o resto (capa, vídeo) vem do home.config */}
          <ProjectFeature work={{ ...work, ...t.works.items[i], roles: [...(t.works.items[i]?.roles ?? work.roles)] }} labels={labels} index={i} variant={variantFor(i)} flip={i % 2 === 0} />
        </Reveal>
      ))}

      <Reveal className="works__all">
        <Link href={localePath(locale, "/work")} className="link-cta">
          {t.works.seeAll}
          <IconArrow size={16} />
        </Link>
      </Reveal>
    </section>
  );
}
