// Resolve references from visible data only. A retracted message is never copied into a case.
function sparkSource(ref){
 if(!ref)return
 const i=posts.findIndex((p,j)=>p.club!=null&&qid(j)===ref.q)
 if(i<0)return
 const n=comments(i).findIndex((c,k)=>floorId(i,k+1)===ref.reply)+1
 if(n)return {i,n,p:posts[i],line:comments(i)[n-1]}
}
function sourceNote(ref){
 if(!ref)return ''
 const src=sparkSource(ref)
 if(!src)return '<div class="sourceNote">原讨论或点子已不可见。</div>'
 const {i,n,p,line}=src
 return `<div class="sourceNote"><a href="#${postLink(i)}~${ref.reply}">${channelTitle(p)} · ${esc(p.title)} ↗</a>
 <div>${authorLink(p.u)} 发起讨论　·　${authorLink(line[0])} 在 ${n+1} 楼提出点子</div>
 <blockquote>${esc(line[1])}</blockquote></div>`
}
function bridgeLink(i,n){
 const source=floorId(i,n)
 const cases=posts.flatMap((p,j)=>p.spark?.q===qid(i)&&p.spark.reply===source?[j]:[])
 if(cases.length)return cases.map(j=>`<a class="toDesk" href="#${postLink(j)}">已发起创作 · ${esc(posts[j].title)} ↗</a>`).join('')
 return `<button class="toDesk" title="将这个点子带到创作台" onclick="startCase(${i},${n})">带去创作 ↗</button>`
}
function startCase(i,n){
 const spark={q:qid(i),reply:floorId(i,n)}
 const p=posts[i],parent=parentOf(i,n)
 if(!cloud.me){
  pop('带去创作',sourceNote(spark)+'<p>登录后可以整理问题，发布时会注明原楼和点子提出者。</p><button class="primary" onclick="account()">登录后继续</button>')
  return
 }
 const key='caseDraft:'+cloud.me+':'+spark.reply
 const draft=JSON.parse(localStorage.getItem(key)||'{}')
 pop('带去创作',`<form class="caseDraft">
 ${sourceNote(spark)}
 <details><summary>查看前文和参与者</summary><p>${authorLink(p.u)}　${esc(p.body)}</p>
 ${parent?quoteContext(i,parent):''}
 <small>原帖参与者　${[...new Set([p.u,...comments(i).map(c=>c[0])])].map(authorLink).join('、')}</small></details>
 <label>标题<input name="title" required maxlength="65"></label>
 <label>内容<textarea required maxlength="1800" name="story"></textarea></label>
 <label>类型<select name="intent"><option value="solve">解决困扰</option><option value="fun">整活</option></select></label>
 <label>下一步（选填）<input name="nextStep" maxlength="300"></label>
 <small>发布后会保留原帖和点子作者的链接。</small>
 <button class="primary">发布到创作台</button></form>`)
 const form=d.querySelector('form')
 for(const k of ['title','story','nextStep','intent'])form.elements[k].value=draft[k]||(k==='intent'?'solve':'')
 form.oninput=()=>localStorage.setItem(key,JSON.stringify(Object.fromEntries(new FormData(form))))
 form.onsubmit=e=>{
  e.preventDefault()
  if(!cloud.me)return account()
  const title=form.elements.title.value.trim(),body=form.elements.story.value.trim(),nextStep=form.elements.nextStep.value.trim()
  if(title&&body)newTopic({title,body,nextStep,type:1,fun:form.elements.intent.value==='fun',spark,draftKey:key})
 }
}
function quoteContext(i,n){
 const [u,s]=titleOf(i,n)
 return `<p>${n+1} 楼 · ${authorLink(u)}　${esc(s)}</p>`
}

