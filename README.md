# Pegasus Websites

Site estático em HTML, CSS e JavaScript. Abra `index.html` para visualizar ou publique a pasta em uma hospedagem estática.

## Personalização

- `logo.png` é usado no cabeçalho; `logo1.png` é usado como favicon, ícone do iPhone e marca compacta do rodapé.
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
