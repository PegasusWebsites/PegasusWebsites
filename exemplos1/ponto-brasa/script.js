/* Ponto Brasa — demonstração */
(function () {
  "use strict";
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var softer = function (t) { return t * t * t * (t * (t * 6 - 15) + 10); };

  /* ---------- menu do celular ---------- */
  var header = document.querySelector(".top");
  var menuButton = header.querySelector(".menu-toggle");
  var nav = header.querySelector(".nav");
  function setMenu(open) {
    header.classList.toggle("menu-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  }
  menuButton.addEventListener("click", function () { setMenu(!header.classList.contains("menu-open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  addEventListener("resize", function () { if (innerWidth > 900) setMenu(false); }, { passive: true });

  /* ---------- hambúrguer que se abre ----------
     Medidas em unidades do quadro aberto (768 × 1152).
     cx, cy, s, sy: centro e escala de cada camada com o lanche fechado, alinhados à foto burger-closed.
     start: momento em que a camada começa a subir. angle: leve inclinação com o lanche aberto. */
  var CLOSED = {
    "pao-topo": { cx: 382.8, cy: 394, s: .999, sy: .939, start: 0, angle: -3 },
    "tomate": { cx: 376.9, cy: 503.8, s: .967, sy: .967, start: .07, angle: 1.5 },
    "queijo": { cx: 382.8, cy: 578.8, s: 1.03, sy: 1.03, start: .14, angle: -1.5 },
    "carne": { cx: 379.3, cy: 621.6, s: .998, sy: .948, start: .2, angle: 1.2 },
    "alface": { cx: 385.2, cy: 689.5, s: .996, sy: .916, start: .26, angle: -1.6 },
    "pao-base": { cx: 382.8, cy: 775.7, s: 1.023, sy: .972, start: .3, angle: 1 }
  };

  var hero = document.querySelector(".hero");
  var pin = hero.querySelector(".wrap");
  var scene = hero.querySelector(".scene");
  var burger = hero.querySelector(".burger");
  var closed = hero.querySelector(".fechado");
  var copy = hero.querySelector(".hero-copy");
  var actions = copy.querySelector(".cta");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var layers = Array.prototype.map.call(hero.querySelectorAll(".camada"), function (el) {
    var name = el.dataset.camada, style = el.style;
    var w = +style.getPropertyValue("--w");
    var h = w * el.getAttribute("height") / el.getAttribute("width");
    return {
      el: el, from: CLOSED[name], note: hero.querySelector('[data-nota="' + name + '"]'),
      cx: +style.getPropertyValue("--x") + w / 2, cy: +style.getPropertyValue("--y") + h / 2
    };
  });

  var box = {}, shown = null, frame = 0, last = 0;

  function measure() {
    var mobile = innerWidth <= 900;
    var u = burger.clientWidth / 768;
    var stageH = pin.clientHeight;
    box = { mobile: mobile, u: u, distance: Math.max(1, hero.offsetHeight - stageH), top: parseFloat(getComputedStyle(pin).top) || 0 };
    if (mobile) {
      /* no celular o lanche ocupa o espaço livre acima do texto */
      var room = Math.max(120, copy.offsetTop - 20);
      box.scale = Math.min(.8, room / (1160 * u));
      box.x = 0;
      box.y = 10 + room / 2 - stageH / 2;
    } else {
      /* no computador, o espaço livre à direita do texto, com folga para as legendas */
      var left = pin.offsetLeft + copy.offsetLeft + copy.offsetWidth + 16;
      var right = document.documentElement.clientWidth - 24;
      box.scale = clamp((right - left - 380) / (650 * u), .55, .92);
      box.x = (left + right) / 2 - (pin.offsetLeft + pin.clientWidth / 2);
      box.y = 0;
    }
  }

  function target() {
    if (reduce.matches) return 1;
    return clamp((box.top - hero.getBoundingClientRect().top) / box.distance, 0, 1);
  }

  function draw(p) {
    var opening = clamp((p - .015) / .53, 0, 1);
    var open = smooth(opening);
    var move = smooth(clamp((p - .6) / .32, 0, 1));
    var text = smooth(clamp((p - (box.mobile ? .78 : .77)) / .2, 0, 1));
    var scale = 1 - (1 - box.scale) * move;
    var u = box.u;

    scene.style.transform = "translate3d(" + (box.x * move).toFixed(1) + "px," + (box.y * move).toFixed(1) + "px,0)";
    burger.style.transform = "scale(" + scale.toFixed(4) + ")";
    /* a foto fechada cobre as camadas já alinhadas e some sem salto */
    closed.style.opacity = (1 - clamp((opening - .02) / .13, 0, 1)).toFixed(3);

    layers.forEach(function (l, i) {
      var f = l.from;
      var t = softer(clamp((opening - f.start) / (1 - f.start), 0, 1));
      var back = 1 - t;
      l.el.style.opacity = opening > 0 ? 1 : 0;
      l.el.style.transform =
        "translate3d(" + ((f.cx - l.cx) * back * u).toFixed(2) + "px," + ((f.cy - l.cy) * back * u).toFixed(2) + "px,0)" +
        " rotate(" + (f.angle * t).toFixed(3) + "deg)" +
        " scale(" + (1 + (f.s - 1) * back).toFixed(4) + "," + (1 + (f.sy - 1) * back).toFixed(4) + ")";
      if (l.note) {
        var side = i % 2 ? -1 : 1;   /* pão de cima à esquerda, tomate à direita... */
        var show = clamp((t - .72) / .28, 0, 1);
        l.note.style.opacity = show.toFixed(3);
        l.note.style.transform =
          "translate3d(" + (side * (326 * u * scale + 10 + 14 * (1 - show))).toFixed(1) + "px," + ((l.cy - 576) * u * scale).toFixed(1) + "px,0)" +
          " translate(" + (side < 0 ? "-100%" : "0") + ",-50%)";
      }
    });

    hero.style.setProperty("--open", open.toFixed(3));
    hero.style.setProperty("--text", text.toFixed(3));
    actions.inert = text < .5;
    copy.style.pointerEvents = text < .5 ? "none" : "auto";
  }

  function tick(now) {
    frame = 0;
    var goal = target();
    if (shown === null || reduce.matches) shown = goal;
    else {
      var dt = Math.min(64, Math.max(1, now - last));
      shown += (goal - shown) * (1 - Math.exp(-dt / 95));
      if (Math.abs(goal - shown) < .0006) shown = goal;
    }
    last = now;
    draw(shown);
    if (shown !== goal) frame = requestAnimationFrame(tick);
  }
  function request() {
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  function refresh() { measure(); request(); }

  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", refresh, { passive: true });
  addEventListener("pageshow", function () { shown = null; refresh(); });
  reduce.addEventListener("change", refresh);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  measure();
  tick(performance.now());

  /* ---------- pedidos simulados ---------- */
  var feedback = document.getElementById("demo-feedback");
  var timer = 0;
  document.addEventListener("click", function (e) {
    var link = e.target.closest("[data-demo-contact]");
    if (!link) return;
    e.preventDefault();
    var name = link.querySelector("b"), price = link.querySelector("strong");
    var message = name && price ? "Olá! Quero 1 " + name.textContent + " (" + price.textContent + ")." : "Olá! Quero fazer um pedido.";
    feedback.innerHTML = "<b>Aqui o WhatsApp abriria com a mensagem:</b><span></span><small>É uma demonstração: nenhum pedido foi enviado.</small>";
    feedback.querySelector("span").textContent = message;
    feedback.classList.add("on");
    clearTimeout(timer);
    timer = setTimeout(function () { feedback.classList.remove("on"); }, 6000);
  });
})();
