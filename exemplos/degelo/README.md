# Degelo

Site demonstrativo de sorveteria, criado pela Pegasus Websites. A marca, os sabores, os horários e a história são fictícios. As imagens são renders 3D ilustrativos, não fotografias.

## Ver o site

Abra `index.html` no navegador. Não há instalação nem build.

Para simular um servidor:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `index.html` | Todo o conteúdo e os textos |
| `404.html` | Página não encontrada |
| `.htaccess` e `_headers` | Configuração da hospedagem |
| `assets/css/tokens.css` | Cores, tipografia, espaços e movimento |
| `assets/css/base.css` | Elementos gerais, botões e acessibilidade |
| `assets/css/secoes.css` | Cada seção, na ordem da página |
| `assets/css/movimento.css` | O que só existe por causa das animações |
| `assets/js/entrada.js` | Decide se a abertura acontece |
| `assets/js/gotas.js` | Gotas, respingos e os quadros usados por todas as animações |
| `assets/js/degelo.js` | Abertura, nome que derrete, topo e barra do celular |
| `assets/js/movimento.js` | Calda entre as seções, títulos, camadas que cedem e entradas |
| `assets/js/sabores.js` | Troca de sabor e filtro |
| `assets/js/pedido.js` | Montagem da mensagem |
| `assets/js/loja.js` | "Aberto agora", no horário de Brasília |
| `assets/img/` | Imagens em AVIF e WebP |
| `assets/fonts/` | Fontes e licenças SIL OFL |
| `docs/render-3d/` | Cenas 3D para gerar novas imagens (não precisa ir para a hospedagem) |

## Editar

**Horários:** altere o texto e os atributos `data-abre` e `data-fecha` de cada linha da tabela. O "aberto agora" lê esses valores. O código não prevê fechamento depois da meia-noite.

**Sabores:** cada um é um `<li class="sabor">` em `index.html`, com uma cor em `assets/css/secoes.css` (`[data-sabor="..."]`) e uma opção no formulário de pedido. O texto precisa de contraste mínimo de 4,5 com o fundo. A cor dos respingos é `--bola`, na mesma linha.

**Cores da marca:** `assets/css/tokens.css`.

**Animações:** cada uma tem um bloco comentado em `assets/js/movimento.js`; apague o bloco para desligá-la. Para desligar tudo de uma vez, tire do `index.html` a linha desse arquivo: a abertura e a troca de sabor continuam.

**Nova imagem para o topo:** as três camadas (`hero-centro`, `hero-lados` e `hero-poca`) têm recortes pretos onde uma cobre a outra. Por isso as bolas se movem sempre juntas; mantenha isso ao mexer no código.

**Nova bola de sorvete:** acrescente o sabor em `docs/render-3d/cena.py` e rode, com Python 3.13:

```bash
pip install bpy
```

```bash
python docs/render-3d/cena.py sabor-pistache pistache.png 1120 16
```

O resultado é um PNG transparente, que ainda precisa ser convertido para AVIF e WebP em 480 e 960 px de largura.

## Adaptar para um cliente real

1. Preencha `data-whatsapp` no `<dialog>` com DDI, DDD e número, só dígitos. O botão de envio aparece sozinho.
2. Troque sabores, textos, horários, endereço e as informações de alergênicos por dados confirmados pelo cliente.
3. Troque os renders por fotografias reais ou mantenha a indicação de imagem ilustrativa.
4. Remova os avisos de demonstração do Hero, da história, do pedido e do rodapé, e a tag `<script>` do `demo-badge.js`.
5. Remova a linha `robots` com `noindex`.
6. Adicione `<link rel="canonical">` e use URL completa em `og:image`.
7. Troque o JSON-LD pelo modelo abaixo, só com dados visíveis na página.

```json
{
  "@context": "https://schema.org",
  "@type": "IceCreamShop",
  "name": "NOME",
  "url": "https://DOMINIO/",
  "image": "https://DOMINIO/assets/img/compartilhar.jpg",
  "telephone": "+55DDDNUMERO",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "RUA, NUMERO",
    "addressLocality": "CIDADE",
    "addressRegion": "UF",
    "postalCode": "CEP",
    "addressCountry": "BR"
  },
  "openingHoursSpecification": [
    { "@type": "OpeningHoursSpecification", "dayOfWeek": ["Tuesday", "Wednesday", "Thursday"], "opens": "12:00", "closes": "21:00" }
  ],
  "sameAs": ["https://www.instagram.com/PERFIL"],
  "hasMenu": {
    "@type": "Menu",
    "hasMenuSection": {
      "@type": "MenuSection",
      "name": "Sabores",
      "hasMenuItem": [{ "@type": "MenuItem", "name": "SABOR", "description": "DESCRICAO" }]
    }
  }
}
```

## Publicar

Envie o conteúdo desta pasta para a raiz do domínio ou subdomínio. `docs/` e os arquivos `.md` não precisam ir.

| Hospedagem | Configuração |
|---|---|
| Apache (a maioria das hospedagens compartilhadas) | `.htaccess`, já pronto |
| Netlify ou Cloudflare Pages | `_headers`, já pronto |

O `.htaccess` começa com ponto e pode ficar oculto no computador. Confira se ele foi enviado.

Os dois arquivos cuidam de cache, compressão e segurança. A página `404.html` só funciona com o site na raiz do domínio, não em subpasta.

Para exibir o site dentro de um `iframe` em outro domínio, acrescente esse domínio em `frame-ancestors`.

**Antes de publicar:**

1. O botão "Quero um site assim" usa o número de `js/config.js`, da raiz do site da Pegasus. Se ele mudar, troque também em `index.html`.
2. Use a URL completa em `og:image`.
3. Confirme o HTTPS na hospedagem.

## Privacidade

O site não usa cookies, rastreadores ou serviços externos, e não guarda nada no navegador.
