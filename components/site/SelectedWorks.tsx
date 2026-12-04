import Link from "next/link";
import { FEATURED_WORKS } from "@/content/home.config";
import { localePath, type Locale, type Strings } from "@/content/i18n";
import { Reveal } from "@/components/ui/Reveal";
import { IconArrow } from "@/components/icons";
import { DocCard } from "./DocCard";

/**
 * Trabalhos em grade 2x2 (documentários): cada quadro com capa, play próprio e ficha
 * (categoria, ano, função). No celular, um embaixo do outro.
 */
export function SelectedWorks({ t, locale }: { t: Strings; locale: Locale }) {
  const labels = { play: t.reel.playVideo, category: t.works.category, year: t.works.year, role: t.works.role };
  return (
    <section id="trabalhos" className="works" aria-labelledby="trabalhos-label">
      <Reveal className="works__head">
        <h2 id="trabalhos-label" className="label">{t.labels.work}</h2>
      </Reveal>

      <ul className="docs">
        {FEATURED_WORKS.map((work, i) => (
          <li key={work.title}>
            <Reveal mode="wipe" delay={(i % 2) * 120}>
              {/* título, categoria e função no idioma da página; capa e vídeo vêm do home.config */}
              <DocCard work={{ ...work, ...t.works.items[i], roles: [...(t.works.items[i]?.roles ?? work.roles)] }} index={i} labels={labels} />
            </Reveal>
          </li>
        ))}
      </ul>

      <Reveal className="works__all">
        <Link href={localePath(locale, "/work")} className="link-cta">
          {t.works.seeAll}
          <IconArrow size={16} />
        </Link>
      </Reveal>
    </section>
  );
}
