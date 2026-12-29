/** Abre e reduz as fotos fora da linha principal: feito nela, isso travaria a animação. */
export type Pedido = { id: number; url: string; largura: number; altura: number };
export type Resposta = { id: number; foto: ImageBitmap | null };

const aqui = self as unknown as { onmessage: (e: MessageEvent<Pedido>) => void; postMessage(r: Resposta, passa: Transferable[]): void };

aqui.onmessage = async ({ data: { id, url, largura, altura } }) => {
  try {
    const arquivo = await (await fetch(url, { cache: "force-cache" })).blob();
    const foto = await createImageBitmap(arquivo, { resizeWidth: largura, resizeHeight: altura, resizeQuality: "high" });
    aqui.postMessage({ id, foto }, [foto]);
  } catch {
    aqui.postMessage({ id, foto: null }, []);
  }
};
