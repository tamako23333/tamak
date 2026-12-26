const sectionPage=$('#inner'),home=$('#home')
const find=id=>works.find(w=>w.id===id)||data.notes.find(d=>d.id===id)
const findWork=id=>works.find(w=>w.id===id)
const publicWork=w=>!w.user||!!(w.reuse&&getQ(w.request))
let expanded=false
function by(id,full=false){
 const p=person(id)
 return '<button class="by" data-go="person/'+id+'"><img alt="" src="'+artFace(id)+'"><span>'+esc(p.name)+'</span>'+(full?ic('arrow',16):'')+'</button>'
}
function topicsHTML(xs){return '<div class="topics">'+xs.map(t=>'<button data-go="topic/'+encodeURIComponent(t)+'"># '+esc(t)+'</button>').join('')+'</div>'}
function cover(w){return pics[w.id]||w.cover||w.blocks?.find(b=>b.type==='image')?.src||''}
const present=w=>w.blocks?.some(b=>b.type==='video')?'视频':w.blocks?.some(b=>b.type==='html')?'动态':null
function card(w){
 if(!w)return ''
 let c=cover(w),badge=present(w)
 return '<article class="card"><div class="cover '+(!c?'draft':'')+'"><img loading="lazy" alt="" src="'+esc(c||egg)+'">'+(badge?'<small class="vid">'+(badge==='视频'?'▶　':'✳　')+badge+'</small>':'')+'</div>'+(w.type===3?'':mark(w))+'<h3><button data-id="'+w.id+'">'+esc(w.name)+'</button></h3><p>'+esc(w.intro)+'</p><div class="byrow">'+by(w.author||'me')+'<span class="status t'+w.type+'">'+types[w.type]+'</span></div></article>'
}
const grid=(arr,mode='')=>'<div class="grid '+mode+'">'+arr.filter(Boolean).map(card).join('')+'</div>'
function render(){
 const landing=view==='discover'
 $('#front').hidden=!landing
 $('#browse').hidden=landing
 if(landing){$('#hero').hidden=false;front();return}
 const z=query.value.trim().toLowerCase(),tab=view==='saved',hero=!tab&&!z&&filter===-1
 $('#hero').hidden=!hero
 let h=$('#heroMark'),l=data.picks.includes('window')
 h.classList.toggle('on',l);h.innerHTML=ic('mark');h.setAttribute('aria-pressed',l)
 h.setAttribute('aria-label',l?'取消收藏小窗':'收藏小窗')
 $('#title').textContent=z?'搜索结果':tab?'我的灵感夹':'灵感广场'
 let opts=tab?[[-1,'全部'],[4,'收藏'],[3,'我的草稿'],[5,'关注']]:[[-1,'全部'],[0,'已有作品'],[1,'概念设计'],[2,'开放想法']]
 $('#filters').innerHTML=opts.map(([i,t])=>'<button data-filter="'+i+'" class="'+(filter===i?'selected':'')+'" aria-pressed="'+(filter===i)+'">'+t+'</button>').join('')
 let matches=(tab?[...data.notes.filter(w=>(w.author||'me')===joinUser()),...data.picks.map(findWork).filter(Boolean)]:works).filter(w=>(filter===-1||filter===w.type||filter===4&&w.type!==3)&&(!hero||w.id!=='window')&&(!z||[w.name,w.intro,w.question,w.tags,w.why,w.start,w.full,...(w.topics||[]),person(w.author||'me').name,...(w.blocks||[]).filter(b=>b.type!=='html').map(b=>b.text)].filter(Boolean).join(' ').toLowerCase().includes(z)))
 if(filter===5){
 let ids=(data.following||[]).filter(x=>members[x]&&(!z||person(x).name.includes(z)))
 $('#grid').innerHTML=ids.map(profileCard).join('');matches=ids
 }else $('#grid').innerHTML=matches.map(card).join('')
 $('#nothing').hidden=!!matches.length
 if(!matches.length)$('#nothing').innerHTML='<img width="66" src="'+egg+'" alt=""><h3>'+(z?'没有找到相关内容':filter===5?'还没有关注作者':filter===3?'还没有写下想法':'灵感夹里还空着')+'</h3><button class="cta" '+(filter===3?'data-go="studio">写下想法':'data-view="explore">去兴趣漫游')+'</button>'
}
function profileCard(id){
 let p=person(id)
 return '<button class="maker" style="--c:'+p.color+'" data-go="person/'+id+'"><img src="'+artFace(id)+'" alt=""><b>'+esc(p.name)+'</b><span>'+esc(p.bio)+'</span><small>'+esc(p.series)+ic('arrow',16)+'</small></button>'
}
function trails(ts){
 return '<div class="grid trails">'+ts.map(k=>{let xs=works.filter(w=>publicWork(w)&&w.topics.includes(k)),p=(xs.length?cover(findWork(Object.hasOwn(groups,k)?groups[k][1]:'')||xs[0]):null)||egg
 return '<button class="trail" data-go="topic/'+encodeURIComponent(k)+'"><img alt="" src="'+esc(p)+'"><b>'+esc(k)+'</b><span>'+allQ().filter(q=>q.topic===k).length+' 问 · '+xs.length+' 篇 '+ic('arrow',17)+'</span></button>'}).join('')+'</div>'
}
const sub=t=>'<h2 class="sub">'+t+'</h2>'
const trailHead=(label,v='discover')=>'<div class="crumb"><button data-view="'+v+'">'+(v==='explore'?'兴趣漫游':'发现')+'</button> / <span>'+esc(label)+'</span></div>'
function explore(){
 let ids=Object.keys(members)
 return '<section class="tour"><h1>顺着喜欢的事，一直逛下去。</h1><p>从一个兴趣找到一群人，再从他们的收藏里遇见新东西。</p></section>'+
 sub('从兴趣出发')+trails([...new Set([...Object.keys(groups),...works.filter(publicWork).flatMap(w=>w.topics),...allQ().map(q=>q.topic)])])+sub('逛逛他们的万事屋')+'<div class="grid">'+ids.map(profileCard).join('')+'</div>'
}
function subjectPage(t){
 const items=works.filter(w=>publicWork(w)&&w.topics.includes(t))
 const qs=allQ().filter(q=>q.topic===t);if(!items.length&&!qs.length)return missing()
 const authors=[...new Set([...items.map(w=>w.author),...qs.map(q=>q.by)])]
 const more=[...new Set(items.flatMap(w=>w.topics).filter(x=>x!==t))]
 return trailHead(t,'explore')+'<div class="titlebar"><h1># '+esc(t)+'</h1><p>'+esc(groups[t]?.[0]||'从这里出发，看看大家都做了什么。')+'</p><div class="authors">'+authors.map(id=>by(id,true)).join('')+'</div></div>'+(qs.length?sub('还在琢磨的问题')+'<div class="questionList">'+qs.map(qCard).join('')+'</div>':'')+(items.length?sub('沿途的作品')+grid(items):'')+(more.length?sub('拐到另一个兴趣')+trails(more):'')
}
function profile(id){
 if(!members[id]&&id!=='me')return missing()
 const qlist=allQ().filter(q=>q.by===id||logs(q).some(x=>x[0]===id));const p=person(id),own=id===joinUser(),list=works.filter(w=>w.author===id),others=[...new Set(p.picks.map(findWork).filter(Boolean).map(w=>w.author).filter(a=>a!==id))]
 const interests=[...new Set([...list.flatMap(w=>w.topics),...qlist.map(q=>q.topic)])]
 const active=(data.following||[]).includes(id)
 return trailHead('个人主页','explore')+'<div class="profile" style="--accent:'+p.color+'"><img class="portrait" src="'+artFace(id)+'" alt=""><div class="pInfo"><div class="pName"><h1>'+esc(p.name)+'</h1>'+(own?'<button class="secondary" data-action="profile">编辑资料</button>':'<button class="secondary" aria-pressed="'+active+'" data-follow="'+id+'">'+(active?'已关注':'+ 关注')+'</button>')+'</div><p>'+esc(p.bio)+'</p>'+topicsHTML(interests)+'</div>'+(own?'<div class="profileAct"><button class="cta" data-go="ask">说个困扰</button><button class="under" data-action="switch">切换本地身份</button></div>':'<aside><b>最近在琢磨</b><p>'+esc(p.now)+'</p><small>'+(p.local||id==='me'?'本地身份':'示例发布者')+'</small></aside>')+'</div>'+
 (qlist.length?sub('提出和参与的问题')+'<div class="profileQs">'+qlist.map(q=>'<button data-go="q/'+q.id+'"><small>'+(q.by===id?'提问':'参与')+'</small><span>'+esc(q.title)+'</span>'+ic('arrow',17)+'</button>').join('')+'</div>':'')+sub(esc(p.series))+(list.length?grid(list,'series'):'<p class="hint">发表到本机的作品会出现在这里。</p>')+
 (p.picks.some(findWork)?sub(own?'我的收藏':'这间屋子的收藏')+grid(p.picks.map(findWork),'series'):'')+
 (others.length?sub('顺着收藏认识他们')+'<div class="grid series">'+others.map(profileCard).join('')+'</div>':'')
}
function follow(id){
 let all=data.following||[]
 data.following=all.includes(id)?all.filter(x=>x!==id):[...all,id];persist()
 sectionPage.innerHTML=profile(id)
 notify(data.following.includes(id)?'现在可以在灵感夹找到这位作者':'已取消关注')
}
function editProfile(){
 pop('<div class="plain"><h2 id="dTitle">我的主页</h2><label>昵称<input id="nick" maxlength="28"></label><label>关于我<textarea id="bio" maxlength="360"></textarea></label><button id="personal" class="cta">保存</button></div>')
 const a=joinUser();$('#nick').value=person(a).name;$('#bio').value=person(a).bio
 $('#personal').onclick=()=>{const n=$('#nick').value.trim()||'我的万事屋',bio=$('#bio').value.trim();if(a==='me'){data.nick=n;data.bio=bio}else{data.people[a]={name:n,bio};initLocal()}persist();sheet.close();refreshWorks();sectionPage.innerHTML=profile(a)}
}

