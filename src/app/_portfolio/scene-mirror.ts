/**
 * Left monitor: a live miniature of this page. The real layout is measured from the DOM (boxes, text lines, icons)
 * and drawn as a wireframe that scrolls with the visitor, over the scene itself (with both monitors inside it,
 * this one included) and with the visitor's mouse cursor. Big text (the name, section titles) is drawn for real.
 */
import { CODE, MIRROR, SCENE, type Box } from "./hero-layout";

type Item = {
  x: number;
  y: number;
  w: number;
  h: number;
  fixed: boolean;
  fill?: string;
  stroke?: string;
  radius?: number;
  text?: string;
  color?: string;
  size?: number;
  family?: string;
};

const BAR = 10; // browser bar height, scene px
const PAGE = "#0a0e13";
const IMAGE = "#1c2733";
const MIN_REAL_TEXT = 5; // scene px: below this a text line is drawn as a bar
const SKIP = ".t-scene";

const visible = (c: string) => c !== "transparent" && !/(,|\/)\s*0(\.0+)?\s*\)$/.test(c);

function collect(root: Element, fixed: boolean, out: Item[]) {
  const sy = fixed ? 0 : window.scrollY;
  for (const el of [root, ...root.querySelectorAll("*")]) {
    if (el.closest(SKIP)) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden") continue;
    const media = el instanceof HTMLImageElement || el instanceof HTMLVideoElement;
    const icon = el instanceof SVGSVGElement;
    const fill = media ? IMAGE : icon ? cs.color : visible(cs.backgroundColor) ? cs.backgroundColor : undefined;
    const stroke = parseFloat(cs.borderTopWidth) > 0 && visible(cs.borderTopColor) ? cs.borderTopColor : undefined;
    if (!fill && !stroke) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    out.push({ x: r.left, y: r.top + sy, w: r.width, h: r.height, fixed, fill, stroke, radius: parseFloat(cs.borderTopLeftRadius) || 0 });
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent?.trim();
    const el = node.parentElement;
    if (!text || !el || el.closest(SKIP)) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden") continue;
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1);
    for (const r of rects) {
      out.push({
        x: r.left,
        y: r.top + sy,
        w: r.width,
        h: r.height,
        fixed,
        color: cs.color,
        size: parseFloat(cs.fontSize),
        family: cs.fontFamily,
        text: rects.length === 1 ? text : undefined,
      });
    }
  }
}

export interface Mirror {
  measure(): void;
  resize(): void;
  requestDraw(): void;
  setDim(dim: number): void;
  setPointer(x: number | null, y?: number): void;
  setActive(active: boolean): void;
  destroy(): void;
}

interface MirrorParts {
  scene: HTMLElement; // the .t-scene box: the viewport (fixed room) or the band (phones)
  frame: HTMLElement;
  img: HTMLImageElement;
  front: HTMLImageElement; // Lucas's head, in front of the code screen
  dimImg: HTMLImageElement; // the dim layer, with holes over the screens
  code: HTMLCanvasElement;
}

