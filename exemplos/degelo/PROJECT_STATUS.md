# Status: Degelo

**Fase atual:** versão 1.2, incluída no portfólio da Pegasus em 25/12/2026, com o WhatsApp da Pegasus no rodapé. A versão 1.0 foi aceita em 25/12/2026. Não publicada.

| Etapa | Situação |
|---|---|
| Briefing e PRD | Aprovados em 25/12/2026 |
| Direção de arte, design system e imagens 3D | Concluídos |
| Implementação | Concluída |
| SEO | Concluído para demonstração (`noindex`) |
| Performance, acessibilidade e testes | Concluídos em laboratório |
| Aceite da versão 1.0 | Aceita pela Pegasus Websites em 25/12/2026 |
| Publicação | Depende de autorização |

## Novidades da versão 1.2

- Botão "Quero um site assim" ativo no rodapé, com link `api.whatsapp.com`.
- O pedido usa o mesmo formato de link quando houver número.

## Novidades da versão 1.1

- Página 404 da marca.
- Configuração de hospedagem para Apache, Netlify e Cloudflare Pages.
- Botão de contato da Pegasus preparado no rodapé.
- Testes em Firefox e WebKit.

## Resultados medidos

Medições locais. Lighthouse em Chromium, com a versão 1.1 servida por Apache. A 1.2 repetiu os testes funcionais e de acessibilidade.

| Critério | Meta | Resultado |
|---|---|---|
| Lighthouse mobile, desempenho | 90+ | 99 |
| Lighthouse desktop, desempenho (medido na 1.0) | sem meta | 100 |
| Acessibilidade / boas práticas | 95+ | 100 / 100 |
| SEO | cai com `noindex` | 63, esperado |
| LCP no celular | até 2,5 s | 2,0 s |
| CLS | até 0,1 | 0 |
| Carga inicial no celular | até 900 KB | 574 KB |
| JavaScript comprimido | até 30 KB | cerca de 5 KB |
| Rolagem com CPU 4x mais lenta | fluida | 60 quadros por segundo |
| axe-core, página e pedido | sem violações | 0 |
| Firefox 162, desktop e tela estreita | mesmo resultado | aprovado |
| WebKitGTK 2.52 (motor do Safari), desktop e tela estreita | mesmo resultado | aprovado |
| Larguras de 320 a 1920 px | sem rolagem lateral | aprovado |
| Abertura | até 1,4 s | 1,4 s |

Também verificados: abertura única por sessão e pulável, movimento reduzido, página sem JavaScript, teclado no pedido, limites de sabores, horário de Brasília e abertura direta do arquivo.

## Não verificado

- Aparelhos físicos. O WebKit testado é o do Linux: usa o mesmo motor do Safari, mas não é o Safari do iPhone.
- `_headers` em Netlify ou Cloudflare Pages. O `.htaccess` foi testado em Apache.
- Leitores de tela com pessoas usuárias.
- Desempenho em hospedagem real.

## Pendências

- Domínio e hospedagem.
- Prompt Base original.
- Repositório Git: nenhuma conta do GitHub conectada.
