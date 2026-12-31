const photos=["/trip/images/dl-xinghai.jpg", "/tamako/album.webp", "/tamako/midnight.webp", "/trip/images/cc-jingyuetan.jpg", "/tamako/dusk.webp", "/tamako/bird.webp", "/tamako/window.webp", "/tamako/vase.webp", "/trip/images/hrb-zaoshi.jpg", "/trip/images/cbs-mojie.jpg", "/tamako/tamako.svg", "/tamako/run.webm", "/tamako/dusk.webm"]
// User index 6 is reserved for the signed-in member.
const users=Array(6).fill(''),bios=Array(6).fill('')
const groups=['带爸妈出门','旧物和记忆','城里散步','和小动物住','异地生活']
users.push('我');bios.push('社区成员');groups.push('其他奇想')

const $=s=>document.querySelector(s),main=$('main'),d=$('dialog'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let state={works:[],ideas:[],comments:{},joined:[],stars:[]},galleryDB,section=0
function pop(title,html){d.innerHTML='<div class="flex"><h3 class="grow">'+title+'</h3><button aria-label="关闭" onclick="d.close()" style="font-size:22px">×</button></div><hr>'+html;d.showModal();d.scrollTop=0}
d.onclick=e=>{if(e.target===d&& (e.clientX<d.getBoundingClientRect().left||e.clientX>d.getBoundingClientRect().right))d.close()}

function home(n=section,query=$('header input').value){
 section=n
 const term=query.trim().toLowerCase()
 const labels=['全部','独立创作','社区共创','我的收藏','我的作品']
 const list=state.works.map((w,i)=>({w,i})).filter(({w,i})=>{
  const match=[w.visible,w.visible&&w.origin==='',w.visible&&w.origin!=='',state.stars.includes(i),w.mine][n]
  return match&&[w.title,w.desc,users[w.u],...w.topics,posts[w.origin]?.title].join(' ').toLowerCase().includes(term)
 }).reverse()
 const cards=list.map(({w,i})=>{
  const url='#work/'+w.id,source=posts[w.origin],star=state.stars.includes(i)
  return `<article class="folio">
   <a href="${url}" class="folioCover">${w.pic.endsWith('.svg')?`<strong>${esc(w.title)}</strong>`:`<img src="${esc(w.pic)}" loading="lazy" alt="">`}</a>
   <div class="folioLine"><a href="${url}">${esc(w.title)}</a><button aria-label="收藏作品" aria-pressed="${star}" onclick="starWork(${i})">${star?'★':'☆'}</button></div>
   <div class="folioMeta">${authorLink(w.u)} · ${source?'社区共创':w.visible?'独立创作':'个人作品栏'}</div>
   ${source?`<a class="folioFrom" href="#${postLink(w.origin)}">↳ ${esc(source.title)}</a>`:''}
  </article>`
 }).join('')
 main.innerHTML=`<section class="showroom">
 <div class="folioHead"><h1>作品板</h1><button onclick="enter()">去创作台 ↗</button></div>
 <div class="folioTabs">${labels.map((label,i)=>`<button aria-pressed="${n===i}" onclick="home(${i})">${label}</button>`).join('')}${cloud.me?'<a href="#studio/drafts">草稿箱</a>':''}</div>
 ${cards?'<div class="folioGrid">'+cards+'</div>':term?'<p>没有找到相关作品。</p>':n===3?'<p>还没有收藏作品。</p>':`<div class="folioEmpty"><div><h2>${n===2?'还没有共创作品':'这里还没有作品'}</h2><p>${n===2?'从一个真实的困扰开始。':'自己做的，和大家一起做的，都可以放在这里。'}</p><a class="primary" href="#studio">＋ 发布作品</a></div>
 <button class="folioPortal" onclick="enter(0)"><canvas></canvas><span>从一个问题开始 ↗</span><b>${esc(posts[0].title)}</b></button></div>`}
 </section>`
 if($('.folioPortal canvas'))paint($('.folioPortal canvas'),'gate')
}
function starWork(i){
 act(async()=>{
  const enabled=!state.stars.includes(i)
  await callTown('react',{kind:'pick',target:state.works[i].id,enabled})
  state.stars=enabled?[...state.stars,i]:state.stars.filter(j=>j!==i)
  if($('.showroom'))home()
 })
}
function paint(c,type,finish){
let ctx=c.getContext('2d'),start=performance.now(),gate=type==='gate',warp=type==='warp',seed=42,r=()=>((seed=seed*16807%2147483647)/2147483647),dots=Array.from({length:gate?1100:1650},()=>[r(),r(),r(),r()])
function draw(now){
if(!c.isConnected||c.closest('dialog:not([open])'))return
let w=c.clientWidth,h=c.clientHeight,t=(now-start)/1000,k=Math.min(t/1.48,1),z=Math.min(devicePixelRatio,1.6)
if(c.width!==Math.floor(w*z)||c.height!==Math.floor(h*z)){c.width=w*z;c.height=h*z;ctx.scale(z,z)}
let x=gate&&w>h?w*.79:w*.5,y=gate?(w>h?h*.5:h*.39):h*.5,R=Math.min(w,h)*(gate?.32:.47)
function glow(a,b,size,color){let g=ctx.createRadialGradient(a,b,0,a,b,size);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(a-size,b-size,size*2,size*2)}
ctx.globalCompositeOperation='source-over';ctx.fillStyle='#020e21';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter'
glow(x,y,R*2.4,'#084166')
{
let radius=R*(warp?.29+3*k**4:1)
glow(x,y,radius*1.38,'#2660aa')
for(let j=0;j<48;j++){ctx.beginPath();for(let m=0;m<=120;m++){let a=m*Math.PI/60,l=radius*(.84+j*.006+.098*Math.sin(3*a+t+j*.069)+.055*Math.cos(5*a-t*.6+j*.12));ctx.lineTo(x+l*Math.cos(a),y+l*Math.sin(a))}ctx.strokeStyle=j%3?'#41edff28':'#a78aff44';ctx.stroke()}
ctx.globalCompositeOperation='source-over';glow(x,y,radius*.98,'#010417');ctx.globalCompositeOperation='lighter'
}
for(let [a,b,f,g] of dots){
let px,py
{let angle=a*6.28+t*.18+b*1.6,rr=warp?R*.039/Math.max(.012,(b+1-k*k*.93)%1):R*(.67+1.78*b*b);px=x+Math.cos(angle)*rr;py=y+Math.sin(angle)*rr
if(warp){ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+(px-x)*k*.72,py+(py-y)*k*.72);ctx.strokeStyle=f>.5?'#81ffffaa':'#a9caff99';ctx.stroke();continue}
}
ctx.fillStyle=f>.92?'#befff8cc':'#7ac9f574';ctx.fillRect(px,py,g*1.8,g*1.8)
}
if(warp){ctx.fillStyle='rgba(184,247,255,'+Math.max(0,(k-.78)*4.6)+')';ctx.fillRect(0,0,w,h);if(k>=1)return finish()}
if(!reduced)requestAnimationFrame(draw)}
requestAnimationFrame(draw)}
function enter(i){d.close();let c=document.createElement('canvas'),done=false;function go(){if(done)return;done=true;c.remove();location.hash=i==null?'board0':postLink(i)}
if(reduced)return go();c.className='warp';c.onclick=go;document.body.append(c);paint(c,'warp',go)}
const labels=['★ 悬赏','✦ 想法','闲聊','合作广告','已解决'],tabs={0:'创作台',1:'创作台',3:'合作广告',4:'我的'}
const db={own:[],talk:{},save:[],closed:{},time:{},pins:{}}
// Only the original submission has a public numeric link (#p17). Cloud posts use UUIDs.
const posts=fieldNotes()
let mode=0,sort=0,search='',lastY=0
const comments=i=>[...posts[i].lines,...(db.talk[i]||[])],closed=i=>posts[i].type===4||db.closed[i],name=u=>'<span class="face" style="background:'+['#a9d7ff','#ffcd9f','#bdedbb','#ffe046','#d5bdff','#ffb3d7','#75f4d3' ][u%7]+'">'+users[u][0]+'</span>'+users[u]
function header(room,hall=false){
 const asking=location.hash==='#ask'||location.hash.startsWith('#ask/')
 const inClub=room!=null,personal=!hall&&!inClub&&!asking&&mode===4&&!location.hash.startsWith('#new')
 const desk=asking||(!hall&&!inClub&&!personal&&mode!==3)
 $('header').innerHTML=`<div class="wrap townNav">
 <a href="#hall" title="返回作品板"><img src="${photos[10]}" alt="TAMAKO"></a>
 <nav aria-label="社区分区">
 <a href="#clubs" class="${inClub?'on':''}"><svg viewBox="0 0 24 24"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 9h8M8 13h5"/></svg>聊天板</a>
 <a href="#board0" class="${desk?'on':''}"><svg viewBox="0 0 24 24"><path d="M15 5l4 4M4 20l4-1L21 6l-4-4L4 15zM13 20h8"/></svg>创作台</a>
 <a href="#hall" class="${hall?'on':''}"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m4 17 5-5 4 4 3-3 5 5"/><circle cx="15" cy="9" r="1"/></svg>作品板</a>
 </nav>
 <div class="grow"></div>
 <input aria-label="搜索帖子" placeholder="${hall?'搜作品、作者…':inClub?'搜频道、聊天…':personal?'搜我的动态…':'搜需求、线索…'}" value="${hall||inClub?'':esc(search)}">
 <a class="primary" ${inClub?`onclick="event.preventDefault();focusChat(${room})"`:''} href="${hall?'#studio':inClub?'#clubs':'#new'}">${hall?'＋ 发布作品':inClub?'＋ 发帖':'＋ 发起创作'}</a>
 <a class="selfLink" href="#board4" title="我的创作空间" aria-label="我的" ${personal?'aria-current="page"':''}>${cloud.me?faceImage(6,esc(Array.from(cloud.name)[0])):'我的'}</a>
 </div>`
 $('header input').oninput=e=>{
  if(hall)return home(section,e.target.value)
  if(inClub){if(!zoneOf(-1))history.replaceState({},'',room<0?'#clubs':'#club'+room);return forumPage(room,e.target.value)}
  search=e.target.value;if(location.hash!=='#notes'&&!location.hash.startsWith('#board'))history.replaceState({},'','#board'+mode);board()
 }
}
let intent=''
function board(){if(mode===4)return shelf===6?inspiration():mySpace();let ids=posts.map((p,i)=>i).reverse()
const partner=ids.find(i=>posts[i].type===3)
ids=ids.filter(i=>{let p=posts[i];return (!intent||mode===3||(p.fun?'fun':'solve')===intent)&&(p.type!==3||mode===3)&&(p.club==null||mode===4)&&[true,p.type===0,p.type===1,p.type===3,p.u===6||db.save.includes(i)||db.also.has(qid(i))||participates(i)][mode]&&(!search||[p.title,p.body,p.prize,users[p.u],...comments(i).map(a=>a[1])].join(' ').toLowerCase().includes(search.trim().toLowerCase()))&&(sort<2|| (sort===2?!closed(i)&&[0,1].includes(p.type):closed(i)))})
if(sort===1||mode===3)ids.sort((a,b)=>(db.time[b]||0)-(db.time[a]||0))
else ids.sort(rankDemand)
if(mode===0&&!intent&&!sort&&!search&&partner!=null)ids.splice(Math.min(4,ids.length),0,partner)
if(mode===3){
 main.innerHTML=`<div class="tool row"><h1>合作广告</h1><div class="grow"></div><a class="primary" href="#partner">＋ 发布合作广告</a></div><div class="paper">${ids.map(i=>'<p><a class="link" href="#'+postLink(i)+'">'+esc(posts[i].title)+' ↗</a></p>').join('')||'暂无合作广告'}</div>`
 return
}
deskList(ids)
}
const back=()=>'<div class="tool row"><a class="chip" href="#board'+mode+'">← 返回'+tabs[mode]+'</a></div>'
function toggle(i){act(async()=>{const enabled=!db.save.includes(i);await action(i,'watch',{enabled});db.save=enabled?[...db.save,i]:db.save.filter(j=>j!==i);$('#follow').textContent=enabled?'★ 已关注':'☆ 关注'})}
function pin(i,j){act(async()=>{let l=db.pins[i]??=[],enabled=!l.includes(j);await action(i,'pin',{target:floorId(i,j),enabled});if(enabled)l.push(j);else l.splice(l.indexOf(j),1);detail(i);jump(j)})}
function finish(i){let s=prompt('后来怎么样了？');if(s?.trim())respond(i,s,'结案',0)}
function partnerForm(){
 if(!cloud.partnerPublisher)return
 main.innerHTML='<div class="tool row"><a class="chip" href="#board3">‹ 合作广告</a></div><form class="paper postform"><h2>发布合作广告</h2><label>合作方与标题<input required maxlength="65" name="headline"></label><textarea name="copy" required maxlength="2500" placeholder="介绍合作内容、参与方式和时间"></textarea><small>标注为合作广告。创作台只展示最新一条，撤回后会显示上一条。</small><button class="primary">发布合作广告</button></form>'
 $('.postform').onsubmit=e=>{
  e.preventDefault()
  const title=e.target.headline.value.trim(),body=e.target.copy.value.trim()
  if(title&&body)newTopic({title,body,type:3})
 }
}
function compose(){
 if(location.hash==='#ask'||location.hash.startsWith('#ask/')){scrollTo(0,0);askPage(cloud.me?location.hash.slice(5)||undefined:undefined);return}
 location.hash='#ask'
}

