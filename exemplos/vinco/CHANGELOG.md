# Registro de alterações — VINCO Estética Automotiva (demo)

## 19/12/2026 — Entradas durante a rolagem

- Fotos, títulos e textos aparecem gradualmente quando chegam à tela. A entrada acontece uma só vez por bloco em cada carregamento.
- Os blocos ficam visíveis de imediato ao receber o foco do teclado, com movimento reduzido ou sem JavaScript. A abertura com o pano continua independente da rolagem.

## 19/12/2026 — Microfibra, inspeção e revisão responsiva

- Abertura com dobras em movimento, marca bordada, bainha costurada e brilho alinhado à foto. Inclui repetição, interrupção e suporte a movimento reduzido.
- Recalibrados os marcadores e a ampliação da pintura. O recorte usa a foto de 1536 px e identifica a área escolhida.
- Revistos os recortes de capa e as proporções das fotos de serviços e processo em celular, tablet e computador.
- Ajustados o foco do menu e da prévia, a barra de avaliação e a página 404. A prévia preserva os rascunhos por assunto na memória da página.

## 19/12/2026 — Revelação com tecido

- Adicionado um pano de microfibra grafite em SVG, com trama discreta, dobras e borda ondulada. Ele desce pela primeira tela em 1,25 s e revela o conteúdo abaixo.
- A camada é decorativa e não intercepta cliques. Fica oculta sem JavaScript e quando o sistema pede movimento reduzido.
- Conferidos o XML do SVG, as regras de movimento reduzido e o fallback sem JavaScript. A renderização ainda precisa de inspeção visual em navegador.

## 19/12/2026 — Entrada e inspeção

- Adicionada uma entrada sequencial para título, texto e ações da abertura. Ela começa independentemente do carregamento da fotografia e é ignorada quando o sistema solicita movimento reduzido.
- Corrigido o foco do recorte ampliado. Agora ele usa as coordenadas normalizadas dos pontos e calcula `background-position` a partir das proporções da imagem e da moldura, mantendo o assunto centralizado entre os diferentes arquivos responsivos.
- Validada a sintaxe de `main.js` e a matemática do recorte em três proporções de janela. A verificação visual no navegador continua indisponível neste ambiente.

## 19/12/2026 — Refinamento de hierarquia

- Removidos os rótulos pequenos repetidos antes do título principal e dos títulos das seções. Os títulos, textos aprovados, navegação, interações, identidade visual e avisos de imagem permanecem intactos.
- Conferidos os arquivos JavaScript com `node --check` e verificado o equilíbrio de chaves do CSS. A prévia renderizada não pôde ser aberta neste ambiente por restrição de acesso do navegador local.

## 18/12/2026 — PRD e aprovação

- Leitura do briefing (PW-DEV-001 v3.0 adaptado) e do PRD inicial.
- Entrega do PRD completo (24 seções) para aprovação, com duas decisões em aberto: D1 (origem das imagens) e D2 (comparador de resultados).
- PRD revisado aprovado pela Pegasus Websites: D1 — imagens geradas por IA, fornecidas externamente; D2 — seção "Inspeção" com três pontos selecionáveis, sem comparador antes/depois.
- Build da página propositalmente adiado até a entrega das imagens, por instrução explícita.

## 18–19/12/2026 — Implementação

Recebidas as 12 fotos originais e autorizada a implementação completa. Construído a partir delas:

