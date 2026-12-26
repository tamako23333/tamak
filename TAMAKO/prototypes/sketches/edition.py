from pathlib import Path
import base64, json, zipfile
w=Path(__file__).resolve().parent
dist=w.name=='source'
o=w.parent if dist else w.parent/'outputs'
static=w if dist else o
def read(p):return (w/p if (w/p).exists() else o/p).read_text(encoding='utf8')
def data(path,mime):return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
s=read('discover.html')
s=s.replace('<button data-view="saved">灵感夹</button><button data-act="rules">社区约定</button>', '<button data-view="explore">兴趣漫游</button><button data-view="saved">灵感夹</button>')
s=s.replace('搜搜感兴趣的事物','搜索作品、作者、兴趣').replace('<button class="cta" data-act="new"><i data-i="plus"></i>写下想法</button>','<button class="cta" data-go="studio"><i data-i="plus"></i>创作</button><button id="self" data-go="person/me" aria-label="我的主页"></button>')
s=s.replace('<section id="hero">','<div id="home"><section id="hero">').replace('</main>','</div><div id="inner" hidden></div></main>')
s=s.replace('概念设计</div>','<button data-go="person/yu" id="featureAuthor"></button></div>').replace('看看这个点子','进入作品')
s=s.replace('本地预览 · 收藏与草稿只存在此浏览器','本地版 · <button data-act="rules">社区约定</button>')
s=s.replace('<div id="home">','<div id="home"><div id="front"><section id="questions"></section><aside id="rightSide">').replace('<section id="browse">','<div id="connections"></div></aside></div><section id="browse">').replace('data-id="window"','data-go="q/home"').replace('进入作品','看看他们怎么试').replace('灵感特写','一次相遇').replace('把故乡的雨，<br>装进一扇小窗。','奶奶想再看一眼，<br>老屋窗外的雨。').replace('搜索作品、作者、兴趣','搜索问题、作品和兴趣')
s=s.replace('<script>','<script type="application/json" id="agent-posts">[]</script>\n<script>')
for filename,key in [('TAMAKO.svg','logo'),('TAMAKO-icon.svg','icon')]:s=s.replace('::'+key+'::',data(static/filename,'image/svg+xml'))
old=read('discover.js')
base=old.split('const find=')[0]+old[old.index('function meta'):old.index('function card')]+old[old.index('function pop'):old.index('function openCase')]+old[old.index('function rules'):old.index('function credits')]
base=base.replace('JSON.stringify(data)','JSON.stringify({...data,notes:data.notes.filter(n=>!n.user)})')
base=base.replace('const paths={', '''const paths={same:'M12 21S2 15 2 8.5C2 2.6 9 1 12 6C15 1 22 2.6 22 8.5Q22 15 12 21Z',''')
js=base+'\n'+read('stories.js')+'\n'+read('questions.js')+'\n'+read('network.js')+'\n'+read('studio.js')+'\n'+read('invite.js')+'\n'+read('router.js')
s=s.replace('::css::',read('discover.css')+'\n'+read('more.css')).replace('::art::',read('covers.js')).replace('::cases::',read('cases.js')).replace('::app::',js)
s=s.replace('::prompts::',data(w/'art-prompts.txt','text/plain;charset=utf-8')).replace('::spec::',json.dumps(read('AI.md'),ensure_ascii=False).replace('<',r'\u003c'))
s=s.replace('::pics::',json.dumps({i:data((o if dist and i=='dusk' else w)/(i+'.png'),'image/png') for i in ['window','vase','bird','printer','dusk']}))
s=s.replace('::invitation::',json.dumps(read('letter.html'),ensure_ascii=False).replace('<',chr(92)+'u003c'))
s=s.replace('::movie::',data((o if dist else w)/'dusk.webm','video/webm'))
(o/'TAMAKO.html').write_text(s,encoding='utf8')
print(len(s))
if (w/'submit.py').exists():
 with zipfile.ZipFile(o/'TAMAKO-studio.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.write(o/'TAMAKO.html','TAMAKO.html')
    for fn in ['submit.py','AI.md','example.json','dusk.webm','dusk.png','README.md']:
        z.write(w/fn,fn)
    for fn in ['invite.js','letter.html','questions.js','discover.html','discover.css','discover.js','covers.js','cases.js','more.css','network.js','studio.js','stories.js','router.js','edition.py','art-prompts.txt','movie.js','makefilm.py','window.png','printer.png','bird.png','vase.png']:
        z.write(w/fn,'source/'+fn)
    for fn in ['TAMAKO.svg','TAMAKO-icon.svg']:
        z.write(o/fn,'source/'+fn)
