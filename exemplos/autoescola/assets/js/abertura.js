/* Abertura "O nome na pista": até 1,45 s, uma vez por sessão, pulável. */
(function () {
  var raiz = document.documentElement;
  var hero = document.querySelector('.hero');
  var tela = document.getElementById('abertura');
  function mostrarHero() { if (hero) hero.classList.add('pronto'); }

  if (!tela || !raiz.classList.contains('com-abertura') || !tela.animate) {
    raiz.classList.remove('com-abertura');
    requestAnimationFrame(mostrarHero);
    return;
  }
  try { sessionStorage.setItem('abertura-vista', '1'); } catch (e) { /* segue */ }

  var q = function (s) { return tela.querySelector(s); };
  var W = window.innerWidth, H = window.innerHeight;
  var animacoes = [], acabou = false;
  var SAIDA = 'cubic-bezier(.16,.84,.3,1)', MEIO = 'cubic-bezier(.6,0,.2,1)';

  function anima(el, quadros, inicio, duracao, curva) {
    var a = el.animate(quadros, { delay: inicio, duration: duracao, easing: curva || 'linear', fill: 'both' });
    animacoes.push(a);
    return a;
  }
  function fim() {
    if (acabou) return;
    acabou = true;
    eventos.forEach(function (n) { window.removeEventListener(n, fim); });
    animacoes.forEach(function (a) { a.cancel(); });
    raiz.classList.remove('com-abertura');
    raiz.dataset.abertura = Math.round(performance.now() - t0);
    if (hero) hero.classList.add('veio-da-abertura');
    requestAnimationFrame(mostrarHero);
  }
  var eventos = ['wheel', 'touchmove', 'keydown', 'pointerdown'];
  eventos.forEach(function (n) { window.addEventListener(n, fim, { passive: true }); });
  q('.abertura__pular').addEventListener('click', fim);

  // 1. as duas linhas se desenham até o horizonte
  anima(q('.abertura__borda--e'), [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 0, 260, SAIDA);
  anima(q('.abertura__borda--d'), [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 0, 260, SAIDA);

  // 2. a faixa amarela corre
  anima(q('.abertura__tracos'), [{ transform: 'translateY(-120vh)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: 'translateY(0)', opacity: 1 }], 90, 910, 'cubic-bezier(.3,.3,.4,1)');

  // 3. o carro segue para o horizonte
  anima(q('.abertura__carro'), [
    { transform: 'translateY(70vh) scale(1.5)', opacity: 1 },
    { transform: 'translateY(16vh) scale(.62)', opacity: 1, offset: .4 },
    { transform: 'translateY(0) scale(.03)', opacity: 1, offset: .96 },
    { transform: 'translateY(0) scale(.02)', opacity: 0 }
  ], 160, 620, 'cubic-bezier(.25,.4,.5,1)');

  // 4. o nome aparece pintado no asfalto, atrás do carro
  var nome = q('.abertura__nome');
  anima(nome, [{ clipPath: 'inset(100% -4% 0 -4%)' }, { clipPath: 'inset(-4% -4% -4% -4%)' }], 520, 300, SAIDA);

  // 5. a câmera sobe e o nome se endireita
  anima(q('.abertura__pista'), [{ transform: 'rotateX(80deg)' }, { transform: 'rotateX(0deg) translateY(12vh)' }], 900, 300, MEIO);
  anima(nome, [{ transform: 'translateX(-50%) scaleY(3.2)' }, { transform: 'translateX(-50%) scaleY(1)' }], 900, 300, MEIO);

  // 6. as linhas se abrem e a faixa vira a divisa do hero
  anima(q('.abertura__borda--e'), [{ translate: '0' }, { translate: '-40vw' }], 1040, 220, MEIO);
  anima(q('.abertura__borda--d'), [{ translate: '0' }, { translate: '40vw' }], 1040, 220, MEIO);
  anima(q('.abertura__tracos'), [{ opacity: 1 }, { opacity: 0 }], 1100, 90);

  var g = window.geometriaHero ? window.geometriaHero() : null;
  if (g) {
    var c = W / 2, e = g.esp / 2;
    var pol = function (pts) { return 'polygon(' + pts.map(function (p) { return p[0] + 'px ' + p[1] + 'px'; }).join(',') + ')'; };
    // vetor perpendicular à divisa, para a faixa manter a espessura
    var dx = g.x2 - g.x1, dy = g.y2 - g.y1, n = Math.hypot(dx, dy), px = -dy / n * e, py = dx / n * e;
    var DE = 1090, DUR = 330;
    // a faixa é a própria borda que se abre
    anima(q('.abertura__linha'), [
      { clipPath: pol([[c + 11, 0], [c - 11, 0], [c - 11, H], [c + 11, H]]), opacity: 0 },
      { opacity: 1, offset: .12 },
      { clipPath: pol([[g.x1 - px, g.y1 - py], [g.x1 + px, g.y1 + py], [g.x2 + px, g.y2 + py], [g.x2 - px, g.y2 - py]]), opacity: 1 }
    ], DE, DUR, MEIO);
    var fica = q('.abertura__painel--fica'), sai = q('.abertura__painel--sai');
    if (g.largo) {
      anima(fica, [{ clipPath: pol([[0, 0], [c, 0], [c, H], [0, H]]) }, { clipPath: pol([[0, g.y1], [g.x1, g.y1], [g.x2, g.y2], [0, H]]) }], DE, DUR, MEIO);
      anima(sai, [{ clipPath: pol([[c - 1, 0], [W, 0], [W, H], [c - 1, H]]), transform: 'none' }, { clipPath: pol([[c - 1, 0], [W, 0], [W, H], [c - 1, H]]), transform: 'translateX(52vw)' }], DE, DUR, MEIO);
    } else {
      anima(fica, [{ clipPath: pol([[c, 0], [c, H], [c, H], [W, H], [W, 0]]) }, { clipPath: pol([[W, g.y1], [0, g.y2], [0, H], [W, H], [W, g.y1]]) }], DE, DUR, MEIO);
      anima(sai, [{ clipPath: pol([[0, 0], [c + 1, 0], [c + 1, H], [0, H]]), transform: 'none' }, { clipPath: pol([[0, 0], [c + 1, 0], [c + 1, H], [0, H]]), transform: 'translateX(-52vw)' }], DE, DUR, MEIO);
    }
  }

  // 7. o nome pousa no logotipo
  setTimeout(function () {
    if (acabou) return;
    var logo = document.getElementById('logo-nome').getBoundingClientRect();
    var alvo = nome.getBoundingClientRect();
    var esc = logo.height / Math.max(1, alvo.height);
    nome.style.background = 'none'; nome.style.boxShadow = 'none';
    anima(nome, [
      { translate: '0 0', scale: '1', opacity: 1 },
      { opacity: 1, offset: .85 },
      { translate: (logo.left + logo.width / 2 - alvo.left - alvo.width / 2 - alvo.width / 2 * (1 - esc)) + 'px ' + (logo.bottom - alvo.bottom) + 'px', scale: String(esc), opacity: 0 }
    ], 0, 215, 'cubic-bezier(.5,0,.3,1)');
  }, 1205);

  var t0 = performance.now();
  setTimeout(fim, 1440);
})();
