/* O que se mexe em cada seção: a calda que escorre de uma para a outra, os títulos servidos
   palavra por palavra, as peças que pousam e as camadas que cedem com a rolagem.
   Sem JavaScript ou com movimento reduzido, nada daqui roda e nada fica escondido. */
(function () {
  var D = window.DEGELO;
  if (D.calmo.matches) return;

  var raiz = document.documentElement;
  var estreita = matchMedia('(max-width: 899px)');
  var $ = function (s, em) { return (em || document).querySelector(s); };
  var $$ = function (s, em) { return Array.prototype.slice.call((em || document).querySelectorAll(s)); };
  var limita = function (n) { return Math.min(1, Math.max(0, n)); };
  raiz.classList.add('mexe');

  /* Rolagem com viscosidade --------------------------------------------------
     Cada trilho tem um alvo de 0 a 1 e chega nele aos poucos, como calda. */
  var trilhos = [];
  var tela = innerHeight;
  var rodando = false;
  var antes = 0;

  function trilho(el, alvo, desenha) { trilhos.push({ el: el, alvo: alvo, desenha: desenha, valor: -1 }); }

  function mede() {
    tela = innerHeight;
    trilhos.forEach(function (t) {
      t.topo = t.el.getBoundingClientRect().top + scrollY;
      t.altura = t.el.offsetHeight;
      if (t.mede) t.mede();
    });
    acorda();
  }

  function quadro(agora) {
    var passo = 1 - Math.exp(-Math.min(50, agora - antes) / 120);
    var falta = false;
    antes = agora;
    trilhos.forEach(function (t) {
      var alvo = limita(t.alvo(scrollY, t));
      if (t.valor === alvo) return;
      if (t.valor < 0 || Math.abs(alvo - t.valor) < 0.002) t.valor = alvo;
      else { t.valor += (alvo - t.valor) * passo; falta = true; }
      t.desenha(t.valor);
    });
    rodando = falta;
    if (falta) requestAnimationFrame(quadro);
  }

  function acorda() {
    if (rodando) return;
    rodando = true;
    antes = performance.now();
    requestAnimationFrame(quadro);
  }

  addEventListener('scroll', acorda, { passive: true });

  /* Calda: a cor da seção de cima escorre sobre a de baixo --------------------- */
  var SVG = 'http://www.w3.org/2000/svg';
  function acaso(n) { var s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); }

  // Um pingo: ombro largo, haste que afina e ponta redonda
  function pingo(p, quanto) {
    var q = limita((quanto - p.espera) / (1 - p.espera));
    var l = p.longo * Math.pow(q, 1.25);
    if (l < 0.5) return '';
    var x = p.x, w = p.meia * (1 - 0.22 * q), r = p.meia * (0.8 + 0.3 * q), s = p.meia * 2.6;
    var f = Math.min(l * 0.55, p.meia * 1.7), b = Math.max(0, l - r * 1.1), c = l + r * 0.32;
    var n = function (v) { return v.toFixed(1); };
    return 'M' + n(x - s) + ' -1C' + n(x - s * 0.5) + ' 0 ' + n(x - w) + ' ' + n(f * 0.3) + ' ' + n(x - w) + ' ' + n(f) +
      'C' + n(x - w) + ' ' + n(Math.max(f, b * 0.7)) + ' ' + n(x - r) + ' ' + n(b * 0.8) + ' ' + n(x - r) + ' ' + n(b) +
      'C' + n(x - r) + ' ' + n(c) + ' ' + n(x + r) + ' ' + n(c) + ' ' + n(x + r) + ' ' + n(b) +
      'C' + n(x + r) + ' ' + n(b * 0.8) + ' ' + n(x + w) + ' ' + n(Math.max(f, b * 0.7)) + ' ' + n(x + w) + ' ' + n(f) +
      'C' + n(x + w) + ' ' + n(f * 0.3) + ' ' + n(x + s * 0.5) + ' 0 ' + n(x + s) + ' -1Z';
  }

  function escorre(secao, o) {
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'escorre ' + o.classe);
    svg.setAttribute('aria-hidden', 'true');
    var caminhos = (o.partes || [1]).map(function (_, i) {
      var c = document.createElementNS(SVG, 'path');
      if (o.partes && o.partes[i].classe) c.setAttribute('class', o.partes[i].classe);
      svg.appendChild(c);
      return c;
    });
    secao.classList.add('recebe');
    secao.insertBefore(svg, o.antesDe ? $(o.antesDe, secao) : secao.firstChild);
    var pingos = [];
    var soltou = false;

    trilho(secao, function (y, t) {
      return !o.quando || o.quando.matches ? (y + tela * 0.96 - t.topo) / (tela * 0.74) : 0;
    }, function (v) {
      caminhos.forEach(function (c, i) {
        c.setAttribute('d', pingos.filter(function (p) { return p.parte === i; }).map(function (p) { return pingo(p, v); }).join(''));
      });
      // O pingo mais comprido solta uma gota quando termina de escorrer
      if (v < 0.5) soltou = false;
      if (v > 0.9 && !soltou && pingos.length) {
        soltou = true;
        var maior = pingos.reduce(function (a, b) { return b.longo > a.longo ? b : a; });
        D.gota({ em: svg.parentNode, x: maior.x, y: maior.longo - maior.meia, ate: maior.longo + 70, cor: getComputedStyle(caminhos[maior.parte]).fill, tamanho: maior.meia * 1.7, pingos: 3, alcance: 16 });
      }
    });

    trilhos[trilhos.length - 1].mede = function () {
      var W = secao.clientWidth;
      var aqui = secao.getBoundingClientRect();
      // Os pingos param antes do título; onde não há texto, descem mais
      var texto = $$('h2, .rodape__titulo, .horarios', secao).map(function (e) { return e.getBoundingClientRect(); });
      var passo = W < 700 ? 58 : 112;
      var total = Math.max(5, Math.round(W / passo));
      var solto = W < 700 ? 62 : 124;
      pingos = [];
      for (var i = 0; i < total; i++) {
        var a = acaso(o.semente + i * 7.3), b = acaso(o.semente + i * 3.1 + 40), c = acaso(o.semente + i * 5.7 + 90);
        var x = (i + 0.5 + (a - 0.5) * 0.6) * W / total;
        var meia = (W < 700 ? 6 : 9) + b * (W < 700 ? 5 : 9);
        var longo = solto * (0.28 + 0.72 * c * c + (i % 3 === 1 ? 0.18 : 0));
        texto.forEach(function (r) {
          var acima = r.top - aqui.top;
          if (acima < solto * 2 && x > r.left - aqui.left - 34 && x < r.right - aqui.left + 34) longo = Math.min(longo, acima - 16 - meia * 0.5);
        });
        var parte = 0;
        if (o.partes) while (parte < o.partes.length - 1 && x > o.partes[parte].ate() * W) parte++;
        if (longo > 6) pingos.push({ x: x, meia: Math.min(meia, longo * 0.6), longo: longo, espera: acaso(o.semente + i * 9.1) * 0.4, parte: parte });
      }
      trilhos.forEach(function (t) { if (t.el === secao) t.valor = -1; });
    };
  }

  escorre($('.sabores'), { classe: 'escorre--hero', semente: 3, antesDe: '.sabores__quadro' });
  escorre($('.formatos'), { classe: 'escorre--sabores', semente: 11 });
  escorre($('.historia__texto'), { classe: 'escorre--foto', semente: 23, quando: estreita });
  escorre($('.visite'), {
    classe: 'escorre--historia', semente: 31,
    // No computador, a metade de baixo da foto também escorre
    partes: [{ classe: 'escorre--foto', ate: function () { return estreita.matches ? 0 : 0.58; } }, {}]
  });
  escorre($('.final'), { classe: 'escorre--duvidas', semente: 47 });
  escorre($('.rodape'), { classe: 'escorre--final', semente: 59 });
  $('.escorre--sabores').dataset.sabor = $('.sabores').dataset.sabor;

  /* Camadas que cedem com a rolagem ---------------------------------------------
     No topo, as bolas têm recortes pretos onde se encostam: por isso a do meio e as
     dos lados se movem sempre juntas, e a poça nunca se abre mais que elas */
  var centro = $('.cena__centro'), lados = $('.cena__lados'), poca = $('.cena__poca');
  trilho($('.hero'), function (y, t) { return y / t.altura; }, function (k) {
    centro.style.scale = (1 + 0.09 * k) + ' ' + (1 - 0.24 * k);
    lados.style.scale = (1 + 0.085 * k) + ' ' + (1 - 0.24 * k);
    poca.style.scale = (1 + 0.065 * k) + ' ' + (1 + 0.03 * k);
  });

  function balanca(forca, dura) {
    if (centro.getAnimations().length) return;
    [centro, lados].forEach(function (c) { c.animate(D.cutucao(forca), { duration: dura, easing: 'ease-out', composite: 'add' }); });
  }

  var bolas = $$('.sabor__bola');
  trilho($('.sabores'), function (y, t) { return (y - t.topo + 40) / (t.altura * 0.85); }, function (k) {
    bolas.forEach(function (b) { b.style.scale = (1 + 0.1 * k) + ' ' + (1 - 0.26 * k); });
  });

  var foto = $('.historia__foto img');
  trilho($('.historia__foto'), function (y, t) { return (y + tela - t.topo) / (tela + t.altura); }, function (k) {
    foto.style.scale = 1.24 - 0.13 * k;
    foto.style.translate = '0 ' + (-4 + 8 * k) + '%';
  });

  // No fim, o que era um monte se espalha até virar poça
  var derretido = $('.final__poca');
  trilho($('.final'), function (y, t) { return (y + tela * 0.8 - t.topo) / (tela * 0.8); }, function (k) {
    derretido.style.scale = (0.74 + 0.26 * k) + ' ' + (1.35 - 0.35 * k);
  });

  // No computador, as bolas se inclinam para o ponteiro e voltam balançando, como mola
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var alvo = 0, lugar = 0, veloz = 0, ultimo = 0, seguindo = false;
    var segue = function (agora) {
      var dt = Math.min(0.032, (agora - ultimo) / 1000);
      ultimo = agora;
      veloz += ((alvo - lugar) * 90 - veloz * 9) * dt;
      lugar += veloz * dt;
      seguindo = Math.abs(alvo - lugar) + Math.abs(veloz) > 0.004;
      if (!seguindo) lugar = alvo;
      centro.style.transform = lados.style.transform = 'translateX(' + (lugar * 4).toFixed(2) + 'px) skewX(' + (lugar * -1.3).toFixed(3) + 'deg)';
      if (seguindo) requestAnimationFrame(segue);
    };
    $('.hero').addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      alvo = e.clientX / innerWidth * 2 - 1;
      if (!seguindo) { seguindo = true; ultimo = performance.now(); requestAnimationFrame(segue); }
    }, { passive: true });
  }

  // Em que "ano" está a letra de um elemento
  function anoDe(el) { return Number(getComputedStyle(el).fontVariationSettings.replace(/\D+/g, '')) || 1979; }

  /* Entradas ------------------------------------------------------------------- */
  function espera(els) { els.forEach(function (e) { e.classList.add('espera'); }); return els; }

  // Quem aparece junto entra em sequência
  function grupo(els, passo, entra, folga) {
    D.aoVer(espera(els), function (el, passou, i) {
      if (passou) el.classList.remove('espera');
      else entra(el, i * passo);
    }, folga);
  }

  function anima(el, quadros, opcoes) {
    el.classList.remove('espera');
    opcoes.fill = 'backwards';
    return el.animate(quadros, opcoes);
  }

  function sobe(el, atraso) {
    anima(el, { opacity: [0, 1], transform: ['translateY(18px)', 'none'] }, { duration: 620, delay: atraso, easing: D.ASSENTA });
  }

  function traca(el, atraso) {
    anima(el, { clipPath: ['inset(-4px 100% -4px 0)', 'inset(-4px 0 -4px 0)'] }, { duration: 760, delay: atraso, easing: 'cubic-bezier(0.6, 0, 0.2, 1)' });
  }

  // Títulos: cada palavra cai, amassa e assenta. O texto original volta no fim
  $$('main h2, .rodape__titulo').forEach(function (h) {
    var texto = h.textContent;
    var marca = h.classList.contains('marca');
    espera([h]);
    D.aoVer(h, function (_, passou) {
      if (passou) { h.classList.remove('espera'); return; }
      if (h.id) h.setAttribute('aria-label', texto);
      h.textContent = '';
      var cenas = texto.split(' ').map(function (t, i) {
        var s = document.createElement('span');
        s.className = 'palavra';
        s.setAttribute('aria-hidden', 'true');
        s.textContent = t;
        if (i) h.append(' ');
        h.append(s);
        return marca
          ? D.endurece(s, 1979, i * 133.3)[1]
          : s.animate(D.queda('0.5em'), { duration: 700, delay: i * 75, fill: 'backwards' });
      });
      h.classList.remove('espera');
      Promise.all(cenas.map(function (a) { return a.finished; })).then(function () {
        h.textContent = texto;
        h.removeAttribute('aria-label');
      }, function () {});
    }, h.closest('.rodape') ? 0 : 12);
  });

  // Sabores: os nomes endurecem um a um
  grupo($$('.sabor__nome button'), 66.7, function (b, atraso) {
    b.classList.remove('espera');
    D.endurece(b, anoDe(b), atraso);
  });
  grupo($$('.filtro button'), 70, sobe);

  // Formatos: a linha é traçada e cada peça pousa nela
  grupo($$('.formato__texto'), 140, traca);
  grupo($$('.formato__img'), 140, function (img, atraso) {
    var pronta = img.decode().catch(function () {});
    Promise.race([pronta, new Promise(function (ok) { setTimeout(ok, 900); })]).then(function () {
      anima(img, D.queda('16%'), { duration: 820, delay: 120 + atraso });
    });
  });
  $$('.formato').forEach(function (f) {
    var img = $('.formato__img', f);
    f.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || img.classList.contains('espera') || img.getAnimations().length) return;
      img.animate([
        { transform: 'none', easing: 'ease-in' },
        { transform: 'scale(1.03, 0.95)', offset: 0.18, easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)' },
        { transform: 'translateY(-5%) scale(0.985, 1.03) rotate(-1.5deg)', offset: 0.46, easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)' },
        { transform: 'scale(1.03, 0.95)', offset: 0.76, easing: 'ease-out' },
        { transform: 'none' }
      ], { duration: 720 });
    });
  });

  // Textos corridos, tabela e perguntas
  grupo($$('.historia__texto p, .visite__agora, .visite address, .visite .botao, .final .acoes'), 110, sobe);
  grupo($$('.horarios tr'), 60, sobe);
  grupo($$('.duvidas details'), 80, traca);
  grupo($$('.rodape__convite > :not(.rodape__titulo), .rodape nav a'), 60, sobe, 0);

  // Uma gota percorre a tabela e para no dia de hoje
  D.aoVer($('.horarios'), function (_, passou) {
    var hoje = $('.horarios [aria-current]');
    if (!hoje || passou) return;
    var caminho = hoje.offsetTop + hoje.offsetHeight / 2;
    var cena = { duration: 700 + caminho * 1.6, delay: 380, fill: 'backwards', pseudoElement: '::before' };
    var forma = function (y, sx, sy) { return 'translateY(' + y + 'px) scale(' + sx + ', ' + sy + ') rotate(45deg)'; };
    $('th', hoje).animate([
      { transform: forma(-caminho, 0.8, 1.15), opacity: 0, easing: 'cubic-bezier(0.5, 0, 0.9, 0.7)' },
      { opacity: 1, offset: 0.12, easing: 'cubic-bezier(0.5, 0, 0.9, 0.7)' },
      { transform: forma(0, 0.8, 1.2), offset: 0.72, easing: 'ease-out' },
      { transform: forma(0, 1.5, 0.65), offset: 0.82, easing: 'ease-in-out' },
      { transform: forma(0, 1, 1), opacity: 1 }
    ], cena);
    setTimeout(function () {
      Array.prototype.forEach.call(hoje.children, function (c) { c.animate(D.cutucao(0.5), { duration: 520 }); });
    }, cena.delay + cena.duration * 0.72);
  }, 30);

  /* O nome pinga ------------------------------------------------------------------ */
  var quadroHero = $('.hero__quadro');
  var nome = $('.hero__nome');
  var letras = $$('.letra', nome);
  var titulo = $('#titulo');
  // Contorno de cima das três bolas, em frações da altura da cena, medido nas imagens
  var CONTORNO = [0.42, 0.27, 0.24, 0.22, 0.21, 0.21, 0.24, 0.29, 0.24, 0.19, 0.17, 0.16, 0.17, 0.2, 0.23, 0.26, 0.23, 0.22, 0.21, 0.22, 0.26, 0.35];
  var COLUNAS = 24;
  var cor = getComputedStyle(nome).color;

  // Altura da linha de base dentro do nome: só depende da fonte, então basta medir uma vez
  var base = 0;
  function linhaDeBase() {
    var r = nome.getBoundingClientRect();
    if (!base) {
      var i = document.createElement('i');
      i.style.display = 'inline-block';
      nome.appendChild(i);
      base = (i.getBoundingClientRect().bottom - r.top) / r.height;
      i.remove();
    }
    return r.top + base * r.height;
  }

  // Onde uma gota que cai em x encosta primeiro: no título ou numa das bolas
  function chao(x) {
    var t = titulo.getBoundingClientRect();
    var corpo = parseFloat(getComputedStyle(titulo).fontSize);
    var r = centro.getBoundingClientRect();
    var c = Math.floor((x - r.left) / r.width * COLUNAS);
    var bola = CONTORNO[c] ? r.top + CONTORNO[c] * r.height : Infinity;
    var letra = x > t.left + 6 && x < t.left + corpo * 6.6 ? t.top + corpo * 0.14 : Infinity;
    return bola < letra ? { y: bola } : { y: letra, em: titulo };
  }

  function pingaLetra(letra) {
    var r = letra.getBoundingClientRect();
    var q = quadroHero.getBoundingClientRect();
    var x = r.left + r.width * (0.36 + Math.random() * 0.28);
    var pe = linhaDeBase();
    var alvo = chao(x);
    if (!isFinite(alvo.y) || alvo.y - pe < 26 || pe < 0) return false;
    var t = Math.max(9, r.height * 0.075);
    D.gota({ em: quadroHero, x: x - q.left, y: pe - q.top - t * 0.3, ate: alvo.y - q.top, cor: cor, tamanho: t, pingos: 5, alcance: t * 2.2 })
      .then(function () {
        if (!alvo.em) balanca(0.12, 460);
        else if (!titulo.getAnimations().length) titulo.animate(D.cutucao(0.35), { duration: 460 });
      });
    return true;
  }

  var ultimaGota = 0;
  D.pinga = function () {
    var agora = performance.now();
    if (agora - ultimaGota < 170 || document.hidden) return;
    var ordem = letras.slice().sort(function () { return Math.random() - 0.5; });
    if (ordem.some(pingaLetra)) ultimaGota = agora;
  };

  // Uma letra do título solta uma gota, que cai no botão
  function pingaTitulo() {
    var botao = $('.hero__texto .botao');
    var b = botao.getBoundingClientRect();
    var q = quadroHero.getBoundingClientRect();
    var no = titulo.firstChild;
    var faixa = document.createRange();
    for (var i = no.length - 1; i > 0; i--) {
      faixa.setStart(no, i);
      faixa.setEnd(no, i + 1);
      var r = faixa.getBoundingClientRect();
      var x = r.left + r.width / 2;
      if (r.width && x > b.left + 18 && x < b.right - 18) {
        var t = parseFloat(getComputedStyle(titulo).fontSize) * 0.26;
        D.gota({ em: quadroHero, x: x - q.left, y: titulo.getBoundingClientRect().bottom - q.top - t, ate: b.top - q.top, cor: cor, tamanho: t, pingos: 5, alcance: 20 })
          .then(function () { botao.animate(D.cutucao(0.7), { duration: 480 }); });
        return;
      }
    }
  }

  // Depois da abertura, três gotas; daí em diante, só quando a pessoa mexe
  D.aoServir = function () {
    [[300, pingaTitulo], [1250, D.pinga], [2300, D.pinga]].forEach(function (g) {
      setTimeout(function () { if (scrollY < tela * 0.4 && !document.hidden) g[1](); }, g[0]);
    });
  };
  if (D.servido) D.aoServir();

  // Passar o mouse, ou tocar, derrete a letra
  letras.forEach(function (l) {
    var derrete = function (e) {
      if ((e.type === 'pointerenter') !== (e.pointerType === 'mouse') || l.getAnimations().length) return;
      var ano = anoDe(nome);
      var perde = Math.min(55, 2050 - ano);
      l.animate(D.degraus(36, function (k) { return ano + perde * Math.sin(Math.PI * Math.pow(k, 0.65)); }), 1200);
      setTimeout(function () { pingaLetra(l); }, 160);
    };
    l.addEventListener('pointerenter', derrete);
    l.addEventListener('pointerdown', derrete);
  });

  // Tocar numa bola do topo a faz amassar e respingar
  var BOLAS = [
    { x: 0.475, y: 0.48, r: 0.19, cor: '#8f9a55' },
    { x: 0.19, y: 0.48, r: 0.17, cor: '#7d2f52' },
    { x: 0.75, y: 0.46, r: 0.17, cor: '#fbf7ee' }
  ];
  quadroHero.addEventListener('pointerdown', function (e) {
    if (e.target.closest('a, .hero__texto > *, .letra')) return;
    var r = centro.getBoundingClientRect();
    var q = quadroHero.getBoundingClientRect();
    BOLAS.some(function (b) {
      if (Math.hypot(e.clientX - r.left - b.x * r.width, e.clientY - r.top - b.y * r.height) > b.r * r.width) return false;
      balanca(0.75, 620);
      D.respingo({ em: quadroHero, x: e.clientX - q.left, y: e.clientY - q.top, cor: b.cor, pingos: 11, alcance: r.width * 0.23, bola: true });
      return true;
    });
  });

  // O nome pequeno do topo também perde uma gota de vez em quando
  var topoMarca = $('.topo__marca');
  D.pingaTopo = function () {
    var r = topoMarca.getBoundingClientRect();
    if (document.hidden || !r.width) return;
    D.gota({ em: $('.topo'), x: r.left + r.width * (0.1 + Math.random() * 0.8), y: r.bottom - 5, ate: r.bottom + 46, cor: cor, tamanho: 8, pingos: 3, alcance: 11 });
  };

  // Mede agora e sempre que a página mudar de tamanho
  new ResizeObserver(mede).observe(document.body);
})();
