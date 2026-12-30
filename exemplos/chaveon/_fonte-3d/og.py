from playwright.sync_api import sync_playwright
html='''<!doctype html><meta charset=utf-8><style>
@font-face{font-family:A;src:url(file:///home/claude/chaveon/assets/fonts/anton-latin.woff2)}
@font-face{font-family:D;src:url(file:///home/claude/chaveon/assets/fonts/dmsans-latin.woff2);font-weight:400 700}
*{margin:0}body{width:1200px;height:630px;background:#090909;position:relative;overflow:hidden;font-family:D;color:#fff}
.g{position:absolute;right:-200px;top:-150px;width:900px;height:900px;background:radial-gradient(closest-side,rgba(255,174,0,.28),transparent)}
img{position:absolute;right:-60px;top:20px;width:640px;filter:drop-shadow(0 30px 24px rgba(0,0,0,.6))}
h1{position:absolute;left:64px;top:150px;font:400 112px/1.05 A;text-transform:uppercase}
h1 b{font-weight:400;background:#FFC400;color:#090909;padding:0 12px}
.l{position:absolute;left:64px;top:56px;font:400 40px A;letter-spacing:.05em;display:flex;gap:12px;align-items:center}.l div{display:block}.l span{color:#FFC400}
.s{position:absolute;left:64px;bottom:44px;width:520px;font-size:26px;line-height:1.3;color:#b4b4bd}
.f{position:absolute;left:0;right:0;bottom:0;height:10px;background:#FFC400}</style>
<div class=g></div><img src="file:///home/claude/chaveon/assets/images/chave-heroi.webp">
<div class=l><svg width=46 height=46 viewBox="0 0 48 48"><path d="M32 18.8A13 13 0 1 1 16 18.8" fill=none stroke=#FFC400 stroke-width=6 /><path d="M21 31V7l3-4 3 4h7v5h-7v3h5v4.5h-5V31z" fill=#FFC400 /></svg><div>CHAVE<span>ON</span></div></div>
<h1>A chave <b>certa.</b><br>Na hora<br>certa.</h1><div class=s>Chaveiro 24 horas. Residencial, automotivo e comercial.</div><div class=f></div>'''
open('og.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1200,'height':630}); pg.goto('file:///home/claude/render/og.html'); pg.wait_for_timeout(600)
    pg.screenshot(path='/home/claude/chaveon/assets/images/og-chaveon.jpg',type='jpeg',quality=84); b.close()
