/* Roda antes da primeira pintura: decide se a abertura aparece. */
(function () {
  var raiz = document.documentElement;
  raiz.classList.add('js');
  try {
    var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calmo && !location.hash && !sessionStorage.getItem('abertura-vista')) raiz.classList.add('com-abertura');
  } catch (e) { /* sem sessionStorage, o site abre direto */ }
})();
