# Portfólio de Lucas Viana

Site em [luucasviana.com.br](https://luucasviana.com.br). Uma página só, feita de lâminas que torcem: de frente aparece a interface de cada projeto, no verso aparece a estrutura dela.

## Rodar

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # versão de produção
npm run lint
npm test        # o motor das lâminas e as regras do contato
node scripts/ds-check.mjs   # regras do design system
```

## Editar o conteúdo

Os projetos (frase, link, cores e imagem), a frase sobre o Lucas e o e-mail ficam em [`src/portfolio/conteudo.ts`](src/portfolio/conteudo.ts). Os textos de botão, do contato e das páginas de erro ficam no componente de cada um.

Para incluir um projeto:

1. Monte duas imagens do mesmo tamanho e com o mesmo enquadramento: a tela pronta (`frente`) e o traço da estrutura (`verso`). Os dois lados precisam se encaixar ponto a ponto.
2. Exporte cada uma em WebP com fundo transparente para `public/projetos`: duas larguras da montagem (`arquivo-frente-1120.webp` e `arquivo-frente-2200.webp`) e, para o celular em pé, as duas peças separadas (`arquivo-frente-grande.webp`, com 1290 px de largura, e `arquivo-frente-pequena.webp`, com 640 px). O Camarote tem ainda a luz do farol numa imagem à parte (`-feixe`), porque ela atravessa a tela.
3. Acrescente o projeto em `PROJETOS` e o `id` dele no grupo certo de `GRUPOS`. A ordem das duas listas é a ordem das cenas.
4. Meça o nome em `em` nas duas letras (larga e estreita) e preencha `ems` (largura da tinta) e `recuo` (folga antes da primeira letra): é o que faz o nome ir de margem a margem.
5. Escolha `foto` (de que lado a imagem fica na tela larga) e `forma` (o jeito de a cena virar). Forma nova se desenha em `src/portfolio/motor/formas.ts`.

## Como funciona

A página é HTML comum. O palco fica fixo, a rolagem escolhe a cena e um canvas WebGL2 por cima desenha só as lâminas que estão em movimento. Quando elas param, quem aparece é o HTML, com links e campo de verdade.

| Arquivo | Papel |
|---|---|
| `src/portfolio/cenas/` | O HTML de cada cena, com os dois lados |
| `src/portfolio/motor/palco.ts` | Rolagem, mouse, toque, teclado, menu e troca de cena. A força do mouse e do clique se ajusta aqui (`forca`) |
| `src/portfolio/motor/fita.ts` | A física: cada lâmina é uma fita de nós ligados por molas |
| `src/portfolio/motor/formas.ts` | Em que ordem as lâminas viram: o gesto de cada projeto e a onda do clique e do arrasto |
| `src/portfolio/motor/pintor.ts` | Redesenha um lado da cena num canvas, medindo o HTML |
| `src/portfolio/motor/fotos.ts` | Abre as imagens num worker, para a animação não travar |
| `src/portfolio/motor/tela.ts` | WebGL2: texturas e desenho |
| `src/portfolio/motor/tinta.ts` | O shader, que também é o texto do verso da capa |
| `src/portfolio/enviaRecado.ts` | Manda a mensagem do contato por e-mail, no servidor. As regras dos campos ficam em `recado.ts` |
| `src/components/ui/` | Componentes base e o catálogo deles |

Com movimento reduzido, sem WebGL2, sem JavaScript ou com zoom de 400%, a mesma página vira uma lista comum. É também a lista que sai na impressão, uma cena por folha.

No celular, quem só abre o site baixa as imagens das duas primeiras cenas. As outras vêm quando a pessoa troca de cena ou abre o menu.

## Envio do contato

O formulário manda a mensagem pelo [Resend](https://resend.com) para o e-mail que está em `CONTATO`. Quem responde o e-mail já escreve para o visitante. Passam 10 mensagens por dia, no máximo 2 da mesma pessoa. Sem a chave, o envio falha, a página avisa e oferece o endereço.

| Variável | Para quê |
|---|---|
| `RESEND_API_KEY` | Obrigatória. Chave criada no painel do Resend |
| `EMAIL_FROM` | Endereço do remetente, num domínio verificado no Resend. Exemplo: `contato@luucasviana.com.br`. O nome que aparece é sempre "Contato pelo Portfólio" |

Sem `EMAIL_FROM`, o remetente é o de teste do Resend, que só entrega no e-mail do dono da conta. Então, ou a conta é a do mesmo e-mail de `CONTATO`, ou um domínio está verificado.

Para testar no computador, as variáveis vão no `.env.local`, que não entra no git. No site, em Settings, Environment Variables, no projeto da Vercel.

## Publicar

A Vercel publica a branch `main` a cada push.
