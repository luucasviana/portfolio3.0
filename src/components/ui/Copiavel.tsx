"use client";

import { useEffect, useRef, useState } from "react";
import { Botao } from "./Botao";
import { IconeCopiar, IconeFeito } from "./Icones";

const AVISOS = { nada: "", copiado: "Copiado", selecionado: "Selecionado. Copie com Ctrl+C." };

/** Texto que se copia com um clique. O ícone confirma, e o leitor de tela ouve "Copiado". Se o navegador não deixar copiar, o texto fica selecionado. */
export function Copiavel({ texto }: { texto: string }) {
  const alvo = useRef<HTMLSpanElement>(null);
  const [aviso, setAviso] = useState<keyof typeof AVISOS>("nada");
  useEffect(() => {
    if (aviso !== "copiado") return;
    const volta = setTimeout(() => setAviso("nada"), 1800);
    return () => clearTimeout(volta);
  }, [aviso]);
  async function copia() {
    try {
      await navigator.clipboard.writeText(texto);
      setAviso("copiado");
    } catch {
      getSelection()!.selectAllChildren(alvo.current!);
      setAviso(document.execCommand("copy") ? "copiado" : "selecionado");
    }
  }
  return (
    <>
      <Botao variante="texto" onClick={copia} title="Copiar" icone={aviso === "copiado" ? <IconeFeito /> : <IconeCopiar />}>
        <span ref={alvo} className="copiavel">
          {texto}
        </span>
      </Botao>
      <span className="so-leitor" role="status">
        {AVISOS[aviso]}
      </span>
    </>
  );
}