function md(s){
 return esc(s||'').split(/\n{2,}/).map(line=>'<p>'+line.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\n/g,'<br>')+'</p>').join('')
}
function liveFrames(){
 $$('iframe[data-frame]').forEach((f)=>{
 let k=crypto.randomUUID().replaceAll('-','')
 f.dataset.key=k
 const style='<style>html,body{padding:0;margin:0;overflow:hidden;overflow-wrap:anywhere}img,video,svg{max-width:100%}body{display:flow-root}</style>'
 const guard='<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; base-uri \'none\'; img-src data:; media-src data:; font-src data:; style-src \'unsafe-inline\'; form-action \'none\'; script-src \'nonce-'+k+'\'">'
 const resize='<script nonce="'+k+'">const send=()=>parent.postMessage({key:"'+k+'",h:Math.ceil(document.body.getBoundingClientRect().height)},"*");window.addEventListener("load",()=>{new ResizeObserver(send).observe(document.body);send()});document.addEventListener("click",e=>{if(e.target.closest("a"))e.preventDefault()});<\/script>'
 f.srcdoc='<!doctype html>'+guard+style+resize+'<body>'+f.__art+'</body>'
 })
}
window.addEventListener('message',e=>{
 if(!e.data||typeof e.data.key!=='string'||!Number.isFinite(e.data.h))return
 for(const f of $$('iframe[data-frame]'))if(f.contentWindow===e.source&&f.dataset.key===e.data.key&&e.data.h>0)f.style.height=Math.min(250000,e.data.h)+'px'
})
function block(b,i){
 const v=esc(b.text||''),src=esc(b.src||''),cap=b.caption?'<figcaption>'+esc(b.caption)+'</figcaption>':'',width=b.wide?' stretch':''
 if(b.type==='heading')return '<h2 id="ch'+i+'">'+v+'</h2>'
 if(b.type==='quote')return '<blockquote>'+v+'</blockquote>'
 if(b.type==='image')return '<figure class="'+width+'"><img src="'+src+'" alt="'+esc(b.caption||'作品配图')+'">'+cap+'</figure>'
 if(b.type==='video')return '<figure class="'+width+'"><video controls playsinline preload="metadata" '+(b.poster?' poster="'+esc(b.poster)+'"':'')+' src="'+src+'"></video>'+cap+'</figure>'
 if(b.type==='html')return '<figure class="'+width+'"><iframe title="'+esc(b.caption||'作品内页')+'" data-frame="'+i+'" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>'+cap+'</figure>'
 if(b.type==='link')return '<a class="outside" href="'+src+'" target="_blank" rel="noreferrer noopener">'+(v||src)+ic('link',18)+'</a>'
 return md(b.text)
}
function exhibit(w,preview=false){
 if(!w)return missing()
 const parent=findWork(w.parent),kids=works.filter(item=>item.parent===w.id&&item.id!==w.id)
 const kin=works.filter(item=>publicWork(item)&&item.id!==w.id&&item.id!==w.parent&&!kids.includes(item)&&item.topics.some(t=>w.topics.includes(t)))
 const extra=kin.filter(x=>x.author!==w.author)
 const links=[...new Set([...extra,...kin,...works.filter(x=>publicWork(x)&&x.author===w.author&&x.id!==w.id&&x.id!==w.parent)])].slice(0,3)
 const headings=w.blocks.map((b,i)=>b.type==='heading'?'<button data-jump="ch'+i+'">'+esc(b.text)+'</button>':'').join('')
 const label=w.type===0&&w.links?'作品分享':types[w.type]
 const origin=w.type===0&&w.links?'<span class="source">原作 · '+esc(w.tags.split(' · ').pop())+'</span>':''
 const tools=preview?'<button class="secondary" data-action="resume">返回编辑</button>':mark(w)+(w.user&&w.author===joinUser()?'<button class="secondary" data-edit="'+w.id+'">编辑作品</button>':'')
 const qu=fromQ(w)
 const backlink=qu?'<button class="sourceQ" data-go="q/'+qu.id+'"><span><small>回到最初的问题 · '+esc(person(qu.by).name)+' 提出</small><b>'+esc(qu.title)+'</b></span>'+ic('arrow')+'</button>':''
 const grab=w.id==='rain'?'<a class="outside" download="一页雨.html" href="data:text/html;charset=utf-8,'+encodeURIComponent(rainHtml)+'">下载动画源文件 '+ic('download')+'</a>':w.id==='paper'?'<a class="outside" download="山脊纸样.svg" href="'+pics.paper+'">下载可打印的 SVG 纸样 '+ic('download')+'</a>':''
 const html='<div class="articleWrap '+w.theme+'">'+(preview?'<div class="previewTop"><b>正在预览</b>'+tools+'</div>':trailHead(label))+
 '<div class="articleTop"><div class="pName">'+topicsHTML(w.topics)+(preview?'':'<div class="authors">'+tools+'</div>')+'</div><h1>'+esc(w.name)+'</h1><p>'+esc(w.intro)+'</p><div class="signature">'+by(w.author,true)+'<span>发布</span>'+origin+'</div>'+backlink+'</div>'+
 '<div class="storyGrid"><div class="toc">'+(headings?'<strong>本页目录</strong>'+headings:'')+(parent?'<strong>灵感来自</strong><button data-id="'+parent.id+'">'+esc(parent.name)+'</button>':'')+'<button data-jump="after" class="down">接着逛 ↓</button></div>'+
 '<div class="story">'+w.blocks.map(block).join('')+grab+(w.reuse?'<h2>怎样试用或复现</h2>'+md(w.reuse):'')+'<div id="after"></div>'+
 (!preview?'<div class="branch">'+backlink+'<div class="line">'+by(w.author,true)+'<button class="cta" data-go="studio/branch/'+w.id+'">'+ic('pen',17)+' 从这里开始创作</button></div><p class="hint">'+(w.user?'打开自己的作品可以继续编辑。':w.author==='me'?'可以和提问的人继续交流。':'把你的想法接在这件作品下面，原来的作品会留在这里。')+'</p></div>':'')+
 '</div></div></div>'
 return html+(preview?'':(parent?'<div class="from">'+sub('这个想法从哪来')+'<button class="origin" data-id="'+parent.id+'"><img alt="" src="'+esc(cover(parent)||egg)+'"><span><b>'+esc(parent.name)+'</b><br>'+esc(person(parent.author).name)+'</span>'+ic('arrow')+'</button></div>':'')+(kids.length?sub('从这里长出的作品')+grid(kids,'series'):'')+(links.length?sub('沿着兴趣接着逛')+grid(links,'series'):''))
}
function mountArticle(w,preview=false){
 sectionPage.innerHTML=exhibit(w,preview)
 $$('iframe[data-frame]').forEach(f=>f.__art=w.blocks[+f.dataset.frame].text)
 liveFrames()
}
