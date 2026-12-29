"use client";

import { type CSSProperties, useEffect, useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { Palavra } from "@/components/ui/Palavra";
import { GRUPOS } from "./conteudo";

/** Os sete projetos separados por tipo. Em tela larga fica no cabeçalho; nas outras, abre por cima da página. */
export function Indice() {
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    if (!aberto) return;
    const atras = document.querySelector("main")!;
    const fim = new AbortController();
    // na captura, antes do palco: ele leva o foco para a cena escolhida, e ela já não pode estar inerte
    const ouve = <E extends Event>(alvo: EventTarget, tipo: string, faz: (e: E) => void) => alvo.addEventListener(tipo, faz as EventListener, { signal: fim.signal, capture: true });
    const fecha = () => {
      atras.inert = false;
      setAberto(false);
    };
    atras.inert = true;
    ouve<KeyboardEvent>(window, "keydown", (e) => {
      if (e.key !== "Escape") return;
      fecha();
      document.querySelector<HTMLElement>("[data-abre-indice]")!.focus();
    });
    // qualquer caminho para uma cena fecha: os nomes, a marca, o "Fale comigo" e o botão Voltar
    ouve<MouseEvent>(document, "click", (e) => (e.target as Element).closest('a[href^="#"]') && fecha());
    ouve(window, "popstate", fecha);
    ouve(window, "hashchange", fecha);
    ouve(matchMedia("(max-width: 1099px), (max-width: 56em), not all and (min-aspect-ratio: 5/4)"), "change", fecha);
    return () => {
      atras.inert = false;
      fim.abort();
    };
  }, [aberto]);
  return (
    <>
      <Botao variante="texto" data-abre-indice data-boia aria-expanded={aberto} aria-controls="indice" onClick={() => setAberto(!aberto)}>
        <Palavra>{aberto ? "Fechar" : "Projetos"}</Palavra>
      </Botao>
      {/* tocar fora dos nomes também fecha */}
      <nav id="indice" className="indice" aria-label="Projetos" data-aberto={aberto || undefined} onClick={(e) => e.target === e.currentTarget && setAberto(false)}>
        {GRUPOS.map((g) => (
          <div key={g.nome}>
            <p className="grupo-nome" data-boia>
              {g.nome}
            </p>
            <ul>
              {g.projetos.map((p) => (
                <li key={p.id}>
                  <a href={`#${p.id}`} data-boia data-calmo style={{ "--cor": p.verso.tinta } as CSSProperties}>
                    <Palavra>{p.nome}</Palavra>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );
}
