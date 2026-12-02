"use client";

import { Briefcase, House, Mail, PencilRuler, WandSparkles } from "lucide-react";
import type { NavHandler } from "./types";
import { useReducedMotion } from "./useReducedMotion";

const NAV_ITEMS = [
  { id: "home", icon: House, label: "Início", cmd: "cd ~" },
  { id: "projetos", icon: Briefcase, label: "Projetos", cmd: "cd projetos" },
  { id: "servicos", icon: PencilRuler, label: "Serviços", cmd: "cd servicos" },
  { id: "contatos", icon: Mail, label: "Contato", cmd: "cd contato" },
];

interface DockProps {
  onNavigate: NavHandler;
}

/** Left navigation dock (bottom bar on phones) with the reduce-motion toggle. */
export function Dock({ onNavigate }: DockProps) {
  const { reduced, toggle } = useReducedMotion();

  return (
    <aside className="t-dock">
      <a href="#home" onClick={(e) => onNavigate(e, "home")} className="t-dock__logo" aria-label="Início">
        LV<span className="t-blink">_</span>
      </a>

      <nav className="t-dock__nav" aria-label="Seções">
        {NAV_ITEMS.map((item, index) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={(e) => onNavigate(e, item.id)}
            className={index === 0 ? "nav-item t-dock__item active" : "nav-item t-dock__item"}
            data-section={item.id}
            aria-label={item.label}
          >
            <item.icon size={18} strokeWidth={1.75} aria-hidden="true" />
            <span className="t-dock__tip">{item.cmd}</span>
          </a>
        ))}
      </nav>

      <div className="t-dock__footer">
        <button
          type="button"
          className="t-dock__motion"
          onClick={toggle}
          aria-pressed={reduced}
          aria-label="Reduzir animações"
          title={reduced ? "Animações reduzidas" : "Reduzir animações"}
        >
          <WandSparkles size={17} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
