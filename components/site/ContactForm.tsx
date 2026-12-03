"use client";

import { useState, type FormEvent } from "react";
import { CONTACT, whatsappUrl } from "@/content/home.config";
import type { Strings } from "@/content/i18n";
import { IconArrow } from "@/components/icons";

/**
 * Sem backend/CMS (ver CLAUDE.md do projeto irmão — mesma filosofia aqui: nada de servidor
 * até existir necessidade real). O envio abre o WhatsApp com a mensagem já escrita a partir
 * dos campos — funciona em qualquer aparelho, sem depender de app de e-mail instalado.
 * Em inglês e espanhol há também "enviar por e-mail" (gringo usa pouco WhatsApp): abre o
 * app de e-mail do visitante com a mesma mensagem pronta.
 */
export function ContactForm({ t }: { t: Strings["form"] }) {
  const [sent, setSent] = useState<"whatsapp" | "email" | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    // qual botão enviou (o do WhatsApp é o padrão, inclusive ao apertar Enter)
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const channel = submitter?.value === "email" ? "email" : "whatsapp";
    const data = new FormData(form);
    const name = String(data.get("name") || "");
    const email = String(data.get("email") || "");
    const type = String(data.get("type") || "");
    const message = String(data.get("message") || "");

    const lines = [
      t.prefix,
      `${t.nameLabel}: ${name}`,
      `${t.emailLabel}: ${email}`,
      ...(type ? [`${t.typeLabel}: ${type}`] : []),
      "",
      message,
    ];
    const text = lines.join("\n");

    if (channel === "email") {
      const subject = [t.prefix, type, name].filter(Boolean).join(" — ");
      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    } else {
      window.open(`${whatsappUrl}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    }
    setSent(channel);
  }

  return (
    <form className="cform" onSubmit={handleSubmit}>
      <div className="cform__head">
        <div>
          <h3 className="cform__title">{t.cardTitle}</h3>
          <p className="cform__sub">{t.cardSub}</p>
        </div>
        <span className="cform__status">
          <span className="cform__dot" aria-hidden />
          {t.status}
        </span>
      </div>

      <div className="cform__row">
        <label className="cform__field">
          <span>{t.nameLabel}</span>
          <input type="text" name="name" placeholder={t.namePlaceholder} autoComplete="name" required />
        </label>
        <label className="cform__field">
          <span>{t.emailLabel}</span>
          <input type="email" name="email" placeholder={t.emailPlaceholder} autoComplete="email" required />
        </label>
      </div>

      {/* o campo de WhatsApp saiu: a conversa já acontece no WhatsApp de quem envia */}
      <label className="cform__field">
        <span>{t.typeLabel}</span>
        <select name="type" defaultValue="">
          <option value="">{t.typePlaceholder}</option>
          {t.typeOptions.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </label>

      <label className="cform__field">
        <span>{t.messageLabel}</span>
        <textarea name="message" placeholder={t.messagePlaceholder} rows={5} required />
      </label>

      {t.channels === "both" ? (
        <div className="cform__send">
          <button type="submit" name="channel" value="email" className="btn btn--solid cform__submit">
            {t.sendEmail}
            <IconArrow size={18} />
          </button>
          <button type="submit" name="channel" value="whatsapp" className="btn btn--ghost cform__submit">
            {t.sendWhatsapp}
            <IconArrow size={18} />
          </button>
        </div>
      ) : (
        <button type="submit" name="channel" value="whatsapp" className="btn btn--solid cform__submit">
          {t.sendWhatsapp}
          <IconArrow size={18} />
        </button>
      )}

      {sent && (
        <p className="cform__note" role="status">
          {sent === "email" ? t.sentEmail : t.sentWhatsapp}
        </p>
      )}
    </form>
  );
}
