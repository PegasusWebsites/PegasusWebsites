/* NOVA Motors: movimento.
   Regra única: cada animação começa escondida e termina no estado natural da página. Se algo falhar
   ou for interrompido, basta cancelar e tudo aparece pronto. Nada depende de um quadro específico. */
(() => {
'use strict';
const { $, $$, MOVE, SAI, ABRE, lembrar, guardar } = NOVA;
const GEO = globalThis.NOVA_GEOMETRIA || {}, html = document.documentElement;
const MASCARA = CSS.supports('mask-image', 'none') ? 'mask' : 'webkitMask';

/* ---------- Ferramentas ---------- */
const novo = (marca, classe, pai, dentro = '') => { const e = document.createElement(marca); e.className = classe; e.setAttribute('aria-hidden', 'true'); if (dentro) e.innerHTML = dentro; if (pai) pai.append(e); return e; };
const espera = ms => new Promise(r => setTimeout(r, ms));
const quadros = (f, n = 24) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const opac = (...v) => v.map(([offset, opacity]) => ({ offset, opacity }));
const aoVer = (el, fn, limiar = .3) => { const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: limiar }); o.observe(el); };
// Uma cena é um grupo de animações que nasce parado, no primeiro quadro, e toca de uma vez.
function cena() {
  const lista = [], sobras = [];
  const varrer = () => sobras.splice(0).forEach(e => e.remove());
  return {
    lista,
    anima(alvo, q, { dur, em = 0, curva = 'linear', fica = false }) { [alvo].flat().forEach(el => { if (!el) return; const a = el.animate(q, { duration: dur, delay: em, easing: curva, fill: fica ? 'both' : 'backwards' }); a.pause(); lista.push(a); }); },
    emprestar(e) { sobras.push(e); return e; }, // elemento que só existe durante a cena
    tocar() { lista.forEach(a => a.play()); return Promise.allSettled(lista.map(a => a.finished)).then(varrer); },
    cancelar() { lista.forEach(a => a.cancel()); varrer(); }
  };
}

/* ---------- Palco: monta rodas e luzes sobre a foto ---------- */
const palcos = new Map();
const regua = new ResizeObserver(es => es.forEach(e => e.target.style.setProperty('--k', (e.contentRect.width / 1200).toFixed(5))));
const carregada = i => (i.complete ? Promise.resolve() : new Promise(r => ['load', 'error'].forEach(n => i.addEventListener(n, r, { once: true })))).then(() => i.decode?.()).catch(() => {});
function montar(p) {
  if (!p) return null;
  if (palcos.has(p)) return palcos.get(p);
  const g = GEO[p.dataset.palco], materia = $('.palco__materia', p), foto = $('picture', p);
  if (!g || !foto) { p.classList.add('montado'); palcos.set(p, null); return null; }
  const pasta = $('img', foto).getAttribute('src').replace(/[^/]*$/, ''), ponto = ([x, y]) => `${(x / 12).toFixed(2)}% ${(y / g.h * 100).toFixed(2)}%`;
  const o = { p, g, materia, foto, img: $('img', foto), corpo: $('.palco__corpo', p), susp: $('.palco__susp', p), chao: $('.palco__chao', p), linha: $('.palco__linha', p), luzes: [], giros: [], borroes: [], lado: +p.style.getPropertyValue('--sentido') || 0, ponto };
  o.img.loading = 'eager';
  if (MOVE && g.rodas) {
    o.base = novo('div', 'palco__base', materia); o.base.style.height = g.h + 'px';
    g.rodas.forEach((r, i) => {
      const e = novo('div', 'roda', o.base, `<div class="roda__rolagem"><div class="roda__gira"><img src="${pasta}roda-${i + 1}.webp" alt="" width="100" height="100" fetchpriority="low"><img class="roda__borrao" src="${pasta}roda-${i + 1}-giro.webp" alt="" width="100" height="100" fetchpriority="low"></div></div>`);
      e.style.transform = `matrix3d(${r.m})`; o.giros.push($('.roda__gira', e)); o.borroes.push($('.roda__borrao', e));
    });
    o.susp.style.transformOrigin = ponto(o.lado > 0 ? [805, 430] : g.apoio);
  }
  for (const [nome, [x, y, w, h]] of Object.entries(g.luzes)) {
    const i = novo('img', `luz luz--${nome}`, materia); i.alt = ''; i.fetchPriority = 'low'; i.src = `${pasta}${nome}.webp`; // a foto vem primeiro
    i.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; o.luzes.push(i); o[nome] = i;
  }
  regua.observe(p); p.classList.add('montado'); // a régua mede antes do próximo quadro
  o.pronto = () => Promise.race([Promise.all([o.img, ...$$('img', materia)].map(carregada)), espera(2600)]);
  palcos.set(p, o); return o;
}

