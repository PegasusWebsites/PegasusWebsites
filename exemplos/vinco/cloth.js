/* VINCO · microfibra iluminada. A malha calcula o relevo e o canvas desenha
   os fios e a bainha na resolução de exibição, sem carregar uma foto extra. */
(function () {
  "use strict";

  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => n * n * (3 - 2 * n);
  function canvas(w, h) {
    const el = document.createElement("canvas");
    el.width = w;
    el.height = h;
    return el;
  }

  // Pequenos tufos orientados sobre uma trama irregular, em um ladrilho reutilizável.
  function microfiber() {
    const tile = canvas(192, 192);
    const ctx = tile.getContext("2d");
    let seed = 1027;
    function random() {
      seed = Math.imul(1664525, seed) + 1013904223 | 0;
      return (seed >>> 0) / 4294967296;
    }
    ctx.fillStyle = "#888";
    ctx.fillRect(0, 0, 192, 192);
    for (let j = 0; j < 96; j++) {
      for (let i = 0; i < 96; i++) {
        const x = (i * 2 + j % 2 + random()) % 192;
        const y = j * 2 + random() * 1.5;
        const v = random();
        ctx.fillStyle = v > 0.5 ? "rgba(255,255,255,.65)" : "rgba(0,0,0,.62)";
        ctx.fillRect(x, y, 0.7 + random(), 1 + random() * 1.7);
        ctx.fillStyle = v > 0.5 ? "rgba(0,0,0,.36)" : "rgba(255,255,255,.4)";
        ctx.fillRect(x + 0.8, y - 0.6, 1.2, 1.2);
      }
    }
    return tile;
  }

  // Desenho da mesma assinatura vetorial do cabeçalho, para bordar na superfície.
  function embroidery() {
    const mark = canvas(816, 160);
    const c = mark.getContext("2d");
    c.scale(4, 4);
    c.fillStyle = c.strokeStyle = "#f4f2e9";
    c.fill(new Path2D("M0 0H11.4L23 29 34.6 0H46L28.4 40H17.6ZM52 0h10v40H52ZM68 40V0h9.6l18.9 25V0H106v40h-9.6L77.6 15v25Z"));
    c.lineWidth = 10;
    c.stroke(new Path2D("M149 12.5C145 7.2 139 5 132 5c-9.5 0-15 6.5-15 15s5.5 15 15 15c7 0 13-2.2 17-7.5"));
    c.beginPath();
    c.ellipse(182, 20, 17, 15, 0, 0, Math.PI * 2);
    c.stroke();
    c.globalCompositeOperation = "destination-out";
    c.lineWidth = 1.9;
    c.stroke(new Path2D("M2 19.4L25 10.8"));
    return mark;
  }

  function fabric(screen, w, h) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1900000 / (w * h)));
    screen.width = Math.round(w * ratio);
    screen.height = Math.round(h * ratio);
    const ctx = screen.getContext("2d");
    ctx.scale(screen.width / w, screen.height / h);
    const yarn = ctx.createPattern(microfiber(), "repeat");
    const logo = embroidery();
    const cols = Math.min(328, Math.max(124, Math.ceil(w / 4)));
    const rows = Math.min(244, Math.ceil(h / w * cols));
    const light = canvas(cols, rows);
    const grid = light.getContext("2d");
    const pixels = grid.createImageData(cols, rows);
    const height = new Float32Array(cols * rows);
    const unit = Math.min(w, h);
    const seam = Math.max(10, Math.min(20, unit * 0.023));

    // Perfis das dobras: origem, inclinação, largura, relevo e curvatura.
    const folds = [
      [-.09, .28, .11, .075, .09], [.08, -.10, .034, .021, -.018],
      [.12, .42, .069, .058, -.064], [.20, .38, .025, .015, -.047],
      [.35, -.27, .042, .025, .034], [.43, .17, .109, .046, .038],
      [.59, -.13, .032, .021, .043], [.67, -.34, .095, .067, .026],
      [.75, .14, .055, .032, -.046], [.87, -.42, .036, .029, .052],
      [.96, -.10, .108, .081, .047], [1.09, -.32, .049, .036, -.021]
    ];
    function shade(pull, travel, lean) {
      height.fill(0);
      // As saliências convergem para a mão. A inércia desloca as dobras mais distantes.
      for (let j = 0; j < rows; j++) {
        const v = (j / rows - travel - .5) * Math.min(h / w, 1.25);
        const base = j * cols;
        for (let k = 0; k < folds.length; k++) {
          const f = folds[k];
          const phase = k * 2.42 + pull * 2.3 + v * 5;
          const ridge = f[0] + v * f[1] + f[4] * Math.sin(phase) * (.55 + pull * .35)
            + lean * (.68 - f[0]) * (.28 + .36 * v) + travel * .076;
          const width = f[2] * (1 + .32 * Math.cos(phase * .82) - .18 * lean);
          const amp = f[3] * (.7 + .37 * Math.sin(phase * .61) + .18 * lean);
          const lo = Math.max(0, Math.floor((ridge - width * 3) * cols));
          const hi = Math.min(cols, Math.ceil((ridge + width * 3) * cols));
          for (let i = lo; i < hi; i++) {
            const u = (i / cols - ridge) / width;
            const falloff = 1 + u * u;
            height[base + i] += amp / (falloff * falloff);
          }
        }
      }
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i;
          const dx = (height[k + (i < cols - 1 ? 1 : 0)] - height[k - (i ? 1 : 0)]) * cols * .5;
          const dy = (height[k + (j < rows - 1 ? cols : 0)] - height[k - (j ? cols : 0)]) * rows * w / h * .5;
          const norm = Math.sqrt(1 + dx * dx + dy * dy);
          const diffuse = clamp((.41 + dx * .77 + dy * .45) / norm);
          let sheen = clamp((.86 + dx * .47 + dy * .19) / norm);
          sheen *= sheen;
          sheen *= sheen;
          sheen *= sheen;
          const x = i / cols - .4, y = j / rows - .3;
          const value = 7 + (35 * diffuse + 29 * sheen * sheen + 90 * height[k]) * (1 - .6 * x*x - .42 * y*y);
          const pos = k * 4;
          pixels.data[pos] = value * .81;
          pixels.data[pos+1] = value * .99;
          pixels.data[pos+2] = value * 1.09;
          pixels.data[pos+3] = 255;
        }
      }
      grid.putImageData(pixels, 0, 0);
    }

    function stitchLogo(travel, lean) {
      const width = Math.min(w * .46, Math.max(220, unit * .36));
      const cy = h * (.49 + travel);
      if (cy > h + width * .24) return;
      const left = w * (.5 + travel * .076) - width / 2;
      const strip = width / 136;
      const row = Math.floor(clamp(cy / h) * (rows - 1)) * cols;
      ctx.save();
      for (let i = 0; i < 136; i++) {
        const x = Math.round((left + i * strip) * ratio) / ratio;
        const end = Math.round((left + (i+1) * strip) * ratio) / ratio;
        const n = row + Math.floor(x / w * (cols-1));
        const z = height[n] || 0;
        const y = cy - width * .098 - z * unit * .105 + (x - w/2) * lean * .09;
        ctx.globalAlpha = .72 + (pixels.data[n*4 + 1] || 0) / 280;
        ctx.drawImage(logo, i * 6, 0, 6, 160, x, y, end - x, width * .196);
      }
      ctx.restore();
    }

    return function paint(t) {
      const pull = ease(clamp(t * 1.4));
      const travel = ease(clamp((t - .085) / .915)) * 1.27;
      const lean = Math.sin(travel / 1.27 * Math.PI);
      shade(pull, travel, lean);
      // Um canto puxa primeiro. A curvatura e o atraso diminuem ao sair da tela.
      function edge(u) {
        const lag = .26 * (u - .52) + .086 * Math.sin(u * 5 - pull * 2.8)
          - .074 * Math.cos(u * 7.4 - pull * 2.2);
        const ripple = .027 * Math.sin(u * 15 - 5 * pull) + .013 * Math.cos(u * 27 + 5 * lean);
        return (travel - .09) * h + lean * lag * Math.min(w, h * 1.2) + unit * ripple;
      }
      const hem = new Path2D();
      hem.moveTo(-40, edge(-40/w));
      for (let x = -36; x <= w + 40; x += 4) hem.lineTo(x, edge(x/w));
      const sheet = new Path2D(hem);
      sheet.lineTo(w+40, h+80);
      sheet.lineTo(-40, h+80);
      sheet.closePath();
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.strokeStyle = "#080b0c";
      ctx.lineWidth = 22;
      ctx.shadowColor = "rgba(0,0,0,.84)";
      ctx.shadowBlur = (12 + lean * 18) * ratio;
      ctx.shadowOffsetY = -18 * ratio;
      ctx.translate(0, 12);
      ctx.stroke(hem);
      ctx.restore();
      ctx.save();
      ctx.clip(sheet);
      ctx.drawImage(light, 0, 0, w, h);
      stitchLogo(travel, lean);

      ctx.lineJoin = "round";
      function band(offset, size, color, dash) {
        ctx.save();
        ctx.translate(0, offset * seam);
        ctx.lineWidth = size * seam;
        ctx.strokeStyle = color;
        if (dash) {
          ctx.setLineDash(dash);
          ctx.lineDashOffset = -travel * w * .076;
        }
        ctx.stroke(hem);
        ctx.restore();
      }
      band(.58, 1.75, "rgba(0,0,0,.23)");
      band(.43, 1.35, "#0e1316");
      band(.49, .84, "#384246");
      band(.56, .78, "#20272b");
      band(.22, .29, "#c84e28");
      band(.16, .095, "#ff9668");
      band(.21, .29, "rgba(72,20,10,.55)", [.6, 1.8]);
      band(.77, .087, "#c7b6a1", [3.5, 2.6]);
      band(1.13, .065, "rgba(182,208,213,.28)");
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = .46;
      ctx.translate(Math.round(w * travel * .076), Math.round(h * travel));
      ctx.fillStyle = yarn;
      ctx.fillRect(-w, -2*h, w*2, h*3);
      ctx.restore();
    };
  }

  const screen = document.querySelector(".site-wipe");
  const replay = document.querySelector(".replay");
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 1420;
  let raf, guard, running = false;

  function finish() {
    running = false;
    cancelAnimationFrame(raf);
    clearTimeout(guard);
    root.classList.remove("wiping");
    screen.width = screen.height = 0;
  }
  function stop() {
    if (running) finish();
    document.dispatchEvent(new Event("vinco:stop"));
  }
  function play() {
    if (running || reduce.matches || document.hidden) return;
    running = true;
    root.classList.add("wiping");
    guard = setTimeout(finish, duration + 350);
    const paint = fabric(screen, innerWidth, innerHeight);
    let start, shone = false;
    function tick(now) {
      if (!running) return;
      if (start === undefined) start = now;
      const t = (now - start) / duration;
      if (!shone && t > .57) {
        shone = true;
        document.dispatchEvent(new Event("vinco:shine"));
      }
      if (t >= 1) { finish(); return; }
      paint(t);
      raf = requestAnimationFrame(tick);
    }
    paint(0);
    raf = requestAnimationFrame(tick);
  }

  if (!screen || !window.Path2D || !screen.getContext("2d")) {
    root.classList.remove("wiping");
    return;
  }
  replay.hidden = reduce.matches;
  replay.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    play();
  });
  for (const type of ["pointerdown", "wheel", "keydown", "touchstart", "pagehide", "orientationchange"]) {
    window.addEventListener(type, stop, { passive: true });
  }
  window.addEventListener("scroll", () => { if (running && window.scrollY > 1) stop(); }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  reduce.addEventListener("change", () => {
    replay.hidden = reduce.matches;
    stop();
  });
  if (root.classList.contains("wiping") && !window.scrollY && !document.hidden && performance.now() < 1700) play();
  else finish();
})();
