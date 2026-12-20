# PROJECT_STATUS — VINCO Estética Automotiva (demo)

## Revisão de 19/12/2026 — entradas na rolagem

- Testes no navegador em 390 × 844 e 1280 × 720 confirmaram a entrada gradual de títulos, textos e fotos e a leitura até o rodapé. Nenhum bloco permaneceu oculto ao fim da rolagem. As entradas concluídas não se repetiram ao voltar.
- Sete testes isolados cobriram movimento reduzido no carregamento e durante a entrada, ausência de suporte à observação, conteúdo já visível, foco, saltos de navegação e conclusão do efeito.

## Revisão de 19/12/2026 — abertura e inspeção

- Conferência visual em servidor local no navegador integrado com larguras de 320 a 1536 px, em retrato e paisagem. Foram revisados a capa, os três pontos da pintura, as fotos de serviços e processo, o encerramento, a versão sem JavaScript e a página 404.
- Conferidos em navegador a repetição da abertura, o menu móvel, a seleção de serviço, o rascunho da mensagem e o retorno de foco ao fechar a prévia.
- Testes isolados em Node.js simularam a preferência por movimento reduzido, a mudança dessa preferência durante a animação, a interrupção, a abertura por âncora, a repetição e o atraso de carregamento do script.
- Mantidos o modo demonstrativo e os arquivos de imagem. Sem publicação ou envio de mensagens. Não foram repetidos os testes de Lighthouse e axe-core nem realizados testes em dispositivos físicos nesta revisão.

## Histórico anterior à revisão da abertura

As pontuações e observações abaixo referem-se à implementação anterior.

Registro de aceite do PRD aprovado em 18/12/2026, seção 23. Cada item está marcado como **Aprovado**, **Pendente**, **Não aplicável** ou **Não testado**, com evidência e ambiente de verificação. Nenhuma pontuação, teste ou publicação foi inventada — o que não pôde ser medido neste ambiente está dito explicitamente.

Verificação anterior em 19/12/2026, servidor estático local (`python3 -m http.server`), Chromium via Playwright, `axe-core` e `Lighthouse 13.9.1` em modo headless.

## 1. Conteúdo e regras comerciais

| Critério | Status | Evidência |
|---|---|---|
| Nenhum endereço, cliente, preço, avaliação, prêmio, garantia, prazo ou urgência inventados | ✅ Aprovado | Leitura integral de `index.html`, `404.html` e `config.js`; textos batem com a seção 12 do PRD. |
| Toda imagem gerada por IA identificada como tal, junto da imagem | ✅ Aprovado | Legenda "Imagem ilustrativa gerada por IA" presente nas 12 fotos (hero, macro, 4 serviços, 3 etapas do processo, encerramento). |
| Sem pessoas, placas ou dados identificáveis nas fotos | ✅ Aprovado | Conferido visualmente nas 12 imagens originais antes da otimização. |
| Página marcada `noindex, nofollow` | ✅ Aprovado | `<meta name="robots" content="noindex, nofollow">` em `index.html` e `404.html`; confirmado também pelo Lighthouse (ver §5). |
| Rodapé com aviso de marca fictícia / projeto demonstrativo | ✅ Aprovado | Presente em `index.html` e `404.html`. |

## 2. Fluxo de avaliação (WhatsApp) — modo demonstração

| Critério | Status | Evidência |
|---|---|---|
| "Pedir avaliação" nunca envia mensagem real | ✅ Aprovado | Teste automatizado: 0 requisições de rede externas disparadas ao abrir e usar a prévia (`page.on("request")` capturado durante o fluxo completo). |
| Diálogo de prévia mostra aviso de demonstração e permite copiar a mensagem | ✅ Aprovado | `#pv-status` após copiar: *"Mensagem copiada. Cole no WhatsApp e envie as fotos por lá."* Conteúdo copiado confirmado via `navigator.clipboard.readText()`. |
| Sem número de WhatsApp configurado por padrão | ✅ Aprovado | `config.js`: `whatsapp.number: ""`, `demo: true`. |
| Fallback de seleção manual quando a cópia falha | ✅ Aprovado (por leitura de código) | `main.js` seleciona o texto do campo e troca a mensagem de status quando `navigator.clipboard` falha ou está ausente; não foi possível forçar a falha do Clipboard API no Chromium headless para capturar evidência de execução, mas o caminho de código foi revisado linha a linha. |
| Modo produção (`demo:false` + número) gera link `wa.me` correto e relabela o CTA | ✅ Aprovado | Teste com `config.js` temporariamente ajustado para `demo:false` e número de teste `5544999998888`: CTA final passou a "Pedir avaliação pelo WhatsApp", botão do rodapé (`#wa-direct`) e botão da prévia (`#pv-wa`) geraram `https://wa.me/5544999998888?text=...` com a mensagem corretamente codificada. **`config.js` foi restaurado ao estado original (`demo: true`, número vazio) logo após o teste** — conferido por `diff` byte a byte. |

