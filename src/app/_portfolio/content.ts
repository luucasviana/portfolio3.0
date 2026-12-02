/**
 * Everything the public site says, in one place. The admin and its database were retired in 2026-12: the profile,
 * projects, companies and contacts below came from that database and were rewritten for the new structure.
 */

export const PROFILE = {
  name: "Lucas Viana",
  handle: "@luucasviana",
  subtitle: "Software, IA e design de UI",
  description:
    "Para donos de negócio e startups: desenho e construo SaaS, painéis e produtos com IA, da regra de negócio à interface, do Figma ao código em produção.",
};

export const EMAIL = "jose.lucas.viana@gmail.com";

const MAIL_SUBJECT = "Novo projeto";
const MAIL_BODY = "Olá, Lucas!\n\nO que eu quero construir:\n\nPrazo:\n\nOrçamento aproximado:\n";

/** Opens the visitor's mail app with the three questions already in the draft. */
export const MAILTO = `mailto:${EMAIL}?subject=${encodeURIComponent(MAIL_SUBJECT)}&body=${encodeURIComponent(MAIL_BODY)}`;

/** The same draft, shown in the contact section. */
export const MAIL_DRAFT = { subject: MAIL_SUBJECT, fields: ["O que eu quero construir", "Prazo", "Orçamento aproximado"] };

export const SOCIALS = {
  whatsapp: "https://wa.me/5512997741275",
  linkedin: "https://www.linkedin.com/in/jose-lucas-menezes/",
  instagram: "https://instagram.com/luucasviana",
};

export interface ProjectLink {
  label: string;
  url: string;
  kind: "site" | "figma" | "github";
}

export interface Project {
  slug: string;
  title: string;
  kind: string;
  summary: string;
  highlights: string[];
  stack: string[];
  status?: { label: string; live?: boolean };
  links: ProjectLink[];
  /** 1440×900 capture in public/projetos; `bar` is what the window's address bar shows. */
  shot: { src: string; alt: string; bar: string };
  featured?: boolean;
}

