/**
 * Idiomas do site: português (raiz "/"), inglês ("/en") e espanhol ("/es").
 *
 * O português continua sendo editado em content/home.config.ts, como sempre. Inglês e espanhol
 * ficam em content/i18n.en.ts e content/i18n.es.ts, com a MESMA forma (o TypeScript reclama se
 * faltar algum texto). Fotos, links e ícones não se traduzem: vêm do home.config.
 *
 * Quem decide o idioma na primeira visita é o middleware.ts (pelo país); o botão PT/EN/ES do menu
 * grava a escolha num cookie e ela passa a valer nas próximas visitas.
 */
import {
  BRIEF,
  FAQ,
  STATS,
  CONTACT,
  CONTACT_FORM,
  COPY,
  FEATURED_WORKS,
  HERO,
  SOBRE_HEADLINE,
  SOBRE_TEXT,
  WHY_ME,
  WORKFLOW_DATA,
} from "@/content/home.config";
import { EN } from "@/content/i18n.en";
import { ES } from "@/content/i18n.es";

import type { Locale } from "@/content/locales";
export { LOCALES, LOCALE_COOKIE, localePath, type Locale } from "@/content/locales";

export type Strings = {
  htmlLang: string;
  meta: { title: string; description: string; workTitle: string; workDescription: string };
  hero: { tagline: readonly string[]; statement: readonly string[]; cta: string; scroll: string; figureAlt: string };
  nav: { home: string; reel: string; work: string; about: string; how: string; contact: string; menu: string; closeMenu: string; mainNav: string; mobileNav: string; skip: string; language: string };
  phoneDisplay: string;
  labels: { showreel: string; work: string; clients: string; how: string; why: string; contact: string };
  reel: { play: string; empty: string; title: string; playVideo: string };
  works: { seeAll: string; seeProject: string; category: string; year: string; role: string; close: string; items: readonly { title: string; category: string; roles: readonly string[] }[] };
  about: { headline: string; text: string; photoAlts: readonly string[]; stats: readonly string[] };
  how: { prev: string; next: string; todo: string; steps: readonly { title: string; text: string }[] };
  why: { eyebrow: string; title: string; sub: string; items: readonly { title: string; text: string }[] };
  contact: { headline: string; sub: string; whatsapp: string; email: string };
  form: {
    cardTitle: string; cardSub: string; status: string;
    nameLabel: string; namePlaceholder: string; emailLabel: string; emailPlaceholder: string;
    typeLabel: string; typePlaceholder: string; typeOptions: readonly string[];
    messageLabel: string; messagePlaceholder: string;
    /** "whatsapp": um botão só (PT) · "both": e-mail e WhatsApp lado a lado (EN/ES) */
    channels: "whatsapp" | "both";
    sendWhatsapp: string; sendEmail: string; sentWhatsapp: string; sentEmail: string; prefix: string;
  };
  faq: { label: string; title: string; items: readonly { q: string; a: string }[] };
  /** campos extras do formulário-briefing */
  brief: {
    required: string;
    optional: string;
    contactLabel: string;
    contactOptions: readonly string[];
    whatsappPlaceholder: string;
    instagramPlaceholder: string;
    needLabel: string;
    needHint: string;
    needOptions: readonly string[];
    descPlaceholder: string;
    durationLabel: string;
    durationPlaceholder: string;
    perMonthLabel: string;
    formatLabel: string;
    formatHint: string;
    formatOptions: readonly string[];
    deadlineLabel: string;
    linkLabel: string;
    linkPlaceholder: string;
    descLabel: string;
  };
  footer: { email: string };
  timecodeHome: string;
  workPage: { all: string; categoryGroup: string; queue: string; videos: string; category: string; role: string; duration: string; format: string; prev: string; next: string; position: string; play: string; goTo: string; roles: Readonly<Record<string, string>>; categories: Readonly<Record<string, string>>; catInfo: Readonly<Record<string, string>>; allInfo: string; prevCat: string; nextCat: string };
};

