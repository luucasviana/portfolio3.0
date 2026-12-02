"use client";

import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { HeroScene } from "./HeroScene";
import { PROMPT_USER, Typed } from "./PromptHeader";
import { PROFILE } from "./content";
import type { NavHandler } from "./types";

/** Lucas' cats, shown in the status bar: Mia (tuxedo) and Callie (tabby). */
export const CATS = { tux: "Mia", tabby: "Callie" };

/** VT323 1ch = 0.4em: at the 56px floor ~16 chars fit the narrowest (360px) column; longer names wrap untyped. */
const TYPED_NAME_MAX = 14;

interface HeroProps {
  onNavigate: NavHandler;
}

export function Hero({ onNavigate }: HeroProps) {
  const { name } = PROFILE;

  return (
    <>
      <HeroScene />
      <div className="t-hero">
        <p className="t-prompt">
          <span className="t-prompt__user">{PROMPT_USER}</span>:<span className="t-prompt__path">~</span>${" "}
          <Typed text="./start.sh" cursor={false} />
        </p>
        <h1 className="t-hero__name" style={{ "--name-n": name.length } as CSSProperties}>
          {name.length <= TYPED_NAME_MAX ? <Typed text={name} cursor={false} /> : name}
        </h1>
        <h2 className="t-hero__subtitle">
          {PROFILE.subtitle}
          <span>.</span>
        </h2>
        <p className="t-hero__desc">{PROFILE.description}</p>

        <div className="t-hero__actions">
          <a href="#contatos" onClick={(e) => onNavigate(e, "contatos")} className="t-btn t-btn--cta">
            Falar sobre um projeto <ArrowRight size={16} aria-hidden="true" />
          </a>
          <a href="#projetos" onClick={(e) => onNavigate(e, "projetos")} className="t-btn t-btn--ghost">
            Ver projetos
          </a>
        </div>

        <div className="t-status" aria-label="Status">
          <span className="t-status__seg t-status__seg--host">{PROMPT_USER}</span>
          <span className="t-status__seg">
            [{CATS.tux}] caçando bugs
          </span>
          <span className="t-status__seg">
            [{CATS.tabby}] dormindo
          </span>
        </div>
      </div>
    </>
  );
}
