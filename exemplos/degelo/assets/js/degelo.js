/* Abertura, nome que derrete com a rolagem, cabeçalho e barra do celular */
(function () {
  var raiz = document.documentElement;
  var calmo = matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s) { return document.querySelector(s); };
  var D = window.DEGELO;

  // Cada letra do nome vira uma peça, para derreter e pingar sozinha
  var letras = [];
  if (!calmo.matches) {
    var nome = $('.hero__nome');
    letras = nome.textContent.split('').map(function (l) {
      var s = document.createElement('span');
      s.className = 'letra';
      s.textContent = l;
      return s;
    });
    nome.textContent = '';
    letras.forEach(function (s) { nome.appendChild(s); });
    D.camada($('.hero__quadro')); // pronta antes da abertura, para o respingo não custar layout
  }

  /* Abertura ------------------------------------------------------------- */
  var GESTOS = ['pointerdown', 'keydown', 'wheel', 'touchstart'];

  function servido() {
    D.servido = true;
    if (D.aoServir) D.aoServir();
  }

  function abertura() {
    var cena = [];
    var anima = function (alvo, quadros, atraso, duracao, curva) {
      var a = alvo.animate(quadros, { delay: atraso, duration: duracao, easing: curva || D.ASSENTA, fill: 'backwards' });
      cena.push(a);
      return a;
    };

    // A bola cai, amassa ao tocar e volta. No toque, o sorvete respinga
    var bola = anima($('.cena__centro'), [
      { transform: 'translateY(-115%)', opacity: 1, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
      { transform: 'none', offset: 0.55, easing: 'ease-out' },
      { transform: 'scale(1.035, 0.93)', offset: 0.7, easing: 'ease-in-out' },
      { transform: 'none' }
    ], 0, 720, 'linear');

    D.noInstante(bola, 396, function () {
      var q = $('.hero__quadro').getBoundingClientRect();
      var r = $('.cena').getBoundingClientRect();
      D.respingo({ em: $('.hero__quadro'), x: r.left - q.left + r.width * 0.475, y: r.top - q.top + r.height * 0.74, cor: '#8f9a55', pingos: 16, alcance: r.width * 0.32, bola: true });
    });

    /* As outras duas saltam de trás dela, e só então a poça se espalha. A ordem importa:
       as imagens têm recortes pretos onde as bolas se encostam, e assim eles ficam sempre cobertos */
    anima($('.cena__lados'), [
      { transform: 'translateY(-3%) scale(0.48, 0.32)', easing: 'cubic-bezier(0.2, 0.75, 0.3, 1)' },
      { transform: 'none', offset: 0.52, easing: 'ease-out' },
      { transform: 'scale(1, 0.95)', offset: 0.7, easing: 'ease-in-out' },
      { transform: 'none' }
    ], 410, 640, 'linear');
    // Surgem de uma vez, e não por opacidade: assim o navegador já conta a cena como pintada
    anima($('.cena__lados'), { visibility: ['hidden', 'visible'] }, 410, 1);
    anima($('.cena__poca'), [
      { opacity: 0, transform: 'scale(0.86, 0.3)' },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, transform: 'none' }
    ], 640, 760);

    // O nome volta do estado derretido, letra por letra, até ficar inteiro
    letras.forEach(function (l, i) {
      cena = cena.concat(D.endurece(l, 1979, 600 + i * 66.7));
    });

    // Título, texto, botões e aviso, um depois do outro
    cena = cena.concat(D.endurece($('#titulo'), 1979, 733));
    document.querySelectorAll('.hero__texto > p, .hero__texto .botao').forEach(function (e, i) {
      anima(e, [
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'none' }
      ], 900 + i * 80, 400);
    });
    anima($('.topo'), [{ opacity: 0 }, { opacity: 1 }], 900, 400);

    raiz.classList.remove('abrindo');

    // Qualquer interação encerra a abertura
    var acabou = false;
    var pula = function () {
      if (acabou) return;
      acabou = true;
      GESTOS.forEach(function (g) { removeEventListener(g, pula); });
      cena.forEach(function (a) { a.finish(); });
      servido();
    };
    GESTOS.forEach(function (g) { addEventListener(g, pula, { passive: true }); });
    Promise.all(cena.map(function (a) { return a.finished; })).then(pula, pula);
    return pula;
  }

  if (raiz.classList.contains('abrindo')) {
    var imagens = Array.prototype.map.call(document.querySelectorAll('.cena img'), function (i) {
      return i.decode().catch(function () {});
    });
    var limite = new Promise(function (ok) { setTimeout(ok, 900); });
    // Quem mexe antes de ela começar já recebe a página pronta
    var mexeu = false;
    var gesto = new Promise(function (ok) {
      GESTOS.forEach(function (g) {
        addEventListener(g, function () { mexeu = true; ok(); }, { passive: true, once: true });
      });
    });
    Promise.race([Promise.all(imagens), limite, gesto]).then(function () {
      if (!raiz.classList.contains('abrindo')) return;
      var pula = abertura();
      if (mexeu) pula();
    });
  } else servido();

  /* O nome derrete conforme a página anda ---------------------------------- */
  var hero = $('.hero');
  var final = $('.final');
  var topo = $('.topo');
  var barra = $('[data-barra]');
  var nomes = { hero: $('[data-degelo="hero"]'), pagina: $('[data-degelo="pagina"]'), final: $('[data-degelo="final"]') };
  var ultimo = {};
  var medidas = {};
  var pedido = false;

  function limita(n) { return Math.min(1, Math.max(0, n)); }

  // Passos de 1 "ano": evita redesenhar a letra quando a diferença não aparece
  function derrete(qual, quanto) {
    var ano = Math.round(1979 + 71 * limita(quanto));
    if (ultimo[qual] === ano) return;
    var antes = ultimo[qual];
    ultimo[qual] = ano;
    nomes[qual].style.fontVariationSettings = '"YEAR" ' + ano;
    // O que a letra perde vira gota
    if (!(ano > antes)) return;
    if (qual === 'hero' && D.pinga) D.pinga();
    if (qual === 'pagina' && D.pingaTopo && ano % 6 === 0) D.pingaTopo();
  }

  function mede() {
    medidas.tela = innerHeight;
    medidas.hero = hero.offsetHeight;
    medidas.final = final.offsetTop;
    medidas.fim = document.documentElement.scrollHeight - innerHeight;
    atualiza();
  }

  function atualiza() {
    pedido = false;
    var y = scrollY;
    var noHero = y < medidas.hero - 80;
    var noFinal = y + medidas.tela > medidas.final + 80;
    topo.classList.toggle('topo--hero', noHero);
    barra.classList.toggle('barra--visivel', !noHero && !noFinal);
    if (calmo.matches) return;
    if (noHero) derrete('hero', y / medidas.hero);
    else derrete('pagina', y / medidas.fim);
    if (noFinal) derrete('final', 0.35 + 0.65 * (y + medidas.tela - medidas.final) / (medidas.tela * 0.9));
  }

  addEventListener('scroll', function () {
    if (!pedido) { pedido = true; requestAnimationFrame(atualiza); }
  }, { passive: true });
  new ResizeObserver(mede).observe(document.body);
  mede();

  /* "Servir outro": volta ao topo e serve de novo ---------------------------- */
  $('[data-servir-outro]').addEventListener('click', function (e) {
    e.preventDefault();
    $('#conteudo').focus({ preventScroll: true });
    if (calmo.matches) { scrollTo(0, 0); return; }
    scrollTo({ top: 0, behavior: 'smooth' });
    var espera = function () {
      if (scrollY > 2) return;
      removeEventListener('scroll', espera);
      abertura();
    };
    addEventListener('scroll', espera, { passive: true });
  });
})();