## 3. Seções e interações

| Critério | Status | Evidência |
|---|---|---|
| Inspeção: 3 pontos reais da foto, zoom, lista acessível, seleção nunca só por cor | ✅ Aprovado | Pontos "Marcas circulares", "Borda do reflexo" e "Granulado do metálico" com texto + número + cor; lista com `aria-expanded`; visível sem JS. |
| Serviços: acordeão de seleção única, primeira linha aberta por padrão, imagem+texto dentro da linha expandida | ✅ Aprovado | Corrigido um defeito grave de CSS (colisão de nome de classe `.svc` entre a seção e os itens) que deixava todo painel em branco — ver changelog. Reverificado após a correção: `grid-template-rows` resolve para a altura real do conteúdo (ex.: 1432–1674 px) só no item aberto. |
| Processo: três tomadas com legendas, entrada por scroll no desktop, sequência vertical no celular | ✅ Aprovado | `IntersectionObserver` confirmado via scroll incremental real (não captura de página inteira, que não dispara os observers do mesmo jeito). |
| Dúvidas: `<details>`/`<summary>` nativos | ✅ Aprovado | Funciona sem JS por definição da própria tag. |
| Menu e prévia: fecham por botão e Escape; foco preso; foco retorna ao controle que abriu | ✅ Aprovado | Testado com eventos de teclado reais: Tab-cycle dentro do diálogo (12 tabulações, todas permaneceram dentro do `<dialog>`); Escape fecha e devolve o foco ao botão que abriu, tanto no menu quanto na prévia. |
| Barra móvel aparece/recolhe conforme a seção visível | ✅ Aprovado | `IntersectionObserver` duplo + `MutationObserver` revisado em código; comportamento visual conferido em capturas de tela em 390×844. |
| Conteúdo essencial visível sem JavaScript | ✅ Aprovado | Teste com `java_script_enabled=False`: H1, lista de pontos de inspeção, lista de serviços com texto, etapas do processo, FAQ e mensagem geral — todos visíveis. |
| `prefers-reduced-motion: reduce` mostra estados finais de imediato e preserva controles manuais | ✅ Aprovado | Com `reduced_motion="reduce"`, `.h1-line` já aparece com `opacity: 1` e `transform: none` logo após o carregamento (sem aguardar a animação). |

## 4. Responsividade e recortes

| Critério | Status | Evidência |
|---|---|---|
| Recortes dedicados por faixa (mobile/tablet-retrato/desktop) para o hero, não apenas escala | ✅ Aprovado | `<picture>` com fontes `hero-mobile-*`, `hero-tablet-*`, `hero-desktop-*`, cada uma com geometria própria em `light-paths.js`. |
| Teste visual em larguras-chave | ✅ Aprovado | Capturas e inspeção em 390, 768, 1024, 1440 e 1920 px ao longo do desenvolvimento. As larguras 320, 360, 430 e 2560 não foram capturadas individualmente — o layout usa unidades fluidas (`clamp()`, grid, `%`) sem pontos de quebra adicionais nesse intervalo, mas não há captura própria delas. |
| Áreas de toque ≥44×44 px | ✅ Aprovado | Botões e controles usam a escala de 48–56 px definida na seção 10 do PRD. |

## 5. Desempenho (medido em `localhost`, sem CDN nem HTTP/2 real — números de laboratório, não de campo)

