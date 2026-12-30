/* NOVA Motors: o que todas as páginas usam.
   Links sem servidor, cabeçalho, menu, WhatsApp, foto que falha e passagem de uma página para outra. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement, CONFIG = globalThis.NOVA_CONFIG || {};
const MOVE = html.classList.contains('move');
const SAI = 'cubic-bezier(.16,1,.3,1)', ABRE = 'cubic-bezier(.76,0,.18,1)';
// O navegador pode negar o armazenamento, por exemplo em um arquivo aberto do disco.
const lembrar = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { /* segue sem guardar */ } };
// Sem servidor, "veiculos/" abriria a lista de arquivos da pasta. Aqui vira "veiculos/index.html".
const NO_DISCO = !/^https?:$/.test(location.protocol);
const endereco = h => (NO_DISCO ? h.replace(/^(?![a-z]+:|#)([^?#]*\/)(?=[?#]|$)/i, '$1index.html') : h);
globalThis.NOVA = { $, $$, MOVE, SAI, ABRE, CONFIG, lembrar, guardar, endereco, reais: n => 'R$\u00a0' + n.toLocaleString('pt-BR') };

if (NO_DISCO) $$('a[href]').forEach(a => a.setAttribute('href', endereco(a.getAttribute('href'))));

// Na página 404 a base é a raiz do site, então os links para a própria página precisam do endereço inteiro.
if ($('base')) $$('a[href^="#"]').forEach(a => a.setAttribute('href', location.href.split('#')[0] + a.getAttribute('href')));

/* ---------- Cabeçalho: some ao descer e volta ao subir ---------- */
const topo = $('#topo'), nav = $('#nav'), botao = $('#menu');
let antes = 0, marcado = true;
const medirTopo = () => {
  marcado = false;
  const y = Math.max(0, scrollY), d = y - antes;
  topo.classList.toggle('solto', y > 70);
  if (Math.abs(d) < 6) return;
  topo.classList.toggle('some', d > 0 && y > innerHeight * .45 && !nav.classList.contains('aberto') && !$(':focus-visible', topo));
  antes = y;
};
addEventListener('scroll', () => { if (!marcado) { marcado = true; requestAnimationFrame(medirTopo); } }, { passive: true });
topo.addEventListener('focusin', () => topo.classList.remove('some'));
requestAnimationFrame(() => { antes = scrollY; medirTopo(); }); // ler a rolagem antes do primeiro quadro obrigaria a medir a página duas vezes

/* ---------- Menu no celular ---------- */
{
  const rotulo = $('#menu-rotulo'), estreito = matchMedia('(max-width:760px)');
  const alternar = abrir => {
    if (abrir === nav.classList.contains('aberto')) return;
    // Um cabeçalho em movimento prenderia o menu dentro dele
    topo.style.transition = abrir ? 'none' : ''; topo.classList.remove('some');
    nav.classList.toggle('aberto', abrir); html.classList.toggle('travado', abrir);
    botao.setAttribute('aria-expanded', String(abrir)); rotulo.textContent = abrir ? 'Fechar' : 'Menu';
    [...document.body.children].forEach(e => { if (e !== topo) e.inert = abrir; });
    if (!MOVE) return;
    rotulo.animate([{ opacity: 0, transform: `translateY(${abrir ? 60 : -60}%)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: SAI });
    if (abrir) $$('a', nav).forEach((a, i) => a.animate([{ opacity: 0, transform: 'translateY(34px)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: 180 + i * 70, easing: SAI, fill: 'backwards' }));
  };
  botao.addEventListener('click', () => alternar(!nav.classList.contains('aberto')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) alternar(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('aberto')) { alternar(false); botao.focus(); } });
  estreito.addEventListener('change', () => alternar(false));
  addEventListener('pageshow', e => { if (e.persisted) alternar(false); });
}

/* ---------- WhatsApp ---------- */
// Sem número em js/config.js, fica o texto "configuração pendente" que já está na página.
{
  const numero = String(CONFIG.whatsapp || '').replace(/\D/g, '');
  if (numero.length >= 10) $$('[data-whatsapp]').forEach(e => {
    const a = document.createElement('a'), carro = e.dataset.carro;
    const texto = carro ? `Olá! Quero saber mais sobre o ${carro}.` : CONFIG.whatsappMensagem || '';
    a.href = `https://wa.me/${numero}${texto ? '?text=' + encodeURIComponent(texto) : ''}`;
    a.target = '_blank'; a.rel = 'noopener'; a.className = e.dataset.classe || 'elo'; a.textContent = 'Conversar pelo WhatsApp';
    e.replaceChildren(a);
  });
}

/* ---------- Foto que falha: entra o nome do carro ---------- */
const semFoto = img => {
  const quadro = img.closest('picture');
  if (!quadro) return img.remove(); // rodas e luzes são camadas: a foto continua inteira sem elas
  const e = document.createElement('div');
  e.className = 'sem-foto'; e.textContent = img.dataset.nome || img.alt; quadro.closest('.palco')?.classList.add('falhou'); quadro.replaceWith(e);
};
addEventListener('error', e => { if (e.target instanceof HTMLImageElement) semFoto(e.target); }, true);
$$('img').forEach(i => { if (i.complete && !i.naturalWidth && i.currentSrc) semFoto(i); });

/* ---------- A foto do carro também leva à página dele ---------- */
document.addEventListener('click', e => {
  const cena = e.target.closest?.('.cartao__cena,.mini__cena,.destaque__carro'), a = cena && $('a.elo[href]', cena.closest('article,li'));
  if (a) e.ctrlKey || e.metaKey ? open(a.href) : a.click();
});

/* ---------- Aviso demonstrativo: quem chega por link vê onde está ---------- */
$$('a[href$="#demonstracao"]').forEach(a => a.addEventListener('click', () => setTimeout(() => $('#demonstracao').focus({ preventScroll: true }), MOVE ? 420 : 0)));

/* ---------- Passagem entre páginas ---------- */
// O carro clicado e a foto da página do veículo recebem o mesmo nome, e o navegador liga um ao outro.
const slugDe = url => (url && new URL(url).pathname.match(/\/veiculos\/([^/]+)\//)?.[1]) || null;
const palcoDe = slug => $$(`a.elo[href*="${slug}/"]`).map(a => $('.palco', a.closest('article,li') || a)).find(p => { const r = p?.getBoundingClientRect(); return r && r.bottom > 0 && r.top < innerHeight; });
const batizar = p => { $$('.palco').forEach(e => { e.style.viewTransitionName = e === p ? 'carro' : 'none'; }); };
addEventListener('pageswap', e => {
  if (!e.viewTransition) return;
  e.viewTransition.ready.catch(() => {}); // o navegador pode dispensar a transição: a página troca do mesmo jeito
  const slug = slugDe(e.activation?.entry?.url), p = slug && palcoDe(slug);
  if (p) { batizar(p); guardar('nova-carro', slug); }
  e.viewTransition.finished.catch(() => {}).then(() => $$('.palco').forEach(x => { x.style.viewTransitionName = ''; }));
});
addEventListener('pagereveal', e => {
  e.viewTransition?.ready.catch(() => {});
  const slug = e.viewTransition && !$('#galeria') && slugDe(globalThis.navigation?.activation?.from?.url), p = slug && palcoDe(slug);
  if (p) { batizar(p); e.viewTransition.finished.catch(() => {}).then(() => { p.style.viewTransitionName = ''; }); }
});
})();
