import type { Strings } from "@/content/i18n";
import { Reveal } from "@/components/ui/Reveal";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Perguntas frequentes: lista numerada que abre e fecha ao clicar. Usa <details>/<summary> do
 * próprio navegador — funciona com teclado e leitor de tela sem nenhum JavaScript.
 * A primeira já vem aberta, para mostrar que dá para abrir.
 */
export function Faq({ t }: { t: Strings }) {
  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <div className="faq__head">
        <Reveal>
          <p className="label">{t.faq.label}</p>
        </Reveal>
        <Reveal delay={80} mode="mask">
          <h2 id="faq-title" className="faq__title">{t.faq.title}</h2>
        </Reveal>
      </div>

      <Reveal delay={160} mode="list">
        <ul className="faq__list">
          {t.faq.items.map((it, i) => (
            <li key={i}>
              <details className="faq__item" open={i === 0}>
                <summary className="faq__q">
                  <span className="faq__n" aria-hidden>{pad(i + 1)}</span>
                  <span className="faq__qt">{it.q}</span>
                  <span className="faq__icon" aria-hidden />
                </summary>
                <p className="faq__a">{it.a}</p>
              </details>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
