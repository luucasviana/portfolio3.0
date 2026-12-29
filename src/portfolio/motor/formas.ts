/**
 * No botão, cada projeto vira do seu jeito, tirado do que o produto faz: o AdotePet deixa uma pegada, o Na Meta sobe
 * barras, o Ecoaai ecoa, o SofáIPTV liga a TV, o LP Sneakers dá passos, o Camarote acende o farol e o Comparsa fala.
 * No clique e no arrasto, a cena se abre de onde a mão parou (`aPartirDe`), igual em todos.
 *
 * A `ordem` diz quando a virada chega a cada ponto da tela. O `gesto` é a mesma ideia passando rápido sobre a
 * imagem, quando a cena chega.
 */
export type Forma = "pata" | "barras" | "eco" | "tela" | "passos" | "farol" | "voz";
type Area = { x: number; y: number; width: number; height: number };
export type Ponto = { x: number; y: number };

/** 0 no primeiro ponto a virar, 1 no último. */
type Ordem = (x: number, y: number) => number;
/** Quanto o ponto está virado, de 0 a 1, no instante `q` do gesto (também de 0 a 1). */
export type Gesto = (x: number, y: number, q: number) => number;

const { PI, abs, cos, floor, hypot, max, min, sin } = Math;
const entre = (a: number, x: number, b: number) => max(a, min(b, x));
export const suave = (a: number, b: number, x: number) => {
  const t = entre(0, (x - a) / (b - a), 1);
  return t * t * (3 - 2 * t);
};
const acaso = (i: number) => abs((sin(i * 91.7 + 47.3) * 43758.5453) % 1);

/** A pegada de um cachorro, sempre inteira na tela: a almofada e os quatro dedos. Cada parte devolve menos que 1 do lado de dentro. */
function pata({ x, y, width: w, height: h }: Area, larg: number) {
  const alto = max(280, min(h * 0.82, larg * 0.72)); // menor que isso, os dedos grudam na almofada
  const cx = min(x + w * 0.56, larg - alto * 0.58);
  const cy = y + h * 0.47;
  const oval = (dx: number, dy: number, a: number, b: number, giro = 0) => {
    const [c, s] = [cos(giro), sin(giro)];
    return (qx: number, qy: number) => {
      const px = (qx - cx) / alto - dx;
      const py = (qy - cy) / alto - dy;
      return hypot((px * c + py * s) / a, (py * c - px * s) / b);
    };
  };
  const [meio, esquerda, direita] = [oval(0, 0.23, 0.2, 0.18), oval(-0.17, 0.34, 0.15, 0.14), oval(0.17, 0.34, 0.15, 0.14)];
  const partes = [
    (qx: number, qy: number) => min(meio(qx, qy), esquerda(qx, qy), direita(qx, qy)),
    oval(-0.43, -0.04, 0.115, 0.165, -0.3),
    oval(-0.16, -0.31, 0.115, 0.18, -0.08),
    oval(0.16, -0.31, 0.115, 0.18, 0.08),
    oval(0.43, -0.04, 0.115, 0.165, 0.3),
  ];
  return { partes, longe: (qx: number, qy: number) => hypot(qx - cx, qy - cy) > alto * 0.65 };
}

/** Duas solas, a do pé esquerdo um passo atrás. Cada uma devolve menos que 1 do lado de dentro. */
function solas({ x, y, width: w, height: h }: Area) {
  const alto = min(h * 0.76, w * 0.52);
  return [-1, 1].map((pe) => {
    const cx = x + w * 0.56 + pe * alto * 0.26;
    const cy = y + h * 0.5 - pe * alto * 0.09;
    const [c, s] = [cos(pe * 0.1), sin(pe * 0.1)]; // as pontas abrem um pouco para fora
    return (qx: number, qy: number) => {
      const a = ((qx - cx) * c + (qy - cy) * s) / alto;
      const b = (-(qx - cx) * s + (qy - cy) * c) / alto;
      return min(hypot(a / 0.2, (b + 0.19) / 0.3), hypot((a + pe * 0.015) / 0.15, (b - 0.4) / 0.13));
    };
  });
}