/* ---------- Gestos que os carros têm em comum ---------- */
const PISCA = opac([0, 0], [.07, .9], [.13, .06], [.3, .06], [.36, 1], [.45, .3], [.56, 1], [1, 1]);
const LAMPEJO = opac([0, 1], [.12, .15], [.3, 1], [.46, .15], [.66, 1], [1, 1]);
const inteiro = o => [o.foto, o.base];
const PENUMBRA = .05; // antes da luz, o carro já se adivinha no escuro
// O contorno leva dois pontos fora do quadro: sem eles, alguns navegadores deixam vazar um fio na borda do recorte.
const recorte = o => `path("${o.g.corpo}M-90 -400h1v1zM1290 ${Math.ceil(o.g.h) + 400}h1v1z")`;
// A luz descobre o carro: um degradê três vezes mais largo que a foto desliza sobre ela.
function descobrir(o, c, em, dur, daEsquerda = o.lado <= 0) {
  const v = `linear-gradient(${daEsquerda ? 90 : 270}deg,#000 33.4%,transparent 66.6%)`, q = x => ({ [MASCARA + 'Image']: v, [MASCARA + 'Size']: '300% 100%', [MASCARA + 'Position']: `${x}% 0` });
  c.anima(inteiro(o), daEsquerda ? [q(100), q(0)] : [q(0), q(100)], { em, dur, curva: 'cubic-bezier(.35,0,.25,1)' });
}
// Uma faixa de luz corre pela lataria, cortada no contorno do carro.
function correr(o, c, em, dur = 1250, daEsquerda = o.lado <= 0) {
  const e = c.emprestar(novo('div', 'corre', null, '<span></span>')); o.luzes[0] ? o.luzes[0].before(e) : o.materia.append(e);
  e.style.height = o.g.h + 'px'; e.style.clipPath = recorte(o);
  const [de, ate] = daEsquerda ? [-560, 1340] : [1340, -560], t = x => `translateX(${x}px) skewX(-14deg)`;
  c.anima(e.firstChild, [{ transform: t(de), opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { transform: t(ate), opacity: 0 }], { em, dur, curva: 'cubic-bezier(.45,.05,.35,1)' });
}
const brilhoNoChao = (o, c, em, dur = 1300) => c.anima(o.chao, [{ opacity: 0, transform: 'scale(.3,.5)' }, { opacity: 1, transform: 'none' }], { em, dur, curva: SAI });
// Roda e distância andam juntas: ângulo = distância / raio.
const rodar = (o, c, em, dur, distancia) => {
  const sinal = o.lado > 0 ? -1 : 1, raio = o.g.rodas[0].raio;
  c.anima(o.giros, quadros(t => ({ transform: `rotate(${(sinal * distancia(t) / raio).toFixed(3)}rad)` }), 36), { em, dur });
  c.anima(o.borroes, quadros(t => ({ opacity: Math.min(1, Math.max(0, (1 - t) * 1.7 - .35)) })), { em, dur });
};
const mergulhar = (o, c, em, graus) => c.anima(o.susp, [{ transform: 'none' }, { transform: `rotate(${graus}deg)`, offset: .34, easing: 'ease-in-out' }, { transform: `rotate(${-graus * .32}deg)`, offset: .66, easing: 'ease-in-out' }, { transform: 'none' }], { em, dur: 820, curva: 'ease-out' });
const curva = p => p.reduce((d, q, i) => { if (!i) return `M${q}`; const a = p[i - 2] || p[i - 1], b = p[i - 1], e = p[i + 1] || q, f = (u, v, s) => `${(u[0] + (v[0]) * s).toFixed(1)} ${(u[1] + (v[1]) * s).toFixed(1)}`; return `${d}C${f(b, [q[0] - a[0], q[1] - a[1]], 1 / 6)} ${f(q, [e[0] - b[0], e[1] - b[1]], -1 / 6)} ${q}`; }, '');
const desenho = (classe, o, dentro) => { const t = document.createElement('div'); t.innerHTML = `<svg class="${classe}" viewBox="0 0 1200 ${o.g.h}" aria-hidden="true" focusable="false">${dentro}</svg>`; return t.firstChild; };

/* ---------- Uma entrada própria para cada carro ---------- */
// "leve" é a versão dos catálogos, com deslocamento menor para não invadir o carro vizinho.
const GESTOS = {
  // Compass: no escuro, os faróis piscam, acendem e a luz descobre o SUV da frente para trás.
  farois(o, c, t) {
    c.anima(o.luzes, PISCA, { em: t, dur: 760 });
    brilhoNoChao(o, c, t + 420); descobrir(o, c, t + 460, 1350); correr(o, c, t + 640, 1350);
    return t + 2000;
  },
  // Civic: vem dirigindo do fundo, cresce, freia, mergulha a frente e pisca duas vezes.
  chegada(o, c, t, leve) {
    const D = leve ? .42 : .6, dur = leve ? 1350 : 1700, r = u => D * (1 - u) ** 2;
    o.corpo.style.transformOrigin = o.ponto(o.g.fuga);
    c.anima(o.corpo, quadros(u => ({ transform: `scale(${(1 / (1 + r(u))).toFixed(5)})` })), { em: t, dur });
    rodar(o, c, t, dur, u => r(u) * 2700);
    c.anima(o.luzes, opac([0, 0], [.1, 1], [1, 1]), { em: t, dur });
    c.anima(inteiro(o), opac([0, PENUMBRA], [leve ? .06 : .14, PENUMBRA], [leve ? .4 : .62, 1], [1, 1]), { em: t, dur });
    brilhoNoChao(o, c, t + dur * .42, 1200); mergulhar(o, c, t + dur * .74, -.55);
    c.anima(o.luzes, LAMPEJO, { em: t + dur + 160, dur: 620 }); correr(o, c, t + dur - 120, 1200);
    return t + dur + 900;
  },
  // Corolla: três luminárias de estúdio acendem em sequência, cada uma revela um terço do sedã.
  estudio(o, c, t) {
    const terco = ['#000 16%,transparent 47%', 'transparent 14%,#000 44%,#000 58%,transparent 88%', 'transparent 56%,#000 86%'], passo = 340, F = [[0, 0], [40, .9], [80, .08], [170, .08], [210, 1], [270, .35], [340, 1]];
    terco.forEach((m, i) => {
      const dur = 2350 - i * passo, em = t + i * passo, luz = c.emprestar(novo('span', 'tubo', o.p)), copia = c.emprestar(novo('img', 'palco__copia'));
      luz.style.left = 12 + i * 26.5 + '%'; copia.alt = ''; copia.src = o.img.currentSrc || o.img.src; copia.style[MASCARA + 'Image'] = `linear-gradient(90deg,${m})`; o.foto.after(copia);
      c.anima(luz, opac(...F.map(([ms, v]) => [ms / dur, v]), [1750 / 2350, 1], [1, 0]), { em, dur });
      c.anima(copia, opac(...F.map(([ms, v]) => [ms / (1900 - i * passo), v]), [1, 1]), { em, dur: 1900 - i * passo });
    });
    c.anima(inteiro(o), opac([0, PENUMBRA], [.62, PENUMBRA], [1, 1]), { em: t, dur: 1850 });
    c.anima(o.chao, opac([0, 0], [.03, .3], [.3, .3], [.33, .62], [.6, .62], [.66, 1], [1, 1]), { em: t + 120, dur: 1150 });
    c.anima(o.luzes, PISCA, { em: t + 1240, dur: 640 }); correr(o, c, t + 1500, 1200);
    return t + 2400;
  },
  // Golf: a assinatura de LED se desenha de perto e a câmera abre até mostrar o carro inteiro.
  assinatura(o, c, t, leve) {
    const z = leve ? 1.32 : 2.1, d = o.g.drl, alvo = d[0][d[0].length >> 1], svg = c.emprestar(desenho('palco__led', o, d.map(curva).map(p => `<path class="halo" pathLength="1" d="${p}"/><path class="fio" pathLength="1" d="${p}"/>`).join('')));
    o.materia.append(svg); o.corpo.style.transformOrigin = o.ponto(alvo);
    c.anima(o.corpo, [{ transform: `scale(${z})` }, { transform: `scale(${z})`, offset: .32, easing: 'cubic-bezier(.62,0,.12,1)' }, { transform: 'none' }], { em: t, dur: 2250 });
    [...svg.children].forEach((e, i) => c.anima(e, [{ strokeDasharray: '1 2', strokeDashoffset: 1.03 }, { strokeDasharray: '1 2', strokeDashoffset: 0 }], { em: t + (i >> 1) * 130, dur: 700, curva: ABRE }));
    c.anima(svg, opac([0, 1], [.7, 1], [1, 0]), { em: t, dur: 1500 });
    c.anima(o.luzes, opac([0, 0], [1, 1]), { em: t + 760, dur: 520 });
    descobrir(o, c, t + 820, 1250); brilhoNoChao(o, c, t + 900, 1300); correr(o, c, t + 1500, 1250);
    return t + 2400;
  },
  // Onix: a frente espera na borda com o farol aceso, arranca de lado com as rodas girando e freia com a lanterna acesa.
  arrancada(o, c, t, leve) {
    const s = o.lado || 1, D = leve ? 46 : 74, dur = leve ? 1300 : 1700, x = u => D * (1 - u) ** 2;
    c.anima(o.corpo, quadros(u => ({ transform: `translateX(${(-s * x(u)).toFixed(3)}%)` })), { em: t, dur });
    rodar(o, c, t, dur, u => x(u) * 12);
    c.anima(inteiro(o), opac([0, leve ? PENUMBRA : .3], [leve ? .34 : .16, 1], [1, 1]), { em: t, dur });
    [['', 34], ['', 47], [' rastro--vermelho', 40]].forEach(([k, y], i) => { const e = c.emprestar(novo('span', 'rastro' + k)); e.style.top = y + '%'; o.corpo.prepend(e); c.anima(e, quadros(u => ({ transform: `scaleX(${Math.max(0, (1 - u) ** (i > 1 ? 1.2 : 1.7)).toFixed(3)})`, opacity: Math.min(1, (1 - u) * 2.4) })), { em: t, dur }); });
    c.anima(o.farois, opac([0, leve ? 0 : .55], [.08, 1], [1, 1]), { em: t, dur });
    c.anima(o.lanternas, opac([0, 0], [.02, .35], [.5, .35], [.56, 1], [1, 1]), { em: t, dur });
    brilhoNoChao(o, c, t + dur * .5, 1200); mergulhar(o, c, t + dur * .72, .6); correr(o, c, t + dur - 160, 1200);
    return t + dur + 700;
  },
  // HB20: um ponto de luz contorna o hatch e a foto preenche o desenho.
  traco(o, c, t) {
    const p = `pathLength="1" d="${o.g.corpo}"`, svg = c.emprestar(desenho('palco__traco', o, `<path class="halo" ${p}/><path class="fio" ${p}/><path class="cometa" ${p}/>`)), [a, b, cometa] = svg.children;
    o.materia.append(svg);
    c.anima([a, b], [{ strokeDasharray: '1 2', strokeDashoffset: 1.01 }, { strokeDasharray: '1 2', strokeDashoffset: 0 }], { em: t, dur: 1450, curva: 'cubic-bezier(.6,.1,.3,1)' });
    c.anima(cometa, [{ strokeDasharray: '.035 2', strokeDashoffset: .035 }, { strokeDasharray: '.035 2', strokeDashoffset: -.965 }], { em: t, dur: 1450, curva: 'cubic-bezier(.6,.1,.3,1)' });
    c.anima(svg, opac([0, 1], [.62, 1], [1, 0]), { em: t, dur: 2150 });
    c.anima(inteiro(o), opac([0, PENUMBRA], [1, 1]), { em: t + 900, dur: 800, curva: 'ease-in-out' }); brilhoNoChao(o, c, t + 950);
    c.anima(o.luzes, PISCA, { em: t + 1350, dur: 640 }); correr(o, c, t + 1450, 1250);
    return t + 2500;
  },
  // Contato: ainda no escuro, o carro pisca o farol duas vezes, como quem cumprimenta, e a luz do estúdio sobe.
  aceno(o, c, t) {
    const F = [[0, 0], [.05, 1], [.16, 1], [.2, 0], [.34, 0], [.38, 1], [.49, 1], [.53, 0], [.68, 0], [.74, 1], [1, 1]], dur = 1900;
    c.anima(o.luzes, opac(...F), { em: t, dur });
    c.anima([...inteiro(o), o.chao], opac(...F.map(([p, v]) => [p, p === 1 ? 1 : Math.max(PENUMBRA, v * (p < .68 ? .4 : .5))])), { em: t, dur });
    correr(o, c, t + 1350, 1250);
    return t + 2600;
  },
  // Vistas de trás e de lado: a lanterna pisca, acende e a luz vai da traseira para a frente.
  lanterna(o, c, t) {
    c.anima(o.luzes, PISCA, { em: t, dur: 720 });
    brilhoNoChao(o, c, t + 300); descobrir(o, c, t + 340, 1250, false); correr(o, c, t + 560, 1300, false);
    return t + 1900;
  }
};
// Antes da luz, o carro já está ali como um vulto escuro: a linha e as letras passam por trás dele.
function encenar(o, c, { em = 0, leve = false, gesto = o.p.dataset.gesto } = {}) {
  o.p.classList.add('aceso');
  const v = c.emprestar(novo('span', 'palco__vulto')); v.style.height = o.g.h + 'px'; v.style.clipPath = recorte(o); o.materia.prepend(v);
  return (GESTOS[gesto] || GESTOS.lanterna)(o, c, em, leve);
}

/* ---------- O carro acorda com o mouse ou com o foco do teclado ---------- */
function acordar(o) {
  if (!o || o.p.classList.contains('acordado')) return;
  o.p.classList.add('acordado', 'aceso');
  if (!MOVE || o.emCena) return;
  const c = cena(); c.anima(o.luzes, LAMPEJO, { dur: 560 }); correr(o, c, 40, 1150, o.p.dataset.gesto !== 'lanterna' && o.lado <= 0); c.tocar();
}
const dormir = o => o && o.p.classList.remove('acordado', ...(o.fica ? [] : ['aceso']));
function vigiar(bloco, o) {
  bloco.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') acordar(o); });
  bloco.addEventListener('pointerleave', () => { if (!bloco.contains(document.activeElement)) dormir(o); });
  bloco.addEventListener('focusin', () => { if ($(':focus-visible', bloco)) acordar(o); });
  bloco.addEventListener('focusout', e => { if (!bloco.contains(e.relatedTarget)) dormir(o); });
}

/* ---------- Textos ---------- */
// O nome sobe da linha letra por letra. O leitor de tela recebe a palavra inteira.
function letras(el, c, em, passo = 48) {
  if (!el) return;
  if (!el.dataset.pronto) { const t = el.textContent; el.dataset.pronto = 1; el.innerHTML = `<span class="so-leitor">${t}</span><span aria-hidden="true">${[...t].map(l => `<span class="letra">${l}</span>`).join('')}</span>`; }
  const ls = $$('.letra', el), corte = { clipPath: 'inset(-30% -20% -12% -20%)' };
  c.anima(el, [corte, corte], { em, dur: 820 + ls.length * passo });
  ls.forEach((l, i) => c.anima(l, [{ transform: 'translateY(135%) rotate(6deg)' }, { transform: 'none' }], { em: em + i * passo, dur: 820, curva: SAI }));
}
const subir = (els, c, em, passo = 70, y = 24) => els.forEach((e, i) => c.anima(e, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { em: em + i * passo, dur: 720, curva: SAI }));
// O preço gira como contador: cada algarismo sai do zero e para no valor.
function digitos(el, c, em) {
  if (!el) return;
  const t = el.textContent; el.innerHTML = `<span class="so-leitor">${t}</span><span aria-hidden="true">${[...t].map(k => (/\d/.test(k) ? `<span class="digito"><i>${k}</i></span>` : k)).join('')}</span>`;
  $$('.digito i', el).forEach((i, n) => c.anima(i, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { em: em + n * 55, dur: 760, curva: SAI }));
}

/* ---------- Abertura da home ---------- */
// O Compass desce girando em 3D, pousa na linha e vira o carro da página. O desenho está em js/carro-3d.js.
const hero = $('.hero'), capa = $('#abertura');
const imagem = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
// O 3D só é baixado quando a abertura vai tocar. Do disco, o navegador não deixa o WebGL ler fotos: elas vêm dentro de um script.
async function trazerCarro(o, tela) {
  if (o.p.dataset.palco !== 'compass/frente') return null; // o modelo é o do Compass: outro carro na página inicial desce sem girar
  const web = /^http/.test(location.protocol), falta = [['NOVA_CARRO3D', 'carro-3d-malha'], ['NOVA_QUEDA', 'carro-3d'], ...(web ? [] : [['NOVA_FOTOS3D', 'carro-3d-fotos']])].filter(([g]) => !globalThis[g]);
  const scripts = Promise.all(falta.map(([, n]) => new Promise((ok, erro) => { const s = document.createElement('script'); s.src = `js/${n}.js`; s.onload = ok; s.onerror = () => erro(new Error(n + ' não chegou')); document.head.append(s); })));
  const fotos = web ? Promise.all([carregada(o.img).then(() => o.img), imagem((o.img.currentSrc || o.img.src).replace(/frente-\d+/, 'traseira-960'))]) : scripts.then(() => Promise.all(globalThis.NOVA_FOTOS3D.map(imagem)));
  fotos.catch(() => {}); await scripts;
  const q = await globalThis.NOVA_QUEDA(tela, fotos, globalThis.NOVA_CARRO3D); await document.fonts.ready; return q;
}
function abertura(longa) {
  const o = montar($('.palco', hero)), c = cena(), sinais = ['pointerdown', 'click', 'keydown', 'wheel', 'touchmove', 'scroll'];
  let acabou = false, vigia, quadro, queda = null, veu = null;
  const medir = () => queda?.medir(o.p.getBoundingClientRect());
  const guardarCarro = () => { const q = queda; queda = null; removeEventListener('resize', medir); q?.fim(); $('.queda', hero)?.remove(); };
  const encerrar = pulou => {
    if (acabou) return; acabou = true; clearTimeout(vigia); cancelAnimationFrame(quadro); sinais.forEach(s => removeEventListener(s, saltar, true));
    // Pulou: a página já está pronta e aparece por baixo de uma cortina preta que se desfaz
    if (pulou && html.classList.contains('abre-longa')) { const v = novo('div', 'abertura__fundo', document.body); v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' }).finished.catch(() => {}).then(() => v.remove()); }
    html.classList.remove('abre-longa', 'abre-curta', 'abrindo', 'no-ar', 'quadros'); veu?.cancel(); c.cancelar(); guardarCarro();
    o.fica = true; o.emCena = false; o.p.classList.add('aceso');
  };
  const saltar = e => { if (e.type !== 'scroll' || scrollY > 8) return encerrar(true); addEventListener('scroll', saltar, { capture: true, passive: true, once: true }); };
  const textos = (titulo, resto) => {
    $$('.hero__titulo .linha>span').forEach((s, i) => c.anima(s, [{ transform: 'translateY(118%)' }, { transform: 'none' }], { em: titulo + i * 95, dur: 950, curva: SAI }));
    subir([$('.hero__apoio p'), ...$$('.hero__apoio .acoes>*'), $('.hero__legenda')].filter(Boolean), c, resto, 75, 18);
  };
  const curta = () => { // volta na mesma sessão: os faróis acendem e a página já está em uso
    c.anima(o.linha, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { dur: 700, curva: ABRE });
    encenar(o, c, { em: 160 }); textos(420, 840); html.classList.remove('abre-longa', 'abre-curta', 'abrindo', 'no-ar'); c.tocar().then(() => encerrar());
  };
  const semTresD = () => { // sem placa de vídeo para o 3D, o carro desce sem girar, com a cena toda em CSS
    guardarCarro(); o.p.classList.add('aceso'); html.classList.add('quadros'); espera(4300).then(() => encerrar());
  };
  const descer = () => {
    const { DESCE, ASSENTA } = queda, TROCA = DESCE + ASSENTA, escondido = { [MASCARA + 'Image']: 'linear-gradient(transparent 0 0)' };
    medir(); addEventListener('resize', medir);
    veu = o.corpo.animate([escondido, escondido], 6e5); o.p.classList.add('aceso'); // a foto espera embaixo, pronta para assumir
    // No pouso, a linha treme, as palavras saltam do chão e o cabeçalho volta
    c.anima(o.linha, [0, 5, -3, 2, -1, 0].map((y, i) => ({ transform: `translateY(${y}px)`, offset: [0, .1, .28, .48, .7, 1][i] })), { em: DESCE, dur: 620, curva: 'ease-out' });
    textos(DESCE + 20, DESCE + 440); subir([$('.aviso'), $('.marca'), ...$$('.topo__nav a'), $('.topo__menu')], c, DESCE, 60, 0);
    correr(o, c, TROCA + 60, 1250);
    let inicio, antes, pousou = false; const ritmo = [];
    const passo = agora => {
      if (acabou || !queda) return;
      const t = agora - inicio, resta = 1 - (t - TROCA) / 300;
      if (t >= DESCE && !pousou) { pousou = true; html.classList.remove('abre-longa'); }
      if (t >= TROCA && veu) { veu.cancel(); veu = null; } // o desenho coincide com a foto: troca um pelo outro
      if (resta <= 0) return guardarCarro();
      ritmo.push(agora - antes); antes = agora; if (ritmo.length === 9) { if (ritmo.sort((a, b) => a - b)[4] > 27) queda.aliviar(o.p.getBoundingClientRect()); ritmo.length = 0; } // máquina lenta: menos pixels
      queda.desenhar(t, Math.min(1, resta)); quadro = requestAnimationFrame(passo);
    };
    // Ensaio invisível: na primeira visita, a placa de vídeo ainda prepara o 3D e as camadas da página, e os quadros falham.
    // O relógio só anda depois de dez quadros seguidos no ritmo. As animações da página já ficam ligadas, para as camadas delas nascerem aqui.
    let firmes = 0, desde; const fim = c.tocar();
    const ensaiar = agora => {
      if (acabou || !queda) return;
      desde ??= agora; firmes = antes && agora - antes < 40 ? firmes + 1 : 0; antes = agora;
      if (firmes < 10 && agora - desde < 1800) { firmes < 6 ? queda.desenhar(1500, .004) : queda.desenhar(0); quadro = requestAnimationFrame(ensaiar); return; }
      inicio = agora; c.lista.forEach(a => { a.currentTime = 0; }); fim.then(() => encerrar()); passo(agora);
    };
    quadro = requestAnimationFrame(ensaiar);
  };
  o.emCena = true;
  if (!longa) return curta();
  html.classList.add('no-ar'); vigia = setTimeout(encerrar, 11000); guardar('nova-abertura', 1);
  const tela = novo('canvas', 'queda', $('.hero__carro', hero));
  tela.addEventListener('webglcontextlost', () => { if (queda) encerrar(true); });
  Promise.race([trazerCarro(o, tela), espera(3200)]).catch(e => { console.info('Abertura sem 3D:', e.message); }).then(q => { if (acabou) return q?.fim(); if (!q) return semTresD(); queda = q; descer(); });
  espera(120).then(() => { if (!acabou) sinais.forEach(s => addEventListener(s, saltar, { capture: true, passive: true, once: true })); });
}
if (hero) {
  const o = montar($('.palco', hero)), longa = html.classList.contains('abre-longa');
  // Script atrasado: se a página já se liberou sozinha, a abertura não volta por cima dela
  const tarde = longa && getComputedStyle(capa).visibility === 'hidden';
  if (!o) html.classList.remove('abre-longa', 'abre-curta', 'abrindo');
  else if (!MOVE) { o.p.classList.add('aceso'); o.fica = true; } else {
    const comecar = () => { if (tarde || scrollY > innerHeight * .5) { html.classList.remove('abre-longa', 'abre-curta', 'abrindo'); o.fica = true; o.p.classList.add('aceso'); } else abertura(longa); };
    if (longa && !tarde) html.classList.add('no-ar'); // quem abre em segundo plano vê a abertura quando chega
    document.visibilityState === 'hidden' ? document.addEventListener('visibilitychange', comecar, { once: true }) : requestAnimationFrame(comecar);
    const rever = $('#rever'); rever.hidden = false;
    rever.addEventListener('click', () => { if (html.classList.contains('abrindo')) return; scrollTo({ top: 0, behavior: 'instant' }); html.classList.add('abrindo', 'abre-longa'); requestAnimationFrame(() => abertura(true)); });
  }
  if (o) vigiar($('.hero__carro', hero), o);
}

/* ---------- Carros que entram conforme a rolagem ---------- */
function preparar(bloco) {
  const o = montar($('.palco', bloco)); if (!o) return;
  const forte = bloco.matches('.destaque'); o.fica = forte; vigiar(bloco, o);
  if (!MOVE) { o.p.classList.toggle('aceso', forte); return; }
  const c = cena(), nome = $('[data-letras]', bloco), espera1 = bloco.matches('.destaque--atras') ? 1450 : forte ? 620 : 360; o.emCena = true;
  c.anima(o.linha, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { dur: 900, curva: ABRE });
  encenar(o, c, { em: 120, leve: !forte });
  letras(nome, c, forte ? 420 : 260);
  subir($$('.marca-carro,.destaque__versao,.cartao__versao,.destaque__dados>*,.cartao__dados>:not(.cartao__nome),.mini__nome .titulo,.mini__texto>p,.mini__texto>.elo', bloco), c, espera1, 65);
  aoVer(o.p, () => o.pronto().then(() => c.tocar()).then(() => { o.emCena = false; if (!o.fica && !bloco.matches(':hover,:focus-within')) apagarDevagar(bloco, o); }), forte ? .3 : .28);
}
// No catálogo a luz fica com o carro apontado. Sem mouse, fica com o carro que está no meio da tela.
const semMouse = matchMedia('(hover:none)').matches;
const meio = semMouse && MOVE && new IntersectionObserver(es => es.forEach(e => { const o = palcos.get(e.target); if (o && !o.emCena) e.isIntersecting ? acordar(o) : dormir(o); }), { rootMargin: '-38% 0px -38% 0px' });
function apagarDevagar(bloco, o) { if (meio) { meio.observe(o.p); return; } setTimeout(() => { if (!bloco.matches(':hover,:focus-within')) dormir(o); }, 900); }
const perto = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { perto.unobserve(e.target); try { preparar(e.target); } catch (erro) { console.warn('Movimento desligado neste carro.', erro); } } }), { rootMargin: '500px 0px' });
$$('.destaque,.cartao,.mini').forEach(b => perto.observe(b));

