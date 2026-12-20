/* VINCO Estética Automotiva — main.js
   JavaScript puro, sem dependências. Todo o conteúdo essencial (texto, fotos,
   serviços, perguntas, mensagem geral) já está disponível no HTML sem este arquivo. */
(function () {
  "use strict";

  var CFG = window.VINCO_CONFIG || { demo: true, whatsapp: { number: "" }, messages: {} };
  var LIGHT = window.VINCO_LIGHT || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function on(el, ev, fn, opts) { if (el) el.addEventListener(ev, fn, opts); }

  /* ============================= Cabeçalho ============================= */
  var root = document.documentElement;
  var hdr = $(".site-header");
  var menuButton = $(".menu-toggle");
  var wideNav = window.matchMedia("(min-width: 1000px)");
  var links = $all('#menu ul a[href^="#"]');
  var sections = links.map(function (link) { return $(link.hash); });
  var bar = $("#cta-bar");
  var heroCta = $("#cta-hero");
  var finalCta = $("#cta-final");
  var inspectionPanel = $(".insp-panel");
  var currentSection = null;

  function inView(el) {
    if (!el) return false;
    var box = el.getBoundingClientRect();
    return box.bottom > hdr.offsetHeight && box.top < window.innerHeight;
  }

  function updateBar() {
    if (!bar || !heroCta) return;
    var show = !wideNav.matches && !root.matches(".menu-open, .modal-open") &&
      heroCta.getBoundingClientRect().bottom <= hdr.offsetHeight &&
      (!finalCta || finalCta.getBoundingClientRect().top > window.innerHeight) &&
      !inView(inspectionPanel) && !inView($(".svc-item.is-open [data-open-preview]"));
    if (bar.classList.contains("is-visible") === show) return;
    bar.classList.toggle("is-visible", show);
    bar.toggleAttribute("inert", !show);
    bar.setAttribute("aria-hidden", String(!show));
    $("a", bar).tabIndex = show ? 0 : -1;
  }

  function updateViewport() {
    hdr.classList.toggle("is-scrolled", window.scrollY > 8);
    var line = hdr.offsetHeight + window.innerHeight * 0.19;
    var index = sections.findIndex(function (section) {
      if (!section) return false;
      var rect = section.getBoundingClientRect();
      return rect.top <= line && rect.bottom > line;
    });
    if (index !== currentSection) {
      if (links[currentSection]) links[currentSection].removeAttribute("aria-current");
      if (links[index]) links[index].setAttribute("aria-current", "location");
      currentSection = index;
    }
    updateBar();
    updateProcess();
  }

  /* Uma leitura de posições por quadro, sem um loop contínuo em repouso. */
  var queued = false;
  function scheduleViewport() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      updateViewport();
    });
  }
  on(window, "scroll", scheduleViewport, { passive: true });
  on(window, "resize", scheduleViewport);
  on(window, "pageshow", scheduleViewport);
  if ("ResizeObserver" in window) new ResizeObserver(scheduleViewport).observe(document.body);
  scheduleViewport();

  /* ============================= Menu móvel ============================= */
  (function menu() {
    var nav = $("#menu");
    if (!menuButton || !nav) return;
    var label = $(".menu-toggle-label", menuButton);
    var behind = $all("main, .site-footer, .skip-link");
    function isOpen() { return root.classList.contains("menu-open"); }
    function setOpen(open, restore) {
      root.classList.toggle("menu-open", open);
      menuButton.setAttribute("aria-expanded", String(open));
      if (label) label.textContent = open ? "Fechar" : "Menu";
      nav.toggleAttribute("inert", !open && !wideNav.matches);
      behind.forEach(function (el) { el.toggleAttribute("inert", open); });
      if (open) {
        nav.scrollTop = 0;
        $("a", nav).focus({ preventScroll: true });
      } else if (restore) {
        menuButton.focus({ preventScroll: true });
      }
      updateBar();
    }
    setOpen(false);
    on(menuButton, "click", function () {
      nav.classList.add("menu-ready");
      setOpen(!isOpen(), true);
    });
    on(hdr, "click", function (e) {
      var link = e.target.closest("a");
      if (!isOpen() || !link) return;
      setOpen(false, true);
      if (link.hash && !link.hasAttribute("data-open-preview")) {
        var target = $(link.hash);
        if (target && target !== document.body) {
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
      }
    });
    on(document, "keydown", function (e) {
      if (e.key === "Escape" && isOpen()) setOpen(false, true);
    });
    on(wideNav, "change", function () {
      var restore = !wideNav.matches && nav.contains(document.activeElement);
      setOpen(false, restore);
    });
    trapFocus(hdr, isOpen);
  })();

  /* ============================= Foco preso (menu e prévia) ============================= */
  function trapFocus(container, isOpen) {
    on(container, "keydown", function (e) {
      if (e.key !== "Tab" || !isOpen()) return;
      var items = $all('a[href], button, select, textarea, [tabindex]', container)
        .filter(function (el) { return !el.disabled && el.tabIndex >= 0 && el.getClientRects().length; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

/* ============================= Luz de inspeção ============================= */
  function clearLight() {
    $all(".glint").forEach(function (svg) { svg.remove(); });
  }

  function reflect(img, key) {
    if (!img || !img.naturalWidth || reduceMotion.matches || !LIGHT[key] || document.hidden) return;
    var geo = LIGHT[key];
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    var align = key === "closing" && matchMedia("(max-width: 767px)").matches ? "xMidYMid" : geo.align;
    svg.setAttribute("viewBox", "0 0 " + geo.w + " " + geo.h);
    svg.setAttribute("preserveAspectRatio", align + " slice");
    svg.setAttribute("class", "glint");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var path = "M" + geo.points.map(function (pair) { return pair.join(" "); }).join(" L");
    // O próprio traço percorre o vinco. As duas camadas partilham a mesma linha central.
    [0.82, 0.24].forEach(function (weight) {
      var beam = document.createElementNS(ns, "path");
      beam.setAttribute("d", path);
      beam.setAttribute("stroke-width", geo.peak * weight);
      beam.setAttribute("pathLength", "1");
      svg.appendChild(beam);
    });
    on(svg, "animationend", function () { svg.remove(); }, { once: true });
    img.parentNode.after(svg);
    setTimeout(function () { svg.remove(); }, 1400);
  }
  on(document, "vinco:shine", function () {
    var hero = $("#hero-img");
    var key = (hero.currentSrc || hero.src).match(/hero-(desktop|tablet|mobile)/);
    if (key) reflect(hero, key[0]);
  });
  on(document, "vinco:stop", clearLight);
  on(window, "resize", clearLight);
  on(reduceMotion, "change", clearLight);
  if ("IntersectionObserver" in window) {
    var end = $("#end-img");
    new IntersectionObserver(function (entries, observer) {
      if (entries[0].isIntersecting && !reduceMotion.matches && end.naturalWidth) {
        observer.disconnect();
        reflect(end, "closing");
      }
    }, { threshold: .45 }).observe($(".end-media"));
  }

  /* ============================= Inspeção da pintura ============================= */
  (function inspection() {
    var frame = $("#insp-frame");
    var photo = $("#insp-img");
    var zoom = $("#zoom");
    var detail = $("#zoom-img");
    var zoomTitle = $(".zoom-tag span", zoom);
    var points = $all("#pt-list .pt");
    if (!frame || !points.length || !detail) return;
    var pins = points.map(function (li, i) {
      var pin = document.createElement("button");
      var number = document.createElement("span");
      number.textContent = i + 1;
      pin.appendChild(number);
      pin.type = "button";
      pin.className = "hot";
      // A lista oferece a mesma ação na sequência de tabulação, com a explicação logo após o botão.
      pin.tabIndex = -1;
      pin.setAttribute("aria-label", "Ponto " + (i + 1) + ", " + $(".pt-btn span:nth-child(2)", li).textContent);
      pin.setAttribute("aria-controls", "zoom " + $(".pt-desc", li).id);
      pin.style.left = li.dataset.x + "%";
      pin.style.top = li.dataset.y + "%";
      on(pin, "click", function () { select(i); });
      $(".pt-btn", li).disabled = false;
      on($(".pt-btn", li), "click", function () { select(i); });
      frame.appendChild(pin);
      return pin;
    });

    function select(index) {
      points.forEach(function (li, i) {
        var active = index === i;
        li.classList.toggle("is-active", active);
        $(".pt-btn", li).setAttribute("aria-expanded", String(active));
        pins[i].classList.toggle("is-active", active);
        pins[i].setAttribute("aria-pressed", String(active));
      });
      var current = points[index];
      // O ponto da foto é alinhado ao centro da janela. As porcentagens se
      // referem à foto de alta resolução, independentemente do srcset e da janela.
      detail.style.transform = "translate(-" + current.dataset.x + "%, -" + current.dataset.y + "%)";
      zoom.setAttribute("aria-label", current.dataset.zoomLabel);
      if (zoomTitle) zoomTitle.textContent = $(".pt-btn span:nth-child(2)", current).textContent;
      scheduleViewport();
    }
    function fail() {
      zoom.hidden = true;
      pins.forEach(function (pin) { pin.hidden = true; });
      $(".insp-hint").hidden = true;
    }
    [photo, detail].forEach(function (img) {
      on(img, "error", fail);
      if (img.complete && !img.naturalWidth) fail();
    });
    select(0);
  })();

  /* ============================= Serviços (acordeão) ============================= */
  var subject = "geral";
  (function services() {
    var list = $("#svc-list");
    if (!list) return;
    var items = $all(".svc-item", list);
    function open(target) {
      items.forEach(function (item) {
        var active = item === target;
        item.classList.toggle("is-open", active);
        $(".svc-btn", item).setAttribute("aria-expanded", String(active));
        $(".svc-panel", item).toggleAttribute("inert", !active);
      });
    }
    // A primeira foto é uma sugestão. Só uma escolha do visitante muda o assunto.
    open($(".is-open", list) || items[0]);
    items.forEach(function (item) {
      $(".svc-btn", item).disabled = false;
      on($(".svc-btn", item), "click", function () {
        subject = item.dataset.service;
        open(item);
        if (!wideNav.matches && item.getBoundingClientRect().top < hdr.offsetHeight) {
          item.scrollIntoView({ block: "start", behavior: "instant" });
        }
        scheduleViewport();
      });
    });
  })();

  /* ============================= Processo ============================= */
  var steps = $all(".proc-step");
  var figs = $all(".proc-fig");
  var stickyProcess = window.matchMedia("(min-width: 1024px) and (min-height: 640px)");
  var currentStep = -1;
  function updateProcess() {
    if (!stickyProcess.matches || !steps.length) return;
    // Usa a posição atual, inclusive em saltos por âncora e ao inverter o scroll.
    var index = steps.findIndex(function (step) {
      return step.getBoundingClientRect().bottom >= window.innerHeight * 0.5;
    });
    if (index === -1) index = steps.length - 1;
    if (index === currentStep) return;
    currentStep = index;
    steps.forEach(function (step, i) { step.classList.toggle("is-active", i === index); });
    figs.forEach(function (fig, i) {
      fig.classList.toggle("is-active", i === index);
      fig.setAttribute("aria-hidden", String(i !== index));
    });
  }

  /* ============================= Prévia de mensagem ============================= */
  (function previewWire() {
    var preview = $("#preview");
    if (!preview) return;
    var select = $("#pv-subject");
    var field = $("#pv-text");
    var copy = $("#pv-copy");
    var reset = $("#pv-reset");
    var status = $("#pv-status");
    var wa = $("#pv-wa");
    var digits = String(CFG.whatsapp && CFG.whatsapp.number || "").replace(/\D/g, "");
    var live = CFG.demo === false && /^[1-9]\d{7,14}$/.test(digits);
    var opener = null;
    var revision = 0;
    var drafts = Object.create(null); // Cada assunto preserva o texto apenas nesta página.

    function suggested(key) {
      var m = CFG.messages && (CFG.messages[key] || CFG.messages.geral);
      return m ? m.text : "";
    }
    function waLink(text) {
      return "https://wa.me/" + digits + "?text=" + encodeURIComponent(text);
    }
    function feedback(text, kind) {
      status.textContent = text;
      status.dataset.kind = kind || "";
    }
    function updateMessage() {
      revision++;
      var empty = !field.value.trim();
      field.setAttribute("aria-invalid", String(empty));
      reset.hidden = field.value === suggested(subject);
      copy.disabled = empty;
      copy.removeAttribute("aria-busy");
      wa.hidden = !live || empty;
      if (wa.hidden) wa.removeAttribute("href");
      else wa.href = waLink(field.value);
      if (empty) feedback("Escreva uma mensagem ou use o texto sugerido.", "err");
      else feedback("");
    }
    function choose(key) {
      select.value = key;
      subject = select.value || "geral";
      select.value = subject;
      field.value = drafts[subject] === undefined ? suggested(subject) : drafts[subject];
      updateMessage();
    }
    function closePreview() {
      revision++; // Uma cópia pendente não deve alterar o foco depois de fechar.
      if (preview.close) preview.close();
      else preview.removeAttribute("open");
      root.classList.remove("modal-open");
      updateBar();
      if (!opener.getClientRects().length || opener.closest("[inert]")) {
        opener = wideNav.matches ? $(".nav-cta") : menuButton;
      }
      opener.focus({ preventScroll: true });
    }

    $("#pv-demo").hidden = live;
    field.setAttribute("aria-describedby", "pv-status");
    if (live) {
      var direct = $("#wa-direct");
      [direct, wa].forEach(function (link) {
        if (!link) return;
        link.target = "_blank";
        link.rel = "noopener";
      });
      if (direct) {
        direct.href = waLink(suggested("geral"));
        direct.hidden = false;
      }
      var note = $("[data-demo-note]");
      var label = $("[data-cta-label]");
      if (note) note.hidden = true;
      if (label) label.textContent = "Pedir avaliação pelo WhatsApp";
    }

    // Um único acionador delegado também cobre as quatro linhas de serviço.
    on(document, "click", function (e) {
      var trigger = e.target.closest("[data-open-preview]");
      if (!trigger) return;
      e.preventDefault();
      if (preview.hasAttribute("open")) return;
      opener = !wideNav.matches && trigger.closest("#menu") ? menuButton : trigger;
      choose(trigger.dataset.service || subject);
      if (preview.showModal) preview.showModal();
      else preview.setAttribute("open", "");
      root.classList.add("modal-open");
      preview.scrollTop = 0;
      select.focus({ preventScroll: true });
      updateBar();
    });
    on($("#pv-close"), "click", closePreview);
    on(preview, "cancel", function (e) { e.preventDefault(); closePreview(); });
    on(preview, "click", function (e) { if (e.target === preview) closePreview(); });
    on(preview, "keydown", function (e) {
      if (!preview.showModal && e.key === "Escape") closePreview();
    });
    on(select, "change", function () { choose(select.value); });
    on(field, "input", function () {
      drafts[subject] = field.value;
      updateMessage();
    });
    on(reset, "click", function () {
      delete drafts[subject];
      choose(subject);
      field.focus();
    });
    on(copy, "click", async function () {
      if (copy.disabled || copy.hasAttribute("aria-busy")) return;
      var version = revision;
      copy.setAttribute("aria-busy", "true");
      feedback("Copiando…");
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(field.value);
        } else {
          field.focus();
          field.select();
          if (!document.execCommand("copy")) throw new Error("Cópia indisponível");
          copy.focus();
        }
        if (version === revision) feedback("Mensagem copiada. Cole no WhatsApp e adicione as fotos por lá.", "ok");
      } catch (err) {
        if (version !== revision) return;
        field.focus();
        field.select();
        feedback("Não foi possível copiar. Use a opção Copiar no texto selecionado.", "err");
      } finally {
        if (version === revision) copy.removeAttribute("aria-busy");
      }
    });
    trapFocus(preview, function () { return preview.hasAttribute("open"); });
  })();

  document.documentElement.classList.add("js");
  document.documentElement.classList.remove("no-js");

  /* Uma entrada por bloco. Preserva a capa e o que já estiver à vista. */
  (function scrollReveal() {
    if (reduceMotion.matches || !("IntersectionObserver" in window)) return;
    var blocks = $all("[data-reveal]").filter(function (el) {
      return el.getBoundingClientRect().top >= window.innerHeight;
    });
    if (!blocks.length) return;

    function show(el, animate) {
      if (!el.classList.contains("reveal-pending")) return;
      observer.unobserve(el);
      el.classList.remove("reveal-pending");
      if (animate && !reduceMotion.matches) el.classList.add("reveal-in");
    }
    // Espera uma pequena parte do bloco passar da borda antes de iniciar a entrada.
    var inset = Math.min(56, Math.round(window.innerHeight * .06));
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) show(entry.target, true);
        // Saltos por âncora podem passar por um bloco sem que ele intercepte a tela.
        else if (entry.boundingClientRect.bottom < 0) show(entry.target, false);
      });
    }, { rootMargin: "0px 0px -" + inset + "px" });
    blocks.forEach(function (el) {
      observer.observe(el);
      el.classList.add("reveal-pending");
    });

    // O foco do teclado e as mudanças de preferência não devem aguardar a entrada.
    on(document, "focusin", function (event) {
      var el = event.target.closest("[data-reveal]");
      if (!el) return;
      show(el, false);
      el.classList.remove("reveal-in");
    });
    function finish(event) {
      if (event.animationName === "vinco-reveal") event.target.classList.remove("reveal-in");
    }
    on(document, "animationend", finish);
    on(document, "animationcancel", finish);
    on(reduceMotion, "change", function () {
      if (!reduceMotion.matches) return;
      observer.disconnect();
      blocks.forEach(function (el) { el.classList.remove("reveal-pending", "reveal-in"); });
    });
  })();
})();