const PT: Strings = {
  htmlLang: "pt-BR",
  meta: {
    title: "BIRO.MOV — Filmmaker & Edição",
    description: "Conteúdo visual com ritmo e direção.",
    workTitle: "Trabalhos",
    workDescription: "Biblioteca de trabalhos — filmes sociais, comerciais, entrevistas e projetos imobiliários.",
  },
  hero: { tagline: COPY.heroTagline, statement: COPY.heroStatement, cta: COPY.cta, scroll: COPY.scroll, figureAlt: HERO.figureAlt },
  nav: { home: "Início", reel: "Show reel", work: "Trabalhos", about: "Sobre", how: "Como trabalho", contact: "Contato", menu: "Menu", closeMenu: "Fechar menu", mainNav: "Principal", mobileNav: "Menu mobile", skip: "Pular para o conteúdo", language: "Idioma" },
  phoneDisplay: CONTACT.phoneDisplay,
  labels: { showreel: "SHOWREEL", work: "TRABALHOS", clients: "CLIENTES E EXPERIÊNCIAS", how: "COMO TRABALHO", why: WHY_ME.eyebrow, contact: "CONTATO" },
  reel: { play: "Reproduzir showreel", empty: "Espaço reservado para o showreel (vídeo ainda não adicionado)", title: "Showreel BIRO.mov", playVideo: "Reproduzir" },
  works: {
    seeAll: COPY.seeAllWorks, seeProject: COPY.seeProject, category: "Categoria", year: "Ano", role: "Função", close: "Fechar",
    items: FEATURED_WORKS.map((w) => ({ title: w.title, category: w.category, roles: w.roles })),
  },
  about: {
    headline: SOBRE_HEADLINE, text: SOBRE_TEXT, stats: STATS.map((s) => s.label),
    photoAlts: ["Biro pilotando um drone no campo", "Biro filmando com uma câmera mirrorless", "Biro fotografando numa loja de roupas"],
  },
  how: { prev: "Etapa anterior", next: "Próxima etapa", todo: "[TEXTO DA ETAPA]", steps: WORKFLOW_DATA.map((s) => ({ title: s.title, text: s.text })) },
  why: { eyebrow: WHY_ME.eyebrow, title: WHY_ME.title, sub: WHY_ME.sub, items: WHY_ME.items.map((i) => ({ title: i.title, text: i.text })) },
  contact: { headline: COPY.contactHeadline, sub: COPY.contactSub, whatsapp: "WhatsApp", email: "E-mail" },
  form: {
    cardTitle: CONTACT_FORM.cardTitle, cardSub: CONTACT_FORM.cardSub, status: CONTACT_FORM.statusLabel,
    nameLabel: CONTACT_FORM.nameLabel, namePlaceholder: CONTACT_FORM.namePlaceholder,
    emailLabel: CONTACT_FORM.emailLabel, emailPlaceholder: CONTACT_FORM.emailPlaceholder,
    typeLabel: CONTACT_FORM.typeLabel, typePlaceholder: CONTACT_FORM.typePlaceholder, typeOptions: CONTACT_FORM.typeOptions,
    messageLabel: CONTACT_FORM.messageLabel, messagePlaceholder: CONTACT_FORM.messagePlaceholder,
    channels: "whatsapp",
    sendWhatsapp: CONTACT_FORM.submitLabel, sendEmail: "Enviar por e-mail",
    sentWhatsapp: "Abrindo o WhatsApp com a mensagem pronta para enviar…",
    sentEmail: "Abrindo o seu e-mail com a mensagem pronta para enviar…",
    prefix: "Novo projeto — site BIRO.mov",
  },
  faq: FAQ,
  brief: BRIEF,
  footer: { email: "E-mail" },
  timecodeHome: "Início",
  workPage: {
    all: "Todas", categoryGroup: "Categoria", queue: "Fila de vídeos", videos: "Vídeos", category: "Categoria", role: "Função", duration: "Duração", format: "Formato",
    prev: "Vídeo anterior", next: "Próximo vídeo", position: "Posição na fila de vídeos", play: "Reproduzir", goTo: "Ir para",
    roles: {}, categories: {}, catInfo: {},
    allInfo: "Todos os trabalhos juntos, de todas as categorias.", prevCat: "Categoria anterior", nextCat: "Próxima categoria",
  },
};

const ALL: Record<Locale, Strings> = { pt: PT, en: EN, es: ES };

export function getStrings(locale: Locale): Strings {
  return ALL[locale];
}
