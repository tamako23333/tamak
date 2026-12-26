from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
root=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(channel="msedge",headless=True)
 t=b.new_page()
 t.on('pageerror',lambda e: print('ERROR',e))
 t.on('console',lambda e:print('console',e.text) if e.type=='error' else None)
 t.goto((root.parent/'outputs/TAMAKO.html').as_uri())
 for width,height in [(1400,940),(390,850),(750,850),(1024,768),(320,675)]:
    t.set_viewport_size({'width':width,'height':height})
    t.screenshot(path=str(root/(str(width)+'.png')),full_page=width==1400,animations="disabled")
    print(width, t.evaluate('document.body.scrollWidth'), t.locator('h1').bounding_box())
 if 'test' in sys.argv:
    exec((root/'actions.py').read_text(encoding='utf-8'))
 b.close()
