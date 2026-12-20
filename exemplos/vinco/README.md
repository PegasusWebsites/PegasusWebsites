# VINCO Estética Automotiva — demo

Landing page de demonstração/portfólio (Pegasus Websites) para uma marca fictícia de estética automotiva. HTML5, CSS3 e JavaScript puros — **sem build, sem frameworks, sem dependências** — pronta para qualquer hospedagem estática.

Antes de qualquer alteração, leia `PRD.md` (escopo aprovado) e `PROJECT_STATUS.md` (o que foi testado e com que resultado). Este projeto é uma **demonstração**: não existe empresa real, endereço, cliente ou número de WhatsApp configurado por padrão — veja a seção "Regras que não podem ser quebradas" no fim deste documento antes de publicar qualquer coisa.

## Rodar localmente

Não há instalação nem build. Basta servir a pasta como arquivos estáticos — abrir `index.html` direto no navegador (`file://`) funciona para uma primeira olhada, mas módulos como `fetch`/`<picture>` com `srcset` relativo se comportam melhor atrás de um servidor:

```bash
cd vinco
python3 -m http.server 8822
# depois abra http://localhost:8822/
```

Qualquer servidor estático serve (`npx serve`, extensão "Live Server" do VS Code, etc.) — o projeto não depende de nenhum deles.

## Estrutura do projeto

```
index.html          página principal
404.html            página de erro (reaproveita a mesma identidade visual)
style.css           todo o CSS (tokens no :root, componentes, media queries, prefers-reduced-motion)
main.js             menu, inspeção, serviços, processo, reflexos e prévia do WhatsApp
cloth.js            abertura em canvas, repetição e interrupção da animação
config.js           configuração pública: modo demo/produção, número de WhatsApp, textos das mensagens
light-paths.js       coordenadas dos reflexos que orientam o brilho em SVG
favicon.svg          monograma "V" da marca
PRD.md               escopo aprovado (não é para editar sem reabrir uma aprovação)
PROJECT_STATUS.md     registro de testes e auditoria, com evidências
assets/img/          fotos em AVIF + WebP, em vários tamanhos (srcset)
assets/fonts/        Barlow Condensed e Manrope, auto-hospedadas em WOFF2, com as licenças OFL
```

## Abertura com microfibra

Abra a página no topo, sem uma âncora na URL. O tecido é desenhado por `cloth.js` e sai em 1,42 s. Um toque, tecla ou rolagem interrompe a animação. O botão “Rever abertura” retorna ao topo para repetir a passagem. Com movimento reduzido, a página abre diretamente e o botão fica oculto. O efeito é dispensado se o script demorar a carregar.

## Entradas na rolagem

Os blocos com `data-reveal` entram uma vez ao chegar à tela. Em `index.html`, use `title` para títulos, `copy` para textos de apoio, `photo` para fotografias, `row` para linhas de lista e `background` para a imagem de fundo. O trecho `scrollReveal` de `main.js` acompanha a posição dos blocos. A duração e o deslocamento ficam em `style.css`, junto de `vinco-reveal`.

## Trocar fotos

Cada foto do site tem um "papel" fixo (hero em 3 recortes, macro de inspeção, 4 serviços, 3 etapas do processo, encerramento). Para trocar uma foto existente por outra:

1. Gere a nova imagem nas mesmas proporções da atual (confira `width`/`height` no `<img>`/`<source>` correspondente em `index.html` — trocar a proporção desloca o enquadramento e pode cortar o assunto principal).
2. Exporte nos tamanhos (larguras) que já existem para aquele papel — por exemplo, o hero do celular tem `480w`, `640w` e `852w` em AVIF e WebP. Veja os nomes de arquivo em `assets/img/` para replicar o padrão `nome-base-LARGURAw.formato`.
3. Otimize para AVIF e WebP. Se você tiver Python com Pillow (`pip install --break-system-packages pillow pillow-avif-plugin`), um script simples de exportação em lote é suficiente; qualidade 68–72 (AVIF) e 82–88 (WebP) mantém o peso dentro do orçamento da seção 16 do PRD sem perder nitidez perceptível.
4. Substitua os arquivos em `assets/img/` mantendo exatamente os mesmos nomes, **ou** atualize os caminhos correspondentes em `index.html` se os nomes mudarem.
5. Se a foto é a **principal do hero** ou a de **encerramento** (as que têm o brilho animado), veja a seção seguinte — o reflexo precisa ser recalibrado para a nova foto, senão a luz vai deslizar sobre uma área sem reflexo real.
6. Atualize o `alt` de cada `<img>` para descrever a nova cena (o PRD exige `alt` descritivo, nunca vazio nas fotos de conteúdo) e a legenda "Imagem ilustrativa gerada por IA" permanece — toda imagem do site precisa manter essa identificação se continuar sendo gerada por IA.

