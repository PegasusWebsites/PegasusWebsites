# VINCO Estética Automotiva

**PRD aprovado pela Pegasus Websites em 18/12/2026** · PW-DEV-001 v3.0 · Português do Brasil

> Este arquivo é a versão final do PRD, aprovada pela Pegasus Websites (D1, D2 e escopo) antes da implementação. A implementação foi concluída com base neste documento; o estado de cada critério de aceite está em `PROJECT_STATUS.md`.

## O que foi aprovado

| Ponto | Decisão aprovada |
|---|---|
| Imagens | Ensaio ilustrativo gerado por IA, entregue pela Pegasus em 18/12/2026 (12 arquivos originais). Identificado como "Imagem ilustrativa gerada por IA" junto a cada foto usada. |
| Inspeção | Seção "Inspeção" com macro interativa e 2–3 pontos selecionáveis. Sem comparador antes/depois: nenhum par de origem documentada foi fornecido. |
| Abertura | Enquadramento horizontal (desktop), vertical (celular) e intermediário (tablet em retrato), cada um com sua própria máscara de luz. |
| Validação | Testes e auditoria visual executados após a implementação; registrados em `PROJECT_STATUS.md`. |

## 1. Visão geral

Landing page responsiva, em página única com navegação por âncoras e uma página 404 personalizada, para a VINCO Estética Automotiva, estúdio fictício de pintura, proteção e cuidado interno.

Conceito: **"Sob a luz de inspeção"**. A faixa branca que desenha o vinco de um capô é a mesma luz que revela marcas na pintura. Essa ideia liga a abertura, a seção de inspeção e o encerramento.

Ritmo de página: escuro (abertura e inspeção) → claro editorial marfim (serviços) → escuro (processo, dúvidas e encerramento).

**Natureza do projeto:** demonstração para portfólio. Não existe unidade física, cliente, histórico de atendimento, preço, prêmio ou garantia. Nada disso foi inventado.

## 2. Público

Pessoas que cuidam do carro de uso diário, querem recuperar o aspecto da pintura, conservar um veículo recém-comprado ou renovar o interior. Percebem o problema, mas ainda não sabem o nome do tratamento. A escrita parte do que se vê no carro ("marcas no sol"), não do termo técnico.

## 3. Problema

O visitante vê marcas, opacidade ou manchas, mas não sabe se é polimento, vitrificação ou higienização, nem o que é possível esperar. Sites do segmento costumam prometer acabamento perfeito sem mostrar nada verificável.

## 4. Proposta de valor e objetivos

Ensinar onde olhar na pintura, relacionar cada incômodo a um serviço e facilitar o pedido de avaliação. Nos primeiros cinco segundos, buscar clareza sobre a atividade da VINCO e a ação principal. Na demonstração, a jornada termina em uma mensagem editável e copiável.

## 5. Jornada e primeira tela

1. **Reconhecer.** O visitante vê a marca, o farol e o vinco do capô. O título e o botão já estão disponíveis no primeiro quadro.
2. **Examinar.** "Ver o acabamento ↓" leva à macro interativa.
3. **Escolher.** Perguntas em linguagem cotidiana ajudam a encontrar um serviço.
4. **Entender.** Processo e dúvidas explicam as etapas e os limites do atendimento.
5. **Preparar a mensagem.** "Pedir avaliação" abre a prévia em qualquer ponto da jornada, inclusive antes de escolher um serviço.

### Desktop · 1440×900 (implementado em recorte fluido via `clamp()` e `srcset`)

Foto horizontal até as bordas. O fastback azul-petróleo entra pela direita, de frente em três quartos. O reflexo branco acompanha a dobra entre capô e para-lama. O lado esquerdo fica em sombra natural para o texto. No primeiro segundo, o brilho segue o contorno da peça sem cobrir as letras.

### Celular · 390×844

Enquadramento vertical próprio (foto dedicada, não um recorte da horizontal). Marca e menu ficam no topo. O farol e o reflexo ocupam a metade superior. O título e as ações entram abaixo, em área escura contínua. Em telas baixas, a rolagem é natural, sem cortar conteúdo.

### Texto de abertura

> **Pode olhar** / **de perto.**
>
> Polimento, vitrificação e higienização interna. Mostre o que incomoda no seu carro e a gente ajuda a escolher o cuidado certo.

Único H1 em duas linhas. Ação principal **Pedir avaliação**; secundária **Ver o acabamento ↓**. Ao tocar na primeira, abre "Prepare sua mensagem", com assunto, texto editável, aviso "Demonstração • Nenhuma mensagem será enviada" e "Copiar mensagem".

## 6. Objeções e respostas

