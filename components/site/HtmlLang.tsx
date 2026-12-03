/**
 * O <html lang> vem do layout raiz (um só, em pt-BR). Nas páginas em inglês e espanhol este
 * script troca o idioma do documento antes de a página aparecer — leitores de tela, tradutor do
 * navegador e hifenização passam a ler no idioma certo. Para o Google valem os links hreflang.
 */
export function HtmlLang({ lang }: { lang: string }) {
  if (lang === "pt-BR") return null;
  return <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(lang)}` }} />;
}
