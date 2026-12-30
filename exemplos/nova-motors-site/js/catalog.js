/* NOVA Motors: busca. A frase da home e os filtros do catálogo usam a mesma conta. */
(() => {
'use strict';
const { $, $$, MOVE, SAI, endereco } = NOVA, CARROS = globalThis.NOVA_VEICULOS || [];

/* ---------- A conta ---------- */
// Sem acento, maiúscula, espaço ou hífen: "hb 20" encontra HB20.
const limpo = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const APELIDO = { Volkswagen: 'vw' };
const TESTES = {
  busca: (v, x) => { const alvo = limpo(v.marca + v.modelo + v.versao + (APELIDO[v.marca] || '') + v.modelo); return alvo.includes(limpo(x)) || x.trim().split(/\s+/).every(p => alvo.includes(limpo(p))); },
  tipo: (v, x) => v.tipo === x, marca: (v, x) => v.marca === x, modelo: (v, x) => v.modelo === x,
  ano: (v, x) => v.ano >= +x, preco: (v, x) => v.preco <= +x, cambio: (v, x) => v.cambio === x
};
const CAMPOS = Object.keys(TESTES), SELECOES = CAMPOS.filter(c => c !== 'busca');
const filtrar = f => CARROS.filter(v => CAMPOS.every(c => !f[c] || TESTES[c](v, f[c])));
const ORDENS = { 'preco-asc': (a, b) => a.preco - b.preco, 'preco-desc': (a, b) => b.preco - a.preco, 'ano-desc': (a, b) => b.ano - a.ano, 'ano-asc': (a, b) => a.ano - b.ano };
const ordenar = (l, o) => (ORDENS[o] ? [...l].sort((a, b) => ORDENS[o](a, b) || a.preco - b.preco || CARROS.indexOf(a) - CARROS.indexOf(b)) : l);
const unicos = (k, l = CARROS) => [...new Set(l.map(v => v[k]))], emOrdem = l => l.sort((a, b) => String(a).localeCompare(String(b), 'pt-BR'));
// Só entram valores que mudam o resultado: o ano mais antigo e o preço mais alto já são "todos".
const VALORES = {
  tipo: () => unicos('tipo'), marca: () => emOrdem(unicos('marca')), modelo: f => emOrdem(unicos('modelo', f.marca ? CARROS.filter(v => v.marca === f.marca) : CARROS)),
  ano: () => unicos('ano').sort().slice(1).map(String), preco: () => [...new Set(CARROS.map(v => Math.ceil(v.preco / 1e4) * 1e4))].sort((a, b) => a - b).slice(0, -1).map(String), cambio: () => emOrdem(unicos('cambio')).reverse()
};
const plural = n => `${n} ${n === 1 ? 'veículo' : 'veículos'}`;
const consulta = f => { const q = new URLSearchParams(); [...CAMPOS, 'ordem'].forEach(c => { if (f[c]) q.set(c, f[c]); }); const s = q.toString(); return s ? '?' + s : ''; };

/* ---------- Movimento da lista: cada item sai de onde estava e desliza até o novo lugar ---------- */
function deslizar(itens, mudar) {
  if (!MOVE) return mudar();
  const antes = new Map(itens.filter(e => !e.hidden).map(e => [e, e.getBoundingClientRect()]));
  mudar();
  itens.forEach(e => {
    if (e.hidden) return;
    const a = antes.get(e), b = e.getBoundingClientRect();
    if (!a) return void e.animate([{ opacity: 0, transform: 'translateY(36px)' }, { opacity: 1, transform: 'none' }], { duration: 640, easing: SAI, fill: 'backwards', delay: 80 });
    const dx = a.left - b.left, dy = a.top - b.top, k = a.width / b.width;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || Math.abs(k - 1) > .01) e.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: 760, easing: SAI });
  });
}
const trocarTexto = (el, conteudo) => {
  if (el.innerHTML === conteudo) return;
  el.innerHTML = conteudo;
  if (MOVE) el.animate([{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SAI });
};
const preencher = (s, vazio, valores, rotulo, atual) => {
  s.replaceChildren(new Option(vazio, ''), ...valores.map(v => { const [texto, desligada] = rotulo(v), o = new Option(texto, v); o.disabled = !!desligada && v !== atual; return o; }));
  s.value = valores.includes(atual) ? atual : ''; s.toggleAttribute('data-ativo', !!s.value);
};

/* ---------- Home: filtro em frase ---------- */
const frase = $('#frase');
if (frase) {
  const lista = $('#lista'), itens = $$('li', lista), contagem = $('#contagem'), limpar = $('#limpar'), levar = $('#levar'), base = levar.getAttribute('href');
  const mil = v => `até R$\u00a0${v / 1000}\u00a0mil`, primeira = Object.fromEntries(SELECOES.map(c => [c, frase[c].options[0].text]));
  const FALA = { tipo: v => (v === 'SUV' ? 'um SUV' : 'um ' + v.toLowerCase()), marca: v => 'da ' + v, modelo: v => 'modelo ' + v, ano: v => (v === String(Math.max(...CARROS.map(c => c.ano))) ? 'de ' + v : `de ${v} em diante`), preco: mil, cambio: v => (v === 'CVT' ? 'com câmbio CVT' : 'com câmbio ' + v.toLowerCase()) };
  // O campo tem a largura do texto escolhido, como uma palavra na frase
  const regua = document.createElement('span'); regua.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:pre;display:grid;justify-items:start'; regua.setAttribute('aria-hidden', 'true'); frase.append(regua);
  const ajustar = () => { // escreve tudo, mede tudo, aplica tudo: a página é medida uma vez, não seis
    regua.replaceChildren(...SELECOES.map(c => { const e = document.createElement('span'); e.textContent = frase[c].selectedOptions[0].text; return e; }));
    const larguras = [...regua.children].map(e => Math.ceil(e.getBoundingClientRect().width) + 4); regua.replaceChildren();
    SELECOES.forEach((c, i) => { frase[c].style.width = larguras[i] + 'px'; });
  };
  const mostrar = inicial => {
    const f = Object.fromEntries(SELECOES.map(c => [c, frase[c].value])), modelos = VALORES.modelo(f); if (f.modelo && !modelos.includes(f.modelo)) f.modelo = '';
    SELECOES.forEach(c => preencher(frase[c], primeira[c], c === 'modelo' ? modelos : VALORES[c](f), v => [FALA[c](v)], f[c])); inicial ? requestAnimationFrame(ajustar) : ajustar();
    const ok = new Set(filtrar(f).map(v => v.id)), n = ok.size;
    const mudar = () => { [...itens].sort((a, b) => ok.has(b.dataset.id) - ok.has(a.dataset.id)).forEach(e => { const fora = !ok.has(e.dataset.id); e.toggleAttribute('data-apagado', fora); e.inert = fora; lista.append(e); }); };
    inicial ? mudar() : deslizar(itens, mudar);
    trocarTexto(contagem, n ? `${plural(n)} ${n === 1 ? 'combina' : 'combinam'} com a frase` : 'Nenhum veículo combina com essa frase. Troque um dos trechos sublinhados.');
    limpar.hidden = !SELECOES.some(c => f[c]); levar.setAttribute('href', endereco(base.replace(/index\.html$/, '')) + consulta(f));
  };
  frase.addEventListener('change', () => mostrar()); frase.addEventListener('submit', e => e.preventDefault());
  limpar.addEventListener('click', () => { SELECOES.forEach(c => { frase[c].value = ''; }); mostrar(); frase.tipo.focus(); });
  mostrar(true); document.fonts?.ready.then(ajustar); addEventListener('resize', ajustar); addEventListener('pageshow', e => { if (e.persisted) ajustar(); });
}

/* ---------- Catálogo ---------- */
const form = $('#filtros');
if (form) {
  const grade = $('#grade'), itens = $$('.cartao', grade), vazio = $('#vazio'), contagem = $('#contagem', form), limpar = $('#limpar'), abrir = $('#abrir-filtros'), aplicar = $('#aplicar-filtros'), folha = $('#folha');
  const primeira = Object.fromEntries(SELECOES.map(c => [c, form[c].options[0].text]));
  const ROTULO = { ano: v => 'A partir de ' + v, preco: v => `Até R$\u00a0${v / 1000}\u00a0mil` }, dizer = (c, v) => (c === 'busca' ? `“${v}”` : (ROTULO[c]?.(v) ?? v));
  let f = {};
  const ler = () => { const q = new URLSearchParams(location.search), r = { busca: (q.get('busca') || '').slice(0, 60), ordem: ORDENS[q.get('ordem')] ? q.get('ordem') : '' }; ['marca', ...SELECOES.filter(c => c !== 'marca')].forEach(c => { const x = q.get(c); r[c] = (x && VALORES[c](r).find(v => limpo(v) === limpo(x))) || ''; }); return r; };
  const gravar = trocar => { try { history[trocar ? 'replaceState' : 'pushState'](null, '', location.pathname + consulta(f)); } catch { /* arquivo aberto do disco: segue sem endereço próprio */ } };
  function mostrar({ inicial = false } = {}) {
    if (f.modelo && !VALORES.modelo(f).includes(f.modelo)) f.modelo = '';
    if (form.busca.value !== f.busca) form.busca.value = f.busca; form.ordem.value = f.ordem;
    SELECOES.forEach(c => preencher(form[c], primeira[c], VALORES[c](f), v => { const n = filtrar({ ...f, [c]: v }).length; return [`${ROTULO[c]?.(v) ?? v} (${n})`, !n]; }, f[c]));
    const achados = ordenar(filtrar(f), f.ordem), n = achados.length, lugar = new Map(achados.map((v, i) => [v.id, i]));
    const mudar = () => {
      // Duas por fila, uma larga e uma estreita, trocando de lado. Quem sobra sozinha fica larga.
      itens.forEach(e => { const i = lugar.get(e.dataset.id), so = i === n - 1 && i % 2 === 0; e.hidden = i === undefined; e.toggleAttribute('data-larga', so || i % 4 === 0 || i % 4 === 3); e.dataset.fila = so ? 'so' : i % 2 ? 'dir' : 'esq'; });
      [...itens].sort((a, b) => (lugar.get(a.dataset.id) ?? 99) - (lugar.get(b.dataset.id) ?? 99)).forEach(e => grade.append(e));
    };
    inicial ? mudar() : deslizar(itens, mudar);
    const ativos = CAMPOS.filter(c => f[c]), naFolha = SELECOES.filter(c => f[c]).length;
    trocarTexto(contagem, n ? `<strong>${n}</strong> ${n === 1 ? 'veículo' : 'veículos'}` : 'Nenhum veículo');
    limpar.hidden = !ativos.length; abrir.textContent = naFolha ? `Filtrar (${naFolha})` : 'Filtrar';
    aplicar.textContent = n ? 'Ver ' + plural(n) : 'Nenhum veículo'; aplicar.disabled = false;
    grade.hidden = !n; vazio.hidden = !!n; if (!n) explicar(ativos);
  }
  // Sem resultado: diz qual filtro está fechando a busca e quantos carros voltam sem ele
  function explicar(ativos) {
    const saidas = ativos.map(c => [c, filtrar({ ...f, [c]: '' }).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]), texto = $('#vazio-texto'), lista = $('#vazio-saidas');
    texto.textContent = saidas.length === 1 ? `O que está fechando a busca é ${dizer(...[saidas[0][0], f[saidas[0][0]]])}. Sem isso, ${saidas[0][1] === 1 ? 'aparece 1 veículo' : `aparecem ${saidas[0][1]} veículos`}.` : saidas.length ? 'Esses filtros juntos não têm resultado. Tire um deles para ver carros de novo.' : 'Tire os filtros para voltar a ver todos os carros.';
    lista.replaceChildren(...[...saidas.map(([c, n]) => [`Tirar ${dizer(c, f[c])} e ver ${plural(n)}`, () => { f[c] = ''; }]), ['Limpar tudo', () => { CAMPOS.forEach(c => { f[c] = ''; }); }]].map(([t, fn]) => {
      const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.className = 'elo'; b.textContent = t; b.addEventListener('click', () => { fn(); mostrar(); gravar(); contagem.scrollIntoView({ block: 'center' }); form.busca.focus({ preventScroll: true }); }); li.append(b); return li;
    }));
  }
  let espera;
  form.addEventListener('input', e => { if (e.target !== form.busca) return; clearTimeout(espera); espera = setTimeout(() => { f.busca = form.busca.value.trim(); mostrar(); gravar(true); }, 160); });
  form.addEventListener('change', e => { const c = e.target.name; if (c === 'busca' || !c) return; f[c] = e.target.value; mostrar(); gravar(); });
  form.addEventListener('submit', e => { e.preventDefault(); clearTimeout(espera); f.busca = form.busca.value.trim(); mostrar(); gravar(true); });
  limpar.addEventListener('click', () => { CAMPOS.forEach(c => { f[c] = ''; }); mostrar(); gravar(); form.busca.focus(); });
  addEventListener('popstate', () => { f = ler(); mostrar(); });
  f = ler(); mostrar({ inicial: true });

  /* A folha de filtros do celular */
  const veu = document.createElement('div'); veu.className = 'veu'; document.body.append(veu);
  const isolar = (e, ligar) => { for (let x = e; x !== document.body; x = x.parentElement) [...x.parentElement.children].forEach(o => { if (o !== x && o !== veu && o.tagName !== 'SCRIPT') o.inert = ligar; }); };
  const alternar = (sim, foco = true) => {
    if (sim === folha.classList.contains('aberta')) return;
    folha.classList.toggle('aberta', sim); veu.classList.toggle('aberto', sim); document.documentElement.classList.toggle('travado', sim);
    abrir.setAttribute('aria-expanded', String(sim)); isolar(folha, sim);
    ['role', 'aria-modal', 'aria-labelledby'].forEach((a, i) => (sim ? folha.setAttribute(a, ['dialog', 'true', 't-folha'][i]) : folha.removeAttribute(a)));
    if (foco) (sim ? $('#fechar-filtros') : abrir).focus({ preventScroll: true });
    if (sim && MOVE) $$('.folha__campos .campo', folha).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 110 + i * 45, easing: SAI, fill: 'backwards' }));
  };
  abrir.addEventListener('click', () => alternar(true)); $('#fechar-filtros').addEventListener('click', () => alternar(false)); veu.addEventListener('click', () => alternar(false));
  aplicar.addEventListener('click', () => { alternar(false); grade.closest('section').scrollIntoView(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') alternar(false); });
  matchMedia('(min-width:761px)').addEventListener('change', () => alternar(false, false));
}
globalThis.NOVA.busca = { filtrar, ordenar, limpo };
})();
