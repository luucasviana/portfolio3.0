/* eslint-disable @next/next/no-html-link-for-pages -- a página inicial precisa carregar do zero: é no carregamento que ela escolhe entre palco e lista */
import type { CSSProperties } from "react";
import { Botao } from "@/components/ui/Botao";
import { IconeSair, IconeSeguir } from "@/components/ui/Icones";
import { ImagemInteira } from "@/components/ui/Imagem";
import { Palavra } from "@/components/ui/Palavra";
import { enderecoDe, GRUPOS, type Paleta, PERFIL, type Projeto } from "./conteudo";
import "./pagina.css";

const cores = (p: Paleta) => ({ "--fundo": p.fundo, "--tinta": p.tinta, "--apoio": p.apoio, "--acento": p.acento }) as CSSProperties;

/** A página de um projeto: a frente e o verso da cena dele, uma embaixo da outra, com mais texto. Não tem lâminas nem JavaScript. */
export function PaginaProjeto({ projeto: p }: { projeto: Projeto }) {
  const { abertura, partes, situacao, porDentro } = p.detalhe;
  return (
    <div className="projeto" data-projeto={p.id} data-foto={p.foto} style={{ ...cores(p.frente), "--em-larga": p.ems[0], "--em-alta": p.ems[1], "--recuo-larga": p.recuo[0], "--recuo-alta": p.recuo[1] } as CSSProperties}>
      <header className="projeto-topo">
        <a href="/" aria-label={`${PERFIL.nome}, página inicial`}>
          <Palavra>{PERFIL.nome}</Palavra>
        </a>
        <nav aria-label="Principal">
          <a href="#outros">
            <Palavra>Projetos</Palavra>
          </a>
          <a href="/#contato">
            <Palavra>Fale comigo</Palavra>
          </a>
        </nav>
      </header>
      <main>
        <section className="projeto-frente">
          <h1 className="projeto-nome">{p.nome}</h1>
          <ImagemInteira imagem={p.imagem} lado="frente" tamanhos="(min-width: 900px) 60vw, 100vw" />
          <div className="projeto-texto">
            <p className="projeto-tipo">{p.tipo}</p>
            <p>{abertura}</p>
            {p.link ? (
              <Botao href={p.link.href} externo icone={<IconeSair />}>
                {p.link.texto}
              </Botao>
            ) : (
              <p className="projeto-aviso">{p.aviso}</p>
            )}
          </div>
        </section>
        <section className="projeto-partes" aria-labelledby="partes">
          <h2 id="partes">O que tem nele</h2>
          <dl>
            {partes.map(({ nome, texto }) => (
              <div key={nome}>
                <dt>{nome}</dt>
                <dd>{texto}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="projeto-verso" style={cores(p.verso)} aria-labelledby="verso">
          <ImagemInteira imagem={p.imagem} lado="verso" tamanhos="(min-width: 900px) 55vw, 100vw" />
          <div className="projeto-texto">
            <h2 id="verso">O verso</h2>
            <p>{porDentro}</p>
            <h3>Feito com</h3>
            <ul>
              {p.feitoCom.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <h3>Em que pé está</h3>
            <p>{situacao}</p>
          </div>
        </section>
      </main>
      <footer id="outros" className="projeto-outros" style={cores(p.verso)}>
        <nav aria-label="Outros projetos">
          {GRUPOS.map((g) => (
            <div key={g.nome}>
              <h2>{g.nome}</h2>
              <ul>
                {g.projetos.map((o) => (
                  <li key={o.id}>
                    <a href={enderecoDe(o)} aria-current={o.id === p.id ? "page" : undefined} style={{ "--tinta": o.verso.tinta } as CSSProperties}>
                      <Palavra>{o.nome}</Palavra>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <Botao href="/#contato" variante="contorno" icone={<IconeSeguir />}>
          Fale comigo
        </Botao>
      </footer>
    </div>
  );
}
