import type { CSSProperties } from "react";
import { CAPA, PERFIL } from "../conteudo";
import { ESPECTRO, FRAGMENTO } from "../motor/tinta";
import { Cena, recuo } from "./Cena";
import { PONTOS } from "./pontos";

// O verso da capa mostra o código que desenha a própria página.
const CODIGO = FRAGMENTO.split("\n").filter((l) => l.trim()).slice(0, 72);

/** O que a lâmina faz em cada gesto: nove lâminas vistas de cima, e o ângulo de cada uma. */
const GESTOS = [
  { mao: "Passar", lamina: "inclina", angulos: [0, 0, 14, 30, 40, 30, 14, 0, 0] },
  { mao: "Clicar", lamina: "ondula", angulos: [0, -36, -12, 0, 0, 0, 12, 36, 0] },
  { mao: "Arrastar", lamina: "vira", angulos: [0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180] },
];
const deCima = (angulos: number[]) =>
  angulos
    .map((graus, i) => {
      const [c, s] = [Math.cos((graus * Math.PI) / 180) * 7, Math.sin((graus * Math.PI) / 180) * 7].map((v) => Math.round(v * 10) / 10);
      return `M${9 + i * 18 - c} ${10 + s}l${2 * c} ${-2 * s}`;
    })
    .join("");
const emHexa = (rgb: number[]) => `#${rgb.map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("").toUpperCase()}`;

/** As guias e os pontos de uma linha da frase. Fica depois do texto, na base dele, e por isso cai exatamente em cima da letra. */
function Traco({ linha }: { linha: number }) {
  return (
    <i className="traco">
      <i className="guia" data-caixa />
      <i className="guia" data-caixa />
      {(["larga", "alta"] as const).map((letra) => {
        const { largura, d } = PONTOS[letra][linha];
        return (
          <svg key={letra} className={`pontos so-${letra}`} viewBox={`0 0 ${largura} 1100`} style={{ width: `${largura / 1000}em` }} fill="none" strokeLinecap="square">
            <path d={d} />
            <path d={d} />
          </svg>
        );
      })}
    </i>
  );
}

/** O desenho desta mesma capa, com medidas, cores e gestos: aparece atrás do verso quando alguém arrasta as lâminas. */
function Prancheta() {
  return (
    <div className="prancheta" aria-hidden>
      <div className="capa-texto programo">
        <p className="lema">
          <span>
            Programo
            <Traco linha={0} />
          </span>
          <span>
            o verso.
            <Traco linha={1} />
          </span>
        </p>
      </div>
      <p className="legenda">altura do x</p>
      <p className="legenda">linha de base</p>
      <div className="ui">
        <p>
          <b>UI</b> A cor só nasce do movimento.
        </p>
        <ul>
          {ESPECTRO.map(({ nome, rgb }) => (
            <li key={nome}>
              <i data-caixa style={{ background: emHexa(rgb) }} />
              <span>{nome}</span>
              <span>{emHexa(rgb)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="ux">
        <p>
          <b>UX</b> A lâmina responde à mão.
        </p>
        <ul>
          {GESTOS.map(({ mao, lamina, angulos }) => (
            <li key={mao}>
              <svg viewBox="0 0 162 20" fill="none">
                <path d={deCima(angulos)} />
              </svg>
              <span>
                {mao}: {lamina}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="tipo-usado">
        <span className="so-larga">Google Sans Flex, peso 640, largura 150%</span>
        <span className="so-alta">Google Sans Flex, peso 680, largura 75%</span>
      </p>
    </div>
  );
}

export function Capa() {
  return (
    <Cena
      id="inicio"
      nome="Início"
      tipo="capa"
      frente={CAPA.frente}
      verso={CAPA.verso}
      ladoFrente={
        <>
          <div className="capa-texto">
            <h1 className="lema">
              <span style={recuo(0.109, 0.063)}>Desenho</span> <span style={recuo(0.047, 0.016)}>a frente.</span>
            </h1>
            <p className="papel">{PERFIL.papel}</p>
          </div>
          <Prancheta />
        </>
      }
      ladoVerso={
        <>
          <pre className="codigo" aria-hidden translate="no">
            {CODIGO.map((linha, i) => (
              <span key={i} style={{ "--n": i } as CSSProperties}>{`${linha}\n`}</span>
            ))}
          </pre>
          <div className="capa-texto programo">
            <p className="lema" data-caixa>
              <span>Programo</span> <span>o verso.</span>
            </p>
          </div>
          <p className="dica" data-caixa>
            <span className="so-mouse">Clique e arraste as lâminas.</span>
            <span className="so-toque">Arraste de lado.</span>
          </p>
        </>
      }
    />
  );
}
