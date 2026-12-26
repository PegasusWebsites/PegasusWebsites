/* A Faixa: uma linha única que atravessa a página e acompanha a rolagem. */
(function () {
  var main = document.getElementById('conteudo');
  var svg = document.getElementById('faixa');
  var hero = document.querySelector('.hero');
  if (!main || !svg || !hero) return;

  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
  var telaLarga = window.matchMedia('(min-width: 900px)');
  var NS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };
  var secoes = {};
  ['preciso', 'categorias', 'como-funciona', 'escola', 'veiculos', 'onde', 'contato'].forEach(function (id) { secoes[id] = $(id); });
  var etapas = Array.prototype.slice.call(document.querySelectorAll('.etapa'));

  function cria(tag, attrs, pai) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (pai || svg).appendChild(e);
    return e;
  }
  function caixa(el) {
    var r = el.getBoundingClientRect(), m = main.getBoundingClientRect();
    return { x: r.left - m.left, y: r.top - m.top, w: r.width, h: r.height, d: r.right - m.left, b: r.bottom - m.top };
  }

  // Divisa entre texto e foto no hero. A abertura termina exatamente aqui.
  function divisa() {
    var h = caixa(hero), larg = telaLarga.matches;
    if (larg) {
      var css = getComputedStyle(document.documentElement);
      return { x1: h.w * parseFloat(css.getPropertyValue('--topo-x')) / 100, y1: h.y, x2: h.w * parseFloat(css.getPropertyValue('--base-x')) / 100, y2: h.b, esp: 14, largo: true };
    }
    var f = caixa(hero.querySelector('.hero__foto'));
    return { x1: h.w, y1: f.y + f.h * .76, x2: 0, y2: f.b, esp: 8, largo: false };
  }
  window.geometriaHero = function () {
    var g = divisa(), t = main.getBoundingClientRect().top;
    g.y1 += t; g.y2 += t;
    return g;
  };

  // Traçado próprio: guarda os pontos e o comprimento acumulado, sem consultar o SVG
  function Tracado() { this.x = []; this.y = []; this.s = []; }
  Tracado.prototype = {
    ponto: function (x, y) {
      var n = this.x.length, d = n ? Math.hypot(x - this.x[n - 1], y - this.y[n - 1]) : 0;
      if (n && d < .01) return;
      this.x.push(x); this.y.push(y); this.s.push(n ? this.s[n - 1] + d : 0);
    },
    comprimento: function () { return this.s[this.s.length - 1] || 0; },
    curva: function (x1, y1, x2, y2, x3, y3) {
      var n = this.x.length - 1, x0 = this.x[n], y0 = this.y[n], N = 22;
      for (var i = 1; i <= N; i++) {
        var t = i / N, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
        this.ponto(a * x0 + b * x1 + c * x2 + d * x3, a * y0 + b * y1 + c * y2 + d * y3);
      }
    },
    // linha por vários pontos, com cantos arredondados como curva de rua
    rua: function (pts, raio) {
      this.ponto(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) {
        var p = pts[i], a = pts[i - 1], n = pts[i + 1];
        var l1 = Math.hypot(p[0] - a[0], p[1] - a[1]), l2 = n ? Math.hypot(n[0] - p[0], n[1] - p[1]) : 0;
        var r = Math.min(raio, l1 / 2, l2 / 2);
        if (r < 1) { this.ponto(p[0], p[1]); continue; }
        var ex = p[0] - (p[0] - a[0]) / l1 * r, ey = p[1] - (p[1] - a[1]) / l1 * r;
        var sx = p[0] + (n[0] - p[0]) / l2 * r, sy = p[1] + (n[1] - p[1]) / l2 * r, k = .55;
        this.ponto(ex, ey);
        this.curva(ex + (p[0] - ex) * k, ey + (p[1] - ey) * k, sx + (p[0] - sx) * k, sy + (p[1] - sy) * k, sx, sy);
      }
    },
    em: function (l) {
      var S = this.s, lo = 0, hi = S.length - 1;
      l = Math.max(0, Math.min(S[hi], l));
      while (hi - lo > 1) { var m = (lo + hi) >> 1; if (S[m] <= l) lo = m; else hi = m; }
      var t = (l - S[lo]) / (S[hi] - S[lo] || 1);
      return { x: this.x[lo] + (this.x[hi] - this.x[lo]) * t, y: this.y[lo] + (this.y[hi] - this.y[lo]) * t };
    },
    d: function () {
      var o = 'M' + this.x[0].toFixed(1) + ' ' + this.y[0].toFixed(1);
      for (var i = 1; i < this.x.length; i++) o += 'L' + this.x[i].toFixed(1) + ' ' + this.y[i].toFixed(1);
      return o;
    }
  };

  var linha, carro, via, total = 0, minimo = 0, chaves = [], marcos = [], trecho = {}, atual = -1, PASSO = 16;

  function montar() {
    // 1. todas as leituras de layout primeiro
    var W = main.clientWidth, larg = telaLarga.matches, esp = larg ? 14 : 8;
    var mio = document.querySelector('.pergunta .miolo');
    var borda = caixa(mio).x + parseFloat(getComputedStyle(mio).paddingLeft);
    var E = larg ? Math.max(24, borda * .46) : 11, D = W - E, raio = larg ? 60 : 16;
    var cruza = function (id) { return caixa(secoes[id]).y + parseFloat(getComputedStyle(secoes[id]).paddingTop) * .46; };
    var g = divisa(), lista = caixa($('etapas'));
    var c2 = cruza('preciso'), c3 = cruza('categorias'), c4 = lista.y - (larg ? 62 : 34), c5 = cruza('escola'), c6 = cruza('veiculos'), c8 = cruza('onde'), c9 = cruza('contato');
    var bt = caixa($('enviar')), fx = caixa($('faixa-larga')), yB = fx.y + fx.h / 2;
    var col = larg ? lista.x + lista.w * .1 : lista.x + 18;
    var amp = larg ? Math.min(46, lista.w * .035) : 5;
    var nos = etapas.map(function (li, i) { return [col + (i % 2 ? amp : -amp), caixa(li).y + (larg ? 22 : 24)]; });
    var cw = larg ? 34 : 17, cl = cw * 2.05;
    nos[4][0] = col - (larg ? amp : 6);

    // 2. o traçado
    var ini;
    if (larg) {
      var inc = (g.x2 - g.x1) / (g.y2 - g.y1);
      ini = [[g.x1, g.y1], [g.x2 + inc * (c2 - g.y2), c2], [E, c2]];
    } else {
      ini = [[g.x1, g.y1], [E, g.y2 - (g.y2 - g.y1) * E / W]];
    }
    via = new Tracado();
    via.rua(ini.concat([[E, c3], [D, c3], [D, c4], [nos[0][0], c4], nos[0]]), raio);
    marcos = [via.comprimento()];

    // etapas: trajeto visto de cima, com baliza nas aulas práticas
    var vaga = null;
    for (var i = 1; i <= nos.length; i++) {
      var a = nos[i - 1], b = nos[i];
      if (i === 5) {
        var xl = a[0], xs = xl + cw * (larg ? 2.1 : 1.75);
        var yV = a[1] + cl * (larg ? 3 : 3.7), yF = yV + cl * 1.55, k = (yF - yV) * .58;
        vaga = { x: xs, y: yV };
        via.ponto(xl, yF); trecho.r0 = via.comprimento();
        via.curva(xl, yF - k, xs, yV + k, xs, yV); trecho.r1 = via.comprimento();
        via.curva(xs, yV + k, xl, yF - k, xl, yF);
        a = [xl, yF];
      }
      if (b) {
        var m = (a[1] + b[1]) / 2;
        via.curva(a[0], m, b[0], m, b[0], b[1]);
        marcos.push(via.comprimento());
      }
    }
    trecho.ini = marcos[0]; trecho.fim = marcos[marcos.length - 1];
    var ult = nos[nos.length - 1];
    via.rua([ult, [ult[0], c5], [D, c5], [D, c6], [E, c6], [E, yB], [D, yB], [D, c8], [E, c8], [E, c9], [D, c9], [D, bt.y + bt.h / 2], [bt.d - 4, bt.y + bt.h / 2]], raio);
    total = via.comprimento();
    minimo = Math.hypot(g.x2 - g.x1, g.y2 - g.y1);

    // para cada ponto da linha, até onde a página precisa rolar
    chaves = [];
    for (var l = 0, ant = -1e9; l <= total; l += PASSO) {
      ant = Math.max(via.em(l).y, ant + PASSO * (l > trecho.ini && l < trecho.fim ? .55 : .2));
      chaves.push(ant);
    }

    // 3. só então, o desenho
    svg.textContent = '';
    var meia = larg ? 30 : 13;
    cria('path', { class: 'faixa__retencao', 'stroke-width': larg ? 7 : 5, d: nos.map(function (n) { return 'M' + (n[0] - meia) + ' ' + n[1] + 'h' + meia * 2; }).join('') });
    [-1, 1].forEach(function (s) { carroDeCima(vaga.x, vaga.y + s * cl * 1.4, cw, cl, true); });
    cria('path', { class: 'faixa__guia', d: 'M' + (vaga.x + cw * .85) + ' ' + (vaga.y - cl * 2.1) + 'V' + (vaga.y + cl * 2.1) });
    linha = cria('path', { class: 'faixa__linha', d: via.d(), 'stroke-width': esp, pathLength: total, 'stroke-dasharray': total + ' ' + (total + 10) });
    carro = carroDeCima(0, 0, cw, cl, false);

    atual = atual < 0 || calmo.matches ? alvo() : Math.min(atual, total);
    pintar();
  }

  function carroDeCima(x, y, w, h, parado) {
    var g = cria('g', { class: parado ? 'faixa__vaga' : 'faixa__carro' });
    var corpo = { x: -w / 2, y: -h / 2, width: w, height: h, rx: w * .3 };
    if (!parado) { corpo.fill = '#fff'; corpo.stroke = '#0B1B33'; corpo['stroke-width'] = 1.500; }
    cria('rect', corpo, g);
    var v = parado ? {} : { fill: '#0B1B33' };
    var p = function (d) { cria('path', Object.assign({ d: d }, v), g); };
    // frente do carro para baixo, no sentido da rolagem
    p('M' + (-w * .36) + ' ' + (h * .2) + 'Q0 ' + (h * .3) + ' ' + (w * .36) + ' ' + (h * .2) + 'L' + (w * .28) + ' ' + (h * .04) + 'H' + (-w * .28) + 'z');
    p('M' + (-w * .32) + ' ' + (-h * .34) + 'H' + (w * .32) + 'L' + (w * .26) + ' ' + (-h * .22) + 'H' + (-w * .26) + 'z');
    if (parado) g.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    return g;
  }

  function alvo() {
    if (calmo.matches) return total;
    var vh = window.innerHeight, topo = main.getBoundingClientRect().top;
    if (window.scrollY + vh >= document.documentElement.scrollHeight - 6) return total;
    var y = vh * .7 - topo, lo = 0, hi = chaves.length - 1;
    while (lo < hi) { var m = (lo + hi + 1) >> 1; if (chaves[m] <= y) lo = m; else hi = m - 1; }
    return Math.max(minimo, Math.min(total, lo * PASSO));
  }

  function pintar() {
    linha.setAttribute('stroke-dashoffset', total - atual);
    for (var i = 0; i < etapas.length; i++) etapas[i].classList.toggle('passou', atual >= marcos[i] - 2);
    var ativo = atual >= trecho.ini - 60 && atual <= trecho.fim + 60;
    carro.classList.toggle('ativo', ativo || calmo.matches);
    var l = calmo.matches ? trecho.r1 : Math.max(trecho.ini, Math.min(trecho.fim, atual));
    if (!ativo && !calmo.matches) return;
    var p = via.em(l), a = via.em(l - 5), b = via.em(l + 5);
    var re = l > trecho.r0 && l <= trecho.r1;
    if (Math.abs(l - trecho.r0) < 5 || Math.abs(l - trecho.r1) < 5) { a = { x: 0, y: 0 }; b = { x: 0, y: 1 }; re = false; }
    var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI - 90 + (re ? 180 : 0);
    carro.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') rotate(' + ang + ')');
  }

  // Um só laço, ativo apenas enquanto há movimento
  var foto = hero.querySelector('.hero__foto img'), rodando = false;
  function quadro() {
    var t = alvo(), dif = t - atual;
    if (Math.abs(dif) < .6) atual = t; else atual += dif * .15;
    pintar();
    if (window.scrollY < hero.offsetHeight) foto.style.transform = 'translate3d(0,' + (-Math.min(24, window.scrollY * .05)) + 'px,0)';
    if (atual !== t) requestAnimationFrame(quadro); else rodando = false;
  }
  function acordar() { if (!rodando && !calmo.matches) { rodando = true; requestAnimationFrame(quadro); } }

  var espera;
  function remontar() { clearTimeout(espera); espera = setTimeout(function () { montar(); acordar(); }, 120); }

  montar();
  window.addEventListener('scroll', acordar, { passive: true });
  window.addEventListener('resize', remontar);
  if ('ResizeObserver' in window) {
    var alt = main.offsetHeight;
    new ResizeObserver(function () { if (Math.abs(main.offsetHeight - alt) > 1) { alt = main.offsetHeight; remontar(); } }).observe(main);
  }

  // Entradas únicas
  var vistos = document.querySelectorAll('#placa, [data-revela], #palco, #mapa');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (lista) {
      lista.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); } });
    }, { threshold: .3 });
    vistos.forEach(function (v) { obs.observe(v); });
  } else vistos.forEach(function (v) { v.classList.add('visto'); });

  // A foto ao lado da placa acompanha a categoria apontada
  var vitrine = $('vitrine');
  document.querySelectorAll('[data-foto]').forEach(function (a) {
    if (a.tagName !== 'A') return;
    ['pointerenter', 'focus'].forEach(function (ev) {
      a.addEventListener(ev, function () {
        vitrine.querySelectorAll('picture').forEach(function (p) {
          var sim = p.dataset.foto === a.dataset.foto;
          if (p.classList.contains('atual') && !sim) { p.classList.remove('atual'); p.classList.add('saindo'); setTimeout(function () { p.classList.remove('saindo'); }, 500); }
          if (sim) { p.classList.remove('saindo'); p.classList.add('atual'); }
        });
      });
    });
  });
})();
