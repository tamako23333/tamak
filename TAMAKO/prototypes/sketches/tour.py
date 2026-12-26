from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
w=Path(__file__).resolve().parent
o=w.parent/'outputs'
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True)
 t=b.new_page()
 t.set_default_timeout(2600)
 errors=[]
 t.on('pageerror',lambda err: (print('error',str(err)[:200]),errors.append(str(err))))
 t.on('console',lambda m:print(m.text[:100]) if m.type=='error' else None)
 t.goto((o/'TAMAKO.html').as_uri())
 t.wait_for_timeout(300)
 print(t.title(),t.locator('body').inner_text()[:100].encode('ascii','ignore'))
 def state(r):
    if t.url.split('#')[-1]!=r:t.evaluate('(r)=>location.hash=r',r)
    t.wait_for_timeout(240)
 def shot(n,width=1340,height=900):
    t.set_viewport_size(dict(width=width,height=height))
    t.wait_for_timeout(80)
    print(n,t.evaluate('document.body.scrollWidth'), t.evaluate('document.body.scrollHeight'))
    t.screenshot(path=str(w/('site-'+n+'.png')),animations='disabled')
 shot('front')
 shot('mobile',390,810)
 if errors:sys.exit(1)
 for r in ['q/home','person/lin','work/window','work/rain','work/dusk','studio','explore','ask']:
    state(r)
    shot(r.replace('/','-'))
    if r=='work/rain':print('frameheight', t.locator('iframe').first.bounding_box())
 if 'all' in sys.argv:exec((w/'deep.py').read_text(encoding='utf8'))
 print('errors',len(errors))
 b.close()