export const PROJECTS: Project[] = [
  {
    slug: "ecoaai",
    title: "Ecoaai",
    kind: "SaaS B2B com IA",
    summary:
      "Copiloto de marketing para o comércio local: aprende a identidade da marca e entrega posts prontos para o Instagram, com arte, legenda e agendamento.",
    highlights: [
      "Desenhei a criação guiada por um copiloto, com prévia no simulador do Instagram e refação em um clique.",
      "Construí o motor de aprendizado contínuo que guarda a identidade verbal e visual de cada marca.",
      "Integrei o agendamento e a publicação automática no Instagram, com créditos por post e painel do cliente.",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Python", "Playwright"],
    status: { label: "Lançamento em breve" },
    links: [],
    shot: {
      src: "/projetos/ecoaai.webp",
      alt: "Página inicial do Ecoaai, com o título “Seu comércio no Instagram toda semana” e um post pronto num celular.",
      bar: "ecoaai · página inicial",
    },
    featured: true,
  },
  {
    slug: "adotepet",
    title: "AdotePet",
    kind: "Plataforma web",
    summary:
      "Rede de adoção e proteção animal que conecta adotantes, ONGs, abrigos, órgãos municipais e empresas parceiras.",
    highlights: [
      "Desenhei no Figma e construí a busca de pets por espécie, porte e idade, com o cadastro completo de cada animal.",
      "Construí o mapa interativo com pets perdidos, abrigos, parceiros e pontos de apoio.",
      "Montei um painel de gestão para cada perfil: adotantes, ONGs, parceiros e administração.",
    ],
    stack: ["React", "TypeScript", "Supabase", "Vite", "Playwright"],
    links: [
      {
        label: "Figma",
        url: "https://www.figma.com/design/RoQJ0sogdFuygnQz7IkXLQ/ADOTEPET?t=lImVqvAgmLcyFzT1-1",
        kind: "figma",
      },
    ],
    shot: {
      src: "/projetos/adotepet.webp",
      alt: "Página inicial do AdotePet, com o título “Adotar muda duas vidas.” e a busca de pets por espécie, porte e idade.",
      bar: "adotepet · página inicial",
    },
  },
  {
    slug: "franca-sneakers",
    title: "Franca Sneakers",
    kind: "Landing page",
    summary:
      "Landing page de uma loja de tênis premium em Simão Dias (SE), feita para levar o cliente da vitrine à conversa no WhatsApp.",
    highlights: [
      "Liguei cada modelo da vitrine ao WhatsApp, com a mensagem pronta para o cliente falar com a loja.",
      "Criei o visual escuro com detalhes dourados e as animações ao rolar a página.",
    ],
    stack: ["React", "Vite", "JavaScript", "CSS", "Vercel"],
    status: { label: "No ar", live: true },
    links: [{ label: "Ver site", url: "https://lp-sneakers.vercel.app/", kind: "site" }],
    shot: {
      src: "/projetos/franca-sneakers.webp",
      alt: "Landing page da Franca Sneakers, com o título “Estilo em cada passo.” ao lado de um tênis Air Jordan.",
      bar: "lp-sneakers.vercel.app",
    },
  },
  {
    slug: "controle-financeiro",
    title: "Controle Financeiro",
    kind: "App web",
    summary:
      "Finanças pessoais sem planilha: receitas, despesas, cartões, parcelamentos e meses financeiros sob medida, com painel de métricas, gráficos e projeções.",
    highlights: [
      "Modelei no Supabase receitas, despesas, cartões e parcelamentos.",
      "Desenvolvi os meses financeiros personalizados e o painel com métricas, gráficos e projeções.",
      "Criei a identidade própria do app, a Lastro, com manual de marca.",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "shadcn/ui"],
    status: { label: "Código aberto" },
    links: [{ label: "Código", url: "https://github.com/luucasviana/Controle-Financeiro", kind: "github" }],
    shot: {
      src: "/projetos/lastro.webp",
      alt: "Manual da marca Lastro, a identidade do Controle Financeiro, com o logotipo de letras meio submersas.",
      bar: "lastro · manual da marca",
    },
  },
];

export interface Service {
  title: string;
  text: string;
  /** Project slugs that prove it. */
  proof: string[];
}

/** The line under each section title. */
export const LEDES = {
  projetos: "Quatro produtos em que fiz o design e o código.",
  servicos: "Três frentes, cada uma comprovada nos projetos acima.",
};

export const SERVICES: Service[] = [
  {
    title: "Software sob medida",
    text: "SaaS, sistemas internos e painéis administrativos com banco de dados bem modelado, permissões por perfil e testes automatizados, para o sistema crescer sem quebrar o que já funciona.",
    proof: ["adotepet", "controle-financeiro"],
  },
  {
    title: "IA aplicada",
    text: "IA que faz trabalho de verdade dentro do produto: geração de conteúdo com a identidade da marca, copilotos e automações que tiram tarefas repetitivas da sua equipe.",
    proof: ["ecoaai"],
  },
  {
    title: "Design de interfaces",
    text: "Fluxos e protótipos no Figma, identidades visuais como a Lastro e design system aplicado no código, para quem usa entender o produto sem precisar de manual.",
    proof: ["adotepet", "franca-sneakers", "controle-financeiro"],
  },
];

export const TOOLS = ["Next.js", "React", "TypeScript", "Supabase", "Postgres", "Python", "Figma", "Bubble"];

export const PROCESS = [
  {
    title: "Diagnóstico",
    text: "Entendo o negócio, o problema e quem vai usar. Você recebe escopo, prazo e investimento por escrito.",
  },
  {
    title: "Design",
    text: "Fluxos e telas no Figma. Você vê e aprova o produto antes da primeira linha de código.",
  },
  {
    title: "Desenvolvimento",
    text: "Entregas curtas num ambiente de teste, com código revisado e testado. Você acompanha cada etapa.",
  },
  {
    title: "Lançamento",
    text: "Publicação, ajustes finos e acompanhamento depois da entrega, para o produto seguir evoluindo.",
  },
];

/** The invitation right after the process steps. */
export const PROCESS_NEXT = { text: "O primeiro passo é o diagnóstico.", link: "Falar sobre um projeto" };

export const CONTACT = {
  /** The contact section's title. */
  title: "Tem um produto para tirar do papel?",
  // "e‑mail" below uses a non-breaking hyphen (U+2011), so it never splits across lines
  text: "Me conte o que você quer construir. Um e‑mail curto já basta: o que você precisa, o prazo e uma ideia de orçamento.",
  footer: "logout — sessão encerrada. Design e código deste site por Lucas Viana. © 2026",
};

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

/** Real quotes only, with name and company. The section stays hidden while this list is empty. */
export const TESTIMONIALS: Testimonial[] = [];
