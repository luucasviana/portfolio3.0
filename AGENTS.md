<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Design system (método DS-first)

- A interface sai de `src/components/ui/` e dos tokens do `@theme` em `src/app/globals.css`. Antes de escrever qualquer tela ou componente, leia `src/components/ui/README.md` (regras e catálogo).
- Proibido fora de `ui/`: `<button>`, `<input>`, `<select>` e `<textarea>` nativos. Proibido em qualquer lugar: `text-[Npx]`, cor de paleta crua (`bg-red-500`, `text-[#fff]`) e `z-N` em elemento `fixed`.
- Faltou componente ou variante: crie ou estenda em `ui/` no mesmo commit e rode `node scripts/ds-check.mjs --catalog`. Segunda repetição do mesmo padrão vira componente.
- Toda mudança de interface fecha com `node scripts/ds-check.mjs` verde.

## Lâminas

- O HTML é a verdade. O canvas só desenha lâmina em movimento, e copia o HTML medindo os elementos (`src/portfolio/motor/pintor.ts`).
- Estilo novo numa cena (sombra, máscara, gradiente, transformação) só aparece no canvas se o `pintor.ts` souber desenhar. Sem isso, o elemento muda de cara quando a lâmina para.
- Elemento com fundo ou borda leva `data-caixa`. Área clicável leva `data-calmo`.
- As cores e os textos de cada projeto ficam em `src/portfolio/conteudo.ts`, e em nenhum outro lugar.
- Os cortes de tela (deitada, em pé, duas peças) se repetem em `portfolio.css`, em `ehDeitada` (`motor/fita.ts`) e em `DUAS_PECAS` (`ui/Imagem.tsx`), e precisam ser iguais.
- Medida dentro da cena usa `cqw` e `var(--a)`, e não `vw` e `svh`: na lista há a barra de rolagem ao lado e uma altura mínima.
- Toda mudança vale para os dois modos: `palco` e `lista` (movimento reduzido, sem WebGL2 ou sem JavaScript).
