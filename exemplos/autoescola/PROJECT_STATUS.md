# Status do projeto

PW-DEV-DRIVING-001 · atualizado em 25/12/2026

**Fase atual:** demonstração aprovada como versão final e incluída no portfólio da Pegasus em 25/12/2026. Nada foi publicado.

| Etapa | Situação |
|---|---|
| Análise | Concluída, com a Resolução Contran 1.020/2025 conferida no texto oficial |
| Briefing | Dispensado na demonstração. Obrigatório para um cliente real (BRIEFING.md) |
| PRD | Versão 1.0, aprovada em 25/12/2026 |
| Direção de arte, arquitetura e design system | Concluídos (PRD, seções 5 a 7, e `tokens.css`) |
| Implementação | Concluída |
| SEO, performance e acessibilidade | Concluídos e medidos em ambiente local |
| Testes | Concluídos em Chromium. Safari e Firefox não testados |
| Documentação | Concluída (README.md) |
| Aprovação final | Aprovada em 25/12/2026 |
| Publicação | Ainda não autorizada. Falta definir onde e com qual endereço |

## Resultados dos testes

Medidos em 25/12/2026, em servidor local. Na hospedagem real os números mudam.

| Teste | Resultado |
|---|---|
| Lighthouse 13, celular | Performance 99, acessibilidade 100, boas práticas 100 |
| Lighthouse 13, desktop | Performance 100, acessibilidade 100, boas práticas 100 |
| SEO no Lighthouse | 69. O único item reprovado é o bloqueio aos buscadores, proposital na demonstração |
| LCP e CLS no celular | 1,9 s e 0,001 |
| Funcionais (formulário, WhatsApp, menu, abertura, menos movimento, sem JavaScript) | 44 de 44 |
| Regras automáticas de acessibilidade (axe, WCAG 2.2 AA) | Nenhuma violação nas três páginas |
| Contraste dos textos | Mínimo de 6,14:1, acima dos 4,5:1 exigidos |
| Teclado | 35 paradas, todas com foco visível |
| Largura da tela | Sem rolagem lateral em 15 larguras, de 320 a 1920 px |
| Abertura | Cerca de 1,44 s, uma vez por sessão, pulável por botão, tecla e rolagem |
| Rolagem | 60 quadros por segundo, inclusive com o processador 4 vezes mais lento |
| JavaScript | 8 KB comprimidos, sem bibliotecas |

Não testado: Safari, Firefox, aparelhos físicos e leitores de tela.

## Pendências para um cliente real

- Respostas do BRIEFING.md: nome, contatos, categorias, frota, equipe, CNPJ e credenciamento.
- Logotipo e fotos próprias, com autorização de uso de imagem.
- Prompt Base Pegasus original, citado nas seções 16, 17 e 22 do prompt e não recebido.
- Regras do Detran do estado: documentos, taxas e exame toxicológico para A e B (Lei 15.153/2025).
- Situação da ação no STF contra a Resolução 1.020/2025 (ADI 7.978), a conferir antes de publicar.

## Decisões registradas

| Data | Decisão | Motivo |
|---|---|---|
| 25/12/2026 | Usar `LocalBusiness` e não `DrivingSchool` | O segundo não existe no schema.org 29.0 |
| 25/12/2026 | Não tratar a autoescola como obrigatória nos textos | Resolução Contran 1.020/2025 |
| 25/12/2026 | Marca fictícia "Autoescola Primeira", identificada no topo e no rodapé | Demonstração sem cliente |
| 25/12/2026 | Sem preços, depoimentos, índices de aprovação, instrutores nomeados ou CNPJ | Não há dados reais |
| 25/12/2026 | Botões de WhatsApp mostram a mensagem em vez de abrir conversa | Não há número real |
| 25/12/2026 | Fotos do Pexels, com legenda de imagem ilustrativa | Não há fotos próprias |
| 25/12/2026 | A Faixa é calculada em JavaScript, sem consultar o SVG | O bloqueio da página no celular caiu de 700 ms para 0 |
| 25/12/2026 | Demonstração aprovada como versão final | Aprovação do responsável pelo projeto. Não inclui a publicação |
