const cloud={ids:{},me:'',name:'访客',pending:false,ready:false}
const freshId=()=>'u'+crypto.randomUUID().replaceAll('-','')
const qid=i=>posts[i].id||'town'+i
const floorId=(i,j)=>!j?'':comments(i)[j-1]?.[5]||qid(i)+'-'+j
const postLink=i=>'p'+(posts[i].id||i)
const draftKey=i=>'townReply:'+cloud.me+':'+qid(i)
const participates=i=>db.talk[i]?.some(r=>r[0]===6)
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
 <button onclick="location.reload()">刷新动态</button><a href="/community">云端创作室 ↗</a>
 <a href="/local">本机存档</a></div>`
}
function account(signup=false){
 if(cloud.me){
  pop('我的账号',`<p>已登录 · ${esc(cloud.name)}</p><a href="/community#person/${cloud.me}">个人主页、密钥和账号管理 ↗</a><hr><button class="btn" onclick="act(async()=>{await callTown('logout',{});location.reload()})">退出登录</button>`)
  return
 }
 pop(signup?'注册 TAMAKO':'登录 TAMAKO',`<form id="identify"><label>${signup?'公开昵称':'个人登录密钥'}<input name="credential" autocomplete="${signup?'nickname':'current-password'}" type="${signup?'text':'password'}" required maxlength="${signup?24:64}" placeholder="${signup?'取一个大家能认出的名字':'粘贴 48 位登录密钥'}"></label>
 <small>${signup?'无需邀请码。注册后请保存个人登录密钥，换设备时需要它。':'新旧社区使用同一密钥。请勿向他人透露。'}</small>
 <button class="btn">${signup?'创建账号':'登录'}</button><button type="button" onclick="account(${!signup})">${signup?'已有账号，去登录':'没有账号？免费注册'}</button></form>`)
 $('#identify').onsubmit=e=>{e.preventDefault();const v=new FormData(e.target).get('credential').trim()
 act(async()=>{
 const result=await callTown(signup?'register':'login',signup?{name:v}:{code:v})
 if(!signup){if(location.hash==='#register')history.replaceState({},'','/#board0');location.reload();return}
 d.innerHTML=`<h3>请保存你的个人登录密钥</h3><p>这是下次登录的凭证。请保存到安全的地方，别发给别人。</p><input id="personalKey" readonly value="${result.login}" onclick="this.select()"><button class="btn" id="keep">下载密钥文件</button>　<button id="continue">已保存，进入社区 →</button>`
 d.oncancel=e=>e.preventDefault()
 $('#keep').onclick=()=>siteDownload(new Blob([result.login],{type:'text/plain'}),'TAMAKO-login.txt')
 $('#continue').onclick=()=>{if(location.hash==='#register')history.replaceState({},'','/#board0');location.reload()}
 },false)}
}
const cleanMedia=src=>/^\/api\/community\/media\/u[a-f0-9]{32}$/.test(src)?src:'/tamako/tamako-icon.svg'
function mapCloud(x){
 cloud.me=x.me
 let people=new Map()
 for(const m of x.people){
  if(m.id===x.me){cloud.name=m.name;users[6]=esc(m.name);bios[6]=m.bio;people.set(m.id,6)}
  else people.set(m.id,users.push(esc(m.name))-1)
 }
 for(const [id,index] of people)cloud.ids[index]=id
 const byId=new Map(posts.map((_,i)=>[qid(i),i]))
 const replyMap=new Map()
 for(const r of [...x.posts].reverse()){
  if(!people.has(r.author)||r.kind!=='question')continue
  const doc=JSON.parse(r.doc),i=posts.length
  const p={id:r.id,u:people.get(r.author),title:doc.title,body:doc.intro,prize:doc.prize||'',type:doc.board??1,group:Math.max(0,groups.indexOf(doc.topic)),lines:[],created:r.created,photo:doc.media?.find(m=>m.type==='image')?.src}
  posts.push(p);byId.set(r.id,i);db.time[i]=r.updated
  if(r.author===x.me)db.own.push(p)
 }
 syncSea()
 for(const r of [...x.posts].reverse()){
  if(!people.has(r.author)||r.kind!=='work')continue
  const doc=JSON.parse(r.doc),origin=all.findIndex(a=>qid(a[4])===doc.request)
  state.works.push({id:r.id,mine:r.author===x.me,u:people.get(r.author),title:doc.name,desc:doc.intro,origin:origin<0?'':String(origin),pic:cleanMedia(doc.cover||doc.blocks?.find(m=>m.type==='image')?.src)})
 }
 posts.forEach((p,i)=>p.lines.forEach((a,j)=>replyMap.set(floorId(i,j+1),[i,j+1])))
 for(const r of x.replies){
  let i=byId.get(r.q)
  if(i===undefined||!people.has(r.author))continue
  let [,tag,parent]=r.target.startsWith('town:')?r.target.split(':'):['',({idea:'猜想',helped:'结案',try:'试过了'})[r.type]||'补充','']
  let n=comments(i).length+1
  ;(db.talk[i]??=[]).push([people.get(r.author),r.message,tag,replyMap.get(parent)?.[1]||0,r.stamp,r.id])
  replyMap.set(r.id,[i,n]);db.time[i]=Math.max(db.time[i]||0,r.stamp)
  if(tag==='结案')db.closed[i]=r.message
  if(r.type==='again')delete db.closed[i]
 }
 for(const id of x.pins){const pair=replyMap.get(id);if(pair)(db.pins[pair[0]]??=[]).push(pair[1])}
 for(const r of x.reactions){
  if(r.kind==='watch'&&byId.has(r.target))db.save.push(byId.get(r.target))
  if(r.kind==='pick'){let i=state.works.findIndex(w=>w.id===r.target);if(i>=0)state.stars.push(i)}
  if(/^face[0-5]$/.test(r.kind)&&replyMap.has(r.target))db.reactions[replyMap.get(r.target).join(':')]=Number(r.kind.slice(-1))
 }
 for(const r of x.stats){
  if(!replyMap.has(r.target))continue
  const key=replyMap.get(r.target).join(':'),n=Number(r.kind.slice(-1))
  const counts=seeds[key]??=[]
  counts[n]=(counts[n]||0)+r.n-(db.reactions[key]===n?1:0)
 }
 cloud.ready=true
}
async function boot(){
 main.innerHTML='<p style="text-align:center;padding:45px">正在打开 TAMAKO…</p>'
 try{mapCloud(await callTown('town'));route()}catch(e){
 main.innerHTML='<div style="padding:42px;text-align:center"><p>社区连接失败，请刷新重试。</p><button onclick="location.reload()">重试</button>　<a href="/local">查看本机存档</a></div>';console.warn(e.message)
 }
}
function newTopic(p){
 act(async()=>{
 const id=freshId()
 await callTown('save',{kind:'question',id,doc:{title:p.title,intro:p.body,board:p.type,prize:p.prize,topic:groups[p.group??5]}})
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
async function publishWork(v,c){
 const file=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.78))
 if(!file||file.size>480000)throw Error('封面过大，请选择较小的图片。')
 const {url}=await callTown('upload',file),origin=v.get('origin')
 const id=freshId()
 await callTown('save',{id,kind:'work',doc:{name:v.get('title'),intro:v.get('desc'),cover:url,topics:['街区作品'],request:origin===''?'':qid(all[origin][4]),reuse:'欢迎回到原帖讨论',blocks:[{type:'image',src:url},{type:'text',text:v.get('desc')}]}})
 location.reload()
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
function manageContent(id,owner){
 if(!id||!cloud.me)return ''
 return `<button class="link" onclick="moderate('${id}',${owner})">${owner?'撤回':'举报'}</button>`
}
function moderate(id,owner){
 act(async()=>{
 if(owner){if(!confirm('确定撤回这条公开内容？'))return;await callTown('remove',{id});location.reload()}
 else{const reason=prompt('请简要说明举报原因');if(reason?.trim()){await callTown('report',{id,reason});alert('已提交管理员处理。')}}
 })
}
function openMyPack(){
 act(async()=>{
  const x=await callTown('transfer',{})
  cloud.cards=x.cards
  packOpen()
 })
}
