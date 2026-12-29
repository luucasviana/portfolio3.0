import type { Imagem as Dados } from "@/portfolio/conteudo";

type Props = { imagem: Dados; lado: "frente" | "verso"; tamanhos: string };

/** O mesmo corte do CSS que posiciona as duas peças. */
const DUAS_PECAS = "(max-width: 559px), (max-aspect-ratio: 5/8)";

/** Imagem de um projeto. Frente e verso têm a mesma medida e se encaixam ponto a ponto. */
export function Imagem({ imagem, lado, tamanhos }: Props) {
  const url = (parte: number | string) => `/projetos/${imagem.arquivo}-${lado}-${parte}.webp`;
  const [menor, maior] = imagem.larguras;
  const [grande, pequena] = imagem.pecas;
  return (
    <>
      {imagem.feixe && (
        // eslint-disable-next-line @next/next/no-img-element -- já sai pronta no tamanho certo e o palco a redesenha em canvas
        <img className="feixe" src={url("feixe")} width={1833} height={230} alt="" loading="lazy" decoding="async" draggable={false} />
      )}
      <picture>
        <source media={DUAS_PECAS} srcSet={url("grande")} width={1290} height={Math.round(1290 / grande)} />
        <img
          src={url(menor)}
          srcSet={`${url(menor)} ${menor}w, ${url(maior)} ${maior}w`}
          sizes={tamanhos}
          width={maior}
          height={Math.round(maior / imagem.proporcao)}
          alt={lado === "frente" ? imagem.descricao : ""}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </picture>
      {/* eslint-disable-next-line @next/next/no-img-element -- já sai pronta no tamanho certo e o palco a redesenha em canvas */}
      <img className="pequena" src={url("pequena")} width={640} height={Math.round(640 / pequena)} alt="" loading="lazy" decoding="async" draggable={false} />
    </>
  );
}

/** A mesma imagem fora do palco, sempre inteira. A da frente abre a página, então vem primeiro. */
export function ImagemInteira({ imagem, lado, tamanhos }: Props) {
  const url = (largura: number) => `/projetos/${imagem.arquivo}-${lado}-${largura}.webp`;
  const [menor, maior] = imagem.larguras;
  const frente = lado === "frente";
  return (
    // eslint-disable-next-line @next/next/no-img-element -- já sai pronta nos dois tamanhos que a página usa
    <img
      className="imagem-inteira"
      src={url(menor)}
      srcSet={`${url(menor)} ${menor}w, ${url(maior)} ${maior}w`}
      sizes={tamanhos}
      width={maior}
      height={Math.round(maior / imagem.proporcao)}
      alt={frente ? imagem.descricao : `${imagem.descricao.split(/[:,]| no | na /)[0]} em linhas, com o contorno das partes da tela.`}
      loading={frente ? "eager" : "lazy"}
      fetchPriority={frente ? "high" : "auto"}
      decoding="async"
    />
  );
}