let deskFocus=-1
function deskKind(i){
 const p=posts[i]
 return p.club!=null?channelTitle(p):p.type===3?'合作广告':closed(i)?(p.fun?'有成果':'已解决'):p.fun?'整活':p.type===0?'悬赏':'需求'
}
function deskList(ids){
 const active=ids.includes(deskFocus)?deskFocus:ids[0]
 main.innerHTML=`<div class="desk">
 <div class="deskTop"><h1>创作台</h1><div>${ids.some(i=>posts[i].type!==3)?'<button class="toWall" onclick="jumpWall()">随便逛逛 ↓</button>':''}</div></div>
 <div class="intents">${[['','全部'],['solve','解决困扰'],['fun','整活']].map(([v,t])=>`<button aria-pressed="${intent===v}" onclick="intent='${v}';deskFocus=-1;board()">${t}</button>`).join('')}</div>
 <div class="deskSplit"><section class="queue"><div class="deskFilters">${(intent==='fun'?['试用意向 ↓','最近更新','进行中','有成果']:['需求人数 ↓','最近更新','未解决','已解决']).map((s,j)=>`<button aria-pressed="${j===sort}" onclick="sort=${j};deskFocus=-1;board()">${s}</button>`).join('')}${mode===4?'':`<button class="rewardFilter" aria-pressed="${mode===1}" onclick="location.hash='board${mode===1?0:1}'">只看悬赏</button>`}</div>
 <div class="caseList">${ids.map(i=>{
  const p=posts[i]
  return `<button data-case="${i}" onclick="readCase(${i})"><span><b>${deskKind(i)}</b>${p.fieldNote?'真实需求':p.spark?'来自聊天板':p.id?dateAt(db.time[i]||p.created):'示例'}<small><span data-total="${i}">${needCount(i)}</span>${contributions(i).length?contributions(i).length+' 贡献 · ':''}${comments(i).length} 回复</small></span><strong>${esc(p.title)}</strong><span>${users[p.u]}${p.prize?'　·　'+esc(p.prize):''}</span></button>`
 }).join('')||(mode===1?'<p>没有符合条件的悬赏。<a class="link" href="#board0">查看全部需求</a></p>':'<p>没有符合条件的讨论。</p>')}</div></section>
 <section class="caseRead" aria-live="polite"></section></div>
 ${streetWall(ids)}</div>`
 if(active==null){$('.caseRead').innerHTML=`<h2>${mode===4?'你参与的讨论会出现在这里':'换个词，或者看看全部讨论'}</h2><a href="#new">＋ 发起讨论</a>`;return}
 readCase(active,false)
}
function readCase(i,click=true){
 deskFocus=i
 if(click&&matchMedia('(max-width:760px)').matches){lastY=scrollY;location.hash=postLink(i);return}
 if(click)history.replaceState({},'','#board'+mode+'~'+qid(i))
 const p=posts[i],c=comments(i),read=$('.caseRead')
 document.querySelectorAll('[data-case]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.case===i))
 if(!click)$('[data-case="'+i+'"]').scrollIntoView({block:'nearest'})
 const links=c.map((row,k)=>({row,n:k+1})).filter(({row,n})=>db.pins[i]?.includes(n)||scores(i,n,row[2]).tag||['线索','现成办法','试过了','结案',...contributionTags].includes(row[2]))
 const excerpts=links.length?links.slice(-3):c.map((row,k)=>({row,n:k+1})).slice(-2)
 read.innerHTML=`<div class="caseMeta">${deskKind(i)}　/　${p.fieldNote?'真实需求':p.id?dateAt(p.created):'示例帖'} <a href="#${postLink(i)}">打开完整讨论 ↗</a>${manageContent(p.id,p.u===6,true)}</div>
 <h2>${esc(p.title)}</h2><div class="caseBy">${speaker(p.u)} ${authorLink(p.u)}　·　${new Set([p.u,...c.map(a=>a[0]),...contributions(i).map(r=>r.u)]).size} 人参与${needButton(i)}${saveIdeaButton(i)}</div>
 ${sourceNote(p.spark)}
 <p class="caseText">${esc(p.body)}</p>
 ${p.nextStep?`<h3>下一步</h3><p class="caseText">${esc(p.nextStep)}</p>`:''}
 ${p.prize?`<p>谢礼　${esc(p.prize)}</p>`:''}
 ${storyMedia(p)}
 ${excerpts.length?`<h3>${links.length?'线索与进展':'最近回复'}</h3>`:''}
 ${excerpts.map(({row,n})=>`<a class="caseExcerpt" href="#${postLink(i)}~${floorId(i,n)}"><b>${users[row[0]]}　·　${row[2]==='结案'?'已解决':esc(row[2])}　·　${n+1} 楼 ↗</b><span>${esc(row[1])}</span></a>`).join('')}
 ${intel(i,c,true)}${related(i)}
 <div class="caseEnd"><a href="#${postLink(i)}">加入讨论 · ${c.length} 条回复 →</a></div>`
 read.scrollTop=0
}

function rankDemand(a,b){
 return (db.needTotals.get(qid(b))||0)-(db.needTotals.get(qid(a))||0)
  || Number(!!closed(a))-Number(!!closed(b))
  || Number(!!posts[b].fieldNote)-Number(!!posts[a].fieldNote)
  || (db.time[b]||0)-(db.time[a]||0) || a-b
}
function needCount(i){
 const count=db.needTotals.get(qid(i))
 return posts[i].club==null&&posts[i].type!==3?(count||0)+(posts[i].fun?' 人想试用 · ':' 人需要 · '):''
}
function needButton(i){
 if(posts[i].club!=null||posts[i].type===3)return ''
 const label=posts[i].fun?'我也想试用':'我也有这个需求'
 const target=qid(i),mine=db.also.has(target),count=db.needTotals.get(target)||0
 return `<button type="button" class="sameNeed" data-need="${i}" aria-pressed="${mine}" title="${mine?'再次点击取消':label}" onclick="toggleNeed(${i})">${mine?'✓ ':''}${label} <b>${count}</b></button>`
}
function toggleNeed(i){
 act(async()=>{
  const target=qid(i),enabled=!db.also.has(target)
  const result=await callTown('react',{kind:'also',target,enabled})
  if(enabled)db.also.add(target);else db.also.delete(target)
  db.needTotals.set(target,result.total)
  document.querySelectorAll('[data-total="'+i+'"]').forEach(el=>el.textContent=needCount(i))
  const queue=$('.caseList')
  if(queue&&sort!==1){
   const buttons=[...queue.querySelectorAll('[data-case]')]
   const ranked=buttons.filter(el=>posts[+el.dataset.case].type!==3).sort((a,b)=>rankDemand(+a.dataset.case,+b.dataset.case))
   let k=0
   for(const el of buttons)queue.append(posts[+el.dataset.case].type===3?el:ranked[k++])
   queue.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  }
  const button=$('[data-need="'+i+'"]')
  if(button){
   const focused=document.activeElement===button
   button.outerHTML=needButton(i)
   if(focused)$('[data-need="'+i+'"]').focus({preventScroll:true})
  }
 })
}

// Private activity view. Public visitor profiles use #person/<id>.
let shelf=0
function mySpace(){
 const me=cloud.me, query=search.trim().toLowerCase()
 const tabs=['最近动态','我发起的','回复与贡献','我也需要','关注的帖','我的作品']
 const items=[],own=state.works.flatMap((w,i)=>w.mine?[i]:[])
 let joined=0,solved=0,started=0
 posts.forEach((p,i)=>{
  if(p.type===3)return
  const mineSteps=contributions(i).filter(r=>r.u===6)
  const mine=p.u===6, watched=db.save.includes(i),same=db.also.has(qid(i))
  const lines=comments(i), replies=lines.flatMap((r,j)=>r[0]===6?[j]:[])
  if(!mine&&!watched&&!same&&!replies.length&&!mineSteps.length)return
  if(mine)started++
  if(p.club==null&&(mine||replies.length||mineSteps.length)){joined++;if(closed(i))solved++}
  const base={i,title:p.title,photo:p.photo,stamp:db.time[i]||p.created||0,url:'#'+postLink(i)}
  const last=replies.at(-1)
  if(shelf===2){
   for(const r of mineSteps)items.push({...base,stamp:r.at,url:base.url+'~'+r.id,label:'我的贡献 · '+r.tag,body:r.text})
   for(const j of replies)items.push({...base,stamp:lines[j][4],url:base.url+'~'+floorId(i,j+1),label:'我的回复 · '+(j+2)+' 楼',body:lines[j][1]})
  }else if([true,mine,false,same,watched][shelf]){
   items.push({...base,label:mine?'我发起的':mineSteps.length?'我贡献的':last!=null?'我参与的':same?'我也需要':'已关注',body:db.closed[i]||p.body||''})
  }
 })
 const match=s=>!query||s.toLowerCase().includes(query)
 const visible=items.filter(x=>match(x.title+' '+x.body+' '+users[posts[x.i].u])).sort((a,b)=>b.stamp-a.stamp)
 const works=own.reverse().filter(i=>match(state.works[i].title+' '+state.works[i].desc))
 const feed=shelf===5?works.map(i=>{
  const w=state.works[i]
  return `<a class="myWork" href="#work/${state.works[i].id}">${w.pic?`<img src="${esc(w.pic)}" alt="">`:''}<strong>${esc(w.title)}</strong><p>${esc(w.desc||'')}</p></a>`
 }).join(''):visible.map(({i,title,photo,stamp,url,label,body})=>{
  const p=posts[i]
  return `<a class="myEntry" href="${url}" data-case="${i}">
   ${photo?`<img src="${esc(cleanMedia(photo))}" alt="">`:''}
   <div><small>${label}　·　${dateAt(stamp)||'创作台'}</small><h3>${esc(title)}</h3>
   <p>${esc(body)}</p><small><b>${deskKind(i)}</b>　${needCount(i)}${comments(i).length} 回复</small></div></a>`
 }).join('')
 const hints=['暂无动态','暂无发起的讨论','暂无回复与贡献','暂无共同需求','暂无关注的帖子','暂无作品']
 const empty=query?'没找到匹配的内容':hints[shelf]
 main.innerHTML=`<div class="desk mySpace ${me?'': 'guestSpace'}">
 <section class="myHero">
 ${me?`<button class="wallpaperPick" aria-label="更换壁纸" title="更换壁纸" onclick="pickProfileImage('wallpaper')">`:''}
 ${me&&cloud.profile.wallpaper?`<img class="mySky" alt="" src="${profileImageUrl(cloud.profile.wallpaper)}">`:`
 <svg class="mySky" viewBox="0 0 1200 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id="day" x2="0" y2="1"><stop stop-color="#79c9ed"/><stop offset="1" stop-color="#fff5cc"/></linearGradient>
 <g id="cloudbank" fill="#fffdf2"><path d="M0 35q3-12 24-11q12-23 34-14q35-30 55 8q23-4 29 10l32 7Z"/></g>
 <g id="mill"><path fill="#fffdf5" d="M-2 0h4l3 82h-10Z"/><path fill="#fff" d="M0 0L-4-21L1-54L3-8Z M0 0L20 6L46 28L6 6Z M0 0L-17 15L-47 24L-8 1Z"/><circle r="4" fill="#ff8661"/></g></defs>
 <path fill="url(#day)" d="M0 0H1200V180H0Z"/>
 <circle cx="705" cy="76" r="39" fill="#ffed9a"/>
 <use href="#cloudbank" x="165" y="20"/><use href="#cloudbank" x="944" y="33"/><use href="#cloudbank" transform="translate(532 45) scale(.62)"/>
 <path d="M0 70Q117 30 330 113T720 115Q870 73 930 96T1200 50V180H0Z" fill="#74babe"/>
 <path d="M0 120H1200V180H0Z" fill="#86d8df"/>
 <path d="M680 125h91m-105 9h53m12 0h26m-67 11h62m-148-8h23m-61 16h103" stroke="#fffbdc" stroke-width="3"/>
 <use href="#mill" transform="translate(813 56)"/><use href="#mill" transform="translate(937 78) scale(.6)"/>
 <path fill="#96ce78" d="M0 73Q221 48 500 166L620 180H0ZM652 180Q838 76 1200 104V180Z"/>
 <path fill="#398f77" d="M0 98Q301 104 413 180H0ZM730 180Q950 101 1200 131V180Z"/>
 <path d="M480 48q8 0 12 6q4-8 12-9m-55 17q6 0 9 4q3-5 8-6" fill="none" stroke="#36798e" stroke-width="2.5"/>
 </svg>`}
 ${me?'</button>':''}
 <div class="myIntro">${me?`<button class="myFace" aria-label="更换头像" title="更换头像" onclick="pickProfileImage('avatar')">${faceImage(6,esc(Array.from(cloud.name)[0]))}</button>`:'<div class="myFace"><img src="'+photos[10]+'" alt="TAMAKO"></div>'}
 <div class="myButtons">${me?`<button onclick="account()" aria-label="账号设置">设置</button><button onclick="editMyProfile()">编辑资料</button>`:'<button onclick="account()">登录</button><button onclick="account(true)">注册</button>'}</div>
 <h1>${me?`<button class="nicknamePick" title="修改昵称" onclick="editMyProfile(true)">${esc(cloud.name)}</button>`:'我的创作空间'}</h1>
 <p>${me?esc(bios[6]||'还没有写个人简介'):'登录后，回到你发起的讨论，看看一起想的办法有了什么进展。'}</p>
 ${me?`<div class="myStats"><span><b>${started}</b> 发起讨论</span><span><b>${joined}</b> 参与需求</span><span><b>${solved}</b> 已解决</span><span><b>${own.length}</b> 作品</span></div>`:''}</div></section>
 <div class="assetRow"><a href="#notes">灵感夹</a>${me?`<a href="#studio/drafts">作品草稿 ↗</a>${travelButton()}`:''}</div>
 <section class="myFeed"><div class="myTabs">${tabs.map((t,j)=>`<button aria-pressed="${shelf===j}" onclick="shelf=${j};mySpace()">${t}</button>`).join('')}</div>
 ${me&&feed?`<div class="${shelf===5?'myWorks':''}">${feed}</div>`:`<div class="myEmpty"><h3>${esc(me?empty:'登录后查看')}</h3>${query?'<button onclick="search=\'\';document.querySelector(\'header input\').value=\'\';mySpace()">清除搜索</button>':shelf<2?'<a href="#new">＋ 提出需求</a>':shelf===5?'<a href="#hall">去作品板 →</a>':'<a href="#board0">去创作台看看 →</a>'}</div>`}
 </section></div>`
 const bar=$('.myTabs'),selected=bar.querySelector('[aria-pressed=true]')
 bar.scrollLeft=selected.offsetLeft-(bar.clientWidth-selected.offsetWidth)/2
}



let streetOrder=[]
function jumpWall(){
 $('.streetWall')?.scrollIntoView({behavior:reduced?'instant':'smooth'})
}
function streetWall(ids,shuffle=false){
 const pool=ids.filter(i=>posts[i].club==null&&posts[i].type!==3)
 if(!pool.length)return ''
 const first=streetOrder[0]
 if(shuffle||pool.length!==streetOrder.length||streetOrder.some(i=>!pool.includes(i))){
  streetOrder=pool.slice()
  for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[streetOrder[i],streetOrder[j]]=[streetOrder[j],streetOrder[i]]
  }
  if(pool.length>1&&streetOrder[0]===first)streetOrder.push(streetOrder.shift())
 }
 return `<section class="streetWall" aria-label="随便逛逛">
 <div class="wallTools"><h2>随便逛逛</h2>
 ${pool.length>1?'<button onclick="refreshWall()">⟳ 换一批</button>':''}
 <button onclick="window.scrollTo({top:0,behavior:reduced?'instant':'smooth'})">回到创作台 ↑</button></div>
 <div class="wallCards">${streetOrder.slice(0,8).map((i,k)=>{
  const p=posts[i],c=comments(i),last=c.at(-1)
  const label=`<span class="label t${closed(i)?4:p.type}">${esc(deskKind(i))}</span>`
  return `<a class="card ${p.photo?'':'poster '+(k%2?'alt':'')}" href="#${postLink(i)}">
   ${p.photo?`<div class="cover"><img loading="lazy" src="${esc(cleanMedia(p.photo))}" alt="">${label}</div>`:''}
   <div class="copy">${p.photo?'':label}<h2>${esc(p.title)}</h2>
   ${p.body&&p.title!==p.body?`<p>${esc(p.body.slice(0,100))}${p.body.length>100?'…':''}</p>`:''}
   ${p.prize?`<div class="reward"><b>谢礼</b>${esc(p.prize)}</div>`:last?`<div class="quote">${users[last[0]]}　${esc(last[1].slice(0,46))}</div>`:''}
   <div class="by row"><span>${users[p.u]}</span><span>${c.length} 条回复 ↗</span></div></div></a>`
 }).join('')}</div></section>`
}
function refreshWall(){
 const wall=$('.streetWall')
 wall.outerHTML=streetWall(streetOrder,true)
 $('.streetWall .wallTools button').focus({preventScroll:true})
}


