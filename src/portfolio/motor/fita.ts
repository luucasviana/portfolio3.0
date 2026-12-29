/**
 * A malha de lâminas. Cada coluna é uma fita com nós a cada PASSO px; cada nó tem um ângulo,
 * é puxado para o ângulo que a cena pede e puxa os vizinhos.
 *
 * O ângulo também diz o que aparece, contado em meias-voltas (andares):
 * 0 frente da cena, 1 verso dela, 2 frente da próxima, 3 verso da próxima, 4 frente da seguinte.
 */

import { suave, type Gesto } from "./formas";

const PI = Math.PI;
export const PASSO = 14;
/** Um andar em que nenhuma lâmina está. */
export const NENHUM = 99;
/**
 * A costura é uma reta que varre a tela de baixo para cima. Deitada, a tela pede a diagonal; em pé, quase a horizontal.
 * `queda` é a inclinação, `torce` a altura da torção, e `abre`, quanto ela desce na capa, no mínimo, para passar por baixo do cabeçalho. No contato
 * ela volta, com a inclinação de `fim`, a uma `folga` do formulário que já conta o quanto ela balança, e cada tecla a
 * empurra por `salto` para o lado do código.
 */
const DEITADA = { queda: 0.94, torce: 0.125, abre: 0.24, fim: 3.2, folga: 0.3625, salto: 0.15 };
const TABLET = { queda: 0.16, torce: 0.075, abre: 0, fim: 0.12, folga: 0.15, salto: 0.05 };
/** No celular a do contato quase não desce: embaixo dela ainda vem o código, mais perto com a barra do navegador aberta. */
const CELULAR = { ...TABLET, folga: 0.075 };
const CELULAR_COM_BARRA = { ...CELULAR, fim: 0.05 };
const CELULAR_BAIXO = { ...CELULAR, torce: 0.06, fim: 0.02, folga: 0.06 };
/** O mesmo corte do `portfolio.css`. A largura mínima existe por causa do teclado: ele achata a janela de um celular em pé, que nem por isso deitou. */
export const ehDeitada = (telaL: number, telaA: number) => telaL >= 560 && telaL / telaA >= 1.25;
export function costura(telaL: number, telaA: number) {
  if (ehDeitada(telaL, telaA)) return DEITADA;
  if (telaL >= 560) return TABLET;
  return telaA < 740 ? CELULAR_BAIXO : telaA < 860 ? CELULAR_COM_BARRA : CELULAR;
}
/** O quanto a costura do contato balança, no máximo, com a tela deitada. */
export const BALANCO = 0.225;
/** O quanto a da capa ondula, no máximo. */
export const ONDULA = 0.113;
export const desviaDoTopo = (u: number) => suave(0.62, 1, u);
/** Altura da costura da capa em cada ponto da largura, de 0 a 1. */
export const naCapa = (u: number, onde: number, abre: number, telaL: number, telaA: number) => onde + abre * desviaDoTopo(u) - u * costura(telaL, telaA).queda;

/** Virada pelo botão ou por um clique na imagem. `ordem` diz quando ela chega a cada nó, e `de`, quanto cada um já estava virado, de 0 a 1. */
export type Giro = { quanto: number; desfaz: boolean; ordem: Float32Array; de: Float32Array };
/** Onda de um toque: `forca` é quanto a lâmina cede no começo; ela perde força até o `alcance`. */
export type Anel = { x: number; y: number; raio: number; alcance: number; forca: number };
/** O mouse inclina as lâminas sem virar, como a mão numa persiana. `forca` é quanto a do meio cede, em meias-voltas. */
export type Ponteiro = { x: number; y: number; antesX: number; antesY: number; raio: number; forca: number };