| Pergunta | Resposta |
|---|---|
| Todo risco sai no polimento? | A profundidade da marca e o estado da pintura fazem diferença. Alguns riscos podem ser suavizados e outros exigem reparo de pintura. |
| Preciso polir antes de vitrificar? | A preparação depende do estado da superfície. Primeiro verificamos se há marcas que precisam de correção. |
| Quanto tempo o carro precisa ficar no estúdio? | O prazo varia com o serviço e a condição do carro. Antes de agendar, confirme o tempo previsto para a retirada. |
| Dá para pedir uma avaliação por foto? | Uma foto do carro inteiro e outra do detalhe ajudam na primeira conversa. Para confirmar o tratamento, pode ser preciso examinar o carro pessoalmente. |

O rodapé identifica a marca fictícia. Uma legenda próxima das imagens informa seu caráter ilustrativo. A prévia explica que a demonstração não envia mensagens.

## 7. Escopo e exclusões

**Dentro:** página principal com âncoras, 404 personalizada, assinatura tipográfica original (SVG), favicon SVG, inspeção interativa com pontos e zoom, seleção de serviço (acordeão), dúvidas expansíveis (`details`/`summary`), prévia de mensagem com "Copiar mensagem", barra de ação no celular.

**Fora desta versão:** alternador de tema, catálogo, login, checkout, agendamento automático, backend, coleta de contatos, analytics, pixels, publicação e integração com número real.

## 8. Mapa da página

| Seção | Composição e função |
|---|---|
| Cabeçalho | Assinatura, Inspeção, Serviços, Processo, Dúvidas e Pedir avaliação. Integrado à foto no início, grafite compacto ao rolar. |
| Abertura | Enquadramentos e texto da seção 5. |
| Inspeção | "Onde olhar na pintura". Macro com três pontos selecionáveis, zoom e lista acessível. |
| Serviços | "O que incomoda no seu carro?". Fundo marfim, foto vertical 4:5 e quatro linhas editoriais em acordeão. |
| Processo | "Da inspeção à entrega". Três tomadas com as legendas Avaliar, Tratar e Conferir. |
| Dúvidas | Quatro perguntas, com respostas curtas. |
| Encerramento | Traseira em fundo escuro, "Quer mostrar o seu carro?" e "Preparar mensagem". |
| Rodapé | Assinatura compacta, navegação útil e "Projeto demonstrativo • Marca fictícia". |

## 9. Comportamento e estados da interface

- **Inspeção.** Três pontos correspondem a detalhes realmente visíveis na foto (marcas circulares, borda do reflexo, granulado do metálico). Ao selecionar um ponto, exibe uma ampliação da mesma imagem e uma breve explicação. Os mesmos pontos estão disponíveis por uma lista acessível (botões com `aria-expanded`). A seleção é indicada por texto, número e cor, não só pela cor. Sem JavaScript, foto e explicações continuam legíveis (a lista de pontos é sempre visível; só o zoom interativo depende de JS).
- **Serviços.** A primeira linha abre por padrão. Uma escolha explícita (clique no cabeçalho ou no botão "Pedir avaliação" de um serviço) atualiza a foto, a descrição e o assunto da mensagem. Em trocas rápidas, a última escolha prevalece (acordeão de seleção única). No celular e no desktop, a imagem fica dentro da própria linha expandida.
- **Menu e prévia.** Fecham pelo botão e por Escape. O foco fica preso dentro do elemento aberto e volta ao controle que o abriu.
- **Barra móvel.** Aparece quando o botão inicial sai da tela; recolhe ao abrir o menu, a prévia ou ao alcançar o CTA final.
- **Cópia.** Confirma sucesso só após cópia efetiva (Clipboard API). Se falhar, o texto fica selecionado automaticamente e uma mensagem explica como copiar manualmente.
- **Imagens.** Dimensões reservadas via `width`/`height` e `aspect-ratio`. Se uma imagem secundária falhar, texto e navegação continuam; o `alt` descreve o conteúdo mesmo sem a imagem.

## 10. Direção de arte

Assinatura VINCO em SVG original, larga, caixa alta, com corte no V (inspirado na dobra da lataria) e descritor "Estética Automotiva". Versão compacta para o favicon.

| Elemento | Diretriz |
|---|---|
| Fundos e texto | Grafite `#0A0D0F` e `#151B1E`, marfim `#F3F1EB` e cinza `#AEB9BC` para informações secundárias no escuro. |
| Fotografia e ação | Azul-petróleo `#123F49` como referência da pintura. Laranja `#FF693D` em pouca área: CTA principal, marca de seleção do serviço ativo e pontos de inspeção. |
| Tipografia | Barlow Condensed 600/700 (títulos) e Manrope 400/600 (leitura), ambas OFL, auto-hospedadas em WOFF2. |
| Grade | 12/8/4 colunas. Margens de 5–7% no desktop e 20–24 px no celular (`clamp()`). Espaçamento em múltiplos de 8 px. |
| Controles | Botões de 48–56 px de altura, cantos de 4–8 px, divisórias de 1 px. |

