/* WhatsApp, formulário e avisos da demonstração. Nada é gravado nem enviado pelo site. */
(function () {
  var cfg = window.SITE || {};
  var dialogo = document.getElementById('dialogo');
  var form = document.getElementById('formulario');
  var nome = document.getElementById('nome');
  var previa = document.getElementById('previa');
  var numero = String(cfg.whatsapp || '').replace(/\D/g, '');

  function link(msg) { return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(msg); }
  function avisar(titulo, texto, msg) {
    document.getElementById('dialogo-titulo').textContent = titulo;
    document.getElementById('dialogo-texto').textContent = texto;
    document.getElementById('dialogo-mensagem').textContent = msg || '';
    document.getElementById('dialogo-balao').hidden = !msg;
    dialogo.showModal();
  }
  function demoWhatsapp(msg) {
    avisar('Aqui o WhatsApp abriria', 'Esta é uma demonstração, sem número real. No site do cliente, a conversa abre com esta mensagem pronta:', msg);
  }

  document.querySelectorAll('[data-whatsapp]').forEach(function (a) {
    var msg = a.dataset.whatsapp;
    if (numero) { a.href = link(msg); a.target = '_blank'; a.rel = 'noopener'; return; }
    a.addEventListener('click', function (e) { e.preventDefault(); demoWhatsapp(msg); });
  });
  document.querySelectorAll('[data-rota]').forEach(function (a) {
    if (cfg.rota) { a.href = cfg.rota; a.target = '_blank'; a.rel = 'noopener'; return; }
    a.addEventListener('click', function (e) {
      e.preventDefault();
      avisar('Aqui o mapa abriria', 'O endereço desta demonstração é fictício. No site do cliente, este botão abre a rota no Google Maps.');
    });
  });

  // Cada linha da placa já escolhe a opção no formulário
  document.querySelectorAll('[data-categoria]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = form.querySelector('input[value="' + a.dataset.categoria + '"]');
      if (r) { r.checked = true; escrever(); erro('categoria', false); }
    });
  });

  function escolhida() { return form.querySelector('input[name="categoria"]:checked'); }
  function mensagem() {
    var n = nome.value.trim().replace(/\s+/g, ' ');
    var c = escolhida();
    return 'Olá! ' + (n ? 'Meu nome é ' + n + ' e quero ' : 'Quero ') + 'informações sobre ' + (c ? c.dataset.frase : 'a autoescola') + '.';
  }
  function escrever() { previa.textContent = mensagem(); }
  function erro(campo, mostrar) {
    document.getElementById('erro-' + campo).hidden = !mostrar;
    if (campo === 'nome') nome.setAttribute('aria-invalid', String(mostrar));
  }

  nome.addEventListener('input', function () { escrever(); if (nome.value.trim()) erro('nome', false); });
  form.addEventListener('change', function () { escrever(); if (escolhida()) erro('categoria', false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var semNome = !nome.value.trim(), semCat = !escolhida();
    erro('nome', semNome); erro('categoria', semCat);
    if (semNome) { nome.focus(); return; }
    if (semCat) { form.querySelector('input[name="categoria"]').focus(); return; }
    if (numero) window.open(link(mensagem()), '_blank', 'noopener'); else demoWhatsapp(mensagem());
  });
  escrever();
})();
