/* NOVA Motors: o carro em 3D da abertura.
   Uma malha leve do Compass, medida nas duas fotos dele, é pintada com essas mesmas fotos. Ele desce girando,
   e no fim do giro a câmera é a da foto: o desenho coincide com ela e a página assume dali.
   NOVA_QUEDA(tela, fotos, malha) recebe a promessa das fotos [frente, traseira]. Entrega null sem WebGL e falha se o
   navegador não deixar ler as fotos, o que acontece com a página aberta do disco. Quem chama está em js/motion.js. */
(() => {
'use strict';
const DESCE = 2100, ASSENTA = 640; // milissegundos: descida até o chão e tempo da suspensão
const GIRO = 560 * Math.PI / 180, CENTRO = 1.318, RODAS = [0, 2.636], RAIO = .347;
const FAROL = [[3.36, .56, .9], [3.36, -.56, .9]], LANTERNA = [[-.62, .66, 1.05], [-.62, -.66, 1.05]];
const mistura = (a, b, t) => a + (b - a) * t, limite = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (a, b, v) => { const t = limite((v - a) / (b - a)); return t * t * (3 - 2 * t); };

const CARRO_V = `
attribute vec3 p;attribute vec3 n;attribute vec4 w;
uniform mat4 tela,mundo;uniform mat4 fotoF,fotoT;uniform float lado,corpo;
varying vec3 vf,vt,vfe,vte,vn,vp;varying vec4 vw;
void main(){
  vec3 q=vec3(p.x,p.y*lado,p.z);vec4 r=vec4(q,1.),e=vec4(q.x,-q.y,q.z,1.);
  vf=(fotoF*r).xyw;vt=(fotoT*r).xyw;vfe=(fotoF*e).xyw;vte=(fotoT*e).xyw;
  vw=lado>0.?w:w.zwxy;
  vec4 m=mundo*vec4(q.x,q.y,q.z+corpo,1.);
  vn=mat3(mundo[0].xyz,mundo[1].xyz,mundo[2].xyz)*vec3(n.x,n.y*lado,n.z);vp=m.xyz;
  gl_Position=tela*m;
}`;
const CARRO_F = `
precision highp float;
uniform sampler2D frente,tras;uniform vec4 vista;uniform vec3 olho;uniform float fim,luz,estudio;
varying vec3 vf,vt,vfe,vte,vn,vp;varying vec4 vw;
void main(){
  vec4 w=vw*vista;w.zw*=1.-.97*smoothstep(.12,.45,max(vw.x,vw.y)); // o espelho da foto só entra onde a foto não alcança
  float s=dot(w,vec4(1.)),t=dot(vw,vec4(1.));
  vec4 a=texture2D(frente,vf.xy/vf.z),b=texture2D(tras,vt.xy/vt.z),c=texture2D(frente,vfe.xy/vfe.z),d=texture2D(tras,vte.xy/vte.z);
  vec4 o=(a*w.x+b*w.y+c*w.z+d*w.w)/max(s,1e-4);
  vec3 cor=mix(vec3(.028,.028,.031),o.rgb/max(o.a,.25),smoothstep(.0,.06,t));
  vec3 N=normalize(vn),V=normalize(olho-vp),R=reflect(-V,N);
  float claro=.16+dot(cor,vec3(.3,.59,.11));
  // Três luminárias paradas no estúdio: os reflexos correm pela lataria enquanto o carro gira.
  float teto=smoothstep(.5,.68,R.z)*(1.-smoothstep(.8,.97,R.z));
  float tuboA=exp(-pow((R.x*.45+R.y*.89-.62)/.13,2.))*smoothstep(-.25,.15,R.z);
  float tuboB=exp(-pow((R.x*.95-R.y*.3-.5)/.11,2.))*smoothstep(-.25,.15,R.z);
  float borda=pow(1.-max(dot(N,V),0.),3.);
  float base=.3+.55*max(dot(N,normalize(vec3(.35,.55,.85))),0.)+.25*max(N.z,0.);
  vec3 brilho=vec3(.87,.91,1.)*(teto*.34+tuboA*.62+tuboB*.5+borda*.42)*claro;
  vec3 aceso=cor*base*1.12+brilho;aceso/=1.+max(aceso-.55,0.)*1.1; // segura o reflexo: a lataria clara não estoura em branco
  cor=mix(cor,aceso,estudio)*luz;
  float alfa=mix(1.,a.a,fim*step(.002,vw.x));
  gl_FragColor=vec4(cor*alfa,alfa);
}`;
// Chão: sombra do carro, clarão dos faróis no piso e a onda do pouso.
const CHAO_V = `attribute vec2 p;uniform mat4 tela;varying vec2 v;void main(){v=p;gl_Position=tela*vec4(p,0.,1.);}`;
const CHAO_F = `
precision highp float;
varying vec2 v;uniform vec2 lugar;uniform vec4 pose;uniform vec4 farol;uniform vec2 onda;uniform float sombra;
float caixa(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){
  vec2 q=v-lugar;q=vec2(q.x*pose.x+q.y*pose.y,-q.x*pose.y+q.y*pose.x);
  float d=caixa(q,vec2(2.02,.84),.34),m=.1+pose.z*.42;
  float s=sombra*(1.-smoothstep(-m*.9,m*1.5,d));
  float o=onda.y*exp(-pow((d-onda.x)/(.34+onda.x*.34),2.))*smoothstep(-.1,.3,d);
  float l=0.;
  for(int i=0;i<2;i++){vec2 f=q-vec2(2.05,i==0?.56:-.56);float x=f.x,y=abs(f.y)/(.16+max(x,0.)*.3);l+=smoothstep(.0,.9,x)*exp(-y*y*1.6)/(1.+x*x*.11);}
  l*=farol.x*(1.-smoothstep(4.,9.,length(q)));
  gl_FragColor=vec4(vec3(.87,.91,1.)*(o*.2+l*.3)*(1.-s),s);
}`;
// Luz e poeira: brilho redondo, facho, rastro e risco horizontal
const LUZ_V = `attribute vec4 p;attribute vec4 f;attribute vec4 c;varying vec4 vf,vc;void main(){vf=f;vc=c;gl_Position=p;}`;
const LUZ_F = `
precision highp float;varying vec4 vf,vc;
void main(){
  float a,x=vf.x,y=vf.y/max(vf.z,1e-4),k=vf.w;
  if(k<.5){float d=length(vf.xy);a=max(0.,1.-d);a=a*a*(.35+.65*exp(-d*d*9.));}
  else if(k<1.5){a=pow(1.-x,1.7)*exp(-y*y*3.2)*(1.-smoothstep(.8,1.,abs(y)));}
  else if(k<2.5){a=pow(1.-x,1.6)*(1.-y*y);}
  else if(k<3.5){float d=length(vf.xy);a=smoothstep(1.,0.,d);a*=a;}
  else{a=pow(max(0.,1.-abs(vf.x)),3.)*exp(-vf.y*vf.y*7.);}
  gl_FragColor=vec4(vc.rgb*a,vc.a*a);
}`;

const vezes = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) o[c * 4 + l] = a[l] * b[c * 4] + a[4 + l] * b[c * 4 + 1] + a[8 + l] * b[c * 4 + 2] + a[12 + l] * b[c * 4 + 3]; return o; };
const colunas = (a, b, c, d) => new Float32Array([a[0], b[0], c[0], d[0], a[1], b[1], c[1], d[1], a[2], b[2], c[2], d[2], a[3], b[3], c[3], d[3]]);
const levar = (m, [x, y, z]) => [0, 1, 2, 3].map(l => m[l] * x + m[4 + l] * y + m[8 + l] * z + m[12 + l]);

