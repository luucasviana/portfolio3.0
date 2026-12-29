---
name: Lucas Viana, portfólio
description: Uma página feita de lâminas que torcem. A frente mostra a interface, o verso mostra a estrutura.
colors:
  porcelana: "#eceef1"
  nanquim: "#0f1013"
  breu: "#0b0c10"
  adotepet: "#5b1fb4"
  sofaiptv: "#ffae0d"
  ecoaai: "#f3e4d6"
  na-meta: "#2465c8"
  lp-sneakers: "#c9291a"
  camarote: "#0d4a63"
  comparsa: "#cbf734"
typography:
  lema:
    fontFamily: "Google Sans Flex, Segoe UI, sans-serif"
    fontSize: "min(7.7cqw, 8.6cqw - 14px, 14.8svh, 17svh - 21px)"
    fontWeight: 640
    lineHeight: 0.94
    letterSpacing: "-0.05em"
  nome:
    fontFamily: "Google Sans Flex, Segoe UI, sans-serif"
    fontSize: "calc((100cqw - 2 * margem) / largura do nome em em)"
    fontWeight: 640
    lineHeight: 0.86
    letterSpacing: "-0.05em"
  corpo:
    fontFamily: "Google Sans Flex, Segoe UI, sans-serif"
    fontSize: "clamp(1.0625rem, 0.92rem + 0.42vw, 1.75rem)"
    fontWeight: 420
    lineHeight: 1.4
  rotulo:
    fontFamily: "Google Sans Flex, Segoe UI, sans-serif"
    fontSize: "clamp(0.9375rem, 0.75rem + 0.2vw, 1.125rem)"
    fontWeight: 420
  verso:
    fontFamily: "Google Sans Code, ui-monospace, monospace"
    fontSize: "clamp(1.0625rem, 0.92rem + 0.42vw, 1.75rem)"
    fontWeight: 420
    lineHeight: 1.4
rounded:
  base: "2px"
spacing:
  margem: "clamp(20px, 3cqw, 64px)"
  topo: "80px"
  rodape: "40px"
  lamina: "18px a 30px, largura da tela / 55"
components:
  botao-cheio:
    backgroundColor: "acento da cena"
    textColor: "fundo da cena"
    rounded: "{rounded.base}"
    padding: "0 22px"
    height: "52px"
  botao-contorno:
    backgroundColor: "transparent"
    textColor: "tinta da cena"
    rounded: "{rounded.base}"
    padding: "0 22px"
    height: "52px"
  botao-texto:
    backgroundColor: "transparent"
    height: "44px"
  campo:
    backgroundColor: "transparent"
    textColor: "tinta da cena"
    rounded: "0px"
    padding: "0 18px"
    height: "56px"
---

# Design System: Lucas Viana, portfólio

## Overview

**"Desenho a frente. Programo o verso."** A tela inteira é uma persiana de lâminas verticais que torcem como fita de cetim. De frente aparece o produto pronto. Quando a lâmina vira, aparece o outro lado: o traço da interface e as tecnologias. O efeito é a própria explicação do que o Lucas faz, por isso o texto pode ser curto.

Uma tela por cena, sem cartões, sem seções empilhadas. O nome do projeto ocupa a largura toda e a imagem sobe até cobrir o pé das letras.

## Colors

Cada cena tem uma cor só, tirada do próprio produto, e ela ocupa a tela inteira. A capa e o contato são neutros (porcelana e nanquim) para os projetos serem a cor da página.

- Cada lado da cena define quatro cores: `fundo`, `tinta` (texto), `apoio` (texto secundário) e `acento` (botões e linhas). Os valores estão em `src/portfolio/conteudo.ts`.
- O verso é sempre breu, com a cor do produto no traço.
- O LP Sneakers é a exceção: o produto é preto e dourado, e o dourado se confundiria com o SofáIPTV. A cena dele é vermelha, que deixa o tênis em destaque.
- Projetos vizinhos não repetem cor: a ordem em `PROJETOS` alterna tons quentes e frios.
- **Regra da cor que nasce do movimento.** Azul, violeta, coral e âmbar só existem no reflexo de uma lâmina torcendo. Nunca entram em texto, botão ou fundo parado. A prancheta da capa é a única que as mostra lisas, como amostra, e ela mesma só aparece em movimento.

## Typography

Uma família, dois papéis. Google Sans Flex na frente, Google Sans Code no verso.

- **A largura da letra acompanha a tela.** Tela deitada usa a letra larga (`extra-expanded`), tela em pé usa a estreita (`condensed`). O nome enche a largura nos dois casos.
- Na estreita, o espaço entre as letras é de -0.02em, sem ajuste entre pares. Mais apertado, "fá" e "TV" viram uma peça só.
- No verso, o nome vira só contorno, com 3 px de traço.
- Texto corrido com no máximo 25 em de largura.
- Os títulos têm um arquivo de fonte só deles (`src/app/fontes/titulos.woff2`, 32 KB), que chega junto com a página: com a letra reserva, encolheriam e saltariam para o lugar. O arquivo entra como duas famílias, `--font-larga` e `--font-alta`, cada uma presa numa largura: o canvas do Safari ignora `font-stretch` e desenharia os títulos na largura normal.

