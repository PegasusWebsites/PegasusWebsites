/* NOVA Motors: página do veículo. Galeria, luzes do carro e barra fixa do celular. */
(() => {
'use strict';
const { $, $$, MOVE, ABRE, SAI, lembrar, guardar, palco, aoVer } = NOVA;
const galeria = $('#galeria'), quadro = $('#galeria-palco'), slides = $$('.slide'), fio = $('.galeria__fio'), indice = $$('.galeria__indice button'), legenda = $('#legenda'), luz = $('#farois');
const carros = slides.map(s => palco.montar($('.palco', s)));
carros.forEach(o => { if (o) o.fica = true; });
let atual = 0, trocando = null;

/* ---------- Acender e apagar ---------- */
const mostrarLuz = () => { const o = carros[atual], tem = !!o?.luzes.length; luz.hidden = !tem; if (!tem) return; const acesa = o.p.classList.contains('aceso'); luz.setAttribute('aria-pressed', String(acesa)); luz.textContent = acesa ? 'Apagar luzes' : 'Acender luzes'; };
luz.addEventListener('click', () => {
  const o = carros[atual], acender = !o.p.classList.contains('aceso');
  if (!acender) o.p.classList.remove('aceso', 'acordado'); else { o.p.classList.remove('acordado'); palco.acordar(o); setTimeout(() => o.p.classList.remove('acordado'), 1300); }
  mostrarLuz();
});

/* ---------- Troca de foto: uma linha de luz vertical conduz a passagem ---------- */
const fotoDe = s => $('.palco__foto', s) || $('img', s);
function ir(n, sentido = Math.sign(n - atual) || 1) {
  n = (n + slides.length) % slides.length; if (n === atual) return;
  if (trocando) trocando(); // clique rápido: termina a troca anterior na hora
  const sai = slides[atual], entra = slides[n], o = carros[n]; atual = n;
  legenda.textContent = `${n + 1} de ${slides.length}, ${entra.dataset.legenda.toLowerCase()}`;
  indice.forEach((b, i) => (i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  const foto = fotoDe(entra); if (foto) foto.loading = 'eager';
  entra.classList.add('ativo'); entra.classList.toggle('carregando', !!foto && !foto.complete);
  if (foto && !foto.complete) ['load', 'error'].forEach(e => foto.addEventListener(e, () => entra.classList.remove('carregando'), { once: true }));
  if (o) o.p.classList.add('aceso');
  if (!MOVE) { sai.classList.remove('ativo'); mostrarLuz(); return; }
  entra.style.zIndex = 2; sai.style.zIndex = 1;
  const w = quadro.clientWidth, d = sentido > 0, op = { duration: 900, easing: ABRE }, dentro = entra.firstElementChild;
  const anim = [
    fio.animate([{ transform: `translateX(${d ? w : 0}px)`, opacity: 1 }, { transform: `translateX(${d ? 0 : w}px)`, opacity: 1 }], op),
    entra.animate([{ clipPath: d ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], op),
    sai.animate([{ transform: 'none' }, { transform: `translateX(${d ? -7 : 7}%)` }], op),
    dentro.animate([{ translate: `${d ? 9 : -9}% 0` }, { translate: '0 0' }], { duration: 1200, easing: SAI })
  ];
  if (o) { const c = palco.cena(); if (o.luzes.length) c.anima(o.luzes, [{ opacity: 0 }, { opacity: 0, offset: .45 }, { opacity: 1, offset: .5 }, { opacity: .15, offset: .58 }, { opacity: 1, offset: .7 }, { opacity: 1 }], { dur: 1500 }); palco.correr(o, c, 520, 1250, o.lado < 0 && n === 0); c.tocar(); }
  const fim = () => { if (trocando !== fim) return; trocando = null; anim.forEach(a => a.cancel()); sai.classList.remove('ativo'); entra.style.zIndex = sai.style.zIndex = ''; };
  trocando = fim; anim[1].finished.then(fim, () => {}); mostrarLuz();
}
$('#proxima').addEventListener('click', () => ir(atual + 1, 1)); $('#anterior').addEventListener('click', () => ir(atual - 1, -1));
indice.forEach((b, i) => b.addEventListener('click', () => ir(i)));
galeria.addEventListener('keydown', e => { const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (p) { e.preventDefault(); ir(atual + p, p); } });
{ // Arraste com dedo ou mouse: a foto acompanha um pouco e troca a partir de 45 px
  let x0 = null, dx = 0;
  const soltar = trocar => { if (x0 === null) return; x0 = null; slides[atual].style.translate = ''; if (trocar && Math.abs(dx) > 45) ir(atual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); };
  quadro.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; dx = 0; });
  addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; if (MOVE && !trocando) slides[atual].style.translate = `${dx * .22}px 0`; }, { passive: true });
  addEventListener('pointerup', () => soltar(true)); addEventListener('pointercancel', () => soltar(false));
  quadro.addEventListener('dragstart', e => e.preventDefault());
}

/* ---------- Entrada ---------- */
{
  const o = carros[0], preco = $('[data-digitos]'), veio = lembrar('nova-carro') === location.pathname.split('/').filter(p => p && p !== 'index.html').pop(); guardar('nova-carro', null);
  if (o && !MOVE) o.p.classList.add('aceso');
  else if (o && veio) { // a foto veio deslizando do catálogo: só acende
    o.p.classList.add('aceso'); setTimeout(() => { palco.acordar(o); setTimeout(() => o.p.classList.remove('acordado'), 1300); }, 700);
  } else if (o) {
    const c = palco.cena(); o.emCena = true; c.anima(o.linha, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { dur: 900, curva: ABRE });
    palco.encenar(o, c, { em: 100 }); o.pronto().then(() => c.tocar()).then(() => { o.emCena = false; mostrarLuz(); });
  }
  if (MOVE && preco) { const c = palco.cena(); palco.digitos(preco, c, 480); c.tocar(); }
  mostrarLuz();
  // Com a primeira foto pronta, as outras chegam em segundo plano
  const adiantar = () => slides.slice(1).forEach(s => { const f = fotoDe(s); if (f) f.loading = 'eager'; });
  (o ? o.pronto() : Promise.resolve()).then(() => (globalThis.requestIdleCallback ? requestIdleCallback(adiantar, { timeout: 2500 }) : setTimeout(adiantar, 800)));
}

/* ---------- Barra fixa do celular: sai quando o formulário está na tela ---------- */
{
  const barra = $('#barra-fixa'), alvos = [$('#interesse'), $('#rodape')], vendo = new Set();
  const o = new IntersectionObserver(es => { es.forEach(e => (e.isIntersecting ? vendo.add(e.target) : vendo.delete(e.target))); barra.classList.toggle('some', vendo.size > 0); }, { rootMargin: '0px 0px -12% 0px' });
  alvos.forEach(a => a && o.observe(a));
}
})();