/** Onde fica a lâmpada na imagem da luz do farol. */
const lampada = (a: Area) => ({ x: a.x + a.width * 0.5, y: a.y + a.height * 0.25 });
/** A televisão do SofáIPTV: dentro da montagem, que é mais larga, ou sozinha na imagem do celular. */
const televisao = ({ x, y, width, height }: Area) =>
  width > height * 1.6
    ? { x: x + width * 0.6, y: y + height * 0.375, l: width * 0.385, h: height * 0.36 }
    : { x: x + width * 0.5, y: y + height * 0.415, l: width * 0.48, h: height * 0.38 };

/** Ajusta a medida para a virada terminar no canto mais longe da tela. */
function ateOsCantos(mede: Ordem, larg: number, alt: number): Ordem {
  const maior = max(mede(0, 0), mede(larg, 0), mede(0, alt), mede(larg, alt));
  return (x, y) => min(1, mede(x, y) / maior);
}

/** Uma onda que se abre do último ponto da trilha e corre mais depressa por ela, para o rastro do arrasto se juntar à abertura. */
export function aPartirDe(trilha: Ponto[], larg: number, alt: number): Ordem {
  const fim = trilha[trilha.length - 1];
  const fontes = trilha.map((p) => ({ x: p.x, y: p.y, atraso: 0.35 * hypot(p.x - fim.x, p.y - fim.y) }));
  return ateOsCantos((x, y) => fontes.reduce((antes, f) => min(antes, f.atraso + hypot(x - f.x, y - f.y)), Infinity), larg, alt);
}

/** `lamina` é a largura de uma lâmina. */
export function ordem(forma: Forma, area: Area, larg: number, alt: number, lamina: number): Ordem {
  const centro = { x: area.x + area.width * 0.55, y: area.y + area.height * 0.45 };
  const inteiro = (mede: Ordem) => ateOsCantos(mede, larg, alt);
  switch (forma) {
    case "pata": {
      // a pata pisa, dedo por dedo, e só então o resto da página, a partir dela
      const { partes } = pata(area, larg);
      const resto = inteiro((x, y) => max(0, min(...partes.map((parte) => parte(x, y))) - 1));
      return (x, y) => {
        const k = partes.findIndex((parte) => parte(x, y) < 1);
        return k < 0 ? 0.42 + 0.58 * resto(x, y) : k ? 0.08 + 0.05 * k : 0;
      };
    }
    case "eco":
      return inteiro((x, y) => hypot(x - centro.x, y - centro.y));
    case "barras":
      return (x, y) => {
        const c = floor(x / lamina);
        const pressa = 0.6 + 0.4 * acaso(floor(c / 4));
        return min(1, (1 - y / alt) * (0.56 / pressa) + (c % 4 === 3 ? 0.07 : 0));
      };
    case "tela":
      return inteiro((x, y) => 0.24 * min(1, abs(x - centro.x) / (larg * 0.6)) + 0.76 * (abs(y - centro.y) / alt) ** 0.85);
    case "passos": {
      // um pé, depois o outro, e só então o resto da página, a partir deles
      const [esquerda, direita] = solas(area);
      const resto = inteiro((x, y) => max(0, min(esquerda(x, y), direita(x, y)) - 1));
      return (x, y) => (esquerda(x, y) < 1 ? 0 : direita(x, y) < 1 ? 0.2 : 0.42 + 0.58 * resto(x, y));
    }
    case "farol": {
      // a luz sai da lâmpada, primeiro pelo facho, para os dois lados
      const l = lampada(area);
      return inteiro((x, y) => hypot((x - l.x) * 0.45, y - l.y));
    }
    case "voz":
      return inteiro((x, y) => abs(y - centro.y) / alt / (0.42 + 0.58 * abs(sin(x * 0.0173 + 1.3) * sin(x * 0.0061 + 0.7)) ** 0.6));
  }
}

/** Duração do gesto, em segundos. */
export const DURA: Record<Forma, number> = { pata: 2, barras: 2, eco: 1.9, tela: 1.5, passos: 1.9, farol: 1.7, voz: 2 };

