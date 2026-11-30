// Interações locais do template demonstrativo do hotel.
(() => {
  'use strict';
  const form = document.getElementById('reserva');
  const entrada = document.getElementById('entrada');
  const saida = document.getElementById('saida');
  const hospedes = document.getElementById('hospedes');
  const feedback = document.getElementById('demo-feedback');
  if (!form || !entrada || !saida || !hospedes || !feedback) return;
  const localISODate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  };
  const today = localISODate(new Date());
  entrada.min = today;
  saida.min = today;
  const formatDate = (iso) => {
    const parts = iso.split('-').map(Number);
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(parts[0], parts[1] - 1, parts[2]));
  };
  entrada.addEventListener('change', () => {
    saida.min = entrada.value || today;
    if (saida.value && saida.value < saida.min) saida.value = '';
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (saida.value <= entrada.value) {
      saida.setCustomValidity('Escolha uma saída depois da data de entrada.');
      saida.reportValidity();
      return;
    }
    saida.setCustomValidity('');
    feedback.textContent = 'Simulação: entrada ' + formatDate(entrada.value) + ', saída ' + formatDate(saida.value) + ', para ' + hospedes.value + (hospedes.value === '1' ? ' hóspede.' : ' hóspedes.') + ' Nenhum dado foi enviado.';
  });
  saida.addEventListener('input', () => saida.setCustomValidity(''));
  document.querySelectorAll('[data-demo-contact]').forEach((button) => {
    button.addEventListener('click', () => {
      feedback.textContent = 'Este é um template fictício. Nenhuma conversa foi aberta; os canais reais são definidos para cada cliente.';
      feedback.focus();
    });
  });
})();