## Recalibrar a máscara de luz (reflexo animado)

O brilho que desliza sobre a lataria no hero e no encerramento não é um efeito genérico — ele segue o contorno real do reflexo em **cada foto específica**, usando coordenadas de pixel gravadas em `light-paths.js`:

```js
"hero-desktop": { w: 1586, h: 992, align: "xMaxYMid", peak: 46,
  points: [[898,343], [909,360], ... ] }
```

- `w`/`h`: dimensões (em pixels) da imagem usada como referência para essas coordenadas — devem bater com o arquivo real daquele recorte.
- `points`: uma sequência de coordenadas `[x, y]`, do início ao fim do reflexo, traçando o caminho que a luz percorre na foto.
- `peak`: a largura máxima (em pixels) da faixa de luz no ponto mais brilhante.
- `align`: como a máscara se ajusta ao `<img>` real na tela (`preserveAspectRatio` do SVG) — normalmente não precisa mudar ao trocar só a foto, só a geometria do reflexo em si.

Para recalibrar depois de trocar uma foto:

1. Abra a nova imagem em qualquer editor que mostre a posição do cursor em pixels (Photoshop, GIMP, Photopea, ou até o inspetor de imagem do navegador).
2. Marque de 8 a 20 pontos ao longo do reflexo real, do início ao fim, anotando as coordenadas `x,y`.
3. Substitua a lista `points` da chave correspondente (`hero-desktop`, `hero-mobile`, `hero-tablet` ou `closing`) por essas coordenadas, e ajuste `w`/`h` para as dimensões da nova imagem.
4. Recarregue a página e observe a animação pelo botão “Rever abertura” — ajuste `peak` se a faixa parecer larga ou fina demais para aquele reflexo.

Na seção “Onde olhar na pintura”, cada item da lista usa `data-x` e `data-y` para definir a posição em porcentagem da foto, medida a partir do canto superior esquerdo. O marcador e o centro da ampliação usam o mesmo par de coordenadas. Ao trocar a imagem, mantenha todas as versões com proporção 3∶2 e o mesmo enquadramento. Atualize também os textos e a descrição acessível de cada recorte.

## Editar serviços

Em telas a partir de 960 px, a foto da opção aberta acompanha a altura da lista à esquerda. Em telas menores ela aparece dentro do próprio serviço. Sem JavaScript, todas as opções ficam visíveis.

Os quatro serviços (Lavagem, Polimento, Vitrificação, Higienização) são itens `<li class="svc-item">` dentro de `<ul id="svc-list">`, em `index.html`. Cada um tem: um botão de cabeçalho (título + resumo de uma linha), uma foto (`<picture>` com `srcset`) e um texto. Para editar título, resumo ou texto, altere diretamente o HTML daquele item. Para trocar a pergunta/resposta de abertura associada a um serviço, veja também a seção 12 do PRD — o texto deve continuar descrevendo o problema do visitante, não um discurso de vendas com números inventados.

O **texto da mensagem de WhatsApp** de cada serviço fica separado, em `config.js` (`messages.lavagem`, `messages.polimento`, etc.) — editar o texto do card não muda a mensagem, e vice-versa; são duas coisas intencionalmente independentes.

## Configurar o WhatsApp (sair do modo demonstração)

Tudo fica em `config.js`:

