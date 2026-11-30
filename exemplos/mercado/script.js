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
  document.querySelectorAll('[data-demo-action]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!status) return;
      status.textContent = 'Este é um template fictício. Nenhum pedido ou contato foi enviado; os canais reais são configurados para cada cliente.';
      status.focus();
    });
  });
})();