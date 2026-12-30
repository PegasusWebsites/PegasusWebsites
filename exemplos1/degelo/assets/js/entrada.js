/* Roda no <head>, antes da primeira pintura.
   Marca que há JavaScript e decide se a abertura acontece: ao abrir e ao recarregar,
   mas não ao voltar pelo histórico nem ao chegar direto numa seção. */
(function () {
  var raiz = document.documentElement;
  raiz.classList.add('js');

  var chegada = performance.getEntriesByType('navigation')[0];
  var voltou = chegada && chegada.type === 'back_forward';
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (voltou || calmo || location.hash) return;

  raiz.classList.add('abrindo');
  // Segurança: se algo falhar, o conteúdo aparece de qualquer forma
  setTimeout(function () { raiz.classList.remove('abrindo'); }, 2500);
})();
