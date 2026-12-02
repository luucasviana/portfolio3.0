---
name: Lucas Viana — Portfólio
description: Uma sessão de terminal à noite, aberta sobre o quarto do Lucas em pixel art.
colors:
  bg: "#0a0e13"
  surface: "#0f151c"
  surface-2: "#141c25"
  border: "rgba(0, 229, 229, 0.14)"
  phosphor: "#00adb5"
  glow: "#00e5e5"
  cta: "#ffb347"
  purple: "#a78bfa"
  ok: "#3ddc84"
  text: "#e6edf3"
  text-2: "#9fb0c0"
  muted: "#808e9c"
typography:
  display:
    fontFamily: "VT323, monospace"
    fontSize: "clamp(56px, 8vw, 112px)"
    fontWeight: 400
    lineHeight: 0.95
  headline:
    fontFamily: "VT323, monospace"
    fontSize: "clamp(40px, 5vw, 64px)"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "VT323, monospace"
    fontSize: "clamp(30px, 2.5vw, 36px)"
    fontWeight: 400
    lineHeight: 1
  title-featured:
    fontFamily: "VT323, monospace"
    fontSize: "clamp(34px, 2.8vw, 40px)"
    fontWeight: 400
    lineHeight: 1
  subhead:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  step-title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.3
  lead:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "clamp(16px, 1.6vw, 20px)"
    fontWeight: 500
  lede:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.6
  body-lg:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  prompt:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "14px"
    fontWeight: 400
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 600
    letterSpacing: "1px"
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.6
  mono-sm:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
rounded:
  term: "4px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  shot-gap: "20px"
  lg: "24px"
  xl: "32px"
  monitor-gap: "32px"
  gutter: "48px"
  item: "56px"
  section: "96px"
  section-compact: "88px"
  dock-w: "128px"
  col-min: "420px"
  col-min-compact: "360px"
  read-max: "640px"
components:
  button-cta:
    backgroundColor: "{colors.cta}"
    textColor: "#1a1206"
    typography: "{typography.label}"
    rounded: "{rounded.term}"
    padding: "0 20px"
    height: "44px"
  button-ghost:
    backgroundColor: "rgba(10, 14, 19, 0.6)"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.term}"
    padding: "0 20px"
    height: "44px"
  button-ghost-hover:
    backgroundColor: "rgba(0, 173, 181, 0.12)"
    textColor: "{colors.glow}"
  link:
    textColor: "{colors.text-2}"
    typography: "{typography.label}"
    height: "44px"
  link-hover:
    textColor: "{colors.text}"
  link-primary:
    textColor: "{colors.phosphor}"
    typography: "{typography.label}"
    height: "44px"
  link-primary-hover:
    textColor: "{colors.glow}"
  dock:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.term}"
    padding: "24px 0"
    width: "72px"
  dock-item:
    textColor: "{colors.muted}"
    rounded: "{rounded.term}"
    size: "48px"
  dock-item-hover:
    backgroundColor: "rgba(0, 173, 181, 0.08)"
    textColor: "{colors.text}"
  dock-item-active:
    backgroundColor: "rgba(0, 173, 181, 0.1)"
    textColor: "{colors.phosphor}"
  dock-tip:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.glow}"
    rounded: "{rounded.term}"
    padding: "6px 10px"
  status-bar:
    backgroundColor: "rgba(15, 21, 28, 0.85)"
    textColor: "{colors.text-2}"
    typography: "{typography.mono-sm}"
    rounded: "{rounded.term}"
  status-chip:
    padding: "6px 12px"
  status-chip-user:
    textColor: "{colors.ok}"
  prompt:
    textColor: "{colors.text-2}"
    typography: "{typography.prompt}"
  shot-window:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.term}"
  shot-window-bar:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.muted}"
    typography: "{typography.mono-sm}"
    padding: "0 12px"
    height: "30px"
  shot-hint:
    backgroundColor: "rgba(10, 14, 19, 0.9)"
    textColor: "{colors.text}"
    typography: "{typography.mono-sm}"
    rounded: "{rounded.term}"
    padding: "6px 10px"
  viewer:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.term}"
    width: "min(1440px, 100vw - 32px, (100dvh - 80px) * 1.6)"
  viewer-bar:
    height: "44px"
  meta:
    textColor: "{colors.text-2}"
    typography: "{typography.data}"
  meta-key:
    textColor: "{colors.muted}"
  step-number:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.glow}"
    typography: "{typography.label}"
    rounded: "{rounded.term}"
    size: "40px"
  draft-body:
    textColor: "{colors.text}"
    typography: "{typography.data}"
    padding: "20px 24px 24px"
  footer:
    textColor: "{colors.muted}"
    typography: "{typography.mono-sm}"
