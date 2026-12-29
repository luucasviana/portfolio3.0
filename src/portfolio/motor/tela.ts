import type { Fita } from "./fita";
import { PASSO } from "./fita";
import { FRAGMENTO, VERTICE } from "./tinta";

/** Os cinco lados que uma lâmina pode mostrar, na ordem dos andares. */
export type Lados = [WebGLTexture, WebGLTexture, WebGLTexture, WebGLTexture, WebGLTexture];
const NOMES = ["uFrente", "uVerso", "uProxima", "uOutroVerso", "uDepois"];

/** O canvas que desenha as lâminas por cima da página. */
export class Tela {
  /** Pixels do canvas por pixel da página. */
  escala = 1;
  private gl: WebGL2RenderingContext;
  private programa: WebGLProgram;
  private onde: Record<string, WebGLUniformLocation> = {};
  private fita: WebGLTexture;
  private malha = "";
  private limpa = true;
  private aniso: { ext: EXT_texture_filter_anisotropic; max: number } | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { antialias: false, depth: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
    if (!gl) throw new Error("WebGL2 indisponível");
    this.gl = gl;
    this.fita = gl.createTexture();
    this.programa = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      gl.attachShader(this.programa, s);
    }
    gl.linkProgram(this.programa);
  }

  /** Espera a placa de vídeo compilar as lâminas sem travar a página. */
  async compila() {
    const { gl, programa: p } = this;
    const ext = gl.getExtension("KHR_parallel_shader_compile");
    while (ext && !gl.isContextLost() && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 12));
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "As lâminas não compilaram");
    gl.useProgram(p);
    for (const n of ["uFita", "uTela", "uMalha", "uLargura", "uPasso", "uZero", ...NOMES]) this.onde[n] = gl.getUniformLocation(p, n)!;
    gl.uniform1i(this.onde.uFita, 0);
    NOMES.forEach((n, i) => gl.uniform1i(this.onde[n], i + 1));
    gl.bindVertexArray(gl.createVertexArray());
    const fina = gl.getExtension("EXT_texture_filter_anisotropic");
    if (fina) this.aniso = { ext: fina, max: Math.min(8, gl.getParameter(fina.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) };
  }

  mede(larg: number, alt: number, escala: number) {
    this.escala = escala;
    this.canvas.width = Math.round(larg * escala);
    this.canvas.height = Math.round(alt * escala);
    this.limpa = true;
  }

  /** Copia um desenho para a placa de vídeo. */
  sobe(fonte: HTMLCanvasElement) {
    const { gl } = this;
    const t = this.nova();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, fonte);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.ext.TEXTURE_MAX_ANISOTROPY_EXT, this.aniso.max);
    return t;
  }

  /** Cor chapada, usada enquanto o desenho de um lado não fica pronto. */
  lisa(cor: string) {
    const { gl } = this;
    const t = this.nova();
    const n = parseInt(cor.trim().slice(1), 16);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([n >> 16, (n >> 8) & 255, n & 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  }

  solta(t: WebGLTexture) {
    this.gl.deleteTexture(t);
  }

  desenha(f: Fita, lados: Lados) {
    const { gl, canvas } = this;
    if (!f.caixa) {
      if (!this.limpa) {
        gl.disable(gl.SCISSOR_TEST);
        gl.clear(gl.COLOR_BUFFER_BIT);
        this.limpa = true;
      }
      return;
    }
    this.limpa = false;
    const larg = f.largura * this.escala;
    const passo = PASSO * this.escala;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.fita);
    const malha = `${f.colunas}x${f.nos}`;
    if (malha !== this.malha) {
      this.malha = malha;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, f.colunas, f.nos, 0, gl.RG, gl.FLOAT, f.dados);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    } else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, f.colunas, f.nos, gl.RG, gl.FLOAT, f.dados);
    lados.forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE1 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    });
    gl.uniform2f(this.onde.uTela, canvas.width, canvas.height);
    gl.uniform2i(this.onde.uMalha, f.colunas, f.nos);
    gl.uniform1f(this.onde.uLargura, larg);
    gl.uniform1f(this.onde.uPasso, passo);
    gl.uniform1f(this.onde.uZero, f.zero);
    gl.viewport(0, 0, canvas.width, canvas.height);
    // só a parte da tela que tem lâmina em movimento
    const { c0, c1, s0, s1 } = f.caixa;
    const y0 = Math.max(0, Math.floor(s0 * passo));
    const y1 = Math.min(canvas.height, Math.ceil((s1 + 1) * passo));
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.floor(c0 * larg), canvas.height - y1, Math.ceil((c1 - c0 + 1) * larg) + 1, Math.max(0, y1 - y0));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private nova() {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
}
