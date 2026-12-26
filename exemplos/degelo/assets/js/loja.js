/* "Aberto agora", sempre no horário de Brasília, lido da própria tabela */
(function () {
  var aviso = document.querySelector('[data-agora]');
  var linhas = Array.prototype.slice.call(document.querySelectorAll('.horarios [data-dia]'));
  var DIAS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function linha(dia) { return linhas.filter(function (l) { return Number(l.dataset.dia) === dia % 7; })[0]; }

  function atualiza() {
    var partes = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { partes[p.type] = p.value; });
    var dia = DIAS.indexOf(partes.weekday);
    var hora = Number(partes.hour);
    var hoje = linha(dia);

    linhas.forEach(function (l) { l.removeAttribute('aria-current'); });
    hoje.setAttribute('aria-current', 'date');

    var texto;
    if (hoje.dataset.abre && hora >= hoje.dataset.abre && hora < hoje.dataset.fecha) {
      texto = 'Aberto agora, até as ' + hoje.dataset.fecha + 'h.';
    } else if (hoje.dataset.abre && hora < hoje.dataset.abre) {
      texto = 'Fechado agora. Abre hoje às ' + hoje.dataset.abre + 'h.';
    } else {
      var n = 1;
      while (!linha(dia + n).dataset.abre) n++;
      var quando = n === 1 ? 'amanhã' : linha(dia + n).querySelector('th').textContent.toLowerCase();
      texto = 'Fechado agora. Abre ' + quando + ' às ' + linha(dia + n).dataset.abre + 'h.';
    }
    aviso.textContent = texto;
    aviso.hidden = false;
  }

  atualiza();
  setInterval(atualiza, 60000);
})();
