"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { CONTACT, whatsappUrl } from "@/content/home.config";
import type { Strings } from "@/content/i18n";
import { IconArrow } from "@/components/icons";

/**
 * Formulário-briefing: o cliente descreve o projeto com calma (serviço, duração, vídeos por mês,
 * formato, prazo, material) e o envio monta uma mensagem organizada com tudo.
 * Sem backend: abre o WhatsApp com a mensagem pronta; em inglês e espanhol também há
 * "enviar por e-mail" (gringo usa pouco WhatsApp), que abre o e-mail do visitante.
 */

/** Opção clicável em pílula (o "círculo de blur" do site), por cima de um radio/checkbox de verdade. */
function Chip({ type, name, value, required, onChange, children }: { type: "radio" | "checkbox"; name: string; value: string; required?: boolean; onChange?: () => void; children: ReactNode }) {
  const todo = value.startsWith("[");
  return (
    <label className={`chip cform__chip${todo ? " todo" : ""}`}>
      <input type={type} name={name} value={value} required={required} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

function Label({ children, required, hint }: { children: ReactNode; required?: boolean; hint?: string }) {
  return (
    <span className="cform__lbl">
      {children}
      {required && <span className="cform__req" aria-hidden>*</span>}
      {hint && <span className="cform__opt">{hint}</span>}
    </span>
  );
}

export function ContactForm({ t, b }: { t: Strings["form"]; b: Strings["brief"] }) {
  const [sent, setSent] = useState<"whatsapp" | "email" | null>(null);
  const [contact, setContact] = useState(b.contactOptions[0]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    // qual botão enviou (o primeiro é o padrão, inclusive ao apertar Enter)
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const channel = submitter?.value === "email" ? "email" : "whatsapp";
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) || "").trim();
    const handle = get("handle");
    const formats = data.getAll("format").map(String);
    const deadline = get("deadline") ? new Date(`${get("deadline")}T12:00`).toLocaleDateString(document.documentElement.lang) : "";

    // a mensagem que chega para o Biro: uma linha por campo preenchido, a descrição no fim
    // sem "?" no rótulo ("O que você precisa: Edição", não "precisa?: Edição")
    const line = (label: string, value: string) => (value ? [`${label.replace(/[?¿]/g, "")}: ${value}`] : []);
    const text = [
      t.prefix,
      "",
      ...line(t.nameLabel, get("name")),
      ...line(t.emailLabel, get("email")),
      ...line(b.contactLabel, [get("contact"), handle].filter(Boolean).join(" — ")),
      ...line(b.needLabel, get("need")),
      ...line(t.typeLabel, get("type")),
      ...line(b.durationLabel, get("duration")),
      ...line(b.perMonthLabel, get("perMonth")),
      ...line(b.formatLabel, formats.join(", ")),
      ...line(b.deadlineLabel, deadline),
      ...line(b.linkLabel, get("link")),
      "",
      `${b.descLabel}:`,
      get("message"),
    ].join("\n");

    if (channel === "email") {
      const subject = [t.prefix, get("need"), get("name")].filter(Boolean).join(" — ");
      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    } else {
      window.open(`${whatsappUrl}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    }
    setSent(channel);
  }

  // campo extra do contato preferido: número do WhatsApp ou @ do Instagram (e-mail já está acima)
  const [optWa, , optIg] = b.contactOptions;
  const handleField =
    contact === optWa ? { type: "tel", placeholder: b.whatsappPlaceholder, autoComplete: "tel" } : contact === optIg ? { type: "text", placeholder: b.instagramPlaceholder, autoComplete: "off" } : null;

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
      <p className="cform__note-req">{b.required}</p>

      <div className="cform__row">
        <label className="cform__field">
          <Label required>{t.nameLabel}</Label>
          <input type="text" name="name" placeholder={t.namePlaceholder} autoComplete="name" required />
        </label>
        <label className="cform__field">
          <Label required>{t.emailLabel}</Label>
          <input type="email" name="email" placeholder={t.emailPlaceholder} autoComplete="email" required />
        </label>
      </div>

      {/* contato preferido na largura toda (as três pílulas numa linha); o campo do número ou do @ vem embaixo */}
      <fieldset className="cform__field cform__group">
          <legend><Label required>{b.contactLabel}</Label></legend>
          <div className="cform__chips">
            {b.contactOptions.map((o, i) => (
              <Chip key={o} type="radio" name="contact" value={o} required={i === 0} onChange={() => setContact(o)}>
                {o}
              </Chip>
            ))}
          </div>
      </fieldset>
      {handleField && (
        <label className="cform__field">
          <Label hint={b.optional}>{contact}</Label>
          <input name="handle" type={handleField.type} placeholder={handleField.placeholder} autoComplete={handleField.autoComplete} inputMode={handleField.type === "tel" ? "tel" : undefined} />
        </label>
      )}

      <fieldset className="cform__field cform__group">
        <legend><Label required hint={b.needHint}>{b.needLabel}</Label></legend>
        <div className="cform__chips">
          {b.needOptions.map((o, i) => (
            <Chip key={o} type="radio" name="need" value={o} required={i === 0}>
              {o}
            </Chip>
          ))}
        </div>
      </fieldset>

      <label className="cform__field">
        <Label hint={b.optional}>{t.typeLabel}</Label>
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
        <Label required>{b.descLabel}</Label>
        <textarea name="message" placeholder={b.descPlaceholder} rows={5} required />
      </label>

      <div className="cform__row">
        <label className="cform__field">
          <Label required>{b.durationLabel}</Label>
          <input type="text" name="duration" placeholder={b.durationPlaceholder} required />
        </label>
        <label className="cform__field">
          <Label required>{b.perMonthLabel}</Label>
          <input type="number" name="perMonth" min={1} step={1} placeholder="1" inputMode="numeric" required />
        </label>
      </div>

      <fieldset className="cform__field cform__group">
        <legend><Label hint={b.formatHint}>{b.formatLabel}</Label></legend>
        <div className="cform__chips">
          {b.formatOptions.map((o) => (
            <Chip key={o} type="checkbox" name="format" value={o}>
              {o}
            </Chip>
          ))}
        </div>
      </fieldset>

      <div className="cform__row">
        <label className="cform__field">
          <Label hint={b.optional}>{b.deadlineLabel}</Label>
          <input type="date" name="deadline" />
        </label>
        <label className="cform__field">
          <Label hint={b.optional}>{b.linkLabel}</Label>
          <input type="url" name="link" placeholder={b.linkPlaceholder} inputMode="url" />
        </label>
      </div>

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
