// Same-origin, invitation-only community. Local drafts never join the public feed.
const service='/api/community/'
const online={on:false,me:'',admin:false,r2:false,questions:[],works:[],totals:{},seen:0,ids:[],busy:false}
function signed(){return !!online.me}
function memberOnly(){
 if(!online.on||signed())return true
 account()
 return false
}
async function api(path,body,raw=false){
 const opt={credentials:'same-origin',cache:'no-store',redirect:'error'}
 if(body!==undefined)Object.assign(opt,{method:'POST',body:raw?body:JSON.stringify(body),headers:{'X-Tamako':'1','Content-Type':raw?body.type:'application/json'}})
 let r
 try{r=await fetch(service+path,opt)}catch{throw Error('无法连接社区，请检查网络后再试。')}
 const x=await r.json().catch(()=>null)
 if(!x||!r.ok)throw Object.assign(Error(x?.error||'社区服务尚未就绪。'),{status:r.status})
 return x
}
async function cloudRead(init=false){
 if(location.protocol==='file:')return
 const dev=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
 let x
 try{x=await api('state');if(x.version!==1)throw Error('无法读取社区数据。')}
 catch(e){
   if(init&&dev&&e.status===404)return
   if(!init)throw e
   x={people:[],posts:[],replies:[],reactions:[],totals:[],me:'',admin:false,r2:false,down:true}
 }
 if(!init&&online.me!==x.me){location.reload();throw Error('登录状态已变化，请重新打开页面。')}
 // Only public accounts and actual posts belong in the connected studio.
 seeded.clear();samples.length=0
 for(const id of Object.keys(members))delete members[id]
 for(const k of Object.keys(groups))delete groups[k]
 for(const name of Object.keys(data))delete data[name]
 Object.assign(data,{identity:x.me||'me',nick:'访客',events:x.replies.filter(r=>!r.target?.startsWith('contribution:')).map(r=>({...r,when:r.stamp})),notes:[],picks:[],also:[],following:[]})
 Object.assign(online,{on:true,mailEnabled:x.mailEnabled,me:x.me,admin:x.admin,r2:x.r2,ids:x.people.map(m=>m.id),participated:x.replies.filter(r=>r.author===x.me).map(r=>r.q),questions:[],works:[],totals:Object.fromEntries(x.totals.map(r=>[r.target,r.total])),seen:Date.now()})
 for(const rel of x.reactions){
   if(rel.kind==='also')data.also.push(x.me+':'+rel.target)
   if(rel.kind==='follow')data.following.push(rel.target)
   if(rel.kind==='pick')data.picks.push(rel.target)
 }
 for(const m of x.people)members[m.id]={...m,picks:m.id===x.me?data.picks:[],color:['#ffde9f','#c5defd','#badfc4','#ffc6cf'][m.id.charCodeAt(1)%4],mark:['hill','bird','house','moon'][m.id.charCodeAt(2)%4],series:'分享的作品',now:m.bio,community:true}
 for(const p of x.posts){
   const v={...JSON.parse(p.doc),id:p.id,time:p.created,revision:p.updated}
   if(p.kind==='question')online.questions.push({...v,by:p.author,items:[],outputs:[]})
   else online.works.push({...v,user:true,author:p.author,tags:v.topics.join(' · ')})
 }
 refreshWorks()
 const self=$('#self')
 self.classList.toggle('signed',signed())
 self.title=signed()?'我的主页与账号':'登录或加入'
 self.setAttribute('aria-label',self.title)
 if(signed()){
   self.dataset.go='person/'+online.me
   self.innerHTML='<img src="'+artFace(online.me)+'" alt="我的主页">'
 }else{
   delete self.dataset.go
   self.textContent='登录'
   self.onclick=()=>account()
 }
 $('#connectionLabel').textContent=x.down?'网络异常 · 刷新重试':'社区内测'
}
async function action(btn,fn){
 if(btn.disabled)return
 btn.disabled=true
 try{await fn()}catch(e){notify(e.message||'请稍后再试')}finally{btn.disabled=false}
}
async function copyValue(s){
 try{await navigator.clipboard.writeText(s);notify('已复制')}catch{notify('请选中文字手动复制')}
}
function account(register=false){
 if(signed()){
   pop('<div class="plain cloudBox"><h2 id="dTitle">我的账号</h2><p>已登录为 '+esc(person(online.me).name)+'。个人登录密钥可以用来换设备登录，请妥善保存。</p><div class="buttons">'+(online.admin?'<button class="cta" id="manage">内测管理</button>':'')+'<a href="/#email">邮箱与分享</a><button class="secondary" id="renewKey">更换登录密钥</button><button class="under" id="logout">退出登录</button></div></div>')
   if(online.admin)$('#manage').onclick=e=>action(e.currentTarget,adminPanel)
   $('#logout').onclick=e=>action(e.currentTarget,async()=>{await api('logout',{});location.replace('/');location.reload()})
   $('#renewKey').onclick=e=>{if(confirm('旧密钥将立即失效，其他设备会退出。确定更换？'))action(e.currentTarget,async()=>showKey((await api('renew',{})).login))}
   return
 }
 pop('<div class="plain cloudBox"><div class="kicker">TAMAKO　/　社区内测</div><h2 id="dTitle">'+(register?'带着好奇心，加入吧。':'欢迎回来。')+'</h2><p>'+(register?'邀请码只使用一次。加入后会生成你的个人登录密钥。':'<a href="/#register">注册账号</a>。已有邀请码也可以在下方加入。')+'</p><form id="auth">'+
 (register?'<label>给自己取个昵称<input id="newNick" required maxlength="24" autocomplete="nickname" placeholder="在这里怎么称呼你？"></label>':'')+
 '<label>'+(register?'一次性邀请码':'个人登录密钥')+'<input id="loginKey" required type="password" spellcheck="false" autocomplete="'+(register?'off':'current-password')+'" placeholder="'+(register?'粘贴朋友给你的邀请码':'粘贴加入时保存的密钥')+'"></label><div class="buttons"><button type="submit" class="cta">'+(register?'加入 TAMAKO':'登录')+'</button><button type="button" class="under" id="changeAuth">'+(register?'已有登录密钥':'凭邀请加入')+'</button></div></form><small>发布的内容会公开。未发布的草稿保存在当前浏览器。</small></div>')
 $('#changeAuth').onclick=()=>account(!register)
 $('#auth').onsubmit=e=>{e.preventDefault();action($('#auth [type=submit]'),async()=>{
   const r=await api(register?'join':'login',{code:$('#loginKey').value.trim(),name:$('#newNick')?.value})
   if(register)showKey(r.login)
   else location.reload()
 })}
}
function showKey(login){
 sheet.oncancel=e=>e.preventDefault()
 pop('<div class="plain cloudBox"><h2 id="dTitle">请保存你的登录密钥</h2><p>这串密钥只显示一次，持有它的人可以登录你的账号。请妥善保管，不要发给朋友。</p><input readonly id="privateKey" aria-label="个人登录密钥" value="'+esc(login)+'"><div class="buttons"><button class="secondary" id="copySecret">复制密钥</button><button class="secondary" id="saveSecret">保存到文件</button></div><button class="cta" id="finishAuth">我已保存，进入社区</button></div>')
 $('#body .close').hidden=true
 $('#privateKey').onclick=e=>e.target.select()
 $('#copySecret').onclick=()=>copyValue(login)
 $('#saveSecret').onclick=()=>offerDownload(login+'\n\n这是你在 '+location.origin+' 的个人登录密钥，请勿转发。','TAMAKO-个人登录密钥.txt')
 $('#finishAuth').onclick=()=>location.reload()
}
async function adminPanel(){
 const x=await api('admin',{action:'list'})
 const ctl=(a,i,s)=>'<button class="under" data-mod="'+a+'" data-ref="'+i+'">'+s+'</button>'
 pop('<div class="plain cloudBox"><div class="kicker">TAMAKO / 内测管理</div><h2 id="dTitle">邀请伙伴</h2><p>现有 '+x.users.length+' 位成员。每个邀请码只用一次，14 天内有效。</p><button class="cta" id="issue">生成一枚邀请码</button><div id="ticket"></div>'+
 '<details><summary>待领取的邀请 · '+x.tickets.length+'</summary>'+x.tickets.map(t=>'<p>编号 '+t.id.slice(0,6)+' · '+new Date(t.expiry).toLocaleDateString()+' 到期 '+ctl('revoke',t.id,'撤销')+'</p>').join('')+'</details>'+
 '<h3>待处理举报 · '+x.reports.length+'</h3>'+x.reports.map(r=>'<section><b>'+esc(r.reporter)+'</b> · '+esc(r.reason)+'<p>'+esc(r.detail||'内容已移除')+'</p><div class="buttons">'+(r.target===r.author?ctl('ban',r.target,'停用账号'):ctl('hide',r.target,'下架内容'))+ctl('close',r.id,'标记已处理')+'</div></section>').join('')+
 '<details><summary>下架的内容 · '+x.hidden.length+'</summary>'+x.hidden.map(h=>'<section>'+esc(h.detail)+ctl('restore',h.id,'恢复显示')+'</section>').join('')+'</details>'+
 '<details><summary>成员管理</summary>'+x.users.map(u=>'<section class="line">'+esc(u.nickname)+(u.role==='admin'?'管理员':ctl(u.banned?'unban':'ban',u.id,u.banned?'恢复账号':'停用账号'))+'</section>').join('')+'</details>'+
 '<h3>媒体用量</h3><p>'+esc(x.storage.map(s=>s.storage+' '+(s.bytes/1000000).toFixed(2)+' MB').join('，')||'暂无上传')+' · '+(online.r2?'图片、短视频和录音':'仅支持压缩图片')+'</p><button class="under" id="sweep">清理超过一天未关联的文件</button></div>')
 $('#issue').onclick=e=>action(e.currentTarget,async()=>{
   const r=await api('admin',{action:'invite'})
   $('#ticket').innerHTML='<p>编号 '+r.id.slice(0,6)+' · 请保存后单独交给受邀者</p><input readonly id="ticketValue" value="'+r.code+'"><button class="secondary" id="ticketCopy">复制邀请码</button>'
   $('#ticketCopy').onclick=()=>copyValue(r.code)
 })
 $('#sweep').onclick=e=>action(e.currentTarget,async()=>{
   if(!confirm('删除最多 20 个超过一天、没有被帖子引用的附件？'))return
   const r=await api('admin',{action:'cleanup'});await adminPanel();notify('清理了 '+r.count+' 个文件')
 })
 for(const b of $$('[data-mod]'))b.onclick=()=>action(b,async()=>{
   if(!confirm('确认'+b.textContent+'？'))return
   await api('admin',{action:b.dataset.mod,id:b.dataset.ref});await cloudRead();await adminPanel()
 })
}
function cloudTools(id,author,kind=''){
 if(!online.on||!/^u[a-f0-9]{32}$/.test(id))return ''
 const own=online.me===author
 return '<div class="cloudTools">'+(own?(kind==='member'?'':'<button class="under" data-remove="'+id+'">撤回</button>'):'<button class="under" data-report="'+id+'">举报</button>'+(online.admin&&kind!=='member'?'<button class="under" data-take-down="'+id+'">下架</button>':''))+'</div>'
}
function decorateCommunity(){
 if(!online.on)return
 const [page,id]=curr.split('/')
 if(page==='person'){
   portableProfile(id)
   if(id===online.me&&online.admin&&$('.profileAct')){
     $('.profileAct').insertAdjacentHTML('beforeend','<button id="manageHere" class="under">内测管理</button>')
     $('#manageHere').onclick=e=>action(e.currentTarget,adminPanel)
   }
   if($('.pInfo'))$('.pInfo').insertAdjacentHTML('beforeend',cloudTools(id,id,'member'))
 }
 if(page==='work'&&$('.signature'))$('.signature').insertAdjacentHTML('beforeend',cloudTools(id,findWork(id)?.author))
 if(page==='q'&&$('.qhero')){
   const q=getQ(id)
   $('#imports').hidden=true
   $('#inviteQ').textContent='复制问题链接'
   $('#inviteQ').onclick=()=>copyValue(location.href)
   $('.inviteBtns').insertAdjacentHTML('beforeend',cloudTools(id,q.by))
   const board=logs(q)
   $$('.moment').forEach((m,i)=>{
     const entry=board[i]
     if(entry?.[6])m.insertAdjacentHTML('beforeend',cloudTools(entry[6],entry[0]))
   })
   if(!signed()&&$('#send .by'))$('#send .by').outerHTML='<button type="button" class="under" data-action="switch">登录后回应</button>'
 }
}
document.addEventListener('click',e=>{
 if(!online.on)return
 const btn=e.target.closest('button')
 if(!btn)return
 const d=btn.dataset
 if(d.remove||d.takeDown||d.report){
   if(!memberOnly())return
   if(d.report){
     const reason=prompt('遇到了什么问题？请简短说明。')
     if(reason?.trim())action(btn,async()=>{await api('report',{id:d.report,reason});notify('已提交给管理员。')})
   }else if(confirm(d.remove?'撤回后将不再公开展示，确认撤回？':'下架这条内容？')){
     action(btn,async()=>{await api(d.remove?'remove':'admin',{id:d.remove||d.takeDown,action:'hide'});location.replace('/');location.reload()})
   }
 }
})
async function communityReaction(kind,target,enabled,done,card=false){
 if(!memberOnly()||online.busy)return
 online.busy=true
 try{
   await api('react',{kind,target,enabled,card})
   if(kind==='also')online.totals[target]=(online.totals[target]||0)+(enabled?1:-1)
   done()
 }catch(e){notify(e.message)}finally{online.busy=false}
}
async function compressPicture(blob){
 if(blob.type==='image/gif'||(blob.size<400000&&blob.type!=='image/jpeg'))return blob
 const img=await createImageBitmap(blob)
 try{
   for(const edge of [1920,1350,960,640]){
     const scale=Math.min(1,edge/Math.max(img.width,img.height))
     const c=document.createElement('canvas')
     c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
     c.getContext('2d').drawImage(img,0,0,c.width,c.height)
     const b=await new Promise(r=>c.toBlob(r,'image/webp',.83))
     if(b&&(online.r2||b.size<=480000))return b
   }
 }finally{img.close()}
 throw Error('请再压缩一下这张图片。')
}
async function fileFor(src){
 if(!src||src.startsWith('/api/community/media/')||src==='tamako/run.webp'||src==='tamako/run.webm')return src
 if(!/^data:(image|video|audio)\//i.test(src))throw Error('发布前请上传实际媒体文件。外部网址请使用链接段落。')
 let blob=await (await fetch(src)).blob()
 if(blob.type.startsWith('image/'))blob=await compressPicture(blob)
 else if(!online.r2)throw Error('暂时只支持图片，视频和录音可保留在本地草稿中。')
 if(blob.type.startsWith('video/')){
   const v=document.createElement('video')
   try{
     await new Promise((ok,no)=>{v.onloadedmetadata=ok;v.onerror=()=>no(Error('无法读取视频时长。'));v.src=src})
     if(!Number.isFinite(v.duration)||v.duration>60.1)throw Error('请使用 60 秒以内的视频。')
   }finally{v.removeAttribute('src');v.load()}
 }
 if(blob.size>(online.r2?(blob.type.startsWith('image/')?5000000:30000000):480000))throw Error('文件过大，请先压缩。')
 return (await api('upload',blob,true)).url
}
async function publishDoc(kind,source){
 if(!signed())throw Error('请先登录。')
 const doc=structuredClone(source)
 if(doc.cover)doc.cover=await fileFor(doc.cover)
 for(const m of doc.media||doc.blocks||[]){
    if(m.src&&m.type!=='link')m.src=await fileFor(m.src)
    if(m.poster)m.poster=await fileFor(m.poster)
 }
 await api('save',{kind,id:doc.id,doc})
 await cloudRead()
}
async function saveOnlineField(q){
 await publishDoc('question',q)
 const key='pending-'+q.by+'-'+(q.editOf||'new')
 fields=fields.filter(v=>v.id!==key)
 if(fieldDB)fieldDB.transaction('fields','readwrite').objectStore('fields').delete(key)
}
async function saveOnlineWork(w){
 await publishDoc('work',{...w,showcase:true})
 library=library.filter(v=>v.id!==w.id)
 if(db)db.transaction('posts','readwrite').objectStore('posts').delete(w.id)
 refreshWorks()
}
function cloudProfile(){
 const me=person(online.me)
 pop('<div class="plain cloudBox"><h2 id="dTitle">编辑资料</h2><label>昵称<input id="nick" maxlength="24"></label><label>个人简介<textarea id="bio" maxlength="360"></textarea></label><label>独立主页（选填）<input id="homepage" type="url" maxlength="600" placeholder="https://"></label><label>独立站 RSS 地址（选填）<input id="feed" type="url" maxlength="600" placeholder="https://"></label><small>这些网址将公开显示。搬家后，关注你的人可以从这里继续订阅。</small><button class="cta" id="applyProfile">保存资料</button></div>')
 $('#nick').value=me.name;$('#bio').value=me.bio;$('#homepage').value=me.homepage;$('#feed').value=me.feed
 $('#applyProfile').onclick=e=>action(e.currentTarget,async()=>{
   await api('profile',{name:$('#nick').value,bio:$('#bio').value,homepage:$('#homepage').value,feed:$('#feed').value})
   await cloudRead();sheet.close();navigate(false)
 })
}
window.addEventListener('focus',async()=>{
 if(online.on&&loaded&&!dirty&&!sheet.open&&Date.now()-online.seen>30000&&['discover','person','q','explore','saved'].includes(view)&&!$('#say')?.value&&!query.value){
   const before=curr,scroll=scrollY
   try{
     await cloudRead()
     if(before===curr&&!sheet.open&&!dirty&&!$('#say')?.value&&!query.value&&!$('video:not([paused])')&&!$('audio')){
       navigate(false);window.scrollTo(0,scroll)
     }
   }catch{}
 }
})