/* ---------- Carros das páginas internas e do formulário ---------- */
const solto = p => {
  const o = montar(p); if (!o) return; o.fica = true; vigiar(p, o);
  if (!MOVE) return p.classList.add('aceso');
  const c = cena(); o.emCena = true; c.anima(o.linha, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { dur: 1000, curva: ABRE }); encenar(o, c, { em: 260 });
  aoVer(p, () => o.pronto().then(() => c.tocar()).then(() => { o.emCena = false; }), .15);
};
$$('.abre-pagina__carro .palco,.perdido__carro .palco').forEach(solto);
{ // O do formulário só é montado quando chega perto, e nunca nas telas em que fica escondido
  const p = $('.interesse__carro .palco');
  if (p) { const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); solto(p); } }, { rootMargin: '500px 0px' }); o.observe(p); }
}

/* ---------- Hodômetro ---------- */
$$('[data-hodometro]').forEach(el => {
  if (!MOVE) return;
  const t = $('.hodometro__texto', el), n = t.textContent, rolo = [...'0123456789'].map(d => `<i>${d}</i>`).join('');
  t.classList.add('so-leitor');
  t.insertAdjacentHTML('afterend', `<span aria-hidden="true" class="hodometro__casas">${[...n].map(k => (/\d/.test(k) ? `<span class="casa"><span class="casa__base">${k}</span><span class="rolo" style="transform:translateY(${-k * 10}%)" data-n="${k}">${rolo}</span></span>` : k)).join('')}</span>`);
  const c = cena();
  $$('.rolo', el).forEach((r, i) => c.anima(r, [{ transform: 'translateY(0)' }, { transform: 'translateY(-90%)', offset: .3, easing: 'ease-out' }, { transform: 'translateY(0)', offset: .3001 }, { transform: r.style.transform }], { dur: 1250 + i * 170, curva: 'cubic-bezier(.3,.1,.2,1)' }));
  aoVer(el, () => c.tocar(), .6);
});

