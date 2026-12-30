const clubs=[
 ['旅行出游','🚋','街巷、散步与沿途的小店','分享路线时，记得隐去住址。'],
 ['观鸟','🐦','听鸟叫、认邻居、记物候','不公开鸟巢的精确位置。'],
 ['宠物','🐈','猫狗、异宠与养宠日常','晒图请尊重原作者，注明出处。'],
 ['综合游戏','🎮','通关、组队与冷门佳作','标题别剧透，正文剧透请提前提醒。'],
 ['手工','🧵','针线、木工与翻车现场','分享教程时请注明材料和工具。'],
 ['收藏','📻','磁带、老相机与记忆里的物件','只聊收藏故事，谢绝交易广告。'],
 ['分享发现','🔎','有趣的网站、工具和新鲜事','介绍自己用过的东西，谢绝引流。'],
 ['奇思妙想','💡','脑洞、假设和意想不到的玩法','尊重原创，引用点子请注明出处。'],
 ['问与答','❓','生活疑问和经验交流','说清遇到的情形，保护个人隐私。'],
 ['水区','💬','闲聊、段子、梗和抽象日常','玩梗有分寸，不攻击他人。'],
 ['动漫','🍥','动画、漫画和追番讨论','请提前标明剧透。'],
 ['电影','🎬','观影、片单与幕后故事','请提前标明剧透。'],
 ['剧集综艺','📺','追剧、综艺与剧情讨论','标题不剧透，正文注明集数。'],
 ['音乐','🎧','听歌、玩乐器和现场演出','分享曲名和听感，尊重版权。'],
 ['小说阅读','📚','网文、书单与阅读交流','标题不剧透，引用注明出处。'],
 ['美食','🍜','下厨、探店与咖啡','分享真实体验，不发推广。'],
 ['综合运动','🏀','足球、球赛与其他运动','聊比赛不攻击球迷。'],
 ['摄影','📷','随手拍、器材与后期','尊重肖像隐私，转载请注明出处。'],
 ['手机数码','📱','手机、平板和数码体验','欢迎实际使用体验，谢绝带货。'],
 ['人工智能','🤖','AI 工具、模型与使用体验','聊具体体验，谢绝产品引流。'],
 ['编程','⌨️','开源、开发与技术交流','分享代码前请移除私密信息。'],
 ['设计','🎨','界面、插画和视觉设计','引用他人作品请标明来源。'],
 ['校园日常','🎒','宿舍、食堂和校园趣事','分享校园故事时请隐去学号、课表和住址。'],
 ['电竞开黑','🏆','开黑、赛事、战术与复盘','聊操作，别攻击选手和队友。'],
 ['装机外设','🖥️','攒机、改造、外设和散热','展示配置请写清用途，谢绝导购。'],
 ['篮球','🏀','约球、球鞋、比赛和野球场','约球不公开私人联系方式。'],
 ['学习考试','📚','选课、备考、自习与学习方法','分享学习经验，谢绝代写和代考。'],
 ['社团活动','🎪','社团、比赛、校园活动和组队','不公开个人联系方式，谢绝商业招募。'],
 ['情感树洞','🌳','朋友、恋爱与人际关系','保护当事人隐私，请勿发布可识别个人的信息。'],
 ['运动健身','🏃','跑步、健身、徒步和骑行','分享体验，请尊重每个人的身体状况。']
]
// Group routes aggregate rooms. Posts and moderator rights always use the room ID.
const roomGroups=[
 ['综合讨论',[9,6,7,8,28],'talk'],
 ['校园生活',[22,26,27],'campus'],
 ['游戏电竞',[3,23],'games'],
 ['影音动漫',[10,11,12,13,14],'media'],
 ['科技数码',[19,20,18,24],'tech'],
 ['运动户外',[25,16,29,0,1],'sports'],
 ['生活兴趣',[15,2,17,21,4,5],'hobbies']
]
const zoneOf=r=>r>=0?roomGroups.find(g=>g[1].includes(r)):roomGroups.find(g=>location.hash==='#zone/'+g[2])
roomGroups.forEach(([group,ids],j)=>{
 const index=clubs.length
 clubs.push([group,['💬','🎒','🎮','🎞','📷','🏃','🍵'][j],'','友好交流，不发广告。'])
 ids.push(index)
})
const mainRoom=g=>g[1].at(-1)
const channelTitle=p=>zoneOf(p.club)[0]
const tagsOf=p=>p.tags?.length?p.tags:p.club<30?[clubs[p.club][0]]:[]
let activeTag='',tagZone=''
const modIds=r=>cloud.forum.filter(x=>x.kind==='moderator'&&x.target==='club'+r).map(x=>x.member)
const isSticky=i=>cloud.forum.some(x=>x.kind==='clubpin'&&x.target===posts[i].id)
function forumAction(path,club,target,enable){
 act(async()=>{await callTown('club-'+path,{club,target,enable});location.reload()})
}
function forumBack(r){
 const g=zoneOf(r)
 return `<div class="chatBack"><a href="#zone/${g[2]}">← ${g[0]}</a><button onclick="channelInfo(${r})">版主与版规</button></div>`
}
function roomInfo(r){
 const [title,icon,desc,rule]=clubs[r],mods=modIds(r)
 return `<aside class="roomInfo"><h3>${icon} ${title}</h3><p>${desc}</p><button class="primary" onclick="d.close();focusChat(${r})">＋ 发帖</button>
 <h4>本版版主</h4>${mods.map(id=>authorLink(+Object.keys(cloud.ids).find(k=>cloud.ids[k]===id))+(cloud.admin?` <button onclick="forumAction('mod',${r},'${id}',false)">卸任</button>`:'')).join(' · ')||'暂无版主'}
 ${cloud.admin?`<select aria-label="任命版主" onchange="if(this.value)forumAction('mod',${r},this.value,true)"><option value="">任命版主…</option>${Object.entries(cloud.ids).filter(([,id])=>!mods.includes(id)).map(([k,id])=>`<option value="${id}">${users[k]}</option>`).join('')}</select>`:''}
 <h4>版规</h4>${rule}<p>友好讨论，尊重彼此的喜好。</p><a href="#clubs">逛逛其他版面 →</a></aside>`
}
const lamps=new Map()
const crownAt=3
function lampAt(i,n){return lamps.get(floorId(i,n))||{total:0,mine:false}}
function lampButton(i,n){
 const {total,mine}=lampAt(i,n),own=comments(i)[n-1][0]===6
 if(own&&!total)return ''
 const winner=total>=crownAt
 const help=own?'自己的评论由别人来点亮':mine?'再点一下撤回灯泡':'觉得这个点子好？三个人点亮就是点子王'
 return `<button class="bulb ${winner?'winner':''}" type="button" title="${help}" aria-pressed="${mine}" ${own?'disabled':''} onclick="lightIdea(${i},${n})">💡 ${winner?'点子王':own?'收到的灯':'好点子'}${total?' '+total:''}</button>`
}
function lightIdea(i,n){
 act(async()=>{
 const target=floorId(i,n),enabled=!lampAt(i,n).mine
 const x=await action(i,'spark',{target,enabled})
 lamps.set(target,{mine:enabled,total:x.total})
 if(current===i&&$('#rx'+n)){
  $('#rx'+n).outerHTML=reactions(i,n,comments(i)[n-1][2])
  const el=$('#rx'+n+' .bulb')
  el.focus({preventScroll:true})
  if(enabled&&!reduced)el.animate([{transform:'scale(.94)'},{transform:'scale(1.13) rotate(-4deg)'},{transform:'none'}],{duration:320})
 }
 })
}
function topicCover(i,full=false){
 const p=posts[i]
 if(p.photo)return `<img loading="${full?'eager':'lazy'}" alt="${full?'帖子封面':''}" src="${cleanMedia(p.photo)}">`
 const [title,icon]=clubs[mainRoom(zoneOf(p.club))]
 return `<span class="channelDefault" style="--tone:${(p.club*49+Number.parseInt(p.id.slice(-2),16))%360}"><i>${icon}</i><b>${title}</b></span>`
}
function channelInfo(r){
 pop(clubs[r][0]+' · 版务',roomInfo(r))
}
let channelSlides=[],slideIndex=0
function showSlide(index){
 slideIndex=(index+channelSlides.length)%channelSlides.length
 const {p,i,c,votes}=channelSlides[slideIndex]
 const box=$('.channelHero')
 const tools=channelTools(p,i,Number(box.dataset.room))
 box.innerHTML=`<a href="#${postLink(i)}">${topicCover(i)}<div class="heroCaption"><small>${channelTitle(p)}　${users[p.u]}　${c.length} 回复 ${votes?' · 💡 '+votes:''}</small><strong>${esc(p.title)}</strong></div></a>${tools}
 <div class="slideDots">${channelSlides.map((_,j)=>`<button aria-label="推荐 ${j+1}" aria-pressed="${j===slideIndex}" onclick="showSlide(${j})"></button>`).join('')}</div>
 <div class="slideArrows"><button aria-label="上一条推荐" onclick="showSlide(slideIndex-1)">‹</button><button aria-label="下一条推荐" onclick="showSlide(slideIndex+1)">›</button></div>`
}
function channelTools(p,i,r){
 r=p.club;const manage=p.id&&(cloud.admin||modIds(r).includes(cloud.me))
 return manage?`<div class="channelManage">${clubHideButton(p,p.id)}<button onclick="forumAction('pin',${r},'${p.id}',${!isSticky(i)})">${isSticky(i)?'取消置顶':'置顶'}</button></div>`:''
}
function topicCard({i,p,c,votes,focus,best},r){

 const dest='#'+postLink(i)+(chatSort===2&&best?'~'+floorId(i,focus):'')
 return `<article class="channelCard"><a href="${dest}"><div class="channelThumb">${topicCover(i)}
 ${isSticky(i)?'<b class="channelPinned">置顶</b>':''}
 <span class="channelStats">${c.length} 回复 ${votes?'　💡 '+votes:''}<small></small></span></div>
 <h2>${esc(p.title)}</h2></a>${tagLinks(p)}<div class="channelBy">${authorLink(p.u)}<span>·</span>${r<0?`<a href="#zone/${zoneOf(p.club)[2]}">${channelTitle(p)}</a>`:dateAt(p.created)}
 ${best?`<a class="litFloor" href="#${postLink(i)}~${floorId(i,focus)}">💡 ${best>=crownAt?'点子王':(focus+1)+' 楼'}</a>`:''}</div>
 ${channelTools(p,i,r)}</article>`
}
function tagLinks(p){
 return tagsOf(p).map(t=>`<button class="chatTag" onclick="showTag(this)" data-zone="${zoneOf(p.club)[2]}" data-name="${esc(t)}">#${esc(t)}</button>`).join('')
}
function showTag(el){
 const link='#zone/'+el.dataset.zone
 tagZone=el.dataset.zone;activeTag=el.dataset.name
 if(location.hash===link){$('header input').value='';forumPage(-1)}else location.hash=link
}
function channelNav(r){
 const zone=zoneOf(r)
 const link=(url,name,on)=>`<a href="#${url}" onclick="activeTag='';if(location.hash===this.hash)route()" ${on?'class="chosen" aria-current="page"':''}>${name}</a>`
 return `<nav class="channelNav" aria-label="聊天分区">${link('clubs','全部',!zone)}${roomGroups.map(g=>link('zone/'+g[2],g[0],zone===g)).join('')}</nav>`
}
let chatSort=0
function forumPage(r=-1,query=''){
 const term=query.trim().toLowerCase(),matches=s=>s.toLowerCase().includes(term)

 const zone=zoneOf(r)
 if(!zone||zone[2]!==tagZone)activeTag=''
 const topics=[]
 posts.forEach((p,i)=>{
  if(p.club==null||(zone&&!zone[1].includes(p.club))||(activeTag&&!tagsOf(p).includes(activeTag)))return
  const c=comments(i)
  if(term&&!matches([channelTitle(p),...tagsOf(p),p.title,p.body,users[p.u],...c.map(a=>a[1])].join(' ')))return
  let votes=0,best=0,focus=c.length
  c.forEach(([u,s],j)=>{
   const n=j+1,total=lampAt(i,n).total
   votes+=total
   if(total>best){best=total;focus=n}

  })
  topics.push({i,p,c,votes,focus,best,stamp:db.time[i]||p.created||0})
 })
 topics.sort((a,b)=>(!zone?0:isSticky(b.i)-isSticky(a.i))||(chatSort===1?b.c.length-a.c.length:chatSort===2?b.votes-a.votes:0)||b.stamp-a.stamp||(b.p.seedOrder||0)-(a.p.seedOrder||0))
 const featured=!term&&topics.length>=5&&chatSort===0&&!topics.some(({i})=>isSticky(i))
 channelSlides=featured?topics.slice(0,4):[]
 const feed=topics.slice(featured?1:0).map(t=>topicCard(t,r)).join('')
 main.innerHTML=`<div class="channels">${channelNav(r)}${activeTag?`<button class="chatTag" onclick="activeTag='';route()">#${esc(activeTag)} ×</button>`:''}
 <div class="channelHead"><h1>${zone?.[0]||'聊天板'}</h1>
 <div class="chatTabs">${['最新回复','聊得最多','💡 好点子'].map((x,j)=>`<button aria-pressed="${chatSort===j}" onclick="chatSort=${j};forumPage(${r},$('header input').value)">${x}</button>`).join('')}</div>
 ${zone?`<button class="clubInfo" onclick="channelInfo(${mainRoom(zone)})">版主与版规</button>`:''}</div>
 <div class="chatSlot"></div>
 ${chatSort===2&&!topics.some(t=>t.votes)?'<p>暂无点亮的回复。</p>':''}
 <div class="channelGrid">${featured?'<article class="channelHero" data-room="'+r+'"></article>':''}${feed||''}</div>${!topics.length&&term?'<p>未找到相关讨论。</p>':''}
 </div>`
 mountChat(zone)
 if(featured)showSlide(0)
 if(zone&&innerWidth<=760){
  const nav=$('.channelNav'),link=nav.querySelector('.chosen')
  nav.scrollLeft=Math.max(0,link.offsetLeft-nav.offsetLeft-nav.clientWidth/2)
 }
}


// Keep unsent messages and local files in memory across feed redraws.
const chatDrafts=new Map()
function focusChat(r){
 if(!$('.chatSlot')){
  main.insertAdjacentHTML('afterbegin','<div class="chatSlot"></div>')
  mountChat(zoneOf(r))
 }
 const slot=$('.chatSlot')
 slot.scrollIntoView({block:'nearest'})
 slot.querySelector('textarea').focus()
}
function mountChat(zone){
 const key=zone?.[2]||'all',slot=$('.chatSlot')
 if(chatDrafts.has(key)){
  slot.append(chatDrafts.get(key))
  return
 }
 const form=document.createElement('form')
 form.className='quickChat'
 form.innerHTML=`<textarea rows="1" name="message" aria-label="发帖内容" maxlength="2500" placeholder="想聊点什么？"></textarea>
 <div class="quickPics"></div>
 <div class="quickTags" hidden><input name="tags" maxlength="100" aria-label="话题标签" placeholder="自定义标签，空格分隔"><div></div></div>
 <div class="quickTools">
 ${zone?'':`<select aria-label="发帖分区">${roomGroups.map((g,i)=>`<option value="${i}">${g[0]}</option>`).join('')}</select>`}
 <button type="button" class="toggleTags" aria-expanded="false"># 标签</button>
 <button type="button" class="addPics"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-4 3 2 4-5 5 6"/></svg>图片</button>
 <input hidden type="file" multiple accept="image/*">
 <button class="sendChat" disabled>发送</button></div>`
 slot.append(form)
 chatDrafts.set(key,form)
 const get=s=>form.querySelector(s),msg=get('textarea'),send=get('.sendChat'),select=get('select')
 const panel=get('.quickTags'),tags=get('[name=tags]'),toggle=get('.toggleTags')
 if(!cloud.me){
  msg.readOnly=true
  msg.placeholder='登录后聊点什么？'
  msg.onfocus=()=>{msg.blur();account()}
  get('.addPics').onclick=toggle.onclick=()=>account()
  return
 }
 const group=()=>zone||roomGroups[+select.value]
 const chosen=()=>[...new Set(tags.value.split(/[，,\s#]+/).filter(Boolean))]
 function update(){
  const list=chosen()
  toggle.textContent='# 标签'+(list.length?' '+list.length:'')
  tags.setCustomValidity(list.length>5||list.some(t=>t.length>18)?'最多 5 个标签，每个不超过 18 字':'')
  panel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',list.includes(b.dataset.name)))
  send.disabled=!msg.value.trim()
 }
 function suggestions(){
  const g=group()
  const list=[...new Set([...g[1].slice(0,-1).map(id=>clubs[id][0]),...posts.filter(p=>p.club!=null&&zoneOf(p.club)===g).flatMap(tagsOf)])]
  get('.quickTags div').innerHTML=list.slice(0,20).map(t=>`<button class="chatTag" type="button" data-name="${esc(t)}">#${esc(t)}</button>`).join('')
  update()
 }
 if(select)select.onchange=suggestions
 toggle.onclick=()=>{
  if(!panel.hidden&&!tags.reportValidity())return
  panel.hidden=!panel.hidden
  toggle.setAttribute('aria-expanded',!panel.hidden)
  if(!panel.hidden)tags.focus()
 }
 tags.oninput=update
 panel.onclick=e=>{
  const t=e.target.dataset.name
  if(!t)return
  const list=chosen()
  tags.value=(list.includes(t)?list.filter(x=>x!==t):[...list,t]).join(' ')
  update()
 }
 if(activeTag&&zone){tags.value=activeTag;toggle.click()}
 suggestions()
 msg.oninput=()=>{
  msg.style.height='auto'
  msg.style.height=Math.min(220,msg.scrollHeight)+'px'
  update()
 }
 const input=get('[type=file]'),pics=get('.quickPics'),files=[]
 get('.addPics').onclick=()=>input.click()
 function remove(item){
  files.splice(files.indexOf(item),1)
  URL.revokeObjectURL(item.url)
  item.btn.remove()
 }
 input.onchange=()=>{
  if(files.length+input.files.length>12){input.value='';alert('最多添加 12 张图片');return}
  for(const file of input.files){
   const btn=document.createElement('button'),item={file,btn,url:URL.createObjectURL(file)}
   btn.type='button'
   btn.setAttribute('aria-label','移除 '+file.name)
   btn.innerHTML='<img alt=""><span>×</span>'
   btn.firstChild.src=item.url
   btn.onclick=()=>remove(item)
   files.push(item)
   pics.append(btn)
  }
  input.value=''
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const text=msg.value.trim()
  if(!text||cloud.pending)return
  act(async()=>{
   form.inert=true
   send.textContent='发送中'
   try{
    const first=text.split('\n')[0].trim()
    const title=first.length<=65?first:Array.from(first).slice(0,60).join('')+'…'
    const body=title===first?text.slice(first.length).trim():text
    const id=freshId(),club=mainRoom(group()),media=[],list=chosen()
    for(const item of files){
     item.src??=await channelUpload(item.file)
     media.push({type:'image',src:item.src})
    }
    const {revision}=await callTown('save',{kind:'question',id,doc:{media,title,intro:body,club,board:2,tags:list,topic:groups[5]}})
    const post={id,u:6,title,body,club,type:2,media,photo:media[0]?.src,tags:list,created:revision,lines:[],group:5,prize:''}
    db.time[posts.length]=revision
    posts.push(post)
    db.own.push(post)
    files.slice().forEach(remove)
    form.reset()
    msg.style.height=''
    panel.hidden=true
    toggle.setAttribute('aria-expanded','false')
    suggestions()
    if(form.isConnected){
     if($('.channels'))forumPage(zone?mainRoom(zone):-1,$('header input').value)
     $('.chatSlot .sentChat')?.remove()
     $('.chatSlot').insertAdjacentHTML('beforeend',`<div role="status" class="sentChat">已发送　<a href="#p${id}">查看帖子 ↗</a></div>`)
    }
   }finally{
    form.inert=false
    send.textContent='发送'
   }
  })
 }
}
