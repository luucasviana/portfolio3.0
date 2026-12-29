import { Botao } from "@/components/ui/Botao";
import { Elo } from "@/components/ui/Elo";
import { IconeSair, IconeVirar } from "@/components/ui/Icones";
import { Imagem } from "@/components/ui/Imagem";
import { type Projeto as Dados, enderecoDe } from "../conteudo";
import { Cena } from "./Cena";

const VERSO = "A mesma tela em linhas, com o contorno das partes e o nome de cada uma no código.";

/** A largura em que a imagem aparece, deitada e em pé, para o navegador não baixar mais do que precisa. É a conta de `--larg` no CSS. */
function tamanhos({ ems: [larga, alta], imagem: { proporcao, feixe } }: Dados) {
  const cabe = (teto: number, fixo: number, nome: number) => `min(${teto}vw, calc((100vh - ${fixo}px - ${nome.toFixed(1)}vw) * ${proporcao.toFixed(3)}))`;
  return `(min-aspect-ratio: 5/4) ${cabe(feixe ? 54 : 66, 106, 56 / larga)}, ${cabe(feixe ? 112 : 138, 322, 64 / alta)}`;
}

export function Projeto({ projeto: p }: { projeto: Dados }) {
  const [tipo, sistema] = p.tipo.split(" para ");
  return (
    <Cena
      id={p.id}
      nome={p.nome}
      tipo="projeto"
      frente={p.frente}
      verso={p.verso}
      ems={p.ems}
      folga={p.recuo}
      foto={p.foto}
      forma={p.forma}
      proporcao={p.imagem.proporcao}
      ladoFrente={
        <>
          <h2 className="nome">
            {p.nome}
          </h2>
          <div className="foto" role="img" aria-label={p.imagem.descricao}>
            <Imagem imagem={p.imagem} lado="frente" tamanhos={tamanhos(p)} />
            <p className="sem-foto" data-caixa>
              {p.imagem.descricao}
            </p>
          </div>
          <div className="texto">
            <p className="tipo">
              {tipo}
              {sistema && <span className="sistema"> para {sistema}</span>}
              <span className="elo-da-cena so-frente">
                <Elo href={enderecoDe(p)} sobre={`sobre o projeto ${p.nome}`}>
                  Saiba mais
                </Elo>
              </span>
            </p>
            <p className="frase">{p.frase}</p>
          </div>
        </>
      }
      ladoVerso={
        <>
          <p className="nome nome-verso" aria-hidden>
            {p.nome}
          </p>
          <div className="foto" role="img" aria-label={VERSO}>
            <Imagem imagem={p.imagem} lado="verso" tamanhos={tamanhos(p)} />
            <p className="sem-foto" data-caixa>
              {VERSO}
            </p>
          </div>
          <div className="texto">
            <p className="tipo">Feito com</p>
            <ul className="feito">
              {p.feitoCom.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="frase guarda" aria-hidden>
              {p.frase}
            </p>
          </div>
        </>
      }
    >
      <div className="acoes">
        {p.link ? (
          <Botao href={p.link.href} externo icone={<IconeSair />}>
            {p.link.toque ? (
              <>
                <span className="so-mouse">{p.link.texto}</span>
                <span className="so-toque">{p.link.toque}</span>
              </>
            ) : (
              p.link.texto
            )}
          </Botao>
        ) : (
          <p className="aviso">{p.aviso}</p>
        )}
        <Botao data-virar icone={<IconeVirar />}>
          <span className="so-frente">Ver o verso</span>
          <span className="so-verso">Ver a frente</span>
        </Botao>
      </div>
    </Cena>
  );
}