- Estrutura semântica completa em `index.html`: abertura, Inspeção, Serviços, Processo, Dúvidas, encerramento e rodapé, com link de pular para o conteúdo e página 404 própria.
- Identidade visual em `style.css`: paleta grafite/marfim/azul-petróleo/laranja, tipografia Barlow Condensed + Manrope auto-hospedada, grade de 12/8/4 colunas, espaçamento em múltiplos de 8 px.
- Reflexo de luz animado (hero e encerramento) construído a partir da geometria real de cada fotografia — coordenadas extraídas de cada recorte e gravadas em `light-paths.js`, usadas para montar uma máscara SVG animada por Web Animations API.
- Seção de Inspeção: três pontos reais da macro, zoom sincronizado, lista acessível com `aria-expanded`.
- Acordeão de Serviços: quatro linhas (Lavagem, Polimento, Vitrificação, Higienização), seleção única, foto e texto juntos dentro da linha aberta.
- Seção de Processo com rolagem sincronizada no desktop (três tomadas: Avaliar, Tratar, Conferir) e sequência vertical no celular.
- Diálogo de prévia de mensagem (`<dialog>`), com cópia via Clipboard API, fallback de seleção manual, e modo produção opcional (`config.js`) que nunca é ativado por padrão.
- Otimização de imagens: todas as 12 fotos exportadas em AVIF + WebP, em múltiplos tamanhos por `srcset`, com recortes próprios por faixa para o hero (não apenas escala).
- Respeito a `prefers-reduced-motion` (estados finais imediatos) e a navegação sem JavaScript (todo o conteúdo essencial permanece visível).

### Correções encontradas e aplicadas durante os testes

- **Acordeão de Serviços sem conteúdo visível** (defeito grave): colisão de nome entre a classe `.svc` da seção e a classe `.svc` usada em cada item do acordeão fazia um seletor CSS destinado aos itens fechados atingir também a seção inteira, zerando a altura de todos os painéis — inclusive o aberto. Corrigido renomeando a classe de item para `.svc-item` em `style.css`, `main.js` e no gerador de `index.html`.
- **Contraste insuficiente nos textos apagados do Processo** (desktop, rolagem sincronizada): `opacity: .35` ficava abaixo de 3:1. Ajustado para `.64`.
- **Barra de ação fixa sem landmark**: adicionado `role="region" aria-label="Ação rápida"` em `#cta-bar`.
- **Linha morta em `main.js`**: uma atribuição de `style.clipPath = "none"` antes de aplicar o recorte animado real teria, por especificidade de CSS, cancelado o efeito de brilho permanentemente. Removida antes de chegar a causar problema visível.
- **Direção e ponto inicial do traçado de luz**: o caminho extraído automaticamente para a macro de inspeção e para o hero do celular precisou de ajuste manual (direção invertida num caso, ponto inicial duplicado/torto no outro).

### Verificado e documentado, sem necessidade de correção de código

- Um achado de contraste do `axe-core` nos links "Pedir avaliação" dos painéis de serviço fechados foi investigado a fundo e confirmado como falso positivo da ferramenta diante da técnica de colapso por CSS Grid (`0fr`/`1fr`) — o link tem, de fato, zero área visível quando o painel está fechado. Documentado com evidência em `PROJECT_STATUS.md`.
- Uma aparente ausência de conteúdo na seção de Processo, vista só em capturas de página inteira do Playwright, foi confirmada como artefato do método de captura (que não dispara o `IntersectionObserver` da mesma forma que uma rolagem real) e não um defeito do site.

## 19/12/2026 — Auditoria final e entrega

- Varredura de acessibilidade (`axe-core`) em 7 cenários (desktop, celular, tablet, menu aberto, diálogo aberto, serviço aberto, página 404).
- Auditoria de desempenho: tamanhos de imagem, fontes e scripts medidos e comparados ao orçamento do PRD; transferência inicial real medida via Playwright.
- `Lighthouse` em modo laboratório, mobile e desktop.
- Testes de teclado (Tab, Escape, retorno de foco), de navegação sem JavaScript e de `prefers-reduced-motion` com interação real do navegador.
- Confirmado, com captura de tráfego de rede, que o fluxo de avaliação não envia nenhuma mensagem real em modo demonstração.
- Redigidos `PROJECT_STATUS.md` (registro de aceite com evidências), `README.md` e este changelog.
- Projeto empacotado em ZIP para entrega. Sem publicação e sem commit remoto — nenhuma autorização foi dada para isso.
