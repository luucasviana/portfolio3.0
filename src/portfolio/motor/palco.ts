import { TITULO_BUSCA } from "@/lib/site";
import { BREU, CAPA, PERFIL } from "../conteudo";
import { BALANCO, costura, desviaDoTopo, ehDeitada, Fita, naCapa, NENHUM, ONDULA, PASSO, virada, type Anel, type Giro, type Ponteiro, type Quadro } from "./fita";
import { aPartirDe, DURA, gesto, ordem, suave, type Forma, type Gesto, type Ponto } from "./formas";
import { Fotos } from "./fotos";
import { mostraLado, pinta, semTransicao, type Lado } from "./pintor";
import { Tela, type Lados } from "./tela";

const limita = (a: number, x: number, b: number) => Math.max(a, Math.min(b, x));
const chega = (de: number, para: number, taxa: number) => de + (para - de) * taxa;

/**
 * Liga o palco: a rolagem vira posição entre cenas, o mouse vira lâminas, e o canvas desenha
 * só o que está em movimento. Devolve a função que desliga tudo e diz em que cena a pessoa estava; `aoCair` avisa que a
 * placa de vídeo falhou.
 */
export function montaPalco(raiz: HTMLElement, aoCair: () => void) {
  const todos = (s: string) => [...raiz.querySelectorAll<HTMLElement>(s)];
  const cenas = todos("[data-cena]");
  const ultima = cenas.length - 1;
  const canvas = raiz.querySelector("canvas")!;
  const indice = raiz.querySelector<HTMLElement>(".indice")!;
  /** O link de cada cena para a seguinte. O do contato não existe. */
  const cantos = todos("[data-canto]");
  const anuncio = raiz.querySelector<HTMLElement>("[data-anuncio]")!;
  const tela = new Tela(canvas);
  const fita = new Fita();
  const fotos = new Fotos();
  const papel = document.createElement("canvas");
  const fim = new AbortController();
  const ouve = <E extends Event>(alvo: EventTarget, tipo: string, faz: (e: E) => void, op?: AddEventListenerOptions) =>
    alvo.addEventListener(tipo, faz as EventListener, { passive: true, signal: fim.signal, ...op });
  /** No toque, quem encaixa a rolagem na cena é o próprio navegador (scroll-snap no CSS). */
  const toque = matchMedia("(hover: none) and (pointer: coarse)").matches;

  /** Aparelho com pouca memória: as lâminas têm menos pontos que a tela dele, para andarem no ritmo. Só o Chrome conta quanta há. */
  const modesto = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) < 8;

  let largura = 0;
  let altura = 1;
  let escalaTeto = modesto ? 2 : 3;

  // ---------------------------------------------------------------- posição
  let p = 0;
  let a = 0;
  let b = Math.min(1, ultima);
  let t = 0;
  let rola: { alvo: number; y: number; v: number } | null = null;
  let viagem: { de: number; para: number; quanto: number; depois: number | null } | null = null;
  /** Cena pedida que ainda espera o próprio desenho. */
  let espera: number | null = null;
  let giro: (Giro & { cena: number; tempo: number }) | null = null;
  let abertura = 0;
  let puxa = 0;
  let puxaAlvo = 0;
  let mostrada = -1;
  let ladoMostrado: Lado = "frente";
  /** O menu das telas estreitas: quanto já desceu, e a cor do chão embaixo dele. */
  let menu: { quanto: number; chao: string } | null = null;
  let menuOnde = 0;

  /** O andamento da onda de uma viagem: parte já andando, para responder ao clique. */
  const andamento = (q: number) => 0.6 * q * q * (3 - 2 * q) + 0.4 * (1 - (1 - q) ** 2);
  /** O ponto da viagem em que a onda está em `s`. */
  function pontoDe(s: number) {
    let de = 0;
    let ate = 1;
    for (let n = 0; n < 20; n++) {
      const meio = (de + ate) / 2;
      if (andamento(meio) < s) de = meio;
      else ate = meio;
    }
    return de;
  }

  const cenaDoEndereco = () => Math.max(0, cenas.findIndex((c) => `#${c.id}` === location.hash));
  const cenaMaisPerto = () => (viagem ? viagem.para : (espera ?? (rola ? rola.alvo : limita(0, Math.round(p), ultima))));

  function acertaPar() {
    let na: number, nb: number, nt: number;
    if (viagem) {
      const s = andamento(viagem.quanto);
      na = Math.min(viagem.de, viagem.para);
      nb = Math.max(viagem.de, viagem.para);
      nt = viagem.para > viagem.de ? s : 1 - s;
    } else {
      na = limita(0, Math.floor(p + 1e-4), ultima);
      nb = Math.min(na + 1, ultima);
      nt = na === ultima ? 0 : limita(0, p - na, 1);
      if (nt < 1e-3) nt = 0;
    }
    if (na !== a || nb !== b) {
      if (na === b && a !== b) fita.desloca(-1);
      else if (nb === a && na !== a) fita.desloca(1);
      a = na;
      b = nb;
    }
    t = nt;
  }

  /** A barra do navegador no celular acompanha a cor da tela. */
  const pintaBarra = (cor: string) => document.querySelector('meta[name="theme-color"]')?.setAttribute("content", cor);

  /** Uma onda está passando: de uma cena para outra ou de um lado para o outro. */
  const varrendo = () => t > 0 || viagem !== null || (giro !== null && giro.quanto < 1);
  /** Enquanto ela passa, e até o mouse se mexer de novo, nenhum botão fica aceso: a cópia dele nas lâminas é a do botão em repouso. */
  let varria = false;

  /** Libera o carregamento das imagens da cena: só as da frente ou as dos dois lados. A vizinha espera ao lado da tela, e lá o navegador adiaria as `lazy`. */
  function traz(i: number, lado: Lado) {
    if (lado === "verso") cenas[i].dataset.perto = "";
    else cenas[i].dataset.perto ??= lado;
    for (const f of imagens(i, lado)) f.loading = "eager";
  }
  const imagens = (i: number, lado: Lado) => [...cenas[i].querySelectorAll<HTMLImageElement>(`.${lado} img`)].filter((f) => f.getClientRects().length);
  /** Abre já as imagens de um lado da página. Sem isso, o navegador as mostra em blocos, alguns quadros depois da troca. */
  const abreImagens = (i: number, lado: Lado) => Promise.allSettled(imagens(i, lado).map((f) => f.decode()));
  /** Conta as trocas; enquanto a última não se confirma, o canvas cobre a tela inteira. */
  let trocas = 0;
  let cobrindo = false;
  function cobre(cena: number, lado: Lado) {
    const vez = ++trocas;
    cobrindo = folhas.has(`${cena}${lado}`);
    Promise.race([abreImagens(cena, lado), new Promise((r) => setTimeout(r, 600))]).then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (vez !== trocas) return;
          cobrindo = false;
          acorda();
        }),
      ),
    );
  }

  /** Troca o que o HTML mostra. O canvas cobre a diferença no mesmo quadro. */
  function mostra() {
    const cena = t < 0.5 ? a : b;
    const virada = giro && giro.cena === cena ? (giro.desfaz ? 1 - giro.quanto : giro.quanto) : 0;
    const lado: Lado = virada > 0.5 ? "verso" : "frente";
    if (cena !== mostrada || lado !== ladoMostrado) {
      cenas.forEach((c, i) => {
        c.toggleAttribute("data-ativa", i === cena);
        c.toggleAttribute("data-vizinha", Math.abs(i - cena) === 1);
      });
      const antes = mostrada;
      mostrada = cena;
      ladoMostrado = lado;
      semTransicao(cenas[cena], () => mostraLado(cenas[cena], lado));
      if (antes >= 0 && antes !== cena) semTransicao(cenas[antes], () => mostraLado(cenas[antes], "frente"));
      if (antes >= 0) cobre(cena, lado);
      if (cena !== antes) trocouCena(cena, antes >= 0);
      medeBotoes();
      // o que está sob o mouse parado mudou
      if (mouse.dentro) mouse.calmo = document.elementFromPoint(mouse.x, mouse.y)?.closest("[data-calmo]") ?? null;
      pintaBarra(corDe(cena, lado, "fundo"));
    }
    return cobrindo ? NENHUM : (cena === a ? 0 : 2) + (lado === "verso" ? 1 : 0) + (menu ? 2 : 0);
  }

  /** Onde estão os botões e os textos da cena na tela. */
  let botoes: DOMRect[] = [];
  let textos: DOMRect[] = [];
  function medeBotoes() {
    const onde = (s: string) => [...cenas[mostrada].querySelectorAll(s)].map((el) => el.getBoundingClientRect());
    botoes = onde(".acoes .botao, .envio .botao");
    if (cantos[mostrada]) botoes.push(cantos[mostrada].getBoundingClientRect());
    textos = onde(`.${ladoMostrado} :is(.texto, .papel)`);
  }

  const nomeDe = (i: number) => cenas[i].getAttribute("aria-label")!;
  /** A troca foi pedida por uma tecla: o foco vai junto, e o próximo Tab continua da cena nova. */
  let porTecla = false;
  function trocouCena(i: number, navegou: boolean) {
    const id = cenas[i].id;
    // o endereço e o título da aba acompanham a cena, para dar para mandar o link de um projeto e achá-lo depois no histórico
    if (navegou) history.replaceState(null, "", i ? `#${id}` : location.pathname + location.search);
    document.title = i ? `${nomeDe(i)} | ${PERFIL.nome}` : TITULO_BUSCA;
    if (navegou) trazResto();
    // nem o foco fica para trás, numa cena que não se vê; se ele já está na cena para onde o palco vai, espera lá
    const comFoco = document.activeElement?.closest("[data-cena], [data-canto]");
    if (navegou && (porTecla || (comFoco && comFoco !== cenas[i] && comFoco !== cenas[viagem?.depois ?? cenaMaisPerto()]))) cenas[i].focus({ preventScroll: true });
    porTecla = false;
    for (const l of todos(".indice a, .fale")) {
      if (l.getAttribute("href") === `#${id}`) l.setAttribute("aria-current", "true");
      else l.removeAttribute("aria-current");
    }
    medeBoias();
    agendaPintura();
  }
  /** Diz ao leitor de tela o que ficou à vista quando a onda acaba. Se o foco foi junto, o nome da cena já foi lido. */
  let dito = "";
  function anuncia() {
    const agora = nomeDe(mostrada) + (ladoMostrado === "verso" ? ", verso" : "");
    if (agora !== dito && (ladoMostrado === "verso" || dito.endsWith(", verso") || document.activeElement !== cenas[mostrada])) anuncio.textContent = agora;
    dito = agora;
  }

  // ---------------------------------------------------------------- folhas (o desenho de cada lado)
  type Folha = { t: WebGLTexture; velha: boolean };
  const folhas = new Map<string, Folha>();
  const lisas = new Map<string, WebGLTexture>();
  const LADOS: Lado[] = ["frente", "verso"];
  const corDe = (i: number, lado: Lado, qual: string) => getComputedStyle(cenas[i]).getPropertyValue(`--${lado[0]}-${qual}`).trim();

  function lisa(cor: string) {
    let l = lisas.get(cor);
    if (!l) lisas.set(cor, (l = tela.lisa(cor)));
    return l;
  }
  const folha = (i: number, lado: Lado) => folhas.get(`${i}${lado}`)?.t ?? lisa(tintas[i][LADOS.indexOf(lado)].fundo);

  let custo = 0;
  async function pintaFolha(i: number, lado: Lado) {
    traz(i, lado);
    const { escala } = tela;
    const prontas = await fotos.prepara(cenas[i], lado, escala);
    if (!fim.signal.aborted) {
      const inicio = performance.now();
      pinta(cenas[i], lado, papel, escala, prontas);
      const chave = `${i}${lado}`;
      const antiga = folhas.get(chave);
      folhas.set(chave, { t: tela.sobe(papel), velha: false });
      if (antiga) tela.solta(antiga.t);
      custo = performance.now() - inicio;
      abreImagens(i, lado);
    }
    prontas.forEach((f) => f.close());
  }

  const falta = (i: number, lado: Lado) => folhas.get(`${i}${lado}`)?.velha !== false;

  function envelhece(i?: number, lado?: Lado) {
    for (const [chave, f] of folhas) if ((i === undefined || parseInt(chave) === i) && (!lado || chave.endsWith(lado))) f.velha = true;
    agendaPintura();
  }

  let pinturaPedida = false;
  function agendaPintura() {
    if (pinturaPedida || !largura) return;
    pinturaPedida = true;
    const faz = async () => {
      if (fim.signal.aborted) return;
      const c = cenaMaisPerto();
      // no meio de uma onda, só o que ela vai mostrar: desenhar o resto faria a animação engasgar
      // e a frente das duas cenas antes do verso, que só passa de relance nas lâminas
      const perto = varrendo() ? [a, b] : [c, c + 1, c - 1, c + 2];
      const pedida = LADOS.flatMap((lado) => perto.map((i) => ({ i, lado }))).find(({ i, lado }) => cenas[i] && falta(i, lado));
      if (pedida) {
        await pintaFolha(pedida.i, pedida.lado).finally(() => (pinturaPedida = false));
        acorda();
        return agendaPintura();
      }
      pinturaPedida = false;
      if (varrendo()) return; // a cena de onde ela saiu ainda está na tela; quando a onda acaba, isto roda de novo
      // longe daqui, a folha só ocupa memória
      for (const [chave, f] of folhas)
        if (parseInt(chave) < c - 1 || parseInt(chave) > c + 2) {
          tela.solta(f.t);
          folhas.delete(chave);
        }
    };
    if ("requestIdleCallback" in window) requestIdleCallback(faz, { timeout: 500 });
    else setTimeout(faz, 60);
  }

  // ---------------------------------------------------------------- ir de uma cena a outra
  async function vaiPara(i: number) {
    i = limita(0, i, ultima);
    rola = null;
    espera = null;
    if (viagem) {
      viagem.depois = i;
      return;
    }
    if (t > 0) {
      // já há uma onda no meio da tela: ela segue de onde está para o lado pedido, e o resto do caminho vem depois
      const desce = i > a;
      const para = desce ? b : a;
      viagem = { de: desce ? a : b, para, quanto: pontoDe(desce ? t : 1 - t), depois: i === para ? null : i };
      scrollTo({ top: para * altura, behavior: "instant" });
      return acorda();
    }
    const de = limita(0, Math.round(p), ultima);
    if (de === i) {
      if (Math.abs(p - i) > 0.01) rolaPara(i);
      return;
    }
    traz(i, "frente");
    if (falta(i, "frente")) {
      espera = i;
      await Promise.race([pintaFolha(i, "frente"), new Promise((r) => setTimeout(r, 200))]);
      if (espera !== i || viagem || fim.signal.aborted) return;
      espera = null;
      rola = null;
    }
    if (menu && menu.quanto > 0.5) {
      // o menu cobre a tela: a cena troca atrás dele, e ele se abre já no lugar escolhido
      p = a = i;
      b = Math.min(i + 1, ultima);
      passeios = 0;
    } else {
      p = de;
      viagem = { de, para: i, quanto: 0, depois: null };
    }
    scrollTo({ top: i * altura, behavior: "instant" });
    agendaPintura();
    acorda();
  }

  function rolaPara(i: number) {
    if (toque) return scrollTo({ top: i * altura, behavior: "smooth" });
    rola = { alvo: limita(0, i, ultima), y: scrollY, v: rola?.v ?? 0 };
    acorda();
  }

  let sentidoRolagem = 1;
  let ultimoY = 0;
  let encosto = 0;
  let dedo = false;
  function encosta() {
    clearTimeout(encosto);
    if (toque) return;
    encosto = window.setTimeout(() => {
      if (rola || viagem || dedo || espera !== null) return;
      const onde = scrollY / altura;
      const alvo = sentidoRolagem > 0 ? Math.ceil(onde - 0.03) : Math.floor(onde + 0.03);
      if (Math.abs(onde - alvo) > 0.002) rolaPara(alvo);
    }, 110);
  }

  ouve(window, "scroll", () => {
    if (scrollY !== ultimoY) sentidoRolagem = scrollY > ultimoY ? 1 : -1;
    ultimoY = scrollY;
    mexeu();
    if (!rola) encosta();
  });
  /** O gesto no touchpad: a cena de onde saiu, até onde levou a página e, depois de chegar à vizinha, com que força chegou e a menor desde então. */
  let dedos = { saida: 0, y: 0, sentido: 0, quando: -1e4, chegou: 0, forca: 0, piso: 0 };
  // um gesto, uma cena: por mais dentes que a roda gire de uma vez, e por mais inércia que o touchpad tenha
  ouve<WheelEvent>(
    window,
    "wheel",
    (e) => {
      const sentido = Math.sign(e.deltaY);
      const forca = Math.abs(e.deltaY);
      if (e.ctrlKey || !sentido || Math.abs(e.deltaX) > forca || "aberto" in indice.dataset) return;
      // a mensagem comprida do contato rola antes da página
      const campo = (e.target as Element).closest("textarea");
      if (campo && (sentido < 0 ? campo.scrollTop > 0 : campo.scrollTop + campo.clientHeight < campo.scrollHeight - 1)) return;
      e.preventDefault();
      if (viagem || espera !== null || trilha.length) return; // com o botão apertado, a cena fica debaixo da mão

      // a roda anda em saltos inteiros de 120; o touchpad, em passos pequenos e quebrados
      const salto = (e as unknown as { wheelDeltaY?: number }).wheelDeltaY ?? 0;
      if (e.deltaMode !== 0 || (salto && salto % 120 === 0 && forca >= 50)) {
        // os dentes que sobram esperam a cena quase chegar
        if (rola && (rola.alvo - rola.y / altura) * sentido > 0.1) return;
        rolaPara((rola ? rola.alvo : Math.round(scrollY / altura)) + sentido);
        return;
      }

      const agora = e.timeStamp;
      // gesto novo: depois de uma pausa, no outro sentido ou, já na cena vizinha, com força de novo (a inércia só perde força)
      const insiste = dedos.chegou > 0 && (forca > dedos.piso * 1.5 + 6 || (agora - dedos.chegou > 600 && forca > dedos.forca / 2));
      if (agora - dedos.quando > 160 || sentido !== dedos.sentido || insiste)
        dedos = { saida: cenaMaisPerto(), y: rola?.y ?? scrollY, sentido, quando: agora, chegou: 0, forca, piso: forca };
      dedos.quando = agora;
      dedos.y += e.deltaY;
      const vizinha = limita(0, dedos.saida + sentido, ultima) * altura;
      if ((dedos.y - vizinha) * sentido >= 0) {
        if (!dedos.chegou) Object.assign(dedos, { chegou: agora, forca, piso: forca });
        dedos.y = vizinha;
        dedos.piso = Math.min(dedos.piso, forca);
      }
      rola = null;
      scrollTo({ top: dedos.y, behavior: "instant" });
    },
    { passive: false },
  );
  ouve<KeyboardEvent>(
    window,
    "keydown",
    (e) => {
      const alvo = e.target as HTMLElement;
      if (e.altKey || e.ctrlKey || e.metaKey || "aberto" in indice.dataset || trilha.length || alvo.closest("textarea, input")) return;
      const passo: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1, Home: -99, End: 99 };
      let d = passo[e.key];
      if (e.key === " " && !alvo.closest("button, a")) d = e.shiftKey ? -1 : 1;
      if (!d) return;
      e.preventDefault();
      if (e.repeat && viagem) return; // tecla segurada também anda uma cena por vez
      const para = limita(0, (viagem?.depois ?? cenaMaisPerto()) + d, ultima);
      porTecla = para !== mostrada;
      vaiPara(para);
    },
    { passive: false },
  );
  ouve<MouseEvent>(
    document,
    "click",
    (e) => {
      const alvo = e.target as HTMLElement;
      const link = alvo.closest<HTMLAnchorElement>('a[href^="#"]');
      if (arrastou || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (link) {
        const i = cenas.findIndex((c) => `#${c.id}` === link.getAttribute("href"));
        if (i < 0) return;
        e.preventDefault();
        // a onda sai do próprio link, antes mesmo de a cena começar a andar
        const r = (link.querySelector(".palavra") ?? link).getBoundingClientRect();
        if (i !== cenaMaisPerto()) aneis.push({ x: r.x + r.width / 2, y: r.y + r.height / 2, raio: 0, alcance: Math.min(300, largura * 0.5), forca: 0.7 });
        // quem escolheu um destino pode desfazer com o botão Voltar; rolar só atualiza o endereço
        if (i !== (viagem?.depois ?? cenaMaisPerto())) history.pushState(null, "", `#${cenas[i].id}`);
        vaiPara(i);
        if (!e.detail) cenas[i].focus({ preventScroll: true });
        return;
      }
      if (alvo.closest("[data-virar]")) return vira(null);
      if (alvo.closest(".cena-projeto .foto")) return vira([{ x: e.clientX, y: e.clientY }]);
      if (toque && !alvo.closest("[data-calmo]")) aneis.push({ x: e.clientX, y: e.clientY, raio: 0, alcance: 320, forca: 0.8 });
      mexeu();
    },
    { passive: false },
  );
  ouve(window, "popstate", () => vaiPara(cenaDoEndereco()));
  // Tab leva o foco a uma cena que não está na tela: o palco vai até ela
  ouve<FocusEvent>(document, "focusin", (e) => {
    const i = cenas.findIndex((c) => c.contains(e.target as Node));
    // foco na própria cena é consequência de um clique ou de uma troca, não um pedido
    if (i < 0 || cenas[i] === e.target) return;
    porTecla = false;
    if (i !== (viagem?.depois ?? cenaMaisPerto())) vaiPara(i);
  });

  const formaDe = (i: number) => cenas[i].dataset.forma as Forma | undefined;
  /** Onde está a imagem do projeto. No Camarote, a luz do farol, que tem a lâmpada no meio. No SofáIPTV do celular, a televisão, que vem sozinha. */
  const areaDe = (i: number) => {
    const [tela, celular] = imagens(i, "frente");
    const onde = cenas[i].querySelector(".frente .feixe") ?? (celular && formaDe(i) === "tela" ? tela : cenas[i].querySelector(".frente .foto")!);
    return onde.getBoundingClientRect();
  };

  /** Quando a virada chega a cada nó da malha: do jeito do projeto ou, no clique e no arrasto, de onde a mão parou. */
  function ordemDe(cena: number, trilha: Ponto[] | null) {
    const quando = trilha ? aPartirDe(trilha, largura, altura) : ordem(formaDe(cena)!, areaDe(cena), largura, altura, fita.largura);
    return porNo((i) => quando(((i % fita.colunas) + 0.5) * fita.largura, Math.floor(i / fita.colunas) * PASSO));
  }
  const porNo = (valor: (i: number) => number) => new Float32Array(fita.colunas * fita.nos).map((_, i) => valor(i));

  /** Vira a cena. `trilha` é o clique na imagem ou o caminho do arrasto; sem ela, foi o botão. */
  let viraEspera = false;
  async function vira(trilha: Ponto[] | null) {
    const cena = cenaMaisPerto();
    // o segundo clique de um clique duplo não desfaz a virada que acabou de começar
    if (!formaDe(cena) || viraEspera || (giro?.cena === cena && giro.quanto < 0.5)) return;
    const aberta = giro?.cena === cena && !giro.desfaz;
    const lado: Lado = aberta ? "frente" : "verso";
    const abriu = abreImagens(cena, lado);
    if (falta(cena, lado)) {
      // quem clica assim que a página abre espera o desenho do outro lado, mas não muito
      viraEspera = true;
      await Promise.race([abriu.then(() => pintaFolha(cena, lado)), new Promise((r) => setTimeout(r, 400))]);
      viraEspera = false;
      if (fim.signal.aborted || cena !== cenaMaisPerto()) return;
    }
    const anterior = giro?.cena === cena ? giro : null;
    giro = { cena, tempo: 0, quanto: 0, desfaz: aberta, ordem: ordemDe(cena, trilha), de: porNo((i) => virada(anterior, i)) };
    fita.entrega(giro.ordem);
    mostrou = null;
    mexeu();
  }

  /** O movimento próprio de cada projeto passa uma vez, quando a cena chega. Depois disso, a imagem fica livre. */
  let mostrou: { onde: Gesto; quanto: number; dura: number } | null = null;
  function apresenta(agora: number) {
    if (giro?.cena === a) passeios = 1; // quem já virou a cena não precisa dele, e ele passaria por cima do verso
    const forma = formaDe(a);
    const parado = t === 0 && !viagem && !rola && !menu && !(giro && giro.quanto < 1);
    if (!forma || !parado || passeios || agora - chegou < 0.45) return;
    if (falta(a, "verso") || !imagens(a, "frente").every((f) => f.complete)) return;
    passeios++;
    mostrou = { onde: gesto(forma, areaDe(a), largura, fita.largura), quanto: 0, dura: DURA[forma] };
  }

  // ---------------------------------------------------------------- mouse, dedo e ondas
  const mouse = { x: 0, y: 0, antesX: 0, antesY: 0, raio: 0, veloz: 0, forca: 0, dentro: false, quando: -9, calmo: null as Element | null };
  /** O caminho do mouse (ou do dedo) desde que apertou. Arrastar dobra as lâminas com força e deixa o rastro aberto, até soltar. */
  let trilha: Ponto[] = [];
  let dobra = false;
  /** O último aperto virou um arrasto: o clique que vem no fim dele não vira a cena. */
  let arrastou = false;
  /** Quanto o arrasto já alcançou de lado: 1 é meia tela ou, com menos que isso à frente da mão, quase até a borda (nunca menos de 28% da tela). */
  const quantoPuxou = () => {
    const de = trilha[0]?.x ?? 0;
    const alcance = (anda: number, espaco: number) => anda / limita(largura * 0.28, espaco * 0.9, largura / 2);
    return Math.max(0, ...trilha.map(({ x }) => (x > de ? alcance(x - de, largura - de) : alcance(de - x, de))));
  };
  let aneis: Anel[] = [];
  let ultimoGesto = 0;
  let campoEmUso: Element | null = null;
  let escrita = 0;
  let pausa = 0;
  /** Há quantos segundos veio cada tecla: cada uma corre pela costura do contato. */
  let teclas: number[] = [];
  let fecho = 0;

  function mexeu() {
    ultimoGesto = performance.now() / 1000;
    acorda();
  }
  function move(x: number, y: number, alvo: Element | null) {
    if (!mouse.dentro) {
      mouse.antesX = x;
      mouse.antesY = y;
    }
    mouse.x = x;
    mouse.y = y;
    mouse.dentro = true;
    mouse.quando = performance.now() / 1000;
    if (!varrendo()) raiz.removeAttribute("data-solto");
    mouse.calmo = dobra ? null : (alvo?.closest("[data-calmo]") ?? null);
    puxaAlvo = mouse.calmo && mouse.calmo === cantos[mostrada] ? 1 : 0;
    fantasma = null;
    jaMexeu = true;
    const ultimo = trilha[trilha.length - 1];
    if (dobra && Math.hypot(x - ultimo.x, y - ultimo.y) > 24) trilha.push({ x, y });
    mexeu();
  }
  function comecaDobra() {
    dobra = arrastou = true;
    raiz.dataset.dobra = "";
  }
  /** Soltou: se o arrasto passou de meia tela, a cena vira a partir dali; se não, as lâminas voltam. */
  function solta(vale: boolean) {
    if (dobra) trilha.push({ x: mouse.x, y: mouse.y });
    if (vale && dobra && !menu && quantoPuxou() > 1) vira(trilha);
    trilha = [];
    dobra = false;
    raiz.removeAttribute("data-dobra");
    mexeu();
  }
  ouve<PointerEvent>(window, "pointermove", (e) => {
    if (e.pointerType === "touch") return;
    // com o botão direito também apertado, é aqui que se sabe que o esquerdo soltou
    if (trilha.length && !(e.buttons & 1)) solta(e.button === 0);
    else if (trilha.length && !dobra && Math.hypot(e.clientX - trilha[0].x, e.clientY - trilha[0].y) > 6) comecaDobra();
    move(e.clientX, e.clientY, e.target as Element);
  });
  ouve<PointerEvent>(window, "pointerup", (e) => {
    if (e.pointerType === "touch") return;
    solta(true);
    setTimeout(() => (arrastou = false)); // o clique vem logo depois deste evento
  });
  // sem isto, arrastar a partir de um link leva o endereço dele junto com o mouse
  ouve(raiz, "dragstart", (e) => e.preventDefault(), { passive: false });
  ouve(raiz, "contextmenu", (e) => dobra && e.preventDefault(), { passive: false });
  ouve(document.documentElement, "pointerleave", () => {
    mouse.dentro = false;
    puxaAlvo = 0;
    mexeu();
  });
  ouve<PointerEvent>(window, "pointerdown", (e) => {
    arrastou = false;
    if (e.pointerType === "touch" || e.button || (e.target as Element).closest("[data-calmo]")) return;
    trilha = [{ x: e.clientX, y: e.clientY }];
    if ((e.target as Element).closest(".cena-projeto .foto")) return; // a cena inteira vai virar
    aneis.push({ x: e.clientX, y: e.clientY, raio: 0, alcance: 360, forca: 0.8 });
    mexeu();
  });
  ouve<PointerEvent>(raiz, "pointerover", (e) => {
    // a cena do link já começa a ser desenhada, para partir na hora do clique
    const vai = cenas.findIndex((c) => `#${c.id}` === (e.target as Element).closest("a")?.getAttribute("href"));
    if (vai >= 0 && falta(vai, "frente")) {
      traz(vai, "frente");
      pintaFolha(vai, "frente");
    }
    const link = (e.target as Element).closest(".botao-cheio");
    // só quando o mouse chega ao botão, não quando a cena troca debaixo dele
    if (!link || e.pointerType === "touch" || link.contains(e.relatedTarget as Node | null) || performance.now() / 1000 - mouse.quando > 0.12) return;
    const r = link.getBoundingClientRect();
    aneis.push({ x: r.x + r.width / 2, y: r.y + r.height / 2, raio: r.width / 2, alcance: r.width / 2 + 220, forca: 0.6 });
    mexeu();
  });
  /** Com a página ampliada pelos dedos, arrastar é andar por ela. */
  const ampliada = () => (visualViewport?.scale ?? 1) > 1.05;
  if (visualViewport) ouve(visualViewport, "resize", () => raiz.toggleAttribute("data-ampliada", ampliada()));
  for (const tipo of ["touchstart", "touchmove"])
    ouve<TouchEvent>(window, tipo, (e) => {
      const d = e.touches[0];
      dedo = true;
      if (e.touches.length > 1 || ampliada()) return solta(false); // pinça é zoom
      if (tipo === "touchstart") {
        mouse.dentro = false;
        trilha = [{ x: d.clientX, y: d.clientY }];
      } else {
        // para cima e para baixo é rolagem; de lado, o dedo dobra as lâminas
        if (!dobra && trilha.length && Math.abs(d.clientX - trilha[0].x) > Math.abs(d.clientY - trilha[0].y) + 10) comecaDobra();
        move(d.clientX, d.clientY, null);
      }
    });
  for (const tipo of ["touchend", "touchcancel"])
    ouve(window, tipo, () => {
      dedo = false;
      mouse.dentro = false;
      solta(tipo === "touchend");
      arrastou = false;
      encosta();
    });
  ouve<InputEvent>(raiz, "input", (e) => {
    // cada tecla balança algumas lâminas do título, que andam junto com a frase
    const r = cenas[ultima].querySelector(".frente .lema")!.getBoundingClientRect();
    const campo = e.target as HTMLTextAreaElement | HTMLInputElement;
    const letras = campo.value.length;
    aneis.push({ x: r.x + (r.width * (letras % 40)) / 40, y: r.y + r.height / 2, raio: 0, alcance: limita(70, largura * 0.1, 150), forca: 0.3 });
    teclas = [...teclas.slice(-7), 0];
    // o código do verso acompanha a digitação, no ritmo que o aparelho aguenta; o campo está na tela em HTML e pode esperar
    if (!escrita) {
      escrita = window.setTimeout(() => {
        escrita = 0;
        envelhece(ultima, "verso");
      }, Math.max(160, custo * 9));
    }
    redesenhaContato(500);
    mexeu();
  });
  function redesenhaContato(ms: number) {
    clearTimeout(pausa);
    pausa = window.setTimeout(() => envelhece(ultima), ms);
  }
  // a mensagem comprida rolada até o fim sai nas lâminas do jeito que está
  ouve(raiz, "scroll", (e) => (e.target as Element).matches("textarea") && redesenhaContato(150), { capture: true });
  /** O que muda em volta do botão entra no desenho das lâminas, e o recado que chegou atravessa a costura para o verso. */
  const observaEnvio = new MutationObserver((mudou) => {
    medeCosturas(); // o aviso pode ocupar mais espaço que o endereço
    envelhece(ultima);
    const form = cenas[ultima].querySelector("form")!;
    if (mostrada === ultima && mudou.some((m) => m.target === form) && form.dataset.situacao === "enviada") {
      const r = form.querySelector(".botao-cheio")!.getBoundingClientRect();
      aneis.push({ x: r.x + r.width / 2, y: r.y, raio: 0, alcance: Math.max(largura, altura) * 0.9, forca: 0.7 });
      teclas = [0, -0.14, -0.28];
    }
    mexeu();
  });
  const usaCampo = (campo: Element | null) => {
    if (campo === campoEmUso) return;
    campoEmUso = campo;
    envelhece(ultima); // a borda do campo muda com o foco
    mexeu();
  };
  ouve<FocusEvent>(raiz, "focusin", (e) => usaCampo((e.target as Element).closest("textarea, input")));
  ouve(raiz, "focusout", () => usaCampo(null));

  /** Enquanto ninguém mexe na capa, um passeio de demonstração mostra que as lâminas viram. */
  let fantasma: { quando: number } | null = null;
  let jaMexeu = false;
  let chegou = 0;
  let passeios = 0;
  function passeia(agora: number): Ponteiro | null {
    if (!fantasma) {
      const parado = a === 0 && t === 0 && !viagem && !menu && abertura > 0.98;
      if (!parado || (jaMexeu && !toque) || agora - chegou < (passeios ? 7 : 1.7) || passeios > 2) return null;
      fantasma = { quando: agora };
      chegou = agora;
      passeios++;
    }
    const k = (agora - fantasma.quando) / 1.5;
    if (k > 1) {
      fantasma = null;
      chegou = agora;
      return null;
    }
    // corre pela costura, onde não há letra
    const em = (k: number) => {
      const u = 0.04 + 0.92 * k * k * (3 - 2 * k);
      return [u * largura, naCapa(u, capaOnde, capaAbre, largura, altura) * altura + 24 + Math.sin(u * 9) * 12];
    };
    const [x, y] = em(k);
    const [antesX, antesY] = em(Math.max(0, k - 0.012));
    return { x, y, antesX, antesY, raio: Math.min(46, largura * 0.12, altura * 0.1) * Math.sin(Math.PI * k) ** 0.5, forca: 0.34 };
  }

  // ---------------------------------------------------------------- cabeçalho e índice por cima das lâminas
  /** `laminas` são o começo de cada lâmina que passa embaixo da palavra, contado do começo dela. */
  let boias: { el: HTMLElement; palavra: HTMLElement; x: number; y: number; laminas: number[]; cor: string }[] = [];
  let aba = { x: 0, y: 0 };
  function medeBoias() {
    const canto = cantos[mostrada]?.getBoundingClientRect();
    if (canto) aba = { x: canto.x, y: canto.y };
    boias = todos("[data-boia]")
      .filter((el) => !cantos.includes(el) || el === cantos[mostrada])
      .map((el) => {
        const palavra = el.querySelector<HTMLElement>(".palavra, [data-canto-nome]") ?? el;
        const r = palavra.getBoundingClientRect();
        const L = fita.largura;
        const primeira = Math.floor(r.x / L);
        const laminas = Array.from({ length: Math.max(1, Math.ceil(r.right / L) - primeira) }, (_, n) => (primeira + n) * L - r.x);
        return { el, palavra, x: r.x, y: r.y + r.height / 2, laminas, cor: "" };
      });
  }
  const tintas = cenas.map((_, i) => LADOS.map((l) => ({ tinta: corDe(i, l, "tinta"), fundo: corDe(i, l, "fundo") })));
  function coresEm(x: number, y: number) {
    const andar = fita.andarEm(x, y) - (menu ? 2 : 0);
    const lado = limita(0, Math.abs(andar), 4);
    const cena = [a, a, b, b, Math.min(b + 1, ultima)][lado];
    return menu && andar < 0 ? { tinta: CAPA.verso.tinta, fundo: BREU } : tintas[cena][lado % 2];
  }
  function pintaBoias(ensaio = false) {
    for (const o of boias) {
      const cores = o.laminas.map((x) => coresEm(o.x + x + fita.largura / 2, o.y));
      const cor = cores.map((c) => c.tinta + c.fundo).join();
      if (cor === o.cor) continue;
      o.cor = cor;
      const { tinta, fundo } = cores[cores.length >> 1];
      o.el.style.setProperty("--tinta", tinta);
      o.el.style.setProperty("--fundo", fundo);
      // com um lado embaixo de cada pedaço da palavra, cada letra fica com a cor da lâmina dela
      const misturada = ensaio || cores.some((c) => c.tinta !== tinta);
      o.palavra.toggleAttribute("data-faixas", misturada);
      if (misturada) o.palavra.style.setProperty("--faixas", `linear-gradient(90deg, ${cores.map((c, n) => `${c.tinta} ${o.laminas[n]}px ${o.laminas[n] + fita.largura}px`).join()})`);
    }
  }

  // ---------------------------------------------------------------- quadro a quadro
  let pedido = 0;
  let antes = 0;
  /** A última chamada do navegador, mesmo sem desenho: é ela que mede o ritmo do aparelho. */
  let visto = 0;
  let tempo = 0;
  let animo = 1;
  /** Só a onda lenta da costura se move: 30 quadros por segundo bastam, e a bateria dura mais. */
  let manso = false;
  let pronto = false;

  // placa de vídeo fraca: baixa a resolução das lâminas em movimento
  let intervalo = 8;
  let lentos = 0;
  let tentativa: { escala: number; intervalo: number } | null = null;
  let adapta = true;
  function alivia(ms: number) {
    intervalo += (ms - intervalo) * 0.05;
    lentos = ms > 25 ? lentos + 1 : Math.max(0, lentos - 0.5);
    if (!adapta || lentos < 40) return;
    lentos = 0;
    if (tentativa && intervalo > tentativa.intervalo * 0.85) {
      // não adiantou: quem limita é o aparelho (pouca bateria, por exemplo), então volta a nitidez
      escalaTeto = tentativa.escala;
      adapta = false;
    } else if (tela.escala > 0.8) {
      tentativa = { escala: tela.escala, intervalo };
      escalaTeto = Math.max(0.75, tela.escala * 0.75);
    } else adapta = false;
    tela.mede(largura, altura, escalaCerta());
    manso = false; // a tela foi refeita e precisa ser desenhada já
  }

  function acorda() {
    if (!pedido && pronto && !document.hidden) pedido = requestAnimationFrame(quadro);
  }

  function monta(dt: number, noDom: number, ponteiro: Ponteiro | null): Quadro {
    const calmas = menu || dobra ? [] : [...botoes];
    if (campoEmUso) calmas.push(campoEmUso.closest("form")!.getBoundingClientRect());
    if (mouse.dentro && mouse.calmo) calmas.push(mouse.calmo.getBoundingClientRect());
    return {
      dt,
      tempo,
      t,
      abertura: abertura * (2 - abertura),
      capa: a === 0 ? Math.max(1e-6, 1 - t) : 0,
      aba,
      puxa,
      capaOnde,
      capaAbre,
      capaCabe,
      fim: { emA: a === ultima, emB: b === ultima, quanto: fecho * (2 - fecho), onde: fimOnde, teclas, vao: fimVao },
      giroA: giro?.cena === a ? giro : null,
      giroB: giro?.cena === b && b !== a ? giro : null,
      menu: menu && { quanto: menu.quanto * (2 - menu.quanto), onde: menuOnde },
      gesto: mostrou,
      ponteiro,
      dobra,
      aneis,
      calmas,
      firmes: menu ? [] : textos,
      noDom,
    };
  }

  function quadro(ms: number) {
    pedido = 0;
    // girar o celular muda a rolagem antes de o observador avisar: contada com a altura velha, ela apontaria para outra cena
    if (mudouDeTamanho()) remede();
    if (ms - visto < 100) alivia(ms - visto);
    visto = ms;
    if (manso && ms - antes < 30 && ms / 1000 - ultimoGesto > 1.5) return acorda();
    const seguido = ms - antes < 100;
    const dt = seguido ? limita(0.001, (ms - antes) / 1000, 0.034) : 0.016;
    antes = ms;
    const agora = ms / 1000;

    const saida = { cena: a, andava: t > 0 };
    if (rola) {
      const alvo = rola.alvo * altura;
      rola.v += (49 * (alvo - rola.y) - 14 * rola.v) * dt;
      rola.y += rola.v * dt;
      if (Math.abs(alvo - rola.y) < 0.6 && Math.abs(rola.v) < 12) rola.y = alvo;
      scrollTo({ top: rola.y, behavior: "instant" });
      if (rola.y === alvo) rola = null;
    }
    if (viagem) {
      viagem.quanto = Math.min(1, viagem.quanto + dt / (viagem.depois === null ? 1.15 : 0.6));
      if (viagem.quanto === 1) {
        const { para, depois } = viagem;
        viagem = null;
        p = para;
        acertaPar(); // a onda acabou: o pedido que esperava por ela parte da cena parada
        if (depois !== null && depois !== para) vaiPara(depois);
        else encosta(); // a rolagem pode ter andado durante a viagem
      }
    } else {
      const alvo = rola ? rola.y / altura : scrollY / altura;
      p = limita(0, p + limita(-5 * dt, alvo - p, 5 * dt), ultima);
    }
    acertaPar();
    if (t === 0 && (saida.andava || saida.cena !== a)) {
      chegou = agora;
      passeios = 0;
      fantasma = null;
    }
    if (t > 0) mostrou = null;

    if (menu) {
      const aberto = "aberto" in indice.dataset || espera !== null;
      menu.quanto = limita(0, menu.quanto + ((aberto ? 1 : -1) * dt) / 0.55, 1);
      if (!menu.quanto && !aberto && fita.semMenu()) {
        menu = null;
        raiz.removeAttribute("data-menu");
        fita.desloca(-1);
        chegou = agora;
      }
    }
    if (abertura < 1) {
      abertura = Math.min(1, abertura + dt / 1.5);
      if (abertura === 1) chegou = agora;
    }
    fecho = limita(0, fecho + ((b === ultima && a + t > ultima - 0.45 ? 1 : -1) * dt) / 1.4, 1);
    teclas = teclas.map((idade) => idade + dt).filter((idade) => idade < 1);
    apresenta(agora);
    if (mostrou && (mostrou.quanto += dt / mostrou.dura) >= 1) {
      mostrou = null;
      chegou = agora;
    }
    puxa = Math.abs(puxaAlvo - puxa) < 0.002 ? puxaAlvo : chega(puxa, puxaAlvo, Math.min(1, dt * 8));
    if (giro) {
      // a onda sai rápido do dedo e perde força até a borda
      giro.tempo = Math.min(1, giro.tempo + dt / 1.35);
      giro.quanto = 1 - (1 - giro.tempo) ** 1.6;
      if ((giro.quanto === 1 && giro.desfaz) || (t === 0 && a !== giro.cena)) giro = null;
    }
    const varre = varrendo();
    if (varre) raiz.toggleAttribute("data-solto", true);
    else if (varria) {
      agendaPintura();
      anuncia();
    }
    varria = varre;
    for (const o of aneis) o.raio += dt * 1050;
    aneis = aneis.filter((o) => o.raio < o.alcance);

    // devagar, como quem lê, o mouse quase não mexe nas lâminas; depressa, elas balançam
    const veloz = (mouse.veloz = chega(mouse.veloz, Math.hypot(mouse.x - mouse.antesX, mouse.y - mouse.antesY) / dt, Math.min(1, dt * 10)));
    const descansou = agora - mouse.quando > 1.1 && !dobra;
    const maior = dobra ? Math.min(90 + veloz * 0.03, largura * 0.2, 150) : Math.min(toque ? 52 : 40 + veloz * 0.025, largura * 0.13, 76);
    const raio = !mouse.dentro || mouse.calmo || descansou ? 0 : maior;
    mouse.raio = chega(mouse.raio, raio, Math.min(1, dt * (raio > mouse.raio ? 14 : 7)));
    mouse.forca = dobra ? 1.3 : 0.2 + 0.2 * suave(80, 1300, veloz);
    const ponteiro: Ponteiro | null = mouse.raio > 8 ? { ...mouse } : passeia(agora);

    const aindaMostra = a ? !passeios && !!formaDe(a) : passeios < 3 && (!jaMexeu || toque);
    // a capa, o contato e o menu têm uma costura que respira; num projeto, as lâminas voltam e não sobra nada para mover
    const respira = !a || a === ultima || !!menu;
    const quieto = agora - ultimoGesto > (respira ? 14 : 1.5) && !fantasma && !mostrou && !aindaMostra;
    animo = quieto ? Math.max(0, animo - dt * 0.6) : Math.min(1, animo + dt * 1.5);
    tempo += dt * animo;

    const noDom = mostra();
    const movimento = fita.anda(monta(dt, noDom, ponteiro));
    mouse.antesX = mouse.x;
    mouse.antesY = mouse.y;
    tela.desenha(fita, lados());
    pintaBoias();
    manso = t === 0 && abertura === 1 && fecho % 1 === 0 && !(rola || viagem || menu || mostrou || ponteiro || aneis.length || teclas.length || (giro && giro.quanto < 1));
    if (movimento || animo > 0 || rola || viagem || (giro && giro.quanto < 1) || mostrou || aneis.length || ponteiro) acorda();
  }

  const lados = (): Lados =>
    menu
      ? [lisa(menu.chao), lisa(BREU), folha(a, "frente"), folha(a, "verso"), folha(b, "frente")]
      : [folha(a, "frente"), folha(a, "verso"), folha(b, "frente"), folha(b, "verso"), folha(Math.min(b + 1, ultima), "frente")];

  // ---------------------------------------------------------------- medidas
  let capaOnde = 0;
  let capaAbre = 0;
  let capaCabe = 1;
  let fimOnde = 0;
  let fimVao: Quadro["fim"]["vao"] = null;
  /** Acha onde a costura descansa na capa e no contato sem encostar nos textos. */
  function medeCosturas() {
    const deitada = ehDeitada(largura, altura);
    const { queda, torce, abre, fim, folga: folgaFim } = costura(largura, altura);
    /** A cena vizinha espera fora da tela, à direita (`data-vizinha`): aqui, ela conta como se estivesse no lugar. */
    const noLugar = (el: Element, r: DOMRect) => (el.closest("[data-vizinha]") ? new DOMRect(r.x - largura, r.y, r.width, r.height) : r);
    const caixas = (s: string) => todos(s).map((el) => noLugar(el, el.getBoundingClientRect())).filter((r) => r.width);
    /** As linhas do texto; a caixa do parágrafo iria até a margem. */
    const linhas = (s: string) =>
      todos(s).flatMap((el) => {
        const texto = document.createRange();
        texto.selectNodeContents(el);
        return [...texto.getClientRects()].map((r) => noLugar(el, r));
      });
    const depoisDe = (caixas: DOMRect[], inclina: number) => Math.max(...caixas.map((r) => r.bottom / altura + (r.right / largura) * inclina));
    const daFrente = depoisDe(linhas(".cena-capa :is(h1, .papel)"), queda);
    menuOnde = depoisDe(caixas(".topo .palavra"), queda) + torce + 0.06;
    const doVerso = Math.min(...linhas(".cena-capa .verso .lema").map((r) => r.top / altura + (r.left / largura) * queda));
    // em pé, a frase miúda fica logo acima da costura e precisa de um pouco mais de espaço
    const folga = Math.max(0, doVerso - daFrente);
    capaOnde = daFrente + folga * (deitada ? 0.5 : 0.56);
    capaCabe = Math.min(1, Math.max(0.2, (folga * altura) / 180));
    // à direita ela desce até passar por baixo do cabeçalho, sem chegar à frase do verso
    const alcance = (torce + ONDULA) * capaCabe;
    capaAbre = abre;
    if (abre) {
      for (const r of caixas(".topo [data-boia]"))
        for (const u of [r.left / largura, r.right / largura]) if (desviaDoTopo(u) > 0.2) capaAbre = Math.max(capaAbre, ((r.bottom + 8) / altura + u * queda + alcance - capaOnde) / desviaDoTopo(u));
      capaAbre = Math.max(abre, Math.min(capaAbre, ...linhas(".cena-capa .verso .lema").map((r) => r.top / altura + (r.right / largura) * queda - alcance - capaOnde)));
    }
    fimOnde = depoisDe(caixas(".cena-contato :is(.frente .lema span, .campo, .envio > *)"), fim) + folgaFim;
    if (deitada) {
      const codigo = cenas[ultima].querySelector<HTMLElement>(".recado")!;
      codigo.style.removeProperty("--costura"); // a letra dele encolhe com ela: a medida parte sempre da maior
      const livre = (fimOnde + torce + BALANCO - codigo.getBoundingClientRect().top / altura) / fim;
      codigo.style.setProperty("--costura", `${Math.ceil(livre * largura + fita.largura)}px`);
    }
    // no contato ela sai da tela por um espaço entre as palavras do cabeçalho, o mais à direita em que couber
    const palavras = todos(".topo [data-boia]").filter((el) => el.checkVisibility({ visibilityProperty: true })).map((el) => el.getBoundingClientRect());
    const vaos = palavras.map((r) => ({ de: Math.max(0, ...palavras.map((o) => o.right).filter((x) => x < r.left)), ate: r.left })).filter((v) => v.ate - v.de > 70);
    const vao = vaos.sort((v, w) => w.ate - v.ate)[0];
    const meio = vao ? Math.min(127, largura * 0.088, (vao.ate - vao.de) / 2) / largura : 0;
    fimVao = deitada && vao ? { x: vao.ate / largura - meio, y: (palavras[0].top + palavras[0].height / 2) / altura, meio } : null;
  }

  /** Um ponto por ponto da tela, até o tamanho de uma 4K. */
  const escalaCerta = () => Math.min(devicePixelRatio || 1, escalaTeto, Math.sqrt((modesto ? 3.2e6 : 8.3e6) / (largura * altura)));

  function mede() {
    // no toque quem rola é o navegador: no meio do caminho, vale a cena para onde ele ia
    const cena = toque && t > 0 && !viagem ? (sentidoRolagem > 0 ? b : a) : cenaMaisPerto();
    const mudouAltura = raiz.clientHeight !== altura;
    largura = raiz.clientWidth;
    altura = raiz.clientHeight;
    const escala = escalaCerta();
    tela.mede(largura, altura, escala);
    const lamina = Math.round(limita(18, largura / 55, 30) * escala) / escala;
    raiz.style.setProperty("--lamina", `${lamina}px`);
    fita.mede(largura, altura, lamina);
    // a malha mudou de tamanho
    if (giro) Object.assign(giro, { ordem: ordemDe(giro.cena, null), de: porNo(() => (giro!.desfaz ? 1 : 0)) });
    mostrou = null;
    if (mudouAltura && pronto) {
      p = cena;
      rola = null;
      scrollTo({ top: cena * altura, behavior: "instant" });
    }
    acertaPar();
    const noDom = mostra();
    medeBotoes();
    medeCosturas();
    fecho = cena === ultima ? 1 : 0;
    fita.assenta(monta(0, noDom, null));
    medeBoias();
  }
  /**
   * Traz aos poucos as imagens de todas as cenas, da mais perto para a mais longe: primeiro as da frente, depois as do verso.
   * No celular, só quando a pessoa troca de cena ou abre o menu: quem apenas abre o site baixa as duas seguintes, que
   * `agendaPintura` já pede.
   */
  let trouxe = false;
  function trazResto() {
    if (trouxe) return;
    trouxe = true;
    const fila = cenas.map((_, i) => i).sort((x, y) => Math.abs(x - mostrada) - Math.abs(y - mostrada));
    LADOS.forEach((lado, k) => fila.forEach((i, n) => setTimeout(() => traz(i, lado), k * fila.length * 120 + n * (k ? 350 : 120))));
  }
  const observaMenu = new MutationObserver(() => {
    const aberto = "aberto" in indice.dataset;
    if (aberto) trazResto();
    if (aberto && !menu) {
      menu = { quanto: 0, chao: corDe(mostrada, "frente", "fundo") };
      raiz.dataset.menu = "";
      mostrou = fantasma = null;
      fita.desloca(1);
    }
    pintaBarra(aberto ? BREU : corDe(mostrada, ladoMostrado, "fundo"));
    mexeu();
  });
  let medida = 0;
  /** Na impressão a página vira lista por um instante, e o tamanho dela não é o do palco. */
  const mudouDeTamanho = () => document.documentElement.dataset.modo === "palco" && (raiz.clientWidth !== largura || raiz.clientHeight !== altura);
  function remede() {
    mede();
    acorda();
    clearTimeout(medida);
    medida = window.setTimeout(() => envelhece(), 140);
  }
  const observa = new ResizeObserver(() => pronto && mudouDeTamanho() && remede());
  /** Levar a janela para um monitor mais denso não muda o tamanho dela. */
  function ouveDensidade() {
    const troca = () => {
      ouveDensidade();
      if (pronto) remede();
    };
    ouve(matchMedia(`(resolution: ${devicePixelRatio}dppx)`), "change", troca, { once: true });
  }

  // ---------------------------------------------------------------- partida
  ouve(raiz, "load", (e) => {
    const foto = e.target as HTMLElement;
    const i = cenas.findIndex((c) => c.contains(foto));
    if (i >= 0) envelhece(i, foto.closest(".verso") ? "verso" : "frente");
  }, { capture: true });
  // letra que chega depois da partida muda o desenho de tudo
  ouve(document.fonts, "loadingdone", () => {
    if (!pronto) return;
    medeBoias();
    medeBotoes();
    medeCosturas();
    envelhece();
  });
  ouve(document, "visibilitychange", () => acorda());
  const cai = () => {
    if (!fim.signal.aborted) aoCair();
  };
  ouve(canvas, "webglcontextlost", cai);

  /** Desliga tudo sem deixar restos na página e diz em que cena a pessoa estava. */
  function desliga() {
    const onde = cenas[cenaMaisPerto()];
    fim.abort();
    fotos.fecha();
    for (const { t } of folhas.values()) tela.solta(t);
    for (const t of lisas.values()) tela.solta(t);
    observa.disconnect();
    observaMenu.disconnect();
    observaEnvio.disconnect();
    cancelAnimationFrame(pedido);
    clearTimeout(encosto);
    clearTimeout(escrita);
    clearTimeout(pausa);
    clearTimeout(medida);
    for (const el of todos("[data-boia], [data-boia] *")) {
      for (const cor of ["--tinta", "--fundo", "--faixas"]) el.style.removeProperty(cor);
      el.removeAttribute("data-faixas");
    }
    for (const estado of ["ligado", "pronto", "solto", "dobra", "menu", "ampliada"]) delete raiz.dataset[estado];
    for (const c of cenas) for (const estado of ["ativa", "vizinha"]) delete c.dataset[estado];
    return onde;
  }

  async function liga() {
    const demora = new Promise((r) => setTimeout(r, 2500));
    await Promise.all([Promise.race([document.fonts.ready, demora]), tela.compila()]);
    if (fim.signal.aborted) return;
    const inicial = cenaDoEndereco();
    p = inicial;
    abertura = inicial ? 1 : 0;
    mede();
    scrollTo({ top: inicial * altura, behavior: "instant" }); // também na capa: quem vem da lista pode estar no meio dela
    acertaPar();
    fita.assenta(monta(0, mostra(), null));
    pintaBoias(true); // a placa de vídeo leva uns 90 ms no primeiro texto em duas cores: passa aqui, com tudo parado
    for (const lado of LADOS) {
      await new Promise((r) => setTimeout(r)); // devolve a vez à página entre um desenho e outro
      if (fim.signal.aborted) return;
      await pintaFolha(inicial, lado);
    }
    if (fim.signal.aborted) return;
    medeBoias(); // o próximo quadro desfaz o ensaio
    pronto = true;
    chegou = ultimoGesto = performance.now() / 1000;
    observa.observe(raiz);
    ouveDensidade();
    observaMenu.observe(indice, { attributeFilter: ["data-aberto"] });
    const envio = cenas[ultima].querySelector(".envio")!;
    observaEnvio.observe(envio, { childList: true, characterData: true, subtree: true });
    observaEnvio.observe(envio.closest("form")!, { attributeFilter: ["data-situacao"] });
    raiz.dataset.pronto = "";
    acorda();
    agendaPintura();
    if (!toque) setTimeout(trazResto, 1200);
  }
  raiz.dataset.ligado = "";
  for (const c of cenas) mostraLado(c, "frente");
  liga().catch(cai);

  return desliga;
}