| Recurso | Meta (PRD §16) | Medido | Resultado |
|---|---|---|---|
| Foto principal (mobile, recorte realmente servido) | ≤300 KB | `hero-mobile-852.avif`, recorte escolhido pelo navegador em 390 px/DSF3 → **77,2 KB** | ✅ Aprovado |
| Foto principal (desktop) | ≤550 KB | `hero-desktop-1586.avif`, recorte escolhido em 1440 px → **63,8 KB** | ✅ Aprovado |
| Fontes iniciais | ≤160 KB | 4 arquivos WOFF2 (Barlow 600/700, Manrope 400/600): **71,8 KB** no total | ✅ Aprovado |
| JS próprio, comprimido | ≤60 KB | `main.js` + `config.js` + `light-paths.js`, gzip -9: **7,0 KB** combinados (`main.js` sozinho: 5,6 KB) | ✅ Aprovado |
| Transferência inicial no celular | ≤850 KB | Caminho crítico (HTML+CSS+JS+fontes+hero): **≈232 KB**. Transferência real capturada até `networkidle` em 390×844/DSF3 (inclui fotos abaixo da dobra que o próprio Chromium decide pré-carregar por estarem a poucos "viewports" de distância, mesmo com `loading="lazy"` em todas elas): **631,5 KB** | ✅ Aprovado (ambas as leituras, mesmo a mais conservadora, ficam dentro da meta) |
| Lighthouse (laboratório, mobile, emulação simulada) | 90+ nas categorias aplicáveis | Performance **97**, Acessibilidade **100**, Boas práticas **100**, SEO **63** | ✅ Aprovado nas categorias aplicáveis — ver nota abaixo sobre SEO |
| Lighthouse (laboratório, desktop) | 90+ nas categorias aplicáveis | Performance **100**, Acessibilidade **100**, Boas práticas **100**, SEO **63** | ✅ Aprovado — mesma nota |
| LCP / INP / CLS (laboratório) | — | Mobile: LCP 2,5 s, TBT 100 ms, CLS 0. Desktop: LCP 0,5 s, TBT 0 ms, CLS 0. | Informativo |
| LCP / INP / CLS (campo, p75) | ≤2,5 s / ≤200 ms / ≤0,1 | — | ⬜ Não aplicável antes da publicação (conforme o próprio PRD prevê) |

**Nota sobre a nota de SEO (63/100):** o único item reprovado pelo Lighthouse é *"Page is blocked from indexing"* — exatamente a tag `noindex, nofollow` exigida pelo PRD (seção 17/19) para uma demonstração. Não é um defeito: é o requisito funcionando como pedido. Numa publicação real, bastaria remover essa tag para a categoria chegar a 100.

## 6. Acessibilidade (WCAG 2.2 AA — alvo, não declaração de conformidade total)

Varredura `axe-core` em 7 cenários (estado inicial em desktop e celular, um painel de serviço aberto, diálogo de prévia aberto, menu móvel aberto, tablet-retrato, página 404):

| Cenário | Violações `axe-core` |
|---|---|
| Desktop 1440×900, estado inicial | 0 |
| Celular 390×844, estado inicial | 1 (ver nota abaixo) |
| Celular, painel "Polimento" aberto | 1 (mesma nota) |
| Celular, diálogo de prévia aberto | 1 (mesma nota) |
| Celular, menu aberto | 1 (mesma nota) |
| Tablet-retrato 768×1024 | 1, com 2 ocorrências (mesma nota) |
| Página 404 | 0 |

**Única ocorrência encontrada — investigada e classificada como falso positivo, com evidência:** o `axe-core` acusa contraste insuficiente nos links "Pedir avaliação" (`.btn-line`) dos itens de serviço fechados (`vitrificacao`, `higienizacao`). Verificação direta do DOM mostra que:
- o ancestral `.svc-panel` do item fechado tem `grid-template-rows: 0fr` e `.svc-panel-in` tem `overflow: hidden` — ou seja, a área visível real é zero;
- ao abrir exatamente esse painel, `grid-template-rows` passa a **1674,06 px** (altura real do conteúdo) e a violação correspondente **desaparece** (0 violações com o painel aberto);
- o mesmo achado reaparece, de forma idêntica e reprodutível, sempre que esse painel específico está fechado — independente de qual outro painel esteja aberto, se o diálogo está aberto, ou da largura da tela.

O `axe-core` não detecta de forma confiável esse recorte com CSS Grid (`0fr`/`1fr`) combinado com `overflow: hidden` como "conteúdo com zero área visível", e sinaliza o link como se estivesse visível. É um defeito conhecido de ferramentas automatizadas com essa técnica, não um problema real de contraste para quem visita o site — o link nunca é visível nesse estado para nenhum usuário, com ou sem leitor de tela. Optou-se por documentar o achado, em vez de reescrever a técnica de colapso (que funciona bem, é performática e é amplamente usada), por não haver um defeito real a corrigir.

