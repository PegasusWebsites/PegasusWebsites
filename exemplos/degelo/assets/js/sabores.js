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
  var quadro = secao.querySelector('.sabores__quadro');
  var D = window.DEGELO;

  function corDaBola(item) { return getComputedStyle(item).getPropertyValue('--bola').trim(); }

  function marca(item) {
    itens.forEach(function (i) {
      var ativo = i === item;
      i.classList.toggle('sabor--ativo', ativo);
      i.querySelector('button').setAttribute('aria-expanded', String(ativo));
    });
  }

  // A bola se refaz a partir da própria poça e respinga
  function refaz(item, atraso) {
    var bola = item.querySelector('.sabor__bola');
    bola.classList.remove('espera');
    var sobe = bola.animate(D.refaz, { duration: 780, delay: atraso, fill: 'backwards' });
    D.noInstante(sobe, atraso + 60, function () {
      // Medidas de layout: a bola está no meio de uma animação
      var r = item.querySelector('.sabor__palco').getBoundingClientRect();
      var q = quadro.getBoundingClientRect();
      var w = bola.offsetWidth;
      D.respingo({ em: quadro, x: r.left - q.left + bola.offsetLeft + w * 0.44, y: r.top - q.top + bola.offsetTop + bola.offsetHeight * 0.74, cor: corDaBola(item), pingos: 14, alcance: w * 0.5, bola: true });
    });
    return sobe;
  }

  function serve(item, imediato) {
    if (item.classList.contains('sabor--ativo')) return;
    var anterior = secao.dataset.sabor;
    var sai = secao.querySelector('.sabor--ativo');
    marca(item);
    secao.dataset.sabor = item.dataset.sabor;
    var borda = document.querySelector('.escorre--sabores');
    if (borda) borda.dataset.sabor = item.dataset.sabor;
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
    // A bola antiga derrete até virar poça, e dessa poça se refaz a nova
    var rodada = emCurso = [fundo, desce];
    if (sai) {
      // Se o filtro tirou o sabor da lista, a bola ainda aparece até terminar de derreter
      sai.classList.add('sabor--saindo');
      var solta = function () { sai.classList.remove('sabor--saindo'); };
      var some = sai.querySelector('.sabor__palco').animate({ visibility: ['visible', 'visible'] }, 320);
      some.finished.then(solta, solta);
      rodada.push(some);
      rodada.push(sai.querySelector('.sabor__bola').animate(D.derrete, 320));
      rodada.push(sai.querySelector('.sabor__texto').animate({ opacity: [1, 0, 0] }, 320));
    }
    rodada.push(refaz(item, 270));
    Array.prototype.forEach.call(item.querySelector('.sabor__texto').children, function (e, i) {
      rodada.push(e.animate({ opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { duration: 420, delay: 480 + i * 90, easing: D.ASSENTA, fill: 'backwards' }));
    });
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

  /* Cutucar a bola: ela amassa e respinga. Com o mouse, só passar por cima já balança */
  function naBola(e, bola) {
    var r = bola.getBoundingClientRect();
    return Math.hypot((e.clientX - r.left) / r.width - 0.43, ((e.clientY - r.top) / r.height - 0.46) * 0.8) < 0.31;
  }
  itens.forEach(function (item) {
    var bola = item.querySelector('.sabor__bola');
    var dentro = false;
    bola.addEventListener('pointerdown', function (e) {
      if (calmo.matches || !naBola(e, bola)) return;
      var q = quadro.getBoundingClientRect();
      bola.animate(D.cutucao(1), { duration: 640, easing: 'ease-out' });
      D.respingo({ em: quadro, x: e.clientX - q.left, y: e.clientY - q.top, cor: corDaBola(item), pingos: 11, alcance: bola.offsetWidth * 0.36, bola: true });
    });
    bola.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || calmo.matches) return;
      var agora = naBola(e, bola);
      if (agora && !dentro && !bola.getAnimations().length) bola.animate(D.cutucao(0.4), { duration: 620, easing: 'ease-out' });
      dentro = agora;
    });
    bola.addEventListener('pointerleave', function () { dentro = false; });
  });

  filtros.forEach(function (botao) {
    botao.addEventListener('click', function () {
      var lugar = itens.map(function (i) { return i.hidden ? null : i.querySelector('button').getBoundingClientRect().top; });
      filtros.forEach(function (f) { f.setAttribute('aria-pressed', String(f === botao)); });
      itens.forEach(function (i) {
        i.hidden = botao.dataset.filtro !== 'todos' && i.dataset.categoria !== botao.dataset.filtro;
      });
      // Os nomes deslizam para o lugar novo; os que voltam aparecem
      if (!calmo.matches) itens.forEach(function (i, n) {
        if (i.hidden) return;
        var b = i.querySelector('button');
        var de = lugar[n] === null ? null : lugar[n] - b.getBoundingClientRect().top;
        if (de === 0) return;
        b.animate(de === null ? { opacity: [0, 1] } : { transform: ['translateY(' + de + 'px)', 'none'] }, { duration: 460, easing: D.ASSENTA });
      });
      if (itens.some(function (i) { return !i.hidden && i.classList.contains('sabor--ativo'); })) return;
      serve(itens.filter(function (i) { return !i.hidden; })[0]);
    });
  });

  marca(itens[0]);

  // A primeira bola também se refaz quando a seção chega
  if (!calmo.matches) {
    var primeira = itens[0].querySelector('.sabor__bola');
    primeira.classList.add('espera');
    D.aoVer(primeira, function (_, passou) {
      if (!passou && itens[0].classList.contains('sabor--ativo')) refaz(itens[0], 0);
      else primeira.classList.remove('espera');
    }, 20);
  }

  // Busca as outras imagens só quando a seção se aproxima, para a troca ser imediata
  new IntersectionObserver(function (entradas, obs) {
    if (!entradas[0].isIntersecting) return;
    obs.disconnect();
    itens.forEach(function (i) { i.querySelector('img').loading = 'eager'; });
  }, { rootMargin: '300px' }).observe(secao);
})();
