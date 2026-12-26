// Interações locais do template demonstrativo do hotel.
(() => {
  'use strict';
  const form = document.getElementById('reserva');
  const entrada = document.getElementById('entrada');
  const saida = document.getElementById('saida');
  const hospedes = document.getElementById('hospedes');
  const quarto = document.getElementById('quarto');
  const resumo = document.getElementById('resumo');
  const aviso = document.getElementById('aviso');
  if (!form || !entrada || !saida || !hospedes || !quarto || !resumo || !aviso) return;
  /* diárias e lotação ilustrativas */
  const QUARTOS = {
    standard: { nome: 'Standard', diaria: 320, max: 2 },
    superior: { nome: 'Superior vista mar', diaria: 460, max: 3 },
    familia: { nome: 'Suíte família', diaria: 690, max: 5 }
  };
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
    const escolha = QUARTOS[quarto.value];
    const pessoas = Number(hospedes.value);
    if (pessoas > escolha.max) {
      resumo.textContent = 'O quarto ' + escolha.nome + ' recebe até ' + escolha.max + ' hóspedes. Escolha um quarto maior para ' + pessoas + ' pessoas.';
      return;
    }
    const noites = Math.round((new Date(saida.value) - new Date(entrada.value)) / 864e5);
    const total = (noites * escolha.diaria).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
    resumo.textContent = escolha.nome + ', de ' + formatDate(entrada.value) + ' a ' + formatDate(saida.value) + ': ' + noites + (noites === 1 ? ' noite' : ' noites') + ' por ' + total + '. Simulação: nenhum dado foi enviado.';
  });
  document.querySelectorAll('[data-quarto]').forEach((link) => {
    link.addEventListener('click', () => { quarto.value = link.dataset.quarto; });
  });
  saida.addEventListener('input', () => saida.setCustomValidity(''));
  let timer = 0;
  document.querySelectorAll('[data-demo-contact]').forEach((button) => {
    button.addEventListener('click', () => {
      aviso.textContent = 'Aqui o WhatsApp da recepção abriria. É uma demonstração: nenhuma conversa foi iniciada.';
      aviso.classList.add('visivel');
      clearTimeout(timer);
      timer = setTimeout(() => aviso.classList.remove('visivel'), 5000);
    });
  });
})();