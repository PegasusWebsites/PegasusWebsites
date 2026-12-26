# Pegasus Websites

Site estático em HTML, CSS e JavaScript. Abra `index.html` para visualizar ou publique a pasta inteira em uma hospedagem estática.

## Estrutura

- `css/style.css`: todo o visual do site (temas claro e escuro, animações, celular e computador).
- `js/main.js`: menu, tema, vitrine animada do topo, antes e depois, canais de contato e formulário para WhatsApp.
- `js/config.js`: WhatsApp e Instagram.
- `js/demo-badge.js`: aviso "apenas uma demonstração" com o botão de voltar, usado nas sete demos. Ele começa recolhido e abre com um clique. Ao transformar um template em site de cliente, **remova a tag `<script>` desse arquivo**.
- `img/previews/`: capturas das demos usadas no topo e nos cards (`nome-d.webp` 1100×688 para computador, `nome-m.webp` 390×844 para celular). Se mudar o visual de uma demo, troque a captura.
- `fonts/`: fonte Inter hospedada no próprio site (licença inclusa).
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`: ícones da marca.
- `404.html`, `contato.html`, `obrigado.html`, `privacidade.html`: páginas auxiliares.

## Antes de publicar

- `privacidade.html` ainda tem campos marcados como PENDENTE (razão social, CNPJ, canal de contato, base legal e prazo de guarda).
- Configure o domínio real antes de adicionar URLs canônicas e atualizar o `sitemap.xml`.
- Os arquivos `.md` e a pasta `exemplos/degelo/docs/` são documentação interna e não precisam ir para a hospedagem.

## Templates demonstrativos

- exemplos/hotel/: demonstração de página para hotel, com consulta de datas e cálculo de diárias simulados no navegador.
- exemplos/mercado/: demonstração de mercado com encartes e ofertas visuais; preços e condições são cenográficos.
- exemplos/ponto-brasa/: demonstração de hamburgueria com pedido simulado no navegador; imagens e dados ilustrativos.
- A animação da Ponto Brasa usa `burger-closed.webp` (lanche fechado) e seis imagens `camada-*.webp`, uma por ingrediente, recortadas de `burger-open.png`. As posições com o lanche aberto ficam no HTML (`--x`, `--y`, `--w`) e as do lanche fechado em `CLOSED`, no `script.js`. Os outros `burger-*` são originais e não são carregados pela página.
- exemplos/chaveon/: demonstração de chaveiro com marca, conteúdo e canais de atendimento fictícios.
- exemplos/vinco/: demonstração de estética automotiva com pedido de avaliação simulado.
- exemplos/autoescola/: demonstração de autoescola (marca Primeira), com formulário que monta a mensagem. Tem README próprio.
- exemplos/degelo/: demonstração de sorveteria com imagens em 3D e pedido montado na tela. Tem README próprio.
- Os sete templates são acessíveis pela seção “Exemplos de páginas que podemos criar” da página inicial.
- Marcas, ofertas e informações de contato nos templates são fictícias. Os botões de demonstração não abrem WhatsApp, não fazem ligações e não enviam dados. A exceção é o botão "Quero um site assim", no rodapé da Degelo, que abre o WhatsApp da Pegasus. Se o número mudar em `js/config.js`, troque também em `exemplos/degelo/index.html`.
- Para transformar um template em um projeto real, substitua o conteúdo ilustrativo pelos dados autorizados do cliente e configure os canais de contato antes de publicar aquele template como site de negócio.
