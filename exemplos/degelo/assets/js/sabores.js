/* Um sabor por vez: a lista escolhe, a calda desce e troca a cor da seção */
(function () {
  var secao = document.querySelector('.sabores');
  var calda = secao.querySelector('.sabores__calda');
  var itens = Array.prototype.slice.call(secao.querySelectorAll('.sabor'));
  var filtros = Array.prototype.slice.call(secao.querySelectorAll('[data-filtro]'));
  var calmo = matchMedia('(prefers-reduced-motion: reduce)');
  var lista = secao.querySelector('.sabores__lista');
  var estreita = matchMedia('(max-width: 899px)');
  var emCurso = null;

  function marca(item) {
    itens.forEach(function (i) {
      var ativo = i === item;
      i.classList.toggle('sabor--ativo', ativo);
      i.querySelector('button').setAttribute('aria-expanded', String(ativo));
    });
  }

  function serve(item, imediato) {
    if (item.classList.contains('sabor--ativo')) return;
    var anterior = secao.dataset.sabor;
    marca(item);
    secao.dataset.sabor = item.dataset.sabor;
    if (imediato || calmo.matches) return;

    if (emCurso) emCurso.forEach(function (a) { a.cancel(); });

    // O fundo antigo segura a seção enquanto a calda nova desce sobre ele
    var estilo = getComputedStyle(item);
    var velho = getComputedStyle(itens.filter(function (i) { return i.dataset.sabor === anterior; })[0]);
    calda.style.setProperty('--calda', estilo.getPropertyValue('--fundo'));
    calda.classList.add('sabores__calda--caindo');
    var corVelha = velho.getPropertyValue('--fundo').trim();
    var fundo = secao.animate({ backgroundColor: [corVelha, corVelha] }, 640);
    var desce = calda.animate(
      { transform: ['translateY(-100%)', 'translateY(0)'] },
      { duration: 640, easing: 'cubic-bezier(0.55, 0.05, 0.3, 1)' }
    );
    var bola = item.querySelector('.sabor__bola').animate([
      { transform: 'translateY(-14%) scale(0.86)', opacity: 0 },
      { transform: 'none', opacity: 1 }
    ], { duration: 460, delay: 200, easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)', fill: 'backwards' });
    var texto = item.querySelector('.sabor__texto').animate(
      { opacity: [0, 1] }, { duration: 260, delay: 420, fill: 'backwards' }
    );
    var rodada = emCurso = [fundo, desce, bola, texto];
    desce.finished.then(function () {
      if (emCurso === rodada) calda.classList.remove('sabores__calda--caindo');
    }, function () {});
  }

  itens.forEach(function (item) {
    item.querySelector('button').addEventListener('click', function () {
      serve(item);
      // No celular a bola fica acima da lista: se ela saiu da tela, traz de volta
      if (estreita.matches && lista.getBoundingClientRect().top < 40) lista.scrollIntoView();
    });
  });

  filtros.forEach(function (botao) {
    botao.addEventListener('click', function () {
      filtros.forEach(function (f) { f.setAttribute('aria-pressed', String(f === botao)); });
      itens.forEach(function (i) {
        i.hidden = botao.dataset.filtro !== 'todos' && i.dataset.categoria !== botao.dataset.filtro;
      });
      if (itens.some(function (i) { return !i.hidden && i.classList.contains('sabor--ativo'); })) return;
      serve(itens.filter(function (i) { return !i.hidden; })[0]);
    });
  });

  marca(itens[0]);

  // Busca as outras imagens só quando a seção se aproxima, para a troca ser imediata
  new IntersectionObserver(function (entradas, obs) {
    if (!entradas[0].isIntersecting) return;
    obs.disconnect();
    itens.forEach(function (i) { i.querySelector('img').loading = 'eager'; });
  }, { rootMargin: '300px' }).observe(secao);
})();
