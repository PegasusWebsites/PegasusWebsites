/* Popup das demonstrações (Pegasus Websites).
   Fechado, é uma cápsula no canto: avisa que o site é uma demonstração e leva de volta à Pegasus.
   Aberto, convida a pedir um site assim e mostra o próximo exemplo.

   Para usar um template com um cliente real, basta remover a tag <script> deste arquivo.
   Demonstração nova: acrescente uma linha em DEMOS e a captura img/previews/<pasta>-d.webp.

   Atributos opcionais da tag <script>:
   data-bar=".barra.visivel"  barra fixa do rodapé: o seletor da barra seguido da classe que a mostra.
                              A cápsula sobe enquanto ela estiver na tela.
   data-wait="#abertura"      enquanto esse elemento existir na página, o popup fica de fora. */
(function () {
  "use strict";

  /* Pasta e nome com o artigo, na ordem da página inicial. */
  var DEMOS = [
    ["nova-motors-site", "A NOVA Motors"],
    ["vinco", "A Vinco"],
    ["chaveon", "A ChaveON"],
    ["ponto-brasa", "A Ponto Brasa"],
    ["hotel", "O Mar Azul Hotel"],
    ["mercado", "O Quintal Mercado"],
    ["autoescola", "A Autoescola Primeira"],
    ["degelo", "A Degelo"]
  ];

  /* Telas em que a cápsula se recolhe e sai da frente de quem lê: celulares e tablets. */
  var COMPACT = "(max-width: 640px), (max-height: 470px), (hover: none)";

  var script = document.currentScript;
  var barRule = script.getAttribute("data-bar");
  var waitFor = script.getAttribute("data-wait");
  var url = function (path) { return new URL("../" + path, script.src).href; };

  var folder = (location.pathname.match(/\/exemplos\/([^/]+)/) || [])[1];
  var at = DEMOS.findIndex(function (d) { return d[0] === folder; });
  var demo = DEMOS[at];
  var next = demo && DEMOS[(at + 1) % DEMOS.length];

  /* Demonstração com várias páginas: ao passar de uma para outra, o popup já está no lugar, sem repetir a entrada. */
  var inside = false;
  try {
    var from = document.referrer, how = performance.getEntriesByType("navigation")[0].type;
    inside = sessionStorage.getItem("pegasus-demo") === folder && how !== "reload" &&
      (how === "back_forward" || !from || from.indexOf("/exemplos/" + folder + "/") > 0);
  } catch (e) { /* sem armazenamento, o popup entra normalmente */ }

  var about = "Marca, dados e ofertas são fictícios.";
  var message = "Olá! Vi um site de demonstração da Pegasus Websites e quero um site assim para a minha empresa.";
  if (demo) {
    var article = demo[1].charAt(0).toLowerCase();
    about = demo[1] + " foi inventad" + article + " pela Pegasus Websites: marca, dados e ofertas são fictícios.";
    message = "Olá! Vi o site de demonstração d" + article + demo[1].slice(1) + " e quero um site assim para a minha empresa.";
  }

  /* O símbolo da marca, com as três penas soltas para a asa bater. */
  var mark = '<svg class="mark" viewBox="160 290 890 670" aria-hidden="true">' +
    '<path class="feather" d="M176 310C205 420 330 505 677 557L760 560L700 680L615 632C400 615 215 500 176 310Z"/>' +
    '<path class="feather" d="M221 538C260 610 390 665 586 671L640 700L600 790L548 759C390 757 245 672 221 538Z"/>' +
    '<path class="feather" d="M334 751C385 782 455 798 533 802L605 895C480 880 370 825 334 751Z"/>' +
    '<path d="M677 557L879 333L885 451L1030 582L992 649L944 630L890 629C870 627 855 622 843 613L741 745L879 939H682L533 739L615 632Z"/>' +
    '<circle cx="898" cy="532" r="19"/></svg>';
  var icon = function (d) { return '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var arrowLeft = icon("M7.5 3.5 3 8l4.5 4.5M3.5 8H13");
  var arrowRight = icon("M8.5 3.5 13 8l-4.5 4.5M12.5 8H3");
  var whatsapp = '<svg class="wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.472-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.273.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.711.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.36-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.002-5.453 4.438-9.89 9.894-9.89 2.645.001 5.13 1.032 6.988 2.89a9.825 9.825 0 012.893 6.994c-.003 5.452-4.44 9.89-9.893 9.89m8.413-18.304A11.815 11.815 0 0012.044.005C5.487.005.154 5.337.152 11.894c0 2.105.55 4.17 1.594 5.98L0 24l6.28-1.647a11.9 11.9 0 005.707 1.45h.005c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.51-8.42z"/></svg>';

  /* A caixa tem sempre o tamanho do cartão aberto; fechada, um recorte (clip-path) deixa ver só a cápsula.
     Abrir é soltar o recorte: nada muda de lugar na página nem refaz o layout. */
  var css = `
    :host { all: initial }
    * { box-sizing: border-box; margin: 0; padding: 0 }
    a { color: inherit; text-decoration: none }
    button { border: 0; background: none; color: inherit; font: inherit; cursor: pointer }
    svg { display: block; flex: none }
    .icon { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round }
    :focus-visible { outline: 2px solid #fff; outline-offset: 2px }

    .wrap {
      --ease: cubic-bezier(.2, .8, .2, 1);
      --top: calc(100% - 48px);
      --right: calc(100% - var(--w, 48px));
      position: fixed; z-index: 2147483000;
      left: max(18px, env(safe-area-inset-left)); bottom: calc(18px + env(safe-area-inset-bottom));
      width: min(352px, calc(100vw - 24px));
      color: #f5f7fb; font: 500 14px/1.5 -apple-system, BlinkMacSystemFont, "Inter Pegasus", "Segoe UI", system-ui, sans-serif;
      pointer-events: none; -webkit-tap-highlight-color: transparent;
      filter: drop-shadow(0 10px 22px rgba(4, 10, 24, .34));
      transform: translateY(calc(var(--lift, 0px) * -1));
      transition: transform .5s var(--ease);
    }
    .edge, .body { transition: clip-path .5s var(--ease) }
    .edge { position: absolute; inset: 0; background: #3a4763; clip-path: inset(var(--top) var(--right) 0 0 round 24px) }
    .body { position: relative; background: #0a101b; pointer-events: auto; clip-path: inset(calc(var(--top) + 1px) calc(var(--right) + 1px) 1px 1px round 23px) }

    .dock { position: absolute; left: 0; bottom: 0; display: flex; align-items: center; width: max-content; height: 48px; font-size: 13.5px; font-weight: 600; white-space: nowrap; transition: opacity .25s .2s }
    .toggle { display: flex; align-items: center; gap: 7px; height: 48px; padding: 0 12px 0 48px; border-radius: 24px }
    .toggle:focus-visible { outline-offset: -6px }
    .toggle .icon { width: 13px; height: 13px; stroke: #9fb0ca; transition: transform .3s var(--ease) }
    .label { display: grid; overflow: hidden; transition: opacity .2s }
    .label span { grid-area: 1 / 1; transition: transform .5s var(--ease), opacity .3s }
    .label span + span, .end .label span { opacity: 0; transform: translateY(100%) }
    .end .label span { transform: translateY(-100%) }
    .end .label span + span { opacity: 1; transform: none }
    .back { position: relative; display: flex; align-items: center; justify-content: center; gap: 6px; height: 36px; margin-right: 6px; padding: 0 15px 0 12px; border-radius: 18px; background: #0071e3; transition: background .2s, transform .5s var(--ease) }
    .back::before { content: ""; position: absolute; inset: -6px }

    .fly { position: absolute; inset: 0 }
    .fly-x { transform: translateX(9px) }
    .fly-y { transform: translateY(-12.7px) }
    .tilt { position: absolute; left: 0; bottom: 0 }
    .mark { width: 128px; height: 96.4px; overflow: visible; fill: #fff; transform: scale(.234); transform-origin: 0 100% }
    .fly, .mark { transition: transform .5s var(--ease) }
    .mark circle { fill: #0a101b }
    .feather { transform-box: view-box }
    .feather:nth-child(1) { transform-origin: 650px 600px }
    .feather:nth-child(2) { transform-origin: 565px 712px; fill: #168bff; transition: fill .4s }
    .feather:nth-child(3) { transform-origin: 625px 865px }

    .card { max-height: calc(100vh - 36px); max-height: calc(100dvh - 36px); overflow: auto; overscroll-behavior: contain; outline: 0; visibility: hidden; transition: visibility 0s .35s }
    .top { padding: 118px 20px 18px; background: #0071e3 }
    h2 { font-size: 21px; font-weight: 700; line-height: 1.22; letter-spacing: -.02em }
    .rest { display: grid; gap: 12px; padding: 16px 20px 6px }
    .rest p { color: #b9c4d8; text-wrap: balance }
    .top h2, .rest > * { opacity: 0; transform: translateY(14px); transition: opacity .15s }
    .cta { display: flex; align-items: center; justify-content: center; gap: 9px; min-height: 50px; border-radius: 25px; background: #25d366; color: #04210f; font-size: 15px; font-weight: 700 }
    .wa { width: 20px; height: 20px; fill: currentColor }
    .next { display: grid; grid-template-columns: 76px 1fr auto; align-items: center; gap: 12px; padding: 6px 14px 6px 6px; border-radius: 14px; background: #182136 }
    .next img { width: 76px; height: 48px; border-radius: 9px; object-fit: cover; object-position: top; background: #26314a }
    .next small, .next b { display: block; line-height: 1.35 }
    .next small { font-size: 12.5px; color: #a9b6cd }
    .next b { font-size: 14.5px; font-weight: 650 }
    .next .icon { transition: transform .3s var(--ease) }
    .home { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; font-weight: 600 }
    .close { position: absolute; top: 10px; right: 10px; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50% }

    /* Estados */
    .before { transform: translate(-90px, 46px) }
    .mini { --right: calc(100% - 48px) }
    .short { --right: calc(100% - var(--w) + var(--label)) }
    .short .label, .short .toggle .icon, .mini .label { opacity: 0 }
    .short .back { transform: translateX(calc(var(--label) * -1)) }
    .away:not(:has(:focus-visible)) { transform: translateY(100px) }
    .still, .still * { transition: none !important }
    .open { --top: 0px; --right: 0px; transform: none }
    .open .dock { opacity: 0; visibility: hidden; transition: opacity .12s, visibility 0s .12s }
    .open .card { visibility: visible; transition: none }
    .open .fly-x { transform: translateX(calc(100% - 186px)); transition: transform .62s cubic-bezier(.45, .05, .35, 1) }
    .open .fly-y { transform: translateY(calc(-100% + 111px)); transition: transform .62s cubic-bezier(.15, .75, .3, 1) }
    .open .mark { transform: none; transition: transform .62s cubic-bezier(.3, .2, .3, 1) }
    .open .feather:nth-child(2) { fill: #a6d3ff }
    .open .top h2, .open .rest > * { opacity: 1; transform: none; transition: opacity .35s var(--d), transform .6s var(--ease) var(--d) }
    .top h2 { --d: .26s } /* o Pégaso passa primeiro */
    .rest > :nth-child(1) { --d: .18s } .rest > :nth-child(2) { --d: .22s } .rest > :nth-child(3) { --d: .26s } .rest > :nth-child(4) { --d: .3s }

    @media (hover: hover) {
      .toggle:hover .icon { transform: translateY(-2px) }
      .back:hover { background: #0a63c2 }
      .cta:hover { background: #4be083 }
      .next:hover { background: #212d47 }
      .next:hover .icon { transform: translateX(3px) }
      .home:hover { text-decoration: underline; text-underline-offset: 4px }
      .close:hover { background: rgba(255, 255, 255, .18) }
    }
    @media (max-width: 640px) {
      .wrap { left: max(12px, env(safe-area-inset-left)); bottom: calc(14px + env(safe-area-inset-bottom)) }
      .back { width: 36px; padding: 0 }
      .back span { display: none }
    }
    @media (max-height: 470px) {
      .top { padding: 16px 56px 14px 20px }
      .rest { gap: 10px; padding-top: 12px }
      .open .mark { opacity: 0 }
    }
    @media (prefers-reduced-motion: reduce) { * { transition-duration: .01ms !important; transition-delay: 0s !important } }
    @media (forced-colors: active) { .edge { background: CanvasText; forced-color-adjust: none } }
    @media print { .wrap { display: none } }`;

  function mount() {
    var host = document.createElement("div");
    host.id = "pegasus-demo";
    var root = host.attachShadow({ mode: "open" });
    root.innerHTML =
      '<aside class="wrap before mini" aria-label="Aviso de demonstração"><div class="edge"></div><div class="body">' +
      '<div class="card" id="card" role="dialog" aria-labelledby="title" tabindex="-1">' +
      '<div class="top"><h2 id="title">Este site é um exemplo.<br>O próximo pode ser o seu.</h2></div>' +
      '<button class="close" type="button" aria-label="Fechar">' + icon("M4 4l8 8M12 4l-8 8") + "</button>" +
      '<div class="rest"><p>' + about + "</p>" +
      '<a class="cta" href="' + url("index.html#contato") + '" target="_blank" rel="noopener">' + whatsapp + "Quero um site assim</a>" +
      (next ? '<a class="next" href="' + url("exemplos/" + next[0] + "/index.html") + '"><img alt="" width="76" height="48"><span><small>Próximo exemplo</small><b>' + next[1].slice(2) + "</b></span>" + arrowRight + "</a>" : "") +
      '<a class="home" href="' + url("index.html#portfolio") + '">' + arrowLeft + "Voltar à Pegasus</a></div></div>" +
      '<div class="dock"><button class="toggle" type="button" aria-expanded="false" aria-controls="card">' +
      '<span class="label"><span>Demonstração</span><span>Gostou do site?</span></span>' + icon("M4 10l4-4 4 4") + "</button>" +
      '<a class="back" href="' + url("index.html#portfolio") + '" aria-label="Voltar à Pegasus">' + arrowLeft + "<span>Voltar</span></a></div></div>" +
      '<div class="fly fly-x"><div class="fly fly-y"><div class="tilt">' + mark + "</div></div></div></aside>";

    /* Folha criada por script: funciona também nas demos com política de segurança (CSP) que proíbe <style>. */
    try {
      var sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      root.adoptedStyleSheets = [sheet];
    } catch (e) {
      var style = document.createElement("style");
      style.textContent = css;
      root.insertBefore(style, root.firstChild);
    }
    document.body.appendChild(host);

    var $ = function (s) { return root.querySelector(s); };
    var wrap = $(".wrap"), dock = $(".dock"), toggle = $(".toggle"), card = $(".card"), cta = $(".cta");
    if (getComputedStyle(wrap).position !== "fixed") { host.remove(); return; } // navegador antigo que recusou a folha

    var compact = matchMedia(COMPACT);
    var calm = matchMedia("(prefers-reduced-motion: reduce)");
    var isOpen = false, openedAt = 0, arrived = false, intro = true, hidden = false, locked = false, atEnd = false;
    var waiting = function () { return !!waitFor && !!document.querySelector(waitFor); };

    /* ---------- a asa ---------- */
    function flap(beats) {
      if (calm.matches || !wrap.animate) return;
      root.querySelectorAll(".feather").forEach(function (f, i) {
        f.animate([
          { transform: "rotate(0deg)" },
          { transform: "rotate(" + (28 - i * 5) + "deg)", offset: .35 },
          { transform: "rotate(" + (i * 4 - 18) + "deg)", offset: .7 },
          { transform: "rotate(0deg)" }
        ], { duration: 360, iterations: beats, delay: i * 40, easing: "ease-in-out" });
      });
    }
    function lean(degrees) {
      if (calm.matches || !wrap.animate) return;
      $(".tilt").animate({ transform: ["none", "rotate(" + degrees + "deg)", "none"] }, { duration: 640, easing: "ease-in-out" });
    }

    /* ---------- estados ---------- */
    function paint() {
      wrap.classList.toggle("open", isOpen);
      wrap.classList.toggle("end", atEnd);
      toggle.setAttribute("aria-label", (atEnd ? "Gostou do site?" : "Demonstração:") + " ver detalhes");
      wrap.classList.toggle("short", compact.matches && !intro && !atEnd);
      wrap.classList.toggle("away", !isOpen && (locked || (hidden && !atEnd)));
    }
    function setOpen(open, keepFocus) {
      if (open === isOpen) return;
      isOpen = open;
      if (open) preview();
      paint();
      toggle.setAttribute("aria-expanded", String(open));
      if (open) { openedAt = Date.now(); flap(3); lean(-12); card.scrollTop = 0; card.focus({ preventScroll: true }); }
      else if (!keepFocus) toggle.focus({ preventScroll: true });
    }
    function preview() {
      var img = $(".next img");
      if (img && !img.src) img.src = url("img/previews/" + next[0] + "-d.webp");
    }

    toggle.addEventListener("click", function () { setOpen(true); });
    toggle.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { preview(); flap(1); } });
    $(".close").addEventListener("click", function () { setOpen(false); });
    /* Clique duplo na cápsula: o segundo clique cairia no link que acabou de surgir embaixo do cursor. */
    card.addEventListener("click", function (e) { if (Date.now() - openedAt < 450) e.preventDefault(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen) setOpen(false); });
    document.addEventListener("pointerdown", function (e) {
      if (isOpen && e.composedPath().indexOf(host) < 0) setOpen(false, true);
    }, true);

    /* ---------- largura da cápsula ---------- */
    new ResizeObserver(function () {
      wrap.style.setProperty("--w", dock.offsetWidth + "px");
      wrap.style.setProperty("--label", toggle.offsetWidth - 48 + "px");
    }).observe(dock);

    /* ---------- barra fixa e fim da página ---------- */
    var bar = barRule && document.querySelector(barRule.match(/^[.#][\w-]+/)[0]);
    var footer = Array.prototype.slice.call(document.querySelectorAll("footer")).pop();
    var lift = 0, room = 0, pageHeight = 0, width = window.innerWidth;

    /* No fim da página não há mais rolagem para tirar a cápsula de cima do texto:
       se faltar espaço embaixo da última linha do rodapé, ele ganha uma faixa livre. */
    function reserve(least) {
      if (!footer) return;
      var text = document.createRange();
      text.selectNodeContents(footer);
      var free = footer.getBoundingClientRect().bottom - room - text.getBoundingClientRect().bottom;
      room = Math.max(least, Math.ceil(lift + 82 - free));
      footer.style.borderBottom = room ? room + "px solid transparent" : "";
    }
    function follow() {
      lift = bar && bar.matches(barRule) ? bar.offsetHeight : 0;
      wrap.style.setProperty("--lift", Math.max(0, lift - 4) + "px");
    }
    if (bar) new MutationObserver(follow).observe(bar, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", function () {
      follow();
      if (window.innerWidth !== width) { width = window.innerWidth; reserve(0); } // só a altura muda quando a barra do navegador some
      paint();
    });
    follow();
    reserve(0);

    /* ---------- rolagem ---------- */
    /* No celular a cápsula some ao descer e volta ao subir ou no fim da página. */
    var lastY = window.scrollY;
    function onScroll() {
      var y = window.scrollY, hide = hidden;
      var end = y > 200 && y + window.innerHeight > pageHeight - 100;
      if (Math.abs(y - lastY) > 6) { hide = compact.matches && y > lastY && y > 60; lastY = y; }
      if (hide === hidden && end === atEnd) return;
      if (end && !atEnd) { reserve(room); if (!isOpen) flap(2); }
      hidden = hide;
      atEnd = end;
      if (hide) intro = false;
      paint();
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    new ResizeObserver(function () { pageHeight = document.documentElement.scrollHeight; onScroll(); }).observe(document.body);

    /* Menu ou janela da demonstração que trava a rolagem, ou abertura vista de novo: a cápsula também sai da frente. */
    var page = [document.documentElement, document.body];
    var checkLock = function () {
      locked = (arrived && waiting()) || page.some(function (e) { return getComputedStyle(e).overflowY === "hidden"; });
      paint();
    };
    page.forEach(function (e) { new MutationObserver(checkLock).observe(e, { attributes: true, attributeFilter: ["class"] }); });
    checkLock();

    /* ---------- WhatsApp ---------- */
    /* O número vem do config.js da Pegasus. A autoescola também usa window.SITE: o valor dela é devolvido. */
    var own = window.SITE, config = document.createElement("script");
    config.src = url("js/config.js");
    config.onload = function () {
      var phone = String((window.SITE || {}).whatsapp || "").replace(/\D/g, "");
      window.SITE = own;
      if (phone.length >= 10) cta.href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
    };
    document.head.appendChild(config);

    /* ---------- entrada ---------- */
    /* Diz se algum desses elementos da página está no lugar da cápsula, com o rótulo aberto ou recolhido. */
    var controls = "a, button, input, select, textarea", texts = "h1, h2, h3, p, li, dt, dd, label";
    function covers(selector, short) {
      var left = wrap.offsetLeft, right = left + dock.offsetWidth - (short ? toggle.offsetWidth - 48 : 0);
      var bottom = wrap.offsetTop + wrap.offsetHeight - Math.max(0, lift - 4), top = bottom - 48;
      var under = function (r) { return r.width > 1 && r.right > left && r.left < right && r.bottom > top && r.top < bottom; };
      return Array.prototype.some.call(document.querySelectorAll(selector), function (e) {
        if (!under(e.getBoundingClientRect())) return false;
        if (e.checkVisibility && !e.checkVisibility({ visibilityProperty: true })) return false;
        if (e.matches(controls)) return true;
        var lines = document.createRange();
        lines.selectNodeContents(e);
        return Array.prototype.some.call(lines.getClientRects(), under);
      });
    }
    var waited = false;
    (function arrive() {
      if (waiting()) { waited = true; setTimeout(arrive, 200); return; }
      void wrap.offsetWidth;
      arrived = true;
      try { sessionStorage.setItem("pegasus-demo", folder || ""); } catch (e) { /* segue sem guardar */ }
      if (inside) {
        intro = false;
        hidden = covers(controls + ", " + texts, compact.matches); // se fosse cobrir algo, só aparece quando a pessoa rolar
        wrap.classList.toggle("still", !waited);
        wrap.classList.remove("before", "mini");
        paint();
        setTimeout(function () { wrap.classList.remove("still"); }, 400);
        return;
      }
      intro = !(compact.matches && covers(controls)); // no celular, em cima de um botão já entra recolhida
      paint();
      wrap.classList.remove("before");
      flap(2);
      setTimeout(function () { wrap.classList.remove("mini"); }, 430);
      setTimeout(function () { intro = false; paint(); }, 3600); // no celular, o rótulo se recolhe
    })();
  }

  /* No computador, a mesma fonte do site da Pegasus; no celular, a do aparelho, sem baixar nada. */
  function font() {
    if (!window.FontFace || matchMedia(COMPACT).matches) return;
    new FontFace("Inter Pegasus", "url(" + url("fonts/inter-latin-wght-normal.woff2") + ")", { weight: "100 900" })
      .load().then(function (f) { document.fonts.add(f); }, function () {});
  }

  if (inside) { // espera só os scripts da página, para saber o que está embaixo da cápsula
    font();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
    else mount();
    return;
  }
  if (document.readyState === "complete") font();
  else window.addEventListener("load", font);
  setTimeout(mount, 1800);
})();
