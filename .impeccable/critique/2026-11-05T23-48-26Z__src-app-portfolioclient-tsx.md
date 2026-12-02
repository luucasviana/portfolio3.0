---
target: portfólio público (luucasviana.com.br)
total_score: 18
max_score: 32
na_heuristics: 7,10
p0_count: 1
p1_count: 3
timestamp: 2026-11-05T23-48-26Z
slug: src-app-portfolioclient-tsx
---
Método: duas avaliações independentes (A: revisão de design · B: detector + medições na produção). Alvo: luucasviana.com.br / src/app/PortfolioClient.tsx.

## Saúde de design (Nielsen)

| # | Heurística | Nota | Problema-chave |
|---|---|---|---|
| 1 | Visibilidade do status | 2 | Seções dependem do IntersectionObserver para aparecer; Projetos fica em branco em 375×667 e 812×375 |
| 2 | Correspondência com o mundo real | 3 | Tooltips do dock em comando (`cd sobre`); id do banco no caminho (`~/projetos/proj_1793320470277`) |
| 3 | Controle e liberdade | 2 | `scroll-snap-type: y mandatory` desfaz rolagens curtas; log de empresas rola sem pausa |
| 4 | Consistência e padrões | 3 | 3 cursores piscando juntos; âmbar de CTA sem CTA; toggle do certificado sem efeito |
| 5 | Prevenção de erros | 2 | No celular o CTA fica sob o dock; link do Ecoaai dá 404 |
| 6 | Reconhecimento em vez de memória | 2 | Dock só com ícones; sem rótulos no celular; varinha mágica para "reduzir animações" |
| 7 | Flexibilidade e eficiência | n/a | Portfólio de uma página |
| 8 | Estética e minimalismo | 2 | Capa forte; depois dela, cromo repetido de terminal, scanlines e cards órfãos |
| 9 | Recuperação de erros | 2 | Falhas silenciosas: seção em branco, link 404, conteúdo invisível sem JS |
| 10 | Ajuda e documentação | n/a | Sem fluxo que precise de ajuda |
| **Total** | | **18/32 (56%)** | **Aceitável** |

## Veredito de especificidade
Meio autoral: a capa (Lucas, Mia, Callie, "gatas.service", barra de status) é única; depois da dobra vira o kit genérico de portfólio de terminal. O site não mostra nenhuma interface feita pelo Lucas. Detector CLI: 0 achados em 17 arquivos (exit 0). Overlay no navegador bloqueado (ERR_BLOCKED_BY_CLIENT no navegador embutido).

## Problemas prioritários
- [P0] Projetos nunca aparece em 375×667 e 812×375: rootMargin -30%/-40% com threshold 0.1 (PortfolioClient.tsx:60-64) e opacity 0 inicial (terminal.css:110-111). Razão máxima 0,095 < 0,1. Confirmado em produção. Correção: observer de revelação separado, threshold 0, aplicado aos filhos; esconder só com JS confirmado. (/impeccable harden)
- [P1] Movimento amador: personagens e sombras patinam sobre o piso (bg ±6/±4 px, chars ±14/±8 px), respiração levanta os pés, pulso global de brilho, transition 0.4s reiniciando a cada pointermove, subpixel em pixel art, vagalume parado, 3 cursores. (/impeccable animate)
- [P1] Arte com cara de IA: Mia em outra resolução (40% dos blocos na grade), posições fora da grade de 3 px, 57 mil cores no fundo, halos laranja/ciano, sombras de aerógrafo, escala 1,17 não inteira. (/impeccable polish + retoque da arte)
- [P1] Sem prova de trabalho: projetos só em texto, Ecoaai aponta para repo privado (404), sem CV na capa, CTA único em contorno e sob o dock no celular. (/impeccable clarify, /impeccable layout, /impeccable adapt)
- [P2] Depois da capa o conceito vira template: 13 janelas ●●● com caminho repetindo o título. (/impeccable distill, /impeccable bolder)

## Red flags de personas
- Jordan: boot preto de 2,76 s parece carregamento; dock sem rótulos; jargão (`whoami`, id do banco).
- Casey: Projetos invisível em 375×667; CTA sob o dock; "pressione qualquer tecla" no celular; Font Awesome de 270 KB.
- Riley: em paisagem Projetos some; um 5º projeto faz sumir também em 375×812; sem JS tudo some; toggle do certificado sem efeito.
- Recrutador com 60 s: 2,5 s de boot, texto genérico, nenhuma interface para julgar, link 404, contato sem canal principal.

## Observações menores
- Contraste de `--t-muted` (#5c6b7a): 3,14 a 3,84:1 (tags, contatos, rodapé, caminhos, dica do boot).
- "~" do prompt sobre a arte: 3,22:1 em 1440.
- CLS 0,135 em 375 e 0,073 em 768: animação t-type do nome vence a t-fade do mobile por especificidade (terminal.css:520 vs 706).
- Sem og:*, twitter:*, canonical, theme-color, JSON-LD.
- Imagens da capa com max-age=0 (revalidadas a cada visita).
- Admin: certificado Bubble e logos das empresas não aparecem no site; projetos sem campo de imagem, papel ou resultado.
- Skills fixas no código e sem o stack real (React, Next, TypeScript, Supabase).

## Perguntas
1. Se a Mia está caçando bugs, por que o vagalume é a única coisa parada?
2. Um recrutador consegue avaliar sua UI sem sair do site?
3. E se o mundo da capa continuasse depois da dobra?
4. O terminal é a sua voz ou um figurino?
