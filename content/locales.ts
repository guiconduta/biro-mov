/**
 * O mínimo sobre idiomas, SEM os textos: pode ser importado pelo menu (que roda no navegador)
 * sem levar junto o inglês e o espanhol inteiros. Os textos ficam em content/i18n.ts.
 */
export const LOCALES = ["pt", "en", "es"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_COOKIE = "biro-lang";

/** "/en" + "/work" — o português não tem prefixo. */
export function localePath(locale: Locale, path = "/") {
  const base = locale === "pt" ? "" : `/${locale}`;
  if (path === "/") return base || "/";
  return base + path;
}
