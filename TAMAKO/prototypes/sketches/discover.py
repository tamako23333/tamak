from pathlib import Path
import base64, json
w=Path(__file__).resolve().parent
o=w.parent/'outputs'
def read(p):
    return (w/p).read_text(encoding='utf8')
def data(path,mime):
    return "data:"+mime+";base64,"+base64.b64encode(path.read_bytes()).decode()
sitesrc=read('discover.html')
for filename,key in [('TAMAKO.svg','logo'),('TAMAKO-icon.svg','icon')]:
    sitesrc=sitesrc.replace('::'+key+'::',data(o/filename,'image/svg+xml'))
for key,filename in [('css','discover.css'),('app','discover.js'),('art','covers.js'),('cases','cases.js')]:
    sitesrc=sitesrc.replace('::'+key+'::',read(filename))
sitesrc=sitesrc.replace('::prompts::',data(w/'art-prompts.txt','text/plain;charset=utf-8'))
sitesrc=sitesrc.replace('::pics::',json.dumps({i:data(w/(i+'.png'),'image/png') for i in ['window','vase','bird','printer']}))
assert '[[' not in sitesrc[:1500]
(o/'TAMAKO.html').write_text(sitesrc,encoding='utf8')
print(len(sitesrc))
