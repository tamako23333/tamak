from pathlib import Path
w=Path(__file__).parent
def patch(fn,L):
 p=w/fn;s=p.read_text(encoding='utf8')
 for a,b in L:
    if a not in s:print('missing',a[:50])
    else:s=s.replace(a,b)
 p.write_text(s,encoding='utf8')
patch('questions.js',[
("const selected=items.filter(q=>linked(q).length&&q.id!=='home')","""const selected=items.filter(q=>linked(q).length&&q.id!=='home'&&logs(q).some(r=>r[0]!==q.by&&['idea','try','connect'].includes(r[1]))).sort((a,b)=>Number(!!linked(b)[0]?.user)-Number(!!linked(a)[0]?.user))
 const mh=$('#heroMark');mh.innerHTML=ic('mark',17);mh.classList.toggle('on',data.picks.includes('window'));mh.setAttribute('aria-pressed',data.picks.includes('window'))"""),
 ("function logs(q){return [...q.items,...(data.events||[]).filter(a=>a.q===q.id).map(a=>[a.author,a.type,a.message,a.target])]}","""function logs(q){
 const events=(data.events||[]).filter(a=>a.q===q.id).map(a=>[a.author,a.type,a.message,a.target,a.when||0])
 for(const v of linked(q).filter(w=>w.user))events.push([v.author,'show','「'+v.name+'」 · '+v.reuse,v.id,v.time])
 return [...q.items,...events.sort((a,b)=>a[4]-b[4])]
 }"""),
 ("return getQ(w.request)||allQ()", "return (w.reuse&&getQ(w.request))||allQ()"),
 ("+by(w.author)+'</div><button class=\"resultCover", "+by(q.by===w.author?logs(q).find(x=>x[0]!==q.by)?.[0]||w.author:w.author)+'</div><button class=\"resultCover"),
 ("先说说发生了什么，办法可以一起想。","说说你的经历，办法一起想。"),
 ("南风慢一拍","南风慢一拍"),
 ("type,message,target});","type,message,target,when:Date.now()});"),
 ("+(target&&type==='connect'?by(target,true):'')","+(target&&type==='connect'?by(target,true):'')+(type==='show'?'<button class=\"under\" data-id=\"'+target+'\">打开这次尝试</button>':'')"),
 ("<div class=\"badge\">'+stage(q)","<div class=\"badge\">'+stage(q)"),
 ("'已记在这次讨论里'","isSecure?'已记在这次讨论里':'暂时无法保存，内容只在当前页'"),
 ("+results.map(card).join('')+", "+results.map(w=>card(w)+(my?'<button class=\"reviewBtn secondary\" data-feedback=\"'+w.id+'\">我试过了，写下反馈</button>':'')).join('')+"),
 ("$$('[data-match]').forEach","""$$('[data-feedback]').forEach(b=>b.onclick=()=>{$('#kindQ').value='test';$('#say').value='试过「'+findWork(b.dataset.feedback).name+'」以后，';$('#say').focus();$('#send').scrollIntoView({block:'center'})})
 $$('[data-match]').forEach"""),
 ("q.by===who,results", "q.by===who,results")
])
patch('network.js',[
 ("const grab=w.id==='paper'?",'''const grab=w.id==='rain'?'<a class="outside" download="一页雨.html" href="data:text/html;charset=utf-8,'+encodeURIComponent(rainHtml)+'">下载动画源文件 '+ic('download')+'</a>':w.id==='paper'?'''),
 ("$"+"('#front').hidden=!landing","$"+"('#front').hidden=!landing"),
 ("filter===-1||filter===w.type","filter===-1||filter===w.type"),
 ("const interests=[...new Set([...list.flatMap(w=>w.topics),...qlist.map(q=>q.topic)])]","const interests=[...new Set([...list.flatMap(w=>w.topics),...qlist.map(q=>q.topic)])]"),
 ("const origin=w.type", "const origin=w.type")
])
patch('edition.py',[
 ("base=base.replace(\"isSecure=true,tm\",\"isSecure=true,tm\")","""base=base.replace('JSON.stringify(data)','JSON.stringify({...data,notes:data.notes.filter(n=>!n.user)})')"""),
 ("print(len(s))","print(len(s))"),
 ("w=Path(__file__).resolve().parent\no=w.parent/'outputs'", """w=Path(__file__).resolve().parent
dist=w.name=='source'
o=w.parent if dist else w.parent/'outputs'
static=w if dist else o"""),
 ("data(o/filename,", "data(static/filename,"),
 ("data(w/'dusk.webm'", "data((o if dist else w)/'dusk.webm'"),
 ("def read(p):return (w/p).read_text(encoding='utf8')","def read(p):return (w/p if (w/p).exists() else o/p).read_text(encoding='utf8')"),
 ("data(w/(i+'.png')","data((o if dist and i=='dusk' else w)/(i+'.png')"),
 ("'questions.js','discover.html'", "'questions.js','discover.html'")
])
patch('studio.js',[
 ("const w=checked(typeof raw==='string'?fromRaw(raw):raw,newId(),!publish)","const w=checked(typeof raw==='string'?fromRaw(raw):raw,newId(),!publish)"),
 ("JSON.stringify(obj)","JSON.stringify(obj)"),
 ("await putRecord(w);return {id:w.id","await putRecord(w);if(!home.hidden)render();return {id:w.id"),
 ("w.name||'草稿'","w.name||'草稿'")])
patch('router.js',[
 ("bundled.push(checked(s.doc,s.id,!s.publish))","bundled.push({...checked(s.doc,s.id,!s.publish),author:'me'})"),
 ("if(view==='saved')render()","if(view==='saved')render()"),
 ("if(d.queue){filter=d.queue;front();return}","if(d.queue){filter=d.queue;front();return}"),
 ("if(d.id){const w=find(d.id);go((w?.type===3?'studio/edit/':'work/')+d.id)}","if(d.id){const w=find(d.id);go((w?.type===3?'studio/edit/':'work/')+d.id)}")])
patch('more.css',[('.over button{gap:6px}', '.over button{gap:6px} .reviewBtn{font-size:13px;margin-bottom:18px}')])
