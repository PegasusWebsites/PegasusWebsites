# Status: Degelo

**Fase atual:** versão 1.3, com animações em todas as seções, feita em 29/12/2026. A 1.2 entrou no portfólio da Pegasus em 25/12/2026, com o WhatsApp da Pegasus no rodapé. A versão 1.0 foi aceita em 25/12/2026. Não publicada.

| Etapa | Situação |
|---|---|
| Briefing e PRD | Aprovados em 25/12/2026 |
| Direção de arte, design system e imagens 3D | Concluídos |
| Implementação | Concluída |
| SEO | Concluído para demonstração (`noindex`) |
| Performance, acessibilidade e testes | Concluídos em laboratório |
| Aceite da versão 1.0 | Aceita pela Pegasus Websites em 25/12/2026 |
| Publicação | Depende de autorização |

## Novidades da versão 1.3

- Abertura refeita: a bola cai e respinga, as outras saltam de trás dela, a poça se espalha e o nome endurece letra por letra. Toca sempre que a página é aberta ou recarregada.
- A cor de cada seção escorre sobre a seguinte conforme a rolagem.
- O nome pinga nas bolas e no título; letras e bolas respondem ao ponteiro e ao toque.
- Na troca de sabor, a bola antiga derrete e a nova se refaz da poça.
- Títulos, formatos, horários, dúvidas, final, botões e pedido também ganharam movimento.
- O site deixou de guardar o registro de sessão da abertura.

## Novidades da versão 1.2

- Botão "Quero um site assim" ativo no rodapé, com link `api.whatsapp.com`.
- O pedido usa o mesmo formato de link quando houver número.

## Novidades da versão 1.1

- Página 404 da marca.
- Configuração de hospedagem para Apache, Netlify e Cloudflare Pages.
- Botão de contato da Pegasus preparado no rodapé.
- Testes em Firefox e WebKit.

## Resultados medidos

Medições locais da versão 1.3, no Edge, com compressão. As linhas de axe-core, Firefox e WebKit são da 1.2 e não foram repetidas. A acessibilidade foi medida de novo em 30/12/2026, com o popup novo da Pegasus.

| Critério | Meta | Resultado |
|---|---|---|
| Lighthouse mobile, desempenho | 90+ | 96 |
| Lighthouse desktop, desempenho | sem meta | 100 |
| Acessibilidade / boas práticas | 95+ | 100 / 100 |
| SEO | cai com `noindex` | 63, esperado |
| LCP no celular | até 2,5 s | 2,5 s |
| CLS | até 0,1 | 0 |
| Carga inicial no celular | até 900 KB | 512 KB, sem compressão |
| JavaScript comprimido | até 30 KB | cerca de 17 KB |
| Rolagem com CPU 4x mais lenta | fluida | 60 quadros por segundo |
| axe-core, página e pedido (medido na 1.2) | sem violações | 0 |
| Firefox 162, desktop e tela estreita (medido na 1.2) | mesmo resultado | aprovado |
| WebKitGTK 2.52, o motor do Safari (medido na 1.2) | mesmo resultado | aprovado |
| Larguras de 320 a 2560 px | sem rolagem lateral | aprovado |
| Abertura | até 1,6 s | 1,55 s |

Também verificados na 1.3: abertura pulável e repetida ao recarregar, movimento reduzido, página sem JavaScript, impressão, cliques rápidos nos sabores e nos filtros, teclado no pedido, limites de sabores, "Servir outro" e abertura direta do arquivo.

## Não verificado

- As animações da 1.3 no Firefox e no Safari. Onde faltar suporte, o conteúdo aparece sem o efeito.
- Aparelhos físicos. O WebKit testado é o do Linux: usa o mesmo motor do Safari, mas não é o Safari do iPhone.
- `_headers` em Netlify ou Cloudflare Pages. O `.htaccess` foi testado em Apache.
- Leitores de tela com pessoas usuárias.
- Desempenho em hospedagem real.

## Pendências

- Domínio e hospedagem.
- Prompt Base original.
- Repositório Git: nenhuma conta do GitHub conectada.