---

# Design System: Lucas Viana — Portfólio

## Overview

**Creative North Star: "O Quarto às Duas da Manhã"**

O portfólio público é uma sessão de terminal aberta dentro do quarto do Lucas. A capa não é uma ilustração ao lado do texto: é o próprio quarto, em pixel art (1536×1024), fixo atrás da página inteira. O Lucas está de costas na mesa, com dois monitores ligados; a Mia caça um bug no chão, a Callie dorme sob a luminária e o letreiro `</>` pisca de vez em quando. Os monitores não são pintados: o da esquerda espelha a página ao vivo enquanto o visitante rola, e o da direita digita o código da seção que está sendo lida. O site e a cena são a mesma máquina.

Sobre esse fundo, a interface fala como um terminal: noite azul-grafite, fósforo ciano, prompts reais (`@luucasviana:~$ ls projetos/`), texto que se digita, cursor que pisca, linhas de varredura de CRT. A densidade é baixa e a hierarquia é feita por três vozes tipográficas, não por cartões empilhados: abaixo da capa, o texto corre solto numa coluna de leitura que para antes dos monitores, e só as janelas opacas (telas de projeto, o rascunho de e-mail) avançam sobre o quarto. A personalidade serve à clareza: a cena encolhe antes de apertar o texto, escurece depois da capa para não brigar com a leitura e para por completo quando o visitante pede menos movimento.

Rejeições confirmadas pelo build: tema claro, cantos arredondados acima de 4 px, sombras de projeção (a profundidade vem de brilho e de camadas translúcidas) e qualquer animação que continue rodando com `html[data-motion="reduced"]`.

**Key Characteristics:**
- Um quarto em pixel art fixo atrás da página, com monitores vivos (espelho da página e editor de código).
- Paleta noturna com um acento de fósforo ciano; o âmbar é a ação principal; violeta e verde são cores de sintaxe e de estado.
- Três vozes tipográficas: VT323 para nomes e títulos, JetBrains Mono para tudo que é "do terminal", Geist para a leitura corrida.
- Texto corrido numa coluna de leitura que nunca cruza os monitores; só janelas opacas passam para a direita.
- Um único raio (4 px) e bordas finas de fósforo translúcido.
- Movimento em passos (digitação, piscar, letreiro) que desliga inteiro com `html[data-motion="reduced"]`.

## Colors

Noite azul-grafite com um único acento luminoso de fósforo ciano, um âmbar reservado à ação principal, e as cores com que um terminal colore a sintaxe.

### Primary
- **Fósforo** (`phosphor`): o acento da interface. Item ativo do dock e sua barra lateral, contorno do botão fantasma, links primários (incluindo os "visto em" dos serviços), marcadores quadrados das listas de destaque, borda e brilho da janela de projeto quando o "ampliar" está em hover ou foco.
- **Brilho de Fósforo** (`glow`): a versão acesa do fósforo. Hover de links e botões, anel de foco (1 px, deslocado 2 px), cursores piscantes (prompt, rascunho, rodapé), números das etapas do processo, texto das dicas do dock e todas as auras (`text-shadow` e `box-shadow` em baixa opacidade). Nunca é fundo de área.

### Secondary
- **Âmbar de Monitor** (`cta`): a ação principal. Preenche o botão âmbar, que aparece uma vez por tela: "Falar sobre um projeto" na capa e "Escrever e-mail" no contato. Também é o ponto final do subtítulo da capa, o botão de movimento quando está ativado e as strings no editor da cena.

### Tertiary
- **Violeta de Caminho** (`purple`): o `~` do prompt, os campos do rascunho de e-mail e as palavras-chave no editor da cena.
- **Verde de Processo** (`ok`): o usuário do prompt e o segmento `@luucasviana` da barra de status (`@luucasviana`), o `[ OK ]` do boot, o ponto de status "no ar" dos projetos e o brilho do bug no chão. Significa "está rodando".