Evitadas: silhuetas prontas, velocímetros, neon, carbono, cromado falso, fumaça, partículas, painéis translúcidos e grades repetitivas de cartões.

## 11. Movimento

| Momento | Tempo | Implementação |
|---|---|---|
| Reflexo inicial | ≈1.150 ms | Máscara SVG construída a partir das coordenadas do reflexo real em cada recorte (`light-paths.js`), com um `clipPath` animado por Web Animations API. Roda uma vez por sessão (carregamento da página), interrompido de imediato por `prefers-reduced-motion`. |
| Título | 550 ms | Duas linhas com `translateY(14px)→0`, defasagem de 70 ms, via WAAPI. |
| Entrada da inspeção | ≈700 ms | Escala 1,035 → 1 dentro da moldura, via `IntersectionObserver` + WAAPI. Interrompida ao primeiro toque/foco; a seleção do visitante é preservada. |
| Serviço | ≈400 ms | Revelação da foto por `clip-path` (wipe), com marca de seleção lateral em laranja e entrada do texto. |
| Processo | ≈550 ms | Opacidade cruzada das fotos em telas largas (`IntersectionObserver`), sequência vertical com fade em telas baixas. |
| Controles | 140–220 ms | Sublinhado de links, seta do botão e rotação do sinal de mais, em CSS. |

Implementado com CSS, SVG, `IntersectionObserver` e Web Animations API, priorizando `transform`, `opacity` e `clip-path`. Curva `cubic-bezier(0.22, 1, 0.36, 1)`. `prefers-reduced-motion: reduce` remove todas as transições e mostra os estados finais de imediato, preservando os controles manuais. Sem JavaScript, todo o conteúdo (texto, fotos, serviços, perguntas, mensagem geral) permanece visível; apenas as interações dinâmicas (zoom, acordeão animado, prévia) ficam indisponíveis.

## 12. Conteúdo comercial

| Pergunta | Serviço | O que explicar |
|---|---|---|
| A sujeira fica nos cantos? | Lavagem detalhada | Atenção a rodas, emblemas, frestas e áreas de acúmulo. |
| Aparecem marcas no sol? | Polimento técnico | A luz ajuda a avaliar quais marcas podem ser suavizadas. |
| Quer facilitar a manutenção da pintura? | Vitrificação | A superfície precisa de avaliação e preparo. A manutenção continua importante. |
| Os bancos ou carpetes estão manchados? | Higienização interna | O material e o tipo de mancha orientam o tratamento. |

Sem preços, clientes, avaliações, garantias, prêmios, duração de proteção, urgência ou prazos inventados.

## 13. Plano de imagens (entregue)

Doze fotografias ilustrativas, geradas por IA fora deste ambiente e entregues pela Pegasus em 18/12/2026, cobrindo o roteiro completo: abertura (3 recortes: horizontal, vertical e tablet), inspeção/macro, os quatro serviços, os três momentos do processo e o encerramento.

| Cena | Arquivo de origem | Uso no site |
|---|---|---|
| Abertura horizontal | `Fastback_azul-petróleo_em_luz_elegante-1.png` | Hero desktop |
| Abertura vertical | `Fastback_verde-petróleo_em_luz_dramática-11.png` | Hero celular |
| Abertura tablet | `Farol_azul-petróleo_no_estúdio-4.png` | Hero tablet (retrato) |
| Inspeção/macro | `Verniz_azul-petróleo_em_macro_sob_luz-3.png` | Seção Inspeção |
| Lavagem | `Pincel_e_espuma_na_roda_grafite-6.png` | Serviço 01 |
| Polimento | `Polimento_orbital_no_capô_azul-petróleo-5.png` | Serviço 02 |
| Vitrificação | `Toque_preciso_no_azul-petróleo-8.png` | Serviço 03 |
| Higienização | `Limpeza_do_banco_em_couro_grafite-7.png` | Serviço 04 |
| Avaliar | `Inspeção_da_pintura_de_fastback_azul-petróleo-9.png` | Processo 01 |
| Tratar | `Fita_laranja_no_retrovisor_azul-petróleo-10.png` | Processo 02 |
| Conferir | `Reflexo_branco_na_lateral_azul-petróleo-12.png` | Processo 03 |
| Encerramento | `Curva_traseira_azul-petróleo_no_estúdio-2.png` | Seção final |

Todas identificadas como "Imagem ilustrativa gerada por IA" junto ao material correspondente (legendas visíveis). Origem, licença e restrições: ver `README.md`, seção "Imagens e licenças". Nenhuma pessoa, placa ou dado identificável aparece nas fotos.

