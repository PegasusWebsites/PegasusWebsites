/* Aviso flutuante das demonstrações (Pegasus Websites).
   Para usar um template com um cliente real, basta remover a tag <script> deste arquivo.
   Opcional: data-bar=".seletor" informa uma barra fixa do rodapé; o aviso sobe quando ela aparece. */
(function () {
  "use strict";
  var script = document.currentScript;
  var home = new URL("../index.html#portfolio", script.src).href;
  var barSelector = script.getAttribute("data-bar");

  var mark = '<svg viewBox="160 290 890 670" aria-hidden="true"><path fill="#fff" d="M176 310C205 420 330 505 677 557L879 333L885 451L1030 582L992 649L944 630L890 629C870 627 855 622 843 613L741 745L879 939H682L533 739L615 632C400 615 215 500 176 310ZM334 751C385 782 455 798 533 802L605 895C480 880 370 825 334 751Z"/><path fill="#168bff" d="M221 538C260 610 390 665 586 671L533 739L548 759C390 757 245 672 221 538Z"/><circle fill="#0a101b" cx="898" cy="532" r="19"/></svg>';

  function mount() {
    var host = document.createElement("div");
    host.id = "pegasus-demo";
    var root = host.attachShadow({ mode: "open" });
    var css =
      ":host{all:initial}" +
      "*{box-sizing:border-box;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,sans-serif}" +
      ".box{position:fixed;z-index:2147483000;left:max(18px,env(safe-area-inset-left));bottom:calc(var(--lift,18px) + env(safe-area-inset-bottom));transition:bottom .3s;color:#f5f7fb;background:rgba(14,18,28,.86);-webkit-backdrop-filter:blur(20px) saturate(170%);backdrop-filter:blur(20px) saturate(170%);border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 50px rgba(0,0,0,.38);animation:in .6s 1.8s cubic-bezier(.2,.9,.25,1.15) both}" +
      "@keyframes in{from{opacity:0;transform:translateY(24px) scale(.94)}}" +
      "svg{width:26px;height:20px;flex:none}" +
      "a{color:inherit;text-decoration:none}" +
      "button{cursor:pointer;border:0;background:none;color:inherit}" +
      "a:focus-visible,button:focus-visible{outline:2px solid #6cb8ff;outline-offset:3px}" +
      ".card{width:min(310px,calc(100vw - 28px));border-radius:22px;padding:18px}" +
      ".head{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:600}" +
      ".head button{margin-left:auto;width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.1);font-size:17px;line-height:1}" +
      "p{font-size:13px;line-height:1.5;color:#b6c0d2;margin:10px 0 14px}" +
      ".back{display:flex;justify-content:center;align-items:center;gap:7px;min-height:42px;border-radius:999px;background:#0a84ff;font-size:13.5px;font-weight:600;transition:background .2s}" +
      ".back:hover{background:#2f97ff}" +
      ".pill{display:flex;align-items:center;gap:4px;border-radius:999px;padding:5px}" +
      ".pill button{display:flex;align-items:center;gap:8px;min-height:36px;padding:0 6px 0 10px;font-size:12px;font-weight:600}" +
      ".pill .back{min-height:36px;padding:0 14px;font-size:12px}" +
      "[hidden]{display:none!important}" +
      "@media(max-width:640px){.box{left:12px;bottom:calc(var(--lift,14px) + env(safe-area-inset-bottom))}.demo{display:none}}" +
      "@media(prefers-reduced-motion:reduce){.box{animation:none}}" +
      "@media print{.box{display:none}}";
    root.innerHTML =
      '<aside class="box card" aria-label="Aviso de demonstração">' +
      '<div class="head">' + mark + '<span>Apenas uma demonstração</span><button type="button" class="min" aria-label="Minimizar aviso">–</button></div>' +
      "<p>Este site é um exemplo criado pela Pegasus Websites. Marca, dados e ofertas são fictícios.</p>" +
      '<a class="back" href="' + home + '">← Voltar para a Pegasus</a></aside>' +
      '<aside class="box pill" aria-label="Aviso de demonstração" hidden>' +
      '<button type="button" class="open" aria-label="Ver detalhes da demonstração">' + mark + '<span class="demo">Demonstração</span></button>' +
      '<a class="back" href="' + home + '">← Voltar à Pegasus</a></aside>';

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

    var card = root.querySelector(".card"), pill = root.querySelector(".pill");
    function show(open) {
      card.hidden = !open;
      pill.hidden = open;
    }
    root.querySelector(".min").addEventListener("click", function () { show(false); });
    root.querySelector(".open").addEventListener("click", function () { show(true); });
    document.body.appendChild(host);

    if (barSelector) {
      var lift = function () {
        var bar = document.querySelector(barSelector);
        var height = bar ? bar.offsetHeight : 0;
        if (height) host.style.setProperty("--lift", height + 8 + "px");
        else host.style.removeProperty("--lift");
      };
      new MutationObserver(lift).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"] });
      window.addEventListener("resize", lift);
      lift();
    }

    /* Começa recolhido para não cobrir o conteúdo da demonstração; um clique abre os detalhes. */
    show(false);
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
