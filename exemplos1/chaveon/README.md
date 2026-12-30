# ChaveON — base de landing page para chaveiros (Pegasus Websites)

Site estático em HTML, CSS e JavaScript puro, sem dependências e sem etapa de build.
Esta versão é uma **demonstração comercial fictícia**: não há número, endereço, avaliações ou dados reais.

## Estrutura

```
index.html      estrutura, textos padrão, ícones SVG (sprite) e metadados
style.css       tokens (cores, fontes, espaços), componentes e seções
main.js         comportamento: config, abertura, tema, rolagem, WhatsApp, FAQ, mapa
config.js       TODOS os dados do cliente (edite só este arquivo para a maioria dos casos)
robots.txt  sitemap.xml
assets/fonts    Anton e DM Sans (WOFF2, licença OFL, texto das licenças incluído)
assets/icons    favicon SVG/PNG, apple-touch-icon, símbolo da marca
assets/images   imagens 3D originais (WebP) e imagem de compartilhamento (og-chaveon.jpg)
_fonte-3d/      código que gerou as imagens 3D (opcional, não vai para o servidor)
```

Para ver localmente: `python3 -m http.server` na pasta do projeto e abrir `http://localhost:8000`.

## Transformar a demonstração em site real

1. **`config.js`**
   - `demonstracao: false` (remove o aviso de demonstração do rodapé).
   - `contato.whatsapp`: só números com DDI e DDD, ex. `5543999990000`. Com número preenchido, os botões abrem o WhatsApp com a mensagem do serviço. Sem número, abre o aviso de demonstração.
   - `contato.telefone`, `contato.email`, `local.*` (cidade, UF, bairros, municípios, horário, endereço, CEP, link do Maps) e `redes.*`.
   - `servicos`, `diferenciais`, `faq` e `mensagens`: textos do cliente. Marcadores `{empresa}`, `{cidade}` e `{servico}` são substituídos.
   - `empresa.nome` e `empresa.nomeDestaque` (final do nome que fica em âmbar no logotipo).
2. **Avaliações**: cole em `avaliacoes` somente avaliações reais do Google (`nome`, `nota`, `texto`, `data`, `link`). Enquanto a lista estiver vazia, o site mostra cartões marcados como "Exemplo de layout".
3. **SEO** (ver abaixo).
4. **Publicação**: troque `www.seudominio.com.br` em `robots.txt` e `sitemap.xml`, e envie a pasta por qualquer hospedagem estática com HTTPS.

### Checklist de SEO ao publicar

- [ ] No `index.html`, troque `noindex, nofollow` por `index, follow` (e `seo.indexar: true` no config).
- [ ] Defina `seo.urlCanonica` e descomente `<link rel="canonical">` no `<head>`.
- [ ] Repita título, descrição e `og:image` (URL absoluta) no `<head>`: robôs de redes sociais não executam JavaScript, então só leem o HTML.
- [ ] `seo.dadosEstruturados: true` publica o Schema.org `Locksmith` (só ativa com `demonstracao: false`, cidade e contato preenchidos). Confira com o Teste de Resultados Rich do Google.
- [ ] Preencha `seo.geo` (latitude e longitude) se o cliente tiver endereço público.
- [ ] Cadastre o perfil da empresa no Google. É ele que mais pesa em buscas locais.
- [ ] Em `index.html`, troque os textos que citam "ChaveON" se o nome mudar (título, `og:*`, `aria-label` do logotipo são atualizados pelo `main.js`, mas o HTML original é o que robôs sem JavaScript enxergam).

## Identidade visual

Tudo em `:root` no início do `style.css`:

| Token | Uso |
|---|---|
| `--ambar` `#FFC400` | chamadas de ação, detalhes |
| `--grafite` `#141414`, `--preto` `#090909` | fundos do tema escuro |
| `--metal` `#A1A1AA` | linhas, vias do mapa |
| `--f-titulo`, `--f-texto` | Anton e DM Sans |
| `--chanfro`, `--sec`, `--gutter` | cantos cortados, espaçamentos |

Os dois temas (`[data-theme="dark"]` e `[data-theme="light"]`) estão logo abaixo, com seus próprios valores de superfície, textura e imagem da chave (ouro no claro, aço no escuro).
O logotipo é texto (Anton) mais o símbolo `#marca` no sprite do `index.html`. O favicon fica em `assets/icons/favicon.svg`.

## Imagens

As imagens são ilustrações 3D **originais**, geradas por código (sem banco de imagens, sem direitos de terceiros). São legendadas como "ilustrativas" nas seções em que aparecem como cenário.
Para trocar por fotos reais do cliente, substitua os arquivos (mantendo largura e altura no HTML para evitar salto de layout) ou aponte novos caminhos em `config.js > servicos[].imagem`.

`_fonte-3d/` contém o renderizador (C++), as cenas e o pós-processamento (Python). Compilar: `g++ -O3 -march=native -ffast-math -std=c++17 -pthread rt.cpp -o rt`. Uso: `./rt <cena> <largura> <altura> <amostras> saida.raw`, depois `python3 post.py`. Não é necessário para operar o site.

## Animações e acessibilidade

- Abertura cinematográfica: roda uma vez por sessão. A chave entra no miolo, gira, destrava a haste e as portas se abrem; tem botão "Pular abertura" (ou Esc, Enter, rolagem ou toque), dura cerca de 3,3 s e não bloqueia o carregamento.
- `prefers-reduced-motion`: sem abertura, sem partículas, e a seção de storytelling vira uma lista estática.
- Aparelhos com 2 núcleos ou menos, até 2 GB de memória reportada ou "economia de dados" recebem a classe `lite`, com abertura simplificada e menos camadas animadas.
- Menu mobile com foco preso, `Esc` para fechar e fundo inerte. FAQ com botões e `aria-expanded`. Carrossel por botões, setas do teclado, arrastar e gesto no celular.

## O que foi testado (e o que não foi)

Testado em Chromium automatizado (Playwright), com capturas de tela:

- Desktop 1440, notebook 1280x620, ultrawide 2560, tablet 820, celulares 390 e 320, nos temas escuro e claro.
- Sem erros no console, sem requisições com falha, sem rolagem horizontal.
- Botões de WhatsApp (com e sem número), aviso de demonstração, tema salvo, abertura (uma vez por sessão e pular), menu mobile, FAQ por mouse e teclado, carrossel, `prefers-reduced-motion` e modo `lite`.
- Lighthouse (local, Chromium headless): **desempenho 99–100, acessibilidade 100, boas práticas 100**. SEO fica em 66 apenas por causa do `noindex` da demonstração e vai a 100 com `index, follow`.

**Não testado:** Safari, Firefox, aparelhos físicos (iOS e Android), leitores de tela, redes lentas reais e o carregamento em hospedagem com HTTPS. Faça uma passada em Safari/iPhone e Firefox antes de entregar a um cliente. Pontos a olhar: troca de tema (usa View Transitions, com alternativa) e a chave da seção de storytelling.

## Licenças

Fontes Anton e DM Sans: SIL Open Font License 1.1 (arquivos `OFL-*.txt` em `assets/fonts`).
Código e imagens: criados para este projeto.
