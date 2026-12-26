"""Cenas 3D da Degelo. Uso: python cena.py <cena> <saida.png> <largura> <amostras>
Requer: pip install bpy (Python 3.13). Cenas: sabor-*, hero-*, formato-*, close, derretido."""
import bpy, numpy as np, sys, math, os
from mathutils import Vector
CENA, OUT, RES, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
AQUI = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)
P = rng.permutation(256); P = np.concatenate([P, P, P])
G = rng.normal(size=(256, 3)); G /= np.linalg.norm(G, axis=1)[:, None]

def noise(p):
    i = np.floor(p).astype(int); f = p - i; i &= 255; u = f*f*f*(f*(f*6-15)+10); r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                h = P[P[P[i[:, 0]+dx]+i[:, 1]+dy]+i[:, 2]+dz]
                w = (u[:, 0] if dx else 1-u[:, 0])*(u[:, 1] if dy else 1-u[:, 1])*(u[:, 2] if dz else 1-u[:, 2])
                r = r + w*np.einsum('ij,ij->i', G[h], f-np.array([dx, dy, dz]))
    return r

def fbm(p, o=4, g=.5):
    a = 1; s = 0
    for _ in range(o): s = s + a*noise(p); p = p*2.03+11.7; a *= g
    return s

def ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

def mat(name, col=None, rough=.42, sss=.35, bump=.16, attr=False, img=None, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if col: b.inputs['Base Color'].default_value = (*col, 1)
    if attr:
        a = n.new('ShaderNodeAttribute'); a.attribute_name = 'Cor'; l.new(a.outputs['Color'], b.inputs['Base Color'])
    if img:
        t = n.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(img); l.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.5, .32, .2)
    b.inputs['Subsurface Scale'].default_value = .12; b.inputs['Coat Weight'].default_value = coat
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 55; t.inputs['Detail'].default_value = 6
        bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
        l.new(t.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    return m

def malha(nome, v, f, m, cor=None, uv=None):
    me = bpy.data.meshes.new(nome); me.from_pydata(v.tolist(), [], f.tolist()); me.update()
    if cor is not None: pinta(me, cor)
    if uv is not None:
        L = me.uv_layers.new(name='UV'); idx = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', idx)
        L.data.foreach_set('uv', uv[idx].astype(np.float32).ravel())
    me.shade_smooth(); me.materials.append(m)
    o = bpy.data.objects.new(nome, me); S.collection.objects.link(o); return o

def pinta(me, c):
    a = me.color_attributes.new('Cor', 'FLOAT_COLOR', 'POINT')
    a.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype(np.float32).ravel())

# base, faixa (cor, corte), inclusoes [(cor, tamanho, qtd, proporcao)], semente, rotacao
SABOR = {
 'jabuticaba': ((.23,.025,.10), None, [((.05,.006,.025), .040, 45, (1,.75,.22))], 2, 2.1),
 'cupuacu':    ((.86,.75,.46), ((.80,.56,.20), .22), [], 5, 1.0),
 'maracuja':   ((.93,.52,.035), None, [((.012,.009,.008), .050, 34, (1,.62,.40))], 6, 3.2),
 'goiaba':     ((.90,.76,.62), ((.56,.035,.045), .04), [], 8, .4),
 'pistache':   ((.46,.52,.20), None, [((.27,.33,.06), .055, 34, (1,.7,.55)), ((.26,.10,.05), .035, 22, (1,.8,.4))], 1, .6),
 'coco':       ((.88,.80,.64), None, [((.36,.14,.035), .085, 62, (1,.22,.07)), ((.60,.33,.12), .07, 40, (1,.25,.07))], 3, 4.0),
 'doce':       ((.58,.27,.075), ((.27,.075,.012), .10), [((.92,.90,.86), .026, 46, (1,.9,.8))], 9, 5.2),
 'chocolate':  ((.085,.029,.013), ((.035,.011,.006), .10), [((.018,.007,.004), .055, 30, (1,.8,.35))], 11, 2.7),
}