## Layout

- **Três arranjos.** Deitada: 560 px ou mais de largura e proporção de 5/4 para cima. Em pé: o resto. Duas peças: até 559 px de largura ou proporção de 5/8 para baixo, ou seja, celular e monitor em pé. A meia tela do Windows (960x945) é em pé.
- Cena de tela cheia. No computador e no tablet, o nome ocupa o alto e a imagem sobe até cobrir o pé dele: uns 17% do tamanho da letra, ou mais nas telas baixas. Onde a largura não deixa a imagem crescer até lá, ela sobe e o espaço que sobra fica embaixo.
- **O "p" do Comparsa fica inteiro**, senão o nome vira outro. Na tela larga, a janela acaba antes dele e a janela estreita do programa desce da perna dele até o pé da tela. No tablet, ele pisa na janela. Na meia tela do Windows, também, e a estreita fica ao lado dela. No celular, ela se solta dele. Na deitada e baixa, ela começa depois dele.
- **A imagem troca de lado.** À direita, frase e botões ficam embaixo, à esquerda. À esquerda (Na Meta, SofáIPTV e Comparsa), eles sobem para a direita. O Camarote fica no meio, com o facho do farol atravessando a tela.
- Em tela larga e baixa, como a do notebook comum, o aparelho cobre mais do nome e desce até o pé, entre os botões e o nome da próxima cena. Sem isso, ele encolhe.
- Celular e monitor em pé: nome, a tela grande passando da borda, a pequena na frente dela, frase e botões. Aqui a imagem não toca no nome: entre o pé das letras e a tela grande fica um respiro de 20 px, ou 5% da largura (`--desce`). No Comparsa ele é maior, para a janela da frente não cortar um botão ao meio, e no Camarote é menor, por causa das barrinhas. O que passa da borda é o fim das palavras da tela grande, nunca o começo. No LP Sneakers, o celular da frente cobre o título inteiro do notebook ou, no aparelho alto, deixa a primeira linha inteira: metade de palavra ao lado dele parece defeito. A montagem vem em duas peças (`-grande` e `-pequena`) para encher a altura que sobrar. Os alvos de toque ficam na parte de baixo.
- No canto inferior direito ficam o nome da próxima cena e uma seta, sobre a página lisa. Com o mouse em cima, as lâminas logo acima se inclinam de leve; a página só vira no clique, a partir dali. No celular fica só a seta, menos na capa, que diz "Ver projetos". Nenhum aparelho passa por trás do nome.
- A capa e o contato são cortados por uma costura de lâminas entre os dois lados. Ela descansa onde não encosta em nenhum texto e, na capa, passa por baixo do cabeçalho: tudo medido na própria página (`medeCosturas`). No contato, sobe pelo vão entre duas palavras do cabeçalho. Em tela baixa, a torção da capa encolhe para caber entre as duas frases.
- **Atrás de cada lado da capa está o outro.** Atrás do branco, o código que desenha esta página. Atrás do preto, a prancheta: "Programo o verso." em traço, com os pontos de verdade da fonte, as guias, as quatro cores e o que a lâmina faz em cada gesto. Ela fica no mesmo lugar da frase pronta, aparece na abertura e volta quando alguém arrasta o preto. Nada dela pode passar da costura em repouso.
- No contato, a costura balança sem nunca cobrir o formulário nem o código. Cada campo ocupa uma linha do código; em celular baixo, na meia tela, deitado ou janela estreita fica só a chamada (`enviar("…")`), e onde nem ela cabe o código sai.
- No celular, o conteúdo cabe na altura com a barra do navegador aberta. O fundo ocupa a altura maior.

## Elevation & Depth

Sem sombra de interface. A profundidade vem das lâminas: luz do alto à esquerda, brilho na torção e sombra leve nas vizinhas. A sombra dos aparelhos já está na imagem.

## Shapes

Cantos de 2 px nos botões e retos nos campos, que se encostam. Nada de pílula nem de cartão arredondado. As curvas da página são as das lâminas.

## Components

O catálogo está em `src/components/ui/README.md`.

