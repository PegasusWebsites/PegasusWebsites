# favicon PNG, apple-touch-icon e logotipo horizontal
from playwright.sync_api import sync_playwright
import base64
root='/home/claude/chaveon/assets/'
fav=open(root+'icons/favicon.svg').read()
font=base64.b64encode(open(root+'fonts/anton-latin.woff2','rb').read()).decode()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page()
    for name,size in [('favicon-32.png',32),('apple-touch-icon.png',180),('icone-512.png',512)]:
        pg.set_viewport_size({'width':size,'height':size})
        svg=fav
        if name!='favicon-32.png': svg=svg.replace('M0 0h48v40l-8 8H0z','M0 0h48v48H0z')
        pg.set_content(f'<style>*{{margin:0}}svg{{display:block;width:{size}px;height:{size}px}}</style>'+svg)
        pg.screenshot(path=root+'icons/'+name)
    b.close()