function route(){
 if(!cloud.ready)return
 if(typeof askState!=='undefined'&&askState&&askDirty&&!(location.hash==='#ask'||location.hash.startsWith('#ask/')))askFlush()
 if(/^#(?:studio|work|person)(?:\/|$)/.test(location.hash)){location.reload();return}
 d.close();
 let [h,focusId]=location.hash.slice(1).split('~')
 if(h==='sea'||/^wave(?:[0-9]+|u[0-9a-f]{32})$/.test(h)){
  h=h==='sea'?'board0':h.replace(/^wave/,'p')
  history.replaceState({},'',location.hash.replace(/^#(sea|wave)/,m=>m==='#sea'?'#board0':'#p'))
 }
 if(h==='email'||h==='login'){const email=h==='email';location.hash='board4';window.addEventListener('hashchange',()=>email?mailSettings():account(),{once:true});return}
 if(h==='notes'){h='board4';shelf=6}else if(h==='board4'&&shelf===6)shelf=0
 if(h==='board2'){h='board0';history.replaceState({},'',location.hash.replace('#board2','#board0'))}
 const legacy=h.match(/^(wave|p)(\d+)$/)
 if(legacy)h=legacy[2]==='17'?legacy[1]+'0':'board0'
 const deep=h.match(/^(wave|p)(u[0-9a-f]{32})$/)
 if(deep){let n=posts.findIndex(p=>p.id===deep[2]);h=n===-1?'board0':deep[1]+n}
 if((['board3','partner'].includes(h)&&!cloud.partnerPublisher)){
  h='board0';history.replaceState({},'','#board0')
 }
 const roomRoute=h.match(/^(?:club|chat)(0|[1-9]\d?)$/)
 const roomIndex=roomRoute&&clubs[+roomRoute[1]]?+roomRoute[1]:null
 const inZone=!!zoneOf(-1)
 const askRoute=h.match(/^ask(?:\/(u[a-f0-9]{32}))?$/)
 let town=inZone||roomIndex!=null||!!askRoute||/^(board[0-4]|partner|clubs|new|register|(?:wave|p)\d+)$/.test(h)
 if(!town&&/^work\d+$/.test(h)&&state.works[+h.slice(4)]){location.replace('#work/'+state.works[+h.slice(4)].id);return}
 document.querySelectorAll('body>header,body>footer').forEach(el=>el.remove())
 main.className='wrap';document.querySelector('.townStatus')?.remove()

 main.insertAdjacentHTML('beforebegin','<header></header>');main.insertAdjacentHTML('afterend','<footer>TAMAKO 社区</footer>')
 if(!town){header(null,true);scrollTo(0,0);home(h==='hall'?section:0,'');return}
 if(/^board[0-4]$/.test(h)){let next=+h.slice(-1);if(mode!==next){if(location.hash!=='#notes')shelf=0;if(mode>1||next>1){search='';sort=0}lastY=0;deskFocus=-1}mode=next
 if(focusId)deskFocus=posts.findIndex((_,j)=>qid(j)===focusId)
 }
 const room=h==='clubs'||inZone?-1:roomIndex!=null?roomIndex:/^p\d+$/.test(h)?posts[+h.slice(1)]?.club:null
 header(room);$('body>header').insertAdjacentHTML('afterend',statusBar(true));let match=h.match(/^(?:p|wave)(\d+)$/)
 if(room!=null&&!h.startsWith('p')){scrollTo(0,0);forumPage(room);if(h.startsWith('chat'))focusChat(room);return}
 if(h==='partner'){partnerForm()}else if(h==='new'){if(cloud.me)compose();else{board();account()}}else if(askRoute){if(cloud.me)askPage(askRoute[1]);else{board();account()}}else if(h==='register'){board();account(true)}else if(match&&posts[+match[1]]){let i=+match[1];detail(i)
 if(focusId){
  const n=comments(i).findIndex((_,j)=>floorId(i,j+1)===focusId)
  if(n>=0){onlyOP=false;floors();requestAnimationFrame(()=>{if(current===i&&$('.thread'))jump(n+1)})}
  else if(contributions(i).some(row=>row.id===focusId))requestAnimationFrame(()=>showStep(focusId))
 }
 }
 else{board();scrollTo(0,lastY);return}scrollTo(0,0)
}
document.addEventListener('click',e=>{if(e.target.closest('.desk a')&&$('.desk'))lastY=scrollY;if(e.target.closest('.townNav nav a,.selfLink')){activeTag='';intent='';shelf=0;deskFocus=-1;lastY=0;search='';sort=0;if(e.target.closest('a').hash===location.hash)route()}})
window.onhashchange=()=>{if(/^#(?:p|wave)u[0-9a-f]{32}$/.test(location.hash)&&!posts.some(p=>p.id&&location.hash.endsWith(p.id)))location.reload();else route()};history.scrollRestoration='manual';


function related(i){return (posts[i].club==null&&posts[i].type!==3&&cloud.me&&(posts[i].u===6||participates(i))?'<p><a class="link" href="#studio/question/'+qid(i)+'">＋ 发布共创作品</a></p>':'')+state.works.map((w,n)=>w.origin!==''&&w.origin===i?'<p><a class="chip" href="#work/'+w.id+'">共创作品 · '+esc(w.title)+' ↗</a></p>':'').join('')}
const contributionTags=['素材','线索','猜想','试过的方案','现成方案','试用反馈','新版本']
const oldContributions={'试过了':'试过的方案','现成办法':'现成方案'}
const contributions=i=>db.contributions?.[i]||[]
const keyReactionCount=5
function publicIntelTag(k,featured){
 const tag=oldContributions[k]||k
 if(k==='结案')return '解决记录'
 if(contributionTags.includes(tag))return tag
 return featured?'精选讨论':null
}
function intelRows(i,c){
 const p=posts[i],items=[...contributions(i)]
 c.forEach(([u,text,k,,at,id],j)=>{
  const tag=publicIntelTag(k,db.pins[i]?.includes(j+1)||scores(i,j+1,k).tag)
  if(tag)items.push({u,text,tag,at,id,n:j+1})
 })
 items.sort((a,b)=>a.at-b.at)
 return [{u:p.u,text:p.body||p.title,tag:'起因',at:p.created,n:0},...items]
}
function intelText(text){
 return String(text).split(/(https?:[^\s<>"'，。！？、）]+)/gi).map(part=>{
  if(/^https?:\/\//i.test(part)){
   try{
    const url=new URL(part)
    if(!url.username&&!url.password)return `<a href="${esc(url.href)}" target="_blank" rel="noopener noreferrer nofollow ugc">${esc(part)} ↗</a>`
   }catch{}
  }
  return esc(part)
 }).join('')
}
const inventoryArt={
 '模型':['#d8efe9','#13745f','<path fill="currentColor" opacity=".17" d="M4 8l12 7v14L4 22z"/><path d="M16 2 4 9v14l12 7 12-7V9zM4 9l12 7 12-7M16 16v14M10 5.5l12 7"/>'],
 '贴图':['#e1edff','#4164ad','<rect x="3" y="5" width="26" height="22" rx="3"/><circle cx="11" cy="12" r="3"/><path d="M4 23l7-6 4 4 7-9 7 9" fill="currentColor" fill-opacity=".18"/>'],
 '音频':['#f4e3ff','#8952ae','<path d="M4 14v4m5-9v14m5-19v24m5-17v10m5-15v20m5-12v4" stroke-width="3"/>'],
 '代码':['#d9f2f8','#146b86','<path d="M10 9l-7 7 7 7m12-14 7 7-7 7M19 5l-6 22"/>'],
 '动画':['#ffe7dc','#b55732','<rect x="3" y="5" width="26" height="22" rx="3"/><path d="M13 11l8 5-8 5zM3 10h4M3 16h4M3 22h4M25 10h4M25 16h4M25 22h4"/>'],
 '文档':['#fff0c7','#966211','<path d="M7 3h12l7 7v19H7zM19 3v8h7M11 16h11m-11 6h7"/>'],
 '其他':['#e9edf3','#54647c','<path d="M3 10V6h10l3 4h13v16H3zM3 14h26"/>']
}
function itemArt(kind,icon={}){
 const [base,defaultInk,path]=inventoryArt[kind]||inventoryArt['其他']
 const bg=/^#[a-f0-9]{6}$/i.test(icon.color)?icon.color:base
 const [r,g,b]=bg.slice(1).match(/../g).map(v=>parseInt(v,16))
 const ink=bg===base?defaultInk:(r*.3+g*.59+b*.11<145?'#ffffff':'#183345')
 if(icon.image&&/^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/.test(icon.image))return `<span class="itemArt" style="background:${bg}"><img alt="" loading="lazy" src="${icon.image}"></span>`
 if(icon.glyph)return `<span class="itemArt" style="background:${bg};color:${ink}"><span class="itemGlyph ${iconChars(icon.glyph).length>1?'double':''}">${esc(icon.glyph)}</span></span>`
 return `<span class="itemArt" style="background:${bg};color:${ink}"><svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${path}</svg></span>`
}
function publicLink(value){
 try{
  if(!/^https?:\/\/[^\s]+$/i.test(value))return
  const url=new URL(value)
  if(!url.username&&!url.password)return url
 }catch{}
}
function itemInfo(r){
 const lines=r.text.trim().split('\n'),url=publicLink(lines.at(-1).trim())
 if(url)lines.pop()
 const body=lines.join('\n').trim()
 return {body,url,title:body.split('\n')[0]||url?.hostname||r.tag}
}
function versionLabel(url){
 const release=url.hostname==='github.com'&&url.pathname.match(/^\/([^/]+)\/([^/]+)\/releases\/tag\/(.+?)\/?$/)
 if(release){
  let tag=release[3]
  try{tag=decodeURIComponent(tag)}catch{}
  return tag+' · GitHub / '+release[2]
 }
 return url.hostname+url.pathname
}
function itemUrl(url,label){
 return `<a class="itemURL" href="${esc(url.href)}" target="_blank" rel="noopener noreferrer nofollow ugc" title="${esc(url.href)}">${esc(label)} ↗</a>`
}
function itemAuthor(r){
 return `<div class="itemBy"><span>${authorLink(r.u)}</span><small>${dateAt(r.at)}</small></div>`
}
function assetAvatar(u){
 const id=cloud.ids[u]
 if(!id)return ''
 const color=['#ffde9f','#c5defd','#badfc4','#ffc6cf'][id.charCodeAt(1)%4]
 const mark=['hill','bird','house','moon'][id.charCodeAt(2)%4]
 if(cloud.avatars?.[u])return `<a class="assetAvatar" href="/#person/${id}" aria-label="查看 ${users[u]} 的主页">${faceImage(u,'')}</a>`
 return `<a class="assetAvatar" href="/#person/${id}" aria-label="查看 ${users[u]} 的主页"><svg viewBox="0 0 300 300" aria-hidden="true" style="background:${color}"><g transform="translate(0 40)">${avatarMark({mark})}</g></svg></a>`
}
function itemDetail(i,k){
 const r=intelRows(i,comments(i))[k]
 if(!r)return
 const {body,url}=itemInfo(r)
 const title=r.tag==='素材'?('素材 · '+(r.kind||'其他')):r.tag
 const author=cloud.ids[r.u]?`<a href="/#person/${cloud.ids[r.u]}">${users[r.u]} · 作者主页 ↗</a>`:users[r.u]
 pop(esc(title),`<div class="itemDetail">
 <div class="detailBy">${r.tag==='素材'?`${itemArt(r.kind,r.icon)}<small>${dateAt(r.at)}</small>${r.u===6&&r.n==null?`<button class="editAsset" onclick="editAssetIcon(${i},'${r.id}')">更换图标</button>`:''}${assetAvatar(r.u)}`:`<div>${author}<small>${dateAt(r.at)}</small></div>`}</div>
 ${body?`<div class="itemBody">${intelText(body)}</div>`:''}
 ${url?itemUrl(url,url.hostname+url.pathname):''}
 <div class="stepLinks">${r.n!=null?`<a href="#${postLink(i)}${r.n?'~'+floorId(i,r.n):''}" onclick="d.close();if(location.hash===this.hash)jump(${r.n})">${r.n?'查看 '+(r.n+1)+' 楼':'查看原帖'} ↗</a>`:
 `<button onclick="copyStep(this,${i},'${r.id}')">复制贡献链接</button>${manageContent(r.id,r.u===6)}`}</div></div>`)
}
function intel(i,c,compact=false){
 const p=posts[i]
 if(p.type===3)return compact?'':'<aside class="paper"><h2>合作广告</h2><p>由 TAMAKO 站长发布</p></aside>'
 if(p.club!=null)return ''
 const rows=intelRows(i,c).map((r,k)=>({...r,k})).reverse()
 const group=t=>rows.filter(r=>r.tag===t)
 const assets=group('素材'),versions=group('新版本'),feedback=group('试用反馈')
 const add=(tag,label)=>`<button class="blockAdd" onclick="contribute(${i},'${tag}')" aria-label="${label}">＋ ${label}</button>`
 function deck(tag,list,button,render){
  return `<div class="intelBlock deck"><div class="blockHead">${icon(tag)}<strong>${tag}</strong>${list.length?`<small>${list.length}</small>`:''}${add(tag,button)}</div>
  ${list.length?`<div aria-live="polite">${list.map((r,j)=>`<div class="deckPage" ${j?'hidden':''}>${render(r,itemInfo(r))}</div>`).join('')}</div>${list.length>1?`<div class="deckNav"><button onclick="turnItem(this,-1)" aria-label="上一条${tag}">‹</button><span>1 / ${list.length}</span><button onclick="turnItem(this,1)" aria-label="下一条${tag}">›</button></div>`:''}`:''}</div>`
 }
 const people=new Set(rows.map(r=>r.u))
 const icons={
  起因:'M5 13a7 7 0 1 1 3 4L3 20z M9 10h6 M9 13h3',
  线索:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  猜想:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9z M10 21h4',
  素材库:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10',
  方案:'M3 7l9-5 9 5-9 5z M3 12l9 5 9-5 M3 17l9 5 9-5',
  试用反馈:'M4 4h16v13h-9l-5 4v-4H4z M8 10l3 3 5-5'
 }
 const icon=t=>icons[t]?`<svg class="flowIcon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[t]}"/></svg>`:''
 function branch(tag){
  const list=group(tag)
  const action=list.length?'showGroup':'contribute'
  return `<div class="flowChoice">
   <button class="choiceRead" onclick="${action}(${i},'${tag}')" aria-label="${list.length?'查看':'添加'}${tag}">
    <span>${icon(tag)}${tag} ${list.length?`<small>${list.length}</small>`:''}</span>
    ${list.length?`<span class="choiceText">${esc(list[0].text)}</span>`:''}
   </button>
   ${list.length?`<button class="branchPlus" aria-label="添加${tag}" onclick="contribute(${i},'${tag}')">＋</button>`:'<span class="branchPlus" aria-hidden="true">＋</span>'}
   ${list.length?`<div class="choiceFoot">${[...new Set(list.map(r=>r.u))].slice(0,3).map(assetAvatar).join('')}<button onclick="showGroup(${i},'${tag}')">查看 ${list.length} 条 ›</button></div>`:''}
  </div>`
 }
 const extra=tag=>group(tag).length?`<button class="flowExtra" onclick="showGroup(${i},'${tag}')">${tag} · ${group(tag).length} ↗</button>`:''
 return `<aside class="intelPanel ${compact?'inlineIntel':''}" data-topic="${i}">
 <div class="intelHead"><button class="intelToggle" aria-expanded="${innerWidth>850}" onclick="foldIntel(this)"><strong>可公开情报</strong><span>${people.size} 人参与</span></button>
 <button class="intelZip" title="打包公开情报给 AI Agent" aria-label="下载公开情报 ZIP" onclick="downloadIntel(${i},this)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>ZIP</button>
 <button class="addStep" aria-label="提交贡献" title="提交贡献" onclick="contribute(${i})">＋</button></div>
 <div class="intelStatus" role="status"></div><div class="intelList">
 <div class="intelBlock flowOrigin">
  <div class="blockHead">${icon('起因')}<strong>起因</strong><span class="originUser">${authorLink(p.u)}</span></div>
  <button class="originItem" onclick="itemDetail(${i},0)">${esc(p.body||p.title)}</button>
  ${extra('精选讨论')}
 </div>
 <div class="intelGroups flowFork">${branch('线索')}${branch('猜想')}</div>
 <div class="intelBlock flowStock"><div class="blockHead">${icon('素材库')}<strong>素材库</strong>${assets.length?`<small>${assets.length}</small>`:''}${add('素材','放入素材')}</div>
 <div class="itemGrid">${assets.map(r=>{
  const {title}=itemInfo(r),kind=r.kind||'其他'
  return `<div class="assetCell" data-asset="${r.id}"><button class="itemSlot" onclick="itemDetail(${i},${r.k})" title="${esc(kind+' · '+title)}">${itemArt(kind,r.icon)}<b>${esc(title)}</b></button>${assetAvatar(r.u)}</div>`
 }).join('')}${!assets.length?`<button class="vacantSlot" aria-label="添加第一份素材" onclick="contribute(${i},'素材')">＋</button><span></span><span></span><span></span>`:''}</div></div>
 <div class="intelBlock flowPlans">
 <div class="blockHead">${icon('方案')}<strong>方案</strong>${extra('解决记录')}</div>
 <div class="intelGroups">${branch('现成方案')}${branch('试过的方案')}</div>
 ${deck('新版本',versions,'发版本',(r,{url,body})=>`<div class="versionBody">${url?itemUrl(url,versionLabel(url)):''}<button class="deckRead" onclick="itemDetail(${i},${r.k})">${esc(body||'版本详情')} ›</button>${itemAuthor(r)}</div>`)}
 </div>
 ${deck('试用反馈',feedback,'写反馈',r=>`<div class="feedbackBody">${itemAuthor(r)}<button class="deckRead" onclick="itemDetail(${i},${r.k})">${esc(r.text)}</button><button class="readMore" onclick="itemDetail(${i},${r.k})">查看全文 ↗</button></div>`)}
 </div></aside>`
}
function showGroup(i,tag){
 const items=intelRows(i,comments(i)).map((r,k)=>({...r,k})).reverse().filter(r=>r.tag===tag)
 pop(tag,`<div class="groupItems">${contributionTags.includes(tag)?`<button class="blockAdd" onclick="contribute(${i},'${tag}')">＋ 补充${tag}</button>`:''}
 ${items.map(r=>`<div>${itemAuthor(r)}<button class="deckRead" onclick="itemDetail(${i},${r.k})">${esc(r.text)} ↗</button></div>`).join('')}</div>`)
}
function turnItem(btn,delta){
 const box=btn.closest('.deck'),pages=[...box.querySelectorAll('.deckPage')]
 const next=(pages.findIndex(p=>!p.hidden)+delta+pages.length)%pages.length
 pages.forEach((el,n)=>el.hidden=n!==next)
 box.querySelector('.deckNav span').textContent=(next+1)+' / '+pages.length
}
function foldIntel(btn){
 const panel=btn.closest('.intelPanel')
 const open=getComputedStyle(panel.querySelector('.intelList')).display==='none'
 panel.classList.toggle('open',open)
 panel.classList.toggle('collapsed',!open)
 btn.setAttribute('aria-expanded',open)
}

async function copyStep(btn,i,id){
 const url=location.origin+'/#'+postLink(i)+'~'+id
 try{await navigator.clipboard.writeText(url);btn.textContent='已复制'}catch{prompt('复制贡献链接',url)}
}
function showStep(id){
 const panel=$('.thread .intelPanel')
 if(!panel)return
 const i=+panel.dataset.topic,k=intelRows(i,comments(i)).findIndex(r=>r.id===id)
 if(k>0)itemDetail(i,k)
}
const iconPresets=['🌲','🏠','🏰','🌙','🌊','🍄','🪐','🧊','🐈','🦊','🐟','🐣','🥚','☕','🍔','🍓','🎨','🎧','🎬','📷','💿','🧩','🛠️','⭐']
function iconControl(){
 return `<div class="iconEditor">
 <div class="iconRow"><div class="iconPreview" aria-label="图标预览"></div>
 <div class="iconControls">
 <div class="iconLine"><label>素材类型 <select name="kind">${Object.keys(inventoryArt).map(k=>`<option>${k}</option>`).join('')}</select></label>
 <button type="button" data-reset>恢复默认</button></div>
 <div class="iconLine"><input type="text" name="glyph" placeholder="表情或两个字" aria-label="自定义图标文字" maxlength="32" autocomplete="off">
 <label class="iconUpload">上传小图<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" aria-label="上传小图"></label></div>
 </div></div>
 <div class="tints"><span>底色</span>${['#d8efe9','#deecff','#eee2ff','#ffdfe9','#ffe6ce','#fff0a5','#e5e9f1','#203345'].map(color=>`<button type="button" aria-label="底色 ${color}" style="background:${color}" data-tint="${color}"></button>`).join('')}<input aria-label="自选底色" name="tint" type="color"></div>
 <details class="symbolSet"><summary>挑选图案</summary><div>${iconPresets.map(g=>`<button type="button" data-glyph="${g}">${g}</button>`).join('')}</div></details>
 <small role="status"></small></div>`
}
async function makeAssetIcon(file){
 if(!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type)||file.size>10*1024*1024)throw Error('请选择 10 MB 以内的 PNG、JPG、WebP、GIF 或 AVIF 图片。')
 const img=await createImageBitmap(file)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=96
 const ctx=canvas.getContext('2d')
 const size=Math.min(img.width,img.height)
 try{
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,96,96)
 }finally{img.close()}
 for(const q of [.9,.75,.55,.35]){
  const value=canvas.toDataURL('image/webp',q)
  if(value.startsWith('data:image/webp;base64,')&&value.length<=5500)return value
 }
 throw Error('这张图片无法压成小图，请换一张更简单的图片。')
}
const iconChars=s=>[...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(s)]
function setupIconEditor(form,change,locked=false){
 const editor=form.querySelector('.iconEditor'),{kind,glyph,tint}=form.elements
 const upload=editor.querySelector('[type=file]'),status=editor.querySelector('[role=status]'),submit=form.querySelector('.primary')
 let value={},seq=0
 kind.disabled=locked
 function render(){
  const color=value.color||inventoryArt[kind.value][0]
  tint.value=color
  editor.querySelector('.iconPreview').innerHTML=itemArt(kind.value,value)
  editor.querySelectorAll('[data-tint]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tint===color))
 }
 function set(v={}){
  seq++;submit.disabled=false;value={...v}
  glyph.value=value.glyph||''
  status.textContent='';glyph.setCustomValidity('');render()
 }
 editor.onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  if(btn.hasAttribute('data-reset'))set()
  if(btn.dataset.tint){value.color=btn.dataset.tint;render()}
  if(btn.dataset.glyph)set({glyph:btn.dataset.glyph,color:value.color})
  change()
 }
 editor.oninput=e=>{
  e.stopPropagation()
  if(e.target===upload)return
  if(e.target===glyph){
   if(e.isComposing)return
   seq++;submit.disabled=false
   const s=iconChars(glyph.value.trim()).slice(0,2).map(x=>x.segment).join('')
   if(s!==glyph.value)glyph.value=s
   value={glyph:s,color:value.color};status.textContent=''
  }
  if(e.target===tint)value.color=tint.value
  render();change()
 }
 glyph.oncompositionend=()=>glyph.dispatchEvent(new Event('input',{bubbles:true}))
 upload.onchange=async()=>{
  const file=upload.files[0]
  if(!file)return
  upload.value=''
  const task=++seq
  submit.disabled=true;status.textContent='正在生成小图…'
  try{
   const image=await makeAssetIcon(file)
   if(task!==seq)return
   set({image,color:value.color})
   status.textContent='已居中裁成 96 × 96 小图，仅上传预览中的内容。'
   change()
  }catch(err){if(task===seq)status.textContent=err.message||'无法读取图片。'}
  finally{if(seq===task)submit.disabled=false}
 }
 return {set,read:()=>({...value})}
}
function editAssetIcon(i,id){
 const row=contributions(i).find(r=>r.id===id&&r.u===6&&r.tag==='素材')
 if(!row)return
 pop('更换素材图标',`<form class="contributeForm"><strong>${esc(itemInfo(row).title)}</strong>${iconControl()}<button type="submit" class="primary">保存图标</button></form>`)
 const form=d.querySelector('form')
 form.elements.kind.value=row.kind||'其他'
 const editor=setupIconEditor(form,()=>{},true)
 editor.set(row.icon)
 form.onsubmit=e=>{
  e.preventDefault()
  const icon=editor.read()
  act(async()=>{
   await action(i,'asset-icon',{target:id,icon})
   row.icon=icon
   document.querySelectorAll('.assetCell[data-asset="'+id+'"] .itemArt').forEach(el=>el.outerHTML=itemArt(row.kind,icon))
   if(form.isConnected)d.close()
  })
 }
}


function contribute(i,requested){
 if(!cloud.me)return account()
 const key='contributionDraft:'+cloud.me+':'+qid(i)
 const saved=JSON.parse(localStorage.getItem(key)||'{}')
 const drafts=saved.byType||{[saved.tag||'线索']:saved}
 const initial=requested||saved.tag||'线索'
 pop('提交贡献',`<form class="contributeForm"><strong>${esc(posts[i].title)}</strong>
 <div class="stepKinds">${contributionTags.map(t=>`<label><input type="radio" name="tag" value="${t}" ${initial===t?'checked':''}>${t}</label>`).join('')}</div>
 ${iconControl()}
 <label class="itemLinkLabel"><span></span><input type="url" name="link" maxlength="800" placeholder="https://"></label>
 <textarea name="message" rows="4" maxlength="1500" aria-label="贡献说明"></textarea>
 <small>提交后公开显示，请确认有权分享。</small>
 <button class="primary">提交贡献</button></form>`)
 const form=d.querySelector('form'),{message,tag,link,kind}=form.elements
 const editor=setupIconEditor(form,()=>form.oninput({target:kind}))
 function choose(){
  const draft=drafts[tag.value]||{},version=tag.value==='新版本'
  form.querySelector('.iconEditor').hidden=tag.value!=='素材'
  kind.value=draft.kind||'模型'
  editor.set(draft.icon)
  link.value=draft.link||''
  message.value=draft.text||''
  message.required=!version
  link.required=version
  form.querySelector('.itemLinkLabel span').textContent=version?'版本链接（必填）':tag.value==='素材'?'素材链接（选填）':'相关链接（选填）'
  message.placeholder=version?'版本说明（选填）':tag.value==='素材'?'素材名称及说明':'内容'
  message.setCustomValidity('')
  link.setCustomValidity('')
 }
 function storeDraft(){
  localStorage.setItem(key,JSON.stringify({tag:tag.value,byType:drafts}))
 }
 form.oninput=e=>{
  if(e.target.name==='tag')choose()
  message.setCustomValidity(message.required&&message.value&&!message.value.trim()?'请填写贡献说明':'')
  link.setCustomValidity(link.value&&!publicLink(link.value)?'请使用完整的 http 或 https 链接':'')
  drafts[tag.value]={text:message.value,link:link.value,kind:kind.value,icon:tag.value==='素材'?editor.read():undefined}
  storeDraft()
 }
 choose()
 form.onsubmit=e=>{
  e.preventDefault()
  const text=[message.value.trim(),link.value.trim()].filter(Boolean).join('\n')
  if(text.length>1500)return alert('说明和链接合计最多 1500 字。')
  const selected=tag.value
  act(async()=>{
   const result=await action(i,'contribute',{message:text,tag:selected,kind:selected==='素材'?kind.value:undefined,icon:selected==='素材'?editor.read():undefined})
   delete drafts[selected]
   storeDraft()
   location.replace('/#'+postLink(i)+'~'+result.id)
   location.reload()
  })
 }
}


const seeds={}
db.reactions??={}
function scores(i,j,k){
 let key=i+':'+j,me=db.reactions[key],nums=emoji.map((s,n)=>(seeds[key]?.[n]||0)+(me===n?1:0)),total=nums.reduce((a,b)=>a+b,0)
 let type=k==='闲聊'?'闲聊':k==='线索'?'线索':k==='猜想'?'猜想':k==='待确认'?'疑问':k==='试过了'?'反馈':k==='我也遇到过'?'共鸣':'回应'
 let tag=total>=keyReactionCount?'关键'+type:''
 return {nums,me,total,tag,summary:nums.map((v,n)=>v?emoji[n]+' '+v:'').filter(Boolean).join('　')}
}
function reactions(i,j,k){
 let {nums,me,tag}=scores(i,j,k)
 return `<div class="reacts" id="rx${j}">${posts[i].club!=null?lampButton(i,j):''}${nums.map((v,n)=>v?faceButton(i,j,n,me,v):'').join('')}<button class="more" aria-label="添加表情" title="添加表情" aria-expanded="false" onclick="picker(this,${i},${j})">☺＋</button>${tag?'<span class="flag '+(k==='闲聊'?'pink':'')+'">✦ '+tag+'</span>':''}<div class="picker" role="group" aria-label="选择表情" hidden></div></div>`
}
document.addEventListener('click',e=>{if(!e.target.closest('.more'))closePicks()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePicks()})
function reactTo(i,j,n){act(async()=>{
 await action(i,'emoji',{target:floorId(i,j),index:db.reactions[i+':'+j]===n?-1:n})
 updateEmoji(i,j,n)
})}
function updateEmoji(i,j,n){
 let key=i+':'+j,c=comments(i),k=c[j-1][2],prev=scores(i,j,k)
 if(db.reactions[key]===n)delete db.reactions[key];else db.reactions[key]=n
 if(current!==i||!$('.thread'))return
 const reacts=$('#rx'+j)
 if(reacts)reacts.outerHTML=reactions(i,j,k)
 const side=$('.thread .intelPanel')
 if(!side||posts[i].club!=null)return
 const score=scores(i,j,k)
 if(score.tag===prev.tag)return
 const y=side.scrollTop,prior=side.className
 const pages=[...side.querySelectorAll('.deck')].map(box=>[...box.querySelectorAll('.deckPage')].findIndex(el=>!el.hidden))
 side.outerHTML=intel(i,c)
 const panel=$('.thread .intelPanel')
 panel.className=prior
 panel.querySelector('.intelToggle').setAttribute('aria-expanded',prior.includes('open')||!prior.includes('collapsed')&&innerWidth>850)
 panel.querySelectorAll('.deck').forEach((box,j)=>{if(pages[j]>0)turnItem(box,pages[j])})
 panel.scrollTop=y
 let toast=document.createElement('div');toast.className='toast';toast.role='status';toast.textContent=score.tag?'✦ '+score.tag+' · 已标记在情报栏':'已取消关键标记';document.body.append(toast);setTimeout(()=>toast.remove(),2000)
}

let current=-1,onlyOP=false,reverse=false,target=0
const parentOf=(i,n)=>comments(i)[n-1]?.[3]??0
function speaker(u){if(cloud.avatars?.[u])return faceImage(u,'');return u>=6?'<span class="portrait me">'+(u===6?'我':users[u][0])+'</span>':'<img class="portrait" src="'+photos[[0,1,3,2,5,4][u]]+'" alt="">'}
function dateAt(n){return n?new Date(n).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):''}
function authorLink(u){return cloud.ids[u]?'<a href="/#person/'+cloud.ids[u]+'">'+users[u]+'</a>':users[u]}
function titleOf(i,n){return n?comments(i)[n-1]:[posts[i].u,posts[i].body]}
function quote(i,n){let [u,s]=titleOf(i,n);return `<button class="citation" onclick="jump(${n})"><b>回复 ${n+1} 楼 · ${users[u]}　↗</b><span>${esc(s.slice(0,72))}${s.length>72?'…':''}</span></button>`}
let hotChat=false
function floors(){
 let i=current,p=posts[i],c=comments(i),ids=c.map((_,j)=>j+1).filter(n=>!onlyOP||c[n-1][0]===p.u)
 if(reverse)ids.reverse()
 const chat=p.club!=null,depth=new Map()
 if(chat&&(!onlyOP||hotChat)){
  const replies=new Map(),roots=[]
  for(const n of ids){
   const parent=parentOf(i,n)
   if(onlyOP||!parent){roots.push(n);continue}
   if(!replies.has(parent))replies.set(parent,[])
   replies.get(parent).push(n)
  }
  if(hotChat){
   const weights=new Map(roots.map(n=>[n,scores(i,n,c[n-1][2]).total+lampAt(i,n).total+(replies.get(n)?.length||0)]))
   const weight=n=>weights.get(n)
   roots.sort((a,b)=>weight(b)-weight(a))
  }
  ids=[]
  const stack=roots.reverse().map(n=>[n,0])
  while(stack.length){
   const [n,level]=stack.pop()
   ids.push(n);depth.set(n,level)
   for(const child of (replies.get(n)||[]).slice().reverse())stack.push([child,level+1])
  }
 }
 $('#count').textContent=(onlyOP?'楼主回复 ':'全部回复 ')+ids.length
 $('#op').setAttribute('aria-pressed',onlyOP);$('#op').textContent=onlyOP?'查看全部':'只看楼主'
 $('#order').textContent=reverse?'切换正序':'切换倒序'
 $('#order').setAttribute('aria-pressed',reverse)
 if(chat){
  $('#order').hidden=true
  document.querySelectorAll('[data-order]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.order===(hotChat?'热门':reverse?'倒序':'正序')))
 }
 $('#floors').innerHTML=ids.map(n=>{
 const [u,s,k,_,ts,id,missing]=c[n-1],parent=parentOf(i,n)
 const room=p.club!=null
 return `<article class="floor ${depth.get(n)?'nested':''} ${u===p.u?'op':''}" id="f${n}">
 <div class="floorAuthor">${speaker(u)}<b>${authorLink(u)}</b>${u===p.u?'<em>楼主</em>':''}</div>
 <div class="message"><div class="floorLine">
 <b class="floorNo">${n+1} 楼</b><small>${dateAt(ts)}</small>${!room&&k!=='闲聊'?'<span>'+esc(k)+'</span>':''}
 ${manageContent(id,u===6)}${clubHideButton(p,id,true)}</div>
 ${missing?'<div class="lostQuote">所回复的楼层已不可见</div>':parent?room?`<button class="citation" onclick="jump(${parent})">回复 ${users[c[parent-1][0]]} · ${parent+1} 楼</button>`:quote(i,parent):''}
 <p>${esc(s)}</p>
 <div class="actions">${reactions(i,n,k)}
 ${room?bridgeLink(i,n):''}
 ${!room&&p.u===6&&p.type!==3?'<button class="link" onclick="pin('+i+','+n+')">'+(db.pins[i]?.includes(n)?'移出情报栏':'＋ 收进情报栏')+'</button>':''}
 <button class="reply" aria-label="引用回复 ${n+1} 楼 ${users[u]}" onclick="writeTo(${n})">${room?'回复':'引用回复'}</button></div>
 </div></article>`
 }).join('')||'<p class="none">'+(onlyOP?'暂无楼主回复':'暂无回复')+'</p>'
}
function jump(j){
 if(!$('#f'+j)){onlyOP=false;floors()}
 let el=$('#f'+j);if(!el)return
 document.querySelectorAll('.hit').forEach(e=>e.classList.remove('hit'))
 el.classList.add('hit')
 if(innerWidth<=850){const toggle=$('.thread .intelToggle[aria-expanded=true]');if(toggle)foldIntel(toggle)}
 el.scrollIntoView({block:'center',behavior:reduced?'instant':'smooth'})
}
function writeTo(n,focus=true){if(focus&&!cloud.me)return account()
 target=n
 let [u,s]=titleOf(current,n)
 $('#to').innerHTML=n?'<b>回复 '+users[u]+' · '+(n+1)+' 楼</b><span>'+esc(s.slice(0,45))+'</span><button type="button" onclick="writeTo(0)" aria-label="取消引用">×</button>':''
 if(!cloud.me){$('#words').placeholder='登录后参与讨论';return}
 $('#words').placeholder=n?'回复 '+(n+1)+' 楼 '+users[u]+'…':'回复主题'
 $('.send').textContent=n?'回复':'回帖'
 if(focus)$('#words').oninput?.()
 if(focus){$('.composer').classList.add('active');$('#words').focus({preventScroll:true});if(posts[current].club!=null)$('.composer').scrollIntoView({block:'center'})}
}
function detail(i){
 let p=posts[i],c=comments(i),t=closed(i)?4:p.type,owner=p.u===6
 if(current!==i){current=i;onlyOP=false;hotChat=false;reverse=false;target=0}
 let count=new Set([p.u,...c.map(r=>r[0]),...contributions(i).map(r=>r.u)]).size
 main.innerHTML=(p.club==null?back():forumBack(p.club))+`<div class="thread ${p.club!=null?'chatThread':''}"><section class="stream">
 <article class="subject" id="f0">
 <div class="topicline"><strong>${p.fun?'整活':labels[t].replace(/[★✦] /,'')}</strong><span>${p.type===3?'TAMAKO':p.club!=null?esc(channelTitle(p)):'创作台'}</span><span>·　${count} 人参与</span><button id="follow" class="star" onclick="toggle(${i})">${db.save.includes(i)?'★ 已关注':'☆ 关注'}</button></div>
 <h1>${esc(p.title)}</h1><div class="identity">${speaker(p.u)}<b>${authorLink(p.u)}</b><em>楼主</em><small>${p.fieldNote?'真实需求':dateAt(p.created)}</small><span class="num">1 楼</span></div>
 ${needButton(i)}${p.club!=null?tagLinks(p):''}${saveIdeaButton(i)}${sourceNote(p.spark)}<p>${esc(p.body)}</p>${p.nextStep?'<p><b>下一步</b>　'+esc(p.nextStep)+'</p>':''}${storyMedia(p)}
 <div class="endpost">${manageContent(p.id,owner,true)}${clubHideButton(p,p.id)}${p.prize?'<span>谢礼 · '+esc(p.prize)+'</span>':''}${p.club==null&&owner&&!closed(i)&&p.type!==3?'<button class="link" onclick="finish('+i+')">记录解决办法</button>':''}<button class="reply" onclick="writeTo(0)">↩ 回复主题</button></div>${related(i)}
 </article>
 <div class="discussion"><div id="filter"><b id="count"></b><button id="op" onclick="onlyOP=!onlyOP;floors()">只看楼主</button><button id="order" onclick="reverse=!reverse;floors()"></button>${p.club!=null?['热门','正序','倒序'].map((v,n)=>`<button data-order="${v}" onclick="hotChat=${n===0};reverse=${n===2};floors()">${v}</button>`).join(''):''}<select id="goto"  aria-label="跳转楼层" onchange="jump(+this.value);this.value=''"><option value="">跳转</option>${Array.from({length:c.length+1},(_,j)=>'<option value="'+j+'">'+(j+1)+' 楼</option>').join('')}</select></div><div id="floors"></div></div>
 <form class="composer"><div id="to"></div><div class="composeLine"><textarea id="words" ${cloud.me?'':'readonly onclick="account()"'} required maxlength="1500" rows="1" onfocus="this.closest('form').classList.add('active')"></textarea><button class="send">发布</button></div><div class="hint">Ctrl + Enter 发送　·　草稿保存在本机<button type="button" onclick="this.closest('form').classList.remove('active')">收起</button></div></form></section>${p.club==null?intel(i,c):''}</div>`
 if(p.club!=null){
  const subject=$('.subject')
  subject.prepend($('.identity'))
  $('.discussion').insertBefore($('.composer'),$('#floors'))
 }
 floors()
 let key=draftKey(i),field=$('#words'),form=$('.composer')
 let draft=JSON.parse(localStorage.getItem(key)||'{}')
 field.value=draft.s||'';writeTo(Math.max(0,c.findIndex((_,j)=>floorId(i,j+1)===draft.ref)+1),false)
 field.oninput=()=>localStorage.setItem(key,JSON.stringify({s:field.value,n:target,ref:floorId(i,target)}))
 field.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();form.requestSubmit()}}
 form.onsubmit=e=>{e.preventDefault();if(!cloud.me)return account();let s=field.value.trim();if(!s)return
 respond(i,s,'闲聊',target)}
}
function enlarge(i){d.className='lightbox';d.innerHTML='<img src="'+photos[i]+'" alt="原图"><button onclick="d.close()">关闭 ×</button>';d.onclose=()=>{d.className='';d.onclose=null};d.showModal()}

// Store JPEG, WebP and video without recompressing. ZIP32 is sufficient for the beta upload limits.
function portableZip(){
 const parts=[],directory=[],encoder=new TextEncoder()
 let size=0
 const crcTable=Array.from({length:256},(_,i)=>{
   let c=i
   for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1
   return c>>>0
 })
 function header(bytes){
   const buff=new Uint8Array(bytes),dv=new DataView(buff.buffer)
   return {buff,x:(i,v)=>dv.setUint16(i,v,true),y:(i,v)=>dv.setUint32(i,v,true)}
 }
 function add(path,content){
   const file=encoder.encode(path),bytes=typeof content==='string'?encoder.encode(content):content
   if(size+bytes.length>0xe0000000||directory.length>65000)throw Error('资料较大，请先单独保存草稿。')
   let crc=-1
   for(let i=0;i<bytes.length;i++)crc=crcTable[(crc^bytes[i])&255]^(crc>>>8)
   const local=header(30+file.length),index=header(46+file.length)
   const d=new Date()
   local.y(0,0x04034b50);local.x(4,20);local.x(6,2048)
   local.x(10,d.getHours()*2048+d.getMinutes()*32+Math.floor(d.getSeconds()/2))
   local.x(12,(d.getFullYear()-1980)*512+(d.getMonth()+1)*32+d.getDate())
   local.y(14,~crc);local.y(18,bytes.length);local.y(22,bytes.length);local.x(26,file.length)
   local.buff.set(file,30)
   index.y(0,0x02014b50);index.x(4,20);index.buff.set(local.buff.subarray(4,30),6)
   index.y(42,size);index.buff.set(file,46)
   parts.push(local.buff,new Blob([bytes]));directory.push(index.buff)
   size+=local.buff.length+bytes.length
 }
 function finish(){
   const end=header(22)
   end.y(0,0x06054b50);end.x(8,directory.length);end.x(10,directory.length)
   end.y(12,directory.reduce((n,v)=>n+v.length,0));end.y(16,size)
   return new Blob([...parts,...directory,end.buff],{type:'application/zip'})
 }
 return {add,finish}
}

const traveler=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 222" fill="none" stroke="#203c44" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" aria-hidden="true">
<rect x="2" y="2" width="140" height="218" rx="10" fill="#fff6d8"/><rect x="9" y="9" width="126" height="204" rx="5" stroke-width="1.4"/>
<g transform="translate(0 2) scale(1 .90)"><path d="M15 183V80a57 57 0 0 1 114 0v103Z" fill="#88d4c4"/>
<g fill="#ffcf51"><circle cx="72" cy="59" r="22"/><path d="M23 17l3 8 8 3-8 3-3 8-3-8-8-3 8-3zm98 0 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" stroke-width="1.4"/></g>
<path d="M72 31v-4m-27 8 5 6m47-6-5 6m9 15h9m-77 0h10" stroke="#fff8d9" stroke-width="3"/>
<path d="m15 112 29-37 24 27 14-19 13 12 16-24 18 26v86H15Z" fill="#edf4db"/><path d="m15 131 23-26 20 16 19-8 16 12 20-22 16 14v66H15Z" fill="#509a8b"/>
<path d="M15 160q19-12 52-4t62-7v34H15Z" fill="#dcaf68"/><path d="m57 158-8-13 12-16 22 2 8 21 9 4-3 5H82l-9-17-8 6 2 8z" fill="#263d49"/>
<path d="M38 86q-11 5-7 26l6 20 23-6-4-45Z" fill="#c78947"/>
<path d="M51 90C56 59 71 59 83 77c17 28 9 38-13 38S46 106 51 90Z" fill="#fffcef"/>
<path d="M70 89v3m11-3v3m-9 6q4 3 6 0" stroke-width="3"/>
<path d="M47 86q0-19 16-22l11 1q11 3 12 15l13 3q-18 5-52 3Z" fill="#f7bc39"/>
<path d="M56 109q-9 9-11 32 22-7 48 0l-6-26-9-7Z" fill="#f48b63"/>
<path d="M83 107q-17 8-28-3-10-3-32 15l16-1-3 9 22-14q10 8 26 1Z" fill="#e45d4d"/>
<path d="m107 101-4 65" stroke-width="4"/><path d="M80 118q17 4 23-2 8-3 5 6-11 10-25 5" fill="#fff9dc"/>
<path d="M24 172h9m8-7h5m67 10h8" stroke-width="1.6"/>
</g>
<text x="74" y="201" fill="#102f35" stroke="none" font-family="Microsoft YaHei, PingFang SC, Noto Sans CJK SC, sans-serif" font-weight="bold" font-size="34" letter-spacing="4" text-anchor="middle">旅人</text>
<ellipse cx="72" cy="17" rx="4" ry="5" stroke-width="1.6"/></svg>
`
function travelButton(){return '<button class="packLink" onclick="openMyPack()">'+traveler+'<span>一键打包<small>把创作带回家 ↗</small></span></button>'}
function packData(){
 const now=new Date().toISOString(),works=state.works.map((w,i)=>({mine:w.mine,id:i,cloudId:w.id,title:w.title,description:w.desc,sourcePost:w.origin===''?null:w.origin,cover:'covers/work-'+(i+1)+'.jpg'})).filter(w=>w.mine)
 const ownPosts=posts.flatMap((p,i)=>p.u!==6?[]:[{id:i,cloudId:qid(i),title:p.title,body:p.body,intent:p.fun?'fun':'solve',tags:p.tags||[],type:labels[p.type],reward:p.prize||'',created:p.created||null,outcome:db.closed[i]||null,clues:(db.pins[i]||[]).map(n=>n+1)}])
 const replies=[],drafts=[],reactions=[]
 posts.forEach((p,i)=>{
 comments(i).forEach(([u,s,k,_,time],j)=>{if(u===6)replies.push({cloudId:floorId(i,j+1),topicId:qid(i),post:i,floor:j+2,replyToFloor:comments(i)[j][6]?null:parentOf(i,j+1)+1,text:s,kind:k,time:time||null})})
 const raw=localStorage.getItem(draftKey(i))
 if(raw){let draft=JSON.parse(raw);if(draft.s?.trim())drafts.push({post:i,replyToFloor:draft.n+1,body:draft.s})}
 })
 posts.forEach((p,i)=>{if(p.club!=null)comments(i).forEach((_,j)=>{if(lampAt(i,j+1).mine)reactions.push({post:i,floor:j+2,emoji:'💡',kind:'spark',target:floorId(i,j+1)})})})
 for(const [key,n] of Object.entries(db.reactions)){let [post,floor]=key.split(':').map(Number);reactions.push({post,floor:floor+1,emoji:emoji[n]})}
 return {format:'tamako.town.v1',exportedAt:now,profile:{name:cloud.name,bio:bios[6]},creation:{works,posts:ownPosts},activity:{contributions:posts.flatMap((p,i)=>contributions(i).filter(r=>r.u===6).map(({u,...r})=>({...r,topicId:qid(i)}))),replies,reactions,inspiration:ideaNotes(),savedTopics:[...db.inspired],sharedNeeds:[...db.also],followedPosts:db.save,starredWorks:state.stars},followers:cloud.cards||[],drafts,contacts:[]}
}
function packOpen(){if(!cloud.me)return account();
 let x=packData(),rows=[
 ['creation','我的创作','发帖、解决记录、作品和保存的封面',x.creation.posts.length+x.creation.works.length],
 ['activity','我的互动','含贡献、本机灵感随记、收藏、回复、表情和共同需求',Object.values(x.activity).reduce((a,l)=>a+l.length,0)],
 ['followers','授权名片','只包含主动同意分享名片的关注者',x.followers.length],
 ['drafts','未发布的草稿','仅包含本机保存的回复草稿',x.drafts.length],
 ['contacts','关注者的邮箱','只打包愿意分享的人的邮箱',cloud.contactCount||0]]
 d.className='suitcase';d.onclose=()=>{d.className='';d.innerHTML='';d.onclose=null}
 d.innerHTML=`<div class="intro">${traveler}<div><span class="kicker">TAMAKO　/　旅人</span><h2>你的创作，随时带走。</h2><p>你创作的内容属于你。TAMAKO 帮你保存、展示，也让你自由迁往下一站。打包不会删除这里的内容。</p></div><button class="cross" aria-label="关闭" onclick="d.close()">×</button></div>
 <div class="inside">${packTabs(false)}${rows.map(([key,label,desc,count],i)=>`<label><input type="checkbox" value="${key}" ${i<3?'checked':''} ${!count&&i>2?'disabled':''}><span><b>${label}</b><small>${desc}</small></span><em>${count}</em></label>`).join('')}
 <label><input type="checkbox" id="reflectionOpt"><span><b>发言与上下文 · 供本地 AI 整理</b><small>附上原帖和回复，方便回看。TAMAKO 不会把内容发给 AI。</small></span></label>
 <details><summary>这些资料可以怎么用？</summary><p>翻翻几年前的留言，你还认同当时的自己吗？把这些年说过的话收在一起，也许能写成一篇文章、一本回忆录，做成一个游戏，或是编成一本自己的经典语录。</p><p>希望这只行囊，能成为你掌握自己数据的第一步。</p></details>
 <details><summary>为什么有些关注者的邮箱不能带走？</summary><p>只有关注者愿意把邮箱分享给你，你才能带走。</p></details>
 <small class="privacy">行囊没有加密，请妥善保管。</small>
 <button class="take" onclick="takeHome()">下载我的行囊　↓ ZIP</button><small id="packStatus" role="status">解压后，打开 index.html 就能阅读。</small></div>`
 d.querySelectorAll('input').forEach(el=>el.onchange=()=>d.querySelector('.take').disabled=!d.querySelector('input:checked:not(:disabled)'))
 d.showModal();d.scrollTop=0
}
async function takeHome(){
 const btn=d.querySelector('.take');btn.disabled=true
 try{
 let x=packData(),zip=portableZip()
 for(let el of d.querySelectorAll('input'))if(el.id!=='reflectionOpt'&&(!el.checked||el.disabled))delete x[el.value]
 for(const w of x.creation?.works||[])await embeddedCover(w.id)
 if(d.querySelector('#reflectionOpt').checked)await addReflection(zip,x)
 const section=(title,items,render)=>items?'<h2>'+title+' · '+items.length+'</h2>'+items.map(render).join(''):''
 let html='<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; img-src &#39;self&#39; file:; style-src &#39;unsafe-inline&#39;"><title>TAMAKO · 我的行囊</title><style>body{margin:36px auto;max-width:700px;font:16px/1.75 system-ui;background:#f4f7f1;color:#193f3a;padding:0 20px;overflow-wrap:anywhere}svg{width:84px;float:right}h2{clear:both;padding-top:24px}article{background:white;padding:18px;border-radius:14px;margin-bottom:10px;white-space:pre-wrap}img{max-width:100%}</style>'+traveler+'<h1>我的 TAMAKO 行囊</h1><p>'+esc(x.profile.name)+' · '+x.exportedAt.slice(0,10)+'</p><p>这是你保存的社区副本。可直接阅读，也可以用 archive.json 迁移数据。</p>'
 html+=section('作品',x.creation?.works,(w,i)=>{
 let bytes=Uint8Array.from(atob(state.works[w.id].pic.split(',')[1]),s=>s.charCodeAt(0));zip.add(w.cover,bytes)
 return '<article><img src="'+w.cover+'"><h3>'+esc(w.title)+'</h3>'+esc(w.description)+'</article>'})
 html+=section('帖子',x.creation?.posts,p=>'<article><b>#'+p.id+'　'+esc(p.title)+'</b><p>'+esc(p.body)+'</p>'+esc(p.outcome||'')+'</article>')
 html+=section('我的贡献',x.activity?.contributions,r=>'<article>'+esc(r.tag)+' · '+esc(r.topicId)+'<p>'+esc(r.text)+'</p></article>')
 html+=section('灵感随记',x.activity?.inspiration,n=>'<article>'+esc(n.text)+'</article>')
 html+=section('灵感夹收藏',x.activity?.savedTopics,id=>'<article>'+esc(posts.find((_,i)=>qid(i)===id)?.title||id)+' · '+esc(id)+'</article>')
 html+=section('我的回复',x.activity?.replies,r=>'<article>帖子 #'+r.post+' · '+r.floor+' 楼 → '+(r.replyToFloor?r.replyToFloor+' 楼':'原楼已不可见')+'<p>'+esc(r.text)+'</p></article>')
 html+=section('表情',x.activity?.reactions,r=>'<article>帖子 #'+r.post+' · '+r.floor+' 楼　'+r.emoji+'</article>')
 html+=section('我也有这个需求',x.activity?.sharedNeeds,id=>'<article>'+esc(posts.find((_,i)=>qid(i)===id)?.title||id)+' · '+esc(id)+'</article>')
 html+=section('关注的帖子',x.activity?.followedPosts,id=>'<article>帖子 #'+id+'</article>')+section('收藏的作品',x.activity?.starredWorks,id=>'<article>作品 #'+id+'</article>')
 if(x.followers)x.followers=(await callTown('transfer',{})).cards
 html+=section('关注我的人',x.followers,f=>'<article>'+esc(f.name)+' '+esc(f.homepage||'')+'</article>')+section('草稿',x.drafts,r=>'<article>帖子 #'+r.post+'<p>'+esc(r.body)+'</p></article>')
 if(x.contacts){
  x.contacts=(await callTown('mail-contacts',{})).contacts
  html+=section('关注者的邮箱',x.contacts,c=>'<article>'+esc(c.name)+' · '+esc(c.email)+'</article>')
 }
 zip.add('index.html',html+'</html>');zip.add('archive.json',JSON.stringify(x,null,2))
 zip.add('README.txt','TAMAKO · 旅人行囊\n解压后用浏览器打开 index.html。archive.json 为 UTF-8 编码。帖子和作品使用本机编号，楼号从 1 开始。时间戳为毫秒。covers 保存作品上传时生成的 JPEG 展示图，不包含原始文件。缺失的分类表示未选择或本机不支持。仅包含获授权的名片和已选的邮箱。可选的 reflection.json 和 我的发言与上下文.md 包含自己的公开回复及有限的公开上下文。引用归原作者。请勿公开上传含私人数据的行囊。')
 let url=URL.createObjectURL(zip.finish()),a=document.createElement('a');a.href=url;a.download='TAMAKO-'+x.exportedAt.slice(0,10)+'.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
 $('#packStatus').textContent='已发起下载。解压后打开 index.html，就能离线阅读。'
 }catch(e){$('#packStatus').textContent='打包失败，请检查本机存储。'+e.message}finally{btn.disabled=false}
}

function packTabs(site){return `<div class="packTabs"><button class="${site?'':'selected'}" onclick="packOpen()">私人备份</button><button class="${site?'selected':''}" onclick="siteOpen()">一键建站 ↗</button></div>`}
function selectOrigin(el){
 const row=el.closest('.originRow')
 row.querySelector('select').hidden=!el.checked
 if(!el.checked)row.querySelector('select').selectedIndex=0
}
function syndication(){
 const items=[]
 for(let el of d.querySelectorAll('[data-choose=work]:checked')){
  let i=+el.value,scope=el.closest('.originRow').querySelector('select').value
  if(scope==='off')continue
  let w=state.works[i]
  items.push({source:'#work-'+i,scope,title:w.title,...(scope==='preview'?{excerpt:w.desc.slice(0,100)}:{})})
 }
 return items.length?{format:'tamako.display-intent.v1',audience:'https://tamak.xyz/',generatedAt:new Date().toISOString(),items}:null
}
function siteOpen(){

 d.className='suitcase builder'
 const items=state.works.map((w,i)=>[i,w]).filter(r=>r[1].mine),saved=state.stars.map(i=>[i,state.works[i]]).filter(r=>r[1])
 const options=(type,arr)=>arr.map(([i,w])=>type==='work'?`<div class="originRow"><label><input type="checkbox" data-choose="work" value="${i}" onchange="selectOrigin(this)"><span>${esc(w.title)}</span></label><select hidden aria-label="TAMAKO 展示范围"><option value="off">仅在个人站展示</option><option value="link">允许 TAMAKO 展示标题与原址</option><option value="preview">允许 TAMAKO 展示标题、摘要与原址</option></select></div>`:`<label><input type="checkbox" data-choose="${type}" value="${i}"><span>${esc(w.title)}</span></label>`).join('')||'<small class="emptyhint">'+(type==='work'?'展厅里还没有作品。先上传，也可以只发一篇随笔。':type==='star'?'在作品详情中点 ☆ 收藏后，可以逐件公开。':'暂无自己发布的帖子。')+'</small>'
 d.innerHTML=`<div class="builderHead">${traveler}${packTabs(true)}<button class="cross" aria-label="关闭" onclick="d.close()">×</button></div>
 <div class="studio"><div class="controls"><button class="jumpPreview" onclick="d.querySelector('.preview').scrollIntoView()">看预览 ↓</button>
 <h3>给小站起个名字</h3>
 <input id="siteName" maxlength="50" aria-label="博客名称" value="旅人的手记"><input id="siteBio" maxlength="140" aria-label="一句介绍" placeholder="一句话介绍自己…" value="收集生活里的小问题，慢慢把它们做出来。">
 <details><summary>＋ 写一篇开站随笔</summary><input id="essayName" maxlength="65" aria-label="标题" placeholder="随笔标题"><textarea id="essayBody" maxlength="12000" aria-label="随笔正文" placeholder="写给来访的朋友…"></textarea></details>
 <h3>选择公开内容</h3><small>仅发布你勾选的条目。收藏默认私密，公开时只展示标题与原链接。</small>
 <details ${items.length?'open':''}><summary>我的作品 · ${items.length}</summary>${options('work',items)}${items.length?'<small>每件作品单独选择。授权意向保存在网站目录，默认不授权。当前不会自动同步，已有展厅副本不受影响。</small>':''}</details>
 <details><summary>精选收藏 · ${saved.length}</summary>${options('star',saved)}</details>
 <details><summary>我的帖子 · ${db.own.length}</summary>${options('post',posts.map((p,i)=>[i,p]).filter(r=>r[1].u===6))}</details>
 <label><input type="checkbox" id="connected"><span><b>和 TAMAKO 保持联系</b><small>展示社区入口和关联讨论的人数、回复数。仅生成时统计，不载入他人原话。</small></span></label>
 <small class="publishInfo" id="linkInfo"></small>
 <button class="take" id="buildSite" onclick="buildBlog()">生成并下载网站 ZIP</button>
 <small id="siteStatus" role="status">免费导出。解压后打开 index.html。此操作不会发布到互联网。</small>
 <details class="service"><summary>想用自己的域名？查看建站服务</summary><p>域名归你注册，网站放在你的云账户里。你可以随时更换服务商。</p>
 <select id="hosting" aria-label="域名方案"><option>协助注册新域名</option><option>绑定已有域名</option><option>先用托管平台提供的网址</option></select>
 <input id="domain" placeholder="想用的域名，例如 mygarden.com" aria-label="域名" maxlength="253">
 <select id="support" aria-label="服务"><option>一次性部署与交接</option><option>部署及持续维护</option></select>
 <small>费用分列域名首年与续费、云资源费、部署费和可选维护费。当前只生成本地清单，未查域名、下单或扣费。</small>
 <button onclick="sitePlan()">下载服务需求清单 ↓</button></details>
 </div><div class="preview"><div class="previewLine"><b>访客视图 · 纸页</b><span id="siteCount"></span></div><iframe sandbox="" title="个人博客实时预览"></iframe></div></div>`
 d.querySelector('.controls').oninput=()=>{clearTimeout(siteOpen.timer);siteOpen.timer=setTimeout(()=>{if(d.querySelector('#siteName'))previewBlog()},120)}
 d.querySelector('#hosting').onchange=()=>{$('#domain').hidden=$('#hosting').selectedIndex===2}
 d.scrollTop=0;previewBlog()
}
function publicBlog(){
 const val=id=>d.querySelector('#'+id).value.trim(),pick=k=>Array.from(d.querySelectorAll('[data-choose="'+k+'"]:checked'),el=>+el.value)
 let title=val('siteName')||'旅人的手记',bio=val('siteBio'),connected=$('#connected').checked,day=new Date().toLocaleDateString('zh-CN')
 function interaction(id){
 if(!connected||id==null||!posts[id])return ''
 let c=comments(id),authors=new Set([posts[id].u,...c.map(r=>r[0])])
 return '<small class="activity">'+'社区讨论'+'　'+authors.size+' 人参与 · '+c.length+' 条回复　/　'+day+' 快照</small>'
 }
 const articles=pick('post').map(i=>({title:posts[i].title,body:posts[i].body,stat:interaction(i)})).reverse()
 if(val('essayBody')||val('essayName'))articles.unshift({title:val('essayName')||'随笔',body:val('essayBody'),stat:''})
 const work=pick('work'),stars=pick('star')
 const cards=(ids,fav)=>ids.map(i=>{let w=state.works[i];if(fav)return '<article><a href="https://tamak.xyz/#work/'+w.id+'">'+esc(w.title)+' ↗</a></article>';let thread=w.origin===''?null:w.origin
 return `<article id="${fav?'saved':'work'}-${i}"><img alt="" src="${w.pic}"><h3>${esc(w.title)}</h3>${fav?'':'<p>'+esc(w.desc)+'</p>'+interaction(thread)}</article>`}).join('')
 let sections=[['works','作品',cards(work,false)],['notes','随笔',articles.map(a=>'<article><h3>'+esc(a.title)+'</h3><p>'+esc(a.body)+'</p>'+a.stat+'</article>').join('')],['saved','收藏',cards(stars,true)]].filter(x=>x[2])
 let html=`<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><title>${esc(title)}</title><style>
 *{box-sizing:border-box}body{background:#fffdf6;color:#243f38;max-width:950px;margin:auto;padding:30px 6% 60px;font:16px/1.8 system-ui,sans-serif;overflow-wrap:anywhere}nav{display:flex;gap:15px;align-items:center;border-bottom:1px solid #ccd6c8;padding-bottom:18px}a{color:#296658;text-decoration:none;font-size:14px}a:hover{text-decoration:underline}nav b{margin-right:auto;font:italic bold 23px Georgia;color:#be542e}.hero{display:flex;gap:18px;align-items:center;padding:45px 0 40px}.hero div{flex:1}.hero svg{width:16%;max-width:95px;transform:rotate(7deg);filter:drop-shadow(4px 4px 0 #deb76344)}h1,h2,h3{font-family:Georgia,"Songti SC",SimSun,serif;line-height:1.4;margin:0}h1{font-size:clamp(28px,6vw,52px)}p{white-space:pre-wrap;margin:12px 0;font-size:15px;color:#53675c}h2{padding-bottom:12px;border-bottom:2px solid #2d5248;font-size:21px;margin-bottom:20px}h2 i{font:italic 18px Georgia;color:#b85636;margin-right:12px}section{margin:0 0 42px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(225px,100%),1fr));gap:24px}img{width:100%;max-height:520px;object-fit:contain;border-radius:6px}article{margin-bottom:18px}article h3{font-size:20px;margin-top:6px}small{display:block;color:#286158;font-size:13px}footer{padding:14px 0;border-top:1px solid #ccd6c8}footer a{display:inline-block;border-bottom:1px solid #296658}footer small{color:#657369}</style>
 <nav><b>folio.</b>${sections.map(([id,name])=>'<a href="#'+id+'">'+name+'</a>').join('')}</nav>
 <div class="hero"><div><h1>${esc(title)}</h1><p>${esc(bio)}</p></div>${traveler}</div>
 ${sections.map(([id,name,inner],n)=>'<section id="'+id+'"><h2><i>0'+(n+1)+'</i>'+name+'</h2><div class="'+(id==='notes'?'':'grid')+'">'+inner+'</div></section>').join('')}
 ${connected?'<footer><a href="https://tamak.xyz/" target="_blank" rel="noopener noreferrer">去 TAMAKO 逛逛 ↗</a><small>互动数字为建站时的快照。</small></footer>':''}</html>`
 return {html,connected,count:work.length+stars.length+articles.length,title}
}
function previewBlog(){
 let x=publicBlog();$('#siteCount').textContent=x.count+' 条内容 · '+(x.connected?'保持联系':'独立网站')
 $('#linkInfo').textContent=x.connected?'保持联系不授予任何作品展示权。仅访客点击链接时访问 TAMAKO。关闭后重新生成并替换网站，即可断开。':'独立模式。不加载平台资源，不显示社区链接、互动数字或跟踪脚本。'
 d.querySelector('iframe').srcdoc=x.html
}
function siteDownload(blob,filename){let url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
async function buildBlog(){try{for(const el of d.querySelectorAll('[data-choose=work]:checked'))await embeddedCover(+el.value);let x=publicBlog(),z=portableZip();z.add('index.html',x.html);let manifest=syndication();if(manifest)z.add('tamako-display.json',JSON.stringify(manifest,null,2));siteDownload(z.finish(),'my-blog.zip');$('#siteStatus').textContent='已发起下载。网站包含 '+x.count+' 条内容。'+(manifest?'另附 '+manifest.items.length+' 项公开展示意向，未发送或发布。':'解压后即可浏览。')}catch(e){$('#siteStatus').textContent='生成失败，请减少本次选择的图片数量后重试。'}}
function sitePlan(){let x=publicBlog();siteDownload(new Blob(['\uFEFF'+['个人网站服务需求 · 待确认',x.title,$('#hosting').value,$('#domain').hidden?'':$('#domain').value,$('#support').value,x.connected?'保留社区快照与链接':'独立网站','域名及云账号由本人持有。请分列注册费、续费、部署、托管及可选维护费用，确认后再操作。','验收项目包括域名解析、HTTPS、手机访问、可下载源文件、备份与迁移、撤销代管权限。','仅为本地意向清单，未向任何服务商提交。'].join('\n')],{type:'text/plain;charset=utf-8'}),'site-plan.txt')}

boot().then(()=>{const id=sessionStorage.getItem('townJump');if(id&&current>=0){sessionStorage.removeItem('townJump');const n=comments(current).findIndex(r=>r[5]===id);if(n>=0)jump(n+1)}})
