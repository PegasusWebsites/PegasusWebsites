# Pegasus Websites

Site estático em HTML, CSS e JavaScript. Abra `index.html` para visualizar ou publique a pasta em uma hospedagem estática.

## Personalização

- O cabeçalho e o rodapé servem `logo.webp` e `logo1.webp`, com os PNGs originais como alternativa para navegadores antigos. O favicon e o ícone do iPhone usam PNGs pequenos (`favicon-32.png` e `apple-touch-icon.png`) para compatibilidade.
- `js/config.js` reúne os dados de contato. Sem número configurado, o link abre o WhatsApp com a mensagem pronta e deixa a escolha do destinatário para a pessoa; preenchendo `whatsapp` com DDI e DDD, ele abre a conversa da Pegasus. Nenhum e-mail comercial foi fornecido; por isso, ele não aparece na interface.
- Textos, perguntas e projetos demonstrativos ficam em `index.html`. Os projetos sinalizados como conceito devem ser substituídos por trabalhos reais antes de divulgar como portfólio.
- `privacidade.html` ainda contém um aviso de conteúdo pendente; revise e complete essa página antes de publicar.
- Configure o domínio real antes de adicionar URLs canônicas e um sitemap com endereços públicos.

## Estrutura

- `css/style.css`: identidade visual, animações e adaptação para celular e desktop.
- `js/main.js`: menu, tema, barra de leitura, animações 3D, canais flutuantes de contato e formulário para WhatsApp.
- `404.html`, `contato.html`, `obrigado.html` e `privacidade.html`: páginas auxiliares.


## Atualização: contato na página inicial
Os botões de orçamento levam à seção `#contato`, no fim de `index.html`, com canais de WhatsApp e Instagram e formulário. O envio abre o WhatsApp com a mensagem preenchida. Como o número comercial ainda não foi informado, a pessoa escolhe o destinatário no próprio WhatsApp. `contato.html` agora só redireciona para essa seção.

## Templates demonstrativos

- exemplos/hotel/: demonstração de página para hotel, com consulta de datas apenas simulada no navegador.
- exemplos/mercado/: demonstração de mercado com encartes e ofertas visuais; preços e condições são cenográficos.
- exemplos/ponto-brasa/: demonstração de hamburgueria com pedido simulado no navegador; imagens e dados ilustrativos.
- As imagens usadas na demonstração Ponto Brasa estão em WebP e mantêm transparência para a animação.
- exemplos/chaveon/: demonstração de chaveiro com marca, conteúdo e canais de atendimento fictícios.
- exemplos/vinco/: demonstração de estética automotiva com pedido de avaliação simulado.
- Os cinco templates são acessíveis pela seção “Exemplos de páginas que podemos criar” da página inicial.
- Marcas, ofertas e informações de contato nos templates são fictícias. Os botões de demonstração não abrem WhatsApp, não fazem ligações e não enviam dados.
- Para transformar um template em um projeto real, substitua o conteúdo ilustrativo pelos dados autorizados do cliente e configure os canais de contato antes de publicar aquele template como site de negócio.
