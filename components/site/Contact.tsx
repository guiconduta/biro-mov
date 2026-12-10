import { CONTACT, mailUrl, whatsappUrl } from "@/content/home.config";
import type { Strings } from "@/content/i18n";
import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "@/components/site/ContactForm";

export function Contact({ t }: { t: Strings }) {
  return (
    <section id="contato" className="contact" aria-labelledby="contato-label">
      {/* o anjo com o arco: a flechada do primeiro passo, mirando a chamada (fundo, só decorativo) */}
      <div className="contact__bg" aria-hidden />
      <div className="contact__glow" aria-hidden />

      {/* duas colunas: a chamada e os contatos diretos de um lado, o formulário do outro */}
      <div className="contact__grid">
        <div className="contact__intro">
          <Reveal>
            <h2 id="contato-label" className="label">{t.labels.contact}</h2>
          </Reveal>

          <Reveal delay={80} mode="mask">
            <p className="contact__headline">{t.contact.headline}</p>
          </Reveal>
          <Reveal delay={220}>
            <p className="contact__sub">{t.contact.sub}</p>
          </Reveal>

          <Reveal delay={320} mode="list">
            <ul className="contact__links">
              <li>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="contact__link">
                  <span className="contact__k">{t.contact.whatsapp}</span>
                  <span>{t.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a href={CONTACT.instagramUrl} target="_blank" rel="noopener noreferrer" className="contact__link">
                  <span className="contact__k">Instagram</span>
                  <span>{CONTACT.instagramHandle}</span>
                </a>
              </li>
              <li>
                <a href={mailUrl} className="contact__link">
                  <span className="contact__k">{t.contact.email}</span>
                  <span>{CONTACT.email}</span>
                </a>
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={250} className="contact__form">
          <ContactForm t={t.form} b={t.brief} />
        </Reveal>
      </div>
    </section>
  );
}