export type Quadro = {
  dt: number;
  tempo: number;
  /** 0 a 1, da cena de cima do par para a de baixo. */
  t: number;
  /** Quanto a capa já se abriu, de 0 a 1. */
  abertura: number;
  /** O alto e a esquerda do nome da próxima cena, no canto. */
  aba: { x: number; y: number };
  /** Quanto o mouse já está em cima dele: as lâminas em volta se inclinam, sem virar. */
  puxa: number;
  /** 1 quando a cena de cima é a capa, onde a costura descansa nela, quanto ela desce à direita e quanto da torção cabe entre os dois textos, de 0 a 1. */
  capa: number;
  capaOnde: number;
  capaAbre: number;
  capaCabe: number;
  /**
   * A costura do contato: em que cenas do par ela aparece, quanto já se abriu, onde descansa e há quantos segundos veio cada tecla.
   * `vao` é o espaço entre as palavras do cabeçalho, por onde ela sai da tela, com `meio` de cada lado.
   */
  fim: { emA: boolean; emB: boolean; quanto: number; onde: number; teclas: number[]; vao: { x: number; y: number; meio: number } | null };
  /** Cena virada, se houver. */
  giroA: Giro | null;
  giroB: Giro | null;
  /** O movimento próprio da cena, quando ela chega. */
  gesto: { onde: Gesto; quanto: number } | null;
  ponteiro: Ponteiro | null;
  /** Clicando e arrastando: as lâminas viram até em cima dos textos, e o rastro fica aberto até soltar. */
  dobra: boolean;
  aneis: Anel[];
  /** Áreas em que nenhuma lâmina vira: botões e campo em uso. */
  calmas: DOMRect[];
  /** Textos: o mouse quase não mexe neles, e a lâmina que já parou ali não sente mais as vizinhas. */
  firmes: DOMRect[];
  /**
   * O menu das telas estreitas, aberto ou se fechando. Ele conta como uma cena anterior à atual, com a cor
   * do chão no andar 0 e o breu no 1; por isso tudo o que é da cena sobe dois andares. `onde` separa os dois.
   */
  menu: { quanto: number; onde: number } | null;
  /** Andar que o HTML está mostrando: lâmina parada nele fica transparente. `NENHUM` faz o canvas cobrir tudo. */
  noDom: number;
};

/** Largura da onda da virada, em relação ao caminho que ela percorre. */
const FAIXA = 0.18;
/** Quanto a virada já alcançou o nó `i`. */
export function virada(g: Giro | null, i: number) {
  if (!g) return 0;
  const passou = suave(-FAIXA, 0, g.quanto * (1 + FAIXA) - FAIXA - g.ordem[i]);
  return g.de[i] + ((g.desfaz ? 0 : 1) - g.de[i]) * passou;
}

/** Quanto do toque chega a uma lâmina: quase nada em cima de um texto, e menos no verso, onde o brilho aparece mais. */
function cede(textos: DOMRect[], x: number, y: number, noVerso: boolean) {
  let longe = 1;
  for (const r of textos) longe = Math.min(longe, suave(-6, 50, Math.max(r.left - x, x - r.right, r.top - y, y - r.bottom)));
  return (0.12 + 0.88 * longe) * (noVerso ? 0.55 : 1);
}

const dentroDe = (r: DOMRect, x: number, y: number, fx: number, fy: number) => x > r.left - fx && x < r.right + fx && y > r.top - fy && y < r.bottom + fy;

export class Fita {
  colunas = 0;
  nos = 0;
  largura = 26;
  angulo = new Float32Array(0);
  /** O que vai para a placa de vídeo: ângulo e, no segundo canal, 1 se nada se move por perto. */
  dados = new Float32Array(0);
  /** Retângulo de nós que precisam ser desenhados. */
  caixa: { c0: number; c1: number; s0: number; s1: number } | null = null;
  /** Ângulo do lado que o HTML está mostrando. */
  zero = 0;

  private telaL = 0;
  private telaA = 0;
  private vel = new Float32Array(0);
  private alvo = new Float32Array(0);
  /** Quanto cada lâmina cedeu ao mouse ou a um clique, em meias-voltas, e para que lado (0: para o lado que não está à vista). */
  private toque = new Float32Array(0);
  private sentido = new Int8Array(0);
  private parada = new Uint8Array(0);
  private presa = new Uint8Array(0);
  /** Com que força cada nó é puxado para o lugar. Na capa das telas baixas ela é maior, para a torção ficar curta. */
  private dureza = new Float32Array(0);
  private acaso = new Float32Array(0);

