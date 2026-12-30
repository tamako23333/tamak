const missing=()=>'<div class="tour"><h1>这里的内容已经搬走了</h1><button class="cta" data-view="discover">回到创作台</button></div>'
let curr='',positions={}
const route=()=>location.hash.slice(1)||'discover'
function go(s){
 if(sheet.open)sheet.close()
 if(route()===s){if(!dirty){filter=-1;query.value='';navigate(false)};return}
 location.hash=s
}
history.scrollRestoration='manual'
function navigate(check=true){
 if(!loaded)return
 if(sheet.open)sheet.close()
 const next=route()
 if(check&&curr===next)return
 if(check&&dirty&&!confirm('还有没存下来的改动。确定离开创作室？')){history.replaceState({},'','#'+curr);return}
 if(curr)positions[curr]=window.scrollY
 const [a,b,c]=next.split('/')
 for(const link of document.querySelectorAll('header nav a')){
  if(link.hash===({ask:'#board0',work:'#hall',studio:'#hall'})[a])link.setAttribute('aria-current','page')
  else link.removeAttribute('aria-current')
 }
 if(['discover','explore','topic','saved'].includes(a)){
  location.replace(a==='saved'?'/#notes':a==='topic'?'/#clubs':'/#board0');return
 }
 if(online.on&&!signed()&&['studio','ask','saved'].includes(a)){
   home.hidden=true;sectionPage.hidden=false;sectionPage.innerHTML='<a href="/#board0">← 返回创作台</a>';account();return
 }
 clearTimeout(saveTick);editing=null
 if(a!=='studio'){book=null;dirty=false;previewing=false}
 curr=next;view=a;filter=-1;query.value='';sectionPage.innerHTML=''
 home.hidden=!(a==='discover'||a==='saved')
 sectionPage.hidden=!home.hidden
 $$('nav [data-view]').forEach(btn=>btn.classList.toggle('live',btn.dataset.view===(a==='topic'?'explore':a)))
 const avatar=$('#self')
 if(a==='person'&&avatar.dataset.go==='person/'+b)avatar.setAttribute('aria-current','page')
 else avatar.removeAttribute('aria-current')
 document.title='TAMAKO · 好奇心万事屋'
 if(!home.hidden){filter=a==='discover'?null:-1;render()}
 else if(a==='q')questionPage(getQ(b))
 else if(a==='ask')askPage(b)
 else if(a==='work')mountArticle(findWork(b))
 else if(a==='explore')sectionPage.innerHTML=explore()
 else if(a==='topic'){try{sectionPage.innerHTML=subjectPage(decodeURIComponent(b))}catch{sectionPage.innerHTML=missing()}}
 else if(a==='person')sectionPage.innerHTML=profile(b)
 else if(a==='studio'&&b==='drafts'){
  const list=data.notes.filter(w=>w.user&&w.type===3&&w.author===joinUser())
  sectionPage.innerHTML='<div class="editPage"><h1>作品草稿</h1><p>仅保存在这台设备上。</p>'+list.map(w=>'<p><button class="secondary" data-edit="'+w.id+'">'+esc(w.name)+' ↗</button></p>').join('')+'<button class="cta" data-go="studio">＋ 新作品</button></div>'
 }
 else if(a==='studio'){startBook(b,c);drawStudio()}
 else sectionPage.innerHTML=missing()
 if(!sectionPage.hidden&&!sectionPage.querySelector('.tour'))decorateCommunity()
 if(sectionPage.querySelector('h1'))document.title=sectionPage.querySelector('h1').textContent+' · TAMAKO'
 window.scrollTo(0,(a==='discover'||a==='saved'||a==='explore')&&check?positions[next]||0:0)
}
function toggle(id,applied=false){
 if(online.on&&!applied)return communityReaction('pick',id,!data.picks.includes(id),()=>toggle(id,true))
 const old=data.picks.includes(id)
 data.picks=old?data.picks.filter(s=>s!==id):[id,...data.picks];persist()
 if(view==='saved')render()
 if(view==='person'&&curr==='person/me')sectionPage.innerHTML=profile('me')
 $$('[data-like="'+id+'"]').forEach(b=>{
  b.classList.toggle('on',!old);b.setAttribute('aria-pressed',!old);b.setAttribute('aria-label',(old?'收藏':'取消收藏')+' · '+find(id).name)
 })
 notify(!isSecure?'当前浏览器只能临时保存':old?'已取消收藏':'已收藏到灵感夹')
}
function credits(){
 pop('<div class="plain"><h2 id="dTitle">关于这些作品</h2><p>社区内容由成员发布，引用和转载前请征得原作者同意。</p></div>')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return
 const d=b.dataset
 if(d.queue){filter=d.queue;front();return}
 if(d.also){let id=joinUser()+':'+d.also;const update=()=>{data.also??=[];data.also=data.also.includes(id)?data.also.filter(v=>v!==id):[...data.also,id];persist();$$('[data-also]').filter(el=>el.dataset.also===d.also).forEach(el=>{el.classList.toggle('yes',data.also.includes(id));el.setAttribute('aria-pressed',el.classList.contains('yes'));if(el.classList.contains('echo'))return;el.innerHTML=ic('same',17)+'我也有这困扰 '+(countQ(getQ(d.also))||'')});if(filter==='我也遇到')front()};if(online.on)return communityReaction('also',d.also,!data.also.includes(id),update);update();return}
 if(d.action==='switch'){online.on?account():switcher();return}
 if((d.view==='saved'||['ask','studio'].includes(d.go?.split('/')[0]))&&!memberOnly())return
 if(d.view||d.go)go(d.go||d.view)
 if(d.id){const w=find(d.id);go((w?.type===3?'studio/edit/':'work/')+d.id)}
 if(d.edit)go('studio/edit/'+d.edit)
 if(d.like)toggle(d.like)
 if(d.follow)follow(d.follow)
 if(d.jump)document.getElementById(d.jump)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
 if(d.filter){filter=Number(d.filter);render();if($('#title').getBoundingClientRect().top<0)$('#title').scrollIntoView()}
 if(d.act==='credits')credits()
 if(d.act==='rules')rules()
 if(d.act==='close')sheet.close()
 if(d.action==='publish'){action(b,()=>studioDo('publish'));return}
 if(d.action==='profile')editProfile()
 else if(d.action)studioDo(d.action)
 if(d.add||d.order!==undefined||d.cut!==undefined||d.topic)moveBlock(d)
})
sheet.addEventListener('click',e=>{if(e.target!==sheet||$('#privateKey'))return;const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()})
sheet.addEventListener('close',()=>{document.body.appendChild(toast);body.innerHTML='';back=null})
query.oninput=()=>{
 const q=query.value
 if(home.hidden){
   if(dirty){notify('正在编辑，请先保存。');return}
   history.pushState({},'','#discover')
   navigate(false);query.value=q;query.focus()
 }
 render();window.scrollTo(0,0)
}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}})
window.addEventListener('hashchange',()=>navigate())
;(async()=>{
 try{
  for(const s of JSON.parse($('#agent-posts').textContent)){
   if(!/^agent-[a-f0-9]+$/.test(s.id))continue
   bundled.push({...checked(s.doc,s.id,!s.publish),author:'me'})
  }
 }catch(e){notify('有一份投稿未能载入 · '+e.message)}
 await Promise.all([loadStore(),openFields()])
 await cloudRead(true)
 refreshWorks()
 if(!online.on){$('#self').dataset.go='person/'+joinUser();$('#self').innerHTML='<img src="'+artFace(joinUser())+'" alt="我的主页">'}

 window.TAMAKO=Object.freeze({submit,spec,load:id=>{const w=findWork(id);return w?.user?asJson(w):null}})
 loaded=true;navigate(false)
})()