### Neutral
- **Noite** (`bg`): fundo da página, do `body`, da barra de rolagem e da `theme-color`. É também a cor que funde a cena com a página e a faixa que esconde a página sob o dock no celular.
- **Superfície** (`surface`): dock, corpo das janelas de projeto, do rascunho e do visualizador, fundo dos números das etapas.
- **Superfície Elevada** (`surface-2`): barra de título das janelas e balão de dica do dock.
- **Fio de Fósforo** (`border`): toda borda e divisória do tema; ciano a 14% de opacidade. Separa projetos, serviços, a linha de ferramentas, os canais alternativos do contato e o rodapé.
- **Texto** (`text`): títulos, nome, resumo dos projetos, citações dos depoimentos, texto do rascunho.
- **Texto Secundário** (`text-2`): parágrafos, linha de abertura das seções, subtítulo, prompt, barra de status, valores da ficha de dados, links secundários.
- **Apagado** (`muted`): chaves da ficha de dados, "visto em", caminhos de janela, endereço de e-mail, rodapé, ícones do dock em repouso. Calibrado para no mínimo 4,5:1 sobre qualquer superfície, com as linhas de varredura por cima.

### Named Rules
**A Regra do Fósforo Único.** Ciano é o único acento de interface. Violeta e verde aparecem como cor de sintaxe ou de estado, em texto curto ou em pontos de 7 px, nunca como fundo de bloco ou tema de seção.

**A Regra do Âmbar Único.** Âmbar preenche só o botão da ação principal, e só um por tela (capa e contato). Fora disso, é texto curto (o ponto do subtítulo, o botão de movimento ativado). Nunca é fundo de bloco nem tema de seção.

**A Regra do Contraste Sob Varredura.** Toda cor de texto é medida com a camada de scanlines por cima; nenhum texto informativo fica abaixo de 4,5:1, inclusive o apagado.

## Typography

**Display Font:** VT323 (com monospace), via `next/font` em `--font-vt323`
**Body Font:** Geist (com system-ui, sans-serif), via `next/font` em `--font-sans`
**Label/Mono Font:** JetBrains Mono (com ui-monospace, monospace), via `next/font` em `--font-jbmono`

**Character:** VT323 é o fósforo de um terminal antigo, grande e sem negrito, usado só onde o texto é nome. JetBrains Mono é a voz da máquina (prompt, comandos, rótulos, dados, código). Geist carrega a leitura longa sem cansar, para que o tema não custe legibilidade.

### Hierarchy
- **Display** (VT323 400, 56–112 px, entrelinha 0,95): só o nome na capa, com aura ciano. O tamanho também é limitado pela largura da coluna (`100cqi / (caracteres × 0,4 + 0,4)`, já que 1ch de VT323 vale 0,4em), para que nome e cursor caibam juntos sem quebrar. Nomes de até 14 caracteres são digitados; mais longos aparecem inteiros.
- **Headline** (VT323 400, `clamp(40px, 5vw, 64px)`, entrelinha 1): título humano de cada seção, logo abaixo do prompt, com aura ciano suave, largura até `--t-read` e `text-wrap: balance`. No contato o título é a pergunta "Tem um produto para tirar do papel?".
- **Title** (VT323 400, `clamp(30px, 2.5vw, 36px)`, entrelinha 1): nome de cada projeto, com a aura de título. O projeto em destaque usa `clamp(34px, 2.8vw, 40px)`; até 768 px os dois ficam em 36 px. É um degrau de cerca de 1,6× abaixo do headline.
- **Subhead** (Geist 600, 22 px, entrelinha 1,3, −0,01em): título de cada serviço (20 px até 768 px).
- **Step title** (Geist 600, 19 px, entrelinha 1,3): título de cada etapa do processo.
- **Lead** (JetBrains Mono 500, `clamp(16px, 1.6vw, 20px)`): o subtítulo da capa.
- **Lede** (Geist 400, 18 px, entrelinha 1,6): a linha de abertura (`.t-lede`) logo abaixo do título de seção, em texto secundário (17 px até 768 px).
- **Body large** (Geist 400, 17 px, entrelinha 1,6): resumo dos projetos (em texto, 16 px até 768 px), descrição dos serviços e o texto do contato.
- **Body** (Geist 400, 16 px, entrelinha 1,6): descrição da capa (até 520 px), texto das etapas e o convite depois delas. Os destaques de projeto usam 15 px, entrelinha 1,55.
- **Prompt** (JetBrains Mono 400, 14 px): a linha `@luucasviana:~$ comando`, sem quebra.
- **Label** (JetBrains Mono 600, 13 px): botões (caixa alta, 1 px de espaçamento) e links de ação (sem caixa alta); os números das etapas.
- **Data** (JetBrains Mono 400, 13 px, entrelinha 1,6): ficha de dados `chave valor`, "visto em", linha de ferramentas (entrelinha 1,8), endereço de e-mail, corpo do rascunho.
- **Mono-sm** (JetBrains Mono 400, 12 px): barra de status, barra de título das janelas, dica "ampliar", rodapé. As dicas do dock usam 11 px em caixa alta.

