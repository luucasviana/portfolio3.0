"use client";

import { useEffect } from "react";
import { TITULO_BUSCA } from "@/lib/site";
import { PERFIL } from "./conteudo";
import { montaPalco } from "./motor/palco";
import { mostraLado } from "./motor/pintor";

declare global {
  interface Window {
    /** Definida no `<head>` (ver `layout.tsx`): se este aparelho, agora, pode mostrar as lâminas. */
    cabePalco?: () => boolean;
  }
}

/** Sem lâminas, a página é uma lista comum: o botão vira o projeto, e o cabeçalho acompanha a rolagem na cor da cena que está embaixo dele. */
function montaLista(raiz: HTMLElement) {
  const fim = new AbortController();
  const cenas = [...raiz.querySelectorAll<HTMLElement>("[data-cena]")];
  const topo = raiz.querySelector<HTMLElement>(".topo")!;
  const anuncio = raiz.querySelector("[data-anuncio]")!;
  let atual = cenas[0];
  let pedido = 0;
  for (const c of cenas) mostraLado(c, "frente");

  function acompanha() {
    pedido = 0;
    const meio = topo.offsetHeight / 2;
    atual = cenas.find((c) => c.getBoundingClientRect().bottom > meio) ?? cenas[cenas.length - 1];
    const cores = getComputedStyle(atual);
    for (const cor of ["--tinta", "--fundo"]) topo.style.setProperty(cor, cores.getPropertyValue(cor));
    for (const l of topo.querySelectorAll(".indice a, .fale")) {
      if (l.getAttribute("href") === `#${atual.id}`) l.setAttribute("aria-current", "true");
      else l.removeAttribute("aria-current");
    }
    document.title = atual === cenas[0] ? TITULO_BUSCA : `${atual.getAttribute("aria-label")} | ${PERFIL.nome}`;
  }
  const agenda = () => (pedido ||= requestAnimationFrame(acompanha));
  addEventListener("scroll", agenda, { passive: true, signal: fim.signal });
  addEventListener("resize", agenda, { signal: fim.signal });
  document.addEventListener(
    "click",
    (e) => {
      const cena = (e.target as Element).closest("[data-virar], .cena-projeto .foto")?.closest<HTMLElement>("[data-cena]");
      if (!cena) return;
      const lado = cena.dataset.lado === "verso" ? "frente" : "verso";
      mostraLado(cena, lado);
      anuncio.textContent = cena.getAttribute("aria-label") + (lado === "verso" ? ", verso" : "");
      acompanha();
    },
    { signal: fim.signal },
  );
  acompanha();
  return () => {
    fim.abort();
    cancelAnimationFrame(pedido);
    for (const cor of ["--tinta", "--fundo"]) topo.style.removeProperty(cor);
    return atual;
  };
}

/** Marca as imagens que já chegaram inteiras e, no projeto em que alguma não veio, dá lugar à descrição. */
function acompanhaImagens(raiz: HTMLElement, signal: AbortSignal) {
  const confere = (img: HTMLImageElement) => {
    if (!img.currentSrc || !img.complete) return;
    if (img.naturalWidth) img.dataset.veio = "";
    const foto = img.closest(".foto")!;
    foto.toggleAttribute("data-falhou", [...foto.querySelectorAll("img")].some((i) => i.currentSrc && i.complete && !i.naturalWidth));
  };
  raiz.querySelectorAll("img").forEach(confere);
  for (const tipo of ["load", "error"]) raiz.addEventListener(tipo, (e) => e.target instanceof HTMLImageElement && confere(e.target), { capture: true, signal });
}

/** Escolhe entre o palco e a lista depois da primeira pintura, e troca de um para o outro se a tela, a preferência de movimento ou a placa de vídeo mudarem. */
export function Palco() {
  useEffect(() => {
    const html = document.documentElement;
    const raiz = document.querySelector<HTMLElement>("[data-palco-raiz]")!;
    const cabe = () => window.cabePalco?.() ?? false;
    const fim = new AbortController();
    acompanhaImagens(raiz, fim.signal);
    // já é lista num aparelho que podia ter o palco: o código demorou demais, e trocar agora seria um susto
    let desistiu = html.dataset.modo !== "palco" && cabe();
    let modo = "";
    let desliga: () => HTMLElement | null = () => null;

    function escolhe() {
      const quer = !desistiu && cabe() ? "palco" : "lista";
      if (quer === modo) return;
      const cena = desliga();
      modo = html.dataset.modo = quer;
      raiz.querySelector<HTMLElement>('[data-abre-indice][aria-expanded="true"]')?.click();
      if (quer === "lista") {
        desliga = montaLista(raiz);
        cena?.scrollIntoView({ behavior: "instant" });
        return;
      }
      if (cena) history.replaceState(null, "", cena.dataset.forma || cena.id === "contato" ? `#${cena.id}` : location.pathname);
      try {
        desliga = montaPalco(raiz, cai);
      } catch {
        cai();
      }
    }
    function cai() {
      desistiu = true;
      escolhe();
    }
    escolhe();

    const ouve = (alvo: EventTarget, tipo: string, faz: () => void) => alvo.addEventListener(tipo, faz, { signal: fim.signal });
    ouve(matchMedia("(prefers-reduced-motion: reduce)"), "change", escolhe);
    let espera = 0;
    // o teclado do celular também encolhe a janela, e ninguém quer ver a página trocar enquanto escreve
    const confere = (demora: number) => () => {
      clearTimeout(espera);
      espera = window.setTimeout(() => document.activeElement?.matches("input, textarea") || escolhe(), demora);
    };
    ouve(window, "resize", confere(250));
    ouve(raiz, "focusout", confere(800)); // dá tempo de o teclado se recolher
    // no papel vai a lista: o palco é uma tela só e sairia a mesma cena em todas as folhas
    let onde = 0;
    ouve(window, "beforeprint", () => {
      onde = scrollY;
      html.dataset.modo = "lista";
    });
    ouve(window, "afterprint", () => {
      html.dataset.modo = modo;
      scrollTo({ top: onde, behavior: "instant" });
    });
    return () => {
      fim.abort();
      clearTimeout(espera);
      desliga();
    };
  }, []);
  return null;
}