Duas correções reais foram aplicadas durante a auditoria:
- contraste dos textos "apagados" no scroll do Processo (desktop): `opacity: .35` → `.64` (a cor de fundo do texto ficava abaixo de 3:1 antes do ajuste; 0 violações depois);
- a barra fixa inferior (`#cta-bar`) não estava contida em nenhuma landmark da página: adicionado `role="region" aria-label="Ação rápida"`.

Itens testados com interação real de teclado (não apenas leitura de código): Tab-cycle dentro do diálogo de prévia (permanece preso), Escape fecha menu e diálogo, foco retorna ao controle que abriu em ambos os casos.

Não testado nesta rodada: leitor de tela real (NVDA/VoiceOver/TalkBack) — a verificação foi feita com `axe-core` (regras automatizadas) e inspeção da árvore de acessibilidade/ARIA, não com um leitor de tela humano.

## 7. Validação técnica

| Critério | Status |
|---|---|
| Console sem erros (desktop, celular, diálogo aberto, 404) | ✅ Aprovado — nenhum erro de console capturado nos cenários testados |
| HTML validado por validador formal (W3C) | ⬜ Não testado neste ambiente (sem acesso de rede ao validator.w3.org a partir do sandbox) |
| Funciona em hospedagem estática simples | ✅ Aprovado — servido por `python3 -m http.server`, sem backend, sem build |

## Resumo

De todos os critérios de aceite do PRD que puderam ser verificados neste ambiente, **nenhum defeito real pendente** foi encontrado após as correções aplicadas durante o desenvolvimento (acordeão de serviços, contraste do Processo, landmark da barra móvel). Os únicos itens não fechados são verificações que exigem recursos fora deste ambiente (leitor de tela humano, validador W3C online, métricas de campo pós-publicação) ou um achado de ferramenta já investigado e documentado como falso positivo.

## Refinamento visual — 19/12/2026

- Removidos os rótulos de categoria que repetiam a informação já presente nos títulos da abertura, Inspeção, Serviços, Processo e Dúvidas. Nenhum texto aprovado, CTA, interação, imagem ou regra comercial foi alterado.
- Verificação estática nesta revisão: títulos preservados, rótulos removidos, créditos de imagem presentes, chaves do CSS equilibradas e sintaxe JavaScript válida em `main.js`, `config.js` e `light-paths.js`.
- A conferência visual em navegador não foi concluída: o navegador deste ambiente bloqueia URLs locais e a prévia via servidor local expirou. Os resultados registrados na auditoria anterior seguem como histórico, sem serem apresentados como uma nova validação visual.

## Animação de entrada e zoom — 19/12/2026

- Abertura: a sequência de título, texto e ações usa Web Animations API e começa antes da decodificação da foto. Com `prefers-reduced-motion: reduce`, a sequência não é iniciada. Sem JavaScript, o conteúdo permanece no estado visível do HTML.
- Inspeção: o zoom centraliza o ponto selecionado a partir de coordenadas normalizadas, ajustadas à escala real de deslocamento de `background-position` e à proporção da moldura. Isso remove a dependência de coordenadas em pixels quando o navegador escolhe outro item de `srcset`.
- Verificação estática: `node --check main.js` passou, CSS está com chaves equilibradas e o cálculo manteve o foco no centro em molduras 320×240, 480×360 e 960×720.
- Limite desta revisão: não foi possível conferir o resultado renderizado ou a interação no navegador porque o acesso do ambiente a URLs locais continua bloqueado.

## Revelação com tecido — 19/12/2026

- Adicionada uma camada SVG de microfibra grafite que passa de cima para baixo sobre a primeira tela. Trama sutil, sombreamento em dobras e borda ondulada formam o efeito de tecido. Duração de 1,25 s.
- A camada usa `pointer-events: none`, não toma foco e é escondida sem JavaScript ou com `prefers-reduced-motion: reduce`.
- Verificação estática aprovada: SVG bem-formado, CSS equilibrado e regras de fallback presentes. A aparência final ainda não foi conferida em navegador neste ambiente.