// A placa compila em paralelo: a página pede tudo de uma vez e só pergunta o resultado quando está pronto.
const pedir = (gl, v, f, nomes) => {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const e = gl.createShader(t); gl.shaderSource(e, s); gl.compileShader(e); gl.attachShader(p, e); });
  nomes.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return p;
};
async function programa(gl, p) {
  const x = gl.getExtension('KHR_parallel_shader_compile');
  while (x && !gl.isContextLost() && !gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 12));
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('WebGL: ' + (gl.getProgramInfoLog(p) || 'programa recusado'));
  const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
  return { p, u };
}
// Pneu e aro são um perfil girado em volta do eixo. Só a face de fora recebe a foto.
function rodas(meta) {
  const [y, aro] = meta.roda, perfil = [[.001, y - .03, 1], [aro * .55, y - .02, 1], [aro, y, 1], [aro + .043, y + .012, 1], [.334, y, 1], [.344, y - .026, .3], [.344, y - .172, 0], [.334, y - .198, 0], [.2, y - .2, 0], [.001, y - .2, 0]], N = 40, P = [], F = [];
  RODAS.forEach(cx => { const b = P.length;
    perfil.forEach(([r, yy, w], j) => { const a = perfil[Math.max(0, j - 1)], c = perfil[Math.min(perfil.length - 1, j + 1)], dr = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dr, dy); for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2; P.push([cx + r * Math.cos(t), yy, RAIO + r * Math.sin(t), -dy / l * Math.cos(t), dr / l, -dy / l * Math.sin(t), w]); } });
    for (let j = 0; j < perfil.length - 1; j++) for (let i = 0; i < N; i++) { const A = b + j * N + i, B = b + j * N + (i + 1) % N; F.push(A, B, A + N, B, B + N, A + N); } });
  return { P, F };
}

