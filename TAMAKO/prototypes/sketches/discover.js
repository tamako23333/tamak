const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q))
function esc(t){return String(t).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))}
const paths={arrow:'M4 12H20M13 5l7 7-7 7',link:'M5 19L19 5M7 5H19V17',search:'M17 17l5 5M19 10.6A8.2 8.2 0 1 1 2.6 10.6A8.2 8.2 0 1 1 19 10.6Z',mark:'M6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-7-4.6L5 21V4.5A1.5 1.5 0 0 1 6.5 3Z',plus:'M5 12H19M12 5V19',x:'M5 5L19 19M19 5L5 19',pen:'M15 5L19 9M4 16L3 21L8 20L21 7Q23 5 20 3Q18 1 16 3Z',download:'M4 17v4h16v-4M12 3v13M7 11l5 5 5-5'}
const ic=(k,n=20)=>'<svg viewBox="0 0 24 24" width="'+n+'" height="'+n+'" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
$$('[data-i]').forEach(i=>i.innerHTML=ic(i.dataset.i,19))
$('.hero-pic').style.backgroundImage='url("'+pics.window+'")'
let data={picks:[],notes:[]},view='discover',filter=-1,back=null,isSecure=true,tm
const key='tamako.creators.2'
try{Object.assign(data,JSON.parse(localStorage.getItem(key)||'{}'))}catch{isSecure=false}
function persist(){try{localStorage.setItem(key,JSON.stringify(data));isSecure=true}catch{isSecure=false}}
const sheet=$('#sheet'),body=$('#body'),query=$('#query'),toast=$('#toast')
function notify(s){
 clearTimeout(tm);(sheet.open?sheet:document.body).appendChild(toast)
 toast.innerText=s;toast.classList.add('show');tm=setTimeout(()=>toast.classList.remove('show'),2300)
}
const find=id=>works.find(w=>w.id===id)||data.notes.find(d=>d.id===id)
function meta(w){
 return '<div class="meta"><span class="status t'+w.type+'">'+types[w.type]+'</span><span class="tags">'+esc(w.tags)+'</span></div>'
}
function mark(w){
 const l=data.picks.includes(w.id)
 return '<button class="bookmark '+(l?'on':'')+'" aria-pressed="'+l+'" aria-label="'+(l?'取消收藏':'收藏')+' · '+esc(w.name)+'" data-like="'+w.id+'">'+ic('mark')+'</button>'
}
function card(w){
 return '<article class="card"><div class="cover '+(w.type===3?'draft':'')+'"><img loading="lazy" alt="" src="'+(pics[w.id]||egg)+'"></div>'+(w.type===3?'':mark(w))+'<h3><button data-id="'+w.id+'">'+esc(w.name)+'</button></h3><p>'+esc(w.intro)+'</p>'+meta(w)+'</article>'
}
function render(){
 let z=query.value.trim().toLowerCase(),tab=view==='saved',hero=!tab&&!z&&filter===-1
 $('#hero').hidden=!hero
 let markH=$('#heroMark'),l=data.picks.includes('window')
 markH.classList.toggle('on',l);markH.innerHTML=ic('mark');markH.setAttribute('aria-pressed',l);markH.setAttribute('aria-label',l?'取消收藏小窗':'收藏小窗')
 $$('nav [data-view]').forEach(b=>{b.classList.toggle('live',b.dataset.view===view);b.setAttribute('aria-current',view===b.dataset.view?'page':'false')})
 $('#title').textContent=z?'搜索结果':tab?'我的灵感夹':'灵感广场'
 let opts=tab?[[-1,'全部'],[4,'收藏'],[3,'我的草稿']]:[[-1,'全部'],[0,'已有作品'],[1,'概念设计'],[2,'开放想法']]
 $('#filters').innerHTML=opts.map(([i,t])=>'<button data-filter="'+i+'" class="'+(filter===i?'selected':'')+'" aria-pressed="'+(filter===i)+'">'+t+'</button>').join('')
 let matches=(tab?[...data.notes,...data.picks.map(find).filter(Boolean)]:works).filter(w=>(filter===-1||filter===w.type||filter===4&&w.type!==3)&&(!hero||w.id!=='window')&&(!z||[w.name,w.intro,w.question,w.tags,w.why,w.start,w.full].filter(Boolean).join(' ').toLowerCase().includes(z)))
 $('#grid').innerHTML=matches.map(card).join('')
 $('#nothing').hidden=matches.length>0
 if(!matches.length)$('#nothing').innerHTML='<img width="66" src="'+egg+'" alt=""><h3>'+(z?'还没有找到相关内容':tab&&filter===3?'还没有写下想法':'灵感夹里还空着')+'</h3><p>'+(z?'也许这个念头值得你亲自写下。':'看到让你心里一动的东西，就点一下右上角的书签。')+'</p><button class="cta" '+(z||filter===3?'data-act="new">写下想法':'data-view="discover">去逛逛')+'</button>'
}
function change(v){view=v;filter=-1;query.value='';render();window.scrollTo(0,0)}
query.oninput=()=>{render();window.scrollTo(0,0)}
function pop(html,cls=''){
 sheet.className=cls;body.innerHTML='<button class="close" data-act="close" aria-label="关闭">'+ic('x')+'</button>'+html
 sheet.setAttribute('aria-labelledby','dTitle')
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0;$('#dTitle').tabIndex=-1;$('#dTitle').focus({preventScroll:true})
}
function openCase(w){
 if(w.type===3){editor(w.base,w);return}
 const links=(w.links||[]).map(([t,u])=>'<a target="_blank" rel="noopener noreferrer" href="'+u+'">'+esc(t)+ic('link')+'</a>').join('')
 pop('<div class="detail"><div class="side"><img alt="'+esc(w.name)+'" src="'+pics[w.id]+'"><small>'+(w.type===0?'主题配图 · 原作见链接':w.type===1?'概念效果图':'灵感插画')+'</small>'+mark(w)+'</div><div class="read">'+meta(w)+'<h2 id="dTitle">'+w.name+'</h2><p class="quote">'+w.question+'</p><p>'+w.why+'</p><h3>从哪儿开始？</h3><p>'+w.start+'</p><div class="links">'+links+'</div><p class="quote">'+w.open+'</p><div class="buttons"><button class="cta" data-base="'+w.id+'">'+ic('pen',18)+' 我想到另一种做法</button></div></div></div>','project')
}
function rules(inForm=false){
 pop('<div class="plain"><div class="kicker">TAMAKO　/　社区约定</div><h2 id="dTitle">今天，只为喜欢的事花时间。</h2><p>欢迎一件花了三年才做完的作品，也欢迎一句刚冒出来的「要是能……」。有用、没用，熟练、笨拙，都有地方。</p><p class="quote">我们想给好奇心留块地方。下面这些内容，请留在别处。</p>'+principles.map(([h,n,y])=>'<div class="item"><h3>'+h+'</h3><p>'+n+'</p><p>'+y+'</p></div>').join('')+'<p class="quote">如果没人催、没人打分、也不用拿它证明什么，你还想继续折腾它吗？</p><p>我们看分享的内容和邀请别人做的事。职业、学历、收入，甚至创作工具，都不会替你回答这个问题。</p><div class="buttons"><button class="cta" data-act="'+(inForm?'back':'close')+'">'+(inForm?'继续写':'知道啦')+'</button></div></div>')
}
function credits(){
 pop('<div class="plain"><div class="kicker">TAMAKO　/　内容说明</div><h2 id="dTitle">这里的点子从哪儿来？</h2><p>「已有作品」收录了可访问的外部项目。每篇都有原作链接，相关提问与延伸构想由 TAMAKO 撰写。链接需要联网。</p><p class="quote">「概念设计」是尚未验证的设计构想。「开放想法」是一句值得继续聊的问题。它们都可以长成别的样子。</p><p>小窗、打印机、花器和鸟类观察的配图由 ImageGen 生成。其余封面由代码绘制。图片用于示意，未使用虚构的用户或参与数据。</p><p class="hint"><a href="'+infoFile+'" download="TAMAKO-配图提示词.txt">下载配图提示词</a></p><p>这是本地原型。草稿与收藏只保存在此浏览器，不会对外发布。清除浏览器数据后可能丢失，喜欢的草稿可以另存为文本。</p></div>')
}

