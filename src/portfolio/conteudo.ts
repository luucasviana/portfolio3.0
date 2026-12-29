/** Tudo o que o site diz: quem é o Lucas, como falar com ele e os sete projetos. */
import type { Forma } from "./motor/formas";

export const PERFIL = {
  nome: "Lucas Viana",
  papel: "Desenvolvedor com especialidade em UI, UX e inteligência artificial.",
};

export const CONTATO = { email: "jose.lucas.viana@gmail.com" };

/** Cores de um lado da página. `apoio` é o texto secundário e `acento`, os botões e as linhas. */
export type Paleta = { fundo: string; tinta: string; apoio: string; acento: string };

export type Imagem = {
  /** Nome do arquivo em /public/projetos, sem lado nem largura. */
  arquivo: string;
  larguras: [number, number];
  proporcao: number;
  /** No celular em pé a montagem se separa em duas peças, para encher a altura que sobrar. Largura / altura da grande, atrás, e da pequena, na frente. */
  pecas: [number, number];
  /** A luz do farol é uma imagem à parte, que atravessa a tela atrás do nome e do cartão. */
  feixe?: boolean;
  descricao: string;
};

export type Projeto = {
  id: string;
  nome: string;
  /** Largura da tinta do nome em "em", na letra larga (tela deitada) e na estreita (tela em pé): define o tamanho que enche a tela. */
  ems: [number, number];
  /** Folga antes da primeira letra, também em "em": descontada para o nome alinhar com o resto da margem. */
  recuo: [number, number];
  tipo: string;
  frase: string;
  /** O que sustenta a tela, mostrado no verso. */
  feitoCom: string[];
  /** `toque` é o que o botão diz no celular, onde um programa de computador não abre. */
  link: { texto: string; toque?: string; href: string } | null;
  aviso?: string;
  imagem: Imagem;
  /** Na tela larga, de que lado fica a imagem. O texto vai para o outro. */
  foto: "esquerda" | "direita";
  /** O jeito de a cena virar, tirado do que o produto faz. */
  forma: Forma;
  frente: Paleta;
  verso: Paleta;
};

/** O preto do verso de todas as cenas. */
export const BREU = "#0b0c10";

const NOTEBOOK = 1290 / 834;
const CELULAR = 640 / 1234;