// Keep original media order and show the chosen cover first.
function storyMedia(p){
 const take=(m,j)=>{
  if(!m?.src||!['video','audio','image'].includes(m.type))return ''
  const src=cleanMedia(m.src)
  const cue=m.at!=null?'#t='+Number(m.at):''
  return `<figure class="storyTake">${m.type==='image'?`<img loading="lazy" src="${src}" alt="${esc(m.caption||'原帖配图')}">`:`<${m.type} controls playsinline preload="metadata" src="${src}${cue}" ${m.poster?'poster="'+cleanMedia(m.poster)+'"':''}></${m.type}>`}
  <figcaption>${esc(m.caption||'')} ${m.note?esc(m.note):''}</figcaption></figure>`
 }
 const media=p.media||[]
 return (p.tips||[]).map(t=>`<p>${esc(t)}</p>`).join('')+take(media[p.lead])+media.map((m,j)=>j===p.lead?'':take(m)).join('')
}
function saveIdeaButton(i){
 if(posts[i].type===3)return ''
 const saved=db.inspired.has(qid(i))
 return `<button class="clipIdea" aria-pressed="${saved}" onclick="clipIdea(${i},this)">${saved?'✓ 已存入灵感夹':'＋ 灵感夹'}</button>`
}
function clipIdea(i,btn){
 act(async()=>{
  const id=qid(i),enabled=!db.inspired.has(id)
  await action(i,'inspire',{enabled})
  enabled?db.inspired.add(id):db.inspired.delete(id)
  if(location.hash==='#notes')inspiration()
  else btn.outerHTML=saveIdeaButton(i)
 })
}
const noteKey=()=>'tamako:notes:'+cloud.me
function ideaNotes(){return cloud.me?JSON.parse(localStorage.getItem(noteKey())||'[]'):[]}
function inspiration(){
 const notes=ideaNotes(),match=s=>s.toLowerCase().includes(search.trim().toLowerCase())
 const saved=posts.flatMap((p,i)=>db.inspired.has(qid(i))&&match(p.title+' '+p.body)?[i]:[])
 const works=state.stars.filter(i=>state.works[i]&&match(state.works[i].title))
 main.innerHTML=`<section class="desk myNotes"><div class="deskTop"><h1>灵感夹</h1><a href="#board4">我的空间 →</a></div>
 ${!cloud.me?'<button class="primary" onclick="account()">登录后记录灵感</button>':`
 <form id="ideaForm"><textarea required maxlength="3000" placeholder="记录灵感" aria-label="我的灵感"></textarea>
 <div><small>仅保存在本机，可随个人数据打包。</small><button class="primary">记下来</button></div></form>
 <h2>我的随记</h2>${notes.map(({text,at},j)=>!match(text)?'':`<article><p>${esc(text)}</p><small>${dateAt(at)}</small>　<button onclick="editNote(${j})">编辑</button>　<button onclick="editNote(${j},true)">删除</button></article>`).join('')||'<p>暂时没有随记。</p>'}
 <h2>收藏的帖子</h2>${saved.map(i=>`<article><a href="#${postLink(i)}">${esc(posts[i].title)} ↗</a>　${saveIdeaButton(i)}</article>`).join('')||'<p>在创作台或聊天板点「＋ 灵感夹」，就能把帖子收在这里。</p>'}
 <h2>收藏的作品</h2>${works.map(i=>`<article><a href="#work/${state.works[i].id}">${esc(state.works[i].title)} ↗</a></article>`).join('')||'<a href="#hall">去作品板看看 →</a>'}`}</section>`
 if(!cloud.me)return
 $('#ideaForm').onsubmit=e=>{
  e.preventDefault()
  const text=$('#ideaForm textarea').value.trim()
  if(text)storeNotes([{text,at:Date.now()},...ideaNotes()])
 }
}
function storeNotes(notes){
 try{localStorage.setItem(noteKey(),JSON.stringify(notes))}catch{alert('本机空间不足，未能保存。');return}
 d.close();inspiration()
}
function editNote(j,remove=false){
 const notes=ideaNotes()
 if(remove){if(confirm('删除这条本机随记？')){notes.splice(j,1);storeNotes(notes)}return}
 pop('编辑随记',`<form><textarea maxlength="3000" required>${esc(notes[j].text)}</textarea><button class="primary">保存</button></form>`)
 d.querySelector('form').onsubmit=e=>{e.preventDefault();const text=d.querySelector('textarea').value.trim();if(text){notes[j].text=text;storeNotes(notes)}}
}