### Named Rules
**A Regra das Três Vozes.** VT323 só para nomes (pessoa, seção, projeto); JetBrains Mono para tudo que o terminal "imprime" (comandos, dados, rótulos); Geist para frases que alguém precisa ler, inclusive títulos de serviço e de etapa. Uma frase longa em VT323 ou um parágrafo em mono está errado.

**A Regra do VT323 Sem Peso.** VT323 existe em um peso só (400). Hierarquia nele vem de tamanho e aura, nunca de negrito sintético.

## Layout

**Moldura geral.** No desktop, um dock fixo à esquerda ocupa a faixa de 128 px (`dock-w`: 24 px de margem + 72 px de dock + respiro). A área de conteúdo começa depois dela, com no máximo 1200 px e respiro lateral de 48 px (32 px até 1024 px). Até 768 px o dock vira barra inferior, a margem esquerda some, o respiro lateral cai para 16 px (40 px no topo, 100 px embaixo para não ficar sob a barra).

**A capa e o quarto (desktop e tablet em paisagem).** A capa ocupa ao menos a altura da tela, centrada na vertical, com 100 px de respiro em cima e embaixo. A cena fica em `position: fixed` atrás da página inteira, ancorada embaixo à direita, no tamanho de cobertura. A coluna de texto da capa termina 24 px antes da parede escura do quarto (x 700 da cena) e nunca fica mais estreita que `col-min`: 420 px a partir de 1100 px de largura, 360 px abaixo disso, e no máximo 480 px. Quando a cobertura empurraria a parede para dentro da coluna, o quarto encolhe (largura do quadro = `min(max(100cqw, 150cqh), (100cqw − 200px − col-min) × 1,83732, 171,812cqh)`), e a cor da página preenche o topo e a esquerda com uma fusão de 48 px. O último termo corta no máximo até a altura 130 da cena: em telas largas ou baixas (notebooks com a barra do navegador, ultralargas), o letreiro, os monitores e a Mia continuam visíveis e longe do texto, porque o quarto encolhe para a direita. Acima de 1100 px a barra de status fica numa linha só e pode passar um pouco da coluna sobre a parede escura; abaixo disso, o segmento `@luucasviana` sai e ficam só os das gatas.

**Camadas da cena.** Cada camada é posicionada em porcentagem do quadro de 1536×1024, a partir de caixas em pixels da cena: monitor esquerdo (865, 300, 1090, 425), monitor direito (1140, 300, 1364, 426), letreiro (856, 140, 1100, 300) e bug (570, 912, 605, 933). Por cima do monitor direito vai a cabeça do Lucas (`front.webp`), e por cima de tudo, a camada de escurecimento.

**As seções abaixo da capa.** A ordem é projetos, o que eu faço, como eu trabalho, depoimentos (só quando houver) e contato. Cada seção começa com 96 px de respiro em cima (88 px até 768 px), sem respiro embaixo e sem altura mínima de tela; o contato fecha com 48 px (24 px até 768 px). O texto corrido vive numa coluna de leitura, `--t-read = clamp(col-min, 100vw − 0,43685 × largura do quadro − 32px − (dock-w + 48px), 640px)`: ela termina 32 px antes do monitor esquerdo (x 865 da cena) e acompanha o quarto quando ele encolhe. Títulos de seção, linhas de abertura, serviços, ferramentas, etapas, convite e depoimentos respeitam essa largura. Só janelas opacas (`.t-shot`: telas de projeto e o rascunho de e-mail) passam para a direita, numa grade `minmax(0, --t-read) minmax(0, 1fr)` com 20 px de vão: a janela começa 12 px à esquerda da tela do monitor e cobre a moldura também. No projeto em destaque a coluna de texto vai até `min(--t-read, 400px)` e a janela fica maior. A partir de 1200 px, a linha de abertura dos projetos ganha 112 px embaixo, para que a primeira janela comece abaixo das telas dos monitores em vez de cortá-las. Projetos se separam por fios de fósforo com 56 px de respiro (40 px até 768 px).

**Abaixo de 1200 px** as grades de projeto e de contato empilham numa coluna, com 28 px de vão: a tela do projeto vem antes do texto, em largura total, e o texto continua limitado a `--t-read`. O rascunho de e-mail some, porque empilhado só repetiria o endereço.

