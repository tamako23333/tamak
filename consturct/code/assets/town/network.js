const cloud={ids:{},me:'',name:'访客',pending:false,ready:false}
const freshId=()=>'u'+crypto.randomUUID().replaceAll('-','')
const qid=i=>posts[i].id||'town17'
const floorId=(i,j)=>!j?'':comments(i)[j-1]?.[5]||qid(i)+'-'+j
const postLink=i=>'p'+(posts[i].id||17)
const draftKey=i=>'townReply:'+cloud.me+':'+qid(i)
const participates=i=>contributions(i).some(r=>r.u===6)||db.talk[i]?.some(r=>r[0]===6)
async function callTown(path,b){
 const opt={credentials:'same-origin',cache:'no-store',redirect:'error'}
 if(b!==undefined){
  const media=b instanceof Blob
  Object.assign(opt,{method:'POST',body:media?b:JSON.stringify(b),headers:{'Content-Type':media?b.type:'application/json','X-Tamako':'1','X-Town-Member':cloud.me}})
 }
 const r=await fetch('/api/community/'+path,opt)
 const x=await r.json().catch(()=>null)
 if(!x||!r.ok)throw Error(x?.error||'社区暂时无法连接，请稍后刷新重试。')
 return x
}
async function act(fn,auth=true){
 if(auth&&!cloud.me){account();return}
 if(cloud.pending)return
 cloud.pending=true
 try{await fn()}catch(e){alert(e.message||'未保存，请重试。')}finally{cloud.pending=false}
}
function statusBar(board=false){
 return `<div class="localNotice ${board?'townStatus':''}">
 ${cloud.me?'<button onclick="account()">'+esc(cloud.name)+' · 账号</button>':'<button onclick="account(true)">注册</button>　<button onclick="account()">登录</button>'}
 ${cloud.admin?`<button onclick="reviewReports()">举报管理${cloud.pendingReports?' · '+cloud.pendingReports:''}</button>`:''}
 <button onclick="location.reload()">刷新动态</button><a href="/#notes">灵感夹</a>
 ${localStorage.getItem('tamako-town-board-v1')?'<a href="/local">本机存档</a>':''}</div>`
}
function mailFields(){
 return `<label>邮箱<input name="email" type="email" maxlength="254" autocomplete="email" required placeholder="你的邮箱地址"></label>
 <div class="mailRow"><input aria-label="邮箱验证码" name="otp" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required placeholder="6 位验证码"><button type="button" class="sendCode">获取验证码</button></div>
 <small role="status"></small>`
}
function mailForm(form,purpose,finish){
 const btn=form.querySelector('.sendCode'),line=form.querySelector('[role=status]'),email=form.elements.email
 btn.onclick=async()=>{
  if(!email.reportValidity())return
  btn.disabled=true
  line.textContent='正在发送…'
  try{
   await callTown('mail-code',{email:email.value,purpose})
   line.textContent='验证码已发送，10 分钟内有效。'
   form.elements.otp.focus()
   let left=60
   const timer=setInterval(()=>{
    if(!btn.isConnected||!--left){clearInterval(timer);btn.disabled=false;btn.textContent='重新发送'}
    else btn.textContent=left+' 秒后重发'
   },1000)
  }catch(e){line.textContent=e.message;btn.disabled=false}
 }
 form.onsubmit=async e=>{
  e.preventDefault()
  const submit=form.querySelector('[type=submit]')
  submit.disabled=true
  try{
   const result=await callTown(purpose==='bind'?'mail-bind':purpose,Object.fromEntries(new FormData(form)))
   finish(result)
  }catch(e){line.textContent=e.message}finally{submit.disabled=false}
 }
}
function mailSettings(){
 if(!cloud.me)return account()
 act(async()=>renderMail(await callTown('mail-settings',{})))
}
function renderMail({email,list}){
 if(!email&&!cloud.mailEnabled)return pop('邮箱与分享','<p>邮箱验证尚未开通。你的邮箱不会分享给任何人。</p>')
 pop('邮箱与分享',email?`<div class="mailSettings"><b>${esc(email)}</b>
 <p>谁可以在打包时带走我的邮箱？</p>
 ${list.map(m=>`<label><input type="checkbox" data-member="${m.id}" ${m.shared?'checked':''}>${esc(m.name)}</label>`).join('')||'<p>关注作者后，可以在这里单独授权。</p>'}
 <small>取消勾选或取消关注，就会停止分享。对方已经下载的副本无法收回。</small>
 <p role="status"></p></div>`:`<form id="bindEmail" class="mailForm"><p>绑定后可以用邮箱登录。只有你选中的人才能带走邮箱。</p>${mailFields()}<button type="submit" class="btn">绑定邮箱</button></form>`)
 if(!email)return mailForm($('#bindEmail'),'bind',renderMail)
 const box=$('.mailSettings')
 box.onchange=async e=>{
  const input=e.target,line=box.querySelector('[role=status]')
  input.disabled=true
  try{
   await callTown('mail-settings',{target:input.dataset.member,enabled:input.checked})
   line.textContent=input.checked?'已授权':'已停止分享'
  }catch(err){input.checked=!input.checked;line.textContent=err.message}finally{input.disabled=false}
 }
}
function account(signup=false,key=false){
 if(cloud.me){
  pop('我的账号',`<p>已登录 · ${esc(cloud.name)}</p><button class="btn" onclick="mailSettings()">邮箱与分享</button>${cloud.partnerPublisher?'<p><a class="link" href="#board3" onclick="d.close()">管理合作广告 ↗</a></p>':''}<p><a href="/#person/${cloud.me}">个人主页、密钥和账号管理 ↗</a></p><hr><button class="btn" onclick="act(async()=>{await callTown('logout',{});location.reload()})">退出登录</button>`)
  return
 }
 const keySignup=signup&&!cloud.mailEnabled
 if(!signup&&!cloud.mailEnabled)key=true
 pop(signup?'注册 TAMAKO':'登录 TAMAKO',`<form id="identify" class="mailForm">
 ${signup?'<label>昵称<input name="name" required maxlength="24" autocomplete="nickname"></label>':''}
 ${keySignup?'<small>注册后请保存个人登录密钥，换设备时用它登录。</small>':key?'<label>个人登录密钥<input name="code" autocomplete="current-password" type="password" required maxlength="64"></label>':mailFields()}
 <button type="submit" class="btn">${signup?'创建账号':'登录'}</button>
 ${signup||!cloud.mailEnabled?'':`<button type="button" onclick="account(false,${!key})">${key?'用邮箱登录':'用个人密钥登录'}</button>`}
 <button type="button" onclick="account(${!signup})">${signup?'已有账号，去登录':'没有账号？免费注册'}</button></form>`)
 const done=()=>{
  if(['#register','#login'].includes(location.hash))history.replaceState({},'','/#board4')
  location.reload()
 }
 if(keySignup){
  $('#identify').onsubmit=e=>{
   e.preventDefault()
   const name=e.target.elements.name.value.trim()
   act(async()=>{
    const result=await callTown('register',{name})
    d.innerHTML=`<h3>请保存你的个人登录密钥</h3><p>这是下次登录的凭证，请勿发给别人。</p><input id="personalKey" readonly aria-label="登录密钥"><button class="btn" id="keep">下载密钥文件</button>　<button id="continue">已保存，进入社区 →</button>`
    if(!d.open)d.showModal()
    d.oncancel=e=>e.preventDefault()
    $('#personalKey').value=result.login
    $('#personalKey').onclick=e=>e.target.select()
    $('#keep').onclick=()=>siteDownload(new Blob([result.login],{type:'text/plain'}),'TAMAKO-login.txt')
    $('#continue').onclick=done
   },false)
  }
  return
 }
 if(!key)return mailForm($('#identify'),signup?'register':'email-login',done)
 $('#identify').onsubmit=e=>{
  e.preventDefault()
  const code=e.target.elements.code.value.trim()
  act(async()=>{await callTown('login',{code});done()},false)
 }
}
const cleanMedia=src=>/^\/api\/community\/media\/u[a-f0-9]{32}$/.test(src)?src:'/tamako/tamako-icon.svg'
function mapCloud(x){
 cloud.mailEnabled=x.mailEnabled===true;cloud.me=x.me;cloud.admin=x.admin;cloud.pendingReports=x.pendingReports;cloud.partnerPublisher=x.partnerPublisher;cloud.forum=x.forum||[]
 let people=new Map()
 for(const m of x.people){
  if(m.id===x.me){cloud.name=m.name;users[6]=esc(m.name);bios[6]=m.bio;people.set(m.id,6)}
  else people.set(m.id,users.push(esc(m.name))-1)
 }
 cloud.peopleNames={}
 for(const person of x.people)cloud.peopleNames[people.get(person.id)]=person.name
 for(const [id,index] of people)cloud.ids[index]=id
 db.inspired=new Set(x.reactions.filter(r=>r.kind==='inspire').map(r=>r.target))
 db.also=new Set(x.reactions.filter(r=>r.kind==='also').map(r=>r.target))
 db.needTotals=new Map(x.totals.map(r=>[r.target,r.total]))
 const byId=new Map(posts.map((_,i)=>[qid(i),i]))
 const replyMap=new Map()
 for(const r of [...x.posts].reverse()){
  if(!people.has(r.author)||r.kind!=='question')continue
  const doc=JSON.parse(r.doc),i=posts.length
  if(doc.board===3&&doc.partnership!==true)continue
  const p={fun:doc.intent==="fun",tags:doc.tags||[],media:doc.media||[],tips:doc.tips||[],lead:doc.lead||0,topic:doc.topic,id:r.id,u:people.get(r.author),title:doc.title,body:doc.intro,prize:doc.prize||'',club:doc.club??null,type:doc.board??1,spark:doc.spark,nextStep:doc.nextStep,group:Math.max(0,groups.indexOf(doc.topic)),lines:[],created:r.created,photo:doc.media?.find(m=>m.type==='image')?.src}
  posts.push(p);byId.set(r.id,i);db.time[i]=r.updated
  if(r.author===x.me)db.own.push(p)
 }

 for(const r of [...x.posts].reverse()){
  if(!people.has(r.author)||r.kind!=='work')continue
  const doc=JSON.parse(r.doc),source=byId.get(doc.request)
  const origin=(posts[source]?.id||posts[source]?.fieldNote)&&posts[source].type!==3&&r.inHall?source:''
  state.works.push({id:r.id,mine:r.author===x.me,u:people.get(r.author),title:doc.name,desc:doc.intro,topics:doc.topics||[],visible:!!r.inHall,origin,pic:cleanMedia(doc.cover||doc.blocks?.find(m=>m.type==='image')?.src)})
 }
 posts.forEach((p,i)=>p.lines.forEach((a,j)=>replyMap.set(floorId(i,j+1),[i,j+1])))
 for(const r of x.replies){
  let i=byId.get(r.q)
  if(i===undefined||!people.has(r.author))continue
  if(r.target.startsWith('contribution:')){
   db.contributions??={}
   ;(db.contributions[i]??=[]).push({id:r.id,u:people.get(r.author),tag:r.target.split(':')[1],kind:r.target.split(':')[2]||'',icon:r.mediaKey?.startsWith('icon:')?JSON.parse(r.mediaKey.slice(5)):{},text:r.message,at:r.stamp})
   db.time[i]=Math.max(db.time[i]||0,r.stamp)
   continue
  }
  let [,tag,parent]=r.target.startsWith('town:')?r.target.split(':'):['',({idea:'猜想',helped:'结案',try:'试过了'})[r.type]||'补充','']
  let n=comments(i).length+1
  ;(db.talk[i]??=[]).push([people.get(r.author),r.message,tag,replyMap.get(parent)?.[1]||0,r.stamp,r.id,!!parent&&!replyMap.has(parent)])
  replyMap.set(r.id,[i,n]);db.time[i]=Math.max(db.time[i]||0,r.stamp)
  if(tag==='结案')db.closed[i]=r.message
  if(r.type==='again')delete db.closed[i]
 }
 for(const id of x.pins){const pair=replyMap.get(id);if(pair)(db.pins[pair[0]]??=[]).push(pair[1])}
 for(const r of x.reactions){
  if(r.kind==='spark'&&replyMap.has(r.target))lamps.set(r.target,{mine:true,total:0})
  if(r.kind==='watch'&&byId.has(r.target))db.save.push(byId.get(r.target))
  if(r.kind==='pick'){let i=state.works.findIndex(w=>w.id===r.target);if(i>=0)state.stars.push(i)}
  if(/^face\d+$/.test(r.kind)&&Number(r.kind.slice(4))<emoji.length&&replyMap.has(r.target))db.reactions[replyMap.get(r.target).join(':')]=Number(r.kind.slice(4))
 }
 for(const r of x.stats){
  if(!replyMap.has(r.target))continue
  if(r.kind==='spark'){lamps.set(r.target,{mine:lamps.has(r.target),total:r.n});continue}
  const key=replyMap.get(r.target).join(':'),n=Number(r.kind.slice(4))
  const counts=seeds[key]??=[]
  counts[n]=(counts[n]||0)+r.n-(db.reactions[key]===n?1:0)
 }
 cloud.ready=true
}
async function boot(){
 main.innerHTML='<p style="text-align:center;padding:45px">正在打开 TAMAKO…</p>'
 try{mapCloud(await callTown('town'));route();if(cloud.admin&&sessionStorage.getItem('reopenReview')===cloud.me){sessionStorage.removeItem('reopenReview');reviewReports()}}catch(e){
 main.innerHTML='<div style="padding:42px;text-align:center"><p>社区连接失败，请刷新重试。</p><button onclick="location.reload()">重试</button>　<a href="/local">查看本机存档</a></div>';console.warn(e.message)
 }
}
async function channelUpload(file){
 const bitmap=await createImageBitmap(file)
 const canvas=document.createElement('canvas')
 const scale=Math.min(1,1280/Math.max(bitmap.width,bitmap.height))
 canvas.width=Math.max(1,Math.round(bitmap.width*scale))
 canvas.height=Math.max(1,Math.round(bitmap.height*scale))
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
 bitmap.close()
 for(const quality of [.86,.7,.52,.38]){
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality))
  if(blob&&blob.size<=480000)return (await callTown('upload',blob)).url
 }
 throw Error('封面过大，请换一张图片。')
}
function newTopic(p){
 act(async()=>{
 const id=freshId()
 const media=p.coverFile?[{type:'image',src:await channelUpload(p.coverFile)}]:[]
 await callTown('save',{kind:'question',id,doc:{media,title:p.title,intro:p.body,club:p.club,board:p.type,spark:p.spark,nextStep:p.nextStep,prize:p.prize,tags:p.tags,intent:p.fun?'fun':'solve',topic:groups[p.group??5]}})
 if(p.draftKey)localStorage.removeItem(p.draftKey)
 location.replace('/#p'+id);location.reload()
 })
}
function action(i,action,extra={}){return callTown('town-action',{q:qid(i),action,...extra})}
function respond(i,text,tag,n){
 act(async()=>{
 const r=await action(i,'reply',{message:text,tag,target:floorId(i,n)})
 localStorage.removeItem(draftKey(i))
 sessionStorage.setItem('townJump',r.id)
 location.reload()
 })
}
async function embeddedCover(i){
 const w=state.works[i]
 if(w.pic.startsWith('data:'))return
 if(w.pic.endsWith('.svg')){const c=document.createElement('canvas');c.width=300;c.height=180;const g=c.getContext('2d');g.fillStyle='#edf6f1';g.fillRect(0,0,300,180);g.fillStyle='#174f41';g.font='24px sans-serif';g.fillText('TAMAKO',90,96);w.pic=c.toDataURL('image/jpeg');return}
 const response=await fetch(w.pic)
 if(!response.ok)throw Error('封面读取失败，请稍后再试')
 let img=await createImageBitmap(await response.blob()),canvas=document.createElement('canvas')
 canvas.width=img.width;canvas.height=img.height;canvas.getContext('2d').drawImage(img,0,0);img.close()
 w.pic=canvas.toDataURL('image/jpeg',.91)
}
function manageContent(id,owner,thread=false){
 if(!id||!cloud.me)return ''
 return `<button class="link" onclick="moderate('${id}',${owner},${thread})">${owner?(thread?'撤回帖子':'撤回'):'举报'}</button>`
}
function moderate(id,owner,thread=false){
 act(async()=>{
 if(owner){if(!confirm(thread?'确定撤回这篇帖子？帖子和楼内回复将不再公开显示，数据库仍保留记录。':'确定撤回这条公开内容？'))return;await callTown('remove',{id});location.reload()}
 else{const reason=prompt('请简要说明举报原因');if(reason?.trim()){await callTown('report',{id,reason});alert('已提交管理员处理。')}}
 })
}
function openMyPack(){
 act(async()=>{
  const x=await callTown('transfer',{})
  cloud.cards=x.cards
  cloud.contactCount=x.contactCount
  packOpen()
 })
}
function clubHideButton(p,id,reply=false){
 if(!id||p.club==null||!cloud.me||(!cloud.admin&&!modIds(p.club).includes(cloud.me)))return ''
 return `<button class="link" onclick="hideInClub(${p.club},'${id}',${reply})">下架${reply?'回复':'帖子'}</button>`
}
function hideInClub(club,target,reply){
 const reason=prompt('请填写下架原因，供管理员复核。'+(reply?'这条回复将停止公开显示。':'帖子和楼内回复将停止公开显示。'))
 if(!reason?.trim())return
 act(async()=>{
  await callTown('club-hide',{club,target,reason})
  if(!reply)history.replaceState({},'','#club'+club)
  location.reload()
 })
}
function reviewReports(){
 act(async()=>{
  const x=await callTown('admin',{action:'list'})
  const members=new Map(x.users.map(m=>[m.id,m]))
  const control=(action,id,text)=>`<button class="link" onclick="reviewDecision('${action}','${id}',this)">${text}</button>`
  const suspension=m=>m?.role==='member'?control(m.banned?'unban':'ban',m.id,m.banned?'恢复账号':'停用账号'):''
  const pending=x.reports.map(r=>{
   const m=members.get(r.author)
   return `<section><small>${esc(r.reporter)} 举报　${dateAt(r.stamp)}</small>
   <p><b>${esc(r.reason)}</b></p><div>${esc(m?.nickname||'')}　${esc(r.detail||'内容不可用')}</div>
   ${r.intro?`<details><summary>查看正文</summary><p>${esc(r.intro)}</p></details>`:''}
   ${r.hidden?'已不公开':r.target!==r.author?control('hide',r.target,'下架内容'):''}
   ${suspension(m)}${control('close',r.id,'标记已处理')}</section>`
  }).join('')
  const logs=x.audit.map(row=>{
   const {club,reason}=JSON.parse(row.reason)
   return `<section><small>${clubs[club][0]} · ${esc(row.actor)} · ${dateAt(row.stamp)}</small><p>下架理由　${esc(reason)}</p>${esc(row.detail||'内容不可用')}</section>`
  }).join('')
  pop('举报管理',`<div class="reviewBox"><h4>待处理举报 · ${cloud.pendingReports||x.reports.length}</h4>
   ${pending||'<p>暂时没有待处理的举报。</p>'}
   <details><summary>已下架内容 · ${x.hidden.length}</summary>${x.hidden.map(h=>`<section>${esc(h.detail||'')}${control('restore',h.id,'恢复显示')}</section>`).join('')}</details>
   <details><summary>版主下架记录 · ${x.audit.length}</summary>${logs}</details>
   <details><summary>成员管理</summary>${x.users.map(m=>`<section>${esc(m.nickname)}　${suspension(m)||'管理员'}</section>`).join('')}</details>
   <small>举报、已下架内容和版主记录各显示最多 100 条。下架后请将对应举报标记为已处理。</small></div>`)
 })
}
function reviewDecision(action,id,button){
 const extra=action==='ban'?'该账号会退出登录，已发布内容将停止公开显示。':''
 if(!confirm('确认'+button.textContent+'？'+extra))return
 act(async()=>{
  await callTown('admin',{action,id})
  sessionStorage.setItem('reopenReview',cloud.me)
  location.reload()
 })
}
