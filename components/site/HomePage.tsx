import type { Metadata } from "next";
import { HAS_SHOWREEL, SHOWREEL } from "@/content/home.config";
import { getStrings, LOCALES, localePath, type Locale } from "@/content/i18n";
import { SITE_URL } from "@/lib/config";
import { Navigation } from "@/components/site/Navigation";
import { Hero } from "@/components/site/Hero";
import { Showreel } from "@/components/site/Showreel";
import { SelectedWorks } from "@/components/site/SelectedWorks";
import { About } from "@/components/site/About";
import { Clients } from "@/components/site/Clients";
import { Workflow } from "@/components/site/Workflow";
import { WhyMe } from "@/components/site/WhyMe";
import { Faq } from "@/components/site/Faq";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { ScrollTimecode } from "@/components/ui/ScrollTimecode";
import { HtmlLang } from "@/components/site/HtmlLang";

/** Endereço de cada idioma de uma página, para o Google mostrar a versão certa a cada pessoa. */
export function alternates(locale: Locale, path = "/"): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l === "pt" ? "pt-BR" : l] = `${SITE_URL}${localePath(l, path)}`;
  languages["x-default"] = `${SITE_URL}${localePath("en", path)}`;
  return { canonical: `${SITE_URL}${localePath(locale, path)}`, languages };
}

export function homeMetadata(locale: Locale): Metadata {
  const t = getStrings(locale);
  return {
    title: { absolute: t.meta.title },
    description: t.meta.description,
    alternates: alternates(locale),
    openGraph: { title: t.meta.title, description: t.meta.description, type: "website", locale: t.htmlLang.replace("-", "_") },
  };
}

// Ordem fixa da Home: 01 Hero · 02 Showreel · 03 Trabalhos · 04 Sobre ·
// 05 Clientes e experiências · 06 Como trabalho · 07 Por que me escolher · 08 FAQ · 09 Contato
export function HomePage({ locale }: { locale: Locale }) {
  const t = getStrings(locale);
  return (
    <>
      <HtmlLang lang={t.htmlLang} />
      <Navigation intro locale={locale} path="/" t={t} showReel={HAS_SHOWREEL} />
      <main id="main">
        <Hero t={t} locale={locale} />
        {HAS_SHOWREEL && <Showreel config={SHOWREEL} t={t} />}
        <SelectedWorks t={t} locale={locale} />
        <About t={t} />
        <Clients t={t} />
        <Workflow t={t} />
        <WhyMe t={t} />
        <Faq t={t} />
        <Contact t={t} />
      </main>
      <Footer t={t} />
      <div className="grain" aria-hidden />
      <ScrollTimecode homeLabel={t.timecodeHome} />
    </>
  );
}
