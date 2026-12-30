"""TAMAKO local edition builder. Python 3.9+, standard library only."""
from pathlib import Path
import uuid, base64, argparse, json, re, os, tempfile
p=argparse.ArgumentParser(description="Add a local TAMAKO draft or published work to a self-contained website.")
p.add_argument('document',type=Path)
p.add_argument('--site',type=Path,default=Path(__file__).resolve().parent/'TAMAKO.html')
p.add_argument('--media',action='append',type=Path,default=[])
p.add_argument('--out',type=Path)
p.add_argument('--publish',action='store_true',help='Publish to local edition only. Default: draft.')
opt=p.parse_args()
site=opt.site.resolve(strict=True)
dest=opt.out.resolve() if opt.out else site
if dest!=site and dest.exists():p.error('--out already exists, choose a new file')
if dest.suffix.lower() not in ['.html','.htm']:p.error('HTML file expected')
doc=json.loads(opt.document.read_text(encoding='utf-8-sig'))
if not isinstance(doc,dict) or not isinstance(doc.get('blocks'),list) or not doc['blocks']:p.error('Expected a JSON object with blocks')
if not isinstance(doc.get('title'),str) or not doc['title'].strip():p.error('Provide a title')
types={'.mp4':'video/mp4','.webm':'video/webm','.ogv':'video/ogg','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.avif':'image/avif','.gif':'image/gif','.webp':'image/webp'}
files={}
for f in opt.media:
    if not f.is_file() or f.suffix.lower() not in types:p.error('Unsupported media file: '+f.name)
    if f.name in files:p.error('Repeated media name '+f.name)
    files[f.name]=f
def asset(value,kind):
    if not isinstance(value,str):p.error('Expected a media source')
    if value.startswith('asset:'):
        f=files.get(value[6:])
        if not f:p.error('Supply --media for '+value)
        value='data:'+types[f.suffix.lower()]+';base64,'+base64.b64encode(f.read_bytes()).decode('ascii')
    if not re.match(r'^https://[^/\s]+',value) and not any(value.startswith('data:'+mime+';base64,') for mime in types.values() if mime.startswith(kind+'/')):p.error('Invalid '+kind+' source')
    return value
if doc.get('cover'):doc['cover']=asset(doc['cover'],'image')
for block in doc['blocks']:
    if not isinstance(block,dict) or block.get('type') not in ['heading','quote','text','image','video','html','link']:p.error('Unknown block')
    if block['type'] in ['video','image']:block['src']=asset(block.get('src'),block['type'])
    elif block['type']=='link':
        if not re.match(r'^https://[^/\s]+',str(block.get('src',''))):p.error('HTTPS link expected')
    elif not isinstance(block.get('text'),str) or not block['text'].strip():p.error('Provide text for each paragraph')
source=site.read_text(encoding='utf-8')
marker='<script type="application/json" id="agent-posts">'
if marker not in source:p.error('This file is not a TAMAKO edition')
before,block=source.split(marker,1)
queue,after=block.split('</script>',1)
items=json.loads(queue)
key='agent-'+uuid.uuid4().hex
items.insert(0,dict(id=key,publish=opt.publish,doc=doc))
payload=json.dumps(items,ensure_ascii=False,separators=(',',':'),allow_nan=False).replace('<',r'\u003c').replace('>',r'\u003e')
out=before+marker+payload+'</script>'+after
with tempfile.NamedTemporaryFile(mode='w',encoding='utf8',dir=dest.parent,delete=False) as fp:
    fp.write(out)
os.replace(fp.name,dest)
print(dest.as_uri()+('#work/' if opt.publish else '#studio/edit/')+key)
