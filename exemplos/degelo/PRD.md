# PRD: Degelo, sorveteria (projeto demonstrativo)

| | |
|---|---|
| Código | PW-DEV-ICE-001 |
| Versão | 1.0, aprovada |
| Natureza | Peça de portfólio da Pegasus Websites com marca fictícia |
| Prancha visual | `docs/direcao-de-arte.png` |

## 1. Objetivo

Mostrar a donos de sorveteria o nível de site que a Pegasus entrega. São dois públicos:

- **Visitante simulado:** o cliente da sorveteria, que precisa sentir vontade e saber como pedir ou visitar.
- **Visitante real:** o dono de sorveteria, que precisa pensar "quero um desses".

A segunda leitura não interrompe a primeira: há um aviso discreto de demonstração e um convite da Pegasus somente no rodapé.

## 2. Conceito

**Degelo** é o instante em que o sorvete começa a ceder na borda, quando fica mais cremoso. A marca vive desse minuto.

- Headline: **"Coma antes que derreta."**
- Tom: seco, bem-humorado e apetitoso. Frases curtas, sem diminutivos nem exclamações em série.
- Personalidade: adulta, brasileira, sensorial.

**O elemento memorável:** o nome da marca derrete enquanto a pessoa navega. No topo, "Degelo" está inteiro; ao rolar a página, as letras perdem matéria; no rodapé, sobra quase nada, com a frase "O seu já derreteu." e o botão "Servir outro", que volta ao topo e recompõe o nome. Desde a versão 1.3, o resto da página acompanha o mesmo gesto: tudo escorre, pinga, amassa ou se recompõe, e nada se mexe por outro motivo.

## 3. O que é fictício

| Item | Tratamento |
|---|---|
| Marca, história e sabores | Fictícios, com aviso visível no topo e no rodapé |
| Imagens | Renders 3D próprios, identificados como ilustrativos, nunca como fotos |
| Endereço | "Endereço de demonstração", sem rua ou mapa reais |
| WhatsApp | Sem número. O botão mostra a mensagem que seria enviada e avisa que é uma demonstração |
| Preços, avaliações, prêmios | Não entram |

Uma busca simples na web não encontrou sorveteria chamada Degelo. Isso **não** equivale a uma pesquisa de marca no INPI, necessária se o nome vier a ser usado comercialmente.

## 4. Conteúdo

**Sabores (8):**

| Frutas | Cremosos |
|---|---|
| Jabuticaba | Pistache |
| Cupuaçu | Coco queimado |
| Maracujá | Doce de leite com flor de sal |
| Goiaba com queijo | Chocolate 70% |

**Formatos:** copo, casquinha e pote para levar.
**Fora do escopo:** picolés, milk-shakes, açaí e promoções.

## 5. Estrutura

Uma landing page, nesta ordem:

| # | Seção | Propósito | Composição |
|---|---|---|---|
| 1 | Cabeçalho | Orientar | Nome que derrete, 3 links e "Pedir" |
| 2 | Hero | Desejo imediato | Imagem de ponta a ponta com o nome gigante; texto e botões na base |
| 3 | Sabores | Escolher | Um sabor por vez em tela cheia: a cor do fundo muda, a bola troca e a lista de nomes serve de navegação. Filtro: todos, frutas, cremosos |
| 4 | Como servir | Decidir o formato | Copo, casquinha e pote em escala real entre si, sobre uma única linha de base |
| 5 | O minuto do degelo | Contar a marca | Texto editorial curto e um close da textura |
| 6 | Visite | Levar à loja | Horários em tabela, com "aberto agora" calculado no fuso de Brasília |
| 7 | Dúvidas | Remover objeções | 5 perguntas: alergênicos, retirada, encomendas, transporte e formatos |
| 8 | Final e rodapé | Converter | Nome derretido, "Servir outro", aviso e convite da Pegasus |

Ficam de fora a galeria (não há loja para mostrar) e as avaliações (não há clientes reais).

