# Autoescola Primeira: site de demonstração

PW-DEV-DRIVING-001 · Pegasus Websites

A escola, o endereço, os horários e os contatos são fictícios. O site avisa isso no topo e no rodapé, e está fora dos buscadores.

## Como abrir

Abra `index.html` no navegador. Não há instalação nem etapa de build. Para testar como em um servidor:

```
python3 -m http.server 8000
```

A abertura aparece uma vez por sessão. Para vê-la de novo, abra o site em outra aba.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `index.html` | Página principal, textos e dados estruturados |
| `privacidade.html`, `404.html` | Páginas auxiliares |
| `assets/js/config.js` | **WhatsApp e rota do mapa** |
| `assets/css/tokens.css` | **Cores, fontes e medidas da marca** |
| `assets/css/base.css`, `secoes.css`, `movimento.css` | Elementos comuns, seções e animações |
| `assets/js/partida.js` | Decide, antes de a página pintar, se a abertura aparece |
| `assets/js/abertura.js` | Abertura "O nome na pista" |
| `assets/js/movimento.js` | A Faixa, a baliza e as entradas |
| `assets/js/navegacao.js` | Menu e barra fixa do celular |
| `assets/js/contato.js` | Formulário, WhatsApp e avisos da demonstração |

## Adaptar para um cliente real

1. Preencher o BRIEFING.md e revisar o PRD.
2. `config.js`: colocar o número do WhatsApp e o link da rota. Com o número preenchido, os botões passam a abrir a conversa.
3. `index.html`, `privacidade.html` e `404.html`: trocar os textos e remover o bloco `aviso-demo`, o aviso do rodapé e a tag `<script>` do `demo-badge.js`.
4. Trocar o nome na abertura (`abertura__nome`), o símbolo `#marca` e o `assets/svg/icone.svg`.
5. `tokens.css`: ajustar as cores ao logotipo.
6. Trocar as fotos em `assets/img`, mantendo os nomes e tamanhos, e a imagem de compartilhamento.
7. Trocar `https://example.com/` pelo domínio em `index.html`, `robots.txt` e `sitemap.xml`.
8. Completar o `LocalBusiness` com telefone, CEP, estado e coordenadas.
9. Remover a linha `robots` com `noindex` dos arquivos HTML e liberar o `robots.txt`.
10. Incluir CNPJ, credenciamento no Detran e responsável pelos dados pessoais.
11. Conferir as regras da CNH no Detran do estado e atualizar a data de revisão na seção "Do cadastro à CNH".

As frases sobre serviços, frota, turmas e método foram escritas para a marca fictícia. Nenhuma deve ir para um cliente sem confirmação.

## Servidor

Os arquivos HTML já trazem uma política de conteúdo (CSP). Na hospedagem, configure também:

```
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

Ative compressão (Brotli ou gzip), cache longo para `assets/fonts` e `assets/img`, e aponte o erro 404 para `404.html`.

## Dados pessoais

O formulário monta a mensagem no navegador e abre o WhatsApp. O site não envia nem grava nome, telefone ou categoria. Não há cookies nem medição. Se o cliente quiser métricas, a política de privacidade precisa mudar.

## Dependências

Nenhuma biblioteca. As fontes Archivo e Overpass (licença OFL 1.1) estão no projeto, reduzidas aos caracteres do português.

Fotos do Pexels, com cortes e tratamento de cor:
[17045300](https://www.pexels.com/photo/car-driving-down-the-street-at-dusk-17045300/),
[9518026](https://www.pexels.com/photo/man-in-gray-dress-shirt-sitting-on-car-seat-9518026/),
[17506588](https://www.pexels.com/photo/person-on-motorbike-at-night-17506588/),
[13633258](https://www.pexels.com/photo/a-person-driving-a-toyota-car-13633258/),
[36314206](https://www.pexels.com/photo/scenic-empty-highway-at-dawn-36314206/).
As fotos mostram marcas de carro. Em um projeto real, use fotos da própria autoescola.

## Limitações

- Testado em Chromium. Falta conferir em Safari e Firefox, de preferência em aparelhos reais.
- Sem JavaScript, o conteúdo e a navegação funcionam, mas a Faixa e as animações não aparecem, e o formulário não monta a mensagem.
- O mapa é uma ilustração.