def scoop(loc, r, sabor, sub=9, chao=True, pedacos=True):
    base, faixa, incl, seed, rot = SABOR[sabor]
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; me = o.data
    n = len(me.vertices); d = np.empty(n*3, np.float32); me.vertices.foreach_get('co', d); d = d.reshape(-1, 3).astype(float)
    c, s = math.cos(rot), math.sin(rot); q = d@np.array([[c,-s,0],[s,c,0],[0,0,1]]).T + seed*3.1
    warp = np.stack([fbm(q*1.6+k*9, 3) for k in (0, 1, 2)], 1)
    streak = fbm((q+warp*.22)*np.array([1.6, 2.2, 13.]), 4, .55)
    tear = np.maximum(0, fbm((q+warp*.35)*np.array([2.6, 3.2, 8.]), 4, .6)-.10)
    mask = ss(-.35, .25, fbm(q*1.5+40, 3)+.12)
    disp = fbm(q*1.3, 3)*.10 + streak*.045*mask - tear*.26*mask + fbm(q*22, 3)*.010
    ang = np.arctan2(d[:, 1], d[:, 0]); z = d[:, 2]
    ring = np.stack([np.cos(ang)*2.2, np.sin(ang)*2.2, z*1.5], 1)+seed*5
    skirt = np.exp(-((z+.60+.10*noise(ring))/.15)**2)
    disp += skirt*(.12+.20*np.abs(fbm(ring*1.1, 3, .5)))+skirt*fbm(q*3.2, 3, .5)*.10
    v = d*(1+disp)[:, None]
    if chao: v[:, 2] = np.where(v[:, 2] < -.72, -.72+(v[:, 2]+.72)*.12, v[:, 2])
    me.vertices.foreach_set('co', (v*r).astype(np.float32).ravel()); me.update(); me.shade_smooth()
    cor = np.tile(np.array(base), (n, 1))
    if faixa:
        t = ss(faixa[1], faixa[1]+.13, fbm((q+warp*.55)*np.array([1.2, 1.5, 3.4])+5, 3))[:, None]
        cor = cor*(1-t)+np.array(faixa[0])*t
    pinta(me, cor); me.materials.append(mat('s_'+sabor, attr=True)); o.location = loc
    if incl and pedacos:
        nn = np.empty(n*3, np.float32); me.vertices.foreach_get('normal', nn); nn = nn.reshape(-1, 3)
        R = np.random.default_rng(seed)
        for k, (ci, tam, qtd, prop) in enumerate(incl):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); t = bpy.context.object
            tv = np.array([x.co[:] for x in t.data.vertices]); tf = np.array([p.vertices[:] for p in t.data.polygons]); bpy.data.objects.remove(t)
            cand = R.choice(np.where(d[:, 2] > -.45)[0], qtd); V = []; F = []
            for j, i in enumerate(cand):
                N = nn[i]/np.linalg.norm(nn[i]); A = np.cross(N, R.normal(size=3)); A /= np.linalg.norm(A); B = np.cross(N, A)
                e = tam*R.uniform(.6, 1.25)
                loc_v = tv*(1+.45*fbm(tv*1.1+j*7.3, 2)[:, None])*np.array(prop)*e*(1 if prop[2] > .1 else 1)
                if prop[2] < .1: loc_v[:, 2] += (loc_v[:, 0]**2)*3.5   # lascas curvas
                V.append(v[i]*r + loc_v@np.stack([A, B, N]) + N*e*prop[2]*.25); F.append(tf+j*len(tv))
            io = malha('i%d' % k, np.concatenate(V), np.concatenate(F), mat('i_%s%d' % (sabor, k), ci, .3, .1, 0)); io.location = loc
    return o

