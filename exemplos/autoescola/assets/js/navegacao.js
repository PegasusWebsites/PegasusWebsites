/* Cabeçalho, menu do celular e barra fixa de contato. */
(function () {
  var topo = document.getElementById('topo');
  var botao = document.querySelector('.menu-botao');
  var menu = document.getElementById('menu');

  function abrir(sim) {
    botao.setAttribute('aria-expanded', String(sim));
    menu.classList.toggle('aberto', sim);
  }
  if (botao && menu) {
    botao.addEventListener('click', function () { abrir(botao.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && botao.getAttribute('aria-expanded') === 'true') { abrir(false); botao.focus(); }
    });
    document.addEventListener('click', function (e) { if (!topo.contains(e.target)) abrir(false); });
    topo.addEventListener('focusout', function (e) { if (e.relatedTarget && !topo.contains(e.relatedTarget)) abrir(false); });
  }

  var hero = document.querySelector('.hero');
  var contato = document.getElementById('contato');
  var barra = document.getElementById('barra-contato');
  if (!hero || !contato || !barra || !('IntersectionObserver' in window)) return;

  var noHero = true, noContato = false;
  function barraVisivel() { barra.classList.toggle('visivel', !noHero && !noContato); }
  new IntersectionObserver(function (e) { noHero = e[0].isIntersecting; barraVisivel(); }).observe(hero);
  new IntersectionObserver(function (e) { noContato = e[0].isIntersecting || e[0].boundingClientRect.top < 0; barraVisivel(); }).observe(contato);
})();
