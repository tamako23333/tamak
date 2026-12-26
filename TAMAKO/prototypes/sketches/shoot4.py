from pathlib import Path
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
o=w.parent/'outputs'
u=(o/'TAMAKO-v4.html').as_uri()
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True)
 t=b.new_page(viewport=dict(width=1392,height=900),device_scale_factor=1.25)
 t.set_default_timeout(4500)
 t.goto(u)
 t.wait_for_selector('.participants')
 t.wait_for_timeout(550)
 def shot(n):
    t.wait_for_timeout(320)
    t.screenshot(path=str(o/('TAMAKO-v4-'+n+'.png')),animations='disabled')
 shot('home')
 t.set_viewport_size(dict(width=390,height=865))
 shot('phone')
 t.set_viewport_size(dict(width=1330,height=1000))
 t.click('.bar [data-go="ask"]')
 t.fill('#qt','只有一块隔音垫，该铺在猫咪的哪条跑道上？')
 t.click('#demoClip')
 t.wait_for_function("document.querySelector('#raw0')?.readyState>=2")
 t.locator('#raw0').evaluate("e=>e.currentTime=3.34")
 t.wait_for_function("!document.querySelector('#raw0').seeking")
 t.click('[data-raw="moment"]')
 t.fill('[data-line="note"]','是从沙发跳下来的这一下吗？')
 t.evaluate('window.scrollTo(0,0)')
 t.wait_for_function("document.querySelector('#raw0').readyState>=3 && !document.querySelector('#raw0').seeking")
 t.mouse.move(22,32)
 t.wait_for_timeout(1200)
 shot('edit')
 b.close()

