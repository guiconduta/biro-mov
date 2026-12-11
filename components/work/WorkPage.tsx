import type { Metadata } from "next";
import { Navigation } from "@/components/site/Navigation";
import { Footer } from "@/components/site/Footer";
import { HtmlLang } from "@/components/site/HtmlLang";
import { alternates } from "@/components/site/HomePage";
import { WorkStage } from "@/components/work/WorkStage";
import { getStrings, type Locale } from "@/content/i18n";
import { HAS_SHOWREEL } from "@/content/home.config";
import { getLibrary, getCategories, getClients } from "@/lib/catalog";

export function workMetadata(locale: Locale): Metadata {
  const t = getStrings(locale);
  return { title: t.meta.workTitle, description: t.meta.workDescription, alternates: alternates(locale, "/work") };
}

/** /work, /en/work e /es/work: a mesma biblioteca; só os textos da página mudam. */
export function WorkPage({ locale }: { locale: Locale }) {
  const t = getStrings(locale);
  // o palco 3D mostra os vídeos em pé; os deitados (16:9) entram só nas abas deles (VSL, Documentários),
  // com o palco horizontal — "Todas" segue só com os em pé (quem separa é o WorkStage)
  const videos = getLibrary().filter((v) => v.format === "9:16" || v.format === "16:9");
  const usedClientIds = new Set(videos.map((v) => v.clientId).filter(Boolean));
  const clients = getClients()
    .filter((c) => usedClientIds.has(c.id))
    .map((c) => ({ id: c.id, name: c.name }));

  return (
    <>
      <HtmlLang lang={t.htmlLang} />
      <Navigation locale={locale} path="/work" t={t} showReel={HAS_SHOWREEL} />
      <main id="main">
        <WorkStage videos={videos} categories={getCategories()} clients={clients} heading={t.labels.work} t={t.workPage} />
      </main>
      <Footer t={t} />
    </>
  );
}
