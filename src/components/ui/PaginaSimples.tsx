import type { CSSProperties, ReactNode } from "react";
import { CAPA } from "@/portfolio/conteudo";

/** Página de uma frase só, nas cores do verso: a de endereço errado e as de defeito. `children` é o botão. */
export function PaginaSimples({ titulo, texto, children }: { titulo: string; texto: ReactNode; children: ReactNode }) {
  const { fundo, tinta, apoio, acento } = CAPA.verso;
  const cores = { "--fundo": fundo, "--tinta": tinta, "--apoio": apoio, "--acento": acento } as CSSProperties;
  return (
    <main style={cores} className="grid min-h-svh content-center justify-items-start gap-8 bg-(--fundo) px-[clamp(20px,3vw,64px)] py-8 text-(--tinta)">
      {/* a margem negativa desconta a folga antes da primeira letra: o título encosta na margem pela tinta */}
      <h1 className="max-w-[18ch] text-balance text-lema leading-none font-semibold tracking-tighter landscape:-ml-[0.1em] landscape:font-stretch-extra-expanded portrait:-ml-[0.06em] portrait:font-stretch-condensed">{titulo}</h1>
      <p className="max-w-[36em] text-(--apoio)">{texto}</p>
      {children}
    </main>
  );
}