**Celular e tablet em retrato** (até 768 px, ou até 1024 px em retrato). O quarto deixa de ser fundo e vira uma faixa no topo da capa, acima do texto, mostrando o trecho x 500–1536 (do bug e da Mia até a Callie) e cortando a parede de cima. A faixa ocupa o que sobra da primeira tela depois que o texto cabe acima do dock: no mínimo `min(natural, 34svh)` e no máximo `min(natural, 60svh)`, sangrando até as bordas da área de conteúdo, com 32 px de fusão para a cor da página embaixo. Nesse modo o quarto não escurece, a coluna da capa vai até 640 px e a coluna de leitura passa a ser `min(100%, 640px)`. Até 768 px, uma faixa fixa de 112 px em degradê para a noite (`.content-area::after`) esconde a página atrás do dock inferior, e os botões do contato ocupam a largura toda.

### Named Rules
**A Regra da Coluna Intocável.** O texto da capa nunca fica mais estreito que `col-min`. Quando falta espaço, quem cede é o quarto (encolhe e se funde na página), nunca a coluna.

**A Regra da Parede Escura.** Texto sobre a cena só onde a arte é parede escura (à esquerda de x 700). Nada de texto sobre os monitores, as gatas ou o Lucas.

**A Regra da Coluna de Leitura.** Abaixo da capa, todo texto corrido fica em `--t-read`, 32 px antes do monitor esquerdo. O que passa para a direita é sempre uma janela opaca, que cobre o monitor inteiro com a moldura; nunca texto solto, nunca um painel translúcido.

## Elevation & Depth

O sistema é plano e luminoso: não há sombras de projeção. A profundidade vem de três coisas: camadas sobre a cena (dock sólido em superfície, barra de status a 85% de opacidade, janelas opacas), auras de fósforo (brilho sem deslocamento) e a própria cena, que fica atrás de tudo em `z-index: -1`. Por cima de toda a página corre uma camada fixa de linhas de varredura (1 px a cada 3 px, branco a 3,5%) com vinheta radial, que não intercepta o ponteiro. Um brilho radial ciano de 600 px segue o mouse ao fundo, só em dispositivos com hover.

Depois da capa, o quarto escurece: a opacidade da camada de escurecimento sobe com a rolagem entre 25% e 85% da altura da tela, numa curva suave, até 0,82. Os monitores continuam acesos através de recortes nessa camada, e o espelho recebe o mesmo escurecimento.

O visualizador de telas é o único plano acima da página: um `<dialog>` modal sobre um fundo quase preto a 95%, que se destaca por brilho, não por sombra.

### Shadow Vocabulary
- **Aura do nome** (`text-shadow: 0 0 24px rgba(0, 229, 229, 0.25)`): só o nome da capa.
- **Aura de título** (`text-shadow: 0 0 18px rgba(0, 229, 229, 0.15)`): títulos de seção e nomes de projeto.
- **Aura de link** (`text-shadow: 0 0 12px rgba(0, 229, 229, 0.45)`): link primário em hover.
- **Brilho de hover** (`box-shadow: 0 0 20px -6px #00e5e5`): botão fantasma em hover.
- **Aura âmbar** (`box-shadow: 0 0 0 1px #ffb347, 0 0 24px -4px rgba(255, 179, 71, 0.6)`): botão âmbar em hover.
- **Brilho de janela** (`box-shadow: 0 0 0 1px #00adb5, 0 0 24px -8px #00adb5`): janela de projeto quando o "ampliar" está em hover ou foco.
- **Brilho do visualizador** (`box-shadow: 0 0 48px -12px rgba(0, 229, 229, 0.3)`): o `<dialog>` aberto.
- **Brilho de etapa** (`box-shadow: 0 0 18px -8px #00e5e5`): o número de cada etapa do processo.
- **Ponto vivo** (`box-shadow: 0 0 8px rgba(61, 220, 132, 0.6)`): o ponto de status de um projeto no ar.
- **Fio aceso** (`box-shadow: 0 0 8px #00e5e5`): a barra de 2 px do item ativo do dock.
- **Cursor de bloco** (`box-shadow: 0 0 12px rgba(0, 229, 229, 0.5)`): o cursor desenhado depois do nome.

### Named Rules
**A Regra do Brilho, Não da Sombra.** Tudo que "sobe" acende: aura sem deslocamento, na cor do acento. Sombra escura deslocada não pertence a este mundo.

## Shapes

