"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CONTACT, HAS_SHOWREEL, mailUrl, telUrl } from "@/content/home.config";
import type { Strings } from "@/content/i18n";
import { LOCALE_COOKIE, LOCALES, localePath, type Locale } from "@/content/locales";
import { IconClose, IconInstagram, IconMail, IconYoutube } from "@/components/icons";

type NavLink = { label: string; href: string };

function NavColumn({ links, onClick }: { links: readonly NavLink[]; onClick?: () => void }) {
  return (
    <ul className="nav__col">
      {links.map((l, i) => (
        <li key={l.href} style={{ ["--i" as string]: i }}>
          <Link href={l.href} className="nav__link" onClick={onClick}>
            <span>{l.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Os links do menu, na ordem da Home, no idioma da página ("/#sobre", "/en#sobre"...). */
function navLinks(t: Strings, locale: Locale, showReel: boolean): NavLink[] {
  const home = localePath(locale);
  const n = t.nav;
  return [
    { label: n.home, href: `${home}#inicio` },
    ...(showReel ? [{ label: n.reel, href: `${home}#showreel` }] : []),
    { label: n.work, href: `${home}#trabalhos` },
    { label: n.about, href: `${home}#sobre` },
    { label: n.how, href: `${home}#como-trabalho` },
    { label: n.contact, href: `${home}#contato` },
  ];
}

/**
 * PT · EN · ES. Clicar grava a escolha num cookie (1 ano): o middleware passa a respeitá-la
 * em vez de decidir pelo país. path = a página equivalente no outro idioma ("/" ou "/work").
 */
function LangSwitch({ locale, path, label, className = "" }: { locale: Locale; path: string; label: string; className?: string }) {
  const remember = (l: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  };
  return (
    <ul className={`lang ${className}`.trim()} aria-label={label}>
      {LOCALES.map((l, i) => (
        <li key={l} style={{ ["--i" as string]: i }}>
          <a
            href={localePath(l, path)}
            hrefLang={l === "pt" ? "pt-BR" : l}
            lang={l === "pt" ? "pt-BR" : l}
            className="lang__a"
            aria-current={l === locale ? "true" : undefined}
            onClick={() => remember(l)}
          >
            {l.toUpperCase()}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Socials({ className = "" }: { className?: string }) {
  return (
    <ul className={`socials ${className}`.trim()}>
      <li style={{ ["--i" as string]: 0 }}>
        <a href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="socials__a">
          <IconInstagram />
        </a>
      </li>
      <li style={{ ["--i" as string]: 1 }}>
        <a href={CONTACT.youtubeUrl} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="socials__a">
          <IconYoutube />
        </a>
      </li>
      <li style={{ ["--i" as string]: 2 }}>
        <a href={mailUrl} aria-label={`E-mail: ${CONTACT.email}`} className="socials__a">
          <IconMail />
        </a>
      </li>
    </ul>
  );
}

/** intro: na home, o menu só se materializa quando a abertura (BIRO → foto) chega nele. */
export function Navigation({
  intro = false,
  locale = "pt",
  path = "/",
  t,
  showReel = HAS_SHOWREEL,
}: {
  intro?: boolean;
  locale?: Locale;
  /** a página atual sem o prefixo do idioma ("/" ou "/work"), para o seletor de idioma */
  path?: string;
  t: Strings;
  /** sem showreel publicado, o link some do menu */
  showReel?: boolean;
}) {
  const links = navLinks(t, locale, showReel);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // headroom: some ao descer, volta ao subir (e sempre que algo dentro dele recebe foco)
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const goingDown = y > last + 4;
      const goingUp = y < last - 4;
      if (y < 80 || goingUp) setHidden(false);
      else if (goingDown) setHidden(true);
      if (goingDown || goingUp) last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  // menu mobile: trava scroll, Esc fecha, foco entra no menu
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <>
      <a className="skip-link" href="#main">{t.nav.skip}</a>
      <header className={"nav" + (intro ? " nav--intro" : "") + (hidden && !open ? " nav--hidden" : "")}>
        <nav aria-label={t.nav.mainNav} className="nav__cols">
          <NavColumn links={links} />
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nav__toggle-bars" aria-hidden />
          <span>{t.nav.menu}</span>
        </button>

        <div className="nav__contact">
          <a href={telUrl} className="nav__phone">{t.phoneDisplay}</a>
          <Socials />
          <LangSwitch locale={locale} path={path} label={t.nav.language} className="lang--nav" />
        </div>
      </header>

      <div
        id="menu-mobile"
        ref={menuRef}
        className="menu"
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.menu}
        hidden={!open}
      >
        <button type="button" className="menu__close" onClick={close} aria-label={t.nav.closeMenu}>
          <IconClose size={26} />
        </button>
        <nav aria-label={t.nav.mobileNav} className="menu__nav">
          <NavColumn links={links} onClick={() => setOpen(false)} />
        </nav>
        <div className="menu__foot">
          <LangSwitch locale={locale} path={path} label={t.nav.language} />
          <a href={telUrl} className="nav__phone">{t.phoneDisplay}</a>
          <Socials />
        </div>
      </div>
    </>
  );
}
