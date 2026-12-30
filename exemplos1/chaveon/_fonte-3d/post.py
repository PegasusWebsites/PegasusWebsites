"""Pós-processo: denoise guiado, bloom, tonemap, vinheta/grão e exportação WebP."""
import sys, numpy as np, cv2
from PIL import Image

def load(path):
    with open(path,'rb') as f:
        w,h=np.frombuffer(f.read(8),np.int32)
        d=np.frombuffer(f.read(),np.float32).reshape(h,w,10)
    return d.copy()

def denoise(d, strength=1.0):
    col=d[...,0:3]; alb=np.clip(d[...,4:7],0.004,None); nrm=d[...,7:10]
    irr=col/alb
    # comprime HDR para filtrar sem espalhar vaga-lumes
    c=irr/(1+irr.max(axis=2,keepdims=True))
    guide=((nrm*0.5+0.5)*0.65+np.sqrt(np.clip(alb,0,1))*0.35).astype(np.float32)
    c=c.astype(np.float32)
    c3=cv2.medianBlur(c,3)
    dev=np.abs(c-c3).max(axis=2,keepdims=True)
    c=np.where(dev>0.22,c3,c)
    out=cv2.ximgproc.jointBilateralFilter(guide,c,9,0.12*strength,4.0)
    out=cv2.ximgproc.jointBilateralFilter(guide,out,5,0.08*strength,2.0)
    irr=out/np.clip(1-out.max(axis=2,keepdims=True),0.02,None)
    d[...,0:3]=irr*alb
    return d

def aces(x):
    return np.clip((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0,1)

def develop(path, out, quality=82, size=None, bloom=0.10, vignette=0.28, grain=0.010, expo=1.0, strength=1.0, png=False):
    d=denoise(load(path),strength)
    col=d[...,0:3]*expo; a=np.clip(d[...,3],0,1)
    h,w=a.shape
    alpha=a.min()<0.5
    bright=np.clip(col-1.0,0,None).astype(np.float32)
    bl=cv2.GaussianBlur(bright,(0,0),w*0.006)+cv2.GaussianBlur(bright,(0,0),w*0.02)*0.6
    col=col+bl*bloom
    if alpha:
        col=col/np.clip(a[...,None],1e-3,None)
    img=aces(col*0.92)
    img=np.where(img<=0.0031308,img*12.92,1.055*np.power(np.clip(img,0,1),1/2.4)-0.055)
    rng=np.random.default_rng(7)
    if not alpha:
        yy,xx=np.mgrid[0:h,0:w]
        r=np.sqrt(((xx/w-0.5)*1.6)**2+((yy/h-0.5)*1.6)**2)
        img=img*(1-vignette*np.clip(r-0.35,0,1))[...,None]
        img=img+rng.normal(0,grain,(h,w,1))
    img=(np.clip(img,0,1)*255+0.5).astype(np.uint8)
    if alpha:
        im=Image.fromarray(np.dstack([img,(a*255+0.5).astype(np.uint8)]),'RGBA')
    else:
        im=Image.fromarray(img,'RGB')
    if size: im=im.resize(size,Image.LANCZOS)
    if png: im.save(out)
    else: im.save(out,'WEBP',quality=quality,method=6,alpha_quality=90)
    return im

if __name__=='__main__':
    develop(sys.argv[1],sys.argv[2],png=sys.argv[2].endswith('.png'))
