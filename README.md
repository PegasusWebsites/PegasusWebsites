# Pegasus Websites

Site estático em HTML, CSS e JavaScript. Abra `index.html` para visualizar. Para publicar, use uma hospedagem estática e veja a seção "Antes de publicar".

## Estrutura

- `css/style.css`: todo o visual do site (temas claro e escuro, animações, celular e computador).
- `js/main.js`: menu, tema, vitrine animada do topo, antes e depois, canais de contato e formulário para WhatsApp.
- `js/config.js`: WhatsApp e Instagram.
- `js/demo-badge.js`: popup das demonstrações, usado nas oito demos. Fechado, é uma cápsula no canto com o botão de voltar. Aberto, avisa que a marca é fictícia, convida a pedir um site assim pelo WhatsApp de `js/config.js` e mostra o próximo exemplo.
  - Para incluir uma demo nova, acrescente uma linha na lista `DEMOS`, no começo do arquivo, e a captura `nome-d.webp` em `img/previews/`. A ordem da lista é a do "Próximo exemplo": mantenha igual à da vitrine e dos cards em `index.html`.
  - Na tag `<script>` da demo, `data-bar` informa a barra fixa do rodapé, para a cápsula subir junto, e `data-wait` informa a animação de abertura, para o popup esperar. Os dois são opcionais.
  - Em demo com várias páginas, como a NOVA Motors, a tag vai em todas. O popup entra animado só na primeira. Nas outras ele já está no lugar e, se for cobrir algum texto ou link, só aparece quando a pessoa rola.
  - Ao transformar um template em site de cliente, **remova a tag `<script>` desse arquivo**.
- `img/previews/`: capturas das demos usadas no topo e nos cards (`nome-d.webp` 1100×688 para computador, `nome-m.webp` 390×844 para celular). Se mudar o visual de uma demo, troque a captura.
- `fonts/`: fonte Inter hospedada no próprio site (licença inclusa).
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`: ícones da marca.
- `404.html`, `contato.html`, `obrigado.html`, `privacidade.html`: páginas auxiliares.

## Antes de publicar

- `privacidade.html` ainda tem campos marcados como PENDENTE (razão social, CNPJ, canal de contato, base legal e prazo de guarda).
- Configure o domínio real antes de adicionar URLs canônicas e atualizar o `sitemap.xml`.
- Os arquivos `.md` e a pasta `exemplos/degelo/docs/` são documentação interna e não precisam ir para a hospedagem.
- Os dois arquivos `nova-motors-*.zip` guardam o projeto original da NOVA Motors e não fazem parte do site: não envie para a hospedagem. A versão que o site usa é a de `exemplos/nova-motors-site/`.

## Templates demonstrativos

- exemplos/nova-motors-site/: demonstração de concessionária (NOVA Motors), a primeira da vitrine e da lista. Tem doze páginas, com abertura de um carro que desce girando, catálogo com busca por frase e uma página para cada veículo.
  - As páginas saem do gerador que está em `nova-motors-projeto.zip` (`node scripts/gerar.mjs`). Se gerar de novo e copiar para cá, refaça os ajustes da demonstração: a tag do popup no fim de cada página, o `<base>` do `404.html` e, em `css/style.css`, os blocos "Notebook" e "Só na demonstração".
  - As fotos são do Wikimedia Commons e exigem crédito. Mantenha a página `creditos/` e a linha com o autor da foto do carro, abaixo dos exemplos na página inicial.
- exemplos/hotel/: demonstração de página para hotel, com consulta de datas e cálculo de diárias simulados no navegador.
- exemplos/mercado/: demonstração de mercado com encartes e ofertas visuais; preços e condições são cenográficos.
- exemplos/ponto-brasa/: demonstração de hamburgueria com pedido simulado no navegador; imagens e dados ilustrativos.
- A animação da Ponto Brasa usa `burger-closed.webp` (lanche fechado) e seis imagens `camada-*.webp`, uma por ingrediente, recortadas de `burger-open.png`. As posições com o lanche aberto ficam no HTML (`--x`, `--y`, `--w`) e as do lanche fechado em `CLOSED`, no `script.js`. Os outros `burger-*` são originais e não são carregados pela página.
- exemplos/chaveon/: demonstração de chaveiro com marca, conteúdo e canais de atendimento fictícios.
- exemplos/vinco/: demonstração de estética automotiva com pedido de avaliação simulado.
- exemplos/autoescola/: demonstração de autoescola (marca Primeira), com formulário que monta a mensagem. Tem README próprio.
- exemplos/degelo/: demonstração de sorveteria com imagens em 3D e pedido montado na tela. Tem README próprio.
- Os oito templates são acessíveis pela seção “Exemplos de páginas que podemos criar” da página inicial.
- Marcas, ofertas e informações de contato nos templates são fictícias. Os botões de demonstração não abrem WhatsApp, não fazem ligações e não enviam dados. A exceção é o botão "Quero um site assim", que abre o WhatsApp da Pegasus: ele aparece no popup de todas as demos, com o número de `js/config.js`, e no rodapé da Degelo. Se o número mudar, troque também em `exemplos/degelo/index.html`.
- Para transformar um template em um projeto real, substitua o conteúdo ilustrativo pelos dados autorizados do cliente e configure os canais de contato antes de publicar aquele template como site de negócio.