export function gesto(forma: Forma, area: Area, larg: number, lamina: number): Gesto {
  const { x: ax, y: ay, width: w, height: h } = area;
  switch (forma) {
    case "pata": {
      // a pata pisa: primeiro a almofada, depois os dedos, um a um
      const { partes, longe } = pata(area, larg);
      return (x, y, q) =>
        longe(x, y) ? 0 : max(...partes.map((parte, k) => suave(k * 0.05, k * 0.05 + 0.1, q) * (1 - suave(0.7 + k * 0.03, 0.84 + k * 0.03, q)) * suave(1.1, 0.9, parte(x, y))));
    }
    case "barras": {
      // o ranking: cada barra sobe no seu ritmo, e a ordem muda no meio
      const base = ay + h * 0.99;
      const c0 = floor((ax + w * 0.06) / lamina);
      const c1 = floor((ax + w * 0.95) / lamina);
      return (x, y, q) => {
        const c = floor(x / lamina);
        if (c < c0 || c > c1 || (c - c0) % 4 === 3) return 0;
        const g = floor((c - c0) / 4);
        const alto = acaso(g) + (acaso(g + 31) - acaso(g)) * suave(0.36, 0.62, q);
        const vivo = suave(0.02 * g, 0.26 + 0.02 * g, q) * (1 - suave(0.74, 0.94, q));
        return suave(0, 0.1, vivo) * suave(-20, 20, y - (base - h * (0.16 + 0.7 * alto) * vivo)) * suave(4, -36, y - base); // param na base: em pé, embaixo dela vem o texto
      };
    }
    case "eco": {
      // três arcos que se abrem um depois do outro, como a marca do produto
      const cx = ax + w * 0.22;
      const cy = ay + h * 0.47;
      const passo = min(w * 0.19, h * 0.27);
      return (x, y, q) => {
        const r = hypot(x - cx, y - cy);
        const k = Math.round(r / passo) - 1;
        if (k < 0 || k > 2 || x < cx) return 0;
        const vivo = suave(k * 0.13, k * 0.13 + 0.12, q) * (1 - suave(0.56 + k * 0.12, 0.72 + k * 0.12, q));
        return vivo * suave(0.3, 0.2, abs(r / passo - 1 - k)) * suave(0.7, 0.82, (x - cx) / r);
      };
    }
    case "tela": {
      // a TV liga: uma linha acende, abre e fecha
      const tv = televisao(area);
      return (x, y, q) => {
        const lado = tv.l * suave(0, 0.2, q) * (1 - suave(0.86, 1, q));
        const alto = 12 + (tv.h - 12) * suave(0.2, 0.42, q) * (1 - suave(0.64, 0.84, q));
        return suave(-lamina, 0, lado - abs(x - tv.x)) * suave(-14, 14, alto - abs(y - tv.y)) * (lado > lamina ? 1 : 0);
      };
    }
    case "passos": {
      // um pé, depois o outro
      const pes = solas(area);
      return (x, y, q) =>
        max(...pes.map((sola, k) => suave(k * 0.3, k * 0.3 + 0.08, q) * (1 - suave(0.52 + k * 0.3, 0.68 + k * 0.3, q)) * suave(1.1, 0.9, sola(x, y))));
    }
    case "farol": {
      // o facho acende para os dois lados e se apaga da lâmpada para fora
      const l = lampada(area);
      return (x, y, q) => {
        const longe = abs(x - l.x);
        const chegou = suave(0, 90, larg * 0.75 * suave(0, 0.5, q) - longe);
        const saiu = suave(0, 90, larg * 0.75 * suave(0.5, 1, q) - longe);
        return suave(8, -8, abs(y - l.y) - 14 - longe * 0.06) * (chegou - saiu);
      };
    }
    case "voz": {
      // a fala atravessa a janela
      const meio = ay + h * 0.5;
      return (x, y, q) => {
        const u = (x - ax) / w;
        if (u < 0.02 || u > 0.98) return 0;
        const c = floor(x / lamina);
        const som = abs(sin(c * 1.9 + q * 21) * sin(c * 0.53 - q * 13));
        const vivo = suave(u * 0.34, u * 0.34 + 0.12, q) * (1 - suave(0.5 + u * 0.34, 0.64 + u * 0.34, q));
        return suave(-14, 14, h * (0.05 + 0.36 * som * sin(PI * u) ** 0.5) * vivo - abs(y - meio)) * (vivo > 0.02 ? 1 : 0);
      };
    }
  }
}
