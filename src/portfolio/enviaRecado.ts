"use server";

import { checkBotId } from "botid/server";
import { unstable_cache } from "next/cache";
import { headers } from "next/headers";
import { CONTATO } from "./conteudo";
import { falta, type Recado } from "./recado";

const POR_DIA = 10;
const POR_PESSOA = 2;
// as vagas de hoje que este servidor já sabe que estão ocupadas
const ocupadas = new Set<string>();

const livres = (de: string, total: number) => Array.from({ length: total }, (_, n) => `${de}/${n}`).filter((vaga) => !ocupadas.has(vaga));

/** Sorteia uma vaga e já a ocupa, antes de qualquer espera: dois pedidos juntos nunca saem com a mesma. */
function pegaVaga(de: string, total: number) {
  const vagas = livres(de, total);
  const vaga = vagas[Math.floor(Math.random() * vagas.length)];
  if (vaga) ocupadas.add(vaga);
  return vaga;
}

/** Em IPv6 cada casa recebe uma faixa inteira de endereços, e só os quatro primeiros grupos dizem qual é ela. */
function pessoa(endereco: string) {
  if (!endereco.includes(":") || endereco.includes(".")) return endereco;
  const zeros = ":0".repeat(Math.max(0, 9 - endereco.split(":").length));
  return endereco.replace("::", `${zeros}:`).split(":").slice(0, 4).join(":");
}

/** O cache guarda a senha de quem chegou primeiro em cada vaga, e assim a conta passa de um servidor para outro. */
async function cabeDaPessoa(de: string) {
  for (let vaga = pegaVaga(de, POR_PESSOA); vaga; vaga = pegaVaga(de, POR_PESSOA)) {
    const senha = crypto.randomUUID();
    if ((await unstable_cache(async () => senha, [vaga], { revalidate: 86_400 })()) === senha) return true;
  }
  return false;
}

/** Pergunta à Vercel se é um robô. Se o verificador falhar, o recado segue: perder um cliente é pior, e os limites continuam valendo. */
async function robo() {
  try {
    return (await checkBotId()).isBot !== false;
  } catch (erro) {
    console.error("Recado sem verificação de robô:", erro);
    return false;
  }
}

/** Manda o recado para o e-mail do Lucas, que responde direto para quem escreveu. Diz se deu certo. */
export async function enviaRecado(dados: FormData): Promise<boolean> {
  if (dados.get("conferencia")) return false; // caiu na isca; se um dia for gente, ela vê que não foi e escreve direto
  // o navegador manda cada quebra de linha como dois caracteres, que contariam no limite
  const campo = (nome: keyof Recado) => String(dados.get(nome) ?? "").replace(/\r\n/g, "\n").trim();
  const recado: Recado = { email: campo("email"), assunto: campo("assunto").replace(/\s+/g, " "), mensagem: campo("mensagem") };
  if (falta(recado)) return false;

  const chave = process.env.RESEND_API_KEY;
  if (!chave) {
    console.error("Recado não enviado: falta a variável RESEND_API_KEY.");
    return false;
  }
  // só o endereço vem da variável: o nome é sempre este, mesmo com o remetente de outro projeto
  const remetente = process.env.EMAIL_FROM?.match(/[^\s<>]+@[^\s<>]+/)?.[0] ?? "onboarding@resend.dev";
  const hoje = new Date().toISOString().slice(0, 10);
  const geral = `portfolio/${hoje}`;
  for (const vaga of ocupadas) if (!vaga.includes(hoje)) ocupadas.delete(vaga);
  try {
    if (!livres(geral, POR_DIA).length || (await robo())) return false;
    const quem = pessoa((await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "");
    if (!(await cabeDaPessoa(`pessoa/${hoje}/${quem}`))) return false;

    let resposta: Response;
    do {
      const vaga = pegaVaga(geral, POR_DIA);
      if (!vaga) return false;
      resposta = await fetch("https://api.resend.com/emails", {
        method: "POST",
        // o Resend só aceita cada chave uma vez em 24 horas e responde 409 às outras: quem conta os recados é ele
        headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json", "Idempotency-Key": vaga },
        body: JSON.stringify({
          from: `Contato pelo Portfólio <${remetente}>`,
          to: CONTATO.email,
          reply_to: recado.email,
          subject: recado.assunto,
          text: `${recado.mensagem}\n\n— ${recado.email}`,
        }),
        signal: AbortSignal.timeout(10_000),
      });
    } while (resposta.status === 409);
    if (!resposta.ok) console.error("Recado não enviado:", resposta.status, await resposta.text());
    return resposta.ok;
  } catch (erro) {
    console.error("Recado não enviado:", erro);
    return false;
  }
}
