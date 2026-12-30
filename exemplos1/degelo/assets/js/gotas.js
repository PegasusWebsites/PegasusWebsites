/* Gotas e respingos: a mesma física serve ao nome, às bolas, à calda e aos horários.
   Carrega antes dos outros scripts e deixa as funções em window.DEGELO. */
(function () {
  var calmo = matchMedia('(prefers-reduced-motion: reduce)');
  var GRAVIDADE = 2300; // px por segundo ao quadrado

  // As gotas vivem numa camada própria: criar uma não refaz o layout da seção
  function camada(secao) {
    var c = secao.querySelector(':scope > .gotas');
    if (!c) {
      c = document.createElement('div');
      c.className = 'gotas';
      c.setAttribute('aria-hidden', 'true');
      secao.appendChild(c);
    }
    return c;
  }

  function peca(classe, em, x, y, cor, tamanho) {
    var e = document.createElement('i');
    e.className = classe;
    e.style.left = x + 'px';
    e.style.top = y + 'px';
    e.style.color = cor;
    e.style.setProperty('--t', tamanho + 'px');
    camada(em).appendChild(e);
    return e;
  }

  /* Pingos que saltam de um ponto e caem em volta dele.
     o: { em, x, y, cor, pingos, alcance } e, se for sorvete, bola: true (maiores e com brilho) */
  function respingo(o) {
    if (calmo.matches) return;
    for (var i = 0; i < o.pingos; i++) {
      var lado = o.pingos > 1 ? i / (o.pingos - 1) * 2 - 1 : 0;
      var dx = (lado + (Math.random() - 0.5) * 0.4) * o.alcance;
      var sobe = o.alcance * (0.45 + Math.random() * 0.6) * (1 - Math.abs(lado) * 0.4);
      var t = o.bola ? 7 + Math.random() * o.alcance / 11 : 3 + Math.random() * 4;
      var p = peca(o.bola ? 'pingo pingo--bola' : 'pingo', o.em, o.x, o.y, o.cor, t);
      p.animate([
        { transform: 'scale(0.4)', easing: 'cubic-bezier(0.15, 0.6, 0.4, 1)' },
        { transform: 'translate(' + dx * 0.62 + 'px, ' + -sobe + 'px)', offset: 0.42, easing: 'cubic-bezier(0.6, 0, 0.8, 0.45)' },
        { transform: 'translate(' + dx + 'px, ' + sobe * 0.5 + 'px) scale(0.1)' }
      ], { duration: 460 + Math.random() * 180 + (o.bola ? 160 : 0) }).onfinish = p.remove.bind(p);
    }
  }

  /* Uma gota cresce pendurada em (x, y), se solta, cai até "ate" e respinga.
     o: { em, x, y, ate, cor, tamanho, pingos, alcance }. A promessa se cumpre no instante do toque. */
  function gota(o) {
    var t = o.tamanho;
    var queda = Math.max(0, o.ate - o.y - t * 0.85);
    var forma = 460;
    var total = forma + Math.sqrt(2 * queda / GRAVIDADE) * 1000;
    var g = peca('gota', o.em, o.x, o.y, o.cor, t);
    var cai = g.animate([
      { transform: 'scale(0.3, 0.05)', easing: 'cubic-bezier(0.3, 0, 0.5, 1)' },
      { transform: 'scale(1, 1.2)', offset: forma / total, easing: 'cubic-bezier(0.45, 0, 0.95, 0.6)' },
      { transform: 'translateY(' + queda + 'px) scale(0.85, 1.35)' }
    ], { duration: total });
    return cai.finished.then(function () {
      g.remove();
      respingo({ em: o.em, x: o.x, y: o.ate, cor: o.cor, pingos: o.pingos, alcance: o.alcance });
    });
  }

  /* Quadros que mudam a forma da letra. Os "anos" andam em degraus inteiros, no mesmo ritmo
     para todas: o navegador reaproveita cada forma em vez de desenhar uma nova por quadro.
     "ano" recebe de 0 a 1 e devolve o valor do eixo YEAR (1979 inteira, 2050 quase sumida) */
  function degraus(quantos, ano) {
    var quadros = [];
    for (var i = 0; i <= quantos; i++) {
      quadros.push({ offset: i / quantos, easing: 'steps(1)', fontVariationSettings: '"YEAR" ' + Math.round(ano(i / quantos)) });
    }
    return quadros;
  }

  // A letra derretida endurece até o ano pedido. Dura 600 ms: um degrau a cada dois quadros
  function endurece(el, ano, atraso) {
    var quadros = degraus(18, function (k) { return ano + (2050 - ano) * Math.pow(1 - k, 2.2); });
    return [
      el.animate({ opacity: [0, 1] }, { duration: 170, delay: atraso, fill: 'backwards' }),
      el.animate(quadros, { duration: 600, delay: atraso, fill: 'backwards' })
    ];
  }

  /* Chama a função quando a animação chega a "ms": o respingo sai no quadro do toque.
     Se ela for pulada ou cancelada antes, nada acontece. */
  function noInstante(animacao, ms, faz) {
    requestAnimationFrame(function olha() {
      if (animacao.playState !== 'running') return;
      if (animacao.currentTime >= ms) faz();
      else requestAnimationFrame(olha);
    });
  }

  /* Chama a função uma vez, quando o elemento aparece. "folga" é quanto da base da tela não conta.
     Quem pula para o fim da página não deixa nada esperando no meio: o que já ficou para trás
     também é chamado, com passou = true, e entra sem animação. */
  function aoVer(alvos, faz, folga) {
    var obs = new IntersectionObserver(function (entradas) {
      var n = 0;
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        var passou = e.boundingClientRect.bottom < 0;
        faz(e.target, passou, passou ? 0 : n++);
      });
    }, { rootMargin: '99999px 0px -' + (folga === undefined ? 12 : folga) + '% 0px' });
    [].concat(alvos).forEach(function (a) { obs.observe(a); });
  }

  window.DEGELO = {
    calmo: calmo,
    camada: camada,
    ASSENTA: 'cubic-bezier(0.22, 0.9, 0.3, 1)',
    gota: gota,
    respingo: respingo,
    degraus: degraus,
    endurece: endurece,
    noInstante: noInstante,
    aoVer: aoVer,
    /* Quadros de quem cai, amassa ao tocar e volta */
    queda: function (altura) {
      return [
        { transform: 'translateY(-' + altura + ') scale(0.97, 1.05)', opacity: 0, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
        { opacity: 1, offset: 0.25, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
        { transform: 'none', offset: 0.55, easing: 'ease-out' },
        { transform: 'scale(1.045, 0.91)', offset: 0.7, easing: 'ease-in-out' },
        { transform: 'scale(0.99, 1.015)', offset: 0.87, easing: 'ease-in-out' },
        { transform: 'none', opacity: 1 }
      ];
    },
    /* Quadros de quem derrete até virar poça, e de quem se refaz a partir dela */
    derrete: [
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(0.5, 0, 0.8, 0.5)' },
      { transform: 'scale(1.1, 0.24)', opacity: 1, offset: 0.86 },
      { transform: 'scale(1.12, 0.18)', opacity: 0 }
    ],
    refaz: [
      { transform: 'scale(1.12, 0.16)', opacity: 0 },
      { transform: 'scale(1.1, 0.24)', opacity: 1, offset: 0.08, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' },
      { transform: 'scale(0.955, 1.08)', offset: 0.5, easing: 'ease-in-out' },
      { transform: 'scale(1.03, 0.955)', offset: 0.74, easing: 'ease-in-out' },
      { transform: 'none', opacity: 1 }
    ],
    /* Quadros de quem leva um cutucão */
    cutucao: function (forca) {
      return [
        { transform: 'none' },
        { transform: 'scale(' + (1 + 0.07 * forca) + ', ' + (1 - 0.1 * forca) + ')', offset: 0.2 },
        { transform: 'scale(' + (1 - 0.03 * forca) + ', ' + (1 + 0.05 * forca) + ')', offset: 0.45 },
        { transform: 'scale(' + (1 + 0.015 * forca) + ', ' + (1 - 0.02 * forca) + ')', offset: 0.7 },
        { transform: 'none' }
      ];
    }
  };
})();
