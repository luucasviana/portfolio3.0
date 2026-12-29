import { type CSSProperties, Fragment } from "react";
import { IconeDescer } from "@/components/ui/Icones";
import { Palavra } from "@/components/ui/Palavra";
import { Capa } from "./cenas/Capa";
import { Contato } from "./cenas/Contato";
import { Projeto } from "./cenas/Projeto";
import { CAPA, type Paleta, PERFIL, PROJETOS } from "./conteudo";
import { Indice } from "./Indice";
import { Palco } from "./Palco";
import "./portfolio.css";

/** Quem abre o link de uma cena já vê o cabeçalho na cor dela e com o nome marcado, antes de as lâminas ligarem e assumirem. */
const CABECALHO = [...PROJETOS, { id: "contato", frente: CAPA.frente }]
  .map(({ id, frente }) => {
    const aberta = `[data-modo="palco"] .palco:not([data-pronto]):has(#${id}:target)`;
    return `${aberta} .topo { --tinta: ${frente.tinta}; --fundo: ${frente.fundo} } ${aberta} .topo [href="#${id}"] .palavra { text-decoration-line: underline }`;
  })
  .join("");

/** O caminho para a cena seguinte, no canto. Vem logo depois de cada uma para a tecla Tab passar por ele na hora certa. */
function Canto({ para, nome, cores, daCapa }: { para: string; nome: string; cores: Paleta; daCapa?: boolean }) {
  return (
    <a href={`#${para}`} className="canto" data-canto data-boia data-calmo aria-label={daCapa ? undefined : `Próximo: ${nome}`} style={{ "--tinta": cores.tinta, "--fundo": cores.fundo } as CSSProperties}>
      <span data-canto-nome>{nome}</span>
      <IconeDescer />
    </a>
  );
}

export function Portfolio() {
  const total = PROJETOS.length + 2;
  return (
    <div className="pagina" style={{ "--cenas": total } as CSSProperties}>
      <style>{CABECALHO}</style>
      <div className="palco" data-palco-raiz>
        <header className="topo">
          <a href="#inicio" className="marca" data-boia data-calmo>
            <Palavra>{PERFIL.nome}</Palavra>
          </a>
          <Indice />
          <a href="#contato" className="fale" data-boia data-calmo>
            <Palavra>Fale comigo</Palavra>
          </a>
        </header>
        <main className="cenas">
          <Capa />
          <Canto daCapa para={PROJETOS[0].id} nome="Ver projetos" cores={CAPA.frente} />
          {PROJETOS.map((p, i) => {
            const seguinte = PROJETOS[i + 1] ?? { id: "contato", nome: "Contato" };
            return (
              <Fragment key={p.id}>
                <Projeto projeto={p} />
                <Canto para={seguinte.id} nome={seguinte.nome} cores={p.frente} />
              </Fragment>
            );
          })}
          <Contato />
        </main>
        <canvas className="laminas" aria-hidden />
        {/* quem usa leitor de tela ouve aqui a cena e o lado que apareceram */}
        <p className="so-leitor" role="status" data-anuncio />
      </div>
      <div className="marcos" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <Palco />
    </div>
  );
}
