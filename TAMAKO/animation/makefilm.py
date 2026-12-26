from playwright.sync_api import sync_playwright
from pathlib import Path
import base64
w=Path(__file__).parent
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    t=b.new_page()
    vid,pic=t.evaluate((w/'movie.js').read_text(encoding="utf8"))
    (w/'dusk.webm').write_bytes(base64.b64decode(vid))
    (w/'dusk.png').write_bytes(base64.b64decode(pic))
    print('file sizes',len(pic),len(vid))
    b.close()