- **Botao**: `cheio` é a ação principal da cena, `contorno` a secundária, `texto` as que vivem dentro de uma linha (o menu do cabeçalho e o endereço do contato). Ao passar o mouse, a cor fecha em tiras. Enquanto uma onda passa, ele volta ao repouso. O contorno do foco tem a cor do texto da cena, porque a do botão cheio é a do fundo.
- **Palavra**: palavra do cabeçalho que vira em tiras quando o mouse passa.
- **Campo**: de uma linha ou de várias, com o rótulo sempre visível à esquerda, na mesma linha de base do texto. Encostados, os campos dividem a borda e formam uma ficha, como o cabeçalho de uma carta. O de várias linhas mostra só linhas inteiras. No foco, a borda passa de 1,5 px para 3 px.
- **Isca**: campo que ninguém vê e só robô preenche.
- **Copiavel**: texto que se copia com um clique. Hoje, só o e-mail. Se o navegador negar a cópia, o texto fica selecionado.
- **Elo**: link curto com uma seta, na linha de um texto. É o "Saiba mais" das cenas. Não tem sublinhado parado, porque o canvas não o desenha.
- **ImagemInteira**: a montagem do projeto fora do palco, sem se separar em duas peças.
- **Página de projeto** (`src/portfolio/PaginaProjeto.tsx`): rolagem comum, sem lâminas. A frente em cima, na cor do projeto, e o verso embaixo, em breu, separados pelo corte em diagonal da lista. As imagens de compartilhamento, em `public/projetos/compartilhar`, são fotos do alto dela em 1200x630.
- **PaginaSimples**: título, frase e uma saída, para a 404 e os erros.
- **Cabeçalho**: fica acima das lâminas, e cada pedaço de palavra assume a cor da lâmina que está passando embaixo dele. Na lista, acompanha a rolagem na cor da cena.
- **Índice**: os sete projetos em três grupos (produtos web, widget, programa de jogo). Em tela estreita, ele se abre com as próprias lâminas: elas viram para o breu de cima para baixo e os nomes aparecem ali.

### Movimento

- **O mouse passa como a mão numa persiana.** A lâmina só inclina, nunca vira: devagar quase não mexe, depressa balança e assenta em meio segundo. Em cima de frase e etiqueta ela fica praticamente parada, para a leitura não sofrer.
- Clicar no fundo é a batida: uma onda que inclina as lâminas e perde força em 360 px.
- **Clicar e arrastar puxa a persiana.** As lâminas viram por onde a mão passa e o rastro fica aberto até soltar. Se o arrasto passou de meia tela (ou chegou quase à borda, quando havia menos que isso à frente da mão), a cena se abre dali e o rastro entra na abertura; se não, tudo volta. Na capa, o arrasto troca um lado pelo outro e, ao soltar, tudo volta: ali não há cena para abrir. No toque, quem faz isso é o dedo andando de lado.
- Por causa do arrasto, o texto do palco não se seleciona com o mouse. Nos campos e no modo lista, sim.
- Sem arrasto, nenhuma lâmina se mexe em cima de botão, link ou campo em uso.
- Um gesto, uma cena: um giro da roda, por mais dentes que tenha, um movimento no touchpad, uma tecla, um arrasto do dedo. Quem continua girando segue adiante, sempre uma por vez.
- Um clique na imagem também vira a cena. O que nasce da mão (clique e arrasto) se abre em círculo a partir dela, igual em todos os projetos.
- **No botão "Ver o verso", cada projeto vira do jeito dele**, tirado do que o produto faz. O mesmo gesto passa rápido uma vez, quando a cena chega, a não ser que a pessoa já a tenha virado (`src/portfolio/motor/formas.ts`).
- Escrever no contato balança de leve o título, empurra a costura e aparece no verso, no código da mensagem.
- O botão de enviar conta o que acontece: Enviar, Enviando (o ícone vira como uma lâmina), Enviada ou Tentar de novo. Quando a mensagem chega, uma onda sai do botão e atravessa a costura para o verso, onde o código ganha `// entregue`. O aviso do que falta fica ao lado do botão, e o foco vai para o campo.
- Com a página ampliada com dois dedos, o dedo só anda por ela: nenhuma lâmina vira.
- Parada, a página descansa: num projeto, o desenho para uns três segundos depois do último gesto. A costura da capa e a do contato ainda respiram por uns quinze.
- Com movimento reduzido, nada disso acontece: a página é uma lista. Ligar a preferência com a página aberta já basta.

| Projeto | Gesto | Por quê |
|---|---|---|
| AdotePet | uma pegada, a almofada e depois os dedos | os pets |
| SofáIPTV | a linha de luz de uma TV ligando | a TV da sala |
| Ecoaai | três ondas que se afastam | o eco do nome |
| Na Meta | barras que sobem | o ranking do desafio |
| LP Sneakers | duas pisadas | o tênis |
| Camarote | a luz que sai da lâmpada, primeiro pelo facho | o farol da barrinha |
| Comparsa | uma onda de voz | o tradutor de voz |

## Do's and Don'ts

### Do:

- Use a tela real do produto, em alta resolução.
- Monte frente e verso com o mesmo enquadramento.
- No verso, desenhe em traço o que a tela tem de mais característico (o tênis, os bichos, as capas, o ranking). Caixa vazia no lugar da imagem não conta como verso.
- Na imagem do verso, letra em contorno só nos títulos grandes. Abaixo de uns 20 px na tela, o contorno embola: use a letra cheia, no mesmo lugar da frente.
- Confira as duas larguras de letra ao mudar um nome.
- Confira os dois modos, com e sem lâminas.

### Don't:

- Não use gradiente, brilho ou vidro como enfeite de fundo.
- Não ponha selo, contador, estatística ou depoimento sem prova.
- Não anime texto por conta própria: quem se move é a lâmina.
- Não aumente a força do mouse sem conferir a leitura: o efeito é um toque, não o assunto.
- Não ponha link para repositório privado.
