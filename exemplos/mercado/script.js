// Interações locais do template demonstrativo do mercado.
(() => {
  'use strict';
  const menuButton = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  const status = document.getElementById('demo-status');
  const setMenu = (open) => {
    if (!menuButton || !nav) return;
    nav.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });
  }
  let timer = 0;
  document.querySelectorAll('[data-demo-action]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!status) return;
      status.textContent = '“' + button.textContent.trim() + '” é um botão de demonstração. No site real, ele abre o canal do mercado.';
      status.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(() => status.classList.remove('on'), 5000);
    });
  });
})();