/* ---------- A linha que muda de direção ---------- */
{
  const sec = $('#virada');
  if (sec) {
    const bloco = $('#virada-escuro'), svg = $('#virada-linha'), path = $('path', svg), luz = $$('circle', svg); let L = 0, perto = false, pedido = false;
    const tracar = () => { const w = bloco.offsetWidth, h = bloco.offsetHeight, r = parseFloat(getComputedStyle(bloco).borderBottomRightRadius); path.setAttribute('d', `M0 ${h}H${w - r}A${r} ${r} 0 0 0 ${w} ${h - r}V0`); L = path.getTotalLength(); path.style.strokeDasharray = L; };
    const rolar = () => {
      pedido = false; const b = sec.getBoundingClientRect(), p = MOVE ? Math.min(1, Math.max(0, (innerHeight * .95 - b.top) / (b.height * .82))) : 1, q = path.getPointAtLength(L * p);
      path.style.strokeDashoffset = L * (1 - p); luz.forEach(e => { e.style.transform = `translate(${q.x}px,${q.y}px)`; e.style.opacity = p > .01 && p < .99 ? 1 : 0; });
    };
    // O desenho só é medido quando a chamada se aproxima da tela
    new IntersectionObserver(es => { perto = es.at(-1).isIntersecting; if (perto && !L) tracar(); if (L) rolar(); }, { rootMargin: '60% 0px' }).observe(sec);
    addEventListener('resize', () => { if (L) { tracar(); rolar(); } });
    if (MOVE) addEventListener('scroll', () => { if (perto && !pedido) { pedido = true; requestAnimationFrame(rolar); } }, { passive: true });
  }
}

