import type { CSSProperties, ReactNode } from "react";
import type { Paleta, Projeto } from "../conteudo";

type Props = {
  id: string;
  nome: string;
  tipo: "capa" | "projeto" | "contato";
  frente: Paleta;
  verso: Paleta;
  ladoFrente: ReactNode;
  ladoVerso: ReactNode;
  /** O que fica nos dois lados, no mesmo lugar: botões e campos. */
  children?: ReactNode;
  /** Lado da tela larga em que a imagem fica, e o jeito de a cena virar. */
  foto?: Projeto["foto"];
  forma?: Projeto["forma"];
  /** Medidas do nome nas duas letras (ver `conteudo.ts`) e proporção da imagem, usadas pelo layout. */
  ems?: [number, number];
  folga?: [number, number];
  proporcao?: number;
};

const cores = (prefixo: string, p: Paleta) => ({
  [`--${prefixo}-fundo`]: p.fundo,
  [`--${prefixo}-tinta`]: p.tinta,
  [`--${prefixo}-apoio`]: p.apoio,
  [`--${prefixo}-acento`]: p.acento,
});

/** A folga antes da primeira letra, na larga e na estreita. */
export const recuo = (larga: number, alta: number) => ({ "--recuo-larga": larga, "--recuo-alta": alta }) as CSSProperties;

/** Uma tela inteira com dois lados: a frente, que se vê, e o verso, que as lâminas revelam. */
export function Cena({ id, nome, tipo, frente, verso, ladoFrente, ladoVerso, children, foto, forma, ems = [1, 1], folga = [0, 0], proporcao = 1 }: Props) {
  return (
    <section id={id} className={`cena cena-${tipo}`} data-cena data-lado="frente" tabIndex={-1} data-foto={foto} data-forma={forma} aria-label={nome} style={{ ...cores("f", frente), ...cores("v", verso), "--em-larga": ems[0], "--em-alta": ems[1], "--prop": proporcao, ...recuo(...folga) } as CSSProperties}>
      <div className="lado frente">{ladoFrente}</div>
      <div className="lado verso">{ladoVerso}</div>
      {children && <div className="comum">{children}</div>}
    </section>
  );
}