```js
window.VINCO_CONFIG = {
  demo: true,                         // true = nunca envia nada de verdade
  whatsapp: { number: "" },           // só dígitos, com código do país e DDD
  messages: { ... }
};
```

- **Enquanto `demo: true`**, "Pedir avaliação" sempre abre a prévia local ("Prepare sua mensagem"), com aviso de demonstração e botão de copiar — nunca existe link de WhatsApp na página, mesmo que um número esteja preenchido.
- **Para ativar o envio real**, troque `demo` para `false` e preencha `whatsapp.number` com o número real, só dígitos (ex.: `"5544999999999"`). Isso faz três coisas automaticamente: o CTA final passa a dizer "Pedir avaliação pelo WhatsApp", um link direto (`wa.me`) aparece no rodapé da seção final, e a prévia ganha um botão "Abrir no WhatsApp" além do de copiar.
- Isso só deve ser feito **quando existir um negócio real por trás do site** — nunca para a demonstração/portfólio. Veja "Regras que não podem ser quebradas" abaixo.

## Verificar as licenças das fontes

Barlow Condensed e Manrope são distribuídas sob a **SIL Open Font License (OFL)**, que permite uso comercial e auto-hospedagem dos arquivos WOFF2. As licenças completas estão em `assets/fonts/LICENSE-BarlowCondensed.txt` e `assets/fonts/LICENSE-Manrope.txt` — mantenha esses arquivos junto do projeto se publicar, e não redistribua os `.woff2` fora do contexto do site sem o aviso de licença.

## Testar

Não há suíte de testes automatizada empacotada no projeto (ver `PROJECT_STATUS.md` para o que foi verificado e como). Para conferir o site depois de uma alteração:

- **Sem JavaScript**: desative o JS do navegador e confirme que texto, fotos, serviços, perguntas e a mensagem geral continuam visíveis (só a prévia, o zoom interativo e o acordeão animado dependem de JS).
- **Movimento reduzido**: ative "reduzir movimento" no sistema operacional e confirme que as animações não aparecem — o conteúdo deve surgir já no estado final.
- **Teclado**: navegue só com Tab/Shift+Tab/Enter/Escape pelo menu e pela prévia de mensagem; o foco não deve escapar do menu/diálogo aberto, e Escape deve fechar e devolver o foco a quem abriu.
- **Larguras**: pelo menos 390 px (celular), 768 px (tablet) e 1440 px (desktop) — o layout é fluido, mas vale olhar os extremos depois de qualquer mudança de conteúdo.
- **Console**: abra as ferramentas de desenvolvedor e confirme que não há erros ao carregar, rolar, abrir o menu, os serviços e a prévia.

## Reverter uma versão

O projeto não inclui controle de versão próprio (não há commit remoto nem publicação autorizados nesta etapa — veja abaixo). Para voltar a um estado anterior:

- Se você mantém este projeto em Git localmente, `git log` e `git checkout <commit> -- .` (ou `git revert`) na sua própria cópia.
- Sem Git, a forma mais simples é manter cópias datadas da pasta inteira antes de alterações grandes (ex.: `vinco-2026-12-18/`, `vinco-2026-12-19/`) e voltar a copiar a versão anterior por cima quando necessário. Os três arquivos que mais mudam entre ajustes de conteúdo são `index.html`, `config.js` e `light-paths.js` — eles são os primeiros a conferir ao comparar duas versões.

## Regras que não podem ser quebradas

Estas condições vieram do briefing original e do PRD aprovado, e continuam valendo para qualquer trabalho futuro neste projeto:

- Não inventar endereço, cliente, preço, avaliação, prêmio, garantia, prazo ou urgência.
- Toda imagem gerada por IA permanece identificada como tal, junto da imagem.
- Nenhuma foto com pessoas, placas ou dados identificáveis.
- `demo: true` em `config.js` enquanto não houver um negócio real por trás do site.
- A tag `noindex, nofollow` só deve ser removida no dia em que o site for, de fato, publicado como site real de um negócio real.
- Nenhuma publicação, commit remoto ou ação além do ambiente local sem autorização explícita de quem aprovou o PRD.
