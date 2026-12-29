/**
 * Testes do motor das lâminas e das regras do contato, sem navegador e sem dependência: `npm test`.
 * O Node lê o TypeScript direto; o gancho abaixo só completa o ".ts" que os imports do projeto omitem.
 */
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({ resolve: (nome, contexto, segue) => segue(/^\.{1,2}\/.*(?<!\.\w+)$/.test(nome) ? `${nome}.ts` : nome, contexto) });
const { costura, ehDeitada, Fita, NENHUM, virada } = await import("../src/portfolio/motor/fita.ts");
const { aPartirDe, gesto, ordem } = await import("../src/portfolio/motor/formas.ts");
const { falta, passa } = await import("../src/portfolio/recado.ts");

const FORMAS = ["pata", "barras", "eco", "tela", "passos", "farol", "voz"];
const TELAS = [
  [1440, 860],
  [844, 390],
  [820, 1180],
  [390, 844],
];
const LAMINA = 26;
const area = (l, a) => ({ x: l * 0.3, y: a * 0.25, width: l * 0.6, height: a * 0.5 });

const quadro = (mais) => ({
  dt: 1 / 60,
  tempo: 0,
  t: 0,
  abertura: 1,
  aba: { x: 1300, y: 800 },
  puxa: 0,
  capa: 0,
  capaOnde: 0.9,
  capaAbre: 0.24,
  capaCabe: 1,
  fim: { emA: false, emB: false, quanto: 0, onde: 3, teclas: [], vao: null },
  giroA: null,
  giroB: null,
  gesto: null,
  ponteiro: null,
  dobra: false,
  aneis: [],
  calmas: [],
  firmes: [],
  menu: null,
  noDom: 0,
  ...mais,
});
function fitaEm(l, a, q) {
  const fita = new Fita();
  fita.mede(l, a, LAMINA);
  fita.assenta(q);
  return fita;
}
/** Quantos quadros até nada mais se mexer. */
function ateParar(fita, q, limite) {
  for (let i = 1; i <= limite; i++) if (!fita.anda(q)) return i;
  return Infinity;
}

test("a virada chega a todas as lâminas, e só no fim", () => {
  for (const [l, a] of TELAS)
    for (const forma of FORMAS) {
      const mede = ordem(forma, area(l, a), l, a, LAMINA);
      for (let x = 0; x <= l; x += 40)
        for (let y = 0; y <= a; y += 40) {
          const quando = mede(x, y);
          assert.ok(quando >= 0 && quando <= 1, `${forma} em ${l}x${a}: ${quando} em ${x},${y}`);
          assert.equal(virada({ quanto: 0, desfaz: false, ordem: [quando], de: [0] }, 0), 0);
          assert.equal(virada({ quanto: 1, desfaz: false, ordem: [quando], de: [0] }, 0), 1);
          assert.equal(virada({ quanto: 1, desfaz: true, ordem: [quando], de: [1] }, 0), 0);
        }
    }
});

test("quem vira no meio de outra virada parte de onde ela está", () => {
  for (const de of [0.2, 0.7]) assert.ok(Math.abs(virada({ quanto: 0, desfaz: true, ordem: [0.4], de: [de] }, 0) - de) < 1e-9);
});

test("a abertura do arrasto começa onde a mão parou", () => {
  const mede = aPartirDe([{ x: 200, y: 300 }, { x: 900, y: 400 }], 1440, 860);
  assert.equal(mede(900, 400), 0);
  assert.ok(mede(200, 300) < mede(1400, 850));
});

test("o gesto de cada cena começa e termina em nada", () => {
  for (const [l, a] of TELAS)
    for (const forma of FORMAS) {
      const faz = gesto(forma, area(l, a), l, LAMINA);
      let maior = 0;
      for (let x = 13; x < l; x += LAMINA)
        for (let y = 0; y < a; y += 14) {
          assert.ok(Math.abs(faz(x, y, 0)) < 0.02 && Math.abs(faz(x, y, 1)) < 0.02, `${forma} em ${l}x${a}`);
          for (const q of [0.2, 0.45, 0.6]) maior = Math.max(maior, faz(x, y, q));
        }
      assert.ok(maior > 0.8, `${forma} não aparece em ${l}x${a}`);
    }
});

test("a fita para depois de um empurrão, em vez de tremer para sempre", () => {
  for (const [l, a] of TELAS)
    for (const mais of [{}, { capa: 1 }]) {
      const fita = fitaEm(l, a, quadro(mais));
      const rel = { x: l / 2, y: a / 2, raio: 120, alcance: 400, forca: 0.6 };
      for (let i = 0; i < 12; i++) fita.anda(quadro({ ...mais, aneis: [{ ...rel, raio: 40 + i * 30 }] }));
      assert.ok(ateParar(fita, quadro(mais), 900) < 900, `${l}x${a} ${mais.capa ? "capa" : "projeto"}`);
    }
});

test("a cena inteira troca: em cima mostra uma, embaixo a outra", () => {
  for (const [l, a] of TELAS) {
    const cedo = fitaEm(l, a, quadro({ t: 0, noDom: NENHUM }));
    const tarde = fitaEm(l, a, quadro({ t: 1, noDom: NENHUM }));
    for (const [x, y] of [[4, 4], [l - 4, 4], [4, a - 4], [l - 4, a - 4]]) {
      assert.equal(cedo.andarEm(x, y), 0, `${l}x${a}`);
      assert.equal(tarde.andarEm(x, y), 2, `${l}x${a}`);
    }
  }
});

test("o corte da tela deitada é o mesmo do CSS", () => {
  assert.ok(ehDeitada(960, 768) && ehDeitada(560, 448) && ehDeitada(1440, 860));
  assert.ok(!ehDeitada(960, 769) && !ehDeitada(559, 300) && !ehDeitada(390, 844));
  assert.notEqual(costura(960, 768), costura(960, 945));
});

test("o contato aceita recado de verdade e barra o que não dá para responder", () => {
  const bom = { email: "ana@exemplo.com.br", assunto: "Site", mensagem: "Quero um site" };
  assert.equal(falta(bom), null);
  for (const email of ["ana.maria+site@exemplo.com", "joao@açaí.com.br", "a@b.co"]) assert.equal(falta({ ...bom, email }), null, email);
  for (const email of ["", "ana", "ana @exemplo.com", "ana@exemplo,com", "ana@exemplo.com.", "ana@exemplo..com", ".ana@exemplo.com", "ana@[127.0.0.1]", "mailto:ana@exemplo.com", "a@b.com, c@d.com"])
    assert.equal(falta({ ...bom, email })?.campo, "email", email);
  assert.equal(falta({ ...bom, assunto: " .. " })?.aviso, "Falta o assunto.");
  assert.equal(falta({ ...bom, mensagem: "teste" })?.campo, "mensagem");
  assert.equal(falta({ ...bom, email: "", assunto: "" }, "assunto")?.campo, "assunto");
});

test("texto comprido é avisado, e não cortado", () => {
  assert.equal(passa({ email: "", assunto: "", mensagem: "a".repeat(4000) }), null);
  assert.deepEqual(passa({ email: "", assunto: "", mensagem: "a".repeat(10800) }), { campo: "mensagem", aviso: "Na mensagem cabem 4.000 letras, e há 10.800." });
});
