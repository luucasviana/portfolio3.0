# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pessoas que recebem o link do portfólio (LinkedIn, Instagram, WhatsApp) e querem ver, em pouco tempo, o que o Lucas constrói: quem quer contratar um projeto, quem avalia o trabalho dele e quem quer usar um dos produtos.

## Product Purpose

Portfólio pessoal de Lucas Viana em luucasviana.com.br. Existe para apresentar os projetos dele, com a melhor imagem de cada um e o link para acessar. Sucesso é a pessoa abrir um projeto ou mandar uma mensagem.

## Positioning

Desenvolvedor com especialidade em UI, UX e inteligência artificial. A mesma pessoa desenha a interface e escreve o que fica por trás dela. O site prova isso mostrando os dois lados de cada produto.

## Operating Context

- A página inicial tem uma tela por cena, nesta ordem: capa, sete projetos e contato.
- Cada projeto tem também a própria página, em `/projetos/<id>`, com mais texto, para o Google mostrar um por um. O "Saiba mais" da cena leva até ela.
- Os projetos são separados por tipo: cinco produtos web, um widget (Camarote) e um programa de jogo (Comparsa).
- O texto, o link e as cores de cada projeto ficam em `src/portfolio/conteudo.ts`, e as imagens em `public/projetos`. Os textos de botão, do contato e das páginas de erro ficam no componente de cada um.
- O link é muito compartilhado em redes e aplicativos de mensagem, então a prévia de compartilhamento importa.
- Visitas chegam por computador, tablet e celular.

## Capabilities and Constraints

- Página estática em Next.js 16 e React 19, publicada na Vercel. Sem banco e sem painel. A única parte que roda no servidor é o envio do contato.
- O contato é só por e-mail. O formulário pede e-mail, assunto e mensagem e envia do próprio site; se o envio falhar, o texto fica na tela e um link abre o programa de e-mail com tudo preenchido. O WhatsApp saiu a pedido do Lucas (28/12/2026).
- Repositório privado não ganha link: quem visita veria uma página de erro. Hoje só Camarote e Comparsa apontam para o GitHub.
- O Ecoaai ainda não está no ar e aparece como "Em desenvolvimento". O domínio ecoaai.com.br pertence a outra pessoa: não usar.
- O mockup de notebook e celular veio de um arquivo comprado. Só as imagens montadas entram no repositório, nunca o arquivo original.

## Brand Commitments

- Nome: Lucas Viana.
- Conceito (dezembro de 2026): "Desenho a frente. Programo o verso." A página é feita de lâminas que torcem como fita. De frente, a interface pronta; no verso, a estrutura dela e as tecnologias.
- O texto sobre o Lucas é uma frase só. O espaço é dos projetos.
- Cada projeto usa a cor que já é dele. O LP Sneakers é a exceção: fica em vermelho para não repetir o amarelo do SofáIPTV.

## Evidence on Hand

- Sete projetos com telas reais, capturadas deles rodando: AdotePet, SofáIPTV, Ecoaai, Na Meta, LP Sneakers (Franca Sneakers), Camarote e Comparsa.
- No Ecoaai e no Na Meta, os nomes, os posts e os valores que aparecem nas telas são dados de exemplo.
- No SofáIPTV, as capas de "Continuar assistindo" são ilustrações feitas para o portfólio. O site de demonstração usa pôsteres de verdade, que não podem ser republicados aqui.
- Não há depoimentos nem números de resultado. Não inventar nenhum deles.

## Product Principles

1. O projeto aparece antes da explicação: imagem grande, uma frase e o link.
2. O efeito serve ao conceito. A lâmina vira para mostrar o outro lado, não para enfeitar.
3. O texto continua legível e o botão continua clicável em qualquer momento da animação.
4. O conteúdo dos projetos vive num único arquivo, fácil de editar sem tocar no layout.

## Accessibility & Inclusion

- Contraste WCAG AA no texto.
- Com movimento reduzido, sem WebGL, sem JavaScript ou com zoom de 400%, a página vira uma lista comum com o mesmo conteúdo.
- Leitor de tela ouve o nome da cena e do lado que apareceram, e só o lado que está à vista.
- Navegação completa por teclado, com foco visível.
- Responsivo em computador, tablet e celular, sem rolagem horizontal e com alvos de toque de pelo menos 44 px.