**Botões do Hero:** "Conheça nossos sabores" e "Peça pelo WhatsApp".
**No celular:** barra fixa com "Pedir", que aparece depois do Hero e some no rodapé.

## 6. Direção de arte

### Paleta

| Nome | Hex | Uso |
|---|---|---|
| Pistache | `#CBD7A2` | Cor principal: abertura, Hero e final |
| Casca | `#2B0F22` | Textos e fundos escuros |
| Polpa | `#8E2C57` | Ação e destaque, com moderação |
| Leite | `#FAFAF6` | Áreas de leitura |

Contraste medido: Casca/Pistache 11,5; Casca/Leite 16,8; Polpa/Leite 7,6; Polpa/Pistache 5,2. Todos passam na AA (4,5). **Não usar em texto:** Leite/Pistache (1,5) e Polpa/Casca (2,2).

Na seção de sabores, cada sabor traz a própria cor de fundo, com o contraste do texto verificado um a um.

### Tipografia

- **Climate Crisis** (variável): nome da marca, headline e nomes dos sabores. O eixo da fonte permite derreter as letras de fato. Uso só em tamanhos grandes.
- **Instrument Sans** (variável): todo o restante.

Ambas têm licença SIL OFL e ficam hospedadas no próprio site. Peso final: 53 KB no total.

### Imagem

Renders 3D feitos no Blender para este projeto: 1 cena de Hero, 8 sabores, 3 formatos e 1 close. Todas foram produzidas; as cenas estão em `docs/render-3d/`.

### Forma

Cantos retos por padrão; curvas só onde algo derrete. Sem cards, sem gradientes decorativos, sem ícones de sorvete.

## 7. Movimento

**Abertura, 1,55 s:**

| Tempo | Acontece |
|---|---|
| 0 a 0,4 s | Fundo pistache; a bola do meio cai |
| 0,4 a 1 s | No toque, ela amassa e respinga, e as outras duas saltam de trás dela |
| 0,6 a 1,4 s | A poça se espalha por baixo das três |
| 0,6 a 1,5 s | O nome endurece letra por letra, do derretido ao inteiro |
| 0,7 a 1,55 s | A cena já é o Hero; entram título, texto, botões e aviso, um depois do outro |

As etapas se sobrepõem para caber nesse tempo. A abertura roda ao abrir e ao recarregar a página, mas não ao voltar pelo histórico nem ao chegar direto numa seção. É pulada com clique, tecla ou rolagem, e o conteúdo já está carregado por baixo.

**Durante a página:**

| Onde | O que acontece |
|---|---|
| Entre as seções | A cor da seção de cima escorre sobre a de baixo conforme a rolagem, e o pingo mais comprido solta uma gota |
| Nome | Derrete com a rolagem e pinga nas bolas e no título; a letra sob o ponteiro, ou tocada, derrete e se recompõe |
| Bolas do Hero | Cedem com a rolagem, inclinam-se para o ponteiro como gelatina e respingam ao toque |
| Títulos | Servidos palavra por palavra: caem, amassam e assentam |
| Sabores | A calda desce, a bola antiga derrete até virar poça e a nova se refaz dessa poça; a lista endurece nome a nome |
| Como servir | A linha é traçada e cada peça pousa nela; com o mouse, a peça dá um salto |
| O minuto do degelo | A foto se aproxima e desliza dentro da moldura |
| Visite | Uma gota percorre a tabela e para no dia de hoje |
| Dúvidas | A resposta abre devagar e a gota do ícone cai |
| Final | O monte se espalha até virar poça |
| Pedido | O painel desliza; as bolas escolhidas caem sobre a mensagem e derretem quando são tiradas |
| Botões | A calda desce e cobre |

Depois de cinco segundos parada, a página não se mexe sozinha: só responde à rolagem, ao ponteiro e ao toque.

**Movimento reduzido:** sem abertura, sem calda nem gotas, nome estático e trocas instantâneas. Sem JavaScript, a página também aparece inteira.

