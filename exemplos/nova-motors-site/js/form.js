/* NOVA Motors: formulário de interesse.
   Sem endereço de envio em js/config.js, nada é enviado e a página diz isso.
   Com endereço, a resposta mostrada é a resposta real do serviço. */
(() => {
'use strict';
const { $, $$, MOVE, SAI, CONFIG } = NOVA, form = $('[data-formulario]');
if (!form) return;
const envio = String(CONFIG.envioFormulario || '').trim(), LIMITE = 1000, resposta = $('[data-resposta]', form), botao = $('button[type=submit]', form), rotulo = $('[data-rotulo]', form), nota = $('[data-nota-envio]', form);
const valor = n => String(new FormData(form).get(n) || '').trim(), numeros = s => s.replace(/\D/g, '');
let ocupado = false;

/* ---------- Regras ---------- */
const precisa = { telefone: () => valor('contato') !== 'email', email: () => valor('contato') === 'email' };
const ERROS = {
  nome: () => (valor('nome').length < 2 ? 'Informe seu nome.' : ''),
  telefone: () => { const t = numeros(valor('telefone')).replace(/^55(?=\d{10,11}$)/, ''); return (precisa.telefone() || t) && !/^[1-9]\d{9,10}$/.test(t) ? 'Informe o telefone com DDD, com 10 ou 11 números.' : ''; },
  email: () => { const e = valor('email'); return (precisa.email() || e) && !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(e) ? 'Confira o e-mail. Exemplo: nome@dominio.com' : ''; },
  mensagem: () => (valor('mensagem').length > LIMITE ? 'A mensagem passou de 1.000 caracteres.' : ''),
  autorizo: () => (form.autorizo.checked ? '' : 'Marque a autorização para continuar.')
};
function conferir(nome) {
  const campo = form[nome], texto = ERROS[nome](), caixa = campo.closest('.campo'), aviso = $('#e-' + nome), novo = texto && !caixa.classList.contains('com-erro');
  caixa.classList.toggle('com-erro', !!texto); if (aviso.textContent !== texto) aviso.textContent = texto;
  texto ? campo.setAttribute('aria-invalid', 'true') : campo.removeAttribute('aria-invalid');
  if (novo && MOVE) aviso.animate([{ opacity: 0, transform: 'translateX(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: SAI });
  return !texto;
}
const comErro = nome => form[nome].closest('.campo').classList.contains('com-erro');

/* ---------- Enquanto a pessoa preenche ---------- */
const conta = $('[data-conta]', form), contar = () => { conta.textContent = form.mensagem.value.length.toLocaleString('pt-BR'); };
const opcionais = () => { $$('[data-opcional]', form).forEach(e => { e.hidden = precisa[e.dataset.opcional](); }); ['telefone', 'email'].forEach(n => { form[n].setAttribute('aria-required', String(precisa[n]())); if (comErro(n)) conferir(n); }); };
Object.keys(ERROS).forEach(n => {
  const c = form[n];
  if (n !== 'autorizo') c.addEventListener('blur', () => { if (c.value.trim()) conferir(n); }); // erro ao sair do campo, sem cobrar campo que ainda está vazio
  c.addEventListener(n === 'autorizo' ? 'change' : 'input', () => { if (comErro(n)) conferir(n); });
});
form.telefone.addEventListener('input', () => { // (43) 99999-9999, sem atrapalhar quem corrige no meio
  const c = form.telefone; if (c.selectionStart !== c.value.length) return;
  const n = numeros(c.value).replace(/^55(?=\d{10,11}$)/, '').slice(0, 11), m = n.length > 10 ? 7 : 6;
  c.value = n.length < 3 ? (n && c.value.startsWith('(') ? '(' + n : n) : `(${n.slice(0, 2)}) ${n.slice(2, m)}${n.length > m ? '-' + n.slice(m) : ''}`;
});
form.mensagem.addEventListener('input', contar);
form.addEventListener('change', e => { if (e.target.name === 'contato') opcionais(); });
{ const q = new URLSearchParams(location.search).get('veiculo'); if (q && [...form.veiculo.options].some(o => o.value === q)) form.veiculo.value = q; }
contar(); opcionais();
if (envio) nota.textContent = 'Seus dados vão só para o serviço de envio configurado neste site.';

/* ---------- Envio ---------- */
const resumo = () => [`Nome: ${valor('nome')}`, `Contato preferido: ${{ telefone: 'telefone', whatsapp: 'WhatsApp', email: 'e-mail' }[valor('contato')]}`, valor('telefone') && `Telefone: ${valor('telefone')}`, valor('email') && `E-mail: ${valor('email')}`, `Veículo: ${form.veiculo.selectedOptions[0].text}`, valor('mensagem') && `Mensagem: ${valor('mensagem')}`].filter(Boolean).join('\n');
function responder(tipo, titulo, texto, extras = []) {
  const h = document.createElement('h3'), p = document.createElement('p'); h.textContent = titulo; p.textContent = texto;
  resposta.className = 'resposta campo--largo' + (tipo === 'certo' ? ' resposta--certo' : ''); resposta.replaceChildren(h, p, ...extras); resposta.hidden = false;
  if (MOVE) resposta.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: SAI });
  resposta.focus({ preventScroll: true }); resposta.scrollIntoView({ block: 'nearest' });
}
function copiavel() {
  const pre = document.createElement('pre'), b = document.createElement('button'), estado = document.createElement('span'); pre.textContent = resumo(); b.type = 'button'; b.className = 'elo'; b.textContent = 'Copiar mensagem'; estado.className = 'so-leitor'; estado.setAttribute('role', 'status');
  b.addEventListener('click', async () => {
    let foi = false; try { await navigator.clipboard.writeText(pre.textContent); foi = true; } catch { /* sem permissão: seleciona o texto para a pessoa copiar */ const s = getSelection(), r = document.createRange(); r.selectNodeContents(pre); s.removeAllRanges(); s.addRange(r); try { foi = document.execCommand('copy'); } catch { /* fica selecionado */ } }
    estado.textContent = b.textContent = foi ? 'Mensagem copiada' : 'Texto selecionado, use Ctrl+C'; setTimeout(() => { b.textContent = 'Copiar mensagem'; }, 2600);
  });
  return [pre, b, estado];
}
const esperar = sim => { ocupado = sim; botao.setAttribute('aria-disabled', String(sim)); botao.classList.toggle('enviando', sim); rotulo.textContent = sim ? 'Enviando' : 'Enviar interesse'; };
form.addEventListener('submit', async e => {
  e.preventDefault(); if (ocupado) return;
  const ruins = Object.keys(ERROS).filter(n => !conferir(n));
  if (ruins.length) { resposta.hidden = true; const c = form[ruins[0]]; c.focus({ preventScroll: true }); c.closest('.campo').scrollIntoView({ block: 'center' }); return; }
  // Tudo certo com os campos: o carro ao lado pisca as lanternas, como um alarme que destrava
  const o = NOVA.palco?.palcos.get($('.interesse__carro .palco')); if (o && !o.emCena) { o.p.classList.remove('acordado'); NOVA.palco.acordar(o); setTimeout(() => o.p.classList.remove('acordado'), 1300); }
  if (!envio) return responder('aviso', 'Nada foi enviado.', 'Este site é uma demonstração e ainda não tem um serviço de envio ligado. Seus dados não saíram deste navegador. Se quiser guardar o texto, copie abaixo.', copiavel());
  esperar(true); const corte = new AbortController(), relogio = setTimeout(() => corte.abort(), 15000);
  try {
    const dados = Object.fromEntries(['nome', 'contato', 'telefone', 'email', 'mensagem'].map(n => [n, valor(n)])); dados.veiculo = form.veiculo.selectedOptions[0].text; dados.pagina = location.pathname;
    const r = await fetch(envio, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(dados), signal: corte.signal });
    if (!r.ok) throw new Error('resposta ' + r.status);
    responder('certo', 'Mensagem enviada.', `O serviço confirmou o recebimento. O retorno será por ${{ telefone: 'telefone', whatsapp: 'WhatsApp', email: 'e-mail' }[dados.contato]}.`);
    const v = form.veiculo.value; form.reset(); form.veiculo.value = v; contar(); opcionais();
  } catch (erro) {
    responder('aviso', 'A mensagem não foi enviada.', erro.name === 'AbortError' ? 'O serviço demorou demais para responder. O que você escreveu continua no formulário. Tente de novo em instantes.' : 'O serviço de envio não aceitou o pedido ou está fora do ar. O que você escreveu continua no formulário. Tente de novo ou copie a mensagem.', copiavel());
  } finally { clearTimeout(relogio); esperar(false); }
});
})();