## 14. Arquitetura

Hospedagem estática, HTML5 semântico, CSS com Grid, Flexbox e propriedades personalizadas, JavaScript puro e SVG. Sem framework, bibliotecas extras ou etapa de compilação.

Arquivos: `index.html`, `style.css`, `main.js`, `config.js`, `light-paths.js`, `404.html`, `favicon.svg`, `assets/` (imagens AVIF/WebP e fontes WOFF2), `PRD.md`, `PROJECT_STATUS.md`, `README.md`.

Tokens (cores, medidas, camadas, tempos) centralizados em `:root` no `style.css`. Dados comerciais públicos e modo de demonstração em `config.js`. Geometria dos reflexos (derivada das fotos) em `light-paths.js`, separada do código de interação para facilitar a recalibração.

## 15. Avaliação e WhatsApp

Demonstração: prévia local com as cinco mensagens (geral + uma por serviço), "Copiar mensagem" com confirmação real e repescagem manual em caso de falha. Nenhum nome, placa ou cadastro é exigido.

Produção: `config.js` com `demo: false` e um número válido habilita `https://wa.me/<número>?text=<mensagem>` na prévia e no link direto do encerramento. Nenhum anexo, confirmação de envio ou agendamento é simulado.

## 16. Orçamento de desempenho

| Recurso | Meta | Medido (ver `PROJECT_STATUS.md`) |
|---|---|---|
| Foto principal | ≤300 KB celular / ≤550 KB desktop | Ver auditoria |
| Fontes iniciais | ≤160 KB | 2 pesos pré-carregados; total das 4 ≈73 KB |
| JS próprio | ≤60 KB comprimidos | Ver auditoria |
| Transferência inicial no celular | ≤850 KB | Ver auditoria |
| Lighthouse em laboratório | 90+ nas categorias aplicáveis | Ver auditoria |
| Campo (LCP/INP/CLS, p75) | ≤2,5s / ≤200ms / ≤0,1 | Não aplicável antes da publicação |

## 17. Busca e compartilhamento

Título: *VINCO Estética Automotiva | Polimento, vitrificação e higienização*. `lang="pt-BR"`, H1 único, H2/H3 em sequência, favicon SVG, Open Graph e Twitter Card com imagem horizontal 1200×630. `noindex, nofollow` na demonstração. Sem domínio, endereço, coordenadas ou avaliações inventados.

## 18. Acessibilidade

Alvo WCAG 2.2 AA. Link "pular para o conteúdo", `scroll-margin-top` nas âncoras, foco visível, áreas de toque ≥44×44 px, seleção nunca só por cor, `alt` vazio em decorativas e descritivo nas demais. Lista de pontos de inspeção com botões nomeados e `aria-expanded`. Diálogo de prévia e menu com foco preso e retorno ao acionador.

## 19. Privacidade e segurança

Mensagem preparada só no dispositivo; nunca registrada em log ou analytics. Texto do visitante nunca inserido como HTML (sempre via `value`/`textContent`). Sem backend, coleta de dados ou integrações de terceiros nesta demonstração.

## 20. Riscos e tratamentos

| Risco | Como foi tratado |
|---|---|
| Geometria do reflexo não alinhar perfeitamente em todas as larguras | Coordenadas extraídas da própria foto, por recorte; `light-paths.js` documentado para recalibração manual se necessário. |
| Imagens pesadas | Recortes dirigidos por `srcset`, AVIF/WebP, dimensões reservadas; ver orçamento medido. |
| Fontes | Barlow Condensed e Manrope (OFL), arquivos auto-hospedados; licenças em `assets/fonts/`. |

## 21. Responsáveis e dependências

| Responsável | Atribuição |
|---|---|
| Pegasus Websites | Aprovação do PRD e das decisões D1/D2; fornecimento das imagens. |
| Claude | Implementação, redação, interações, otimização, testes e documentação. |
| Empresa real, se houver | Número de WhatsApp, cidade, endereço, horários, domínio e demais dados comerciais, só para produção. |

## 22. Decisões aprovadas

**D1 — Origem das imagens.** Ensaio ilustrativo gerado por IA, entregue pela Pegasus. Implementado.
**D2 — Inspeção da pintura.** Seção "Inspeção" com macro e três pontos selecionáveis, sem comparador. Implementado.

## 23. Critérios de aceite

Ver `PROJECT_STATUS.md` para o registro de cada critério como aprovado, pendente, não aplicável ou não testado, com evidência.

## 24. Entrega

Projeto completo e ZIP, com este PRD aprovado, `README.md`, `PROJECT_STATUS.md` e registro de alterações. Sem publicação e sem commit remoto: nenhuma autorização foi dada para isso nesta etapa.
