import subprocess, math, os
from PIL import Image
from post import develop
OUT='/home/claude/chaveon/assets/images/'
def rt(scene,w,h,spp,tag,*args):
    raw=f'{tag}.raw'
    subprocess.run(['./rt',scene,str(w),str(h),str(spp),raw,*map(str,args)],check=True)
    return raw
def trim(path,pad=12):
    im=Image.open(path); bb=im.split()[-1].point(lambda v:255 if v>8 else 0).getbbox()
    if bb:
        bb=(max(0,bb[0]-pad),max(0,bb[1]-pad),min(im.width,bb[2]+pad),min(im.height,bb[3]+pad))
        im.crop(bb).save(path,'WEBP',quality=86,method=6,alpha_quality=90)
    print(path,Image.open(path).size,os.path.getsize(path),flush=True)

# ---- recortes com transparência ----
# chave herói em diagonal (ry rx rz fov)
develop(rt('key',1500,1500,49,'key_hero',-30,-14,38,25),OUT+'chave-heroi.webp',quality=88); trim(OUT+'chave-heroi.webp')
develop(rt('keybrass',1500,900,49,'key_brass',24,-22,-8,24),OUT+'chave-latao.webp',quality=88); trim(OUT+'chave-latao.webp')
develop(rt('padlock',900,1100,49,'padlock'),OUT+'cadeado.webp',quality=86); trim(OUT+'cadeado.webp')
develop(rt('carkey',1300,1000,49,'carkey'),OUT+'chave-automotiva.webp',quality=86); trim(OUT+'chave-automotiva.webp')
develop(rt('bunch',1000,1100,49,'bunch'),OUT+'molho-chaves.webp',quality=86); trim(OUT+'molho-chaves.webp')

# ---- sequência da chave para o scroll (6x6) ----
N=36; FW,FH=720,432
sheet=Image.new('RGBA',(FW*6,FH*6))
for i in range(N):
    t=i/(N-1)
    ry=-64+128*t; rx=-58+80*t; rz=16-26*t
    im=develop(rt('key',FW,FH,25,'frame',round(ry,2),round(rx,2),round(rz,2),20),'frame.png',png=True)
    sheet.paste(im,((i%6)*FW,(i//6)*FH))
sheet.save(OUT+'chave-sequencia.webp','WEBP',quality=80,method=6,alpha_quality=85)
sheet.resize((FW*3,FH*3),Image.LANCZOS).save(OUT+'chave-sequencia-sm.webp','WEBP',quality=80,method=6,alpha_quality=85)
print('sequencia ok',flush=True)

# ---- "fotografias" (cenas completas) ----
SC=[('residential','servico-residencial',1200,900,32),
    ('smartlock','servico-fechadura-digital',1200,900,32),
    ('coded','servico-chave-codificada',1200,900,32),
    ('commercial','servico-comercial',1200,900,32),
    ('night','servico-emergencia',1200,900,32),
    ('workshop','oficina',1400,1120,30),
    ('wall','quadro-chaves',1000,1200,30),
    ('flatlay','bancada-ferramentas',1400,933,30)]
for scene,name,w,h,spp in SC:
    raw=rt(scene,w,h,spp,scene)
    im=develop(raw,OUT+name+'.webp',quality=80)
    im.resize((w//2,h//2),Image.LANCZOS).save(OUT+name+'-sm.webp','WEBP',quality=80,method=6)
    print(name,os.path.getsize(OUT+name+'.webp'),flush=True)
print('FIM',flush=True)