export const PROJETOS: Projeto[] = [
  {
    id: "adotepet",
    nome: "AdotePet",
    ems: [6.63, 3.92],
    recuo: [0.016, 0],
    tipo: "Produto web",
    frase: "Rede de adoção com match entre pessoas e pets, mapa de parceiros e painel para ONGs e abrigos.",
    feitoCom: ["React", "TypeScript", "Vite", "Tailwind", "Supabase"],
    link: { texto: "Acessar adotepet.org", href: "https://adotepet.org" },
    imagem: {
      arquivo: "adotepet",
      larguras: [1120, 2200],
      proporcao: 2200 / 1395,
      pecas: [NOTEBOOK, CELULAR],
      descricao: "AdotePet no notebook e no celular: lista de pets para adoção com o match de cada um.",
    },
    foto: "direita",
    forma: "pata",
    frente: { fundo: "#5b1fb4", tinta: "#ffffff", apoio: "#e4d5ff", acento: "#ffffff" },
    verso: { fundo: BREU, tinta: "#c79bff", apoio: "#a99cc0", acento: "#c79bff" },
  },
  {
    id: "sofaiptv",
    nome: "SofáIPTV",
    ems: [6.37, 3.72],
    recuo: [0.047, 0.016],
    tipo: "Produto web",
    frase: "Player de IPTV para a TV da sala, com a lista cadastrada pelo celular. São 84\u00a0telas desenhadas e um site em\u00a0demonstração.",
    feitoCom: ["Next.js", "React", "TypeScript", "Tailwind", "PGlite"],
    link: { texto: "Ver demonstração", href: "https://sofaiptv-lv.vercel.app" },
    imagem: {
      arquivo: "sofa",
      larguras: [1120, 2200],
      proporcao: 2200 / 1293,
      pecas: [1290 / 893, CELULAR],
      descricao: "SofáIPTV na televisão, com TV ao vivo, filmes e séries, e no celular, avisando que a lista chegou à TV.",
    },
    foto: "esquerda",
    forma: "tela",
    frente: { fundo: "#ffae0d", tinta: "#1d1406", apoio: "#5c3d05", acento: "#1d1406" },
    verso: { fundo: BREU, tinta: "#ffb020", apoio: "#b8a27a", acento: "#ffb020" },
  },
  {
    id: "ecoaai",
    nome: "Ecoaai",
    ems: [4.415, 2.705],
    recuo: [0.109, 0.063],
    tipo: "Produto web",
    frase: "Posts de Instagram para o comércio do bairro. A pessoa conta o que quer divulgar e a IA faz arte e legenda.",
    feitoCom: ["Next.js", "React", "TypeScript", "Supabase", "Claude"],
    link: null,
    aviso: "Em desenvolvimento",
    imagem: {
      arquivo: "ecoaai",
      larguras: [1120, 2200],
      proporcao: 2200 / 1395,
      pecas: [NOTEBOOK, CELULAR],
      descricao: "Painel do Ecoaai no notebook e no celular, com os próximos posts e a semana de publicações.",
    },
    foto: "direita",
    forma: "eco",
    frente: { fundo: "#f3e4d6", tinta: "#4a2338", apoio: "#7b5267", acento: "#4a2338" },
    verso: { fundo: BREU, tinta: "#ff9ad5", apoio: "#bd9db0", acento: "#ff9ad5" },
  },
  {
    id: "na-meta",
    nome: "Na Meta",
    ems: [5.79, 3.42],
    recuo: [0.109, 0.063],
    tipo: "Produto web",
    frase: "Desafios de faturamento para motoristas e entregadores de aplicativo. Cada um lança o valor do dia e o ranking se atualiza sozinho.",
    feitoCom: ["Next.js", "React", "TypeScript", "Tailwind", "Supabase"],
    link: { texto: "Acessar o Na Meta", href: "https://nameta.vercel.app" },
    imagem: {
      arquivo: "nameta",
      larguras: [1120, 2200],
      proporcao: 2200 / 1395,
      pecas: [NOTEBOOK, CELULAR],
      descricao: "Na Meta no notebook, com o ranking de um desafio, e no celular, com o faturamento do dia.",
    },
    foto: "esquerda",
    forma: "barras",
    frente: { fundo: "#2465c8", tinta: "#ffffff", apoio: "#dbe9ff", acento: "#ffffff" },
    verso: { fundo: BREU, tinta: "#5aa9ff", apoio: "#93a7c0", acento: "#5aa9ff" },
  },
  {
    id: "lp-sneakers",
    nome: "LP Sneakers",
    ems: [8.25, 5],
    recuo: [0.109, 0.063],
    tipo: "Produto web",
    frase: "Página da Franca Sneakers, loja de tênis que atende pelo WhatsApp e envia para todo o Brasil.",
    feitoCom: ["React", "Vite", "CSS"],
    link: { texto: "Abrir a página", href: "https://lp-sneakers.vercel.app" },
    imagem: {
      arquivo: "sneakers",
      larguras: [1120, 2200],
      proporcao: 2200 / 1293,
      pecas: [NOTEBOOK, CELULAR],
      descricao: "Página da Franca Sneakers no notebook e no celular, com um tênis preto e dourado em destaque.",
    },
    foto: "direita",
    forma: "passos",
    frente: { fundo: "#c9291a", tinta: "#fff1e2", apoio: "#ffe4d6", acento: "#fff1e2" },
    verso: { fundo: BREU, tinta: "#ff7857", apoio: "#c49b90", acento: "#ff7857" },
  },
  {
    id: "camarote",
    nome: "Camarote",
    ems: [6.91, 4.16],
    recuo: [0.047, 0.031],
    tipo: "Widget para Windows",
    frase: "Barrinha na beira da tela que mostra o que os agentes de IA do Claude Code estão fazendo e acende quando precisam de você.",
    feitoCom: ["Electron", "JavaScript", "Canvas"],
    link: { texto: "Baixar no GitHub", toque: "Ver no GitHub", href: "https://github.com/luucasviana/camarote-agentes-ia/releases/latest" },
    imagem: {
      arquivo: "camarote",
      larguras: [780, 1560],
      proporcao: 1560 / 1290,
      pecas: [1290 / 869, 900 / 554],
      feixe: true,
      descricao: "O Camarote pedindo permissão, com um farol iluminando o mar, e a barrinha em outros temas.",
    },
    foto: "direita",
    forma: "farol",
    frente: { fundo: "#0d4a63", tinta: "#ffe2a6", apoio: "#bfdbe4", acento: "#ffe2a6" },
    verso: { fundo: BREU, tinta: "#ffd27a", apoio: "#b5a78a", acento: "#ffd27a" },
  },
  {
    id: "comparsa",
    nome: "Comparsa",
    ems: [7.04, 4.27],
    recuo: [0.047, 0.031],
    tipo: "Programa de jogo para Windows",
    frase: "Tradutor de voz com IA para o jogo ROB\u00a0RUN. Ouve os outros jogadores, mostra a fala em português e sugere a resposta com a pronúncia.",
    feitoCom: ["Python", "Whisper", "IA do Google, Claude ou GPT"],
    link: { texto: "Baixar no GitHub", toque: "Ver no GitHub", href: "https://github.com/luucasviana/comparsa-robrun/releases/latest" },
    imagem: {
      arquivo: "comparsa",
      larguras: [1100, 2100],
      proporcao: 2100 / 1682,
      pecas: [1290 / 999, 640 / 1287],
      descricao: "Janela do Comparsa com uma fala traduzida e três sugestões de resposta com a pronúncia.",
    },
    foto: "esquerda",
    forma: "voz",
    frente: { fundo: "#cbf734", tinta: "#1c1d1f", apoio: "#4c5a12", acento: "#1c1d1f" },
    verso: { fundo: BREU, tinta: "#cbf734", apoio: "#a3ae7c", acento: "#cbf734" },
  },
];

/** A separação que organiza o índice. */
export const GRUPOS = [
  { nome: "Produtos web", ids: ["adotepet", "sofaiptv", "ecoaai", "na-meta", "lp-sneakers"] },
  { nome: "Widget", ids: ["camarote"] },
  { nome: "Programa de jogo", ids: ["comparsa"] },
].map((g) => ({ nome: g.nome, projetos: g.ids.map((id) => PROJETOS.find((p) => p.id === id)!) }));

export const CAPA: { frente: Paleta; verso: Paleta } = {
  frente: { fundo: "#eceef1", tinta: "#0f1013", apoio: "#4b4e57", acento: "#0f1013" },
  verso: { fundo: "#0a0b0e", tinta: "#ffffff", apoio: "#8d93a1", acento: "#ffffff" },
};
