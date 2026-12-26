from playwright.sync_api import sync_playwright
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import base64
root=Path(__file__).resolve().parent
out=root.parent/'outputs'
logo=(out/'TAMAKO.svg').read_text(encoding='utf-8')
icon=(out/'TAMAKO-icon.svg').read_text(encoding='utf-8')
night=logo.replace('#23215B','#fffdf5').replace('#FFCE32','#ffce32').replace('<g transform="rotate(-18 285 370)">','<g transform="rotate(-18 285 370)" fill="#23215B">').replace('stroke="#fffdf5" stroke-width="16"','stroke="#23215B" stroke-width="16"')
mono=logo.replace('#FFCE32','#ffffff')
with sync_playwright() as p:
 b=p.chromium.launch(channel="msedge",headless=True)
 t=b.new_page(viewport={'width':1260,'height':856},device_scale_factor=1.5)
 t.on('pageerror',lambda e:print('ERROR',e))
 t.goto((out/'TAMAKO.html').as_uri())
 t.screenshot(path=str(out/'TAMAKO-home.png'),animations='disabled')
 t.click('#story')
 t.click('#nextMark')
 t.click('#nextMark')
 t.locator('dialog').screenshot(path=str(root/'egg.png'),animations='disabled')
 t.keyboard.press('Escape')
 t.click('.fav')
 t.click('#my')
 t.locator('dialog').screenshot(path=str(root/'pocket2.png'),animations='disabled')
 t.set_viewport_size(dict(width=320,height=630))
 for k in ['liked','mine','played']:
  t.click('[data-pocket="'+k+'"]')
  assert t.locator('dialog').evaluate('(el)=>el.scrollWidth<=el.clientWidth')
 t.keyboard.press('Escape')
 t.click('#story')
 for i in range(3):
  assert t.locator('dialog').evaluate('(el)=>el.scrollWidth<=el.clientWidth')
  t.click('#nextMark')
 t.close()
 t=b.new_page(viewport={'width':1280,'height':520})
 def show(pic,color,pad):
  t.set_content('<style>body{margin:0;display:grid;place-items:center;background:'+color+';height:100vh}body>svg{width:'+pad+';height:auto;display:block}</style>'+pic)
 show(logo,'#fffbf0','78%')
 t.screenshot(path=str(out/'TAMAKO-preview.png'))
 with ZipFile(out/'TAMAKO-logo.zip','a',ZIP_DEFLATED) as z:
  for c,k,col in [(night,'dark','#23215b'),(mono,'ink','#fffdf5')]:
   z.writestr('Variants/TAMAKO-'+k+'.svg',c)
   t.set_viewport_size(dict(width=2360,height=610))
   show(c,'transparent','100%')
   z.writestr('Variants/TAMAKO-'+k+'.png',t.screenshot(omit_background=True))
   t.set_viewport_size(dict(width=640,height=252))
   show(c,col,'80%')
   t.screenshot(path=str(root/(k+'.png')))
  for size in [32,180,512]:
   t.set_viewport_size(dict(width=size,height=size))
   show(icon,'#fffbf0','92%')
   z.writestr('Icons/TAMAKO-'+str(size)+'.png',t.screenshot())
  z.write(out/'TAMAKO-preview.png','TAMAKO-preview.png')
 b.close()
with ZipFile(out/'TAMAKO-logo.zip','r') as z:
 print('archive test',z.testzip(),z.namelist())