Um raio só: cantos levemente aparados (4 px) em dock, itens do dock, dicas, botões, janelas, visualizador, números das etapas e barra de status. Bordas sempre de 1 px no fio de fósforo translúcido (o número da etapa usa ciano a 35%); no hover a borda assume a cor do acento do componente. Janelas recortam o conteúdo (`overflow: hidden`). Pontos e marcadores são quadrados, sem arredondar: os três pontos da barra de janela (6 px, texto a 18%), o marcador das listas de destaque (6 px, fósforo) e o ponto de status (7 px). A pixel art não é suavizada nem arredondada: a cena é exibida sem otimização de imagem, em `aspect-ratio: 3 / 2`.

## Components

### Buttons
Contidos e técnicos: rótulo em mono caixa alta, acendem no hover.
- **Shape:** cantos levemente aparados (4 px), altura mínima de 44 px, 20 px de respiro lateral, 10 px entre rótulo e ícone Lucide de 16 px.
- **Âmbar (ação principal):** fundo âmbar com texto quase preto (`#1a1206`), aura âmbar no hover. Um por tela: "Falar sobre um projeto" na capa (seta depois do rótulo) e "Escrever e-mail" no contato (envelope antes).
- **Fantasma (ação secundária):** fundo noite a 60%, texto claro, borda de 1 px em fósforo. Fica ao lado do âmbar: "Ver projetos" na capa e "Copiar e-mail" no contato, que troca para "E-mail copiado" com um visto por 2,4 s.
- **Hover / Focus:** o fantasma vai para o brilho, com fundo ciano a 12% e brilho de hover; foco com contorno de 1 px em brilho, deslocado 2 px. Transições de 0,2 s.
- **Largura:** os botões da capa ocupam a largura toda abaixo de 600 px; os do contato, até 768 px.

### Links
- **Link de ação:** mono 13 px, peso 600, sem caixa alta, altura de toque de 44 px, ícone de 15 px. O secundário fica em texto secundário e clareia no hover (repositório, canais do contato, com o ícone da marca antes e a seta diagonal depois); o primário fica em fósforo e acende para o brilho com aura (site do projeto, "Falar sobre um projeto" depois das etapas).
- **Links de projeto:** em linha, 28 px entre eles.

### Chips (barra de status)
Uma barra estilo tmux sob a capa, que diz o estado da casa.
- **Style:** faixa translúcida (superfície a 85%), borda e divisórias de 1 px no fio de fósforo, cantos de 4 px, mono de 12 px. Cada segmento tem 6 × 12 px de respiro (9 px laterais acima de 1100 px). 56 px acima dela (28 px até 768 px).
- **State:** o segmento `@luucasviana` não tem fundo: é texto no verde de processo, como o usuário do prompt. Os segmentos das gatas (`[Mia] caçando bugs`, `[Callie] dormindo`) ficam em texto secundário. Abaixo de 1100 px o segmento do usuário sai.

### Janela de projeto (`.t-shot`)
A única caixa das seções: uma janela opaca com a tela de um projeto.
- **Estrutura:** corpo em superfície, borda de 1 px, 4 px de raio, conteúdo recortado. Barra de 30 px em superfície elevada com divisória inferior, três pontos quadrados de 6 px e o endereço ou nome da tela em mono de 12 px apagado (`ecoaai · página inicial`).
- **Ampliar:** a imagem inteira é um botão (`cursor: zoom-in`). No canto inferior direito, a dica "ampliar" (ícone de 13 px, mono de 12 px, fundo noite a 90%, borda e raio do tema) aparece no hover ou foco e fica sempre visível em telas sem hover. Com o botão em hover ou foco, a janela inteira ganha borda em fósforo e brilho de janela.
- **Visualizador:** o botão abre um `<dialog>` nativo (Esc, o X de 44 px ou um clique fora fecham), com a tela inteira em 16:10 mais a barra de 44 px cabendo na altura da tela: largura `min(1440px, 100vw − 32px, (100dvh − 80px) × 1,6)`. Fundo da página a 95% (`rgba(5, 8, 11, 0.95)`), brilho do visualizador em vez de sombra, entrada com fade de 0,2 s e a página atrás sem rolagem. Até 768 px a imagem tem 900 px de largura e rola para os lados dentro do painel.
- **Rascunho de e-mail:** a mesma janela, sem imagem, no contato: `~/rascunho.eml` com `para:` e `assunto:` (chaves apagadas), os campos que o e-mail deve responder (em violeta) e um cursor de bloco piscando. Corpo em mono de 13 px com 20 × 24 px de respiro. É decorativo (`aria-hidden`) e só aparece a partir de 1200 px.

