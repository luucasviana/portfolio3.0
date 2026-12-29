import type { Pedido, Resposta } from "./fotos.worker";
import { encaixe, type Lado } from "./pintor";

/** Fotos já abertas no tamanho em que aparecem. */
export type Prontas = Map<Element, ImageBitmap>;

/** Quanto se espera por uma foto, em milissegundos, antes de desenhar com a imagem da própria página. */
const DEMORA = 5000;

/** Prepara as fotos de um lado da cena antes de ele ser desenhado. */
export class Fotos {
  /** Sem ele, o desenho usa a própria imagem da página. */
  private ajudante: Worker | null = null;
  private pedidos = new Map<number, (foto: ImageBitmap | null) => void>();
  private conta = 0;

  constructor() {
    try {
      this.ajudante = new Worker(new URL("./fotos.worker.ts", import.meta.url), { type: "module" });
    } catch {
      return;
    }
    this.ajudante.onmessage = ({ data }: MessageEvent<Resposta>) => {
      const responde = this.pedidos.get(data.id);
      if (responde) responde(data.foto);
      else data.foto?.close(); // chegou tarde
      this.pedidos.delete(data.id);
    };
    this.ajudante.onerror = () => {
      this.ajudante = null;
      for (const responde of this.pedidos.values()) responde(null);
      this.pedidos.clear();
    };
  }

  async prepara(cena: HTMLElement, lado: Lado, escala: number) {
    const prontas: Prontas = new Map();
    const abre = async (img: HTMLImageElement) => {
      const { largura, altura } = encaixe(img, escala);
      // a luz do farol passa muito da tela e é toda esfumada: ampliada direto da página, sai igual e não pesa
      if (!this.ajudante || !img.complete || !img.naturalWidth || !largura || img.classList.contains("feixe")) return;
      const pedido: Pedido = { id: ++this.conta, url: img.currentSrc, largura, altura };
      const foto = await new Promise<ImageBitmap | null>((responde) => {
        this.pedidos.set(pedido.id, responde);
        this.ajudante!.postMessage(pedido);
        setTimeout(() => this.pedidos.delete(pedido.id) && responde(null), DEMORA);
      });
      if (foto) prontas.set(img, foto);
    };
    await Promise.all([...cena.querySelectorAll<HTMLImageElement>(`.${lado} img`)].map(abre));
    return prontas;
  }

  fecha() {
    this.ajudante?.terminate();
  }
}
