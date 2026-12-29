/**
 * Redesenha num canvas um lado de uma cena, medindo onde cada elemento está de verdade na página.
 * Assim a lâmina em movimento e o HTML parado mostram a mesma imagem.
 */

import type { Prontas } from "./fotos";

export type Lado = "frente" | "verso";
type Ctx = CanvasRenderingContext2D;

const LARGURAS: Record<string, string> = { "75%": "condensed", "100%": "normal", "125%": "expanded", "150%": "extra-expanded" };
const faixa = typeof document === "undefined" ? null : document.createRange();

export function pinta(cena: HTMLElement, lado: Lado, tela: HTMLCanvasElement, escala: number, fotos: Prontas) {
  const area = cena.getBoundingClientRect();
  tela.width = Math.round(area.width * escala);
  tela.height = Math.round(area.height * escala);
  const x = tela.getContext("2d")!; // sem `alpha: false`, que no monitor comum põe franja colorida nas letras
  const antes = cena.dataset.lado;
  cena.dataset.pintando = cena.dataset.solto = "";
  cena.dataset.lado = lado;
  x.setTransform(tela.width / area.width, 0, 0, tela.height / area.height, 0, 0);
  x.translate(-area.left, -area.top);
  x.imageSmoothingQuality = "high";
  x.fillStyle = getComputedStyle(cena).backgroundColor;
  x.fillRect(area.left, area.top, area.width, area.height);
  // a luz do farol passa atrás do nome, que vem antes dela na página
  const luz = cena.querySelector<HTMLImageElement>(`.${lado} .feixe`);
  if (luz && getComputedStyle(luz).visibility !== "hidden") foto(luz, x);
  for (const parte of cena.children) if (parte.classList.contains(lado) || parte.classList.contains("comum")) percorre(parte, x, fotos);
  cena.dataset.lado = antes;
  delete cena.dataset.solto;
  religa(cena);
}

/** Aplica o que mudou na cena antes de religar as transições, senão os botões piscam. */
function religa(cena: HTMLElement) {
  cena.getBoundingClientRect();
  delete cena.dataset.pintando;
}

/** Deixa um lado do projeto à vista e tira o outro do leitor de tela. Na capa e no contato os dois aparecem juntos. */
export function mostraLado(cena: HTMLElement, lado: Lado) {
  cena.dataset.lado = lado;
  if (cena.dataset.forma) for (const el of cena.querySelectorAll<HTMLElement>(":scope > .lado")) el.ariaHidden = String(!el.classList.contains(lado));
}

/** Muda a cena de uma vez, sem que as cores dos botões passem de uma para a outra. */
export function semTransicao(cena: HTMLElement, muda: () => void) {
  cena.dataset.pintando = "";
  muda();
  religa(cena);
}

function percorre(el: Element, x: Ctx, fotos: Prontas) {
  const c = getComputedStyle(el);
  if (c.display === "none" || c.visibility === "hidden" || el.matches(".so-leitor, .feixe")) return;
  if (el instanceof HTMLImageElement) return foto(el, x, fotos.get(el));
  if (el instanceof SVGSVGElement) return icone(el, x);
  if (el.hasAttribute("data-caixa")) caixa(el, c, x);
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) return campo(el, c, x);
  const corta = c.overflowX !== "visible";
  if (corta) recorta(el, x);
  for (const filho of el.childNodes) {
    if (filho instanceof Element) percorre(filho, x, fotos);
    else if (filho instanceof Text && filho.data.trim()) texto(filho, c, x);
  }
  if (corta) x.restore();
}

/** Limita o desenho à área do elemento, sem o respiro da `direita`, até o próximo restore. */
function recorta(el: Element, x: Ctx, direita = 0) {
  const r = el.getBoundingClientRect();
  x.save();
  x.beginPath();
  x.rect(r.x, r.y, r.width - direita, r.height);
  x.clip();
}

/** Onde a foto ou a caixa cai, em pixels inteiros da folha, como o navegador faz. A conta parte da cena, que pode estar esperando ao lado da tela. */
export function encaixe(el: Element, escala: number) {
  const r = el.getBoundingClientRect();
  const { left, top } = el.closest("[data-cena]")!.getBoundingClientRect();
  const [esq, topo, dir, base] = [r.left - left, r.top - top, r.right - left, r.bottom - top].map((v) => Math.round(v * escala));
  return { x: esq + left * escala, y: topo + top * escala, largura: dir - esq, altura: base - topo };
}

function foto(img: HTMLImageElement, x: Ctx, pronta?: ImageBitmap) {
  const e = x.getTransform().a;
  const r = encaixe(img, e);
  // um pixel por pixel: redimensionar de novo borra e, na primeira vez, para a placa de vídeo por 0,1 s
  if (r.largura && (pronta || (img.complete && img.naturalWidth))) x.drawImage(pronta ?? img, r.x / e, r.y / e, r.largura / e, r.altura / e);
}

function caixa(el: Element, c: CSSStyleDeclaration, x: Ctx) {
  const e = x.getTransform().a;
  const pixels = encaixe(el, e);
  const r = { x: pixels.x / e, y: pixels.y / e, width: pixels.largura / e, height: pixels.altura / e };
  const borda = parseFloat(c.borderBottomWidth) || 0;
  const sobe = parseFloat(c.borderTopWidth) ? 0 : borda; // sem a de cima, o traço cai em cima da borda do vizinho
  const raio = parseFloat(c.borderTopLeftRadius) || 0;
  x.beginPath();
  x.roundRect(r.x, r.y, r.width, r.height, raio);
  x.fillStyle = c.backgroundColor;
  x.fill();
  if (!borda) return;
  x.beginPath();
  x.roundRect(r.x + borda / 2, r.y + borda / 2 - sobe, r.width - borda, r.height - borda + sobe, Math.max(0, raio - borda / 2));
  x.lineWidth = borda;
  x.strokeStyle = c.borderTopColor;
  x.stroke();
}

