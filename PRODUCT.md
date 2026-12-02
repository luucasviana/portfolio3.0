# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Donos de negócio e startups que querem contratar um projeto (freelance ou PJ). Eles chegam pelo link do portfólio (LinkedIn, Instagram, WhatsApp) e precisam decidir, em pouco tempo, se o Lucas consegue desenhar e construir o produto deles. Recrutadores não são o público prioritário.

## Product Purpose

Portfólio pessoal de Lucas Viana em luucasviana.com.br: mostrar quem ele é, o que já construiu e levar o cliente a entrar em contato. Sucesso é um contato qualificado por e-mail.

O que ele vende é um serviço de excelência em desenvolvimento de software, em IA e em design de UI (pedido do Lucas em 2026-12-02). O site inteiro precisa provar isso: quem chega deve sair pensando "ele é muito bom no que faz, e aqui está a prova".

## Positioning

Perfil híbrido: desenvolvedor e designer UI na mesma pessoa. Começou com Bubble (no-code) e hoje constrói SaaS, dashboards e aplicativos com React, Next.js, TypeScript, Supabase e IA, cuidando da regra de negócio, da experiência e do código.

## Operating Context

- O site público (`/`) é uma página única, nesta ordem: capa, projetos, o que eu faço, como eu trabalho, depoimentos (só quando houver) e contato. Cada projeto ganha uma página de estudo de caso.
- Não há mais painel `/admin` nem banco de dados (removidos por decisão do Lucas em 2026-12-02). Todo o texto fica em `src/app/_portfolio/content.ts`, e as telas dos projetos ficam em `public/projetos`.
- O link é muito compartilhado em redes e apps de mensagem, então a prévia de compartilhamento importa.
- Visitas chegam por desktop e por celular.

## Capabilities and Constraints

- Página estática: o conteúdo saiu do banco (Neon) em 2026-12-02 e foi reaproveitado em `content.ts`.
- Next.js 16 e React 19. O site usa CSS próprio em `src/app/_portfolio/terminal.css`.
- Ação principal: contato por e-mail.
- O site não mostra disponibilidade para projetos.
- Não há download de currículo nem de certificado (removidos por decisão do Lucas em 2026-11-05).

## Brand Commitments

- Nome Lucas Viana, usuário @luucasviana, marca "LV_".
- Conceito de terminal: o site é uma sessão de terminal, com comandos como `ls projetos/` e `cat servicos.md`.
- As gatas Mia (frajola) e Callie (branca rajada) fazem parte da identidade.
- Capa (decisão do Lucas em 2026-11-05): o quarto dele em pixel art, com setup escuro; ele de costas na mesa com dois monitores, a Mia no chão caçando um bug e a Callie dormindo na mesa. A cena fica fixa no fundo enquanto a página rola; o monitor da esquerda espelha um mini-site simulado que rola junto com a página, e o da direita mostra código.

- Estrutura do conteúdo (decisão do Lucas em 2026-12-02): sem seção de habilidades e sem seção "Sobre" (ele a removeu ao validar o site); a stack aparece dentro de cada projeto e numa linha de ferramentas. Projetos em formato de estudo de caso, com tela real, papel, stack e estado. Serviços e processo falam a língua do cliente. O contato gira em torno do e-mail; WhatsApp e LinkedIn são links secundários.

## Evidence on Hand

- Projetos cadastrados: Ecoaai (SaaS B2B com IA; link público em breve), AdotePet (plataforma de adoção; arquivo no Figma), Controle Financeiro (app e código no GitHub) e Franca Sneakers (landing page).
- Empresas por onde passou (só os nomes): YOWPI, Ecoaai, AdotePet, InfoEduc e freelance.
- As telas atuais dos projetos são capturas provisórias; o Lucas vai mandar os prints definitivos. Ainda não há depoimentos nem números de resultado. Não inventar nenhum deles.

## Product Principles

1. Mostrar o trabalho em vez de só descrevê-lo: interfaces reais dos projetos valem mais que parágrafos.
2. Uma ação principal clara: o e-mail.
3. Personalidade a serviço da clareza: o mundo do terminal e da cena nunca esconde o conteúdo nem a ação.
4. O conteúdo vive num único arquivo (`content.ts`), fácil de editar sem tocar no layout.

## Accessibility & Inclusion

- Contraste WCAG AA no texto.
- Respeitar `prefers-reduced-motion` e o botão de reduzir animações do dock.
- Responsivo em desktop, tablet e celular, sem rolagem horizontal.