### Projeto
Cada projeto é um item da lista, separado por fio de fósforo: nome em title, resumo em body large na cor de texto, destaques com marcador quadrado em fósforo, ficha de dados, links e, ao lado (ou acima, abaixo de 1200 px), a janela de projeto.

### Ficha de dados (`.t-meta`)
O terminal imprimindo dados: linhas `chave valor` em mono de 13 px, chave em apagado numa coluna de 10ch, valor em texto secundário, 12 px entre elas e 6 px entre linhas. Nos projetos: `tipo`, `stack` (separada por `·`) e `status`, com um ponto quadrado de 7 px antes (verde aceso quando o projeto está no ar, apagado quando não).

### Serviços
Lista em coluna de leitura, itens separados por fio de fósforo com 24 px de respiro: título em subhead, descrição em body large e, embaixo, a linha "visto em" em mono apagado, com os nomes dos projetos como links em fósforo sublinhados (sublinhado a 40%, cheio no hover) que levam ao projeto na página. Depois da lista, a linha `ferramentas` em mono, com a chave apagada.

### Etapas do processo
Lista numerada: um quadrado de 40 px com o número em dois dígitos (`01`) em mono 600 no brilho, fundo superfície, borda ciano a 35% e brilho de etapa; ao lado, título em step title e texto em body. Um fio de 1 px liga cada número ao seguinte, com 40 px entre as etapas. Depois da última, o convite (`.t-next`): uma frase em body e o link primário "Falar sobre um projeto", alinhados ao texto das etapas (60 px de recuo), 32 px abaixo.

### Depoimentos
Seção opcional entre o processo e o contato: só existe quando há ao menos um depoimento real no conteúdo. Na coluna de leitura, citações em Geist de 21 px (entrelinha 1,5) na cor de texto, 40 px entre elas, e a autoria (`nome · papel`) em mono de 13 px apagado.

### Contato
O título é a pergunta, o texto pede um e-mail curto, e a ação vem em dois botões (âmbar "Escrever e-mail", fantasma "Copiar e-mail"), com o endereço em mono apagado logo abaixo (selecionável de uma vez e anunciado quando copiado). Um fio separa os canais alternativos (WhatsApp, LinkedIn, Instagram) em links secundários. À direita, a partir de 1200 px, o rascunho de e-mail. A página fecha com o rodapé: fio de fósforo, 96 px acima (64 px até 768 px), mono de 12 px apagado com `logout — sessão encerrada.`, o crédito e um cursor piscando.

### Navigation (dock)
- **Desktop:** coluna fixa de 72 px, a 24 px das bordas de cima, de baixo e da esquerda, sólida em superfície, sem desfoque. No topo a marca `LV_` em VT323 de 30 px, com o sublinhado piscando em fósforo. No meio, quatro ícones Lucide (18 px, traço 1,75) em alvos de 48 px, apagados em repouso: início, projetos, serviços, contato. Embaixo, só o botão de movimento (44 px). Seções sem item próprio acendem o item a que pertencem (o processo acende serviços).
- **Estados:** hover clareia o ícone e acende o fundo a 8%; ativo fica em fósforo, fundo a 10%, com uma barra de 2 px acesa à esquerda. O ativo é a última seção cujo topo passou de 40% da tela. A dica é o comando (`cd projetos`) em mono de 11 px caixa alta, no brilho, sobre superfície elevada; desliza 4 px ao aparecer.
- **Botão de movimento:** quando pressionado, fica âmbar com borda âmbar a 35%.
- **Celular (até 768 px):** barra inferior de 64 px, a 16 px das bordas; marca e dicas somem; a barra do item ativo passa para baixo do ícone. O botão de movimento fica separado por uma divisória. A faixa em degradê de 112 px esconde a página que rola por trás.

### Prompt e cabeçalho de seção
Cada seção abre com a linha `@luucasviana:~$ comando` (usuário em verde de processo, `~` em violeta, `$` e comando em texto secundário) e, embaixo, o título humano em headline. O comando é digitado (40 ms por caractere, em passos) quando a seção entra na tela, seguido de um cursor em brilho piscando a 1 s. O cabeçalho tem 40 px de respiro até o conteúdo; quando há linha de abertura, ela sobe 16 px para ficar a 24 px do título e deixa 56 px até o conteúdo (40 px até 768 px). O comando precisa ser plausível no terminal (`ls projetos/`, `cat servicos.md`, `cat processo.md`, `cat depoimentos.txt`, `./contato.sh`); não é rótulo de categoria.

