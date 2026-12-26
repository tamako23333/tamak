from pathlib import Path
import re, sys, base64, shutil, zipfile
w=Path(__file__).resolve().parent
o=w.parent/'outputs'
def src(fn):return (w/fn).read_text(encoding='utf-8')
def make(path,data):path.write_text(data,encoding='utf-8')
logo=src("logo.svg")
icon=logo.split('<g id="name"')[0].replace('0 0 2360 610','-46 0 610 610')+'</svg>'
make(o/"TAMAKO.svg",logo)
make(o/"TAMAKO-icon.svg",icon)
def b64(t):return 'data:image/svg+xml;base64,'+base64.b64encode(t.encode()).decode()
if (w/'index.html').exists():
    site=src('index.html').replace('LOGOIMG',b64(logo)).replace('ICONIMG',b64(icon)).replace('[[CSS]]',src("site.css")).replace('[[ART]]',src("art.js")).replace('[[JS]]',src("main.js")+'\n'+src("interact.js"))
    site=site.replace('</script>',src('secret.js')+'\n</script>')
    make(o/"TAMAKO.html",site)
if 'logo' in sys.argv:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch(channel="msedge",headless=True)
        t=b.new_page()
        for target,svg,width,height in [(o/"TAMAKO.png",logo,2360,610),(o/'TAMAKO-icon.png',icon,1024,1024),(w/'preview.png',logo,944,244)]:
            t.set_viewport_size(dict(width=width,height=height))
            t.set_content('<style>body{margin:0;background:'+('#fffaf0' if target.name=='preview.png' else 'transparent')+'}svg{display:block;width:100%;height:100%}</style>'+svg)
            t.screenshot(path=str(target),omit_background=True)
        b.close()
if 'pack' in sys.argv:
    with zipfile.ZipFile(o/'TAMAKO-logo.zip','w',zipfile.ZIP_DEFLATED) as z:
        for prefix in ['TAMAKO','TAMAKO-icon']:
            for ext in ['.svg','.png']:
                z.write(o/(prefix+ext),prefix+ext)
        z.write(w/'concept.png','Concept/TAMAKO-original.png')
        z.write(w/'concept.txt','Concept/prompt.txt')