def poca(blobs, tam=9, n=520, alt=.075, relevo=0, seed=4):
    g = np.linspace(-tam/2, tam/2, n); X, Y = np.meshgrid(g, g); v = np.c_[X.ravel(), Y.ravel(), np.zeros(n*n)]
    w3 = np.c_[v[:, :2]*.9, np.full(n*n, 3.3)]; wx = fbm(w3, 3)*.55; wy = fbm(w3+20, 3)*.55
    f = np.full(n*n, -9.); C = np.zeros((n*n, 3)); W = np.zeros(n*n); H = np.zeros(n*n)
    for k, (cx, cy, R, sab) in enumerate(blobs):
        dx, dy = v[:, 0]-cx, v[:, 1]-cy; a = np.arctan2(dy, dx)
        fi = R*(1+.42*fbm(np.stack([np.cos(a)*1.3, np.sin(a)*1.3, a*0+seed+k*2], 1), 3))-np.hypot(dx, dy)
        f = np.logaddexp(f*9, fi*9)/9
        w = np.exp(-((dx+wx)**2+(dy+wy)**2)/(R*R*.16)); C += w[:, None]*np.array(SABOR[sab][0]); W += w
        H += np.exp(-(np.hypot(dx*1.0, dy)/(R*.42))**2)
    C /= W[:, None]+1e-9
    v[:, 2] = alt*np.sqrt(1-np.clip(1-np.maximum(f, 0)/.16, 0, 1)**2)+relevo*H*(1+.7*fbm(w3*3.2, 4))*(f > .1)
    I = np.arange(n*n).reshape(n, n); q = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4)
    q = q[(f[q] > 0).any(1)]; u, inv = np.unique(q, return_inverse=True)
    return malha('poca', v[u], inv.reshape(-1, 4), mat('poca', attr=True, rough=.12, bump=0), C[u])

def torno(perfil, m, seg=256, desloca=None, uv=False):
    pr = np.array(perfil, float); k = len(pr); a = np.linspace(0, 2*np.pi, seg+1)-np.pi/2-np.pi
    A, J = np.meshgrid(a, np.arange(k)); R = pr[J, 0]; Z = pr[J, 1]
    if desloca is not None: R = R+desloca(A, Z)
    v = np.c_[(R*np.cos(A)).ravel(), (R*np.sin(A)).ravel(), Z.ravel()]
    I = np.arange(k*(seg+1)).reshape(k, seg+1); f = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4)
    U = None
    if uv:
        z0, z1 = pr[:, 1].min(), pr[:, 1].max(); U = np.c_[((A-a[0])/(2*np.pi)).ravel(), ((Z-z0)/(z1-z0)).ravel()]
    return malha('torno', v, f, m, uv=U)

def olha(loc, to): return (Vector(to)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def area(loc, size, e, col):
    L = bpy.data.lights.new('a', 'AREA'); L.size = size; L.energy = e; L.color = col
    o = bpy.data.objects.new('a', L); o.location = loc; o.rotation_euler = olha(loc, (0, 0, .7)); S.collection.objects.link(o)
def camera(loc, to, lens, foco=None, f=.9):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); o.location = loc; o.rotation_euler = olha(loc, to)
    S.collection.objects.link(o); S.camera = o
    if foco: c.dof.use_dof = True; c.dof.focus_distance = foco; c.dof.aperture_fstop = f
def chao():
    bpy.ops.mesh.primitive_plane_add(size=60); g = bpy.context.object; g.is_shadow_catcher = True
    g.data.materials.append(mat('chao', (.6, .66, .5), .7, 0, 0)); return g
def some(*os):
    for o in os: o.visible_camera = False

prop = 1.0; S.render.film_transparent = True
luz = [((-5, 3.2, 5.2), 1.6, 900, (1, .95, .87)), ((5, -2, 4), 5, 130, (.9, .95, 1)), ((0, 7, 2.6), 2, 300, (1, 1, 1))]
if CENA.startswith('sabor-'):
    s = CENA[6:]; chao(); scoop((0, 0, .80), 1.12, s); poca([(.12, -.35, 1.55, s)], seed=4+SABOR[s][3])
    camera((0, -11, 4.1), (.12, -.1, .80), 96, 10.6); prop = .92
elif CENA.startswith('hero-'):
    alvo = CENA[5:]; g = chao()
    antes = set(bpy.data.objects); scoop((0, 0, .80), 1.12, 'pistache'); meio = set(bpy.data.objects)-antes
    antes = set(bpy.data.objects); scoop((-1.72, .55, .68), .98, 'jabuticaba'); scoop((1.62, .62, .66), .95, 'coco'); lados = set(bpy.data.objects)-antes
    pc = poca([(.1, -.35, 1.62, 'pistache')])
    if alvo == 'centro': some(g, pc, *lados); g.hide_render = True
    if alvo == 'lados': some(g, pc, *meio); g.hide_render = True
    if alvo == 'poca': some(*lados, *meio)
    camera((0, -11, 4.1), (.12, 0, .74), 72); prop = .60
