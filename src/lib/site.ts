/** Identidade pública do site, usada no layout, na página e na imagem de compartilhamento. */
export const SITE_URL = "https://luucasviana.com.br";
export const SITE_TITLE = "Lucas Viana | Desenho a frente, programo o verso";
/** Título da página inicial no Google e na aba do navegador. O lema fica na imagem e no texto de compartilhamento. */
export const TITULO_BUSCA = "Lucas Viana | Desenvolvedor, UI, UX e IA";
export const SITE_DESCRIPTION =
  "Desenvolvedor com especialidade em UI, UX e inteligência artificial. Veja sete projetos por dentro e por fora: produtos web, widget e programa de jogo.";

/** Quem assina e qual é o site, nos dados que o Google lê. */
export const LUCAS = { "@id": `${SITE_URL}/#lucas` };
export const SITE = { "@id": `${SITE_URL}/#site` };
/** O texto do `<script>` de dados estruturados, sem nada que feche a etiqueta antes da hora. */
export const emJsonLd = (dados: object) => JSON.stringify(dados).replace(/</g, "\\u003c");