/* ---------- Títulos de seção e letreiro do rodapé ---------- */
if (MOVE) {
  $$('.destaques>h2,.busca__topo,.motivos__texto>h2,.sugestoes>h2,.jeito>h2,.jeito__item,.verdade>h2,.verdade__texto,.convite>*,.virada__escuro>h2,.virada__claro>*,.ficha>*,.interesse__texto>*').forEach(e => { const c = cena(); subir([e], c, 0, 0, 34); aoVer(e, () => c.tocar(), .15); });
  $$('[data-letreiro]').forEach(e => { const c = cena(); $$('.l', e).forEach((l, i) => c.anima(l, [{ transform: 'translateY(28px)' }, { transform: 'none' }], { em: i * 90, dur: 1000, curva: SAI })); c.anima($('.barra', e), [{ strokeDasharray: '16', strokeDashoffset: 16 }, { strokeDasharray: '16', strokeDashoffset: 0 }], { em: 620, dur: 700, curva: ABRE }); aoVer(e, () => c.tocar(), .35); });
}

addEventListener('beforeprint', () => document.getAnimations().forEach(a => { try { a.effect.getTiming().iterations === Infinity || a.finish(); } catch { /* animações ligadas à rolagem */ } }));
Object.assign(NOVA, { palco: { montar, encenar, acordar, dormir, cena, correr, letras, digitos, subir, preparar, palcos }, aoVer });
})();
