/** O que a pessoa escreve no contato. Os nomes são os dos campos do formulário. */
export type Recado = { email: string; assunto: string; mensagem: string };
type Campo = keyof Recado;

const CAMPOS: Campo[] = ["email", "assunto", "mensagem"];
/** Quantas letras cabem em cada campo, e como o aviso chama o campo. */
const LIMITES = { email: { cabem: 200, onde: "No e-mail" }, assunto: { cabem: 120, onde: "No assunto" }, mensagem: { cabem: 4000, onde: "Na mensagem" } };

const EMAIL = /^[\w!#$%&'*+/=?^`{|}~-]+(\.[\w!#$%&'*+/=?^`{|}~-]+)*@([\p{L}\p{N}]+(-+[\p{L}\p{N}]+)*\.)+\p{L}[\p{L}\p{N}-]*[\p{L}\p{N}]$/u;

// só letra e número contam: espaço, ponto e caractere invisível não são recado
const letras = (texto: string) => texto.replace(/[^\p{L}\p{N}]/gu, "").length;

/** "Olá" não é assunto e "teste" não é mensagem; "Site" e "Quero um site" são. Um mínimo maior barraria cliente, não robô. */
const pouco = (texto: string, minimo: number, falta: string, mais: string) => (!letras(texto) ? falta : letras(texto) < minimo ? mais : null);

const REGRAS: Record<Campo, (texto: string) => string | null> = {
  email: (texto) => (!texto ? "Falta o seu e-mail." : EMAIL.test(texto) ? null : "Esse e-mail não parece válido."),
  assunto: (texto) => pouco(texto, 4, "Falta o assunto.", "Escreva um pouco mais no assunto."),
  mensagem: (texto) => pouco(texto, 10, "Falta a mensagem.", "Escreva um pouco mais na mensagem."),
};

/** O campo com mais letras do que cabe, ou nada. Quem cola um texto comprido fica sabendo na hora. */
export function passa(recado: Recado) {
  const campo = CAMPOS.find((c) => recado[c].trim().length > LIMITES[c].cabem);
  if (!campo) return null;
  const { cabem, onde } = LIMITES[campo];
  return { campo, aviso: `${onde} cabem ${cabem.toLocaleString("pt-BR")} letras, e há ${recado[campo].trim().length.toLocaleString("pt-BR")}.` };
}

/** O primeiro campo que impede o envio, ou nada; com `so`, olha apenas para ele. O formulário e o servidor usam a mesma regra. */
export function falta(recado: Recado, so?: Campo): { campo: Campo; aviso: string } | null {
  for (const campo of so ? [so] : CAMPOS) {
    const aviso = REGRAS[campo](recado[campo].trim());
    if (aviso) return { campo, aviso };
  }
  return passa(recado);
}