### A cena da capa (componente assinatura)
- **Monitor esquerdo, espelho:** mede o layout real da página no DOM e desenha uma miniatura em wireframe que rola junto com o visitante, com barra de navegador, o próprio quarto (os dois monitores incluídos) e o cursor do mouse do visitante. Texto grande (nome, títulos de seção) é desenhado de verdade; linhas menores viram barras.
- **Monitor direito, editor:** digita o trecho de código da seção que está na faixa central da tela, em JetBrains Mono de 9 px, com as cores de sintaxe da paleta (violeta, brilho, âmbar, verde, apagado) sobre fundo de editor. Parado na capa, reescreve o final depois de 9 s.
- **Bug e letreiro:** o bug corre em arrancadas curtas para longe da Mia e volta (11 s), vira de lado na volta e tem brilho verde próprio no chão (2,4 s). O letreiro `</>` falha raramente (ciclo de 17 s, alguns quadros apagado).
- **Economia:** espelho e editor param quando a cena sai da tela, quando a aba fica oculta ou enquanto o boot cobre a página.

### Boot
Na primeira visita da sessão, só em `/` e só com movimento completo: tela preta com três linhas `[ OK ]` em mono de 14 px (450 ms entre elas), uma dica para pular e o acender de um CRT (0,3 s). Dura 2,5 s e qualquer tecla, clique ou toque encerra. A digitação da capa espera o boot terminar.

### Movimento
O modo de movimento é decidido antes da primeira pintura, em `html[data-motion]`: `reduced` quando o sistema pede `prefers-reduced-motion` ou quando o visitante ligou o botão do dock (guardado no navegador). Com `reduced`, toda animação e transição dentro do tema é anulada, o boot não aparece, as seções não esperam a revelação e o editor mostra o código inteiro, parado. A revelação das seções (opacidade e 16 px de subida em 0,4 s) só esconde conteúdo quando o modo é `full`, e dispara assim que o topo da seção entra nos 85% de baixo da tela; sem JavaScript, tudo já está lá. No celular o nome entra com um fade em vez de ser digitado, para não deslocar o layout.

## Do's and Don'ts

### Do:
- **Do** ler cada cor e fonte dos tokens do tema (`--t-*` em `.term`); o tema é escopado em `.term`.
- **Do** manter a coluna de texto da capa em no mínimo 420 px a partir de 1100 px e 360 px abaixo; se faltar espaço, encolha o quarto.
- **Do** manter todo texto corrido das seções em `--t-read`; o que precisar ir para a direita entra numa janela opaca (`.t-shot`) com 20 px de vão, cobrindo o monitor com a moldura.
- **Do** empilhar abaixo de 1200 px, com a tela antes do texto.
- **Do** posicionar qualquer elemento novo da cena em pixels do quadro de 1536×1024, convertidos para porcentagem.
- **Do** abrir cada seção com um prompt de comando plausível e um título humano em VT323.
- **Do** usar o botão âmbar só para a ação principal, um por tela, com o fantasma ao lado para a secundária.
- **Do** imprimir dados (tipo, stack, status) como ficha `chave valor` em mono, não como selos ou etiquetas.
- **Do** fazer toda animação nova parar com `html[data-motion="reduced"]` e não esconder conteúdo fora do modo `full`.
- **Do** manter alvos de toque de no mínimo 44 px e foco visível de 1 px em brilho.
- **Do** usar ícones Lucide (traço 1,75 no dock) ou SVG de marca; símbolos de texto só como texto de terminal (`$`, `~`, `[ OK ]`, o cursor `▍`).

### Don't:
- **Don't** usar raio diferente de 4 px nem sombra escura deslocada; elevação é brilho.
- **Don't** usar âmbar, violeta ou verde como fundo de bloco ou cor de tema de seção; o âmbar só preenche o botão principal.
- **Don't** pôr texto sobre os monitores, as gatas ou o Lucas; texto só sobre a parede escura, dentro da coluna de leitura ou sobre superfícies do tema.
- **Don't** embrulhar o texto das seções em cartões ou janelas; a janela é para telas e para o rascunho, não para parágrafos.
- **Don't** escrever parágrafos em VT323 ou em mono; leitura corrida é Geist.
- **Don't** criar movimento que continue com `html[data-motion="reduced"]` ou que rode com a cena fora da tela.
- **Don't** criar variante de tema claro; o portfólio é sempre noite.
