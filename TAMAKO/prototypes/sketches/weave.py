from pathlib import Path
w=Path(__file__).parent
def rw(f,ed):
 p=w/f
 s=p.read_text(encoding='utf8')
 for a,b in ed:
    if a not in s:print('missing',a[:80])
    else:s=s.replace(a,b)
 p.write_text(s,encoding='utf8')
rw('edition.py',[("read('network.js')","read('questions.js')+'\\n'+read('network.js')"),("const paths={","const paths={"),("js=base+","base=base.replace('const paths={', '''const paths={same:'M12 21S2 15 2 8.5C2 2.6 9 1 12 6C15 1 22 2.6 22 8.5Q22 15 12 21Z',''')\njs=base+"),("s=s.replace('<script>'","""s=s.replace('<div id="home">','<div id="home"><div id="front"><section id="questions"></section><aside id="rightSide">').replace('<section id="browse">','<div id="connections"></div></aside></div><section id="browse">').replace('data-id="window"','data-go="q/home"').replace('进入作品','看看他们怎么试').replace('灵感特写','一次相遇').replace('把故乡的雨，<br>装进一扇小窗。','奶奶想再看一眼，<br>老屋窗外的雨。').replace('搜索作品、作者、兴趣','搜索问题、作品和兴趣')
s=s.replace('<script>'"""),("['discover.html','discover.css'","['questions.js','discover.html','discover.css'")])
rw('network.js',[("function render(){","""function render(){
 const landing=view==='discover'
 $('#front').hidden=!landing
 $('#browse').hidden=landing
 if(landing){$('#hero').hidden=false;front();return}"""),("...data.notes,...data.picks","...data.notes.filter(w=>(w.author||'me')===joinUser()),...data.picks"),
 ("<b>'+esc(p.name)","<b>'+esc(p.name)"),
 ("Object.keys(members)","Object.keys(members)"),
 ("...works.flatMap(w=>w.topics)","...works.flatMap(w=>w.topics),...allQ().map(q=>q.topic)"),
 ("cover(findWork(groups[k]?.[1])||xs[0])||egg","(xs.length?cover(findWork(Object.hasOwn(groups,k)?groups[k][1]:'')||xs[0]):null)||egg"),
 ("'+xs.length+' 篇 ","'+allQ().filter(q=>q.topic===k).length+' 问 · '+xs.length+' 篇 "),
 ("if(!items.length)return missing()","const qs=allQ().filter(q=>q.topic===t);if(!items.length&&!qs.length)return missing()"),
 ("new Set(items.map(w=>w.author))","new Set([...items.map(w=>w.author),...qs.map(q=>q.by)])"),
 ("</div></div>'+grid(items)","</div></div>'+(qs.length?sub('还在琢磨的问题')+'<div class=\"questionList\">'+qs.map(qCard).join('')+'</div>':'')+(items.length?sub('沿途的作品')+grid(items):'')"),
 ("const p=person(id),own=id==='me'","const qlist=allQ().filter(q=>q.by===id||logs(q).some(x=>x[0]===id));const p=person(id),own=id===joinUser()"),
 ("...new Set(list.flatMap(w=>w.topics))","...new Set([...list.flatMap(w=>w.topics),...qlist.map(q=>q.topic)])"),
 ('<button class="cta" data-go="studio">创作新作品</button>', '<div class="profileAct"><button class="cta" data-go="ask">说个困扰</button><button class="under" data-action="switch">切换本地身份</button></div>'),
 ("<small>示例发布者</small>","<small>'+(p.local||id==='me'?'本地身份':'示例发布者')+'</small>"),
 ("sub(esc(p.series))","(qlist.length?sub('提出和参与的问题')+'<div class=\"profileQs\">'+qlist.map(q=>'<button data-go=\"q/'+q.id+'\"><small>'+(q.by===id?'提问':'参与')+'</small><span>'+esc(q.title)+'</span>'+ic('arrow',17)+'</button>').join('')+'</div>':'')+sub(esc(p.series))"),
 ("$('#nick').value=data.nick||'';$('#bio').value=data.bio||''","const a=joinUser();$('#nick').value=person(a).name;$('#bio').value=person(a).bio"),
 ("data.nick=$('#nick').value.trim();data.bio=$('#bio').value.trim();persist();sheet.close();refreshWorks();sectionPage.innerHTML=profile('me')","const n=$('#nick').value.trim()||'我的万事屋',bio=$('#bio').value.trim();if(a==='me'){data.nick=n;data.bio=bio}else{data.people[a]={name:n,bio};initLocal()}persist();sheet.close();refreshWorks();sectionPage.innerHTML=profile(a)"),
 ("const html='<div class=","""const qu=fromQ(w)
 const backlink=qu?'<button class="sourceQ" data-go="q/'+qu.id+'"><span><small>回到最初的问题 · '+esc(person(qu.by).name)+' 提出</small><b>'+esc(qu.title)+'</b></span>'+ic('arrow')+'</button>':''
 const grab=w.id==='paper'?'<a class="outside" download="山脊纸样.svg" href="'+pics.paper+'">下载可打印的 SVG 纸样 '+ic('download')+'</a>':''
 const html='<div class="""),
 ("const tools=preview?", "const tools=preview?"),
 ("+ (w.user?", "+ (w.user?"),
 ("mark(w)+(w.user?","mark(w)+(w.user&&w.author===joinUser()?"),
 ("+origin+'</div></div>'+","+origin+'</div>'+backlink+'</div>'+"),
 ("+w.blocks.map(block).join('')+'<div id=","+w.blocks.map(block).join('')+grab+(w.reuse?'<h2>怎样试用或复现</h2>'+md(w.reuse):'')+'<div id="),
 ("?'以本机作品", "?'以本机作品"),
 ("以本机作品为起点，另存为新作。","可以和提问的人继续交流。"),
 ("<div class=\"branch\">","<div class=\"branch\">'+backlink+'"),
 ("window.TAMAKO","window.TAMAKO")])