function icone(svg: SVGSVGElement, x: Ctx) {
  const r = svg.getBoundingClientRect();
  const v = svg.viewBox.baseVal;
  x.save();
  x.translate(r.x, r.y);
  x.scale(r.width / v.width, r.height / v.height);
  x.lineCap = "square";
  for (const p of svg.querySelectorAll("path")) {
    const t = getComputedStyle(p);
    x.lineWidth = parseFloat(t.strokeWidth);
    x.strokeStyle = t.stroke;
    x.stroke(new Path2D(p.getAttribute("d")!));
  }
  x.restore();
}

/** O navegador arredonda a altura da letra em pixels do aparelho. Em pixels da página, a cópia ficaria um acima ou um abaixo. */
const noAparelho = (v: number, arredonda = Math.round) => arredonda(v * devicePixelRatio) / devicePixelRatio;

/** Prepara a letra igual à do elemento e devolve a distância do topo da linha até a base. */
function letra(c: CSSStyleDeclaration, x: Ctx) {
  x.font = `${c.fontStyle} ${c.fontWeight} ${LARGURAS[c.fontStretch] ?? "normal"} ${c.fontSize} ${c.fontFamily}`;
  if ("fontKerning" in x) x.fontKerning = c.fontKerning as CanvasFontKerning;
  if ("letterSpacing" in x) x.letterSpacing = c.letterSpacing === "normal" ? "0px" : c.letterSpacing;
  x.fillStyle = c.color;
  return noAparelho(x.measureText("H").fontBoundingBoxAscent);
}

function texto(no: Text, c: CSSStyleDeclaration, x: Ctx) {
  const base = letra(c, x);
  const contorno = parseFloat(c.webkitTextStrokeWidth) || 0;
  // sem espaço entre letras ou sem como desligar o ajuste entre pares (Safari), cada letra vai para o lugar medido na página
  const porLetra = (!("letterSpacing" in x) && c.letterSpacing !== "normal") || (!("fontKerning" in x) && c.fontKerning === "none");
  for (const l of linhas(no, porLetra, c.whiteSpaceCollapse === "preserve" || c.whiteSpace.startsWith("pre"))) {
    if (contorno) {
      x.lineWidth = contorno;
      x.lineJoin = "miter";
      x.miterLimit = 4;
      x.strokeStyle = c.webkitTextStrokeColor;
      x.strokeText(l.t, l.x, l.y + base);
    }
    x.fillText(l.t, l.x, l.y + base);
  }
}

/** Quebra um nó de texto nas linhas em que o navegador o quebrou (ou letra a letra). */
function linhas(no: Text, porLetra: boolean, preserva: boolean) {
  const saida: { t: string; x: number; y: number }[] = [];
  faixa!.selectNodeContents(no);
  const inteiro = faixa!.getClientRects();
  const limpa = (s: string) => (preserva ? s.replace(/\n/g, "") : s.replace(/\s+/g, " "));
  if (inteiro.length === 1 && !porLetra) return [{ t: limpa(no.data), x: inteiro[0].x, y: inteiro[0].y }];
  let atual: (typeof saida)[number] | null = null;
  for (let i = 0; i < no.data.length; i++) {
    faixa!.setStart(no, i);
    faixa!.setEnd(no, i + 1);
    const r = faixa!.getClientRects()[0];
    if (!r?.width) continue;
    if (!atual || porLetra || Math.abs(r.y - atual.y) > 2) saida.push((atual = { t: "", x: r.x, y: r.y }));
    atual.t += limpa(no.data[i]);
  }
  return saida;
}

/** O texto de um campo não tem nós que se possa medir: quebra por palavra, como o navegador faz. */
function campo(el: HTMLTextAreaElement | HTMLInputElement, c: CSSStyleDeclaration, x: Ctx) {
  const r = el.getBoundingClientRect();
  const base = letra(c, x);
  const vazio = !el.value;
  if (vazio) x.fillStyle = getComputedStyle(el, "::placeholder").color;
  const m = x.measureText("H");
  const entrelinha = parseFloat(c.lineHeight);
  // o navegador também arredonda para baixo o espaço de cima da linha
  const folga = noAparelho((entrelinha - noAparelho(m.fontBoundingBoxAscent) - noAparelho(m.fontBoundingBoxDescent)) / 2, Math.floor);
  const esq = r.x + parseFloat(c.borderLeftWidth) + parseFloat(c.paddingLeft) - el.scrollLeft;
  const cabe = el instanceof HTMLInputElement ? Infinity : el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
  let y = r.y + parseFloat(c.borderTopWidth) + parseFloat(c.paddingTop) - el.scrollTop + folga + base;
  recorta(el, x, parseFloat(c.paddingRight));
  for (const paragrafo of (vazio ? el.placeholder : el.value).split("\n")) {
    let linha = "";
    for (const palavra of paragrafo.split(/(?<= )/)) {
      if (linha && x.measureText((linha + palavra).trimEnd()).width > cabe) {
        x.fillText(linha, esq, y);
        y += entrelinha;
        linha = "";
      }
      linha += palavra;
    }
    x.fillText(linha, esq, y);
    y += entrelinha;
  }
  x.restore();
}