elif CENA == 'derretido':
    chao(); poca([(-1.55, .35, 1.15, 'jabuticaba'), (.05, -.2, 1.45, 'pistache'), (1.6, .45, 1.1, 'coco')], n=900, alt=.08, relevo=.20)
    camera((0, -11, 4.1), (0, 0, .1), 78); prop = .42
elif CENA == 'close':
    scoop((0, 0, .8), 1.12, 'jabuticaba', sub=10, pedacos=False); luz = [((-4, 1.2, 3.2), .8, 620, (1, .93, .86)), ((3.5, -3, 3), 2, 150, (.95, .93, 1))]; camera((-1.0, -4.8, 2.9), (.12, -.5, 1.22), 105, 4.5, 2.2); prop = .8; S.render.film_transparent = False
elif CENA.startswith('formato-'):
    t = CENA[8:]; chao(); prop = 1.05
    casca = (.024, .0035, .015)
    if t == 'copo':
        torno([(0, .0), (.60, .0), (.62, .02), (.84, 1.13)], mat('papel', img=AQUI+'/rotulo-copo.png', rough=.5, sss=0, bump=0), uv=True)
        torno([(.80, 1.0), (.84, 1.12), (.875, 1.13), (.885, 1.155), (.87, 1.18), (.83, 1.17), (.80, 1.05)], mat('borda', (.9, .88, .8), .5, 0, 0))
        scoop((-.36, -.02, 1.48), .66, 'maracuja', chao=False); scoop((.40, .02, 1.45), .63, 'jabuticaba', chao=False)
    if t == 'casquinha':
        w = lambda A, Z: .028*np.maximum(ss(.80, 1, np.abs(np.cos(A*7+Z*7.5))), ss(.80, 1, np.abs(np.cos(A*7-Z*7.5))))*np.clip(Z*1.2, 0, 1)+.02*np.sin(A*2+1)*(Z > 2)
        zs = np.linspace(.02, 2.35, 420); torno([(.02+z*.292, z) for z in zs]+[(.02+2.35*.292-.05, 2.33), (.5, 1.9)], mat('casquinha', (.50, .215, .055), .55, .15, .25), 900, w)
        torno([(0, 0), (.50, 0), (.52, .02), (.52, .56), (.50, .58), (.10, .58)], mat('base', casca, .35, 0, 0))
        scoop((0, 0, 2.72), .80, 'doce', chao=False)
    if t == 'pote':
        torno([(0, .0), (.86, .0), (.88, .02), (1.06, 1.45)], mat('papel', img=AQUI+'/rotulo-pote.png', rough=.5, sss=0, bump=0), uv=True)
        torno([(1.02, 1.3), (1.06, 1.44), (1.10, 1.45), (1.11, 1.48), (1.09, 1.51), (1.05, 1.50), (1.02, 1.4)], mat('borda', (.9, .88, .8), .5, 0, 0))
        o = scoop((0, 0, 1.40), .91, 'goiaba', chao=False); o.scale = (1.0, 1.0, .52)
        l = torno([(0, .12), (1.10, .12), (1.14, .10), (1.15, 0), (1.12, 0), (1.10, .08), (0, .09)], mat('tampa', casca, .45, 0, 0))
        l.rotation_euler = (math.radians(4), math.radians(68), 0); l.location = (1.62, .30, 1.07)
    camera((0, -16, 4.2), (.15 if t == 'pote' else 0, 0, 1.72), 118)
for a in luz: area(*a)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']
bg.inputs[0].default_value = (.86, .87, .82, 1); bg.inputs[1].default_value = .34
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.adaptive_threshold = .03
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .35
S.render.resolution_x = RES; S.render.resolution_y = int(RES*prop); S.render.filepath = OUT
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
bpy.ops.render.render(write_still=True)
