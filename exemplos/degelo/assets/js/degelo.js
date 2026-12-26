/* Abertura, nome que derrete com a rolagem, cabeçalho e barra do celular */
(function () {
  var raiz = document.documentElement;
  var calmo = matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s) { return document.querySelector(s); };

  /* Abertura ------------------------------------------------------------- */
  var ASSENTA = 'cubic-bezier(0.22, 0.9, 0.3, 1)';

  function abertura() {
    var cena = [];
    var anima = function (alvo, quadros, atraso, duracao, curva) {
      cena.push(alvo.animate(quadros, { delay: atraso, duration: duracao, easing: curva || ASSENTA, fill: 'backwards' }));
    };

    // A bola cai, amassa ao tocar e volta
    anima($('.cena__centro'), [
      { transform: 'translateY(-115%)', opacity: 1, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' },
      { transform: 'none', offset: 0.55, easing: 'ease-out' },
      { transform: 'scale(1.035, 0.93)', offset: 0.7, easing: 'ease-in-out' },
      { transform: 'none' }
    ], 0, 720, 'linear');

    // A poça se espalha e as outras duas chegam
    anima($('.cena__poca'), [
      { opacity: 0, transform: 'translateY(8%) scale(0.35)' },
      { opacity: 1, transform: 'none' }
    ], 400, 560);
    anima($('.cena__lados'), [
      { opacity: 0, transform: 'translateY(9%) scale(0.94)' },
      { opacity: 1, transform: 'none' }
    ], 480, 520);

    // O nome volta do estado derretido até ficar inteiro
    anima($('.hero__nome'), [
      { opacity: 0, fontVariationSettings: '"YEAR" 2050' },
      { opacity: 1, offset: 0.25 },
      { opacity: 1, fontVariationSettings: '"YEAR" 1979' }
    ], 640, 560, 'ease-out');

    anima($('.hero__texto'), [
      { opacity: 0, transform: 'translateY(16px)' },
      { opacity: 1, transform: 'none' }
    ], 1050, 350);
    anima($('.topo'), [{ opacity: 0 }, { opacity: 1 }], 1050, 350);

    raiz.classList.remove('abrindo');

    // Qualquer interação encerra a abertura
    var gestos = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    var pula = function () {
      cena.forEach(function (a) { a.finish(); });
      gestos.forEach(function (g) { removeEventListener(g, pula); });
    };
    gestos.forEach(function (g) { addEventListener(g, pula, { passive: true }); });
    Promise.all(cena.map(function (a) { return a.finished; })).then(pula, pula);
  }

  if (raiz.classList.contains('abrindo')) {
    var imagens = Array.prototype.map.call(document.querySelectorAll('.cena img'), function (i) {
      return i.decode().catch(function () {});
    });
    var limite = new Promise(function (ok) { setTimeout(ok, 900); });
    Promise.race([Promise.all(imagens), limite]).then(function () {
      if (raiz.classList.contains('abrindo')) abertura();
    });
  }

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
    ultimo[qual] = ano;
    nomes[qual].style.fontVariationSettings = '"YEAR" ' + ano;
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
