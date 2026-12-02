/**
 * Right monitor: an editor that types the code of the section the visitor is reading.
 * Drawn in scene pixels (the CODE box is 224×126) at the frame's scale × devicePixelRatio, so the text stays crisp.
 */
type Tok = readonly [text: string, color: string];

const P = "#a78bfa"; // keyword
const G = "#00e5e5"; // function
const T = "#e6edf3"; // text
const M = "#808e9c"; // comment
const A = "#ffb347"; // attribute / string
const O = "#3ddc84"; // component

const BG = "#0d1117";
const GUTTER = "#3c4652";
const LINE_H = 11;
const CODE_X = 18;
const ADVANCE = 5; // px per char, as in the approved mock (JetBrains Mono 9px hinted); the canvas would draw 5.4px

/** The approved mock: the scene describing itself. Its last two lines get rewritten while the visitor stays. */
const HOME: Tok[][] = [
  [["export ", P], ["function ", P], ["Hero", G], ["() {", T]],
  [["  const ", P], ["[scroll, setScroll] = ", T], ["useState", G], ["(0)", T]],
  [["  useEffect", G], ["(() => {", T]],
  [["    // espelha a página no monitor", M]],
  [["    mirror.", T], ["sync", G], ["(scroll)", T]],
  [["  }, [scroll])", T]],
  [["  return ", P], ["<", T], ["Scene ", O], ["cats", A], ["={2} />", T]],
  [["}", T]],
  [],
  [["const ", P], ["mia ", T], ["= ", T], ["hunt", G], ["(", T], ["'bug'", A], [")", T]],
  [["const ", P], ["callie ", T], ["= ", T], ["sleep", G], ["()", T]],
];
const HOME_REWRITE = 2;
/** Lines already written when a file opens: the visitor sees code at once and the end gets typed. */
const HOME_OPEN = 7;
const SECTION_OPEN = 4;

const SECTIONS: Record<string, readonly [name: string, note: string]> = {
  projetos: ["Projects", "trabalhos selecionados"],
  servicos: ["Services", "software, IA e design"],
  processo: ["Process", "do diagnóstico ao deploy"],
  depoimentos: ["Testimonials", "quem já trabalhou comigo"],
  contatos: ["Contact", "bora conversar?"],
};

function snippet(id: string): Tok[][] {
  if (id === "home") return HOME;
  const [name, note] = SECTIONS[id] ?? [id.charAt(0).toUpperCase() + id.slice(1), `seção ${id}`];
  return [
    [["export ", P], ["function ", P], [name, G], ["() {", T]],
    [["  const ", P], ["ref = ", T], ["useRef", G], ["(null)", T]],
    [["  useEffect", G], ["(() => {", T]],
    [[`    // ${note}`, M]],
    [["    reveal", G], ["(ref.current)", T]],
    [["  }, [])", T]],
    [["  return ", P], ["<", T], ["Section ", O], ["ref", A], ["={ref} />", T]],
    [["}", T]],
  ];
}

const lineLength = (line: Tok[]) => line.reduce((n, [t]) => n + t.length, 0);

export interface CodeScreen {
  show(sectionId: string): void;
  setReduced(reduced: boolean): void;
  setActive(active: boolean): void;
  resize(): void;
  destroy(): void;
}

/** `box` is the screen size in scene px; `onDraw` runs after every frame (the mirror shows this screen too). */
export function createCodeScreen(canvas: HTMLCanvasElement, box: readonly [number, number], onDraw: () => void): CodeScreen {
  const ctx = canvas.getContext("2d")!;
  const [w, h] = box;
  let section = "home";
  let lines = HOME;
  let ends: number[] = []; // char offset right after each line's newline
  let typed = 0;
  let goal = 0;
  let reduced = false;
  let active = false;
  let caretOn = true;
  let idleSince = 0;
  let timer = 0;
  const font = `9px ${getComputedStyle(canvas).fontFamily}`;

  function load(next: Tok[][], open: number) {
    lines = next;
    let n = 0;
    ends = lines.map((l) => (n += lineLength(l) + 1));
    typed = ends[open - 1];
    goal = n;
  }
  load(HOME, HOME_OPEN);

  function draw() {
    const k = canvas.width / w || 1;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
    ctx.font = font;
    ctx.textBaseline = "top";
    const hs = ADVANCE / ctx.measureText("M").width;
    ctx.setTransform(k * hs, 0, 0, k, 0, 0);
    let caret: [number, number] = [CODE_X, 0];
    lines.forEach((line, i) => {
      const start = i ? ends[i - 1] : 0;
      if (typed < start) return;
      const y = i * LINE_H;
      ctx.fillStyle = GUTTER;
      ctx.fillText(String(i + 1).padStart(2), 3 / hs, y);
      let col = 0;
      for (const [text, color] of line) {
        const part = text.slice(0, Math.max(0, typed - start - col));
        if (part) {
          ctx.fillStyle = color;
          ctx.fillText(part, (CODE_X + col * ADVANCE) / hs, y);
        }
        col += text.length;
      }
      caret = [CODE_X + Math.min(typed - start, lineLength(line)) * ADVANCE, y];
    });
    if (caretOn) {
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.fillStyle = T;
      ctx.fillRect(caret[0] + 2, caret[1] + 1, 4, 9);
    }
    onDraw();
  }

  function tick() {
    timer = 0;
    if (!active) return;
    const total = ends[ends.length - 1];
    let delay = 530;
    if (reduced) {
      typed = goal = total;
      caretOn = true;
      return draw();
    }
    if (typed > goal) {
      typed--;
      delay = 28;
      if (typed === goal) goal = total;
    } else if (typed < goal) {
      typed++;
      caretOn = true;
      idleSince = performance.now();
      delay = ends.includes(typed) ? 200 : 30 + Math.random() * 45;
    } else if (lines === HOME && performance.now() - idleSince > 9000) {
      goal = ends[ends.length - 1 - HOME_REWRITE];
      delay = 400;
    } else {
      caretOn = !caretOn;
    }
    draw();
    timer = window.setTimeout(tick, delay);
  }

  function restart(delay = 0) {
    window.clearTimeout(timer);
    timer = active ? window.setTimeout(tick, delay) : 0;
  }

  return {
    show(id) {
      if (id === section) return;
      section = id;
      load(snippet(id), id === "home" ? HOME_OPEN : SECTION_OPEN);
      restart(250);
    },
    setReduced(value) {
      reduced = value;
      restart();
    },
    setActive(value) {
      if (value === active) return;
      active = value;
      restart();
    },
    resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      draw();
    },
    destroy() {
      active = false;
      window.clearTimeout(timer);
    },
  };
}