rw('studio.js',[("author:'me',name:title","author:joinUser(),request:/^[a-z0-9-]+$/i.test(raw.request||'')?raw.request:'',reuse:neat(raw.reuse),name:title"),
 ("version:1,title:src.name","version:1,request:src.request||'',reuse:src.reuse||'',title:src.name"),
 ("if(action==='edit'&&w?.user)","if(action==='edit'&&w?.user&&w.author===joinUser())"),
 ("if(w?.id==='rain'&&ref)","if(action==='question'&&getQ(id))Object.assign(book,{request:id,topics:[getQ(id).topic],kind:'concept'});if(ref&&fromQ(w))book.request=fromQ(w).id; if(w?.id==='rain'&&ref)"),
 ("<div class=\"writeCol\">'+(p?", """<div class="writeCol"><div class="qset"><label>这次尝试和哪个问题有关？<select data-head="request"><option value="">独立创作 · 只进个人作品栏</option>'+opts(allQ().map(q=>[q.id,esc(q.title)]),w.request)+'</select></label><label>别人怎么试用、复现或给你反馈？<textarea rows="2" data-head="reuse" placeholder="用哪些手边的材料？最希望提问者验证什么？">'+esc(w.reuse||'')+'</textarea></label><small>关联问题并写清试用方法，作品才会进入讨论和首页。</small></div>'+(p?"""),
 ("esc(person('me').name)","esc(person(joinUser()).name)"),
 ("parent:ready.parent||book.parent","parent:ready.parent||book.parent,request:ready.request||book.request,reuse:ready.reuse||book.reuse"),
 ("id:newId(),legacy", "id:newId(),legacy"),
 ("data.notes=[...all.filter(x=>x.type===3),...data.notes.filter(x=>!x.user)]","data.notes=[...all.filter(x=>x.type===3),...data.notes.filter(x=>!x.user)]")])
rw('router.js',[("if(view==='saved')render()","if(view==='saved')render()"),
 ("if(!home.hidden)render()","if(!home.hidden)render()\n else if(a==='q')questionPage(getQ(b))\n else if(a==='ask')askPage()"),
 ("if(d.view||d.go)","""if(d.queue){filter=d.queue;front();return}
 if(d.also){let id=joinUser()+':'+d.also;data.also??=[];data.also=data.also.includes(id)?data.also.filter(v=>v!==id):[...data.also,id];persist();$$('[data-also]').filter(el=>el.dataset.also===d.also).forEach(el=>{el.classList.toggle('yes',data.also.includes(id));el.innerHTML=ic('same',17)+'我也有这困扰 '+(countQ(getQ(d.also))||'')});if(filter==='我也遇到')front();return}
 if(d.action==='switch'){switcher();return}
 if(d.view||d.go)"""),
 ("$('#self').innerHTML='<img src=\"'+egg+", "$('#self').dataset.go='person/'+joinUser();$('#self').innerHTML='<img src=\"'+artFace(joinUser())+"),
 ("let w=xx",'let w=xx'),
 ("if(!home.hidden)render()","if(!home.hidden){filter=null;render()}"),
 ("filter=null;render()","filter=a==='discover'?null:-1;render()"),
 ("navigate(false);query.value=q","navigate(false);query.value=q"),
 ("filter===-1","filter===-1")])
rw('stories.js',[("if(!person||id==='me')","if(!person||id==='me')"),("series:'我的作品',picks:data.picks","series:'我的作品',picks:id===joinUser()?data.picks:[]")])