O derretimento das letras redesenha texto, ao contrário de `transform` e `opacity`. Por isso as letras mudam em degraus inteiros, iguais para todas, e o navegador reaproveita cada forma. Medido em celular simulado, com processador quatro vezes mais lento, a rolagem se mantém em 60 quadros por segundo.

## 8. Tecnologia

HTML5, CSS e JavaScript puros, sem framework, build ou biblioteca.

```
degelo/
├── index.html
├── assets/
│   ├── css/      tokens, base, seções
│   ├── js/       módulos por função
│   ├── img/      AVIF e WebP em vários tamanhos
│   └── fonts/
├── docs/
├── PRD.md
├── PROJECT_STATUS.md
└── README.md
```

O conteúdo fica no HTML e funciona sem JavaScript.

## 9. SEO e AEO/GEO

- Título, descrição, Open Graph, hierarquia de títulos e respostas diretas nas dúvidas.
- Dados estruturados no ar: apenas `WebSite` e `WebPage`. Declarar uma `IceCreamShop` inexistente seria informar um negócio falso aos buscadores.
- O README trará o modelo de `IceCreamShop` e `Menu` pronto para clientes reais.
- `noindex` por padrão, até você decidir domínio e estratégia.

## 10. Critérios de aceite

| Área | Meta |
|---|---|
| Lighthouse mobile | 90+ em desempenho; 95+ em acessibilidade e boas práticas |
| LCP / CLS | até 2,5 s / até 0,1, em teste de laboratório |
| Carga inicial no celular | até 900 KB |
| JavaScript | até 30 KB comprimido |
| Acessibilidade | WCAG 2.2 AA como objetivo; teclado completo; zoom de 200% |
| Larguras testadas | 360, 390, 768, 1024, 1440 e 1920 px |
| Privacidade | Sem cookies, rastreadores ou coleta de dados; nada é guardado no navegador |

A nota de SEO do Lighthouse cai com `noindex`; isso é esperado.

## 11. Regras de trabalho

O Prompt Base original não foi fornecido. Até recebê-lo, valem estas regras, que você pode corrigir:

1. Nenhum código antes da aprovação deste PRD.
2. Nada é publicado sem autorização explícita.
3. Funcionalidade existente não é removida sem aviso.
4. PRD, status e README acompanham cada etapa.
5. Resultado de teste é relatado como saiu, inclusive falhas.
6. Entrega em ZIP; Git quando houver repositório.

## 12. Riscos

| Risco | Resposta |
|---|---|
| Casquinha ou copo em 3D não convencer | Reduzir a seção a tipografia e escala |
| Animação das letras pesar no celular | Quadros em SVG |
| Visitante achar que a loja existe | Aviso no topo, no pedido e no rodapé |

## 13. Decisões pendentes

Nenhuma impede o início:

1. WhatsApp ou link da Pegasus para o convite do rodapé. Sem isso, o convite fica sem botão.
2. Domínio e hospedagem.
3. Texto do Prompt Base original.

## 14. Ajustes feitos na implementação

| PRD aprovado | Entregue | Motivo |
|---|---|---|
| Troca de sabor "com máscara orgânica, como uma colherada" | Uma calda com pingos desce e troca a cor | Mais ligada ao conceito de degelo e mais leve |
| Formatos na ordem copo, casquinha, pote | Copo, pote, casquinha | A casquinha, mais alta, ocupa o espaço ao lado do título |
| Aviso de demonstração no topo | Aviso dentro do Hero, no pedido e no rodapé | Uma faixa no topo disputava com o nome |
| Só o nome se mexe; o resto da página fica quieto | Todas as seções têm movimento (versão 1.3) | Pedido da Pegasus em 29/12/2026: havia poucas animações |
| Abertura de 1,4 s, uma vez por sessão | 1,55 s, sempre que a página é aberta ou recarregada | Mais etapas, e quem recarrega espera ver a abertura de novo |

## 15. Aprovação

- [x] PRD aprovado pela Pegasus Websites em 25/12/2026
