"use client";

import { useEffect } from "react";
import { Botao } from "@/components/ui/Botao";
import { PaginaSimples } from "@/components/ui/PaginaSimples";
import { CONTATO } from "@/portfolio/conteudo";

/** Aparece no lugar da página quando o código dela quebra no navegador. */
export default function Erro({ error, unstable_retry }: { error: Error; unstable_retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <PaginaSimples
      titulo="A página travou no meio da volta."
      texto={
        <>
          Abra de novo. Se não der, escreva para{" "}
          <a className="text-(--tinta) underline underline-offset-4" href={`mailto:${CONTATO.email}`}>
            {CONTATO.email}
          </a>
          .
        </>
      }
    >
      <Botao variante="cheio" onClick={() => unstable_retry()}>
        Abrir de novo
      </Botao>
    </PaginaSimples>
  );
}