  mede(telaL: number, telaA: number, largura: number) {
    this.telaL = telaL;
    this.telaA = telaA;
    this.largura = largura;
    this.colunas = Math.ceil(telaL / largura);
    this.nos = Math.ceil(telaA / PASSO) + 3;
    const n = this.colunas * this.nos;
    this.angulo = new Float32Array(n);
    this.vel = new Float32Array(n);
    this.alvo = new Float32Array(n);
    this.toque = new Float32Array(n);
    this.sentido = new Int8Array(n);
    this.parada = new Uint8Array(n);
    this.presa = new Uint8Array(n);
    this.dureza = new Float32Array(n);
    this.dados = new Float32Array(n * 2);
    // variação fixa por coluna, para as lâminas não andarem em bloco
    this.acaso = Float32Array.from({ length: this.colunas }, (_, i) => (Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1).map(Math.abs);
  }

  /** Troca de par: o mesmo ângulo passa a contar a partir de outra cena. */
  desloca(voltas: number) {
    const a = this.angulo;
    for (let i = 0; i < a.length; i++) a[i] += voltas * 2 * PI;
  }

  /** Se nenhuma lâmina mostra mais o menu. */
  semMenu = () => this.angulo.every((a) => a > 1.5 * PI);

  /** Põe cada lâmina direto no lugar, sem animar. */
  assenta(q: Quadro) {
    this.toque.fill(0);
    this.mira({ ...q, gesto: null, ponteiro: null, aneis: [], calmas: [], dt: 0 });
    this.angulo.set(this.alvo);
    this.vel.fill(0);
    this.marca(q.noDom);
  }

  /** O arrasto virou a cena: as lâminas do rastro já contam como viradas, sem voltar antes. */
  entrega(ordem: Float32Array) {
    for (let i = 0; i < ordem.length; i++) if (this.toque[i] > 0.5) ordem[i] = -FAIXA;
    this.toque.fill(0);
  }

  /** Andar da lâmina que está sob um ponto da tela. */
  andarEm(x: number, y: number) {
    const c = Math.min(this.colunas - 1, Math.max(0, Math.floor(x / this.largura)));
    const s = Math.min(this.nos - 1, Math.max(0, Math.round(y / PASSO)));
    return Math.round(this.angulo[s * this.colunas + c] / PI);
  }

  /** Avança um quadro. Devolve se ainda há movimento. */
  anda(q: Quadro) {
    this.mira(q);
    const { angulo: a, vel: v, alvo, presa, dureza, colunas: C, nos: N } = this;
    const PARTES = 3;
    const h = q.dt / PARTES;
    for (let p = 0; p < PARTES; p++) {
      for (let s = 0; s < N; s++) {
        for (let c = 0; c < C; c++) {
          const i = s * C + c;
          if (presa[i]) continue;
          const x = a[i];
          const cima = s ? a[i - C] : x;
          const baixo = s < N - 1 ? a[i + C] : x;
          const esq = c ? a[i - 1] : x;
          const dir = c < C - 1 ? a[i + 1] : x;
          v[i] += ((alvo[i] - x) * dureza[i] + (cima + baixo - 2 * x) * 420 + (esq + dir - 2 * x) * 16 - v[i] * 10.5) * h;
        }
      }
      for (let i = 0; i < a.length; i++) a[i] += v[i] * h;
    }
    let movimento = false;
    const firma = Math.min(1, q.dt * 20);
    for (let i = 0; i < a.length; i++) {
      if (presa[i]) {
        // as vizinhas não puxam: ela só volta para o lugar
        a[i] += (alvo[i] - a[i]) * firma;
        v[i] = 0;
        if (Math.abs(alvo[i] - a[i]) > 0.004) movimento = true;
      } else if (Math.abs(v[i]) > 0.02) movimento = true; // na costura, os vizinhos seguram o nó longe do alvo: conta só a velocidade
    }
    // o encaixe espera a fita inteira parar: nó a nó, os vizinhos puxam de volta quem encaixou e ela treme para sempre
    if (!movimento) for (let i = 0; i < a.length; i++) if (Math.abs(alvo[i] - a[i]) < 0.004) a[i] = alvo[i];
    this.marca(q.noDom);
    return movimento;
  }

  private mira(q: Quadro) {
    const { colunas: C, nos: N, largura: L, telaL: W, telaA: H, angulo, alvo, toque, presa, dureza, sentido, acaso } = this;
    const { queda, torce, fim, salto } = costura(W, H);
    const fora = 1 + queda + 0.24; // já contando a ondulação
    const curso = fora + 0.34;
    const ehCapa = q.capa > 0;
    const a = (ehCapa ? fora + (q.capaOnde - fora) * q.abertura - q.puxa * 0.05 : 1 + queda - 0.2) - q.t * curso;
    const b = fora - q.t * curso;
    // assim que a rolagem começa, o canto se solta e vira a diagonal que varre a tela
    const solta = suave(0, 0.3, q.t);
    // na capa em repouso, tela baixa pede torção curta e onda calma, para a costura não encostar nas letras
    const cabe = ehCapa ? q.capaCabe + (1 - q.capaCabe) * solta : 1;
    const torceA = torce * cabe;
    // o contato fecha a página com a costura da capa, agora entre o formulário e o código dele
    const deitada = ehDeitada(W, H);
    const foraFim = 1.35 + fim;
    const ondeFim = foraFim + (q.fim.onde - foraFim) * q.fim.quanto;
    const { menu } = q;
    const desce = menu ? menu.quanto * (1 + queda + 2 * torce + 0.24) - torce - 0.12 : 0;
    const { vao } = q.fim;
    const desvia = vao ? q.fim.onde - vao.y - vao.x * fim : 0;
    // entre as palavras ela torce mais junto e balança só o que sobra do vão
    const cabeNoVao = vao ? (vao.meio - (L * 0.5 + 8) / W) * fim : 1;
    const aperta = vao ? Math.max(1, torce / (cabeNoVao * 0.8)) : 1;
    const sobraNoVao = Math.min(1, Math.max(0, cabeNoVao - torce / aperta) / BALANCO);
    const p = q.ponteiro;
    const dx = p ? p.x - p.antesX : 0;
    const dy = p ? p.y - p.antesY : 0;
    const trecho = dx * dx + dy * dy;
    const T = q.tempo;
    const emRepouso = q.t === 0;
    const prende = emRepouso && !(q.giroA && q.giroA.quanto < 1);

    for (let c = 0; c < C; c++) {
      const x = (c + 0.5) * L;
      const u = x / W;
      const onda =
        (Math.sin(u * 6.3 + T * 0.7) * 0.045 + Math.sin(u * 14 - T * 1.05) * 0.018 + Math.sin(u * 2.6 - T * 0.33) * 0.03 + (acaso[c] - 0.5) * 0.04) * (deitada ? 1 : 0.5) * cabe;
      const abre = q.capa * q.capaAbre * desviaDoTopo(u);
      const convida = ehCapa ? 0 : q.puxa * (1 - solta) * suave(-L, L, x - q.aba.x) * (0.13 + 0.13 * acaso[c]);
      for (let s = 0; s < N; s++) {
        const i = s * C + c;
        const y = s * PASSO;
        const d = y / H + u * queda + onda;
        const viradaA = virada(q.giroA, i);
        dureza[i] = 70 + 150 * (1 - cabe);
        let costuraFim = 0;
        if (q.fim.quanto > 0) {
          const v = y / H;
          let mexe = deitada ? Math.sin(v * 6.5 - T * 0.8) * 0.12 + Math.sin(v * 15 + T * 1.1) * 0.045 + (acaso[c] - 0.5) * 0.12 : onda * 0.8;
          for (const idade of q.fim.teclas) mexe -= salto * Math.exp(-((((deitada ? 1 - v : u) - idade * 1.5) / 0.1) ** 2)) * Math.max(0, 1 - idade);
          const noAlto = vao ? suave(0.36, vao.y, v) : 0;
          const df = (v + u * fim - ondeFim + desvia * noAlto + mexe * (1 - noAlto * (1 - sobraNoVao))) * (1 + (aperta - 1) * noAlto);
          costuraFim = suave(-torce, torce, df);
        }
        const varreA = suave(-torceA, torceA, d - a - abre) * (ehCapa ? 1 : solta);
        const costuraA = ehCapa ? varreA : Math.max(varreA, q.fim.emA ? costuraFim : 0);
        const costuraB = suave(-torce, torce, d - b);
        let andar = Math.max(costuraA, viradaA) + costuraB;
        if (costuraB > 0 && q.t > 0) andar += costuraB * Math.max(q.fim.emB ? costuraFim : 0, virada(q.giroB, i));
        if (menu) {
          const cobre = suave(-torce, torce, desce - d);
          andar = (2 + andar) * (1 - cobre) + (1 - suave(-torce, torce, d - menu.onde)) * cobre;
        }

        presa[i] = 0;
        // com folga, para que as vizinhas das lâminas de borda também fiquem paradas
        const calma = q.calmas.some((r) => dentroDe(r, x, y, L * 1.6, PASSO * 2.2));
        // a que ainda está aberta por um arrasto se fecha junto com as outras
        if (calma && toque[i] < 0.02) {
          toque[i] = 0;
          presa[i] = prende ? 1 : 0;
          alvo[i] = andar * PI;
          continue;
        }

        const noVerso = Math.max(costuraA, viradaA) > 0.5;
        if (convida > 0) andar += (noVerso ? -0.5 : 1) * convida * suave(10, 60, q.aba.y - y) * suave(210, 90, q.aba.y - y);
        if (q.gesto && !calma) {
          const g = q.gesto.onde(x, y, q.gesto.quanto);
          andar += viradaA > 0.5 ? -g : g;
        }
        if (p && !calma) {
          const k = trecho ? Math.min(1, Math.max(0, ((x - p.antesX) * dx + (y - p.antesY) * dy) / trecho)) : 0;
          const longe = Math.hypot(x - (p.antesX + dx * k), (y - (p.antesY + dy * k)) * 0.45) / p.raio;
          if (longe < 1) {
            // na capa, o arrasto troca um lado pelo outro: atrás da frente está o código, e atrás do código, a prancheta
            if (toque[i] <= 0 || q.dobra) sentido[i] = menu || viradaA > 0.5 ? -1 : q.dobra && ehCapa ? 0 : !q.dobra && emRepouso && costuraA < 0.5 && dx < 0 ? -1 : 1;
            toque[i] = Math.max(toque[i], suave(0, 1, 1 - longe * longe) * p.forca * (q.dobra ? 1 : cede(q.firmes, x, y, noVerso)));
          }
        }
        for (const anel of q.aneis) {
          const perto = 1 - Math.abs(Math.hypot(x - anel.x, y - anel.y) - anel.raio) / 44;
          if (perto > 0 && !calma) {
            if (toque[i] <= 0) sentido[i] = menu || viradaA > 0.5 || (costuraA < 0.5 && x < anel.x) ? -1 : 1;
            toque[i] = Math.max(toque[i], anel.forca * (1 - anel.raio / anel.alcance) * perto * cede(q.firmes, x, y, noVerso));
          }
        }
        if (toque[i] > 0) {
          andar += (sentido[i] || 1 - 2 * costuraA) * Math.min(1, toque[i]);
          if (!q.dobra) toque[i] = toque[i] < 0.01 ? 0 : toque[i] * Math.exp(-q.dt * (3 + acaso[c] * 3));
        }
        alvo[i] = andar * PI;
        if (prende && Math.abs(angulo[i] - alvo[i]) < 0.4 && Math.abs(andar - Math.round(andar)) < 1e-3 && q.firmes.some((r) => dentroDe(r, x, y, 0, 0))) presa[i] = 1;
      }
    }
  }

  /** Marca as lâminas paradas e acha a menor caixa com movimento. */
  private marca(noDom: number) {
    const { angulo: a, vel: v, colunas: C, nos: N, parada, dados } = this;
    const zero = (this.zero = noDom * PI);
    let c0 = C, c1 = -1, s0 = N, s1 = -1;
    for (let i = 0; i < a.length; i++) {
      const p = Math.abs(a[i] - zero) < 0.03 && Math.abs(v[i]) < 0.08 ? 1 : 0;
      parada[i] = p;
      dados[i * 2] = a[i];
      if (!p) {
        const c = i % C;
        const s = (i - c) / C;
        if (c < c0) c0 = c;
        if (c > c1) c1 = c;
        if (s < s0) s0 = s;
        if (s > s1) s1 = s;
      }
    }
    if (c1 < 0) {
      this.caixa = null;
      return;
    }
    this.caixa = { c0: Math.max(0, c0 - 1), c1: Math.min(C - 1, c1 + 1), s0: Math.max(0, s0 - 2), s1: Math.min(N - 1, s1 + 2) };
    for (let s = 0; s < N; s++) {
      for (let c = 0; c < C; c++) {
        let calma = 1;
        for (let ss = Math.max(0, s - 1); calma && ss <= Math.min(N - 1, s + 2); ss++)
          for (let cc = Math.max(0, c - 1); cc <= Math.min(C - 1, c + 1); cc++)
            if (!parada[ss * C + cc]) {
              calma = 0;
              break;
            }
        dados[(s * C + c) * 2 + 1] = calma;
      }
    }
  }
}
