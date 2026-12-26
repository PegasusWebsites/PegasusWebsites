/* Roda no <head>, antes da primeira pintura.
   Marca que há JavaScript e decide se a abertura acontece (uma vez por sessão). */
(function () {
  var raiz = document.documentElement;
  raiz.classList.add('js');

  var jaViu = false;
  try {
    jaViu = sessionStorage.getItem('degelo-abertura') === '1';
    sessionStorage.setItem('degelo-abertura', '1');
  } catch (e) { /* armazenamento bloqueado: a abertura roda e pronto */ }

  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (jaViu || calmo || location.hash) return;

  raiz.classList.add('abrindo');
  // Segurança: se algo falhar, o conteúdo aparece de qualquer forma
  setTimeout(function () { raiz.classList.remove('abrindo'); }, 2500);
})();