export function createMirror(canvas: HTMLCanvasElement, { scene, frame, img, front, dimImg, code }: MirrorParts): Mirror {
  const ctx = canvas.getContext("2d")!;
  const W = MIRROR[2] - MIRROR[0];
  const H = MIRROR[3] - MIRROR[1];
  const mini = document.createElement("canvas"); // the scene and its dim layer, pre-scaled to their size here
  const miniDim = document.createElement("canvas");
  const prev = document.createElement("canvas"); // last frame, shown inside the mirror's own tiny monitor
  let items: Item[] = [];
  let dim = 0;
  let pointer: [number, number] | null = null;
  let active = false;
  let frameReq = 0;

  const k = () => canvas.width / W || 1;
  const m = () => W / document.documentElement.clientWidth;

  function prescale() {
    const fr = frame.getBoundingClientRect();
    const s = m() * k();
    for (const [target, source] of [[mini, img], [miniDim, dimImg]] as const) {
      target.width = Math.max(1, Math.round(fr.width * s));
      target.height = Math.max(1, Math.round(fr.height * s));
      if (!source.complete || !source.naturalWidth) continue;
      const tc = target.getContext("2d")!;
      tc.imageSmoothingQuality = "high";
      tc.drawImage(source, 0, 0, target.width, target.height);
    }
  }

  function at(fr: DOMRect, [x0, y0, x1, y1]: Box): [number, number, number, number] {
    const sx = fr.width / SCENE.w;
    const sy = fr.height / SCENE.h;
    return [fr.left + x0 * sx, fr.top + y0 * sy, (x1 - x0) * sx, (y1 - y0) * sy];
  }

  function draw() {
    frameReq = 0;
    const scale = m();
    const vh = window.innerHeight;
    ctx.setTransform(k(), 0, 0, k(), 0, 0);
    ctx.fillStyle = PAGE;
    ctx.fillRect(0, 0, W, H);

    // the page, in viewport px
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, BAR, W, H - BAR);
    ctx.clip();
    ctx.translate(0, BAR);
    ctx.scale(scale, scale);

    const sr = scene.getBoundingClientRect();
    const fr = frame.getBoundingClientRect();
    ctx.save();
    ctx.beginPath();
    ctx.rect(sr.left, sr.top, sr.width, sr.height);
    ctx.clip();
    ctx.drawImage(mini, fr.left, fr.top, fr.width, fr.height);
    ctx.drawImage(code, ...at(fr, CODE));
    if (front.complete && front.naturalWidth) ctx.drawImage(front, ...at(fr, CODE));
    if (prev.width) ctx.drawImage(prev, ...at(fr, MIRROR));
    if (dim > 0) {
      ctx.globalAlpha = dim;
      ctx.drawImage(miniDim, fr.left, fr.top, fr.width, fr.height);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    const sy = window.scrollY;
    ctx.lineWidth = 0.7 / scale;
    for (const it of items) {
      const y = it.fixed ? it.y : it.y - sy;
      if (y > vh || y + it.h < 0) continue;
      if (it.color) {
        const size = it.size ?? 16;
        ctx.fillStyle = it.color;
        if (it.text && size * scale >= MIN_REAL_TEXT) {
          ctx.font = `${size}px ${it.family}`;
          ctx.textBaseline = "middle";
          ctx.fillText(it.text, it.x, y + it.h / 2, it.w);
        } else {
          const bar = Math.max(size * 0.42, 0.9 / scale);
          ctx.globalAlpha = 0.75;
          ctx.fillRect(it.x, y + (it.h - bar) / 2, it.w, bar);
          ctx.globalAlpha = 1;
        }
        continue;
      }
      ctx.beginPath();
      ctx.roundRect(it.x, y, it.w, it.h, Math.min(it.radius ?? 0, it.h / 2));
      if (it.fill) {
        ctx.fillStyle = it.fill;
        ctx.fill();
      }
      if (it.stroke) {
        ctx.strokeStyle = it.stroke;
        ctx.stroke();
      }
    }
    ctx.restore();

    // the visitor's cursor, in scene px
    if (pointer) {
      const [px, py] = [pointer[0] * scale, BAR + pointer[1] * scale];
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (const [dx, dy] of [[0, 6.5], [1.7, 5], [2.9, 7.4], [3.9, 6.9], [2.7, 4.6], [4.6, 4.6]]) ctx.lineTo(px + dx, py + dy);
      ctx.closePath();
      ctx.fillStyle = "#e6edf3";
      ctx.strokeStyle = PAGE;
      ctx.lineWidth = 0.6;
      ctx.fill();
      ctx.stroke();
    }

    // scrollbar and browser bar
    const docH = document.documentElement.scrollHeight;
    if (docH > vh) {
      ctx.fillStyle = "rgba(0, 173, 181, 0.45)";
      ctx.fillRect(W - 2, BAR + ((H - BAR) * sy) / docH, 1.5, Math.max(3, ((H - BAR) * vh) / docH));
    }
    ctx.fillStyle = "#10141b";
    ctx.fillRect(0, 0, W, BAR - 1);
    ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(6 + i * 7, 4.5, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#1a202a";
    ctx.beginPath();
    ctx.roundRect(30, 2, W - 60, 5, 2);
    ctx.fill();

    prev.width = canvas.width;
    prev.height = canvas.height;
    prev.getContext("2d")!.drawImage(canvas, 0, 0);
  }

  const requestDraw = () => {
    if (active && !frameReq) frameReq = requestAnimationFrame(draw);
  };

  return {
    measure() {
      const next: Item[] = [];
      const main = document.querySelector(".content-area");
      const dock = document.querySelector(".t-dock");
      if (main) collect(main, false, next);
      if (dock) collect(dock, true, next);
      items = next;
      requestDraw();
    },
    resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      prev.width = 0;
      prescale();
      requestDraw();
    },
    requestDraw,
    setDim(value) {
      dim = value;
    },
    setPointer(x, y) {
      pointer = x === null || y === undefined ? null : [x, y];
      requestDraw();
    },
    setActive(value) {
      active = value;
      requestDraw();
    },
    destroy() {
      active = false;
      cancelAnimationFrame(frameReq);
    },
  };
}