function editor(base=null,note=null,unsaved=null){
 const w=base?find(base):null
 pop('<div class="plain"><div class="kicker">'+(note?'我的草稿':w?'灵感来自「'+esc(w.name)+'」':'半个想法也可以')+'</div><h2 id="dTitle">'+(w?'我还想到……':'写下想法')+'</h2><textarea aria-label="我的想法" placeholder="最近遇到了什么有趣的事、一直没弄明白的事，或者特别想动手做的东西？"></textarea><p class="hint">只存到本机灵感夹。这里留给爱好与创作，求职、考核、引流和派活请留在门外。 <button class="under" id="readMore">社区约定</button></p><div class="buttons"><button class="cta" id="save">存入灵感夹</button><button class="secondary" id="download">'+ic('download',17)+' 导出文本</button>'+(note?'<button class="under danger" id="remove">删除草稿</button>':'')+'</div></div>')
 const ta=$('textarea')
 ta.value=unsaved??note?.full??''
 ta.oninput=()=>{$('#save').disabled=$('#download').disabled=!ta.value.trim()}
 ta.oninput()
 $('#readMore').onclick=()=>{back=()=>editor(base,note,ta.value);rules(true)}
 $('#save').onclick=()=>{
  const s=ta.value.trim();if(!s)return
  const parts=s.split(/\n+/),len=Array.from(parts.shift())
  const name=len.slice(0,28).join('')+(len.length>28?'…':'')
  const item={id:note?.id||'user'+Date.now(),name,full:s,type:3,intro:len.slice(28).join('')+parts.join(' ')||'接着写……',tags:w?'来自「'+w.name+'」':'独立想法',base}
  data.notes=[item,...data.notes.filter(n=>n.id!==item.id)]
  persist()
  if(!isSecure){notify('浏览器无法保存，建议先导出文本。');return}
  sheet.close();change('saved');notify('已放进灵感夹')
 }
 $('#download').onclick=()=>{
  const a=document.createElement('a')
  const ref=w?'\n\n—— 灵感来自 TAMAKO「'+w.name+'」\n'+(w.links||[]).map(([name,url])=>name+' '+url).join('\n'):''
  a.href=URL.createObjectURL(new Blob(['\ufeff'+ta.value+ref],{type:'text/plain;charset=utf-8'}));a.download='TAMAKO-灵感草稿.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 if(note)$('#remove').onclick=()=>{
   if(!confirm('删除这份本地草稿？'))return
   data.notes=data.notes.filter(n=>n.id!==note.id);persist();sheet.close();render();notify('已删除')
 }
 ta.focus({preventScroll:true})
}
function toggle(id){
 const old=data.picks.includes(id)
 data.picks=old?data.picks.filter(s=>s!==id):[id,...data.picks]
 persist()
 if(view==='saved')render()
 $$('[data-like="'+id+'"]').forEach(b=>{
 b.classList.toggle('on',!old);b.setAttribute('aria-pressed',!old);b.setAttribute('aria-label',(old?'收藏':'取消收藏')+' · '+find(id).name)
 })
 notify(!isSecure?'当前浏览器只能临时保存':old?'已取消收藏':'已收藏到灵感夹')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 const d=b.dataset
 if(d.id)openCase(find(d.id))
 if(d.like)toggle(d.like)
 if(d.view)change(d.view)
 if(d.filter){filter=Number(d.filter);render()}
 if(d.base)editor(d.base)
 if(d.act==='new')editor()
 if(d.act==='credits')credits()
 if(d.act==='rules')rules()
 if(d.act==='close')sheet.close()
 if(d.act==='back'&&back)back()
})
sheet.addEventListener('click',e=>{if(e.target!==sheet)return;const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()})
sheet.addEventListener('close',()=>{document.body.appendChild(toast);body.innerHTML='';back=null})
render()
