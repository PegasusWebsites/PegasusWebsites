import subprocess, os
from PIL import Image
from post import develop
OUT='/home/claude/chaveon/assets/images/'
def rt(scene,w,h,spp,tag,*args):
    raw=f'{tag}.raw'
    subprocess.run(['./rt',scene,str(w),str(h),str(spp),raw,*map(str,args)],check=True)
    return raw
# chave de latão na mesma pose do herói (tema claro)
if not os.path.exists(OUT+'chave-heroi-latao.webp'):
    develop(rt('keybrass',1500,1500,49,'key_hero_brass',-30,-14,38,25),OUT+'chave-heroi-latao.webp',quality=88)
    ref=Image.open('key_hero.raw') if False else None
    a=Image.open(OUT+'chave-heroi-latao.webp')
    bb=a.split()[-1].point(lambda v:255 if v>8 else 0).getbbox()
    a.crop((max(0,bb[0]-12),max(0,bb[1]-12),min(a.width,bb[2]+12),min(a.height,bb[3]+12))).save(OUT+'chave-heroi-latao.webp','WEBP',quality=86,method=6,alpha_quality=90)
    print('latao ok',flush=True)
SC=[('residential','servico-residencial',1200,900,25),
    ('workshop','oficina',1400,1120,20),
    ('smartlock','servico-fechadura-digital',1200,900,25),
    ('coded','servico-chave-codificada',1200,900,25),
    ('commercial','servico-comercial',1200,900,25),
    ('night','servico-emergencia',1200,900,25),
    ('wall','quadro-chaves',900,1080,22),
    ('flatlay','bancada-ferramentas',1200,800,25)]
for scene,name,w,h,spp in SC:
    if os.path.exists(OUT+name+'.webp'): continue
    raw=rt(scene,w,h,spp,scene)
    im=develop(raw,OUT+name+'.webp',quality=80)
    im.resize((w//2,h//2),Image.LANCZOS).save(OUT+name+'-sm.webp','WEBP',quality=80,method=6)
    print(name,os.path.getsize(OUT+name+'.webp'),flush=True)
print('FIM',flush=True)
