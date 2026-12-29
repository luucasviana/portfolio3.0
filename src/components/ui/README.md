# Design system

Fonte única dos componentes de interface deste projeto. Tela não desenha botão, campo, selo, estado vazio nem painel: importa daqui.

## Regras

1. Tela e componente de feature só usam o que está nesta pasta e os tokens do `@theme` de `globals.css`.
2. Não achou o que precisa? Estenda um componente daqui (variante ou prop) ou crie um novo aqui, no mesmo commit da tela. Nunca `<button>`, `<input>`, `<select>` ou `<textarea>` soltos na tela.
3. Na segunda vez que o mesmo conjunto de classes aparece, ele vira componente ou variante aqui. `node scripts/ds-check.mjs --report` lista os repetidos.
4. Tamanho de fonte, cor e camada global são tokens. Valor novo entra no `@theme`, com nome, e não na tela.
5. Um conceito, um componente. Antes de criar, procure no catálogo abaixo um que já faça o papel.
6. Exceção legítima leva `ds-allow: <regra> <motivo>` na linha de cima. Sem motivo, a conferência falha.

## O que vale para todos

- **Cor**: nenhum componente tem cor própria. Eles usam `--fundo`, `--tinta`, `--apoio` e `--acento`, que a cena define para cada lado. O mesmo botão serve na frente e no verso.
- **`data-caixa`**: marca o elemento que tem fundo ou borda, para o canvas das lâminas saber desenhar.
- **`data-calmo`**: nenhuma lâmina vira embaixo do mouse enquanto ele está sobre o elemento.
- **Toque**: altura mínima de 44 px. Botões de cena têm 52 px.
- **Foco**: contorno de 2 px. No campo, a borda engrossa, porque o canvas também desenha a borda.

## Como conferir

```bash
node scripts/ds-check.mjs            # confere as regras; tem de sair com limite zero
node scripts/ds-check.mjs --catalog  # regrava o catálogo abaixo depois de criar ou remover componente
node scripts/ds-check.mjs --report docs/design-system-audit.md
```

## Catálogo

<!-- ds-catalog:start (gerado por ds-check --catalog; não edite à mão) -->

| Módulo | Exports |
|---|---|
| `Botao.tsx` | Botao |
| `Campo.tsx` | Campo, Isca |
| `Copiavel.tsx` | Copiavel |
| `Elo.tsx` | Elo |
| `Icones.tsx` | IconeCopiar, IconeDescer, IconeEnviar, IconeFeito, IconeSair, IconeSeguir, IconeVirar |
| `Imagem.tsx` | Imagem, ImagemInteira |
| `PaginaSimples.tsx` | PaginaSimples |
| `Palavra.tsx` | Palavra |

<!-- ds-catalog:end -->
