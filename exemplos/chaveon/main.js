/* ==========================================================================
   ChaveON — comportamento (JavaScript puro, sem dependências)
   Módulos: utilidades · conteúdo (config.js) · SEO · WhatsApp e janelas ·
   tema · abertura · cabeçalho e menu · revelações · hero · serviços ·
   história · passos · avaliações · FAQ · mapa · rolagem
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- utilidades ---------- */
  const CFG = window.SITE_CONFIG || {};
  const html = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
  const ponteiroFino = matchMedia('(hover: hover) and (pointer: fine)');
  const leve = html.classList.contains('lite');
  const SVGNS = 'http://www.w3.org/2000/svg';
  const ler = (caminho) => caminho.split('.').reduce((o, k) => (o == null ? o : o[k]), CFG);

  const empresa = CFG.empresa || {};
  const local = CFG.local || {};
  const contato = CFG.contato || {};
  const nome = empresa.nome || 'ChaveON';

  /** substitui {empresa}, {cidade}, {servico} */
  const preencher = (txt = '', extra = {}) =>
    txt.replace(/\{(\w+)\}/g, (_, k) => ({ empresa: nome, cidade: local.cidade || 'sua cidade', ...extra }[k] ?? ''));

  const el = (tag, attrs = {}, ...filhos) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v; else n.setAttribute(k, v);
    }
    n.append(...filhos);
    return n;
  };
  const icone = (id, classe) => {
    const s = document.createElementNS(SVGNS, 'svg');
    if (classe) s.setAttribute('class', classe);
    s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS(SVGNS, 'use');
    u.setAttribute('href', '#' + id);
    s.append(u);
    return s;
  };

  /* tarefas que rodam a cada quadro de rolagem */
  const aoRolar = [];
  const aoRedimensionar = [];

  /* ---------- conteúdo vindo do config.js ---------- */
  function aplicarConteudo() {
    $$('[data-c]').forEach((n) => { const v = ler(n.dataset.c); if (v) n.textContent = preencher(v); });

    const destaque = empresa.nomeDestaque || '';
    $$('[data-logo]').forEach((n) => {
      const temDestaque = destaque && nome.endsWith(destaque);
      n.textContent = temDestaque ? nome.slice(0, -destaque.length) : nome;
      if (temDestaque) n.append(el('em', {}, destaque));
    });
    $$('a.logo').forEach((a) => a.setAttribute('aria-label', `${nome}, ir para o início`));

    const selo = $('[data-selo]');
    if (selo && empresa.slogan) selo.textContent = `${empresa.slogan.replace(/\.$/, '').toUpperCase()} • ${nome.toUpperCase()} •`;

    // região e rodapé
    const lista = (v) => (Array.isArray(v) ? v.join(', ') : v);
    $$('[data-local]').forEach((n) => {
      const k = n.dataset.local;
      let v = lista(local[k]);
      if (k === 'cidade' && v && local.uf) v += ` - ${local.uf}`;
      if (k === 'endereco' && v && local.cep) v += `, CEP ${local.cep}`;
      n.textContent = v || 'A definir';
    });
    if (local.cidade) $('#reg-titulo').textContent = `Chaveiro em ${local.cidade}.`;

    $$('[data-contato]').forEach((n) => {
      const k = n.dataset.contato, v = contato[k];
      if (!v) return;
      const href = k === 'email' ? `mailto:${v}` : `tel:${v.replace(/[^\d+]/g, '')}`;
      n.replaceChildren(el('a', { href }, v));
    });
    if (contato.telefone) {
      const p = $('[data-se="contato.telefone"]');
      const a = $('[data-tel]');
      a.textContent = contato.telefone;
      a.href = `tel:${contato.telefone.replace(/[^\d+]/g, '')}`;
      p.hidden = false;
    }
    if (CFG.atendimento24h === false) $$('[data-se24]').forEach((n) => n.remove());
    if (CFG.demonstracao === false) $$('[data-demo]').forEach((n) => n.remove());

    $('#ano').textContent = new Date().getFullYear();
    if (Array.isArray(CFG.privacidade)) $('#priv-texto').replaceChildren(...CFG.privacidade.map((t) => el('p', {}, preencher(t))));

    aplicarServicos();
    aplicarDiferenciais();
  }

  function aplicarServicos() {
    const servicos = CFG.servicos;
    if (!Array.isArray(servicos)) return;
    const bento = $('#bento');
    const ids = new Set(servicos.map((s) => s.id));
    $$('[data-servico]', bento).forEach((a) => { if (!ids.has(a.dataset.servico)) a.remove(); });

    servicos.forEach((s) => {
      let bloco = $(`[data-servico="${s.id}"]`, bento);
      if (!bloco) {
        bloco = el('article', { class: 'serv serv--extra', 'data-servico': s.id, 'data-reveal': 'abrir' },
          el('div', { class: 'serv__midia' }, el('img', { src: s.imagem, alt: s.alt || '', width: 1200, height: 900, loading: 'lazy' })),
          el('div', { class: 'serv__corpo' }, icone('i-chave', 'ico'), el('h3'), el('p'),
            el('a', { class: 'serv__btn', href: '#contato-final', 'data-wa': s.id }, icone('i-whats'), el('span', {}, 'Pedir no WhatsApp'))));
        bento.append(bloco);
      }
      $('h3', bloco).textContent = s.titulo;
      $('.serv__corpo p', bloco).textContent = s.descricao;
      const img = $('img', bloco);
      if (img && s.imagem) {
        if (img.getAttribute('src') !== s.imagem) { img.removeAttribute('srcset'); img.src = s.imagem; }
        if (s.alt) img.alt = s.alt;
      }
      $('.serv__btn', bloco).setAttribute('aria-label', `Pedir no WhatsApp: ${s.titulo}`);
    });

    $('#rodape-servicos').replaceChildren(...servicos.map((s) => el('li', {}, el('a', { href: '#servicos' }, s.titulo))));
  }

  function aplicarDiferenciais() {
    const itens = $$('#difs li:not(.difs__quebra)');
    (CFG.diferenciais || []).forEach((d, i) => {
      if (!itens[i]) return;
      $('h3', itens[i]).textContent = d.titulo;
      $('p', itens[i]).textContent = preencher(d.texto);
    });
  }

  /* ---------- SEO ---------- */
  function aplicarSEO() {
    const seo = CFG.seo || {};
    const meta = (sel, valor) => { const m = $(sel); if (m && valor) m.setAttribute('content', valor); };
    const titulo = preencher(local.cidade ? seo.titulo : seo.tituloSemCidade);
    const desc = preencher(seo.descricao);
    if (titulo) { document.title = titulo; meta('meta[property="og:title"]', titulo); }
    meta('meta[name="description"]', desc);
    meta('meta[property="og:description"]', desc);
    meta('meta[property="og:site_name"]', nome);

    if (seo.urlCanonica) {
      let c = $('link[rel="canonical"]');
      if (!c) { c = el('link', { rel: 'canonical' }); document.head.append(c); }
      c.href = seo.urlCanonica;
      meta('meta[property="og:image"]', new URL(seo.imagemOg, seo.urlCanonica).href);
    }
    if (seo.indexar === true && CFG.demonstracao === false) meta('meta[name="robots"]', 'index, follow');

    // Schema.org: só publica com dados reais e fora do modo demonstração
    const temDados = local.cidade && (contato.telefone || contato.whatsapp);
    if (seo.dadosEstruturados && CFG.demonstracao === false && temDados) {
      const limpar = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v && !(Array.isArray(v) && !v.length)));
      const dados = limpar({
        '@context': 'https://schema.org',
        '@type': 'Locksmith',
        name: nome,
        description: desc,
        url: seo.urlCanonica,
        image: seo.urlCanonica && new URL(seo.imagemOg, seo.urlCanonica).href,
        telephone: contato.telefone || `+${contato.whatsapp}`,
        email: contato.email,
        address: limpar({ '@type': 'PostalAddress', streetAddress: local.endereco, addressLocality: local.cidade, addressRegion: local.uf, postalCode: local.cep, addressCountry: 'BR' }),
        geo: seo.geo && seo.geo.latitude ? { '@type': 'GeoCoordinates', latitude: seo.geo.latitude, longitude: seo.geo.longitude } : null,
        areaServed: [local.cidade, ...(local.municipios || [])],
        openingHours: CFG.atendimento24h ? 'Mo-Su 00:00-23:59' : null,
        hasMap: local.mapsUrl,
        sameAs: Object.values(CFG.redes || {}).filter(Boolean)
      });
      const s = el('script', { type: 'application/ld+json' });
      s.textContent = JSON.stringify(dados);
      document.head.append(s);
    }
  }

  /* ---------- WhatsApp, telefone, redes e janelas ---------- */
  function mensagemPara(chave) {
    const m = CFG.mensagens || {};
    const servico = (CFG.servicos || []).find((s) => s.id === chave);
    if (chave === 'emergencia') return preencher(m.emergencia || m.geral);
    if (servico) return preencher(m.servico, { servico: servico.assunto || servico.titulo.toLowerCase() });
    return preencher(m[chave] || m.geral);
  }

  function abrirJanela(d) {
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }
  function aviso(texto, mensagem) {
    $('#demo-texto').textContent = texto;
    const q = $('#demo-msg');
    q.textContent = mensagem || '';
    q.hidden = !mensagem;
    abrirJanela($('#demo'));
  }

  function iniciarContatos() {
    const numero = String(contato.whatsapp || '').replace(/\D/g, '');
    const externo = (a, href) => { a.href = href; a.target = '_blank'; a.rel = 'noopener'; };

    if (numero) {
      $$('[data-wa]').forEach((a) => externo(a, `https://wa.me/${numero}?text=${encodeURIComponent(mensagemPara(a.dataset.wa))}`));
    }
    const maps = $('#maps');
    if (local.mapsUrl) externo(maps, local.mapsUrl);

    $$('[data-rede]').forEach((a) => {
      const url = (CFG.redes || {})[a.dataset.rede];
      if (url) externo(a, url);
      else if (CFG.demonstracao === false) a.closest('li').remove();
    });
    const ligar = $('[data-ligar]');
    if (contato.telefone) ligar.href = `tel:${contato.telefone.replace(/[^\d+]/g, '')}`;
    else if (CFG.demonstracao === false) ligar.remove();

    document.addEventListener('click', (e) => {
      const wa = e.target.closest('[data-wa]');
      if (wa && !numero) {
        e.preventDefault();
        aviso('Nenhum número de WhatsApp foi configurado. Em um site real, este botão abriria a conversa com a mensagem abaixo.', mensagemPara(wa.dataset.wa));
        return;
      }
      if (e.target.closest('#maps') && !local.mapsUrl) { e.preventDefault(); aviso('O link do Google Maps ainda não foi configurado. Ele é definido em local.mapsUrl, no arquivo config.js.'); return; }
      if (e.target.closest('[data-ligar]') && !contato.telefone) { e.preventDefault(); aviso('Nenhum telefone foi configurado. Em um site real, este botão faria a ligação.'); return; }
      const rede = e.target.closest('[data-rede]');
      if (rede && !(CFG.redes || {})[rede.dataset.rede]) { e.preventDefault(); aviso('O endereço desta rede social ainda não foi configurado.'); }
    });

    $$('.janela').forEach((d) => d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('[data-fechar]')) d.close ? d.close() : d.removeAttribute('open');
    }));
    $('#abrir-privacidade').addEventListener('click', (e) => { e.preventDefault(); abrirJanela($('#privacidade')); });
    if (location.hash === '#politica-de-privacidade') abrirJanela($('#privacidade'));
  }

  /* ---------- tema claro / escuro ---------- */
  function iniciarTema() {
    const botao = $('#tema');
    const aplicar = (t) => {
      html.setAttribute('data-theme', t);
      botao.setAttribute('aria-label', t === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro');
      $('meta[name="theme-color"]').setAttribute('content', t === 'light' ? '#dfe2e6' : '#090909');
    };
    aplicar(html.getAttribute('data-theme'));

    botao.addEventListener('click', () => {
      const novo = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      try { localStorage.setItem('tema', novo); } catch (e) { /* modo privado */ }
      if (document.startViewTransition && !reduzido.matches && !leve) {
        const r = botao.getBoundingClientRect();
        html.style.setProperty('--vx', `${r.left + r.width / 2}px`);
        html.style.setProperty('--vy', `${r.top + r.height / 2}px`);
        document.startViewTransition(() => aplicar(novo));
      } else {
        html.classList.add('troca-tema');
        aplicar(novo);
        setTimeout(() => html.classList.remove('troca-tema'), 450);
      }
    });
    matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      let salvo = null;
      try { salvo = localStorage.getItem('tema'); } catch (err) { /* ignora */ }
      if (!salvo) aplicar(e.matches ? 'light' : 'dark');
    });
  }

  /* ---------- abertura ---------- */
  function iniciarAbertura() {
    const overlay = $('#abertura'), pular = $('#pular');
    if (!html.classList.contains('intro')) { overlay.remove(); pular.remove(); return; }
    try { sessionStorage.setItem('abertura', '1'); } catch (e) { /* ignora */ }

    let feito = false;
    const encerrar = (pulou) => {
      if (feito) return;
      feito = true;
      if (pulou) html.classList.add('pulou');
      overlay.remove();
      pular.remove();
      window.removeEventListener('keydown', tecla);
    };
    const tecla = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') encerrar(true); };
    pular.addEventListener('click', () => encerrar(true));
    overlay.addEventListener('click', () => encerrar(true));
    window.addEventListener('keydown', tecla);
    window.addEventListener('wheel', () => encerrar(true), { once: true, passive: true });
    window.addEventListener('touchmove', () => encerrar(true), { once: true, passive: true });
    // conta a partir do início da página: se o script chegar tarde, encerra já
    setTimeout(() => encerrar(false), Math.max(0, (leve ? 1000 : 3300) - performance.now() * 0.25));
  }

  /* ---------- cabeçalho, progresso e menu ---------- */
  function iniciarCabecalho() {
    const topo = $('#topo'), barraProg = $('#progresso'), flutuante = $('#flutuante'), barra = $('#barra');
    const hero = $('#inicio'), final = $('#contato-final'), rodape = $('.rodape');

    aoRolar.push((y, vh) => {
      topo.classList.toggle('rolou', y > 24);
      const total = html.scrollHeight - vh;
      barraProg.style.transform = `scaleX(${total > 0 ? clamp(y / total) : 0})`;
      // atalhos de WhatsApp aparecem depois do hero e saem sobre o rodapé
      const passouHero = y > Math.min(hero.offsetHeight * 0.55, vh * 0.7);
      const noRodape = rodape.getBoundingClientRect().top < vh - 40;
      const noFinal = final.getBoundingClientRect().top < vh * 0.4;
      flutuante.classList.toggle('visivel', passouHero && !noFinal && !noRodape);
      barra.classList.toggle('visivel', passouHero);
    });

    // item atual do menu
    const links = $$('.nav a');
    const alvos = links.map((a) => $(a.getAttribute('href')));
    aoRolar.push((y, vh) => {
      let atual = 0;
      alvos.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * 0.4) atual = i; });
      links.forEach((a, i) => (i === atual ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    });
  }

  function iniciarMenu() {
    const botao = $('#hamb'), menu = $('#menu');
    const fundo = [$('#conteudo'), $('.rodape'), $('#barra')];
    let temporizador;

    const abrir = () => {
      clearTimeout(temporizador);
      menu.hidden = false;
      void menu.offsetWidth;
      menu.classList.add('aberto');
      botao.setAttribute('aria-expanded', 'true');
      botao.setAttribute('aria-label', 'Fechar menu');
      document.body.classList.add('travado');
      fundo.forEach((n) => (n.inert = true));
      setTimeout(() => $('a', menu).focus({ preventScroll: true }), 80);
    };
    const fechar = (devolverFoco = true) => {
      if (botao.getAttribute('aria-expanded') !== 'true') return;
      menu.classList.remove('aberto');
      botao.setAttribute('aria-expanded', 'false');
      botao.setAttribute('aria-label', 'Abrir menu');
      document.body.classList.remove('travado');
      fundo.forEach((n) => (n.inert = false));
      temporizador = setTimeout(() => (menu.hidden = true), reduzido.matches ? 0 : 560);
      if (devolverFoco) botao.focus({ preventScroll: true });
    };

    botao.addEventListener('click', () => (botao.getAttribute('aria-expanded') === 'true' ? fechar() : abrir()));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) fechar(false); });
    document.addEventListener('keydown', (e) => {
      if (botao.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') return fechar();
      if (e.key === 'Tab') {
        const itens = [...$$('#topo a, #topo button').filter((n) => n.offsetParent && getComputedStyle(n).visibility !== 'hidden'), ...$$('a, button', menu)];
        const i = itens.indexOf(document.activeElement);
        const prox = e.shiftKey ? (i <= 0 ? itens.length - 1 : i - 1) : (i === itens.length - 1 ? 0 : i + 1);
        e.preventDefault();
        itens[prox].focus();
      }
    });
    matchMedia('(min-width: 62em)').addEventListener('change', (e) => { if (e.matches) fechar(false); });
  }

  /* ---------- revelações (Intersection Observer) ---------- */
  function dividirTitulos() {
    $$('[data-titulo]').forEach((t) => {
      const palavras = t.textContent.trim().split(/\s+/);
      t.textContent = '';
      palavras.forEach((p, i) => {
        const interno = el('span', {}, p);
        const externo = el('span', { class: 'palavra' }, interno);
        externo.style.setProperty('--i', i);
        t.append(externo, i < palavras.length - 1 ? ' ' : '');
      });
    });
  }

  function iniciarRevelacoes() {
    dividirTitulos();
    $$('#bento .serv').forEach((n, i) => n.style.setProperty('--d', `${(i % 3) * 0.09}s`));

    const mapaAlvos = new Map(); // elemento observado -> elementos que recebem .visto
    const registrar = (observado, alvo) => {
      if (!mapaAlvos.has(observado)) mapaAlvos.set(observado, []);
      mapaAlvos.get(observado).push(alvo);
    };
    // elementos recortados por clip-path são observados pelo pai
    $$('[data-reveal], [data-titulo], [data-grupo]').forEach((n) => registrar(n.dataset.reveal === 'cortina' ? n.parentElement : n, n));

    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        (mapaAlvos.get(e.target) || []).forEach((n) => {
          n.classList.add('visto');
          if (n.classList.contains('serv')) setTimeout(() => n.classList.add('solto'), 1200);
        });
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    mapaAlvos.forEach((_, n) => io.observe(n));

    // pausa animações contínuas fora da tela
    const pausa = new IntersectionObserver((entradas) => entradas.forEach((e) => e.target.classList.toggle('fora', !e.isIntersecting)), { rootMargin: '120px' });
    $$('.hero, .emergencia, .final, .mapa, .selo').forEach((n) => pausa.observe(n));

    // em telas de toque, as microinterações acontecem quando o bloco está no centro
    if (!ponteiroFino.matches) {
      const centro = new IntersectionObserver((entradas) => entradas.forEach((e) => e.target.classList.toggle('ativo', e.isIntersecting)), { rootMargin: '-35% 0px -35% 0px' });
      $$('.serv').forEach((n) => centro.observe(n));
    }
  }

  /* ---------- hero: mostrador 24h, parallax, partículas ---------- */
  function iniciarMostrador() {
    const svg = $('#mostrador');
    if (!svg) return;
    const novo = (tag, attrs, texto) => {
      const n = document.createElementNS(SVGNS, tag);
      for (const k in attrs) n.setAttribute(k, attrs[k]);
      if (texto != null) n.textContent = texto;
      svg.append(n);
      return n;
    };
    const ponto = (a, r) => [300 + Math.sin(a) * r, 300 - Math.cos(a) * r];
    const tiques = [];
    for (let h = 0; h < 24; h++) {
      const a = (h / 24) * Math.PI * 2;
      const [x1, y1] = ponto(a, h % 6 === 0 ? 262 : 268), [x2, y2] = ponto(a, 288);
      tiques.push(novo('line', { x1, y1, x2, y2, class: h % 6 === 0 ? 'tique tique--m' : 'tique' }));
      if (h % 6 === 0) { const [x, y] = ponto(a, 240); novo('text', { x, y }, `${h}h`); }
    }
    if (CFG.atendimento24h === false) return;
    const saida = $('[data-hora]');
    const atualizar = () => {
      const d = new Date();
      tiques.forEach((t, h) => t.classList.toggle('tique--agora', h === d.getHours()));
      if (saida) saida.textContent = `Agora são ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
    atualizar();
    setInterval(atualizar, 30000);
  }

  function iniciarParallaxHero() {
    if (!ponteiroFino.matches || reduzido.matches || leve) return;
    const hero = $('#inicio'), cena = $('.palco__cena');
    const camadas = $$('.camada', cena).map((n) => [n, parseFloat(n.dataset.z)]);
    let ax = 0, ay = 0, x = 0, y = 0, rodando = false;
    const quadro = () => {
      x += (ax - x) * 0.07;
      y += (ay - y) * 0.07;
      cena.style.setProperty('--ry', `${x * 9}deg`);
      cena.style.setProperty('--rx', `${y * -7}deg`);
      camadas.forEach(([n, z]) => { n.style.setProperty('--px', `${x * z * 22}px`); n.style.setProperty('--py', `${y * z * 18}px`); });
      if (Math.abs(ax - x) + Math.abs(ay - y) > 0.002) requestAnimationFrame(quadro); else rodando = false;
    };
    const mover = () => { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } };
    hero.addEventListener('pointermove', (e) => {
      ax = (e.clientX / innerWidth - 0.5) * 2;
      ay = (e.clientY / innerHeight - 0.5) * 2;
      mover();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { ax = 0; ay = 0; mover(); });
  }

  function iniciarParticulas() {
    const c = $('#particulas');
    if (!c || reduzido.matches || leve) return;
    const ctx = c.getContext('2d');
    let w = 0, h = 0, visivel = true, id = 0;
    const qtd = innerWidth < 700 ? 18 : 36;
    const p = Array.from({ length: qtd }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.5, v: Math.random() * 0.00045 + 0.00012, f: Math.random() * 6.28 }));
    const medir = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * d; c.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const quadro = (t) => {
      ctx.clearRect(0, 0, w, h);
      const claro = html.getAttribute('data-theme') === 'light';
      ctx.fillStyle = claro ? '#9a7400' : '#ffd24a';
      p.forEach((q) => {
        q.y -= q.v; if (q.y < -0.02) { q.y = 1.02; q.x = Math.random(); }
        const x = (0.4 + q.x * 0.6) * w + Math.sin(t / 1900 + q.f) * 12;
        ctx.globalAlpha = (0.25 + 0.55 * Math.abs(Math.sin(t / 900 + q.f))) * (claro ? 0.6 : 1);
        ctx.beginPath(); ctx.arc(x, q.y * h, q.r, 0, 6.283); ctx.fill();
      });
      if (visivel && !document.hidden) id = requestAnimationFrame(quadro);
    };
    const retomar = () => { cancelAnimationFrame(id); if (visivel && !document.hidden) id = requestAnimationFrame(quadro); };
    medir();
    aoRedimensionar.push(medir);
    new IntersectionObserver(([e]) => { visivel = e.isIntersecting; retomar(); }).observe(c);
    document.addEventListener('visibilitychange', retomar);
  }

  /* ---------- botões magnéticos e profundidade nos blocos ---------- */
  function iniciarPonteiro() {
    if (!ponteiroFino.matches || reduzido.matches) return;
    $$('[data-magnetico]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.16}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      b.addEventListener('pointerleave', () => (b.style.transform = ''));
    });
    $$('.serv').forEach((s) => {
      s.addEventListener('pointermove', (e) => {
        const r = s.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        s.style.setProperty('--mx', `${x * 100}%`);
        s.style.setProperty('--my', `${y * 100}%`);
        const forca = r.width > 700 ? 2 : 4;
        s.style.setProperty('--tx', `${(0.5 - y) * forca}deg`);
        s.style.setProperty('--ty', `${(x - 0.5) * forca}deg`);
      });
      s.addEventListener('pointerleave', () => { s.style.setProperty('--tx', '0deg'); s.style.setProperty('--ty', '0deg'); });
    });
  }

  /* ---------- engrenagens e cadeados em SVG ---------- */
  function engrenagem(dentes) {
    const R = 100, r = 86, passo = (Math.PI * 2) / dentes;
    let d = '';
    for (let i = 0; i < dentes; i++) {
      const a = i * passo;
      [[a, r], [a + passo * 0.18, R], [a + passo * 0.46, R], [a + passo * 0.64, r]].forEach(([ang, raio], k) => {
        d += `${i === 0 && k === 0 ? 'M' : 'L'}${(Math.cos(ang) * raio).toFixed(1)} ${(Math.sin(ang) * raio).toFixed(1)}`;
      });
    }
    d += 'Z M62 0a62 62 0 1 0-124 0 62 62 0 1 0 124 0Z';
    let raios = '';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      raios += `<rect x="-7" y="-66" width="14" height="48" transform="rotate(${(a * 180) / Math.PI})"/>`;
    }
    return `<svg viewBox="-104 -104 208 208" fill="currentColor"><path fill-rule="evenodd" d="${d}"/>${raios}<path fill-rule="evenodd" d="M24 0a24 24 0 1 0-48 0 24 24 0 1 0 48 0ZM9 0a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z"/></svg>`;
  }
  const svgCadeado = '<svg viewBox="0 0 26 32" aria-hidden="true"><path class="haste" d="M6 15V9a7 7 0 0 1 14 0v6"/><path class="corpo" fill-rule="evenodd" d="M1 14h24v14l-4 4H1zM13 18.500a3 3 0 0 0-1.600 5.500L10.500 28h5l-.9-4a3 3 0 0 0-1.600-5.500z"/></svg>';

  /* ---------- scroll storytelling ---------- */
  function iniciarHistoria() {
    const secao = $('#historia');
    if (!secao) return;
    const engr = $$('[data-engrenagem]', secao);
    engr.forEach((g) => (g.innerHTML = engrenagem(+g.dataset.dentes)));
    const cads = $$('[data-cad]', secao);
    cads.forEach((c) => (c.innerHTML = svgCadeado));
    const conceitos = $$('[data-conceito]', secao);
    const canvas = $('#sequencia'), ctx = canvas.getContext('2d');
    const moldura = canvas.parentElement, trilho = $('#trilho');
    const TOTAL = 36, COL = 6;
    let folha = null, carregando = false, quadroAtual = -1, alvoQuadro = 8;

    const desenhar = (n) => {
      if (!folha || n === quadroAtual) return;
      quadroAtual = n;
      const fw = folha.naturalWidth / COL, fh = folha.naturalHeight / COL;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(folha, (n % COL) * fw, Math.floor(n / COL) * fh, fw, fh, 0, 0, canvas.width, canvas.height);
    };
    const carregar = () => {
      if (carregando) return;
      carregando = true;
      const img = new Image();
      const pequena = innerWidth * Math.min(devicePixelRatio || 1, 2) < 1100 || leve;
      img.onload = () => { folha = img; quadroAtual = -1; desenhar(alvoQuadro); };
      img.src = `assets/images/chave-sequencia${pequena ? '-sm' : ''}.webp`;
    };
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { carregar(); o.disconnect(); } }, { rootMargin: '900px' }).observe(secao);

    if (reduzido.matches) {
      conceitos.forEach((c) => c.classList.add('atual'));
      return;
    }

    aoRolar.push((y, vh) => {
      const r = secao.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const p = clamp(-r.top / (r.height - vh));
      const idx = Math.min(2, Math.floor(p * 3));
      conceitos.forEach((c, i) => c.classList.toggle('atual', i === idx));
      cads.forEach((c, i) => c.classList.toggle('aberto', p > i / 3 + 0.16));
      trilho.style.transform = `scaleX(${p})`;
      alvoQuadro = Math.round(p * (TOTAL - 1));
      desenhar(alvoQuadro);
      // travessia: entra pela esquerda, passa pelo centro e sai pela direita
      const entrada = clamp((vh - r.top) / vh);
      const x = (p - 0.5) * innerWidth * 0.34 - (1 - entrada) * innerWidth * 0.5;
      const dy = Math.sin(p * Math.PI * 2) * vh * 0.035;
      const escala = 0.86 + Math.sin(p * Math.PI) * 0.18;
      moldura.style.transform = `translate3d(${x}px, ${dy}px, 0) rotate(${(0.5 - p) * 14}deg) scale(${escala})`;
      engr.forEach((g) => (g.style.transform = `rotate(${p * 150 * parseFloat(g.dataset.engrenagem)}deg)`));
    });
  }

  /* ---------- linha em forma de chave (como funciona) ---------- */
  function iniciarPassos() {
    const area = $('#passos');
    if (!area) return;
    const svg = $('#linha-chave'), base = $('.base', svg), traco = $('.traco-ambar', svg);
    const itens = $$('li', area);
    let total = 0, marcos = [];

    const montar = () => {
      const ra = area.getBoundingClientRect();
      const nos = $$('.passos__no', area).map((n) => {
        const r = n.getBoundingClientRect();
        // usa offsets para ignorar o scale do estado "ligado"
        return [r.left - ra.left + r.width / 2, r.top - ra.top + r.height / 2];
      });
      if (nos.length < 3) return;
      const vertical = Math.abs(nos[0][0] - nos[1][0]) < 5;
      // "u" avança ao longo da chave, "v" é a largura da lâmina
      const P = vertical ? (u, v) => `${(nos[0][0] + v).toFixed(1)} ${u.toFixed(1)}` : (u, v) => `${u.toFixed(1)} ${(nos[0][1] + v).toFixed(1)}`;
      const u = nos.map((n) => (vertical ? n[1] : n[0]));
      const R = vertical ? 45 : 62;
      const S = vertical ? 1 : 1;
      let d = `M${P(u[0] + R, 0)}`;
      // arco da chave (octógono)
      const k = R * 0.42;
      [[R, k], [k, R], [-k, R], [-R, k], [-R, -k], [-k, -R], [k, -R], [R, -k], [R, 0]].forEach(([a, b]) => (d += `L${P(u[0] + a, b * S)}`));
      const dente = (a, b, alturas) => {
        const vao = b - a;
        alturas.forEach(([t, h]) => (d += `L${P(a + vao * t, h * (vertical ? 0.55 : 1))}`));
      };
      dente(u[0] + R, u[1], [[0.2, 0], [0.28, 38], [0.4, 38], [0.48, 12], [0.58, 46], [0.68, 0]]);
      d += `L${P(u[1], 0)}`;
      dente(u[1], u[2], [[0.34, 0], [0.42, 28], [0.5, 8], [0.6, 40], [0.72, 40], [0.8, 0]]);
      d += `L${P(u[2], 0)}`;
      const fim = vertical ? Math.min(ra.height, u[2] + 120) : Math.min(ra.width, u[2] + Math.max(120, (ra.width - u[2]) * 0.75));
      d += `L${P(fim - 26, 0)}L${P(fim, 22 * (vertical ? 0.55 : 1))}L${P(fim - 22, 44 * (vertical ? 0.55 : 1))}L${P(fim - 90, 44 * (vertical ? 0.55 : 1))}`;

      svg.setAttribute('viewBox', `0 0 ${ra.width} ${ra.height}`);
      base.setAttribute('d', d);
      traco.setAttribute('d', d);
      total = traco.getTotalLength();
      traco.style.strokeDasharray = total;
      // em que ponto do traço cada etapa é alcançada
      marcos = [0.02];
      for (let n = 1; n < 3; n++) {
        let l = R * 6;
        for (; l < total; l += 4) { const pt = traco.getPointAtLength(l); if ((vertical ? pt.y : pt.x) >= u[n] - 20) break; }
        marcos.push(l / total);
      }
      atualizar(scrollY, innerHeight);
    };

    const atualizar = (y, vh) => {
      if (!total) return;
      const r = area.getBoundingClientRect();
      const p = reduzido.matches ? 1 : clamp((vh * 0.82 - r.top) / (r.height + vh * 0.22));
      traco.style.strokeDashoffset = total * (1 - p);
      itens.forEach((li, i) => li.classList.toggle('ligado', p >= marcos[i]));
    };
    aoRolar.push(atualizar);
    aoRedimensionar.push(montar);
    montar();
    if (document.fonts) document.fonts.ready.then(montar);
  }

  /* ---------- parallax de rolagem ---------- */
  function iniciarParallaxRolagem() {
    if (reduzido.matches || leve) return;
    const alvos = $$('[data-parallax]');
    aoRolar.push((y, vh) => {
      alvos.forEach((n) => {
        const r = n.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        n.style.setProperty('--py', `${((r.top + r.height / 2 - vh / 2) * parseFloat(n.dataset.parallax)).toFixed(1)}px`);
      });
    });
  }

  /* ---------- avaliações ---------- */
  function iniciarAvaliacoes() {
    const trilho = $('#carrossel'), ant = $('#ant'), prox = $('#prox');
    const reais = (CFG.avaliacoes || []).filter((a) => a && a.nome && a.texto);
    if (reais.length) {
      trilho.replaceChildren(...reais.map((a) => {
        const nota = clamp(Math.round(a.nota || 5), 1, 5);
        const estrelas = el('div', { class: 'etiqueta__estrelas', role: 'img', 'aria-label': `Nota ${nota} de 5` });
        for (let i = 0; i < nota; i++) estrelas.append(icone('i-estrela'));
        const autor = el('p', { class: 'etiqueta__autor' }, el('strong', {}, a.nome), el('span', {}, a.data || ''));
        if (a.link) autor.append(' ', el('a', { href: a.link, target: '_blank', rel: 'noopener' }, 'Ver no Google'));
        return el('li', { class: 'etiqueta' }, estrelas, el('p', { class: 'etiqueta__texto' }, a.texto), autor);
      }));
      $('#aval-aviso').textContent = 'Avaliações publicadas por clientes no Google.';
    }

    const passo = () => { const c = trilho.firstElementChild; return c ? c.offsetWidth + parseFloat(getComputedStyle(trilho).columnGap || 24) : 300; };
    const suave = () => (reduzido.matches ? 'auto' : 'smooth');
    const mover = (dir) => trilho.scrollBy({ left: dir * passo(), behavior: suave() });
    const estado = () => {
      ant.disabled = trilho.scrollLeft < 8;
      prox.disabled = trilho.scrollLeft > trilho.scrollWidth - trilho.clientWidth - 8;
      const semRolagem = trilho.scrollWidth <= trilho.clientWidth + 8;
      ant.parentElement.hidden = semRolagem;
    };
    ant.addEventListener('click', () => mover(-1));
    prox.addEventListener('click', () => mover(1));
    trilho.addEventListener('scroll', estado, { passive: true });
    trilho.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); mover(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); mover(-1); }
    });
    // arrastar com o mouse (no toque, a rolagem nativa já responde ao gesto)
    let x0 = null, s0 = 0;
    trilho.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.target.closest('a')) return; x0 = e.clientX; s0 = trilho.scrollLeft; trilho.classList.add('arrastando'); trilho.setPointerCapture(e.pointerId); });
    trilho.addEventListener('pointermove', (e) => { if (x0 !== null) trilho.scrollLeft = s0 - (e.clientX - x0); });
    const soltar = () => { x0 = null; trilho.classList.remove('arrastando'); };
    trilho.addEventListener('pointerup', soltar);
    trilho.addEventListener('pointercancel', soltar);
    aoRedimensionar.push(estado);
    estado();
  }

  /* ---------- FAQ ---------- */
  function iniciarFAQ() {
    const caixa = $('#faq');
    let itens = CFG.faq;
    if (!Array.isArray(itens) || !itens.length) itens = $$('details', caixa).map((d) => ({ p: $('summary', d).textContent, r: $('p', d).textContent }));

    caixa.replaceChildren(...itens.map((item, i) => {
      const cad = el('span', { class: 'cad', 'aria-hidden': 'true' });
      cad.innerHTML = svgCadeado;
      const botao = el('button', { class: 'faq__botao', type: 'button', id: `p${i}`, 'aria-expanded': 'false', 'aria-controls': `r${i}` }, el('span', {}, preencher(item.p)), cad);
      const painel = el('div', { class: 'faq__painel', id: `r${i}`, role: 'region', 'aria-labelledby': `p${i}` }, el('div', {}, el('p', {}, preencher(item.r))));
      const bloco = el('div', { class: 'faq__item' }, el('h3', {}, botao), painel);
      botao.addEventListener('click', () => {
        const abrir = botao.getAttribute('aria-expanded') !== 'true';
        botao.setAttribute('aria-expanded', abrir);
        bloco.classList.toggle('aberto', abrir);
      });
      return bloco;
    }));
  }

  /* ---------- mapa ilustrativo ---------- */
  function iniciarMapa() {
    const svg = $('#mapa');
    if (!svg) return;
    let s = '<g transform="rotate(-14 320 280)">';
    const larguras = [86, 64, 104, 70, 92, 60, 110, 78, 88, 72];
    const alturas = [70, 92, 58, 84, 66, 96, 62, 80, 74];
    let y = -80, j = 0;
    while (y < 660) {
      let x = -90, i = j % 3;
      const h = alturas[j % alturas.length];
      while (x < 740) {
        const w = larguras[i % larguras.length];
        s += `<rect class="quadra" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
        x += w + 9; i++;
      }
      y += h + 9; j++;
    }
    s += '<path class="via" d="M-90 197H740M-90 441H740M214-90V660M492-90V660"/></g>';
    s += '<path class="rio" d="M-20 430C90 380 150 500 270 470S450 350 540 400s90 30 130 10"/>';
    s += '<circle class="area" cx="320" cy="280" r="196"/><circle class="raio" cx="320" cy="280" r="110"/><circle class="raio" cx="320" cy="280" r="196"/><circle class="raio" cx="320" cy="280" r="268"/>';
    s += '<circle class="pulso" cx="320" cy="280" r="196"/>';
    s += '<path class="rota" d="M92 478 150 372 258 345 320 292"/>';
    s += '<path class="pino" d="M320 292c-6-7-38-34-38-62a38 38 0 0 1 76 0c0 28-32 55-38 62z"/><path class="pino-furo" d="M320 213a12 12 0 0 1 6 22l5 22h-22l5-22a12 12 0 0 1 6-22z"/>';
    svg.innerHTML = s;
  }

  /* ---------- laço de rolagem único ---------- */
  function iniciarRolagem() {
    let pendente = false;
    const executar = () => { pendente = false; const y = scrollY, vh = innerHeight; aoRolar.forEach((f) => f(y, vh)); };
    const pedir = () => { if (!pendente) { pendente = true; requestAnimationFrame(executar); } };
    addEventListener('scroll', pedir, { passive: true });
    let t;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { aoRedimensionar.forEach((f) => f()); pedir(); }, 150); }, { passive: true });
    // detecta mudanças de altura (fontes, imagens, FAQ)
    if ('ResizeObserver' in window) new ResizeObserver(pedir).observe(document.body);
    executar();
  }

  /* ---------- início ---------- */
  const passosInicio = [aplicarConteudo, aplicarSEO, iniciarTema, iniciarAbertura, iniciarContatos, iniciarFAQ, iniciarMapa,
    iniciarRevelacoes, iniciarCabecalho, iniciarMenu, iniciarMostrador, iniciarParallaxHero, iniciarParticulas,
    iniciarPonteiro, iniciarHistoria, iniciarPassos, iniciarParallaxRolagem, iniciarAvaliacoes, iniciarRolagem];
  // um módulo com erro não derruba os demais
  passosInicio.forEach((f) => { try { f(); } catch (e) { console.error(`[site] ${f.name}:`, e); } });
})();