globalThis.NOVA_QUEDA = async function (tela, fotos, meta) {
  const gl = tela.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  if (!gl || !meta) return null;
  let carro, chao, luzes;
  const textura = (img, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); };
  const pedidos = [pedir(gl, CARRO_V, CARRO_F, ['p', 'n', 'w']), pedir(gl, CHAO_V, CHAO_F, ['p']), pedir(gl, LUZ_V, LUZ_F, ['p', 'f', 'c'])];
  (await fotos).forEach(textura); // do disco, o navegador recusa aqui
  try {
    [carro, chao, luzes] = await Promise.all(pedidos.map(p => programa(gl, p)));
  } catch (e) { console.info('Abertura sem 3D:', e.message); gl.getExtension('WEBGL_lose_context')?.loseContext(); return null; }

  /* ---------- Malha: carroceria e rodas em um só conjunto ---------- */
  const N = meta.pontos, bruto = Uint8Array.from(atob(meta.malha), c => c.charCodeAt(0)).buffer, pos = new Int16Array(bruto, 0, N * 3), nor = new Int8Array(bruto, N * 6, N * 3), pes = new Uint8Array(bruto, N * 9, N * 4), faces = new Uint16Array(bruto, N * 13 + (N & 1), meta.faces * 3);
  const R = rodas(meta), T = N + R.P.length, V = new Float32Array(T * 10), I = new Uint16Array(faces.length + R.F.length);
  for (let i = 0; i < N; i++) V.set([pos[i] / 1000, pos[N + i] / 1000, pos[N * 2 + i] / 1000, nor[i] / 127, nor[N + i] / 127, nor[N * 2 + i] / 127, pes[i] / 255, pes[N + i] / 255, pes[N * 2 + i] / 255, pes[N * 3 + i] / 255], i * 10);
  R.P.forEach((q, i) => V.set([q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[6], 0, 0], (N + i) * 10));
  I.set(faces); R.F.forEach((v, i) => { I[faces.length + i] = v + N; });
  const guarda = (tipo, d) => { const b = gl.createBuffer(); gl.bindBuffer(tipo, b); gl.bufferData(tipo, d, gl.STATIC_DRAW); return b; };
  const bV = guarda(gl.ARRAY_BUFFER, V), bI = guarda(gl.ELEMENT_ARRAY_BUFFER, I), bC = guarda(gl.ARRAY_BUFFER, new Float32Array([-26, -24, 14, -24, -26, 20, 14, 20])), bL = gl.createBuffer(), nCorpo = faces.length, nRodas = R.F.length;

  /* ---------- Câmera: a da foto da frente, encaixada no lugar do carro na página ---------- */
  const linha = (m, i) => m.slice(i * 4, i * 4 + 4), foto = (m, h) => { const u = linha(m, 0), v = linha(m, 1), w = linha(m, 2); return colunas(u.map(x => x / 1200), v.map(x => x / h), [0, 0, 0, 0], w); };
  const fotoF = foto(meta.frente, meta.alturas[0]), fotoT = foto(meta.tras, meta.alturas[1]), olho = meta.olho, azF = Math.atan2(olho[1], olho[0] - CENTRO), direita = [-Math.sin(azF), Math.cos(azF)]; // para onde é a direita da tela, no chão
  let olhar, W = 1, H = 1, esc = 1, dpr = 1, altura = 4, desvio = 0, estreita = 0, longe = 5.4, perto = 10.3;
  function mirar(caixa, larg, alt) { // caixa do carro na janela, em pixels
    W = larg; H = alt; const teto = (W < 761 ? 1.5e6 : 2.6e6), pede = Math.min(devicePixelRatio || 1, 2); dpr = Math.min(pede, Math.sqrt(teto / (W * H))) * medir.folga;
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); esc = caixa.width / 1200;
    const u = linha(meta.frente, 0), v = linha(meta.frente, 1), w = linha(meta.frente, 2), a = 3, b = 30;
    olhar = colunas(u.map((x, i) => 2 * esc / W * x + (2 * caixa.left / W - 1) * w[i]), v.map((x, i) => -2 * esc / H * x + (1 - 2 * caixa.top / H) * w[i]), w.map((x, i) => (b + a) / (b - a) * x - (i === 3 ? 2 * a * b / (b - a) : 0)), w);
  }
  function medir(ret) {
    // A página encaixa a foto em pixels inteiros, e o desenho tem de cair no mesmo lugar
    const k = devicePixelRatio || 1, px = v => Math.round(v * k) / k, caixa = { left: px(ret.left), top: px(ret.top), width: px(ret.left + ret.width) - px(ret.left) };
    mirar(caixa, tela.clientWidth || innerWidth, tela.clientHeight || innerHeight); // a barra de rolagem fica fora da conta
    // Desce pelo meio da janela, onde cabe inteiro de lado, e desliza até o lugar dele na página
    const meio = [0, 2].map(i => { const v = linha(meta.frente, i); return v[0] * CENTRO + v[2] * .8 + v[3]; });
    desvio = limite((W / 2 - caixa.left) / esc - meio[0] / meio[1], -420, 420);
    // Em tela estreita ele gira mais longe, para caber inteiro, e só no fim vem para perto e para o lado
    estreita = limite((caixa.width / W - .7) / .6); longe = mistura(5.4, 13, estreita);
    // Sobe até o carro inteiro ficar acima da janela
    for (altura = 1.5; altura < 14; altura += .1) { const m = vezes(olhar, matriz(pose(0))); if ([[0, .9], [0, -.9], [2.64, .9], [2.64, -.9]].every(([x, y]) => { const q = levar(m, [x, y, 0]); return q[1] / q[3] > 1.03; })) break; }
  }
  medir.folga = 1;

  /* ---------- Onde o carro está em cada instante ---------- */
  function pose(t) {
    const u = limite(t / DESCE), r = 1 - u, d = Math.max(0, t - DESCE) / 1000, mola = Math.exp(-6.2 * d);
    const f = longe * suave(0, mistura(.95, .6, estreita), r), giro = GIRO * r ** 2.1, z = altura * (.78 * r * r + .22 * r);
    const inclina = -.05 * r ** .7 + (d ? .011 * mola * Math.sin(12.4 * d) : 0), rola = .075 * r * Math.sin(u * 5.6);
    const corpo = .05 * suave(0, .25, r) * (d ? 0 : 1) - (d ? .07 * mola * Math.sin(13.2 * d) : 0) + (d ? 0 : .012 * (1 - suave(0, .25, r)));
    return { giro, z, inclina, rola, corpo, u, d, f, x: desvio * suave(0, mistura(.74, .5, estreita), r) * (perto + f) / 3370 };
  }
  const lugar = q => [CENTRO + q.x * direita[0] - q.f * Math.cos(azF), q.x * direita[1] - q.f * Math.sin(azF)]; // centro do carro no chão
  const matriz = q => { // gira e inclina em torno do centro do carro, depois sobe
    const cg = Math.cos(q.giro), sg = Math.sin(q.giro), ci = Math.cos(q.inclina), si = Math.sin(q.inclina), cr = Math.cos(q.rola), sr = Math.sin(q.rola), z0 = .5;
    const a = [cg * ci, sg * ci, -si], b = [cg * si * sr - sg * cr, sg * si * sr + cg * cr, ci * sr], c = [cg * si * cr + sg * sr, sg * si * cr - cg * sr, ci * cr];
    return new Float32Array([...a, 0, ...b, 0, ...c, 0, lugar(q)[0] - a[0] * CENTRO - c[0] * z0, lugar(q)[1] - a[1] * CENTRO - c[1] * z0, q.z + z0 - a[2] * CENTRO - c[2] * z0, 1]);
  };

  /* ---------- Luzes desenhadas por cima: tudo em uma lista de triângulos refeita a cada quadro ---------- */
  let lista = [];
  const ponto = (p, f, c) => lista.push(...p, ...f, ...c);
  const quadro = (a, b, c, d, f, cor) => { const F = f || [[-1, -1], [1, -1], [-1, 1], [1, 1]]; [[a, F[0]], [b, F[1]], [c, F[2]], [c, F[2]], [b, F[1]], [d, F[3]]].forEach(([p, g]) => ponto(p, g, cor)); };
  const disco = (q, rx, ry, tipo, cor) => { const X = 2 * rx / W * q[3], Y = 2 * ry / H * q[3], c = (i, j) => [q[0] + i * X, q[1] + j * Y, q[2], q[3]]; quadro(c(-1, -1), c(1, -1), c(-1, 1), c(1, 1), [[-1, -1, 1, tipo], [1, -1, 1, tipo], [-1, 1, 1, tipo], [1, 1, 1, tipo]], cor); };
  const tela2 = q => [(q[0] / q[3] + 1) * W / 2, (1 - q[1] / q[3]) * H / 2];
  // Faixa entre dois pontos do espaço, com largura em pixels em cada ponta
  const faixa = (A, B, la, lb, xa, xb, tipo, cor) => {
    const a = tela2(A), b = tela2(B), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, p = (q, s, k) => [q[0] + 2 * nx * s * k / W * q[3], q[1] - 2 * ny * s * k / H * q[3], q[2], q[3]];
    quadro(p(A, la, -1), p(A, la, 1), p(B, lb, -1), p(B, lb, 1), [[xa, -la, la, tipo], [xa, la, la, tipo], [xb, -lb, lb, tipo], [xb, lb, lb, tipo]], cor);
  };
  const acender = profundidade => { // desenha e esvazia a lista
    if (!lista.length) return; const d = new Float32Array(lista); lista = [];
    gl.useProgram(luzes.p); gl.disable(gl.CULL_FACE); gl.depthMask(false); profundidade ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST); gl.bindBuffer(gl.ARRAY_BUFFER, bL); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
    [0, 1, 2].forEach(i => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); }); gl.drawArrays(gl.TRIANGLES, 0, d.length / 12); gl.depthMask(true);
  };
  const graos = Array.from({ length: 30 }, (_, i) => { const r = n => { const s = Math.sin((i + 1) * n) * 43758.5453; return s - Math.floor(s); }; return { roda: i % 4, ang: r(12.9898) * 6.283, vel: .7 + r(78.233) * 1.5, tam: .16 + r(37.719) * .3, sobe: .1 + r(91.17) * .3, vida: .55 + r(53.1) * .5 }; });

  function desenhar(t, transparencia = 1) {
    const q = pose(t), mundo = matriz(q), junto = vezes(olhar, mundo), px = esc * 3370 / (perto + q.f); // pixels por metro na distância do carro
    gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const fim = suave(.42, .0, q.giro), ligado = suave(60, 260, t), pisca = q.d > .05 && q.d < .13 ? .1 : q.d > .2 && q.d < .27 ? .25 : 1, farol = ligado * pisca, some = 1 - suave(.18, .62, q.d);
    /* chão */
    gl.useProgram(chao.p); gl.disable(gl.DEPTH_TEST); gl.bindBuffer(gl.ARRAY_BUFFER, bC); [1, 2].forEach(i => gl.disableVertexAttribArray(i)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(chao.u.tela, false, olhar); gl.uniform4f(chao.u.pose, Math.cos(q.giro), Math.sin(q.giro), q.z, 0); gl.uniform2f(chao.u.lugar, ...lugar(q)); gl.uniform4f(chao.u.farol, farol * some * (1 - suave(1.2, 4.2, q.z)), 0, 0, 0);
    gl.uniform2f(chao.u.onda, .1 + 3.6 * (1 - Math.exp(-q.d * 3.4)), q.d ? Math.exp(-q.d * 4.2) * suave(0, .03, q.d) : 0); gl.uniform1f(chao.u.sombra, .82 * (1 - suave(.2, 3.4, q.z))); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    /* rastro: por onde cada luz passou no último instante, sempre atrás do carro */
    const corLuz = [.87, .91, 1], passos = 22, janela = 210, rastro = suave(.12, .5, 1 - q.u) * ligado;
    if (rastro > .01) { const ms = Array.from({ length: passos + 1 }, (_, i) => vezes(olhar, matriz(pose(Math.max(0, t - i / passos * janela))))); [[FAROL, corLuz, .42, .05], [LANTERNA, [1, .07, .05], .7, .04]].forEach(([ps, cor, f, larg]) => ps.forEach(p => { for (let i = 0; i < passos; i++) { const k = i / passos, L = larg * px; faixa(levar(ms[i], p), levar(ms[i + 1], p), L * (1 - k * .75), L * (1 - (k + 1 / passos) * .75), k, k + 1 / passos, 2, [...cor.map(c => c * f * rastro), 0]); } })); }
    acender(false);
    /* carro */
    const az = azF - q.giro, peso = c => { const d = Math.cos(az - c); return Math.exp((d - 1) * 5.2) + .0012; }, azT = Math.atan2(meta.tras[9] ? -meta.tras[9] : 1, -meta.tras[8]);
    gl.useProgram(carro.p); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.bindBuffer(gl.ARRAY_BUFFER, bV); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bI);
    [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); });
    gl.uniform1i(carro.u.frente, 0); gl.uniform1i(carro.u.tras, 1); gl.uniformMatrix4fv(carro.u.tela, false, olhar); gl.uniformMatrix4fv(carro.u.mundo, false, mundo); gl.uniformMatrix4fv(carro.u.fotoF, false, fotoF); gl.uniformMatrix4fv(carro.u.fotoT, false, fotoT);
    const resto = 1 - fim * .999; gl.uniform4f(carro.u.vista, peso(azF), peso(azT) * resto, peso(-azF) * resto, peso(-azT) * resto); gl.uniform3f(carro.u.olho, ...olho); gl.uniform1f(carro.u.fim, fim);
    gl.uniform1f(carro.u.luz, mistura(.62, 1, suave(.1, .95, q.u))); gl.uniform1f(carro.u.estudio, 1 - suave(-.12, .34, q.d - (1 - q.u) * 1.9));
    [1, -1].forEach(l => { gl.uniform1f(carro.u.lado, l); gl.cullFace(l > 0 ? gl.BACK : gl.FRONT); gl.uniform1f(carro.u.corpo, q.corpo); gl.drawElements(gl.TRIANGLES, nCorpo, gl.UNSIGNED_SHORT, 0); gl.uniform1f(carro.u.corpo, 0); gl.drawElements(gl.TRIANGLES, nRodas, gl.UNSIGNED_SHORT, nCorpo * 2); });
    /* luzes */
    const frente = [mundo[0], mundo[1], mundo[2]], aponta = p => { const m = [0, 1, 2].map(i => mundo[i] * p[0] + mundo[4 + i] * p[1] + mundo[8 + i] * p[2] + mundo[12 + i]), v = olho.map((o, i) => o - m[i]), l = Math.hypot(...v); return [m, (v[0] * frente[0] + v[1] * frente[1] + v[2] * frente[2]) / l]; };
    const facho = .3 * farol * (1 - suave(-.25, .3, q.d - (1 - q.u) * 1.9)) * suave(0, 1, ligado);
    if (facho > .004) FAROL.forEach(p => { const A = levar(junto, p), B = levar(junto, [p[0] + 5.2, p[1] * 1.7, p[2] - .55]); if (B[3] > 3.2) faixa(A, B, .07 * px, 1.05 * px * 10.3 / B[3], 0, 1, 1, [...corLuz.map(c => c * facho), 0]); });
    if (q.d > 0 && q.d < 1.1) graos.forEach(g => { const k = q.d / g.vida; if (k >= 1) return; const a = 1 - Math.exp(-q.d * 3.2), x = RODAS[g.roda >> 1] + Math.cos(g.ang) * (.25 + g.vel * a), y = (g.roda & 1 ? -1 : 1) * .85 + Math.sin(g.ang) * (.25 + g.vel * a) * .8, r = g.tam * (1 + k * 2.4) * px; disco(levar(olhar, [x, y, .05 + g.sobe * a]), r, r * .72, 3, [...[.55, .57, .6].map(c => c * .15 * (1 - k) * suave(0, .12, k)), .05 * (1 - k)]); });
    acender(true);
    FAROL.forEach(p => { const [, c] = aponta(p), f = Math.max(0, c) ** 5 * farol * (1 - .45 * suave(.25, .62, q.d)), A = levar(junto, p); if (f < .01) return; const r = (.27 + .72 * f) * px; disco(A, r, r, 0, [...corLuz.map(v => v * f * .68), 0]); disco(A, r * 4.4, r * .16, 4, [...corLuz.map(v => v * f * f * .6), 0]); disco(A, .17 * px, .13 * px, 0, [f, f, f, 0]); });
    LANTERNA.forEach(p => { const [, c] = aponta(p), f = Math.max(0, -c) ** 3 * ligado, A = levar(junto, p); if (f < .01) return; const r = (.3 + .75 * f) * px; disco(A, r, r, 0, [f, f * .06, f * .05, 0]); });
    acender(false);
    tela.style.opacity = transparencia;
  }
  let vivo = true;
  return { // "mirar" e "onde" servem para gerar os quadros prontos da versão sem script
    DESCE, ASSENTA, tela, medir, mirar, desenhar, onde: t => { const q = pose(t), p = levar(matriz(q), [CENTRO, 0, .8]); return [0, 1].map(i => { const l = linha(meta.frente, i), w = linha(meta.frente, 2), d = v => v[0] * p[0] + v[1] * p[1] + v[2] * p[2] + v[3]; return d(l) / d(w); }); },
    // Máquina lenta: menos pixels, a mesma cena no mesmo tempo
    aliviar(caixa) { if (medir.folga < .6) return; medir.folga *= .75; medir(caixa); },
    fim() { if (!vivo) return; vivo = false; gl.getExtension('WEBGL_lose_context')?.loseContext(); }
  };
};
})();
