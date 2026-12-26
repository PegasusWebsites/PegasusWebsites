/* Montagem do pedido. Sem número em data-whatsapp, funciona como demonstração:
   mostra e copia a mensagem, mas não envia nada. */
(function () {
  var janela = document.getElementById('pedido');
  var numero = janela.dataset.whatsapp.replace(/\D/g, '');
  var formatos = Array.prototype.slice.call(janela.querySelectorAll('[name="formato"]'));
  var sabores = Array.prototype.slice.call(janela.querySelectorAll('[name="sabor"]'));
  var mensagem = janela.querySelector('[data-mensagem]');
  var contagem = janela.querySelector('[data-contagem]');
  var retorno = janela.querySelector('[data-retorno]');
  var copiar = janela.querySelector('[data-copiar]');
  var enviar = janela.querySelector('[data-enviar]');

  if (numero) {
    enviar.hidden = false;
    copiar.classList.add('botao--linha');
    janela.querySelector('[data-nota]').hidden = true;
    janela.querySelector('#rotulo-mensagem').textContent = 'Sua mensagem';
  }

  function lista(nomes) {
    return nomes.length < 2 ? nomes.join('') : nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1];
  }

  function atualiza() {
    var formato = formatos.filter(function (f) { return f.checked; })[0];
    var max = Number(formato.dataset.max);
    var escolhidos = sabores.filter(function (s) { return s.checked; });
    // Ao trocar para um formato menor, ficam os primeiros
    escolhidos.slice(max).forEach(function (s) { s.checked = false; });
    escolhidos = escolhidos.slice(0, max);
    // Com um sabor só, clicar em outro troca; com mais, os demais travam no limite
    sabores.forEach(function (s) { s.disabled = max > 1 && !s.checked && escolhidos.length >= max; });
    contagem.textContent = '(' + escolhidos.length + ' de ' + max + ')';

    var nomes = escolhidos.map(function (s) { return s.value.toLowerCase(); });
    var artigo = formato.value === 'Casquinha' ? 'uma casquinha' : 'um ' + formato.value.toLowerCase();
    mensagem.textContent = nomes.length
      ? 'Oi! Quero ' + artigo + ' de ' + lista(nomes) + ' para retirar na loja.'
      : 'Oi! Quero ' + artigo + ' para retirar na loja. Quais sabores vocês têm hoje?';
    if (numero) enviar.href = 'https://api.whatsapp.com/send?phone=' + numero + '&text=' + encodeURIComponent(mensagem.textContent);
    copiar.textContent = 'Copiar mensagem';
  }

  formatos.forEach(function (f) { f.addEventListener('change', atualiza); });
  sabores.forEach(function (s) {
    s.addEventListener('change', function () {
      var max = Number(formatos.filter(function (f) { return f.checked; })[0].dataset.max);
      if (max === 1 && s.checked) sabores.forEach(function (o) { if (o !== s) o.checked = false; });
      atualiza();
    });
  });

  document.querySelectorAll('[data-pedir]').forEach(function (elo) {
    elo.setAttribute('aria-haspopup', 'dialog');
    elo.addEventListener('click', function (e) {
      e.preventDefault();
      if (elo.dataset.pedirFormato) formatos.forEach(function (f) { f.checked = f.value === elo.dataset.pedirFormato; });
      if (elo.dataset.pedirSabor) sabores.forEach(function (s) { s.checked = s.value === elo.dataset.pedirSabor; });
      atualiza();
      retorno.textContent = '';
      janela.showModal();
      janela.scrollTop = 0;
    });
  });

  // Clique fora fecha
  janela.addEventListener('click', function (e) { if (e.target === janela) janela.close(); });

  copiar.addEventListener('click', function () {
    var certo = function () { copiar.textContent = 'Mensagem copiada'; retorno.textContent = 'Mensagem copiada'; };
    var falha = function () {
      getSelection().selectAllChildren(mensagem);
      copiar.textContent = 'Selecionada: agora copie';
      retorno.textContent = 'Não foi possível copiar. O texto está selecionado.';
    };
    if (navigator.clipboard) navigator.clipboard.writeText(mensagem.textContent).then(certo, falha);
    else falha();
  });

  atualiza();
})();
