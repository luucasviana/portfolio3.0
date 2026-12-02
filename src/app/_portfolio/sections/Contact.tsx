"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { BrandIcon } from "../icons";
import { PromptHeader } from "../PromptHeader";
import { CONTACT, EMAIL, MAIL_DRAFT, MAILTO, SOCIALS } from "../content";

const ALT_CHANNELS = [
  { label: "WhatsApp", url: SOCIALS.whatsapp, brand: "whatsapp" },
  { label: "LinkedIn", url: SOCIALS.linkedin, brand: "linkedin" },
  { label: "Instagram", url: SOCIALS.instagram, brand: "instagram" },
] as const;

export function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      // clipboard blocked: the address stays visible right below the buttons
    }
  };

  return (
    <>
      <PromptHeader command="./contato.sh" title={CONTACT.title} />
      <div className="t-reach">
        <div className="t-reach__main">
          <p className="t-reach__text">{CONTACT.text}</p>
          <div className="t-reach__actions">
            <a href={MAILTO} className="t-btn t-btn--cta">
              <Mail size={16} aria-hidden="true" />
              Escrever e-mail
            </a>
            <button type="button" className="t-btn t-btn--ghost" onClick={copyEmail}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? "E-mail copiado" : "Copiar e-mail"}
            </button>
          </div>
          <p className="t-reach__addr" aria-live="polite">
            {EMAIL}
          </p>
          <ul className="t-reach__alt" aria-label="Outros canais">
            {ALT_CHANNELS.map((c) => (
              <li key={c.label}>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="t-link">
                  <BrandIcon brand={c.brand} size={15} />
                  {c.label}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* the draft the "Escrever e-mail" button opens */}
        <div className="t-shot t-draft" aria-hidden="true">
          <div className="t-shot__bar">
            <span className="t-shot__dots">
              <i />
              <i />
              <i />
            </span>
            ~/rascunho.eml
          </div>
          <div className="t-draft__body">
            <p>
              <span>para:</span> {EMAIL}
            </p>
            <p>
              <span>assunto:</span> {MAIL_DRAFT.subject}
            </p>
            {MAIL_DRAFT.fields.map((f) => (
              <p key={f} className="t-draft__field">
                <span>{f}:</span>
              </p>
            ))}
            <p className="t-draft__caret" />
          </div>
        </div>
      </div>

      <footer className="t-footer">
        <p>
          {CONTACT.footer}
          <span className="t-cursor" aria-hidden="true">
            ▍
          </span>
        </p>
      </footer>
    </>
  );
}
