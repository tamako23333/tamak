// 发起创作：和创作台共用同一个社区包、页头与版式，不再跳去旧页面。
let askState=null,askDB=null,askSaveTick=0,askBusy=false,askSeq=0,askDirty=false
const askPaths={
 camera:'M2 6H15V18H2ZM15 10L22 6V18L15 14Z',
 picture:'M5 3.5H19Q21 3.5 21 6V18Q21 20.5 19 20.5H5Q3 20.5 3 18V6Q3 3.5 5 3.5ZM3 16L9 10 16 18M12 13L16 9 21 14M15 7.7h.2',
 mic:'M4 10V14M8 5V19M12 2V22M16 8V16M20 6V18',
 pen:'M15 5L19 9M4 16L3 21L8 20L21 7Q23 5 20 3Q18 1 16 3Z',
 clock:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0 M12 7V12L15 14'
}
const askIcon=(k,n=18)=>'<svg viewBox="0 0 24 24" width="'+n+'" height="'+n+'" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+askPaths[k]+'"/></svg>'
const askDuration=t=>{t=Number(t)||0;const s=Math.floor(t);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
const askPrinciples=[
 ['只晒成品或找买家','单纯陈列成品、引流卖货，或寻找分发渠道。','可以从一个别人也能试的小问题出发。比如，家里没有玻璃窑，怎么用手边的纸把走过的山路做成立体纪念品？'],
 ['工作与职场','求职应用、招聘信息搜集器、简历优化、面试题库、绩效周报、职场晋升攻略。','想收集候鸟过境的消息，或写个程序找今晚看星星的地方，尽管来。'],
 ['应试与打卡','考试押题、考证刷分、强制打卡、学习时长榜。','想弄懂一台老相机，花三年研究它也欢迎。'],
 ['赚钱与引流','荐股套利、副业变现、批量涨粉、卖课拉群、伪装成作品的带货。','手工作者可以卖自己的作品。这里更想听你讲，第三次开窑怎么得到了那抹蓝。'],
 ['攀比与焦虑','用器材价格、粉丝数或身材评分给人分高下，让新人觉得不达标就没资格玩。','用一次性相机追月亮，和用天文望远镜追月亮，同样值得分享。'],
 ['批量灌水与搬运','用 AI 批量编造雷同的点子、拼贴别人的作品冒充原创、拿虚构的成果和数字博关注。','欢迎用 AI 做东西。试了什么、卡在哪里，哪怕只讲清一个小发现也有意思。'],
 ['把热情当作免费劳力','代做作业、征集免费商稿、指定交付期限的外包、用“共创”索取成品。','讲讲你遇到了什么、自己试过什么。别人愿意添一句，或另做一个版本，都很好。']
]

function askToast(s){
 const old=document.querySelector('.toast.askToast')
 if(old)old.remove()
 const el=document.createElement('div')
 el.className='toast askToast';el.setAttribute('role','status');el.textContent=s
 document.body.append(el)
 setTimeout(()=>el.remove(),2300)
}
function askDbOpen(){
 return new Promise(resolve=>{
  if(askDB)return resolve(askDB)
  try{
   const r=indexedDB.open('tamako-questions',1)
   r.onupgradeneeded=()=>r.result.createObjectStore('fields',{keyPath:'id'})
   r.onerror=r.onblocked=()=>resolve(null)
   r.onsuccess=()=>{askDB=r.result;resolve(askDB)}
  }catch{resolve(null)}
 })
}
function askDraftGet(key){
 return askDbOpen().then(db=>new Promise(resolve=>{
  if(!db)return resolve(null)
  try{
   const a=db.transaction('fields').objectStore('fields').get(key)
   a.onsuccess=()=>resolve(a.result||null)
   a.onerror=()=>resolve(null)
  }catch{resolve(null)}
 }))
}
function askDraftPut(record){
 return askDbOpen().then(db=>new Promise((ok,fail)=>{
  if(!db)return fail(Error('本机存储不可用，请换到正常模式的浏览器。'))
  try{
   const t=db.transaction('fields','readwrite'),s=t.objectStore('fields')
   s.put(record)
   t.onabort=()=>fail(Error('本机空间不足，草稿没有保存。可以先换一段较短的视频。'))
   t.onerror=()=>fail(Error('草稿没有保存。'))
   t.oncomplete=()=>ok()
  }catch(e){fail(e)}
 }))
}
function askDraftDrop(key){
 return askDbOpen().then(db=>new Promise(ok=>{
  if(!db)return ok()
  try{
   const t=db.transaction('fields','readwrite')
   t.objectStore('fields').delete(key)
   t.oncomplete=()=>ok();t.onerror=()=>ok();t.onabort=()=>ok()
  }catch{ok()}
 }))
}
const askRecordKey=editId=>'pending-'+cloud.me+'-'+(editId||'new')

function askFromPost(post){
 return {by:cloud.me,editId:post.id,intent:post.fun?'fun':'solve',title:post.title||'',intro:post.body||'',tip:(post.tips&&post.tips[0])||'',topic:post.topic||'',media:structuredClone((post.media||[]).filter(m=>m&&m.src&&['image','video','audio'].includes(m.type))),lead:Number.isInteger(post.lead)?post.lead:0,reward:post.type===0,prize:post.prize||'',id:post.id,revision:post.revision||0}
}
function askFromBlank(){
 const fun=intent==='fun'||new URLSearchParams(location.search).get('intent')==='fun'
 return {by:cloud.me,editId:'',intent:fun?'fun':'solve',title:'',intro:'',tip:'',topic:'',media:[],lead:0,reward:false,prize:'',id:freshId(),revision:0}
}
function askRestore(a,raw){
 if(!raw||typeof raw!=='object')return false
 a.intent=raw.intent==='fun'?'fun':'solve'
 a.title=typeof raw.title==='string'?raw.title.slice(0,150):''
 a.intro=typeof raw.intro==='string'?raw.intro.slice(0,6000):''
 a.topic=typeof raw.topic==='string'?raw.topic.slice(0,40):''
 a.tip=Array.isArray(raw.tips)?String(raw.tips[0]||'').slice(0,400):typeof raw.tip==='string'?raw.tip.slice(0,400):''
 a.media=Array.isArray(raw.media)?raw.media.filter(m=>m&&typeof m.src==='string'&&['image','video','audio'].includes(m.type)).slice(0,12):[]
 a.lead=Number.isInteger(raw.lead)&&a.media[raw.lead]?raw.lead:0
 a.reward=raw.board===0||raw.reward===true
 a.prize=typeof raw.prize==='string'?raw.prize.slice(0,35):''
 if(typeof raw.draftId==='string'&&/^u[a-f0-9]{32}$/.test(raw.draftId))a.id=raw.draftId
 return !!(a.title||a.intro||a.media.length||a.topic||a.tip)
}

function askPostcardHTML(a){
 const media=a.media||[],lead=media[a.lead]||media[0]
 let cover=''
 if(lead){
  if(lead.type==='image')cover='<img src="'+esc(lead.src)+'" alt="">'
  else if(lead.type==='video')cover=lead.poster?'<img src="'+esc(lead.poster)+'" alt="">':'<span class="askCoverFallback">▶ 视频</span>'
  else cover='<span class="askCoverFallback">♪ 录音</span>'
 }
 const title=a.title.trim(),intro=a.intro.trim(),topic=a.topic.trim()||'日常观察'
 return (cover?'<div class="askCover">'+cover+(media.length>1?'<span>'+media.length+' 段</span>':'')+'</div>':'')+
 '<h4'+(title?'':' class="empty"')+'>'+esc(title||'还没写标题')+'</h4>'+
 (intro?'<p>'+esc(intro)+'</p>':'')+
 '<div class="askPreviewBy">'+faceImage(6,'<span class="askFace">'+esc((cloud.name||'我')[0])+'</span>')+'<span>'+esc(cloud.name)+'</span><em># '+esc(topic)+'</em>'+(a.reward&&a.prize.trim()?'<b>谢礼 · '+esc(a.prize.trim())+'</b>':'')+'</div>'+
 '<small>'+esc(a.intent==='fun'?'整活':'解决困扰')+'</small>'
}
function askPostcard(){
 const a=askState,box=$('#askPostcard')
 if(a&&box)box.innerHTML=askPostcardHTML(a)
}

function askFieldType(src){return /^data:video\/(mp4|webm|ogg);base64,/i.test(src)?'video':/^data:audio\/(ogg|mp3|mpeg|x-m4a|mp4|x-wav|wav|aac|webm|flac);base64,/i.test(src)?'audio':/^data:image\/(png|jpeg|jpg|gif|webp|avif);base64,/i.test(src)?'image':''}
function askGrabFrame(v){
 if(!v.videoWidth||v.readyState<2)return ''
 let c=document.createElement('canvas'),k=Math.min(1,960/v.videoWidth,1280/v.videoHeight)
 c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k)
 c.getContext('2d').drawImage(v,0,0,c.width,c.height)
 try{return c.toDataURL('image/jpeg',.86)}catch{return ''}
}
function askReadFile(f){
 return new Promise((ok,no)=>{
  const fr=new FileReader()
  fr.onload=()=>ok(fr.result)
  fr.onerror=()=>no(Error('文件未能读取。'))
  fr.readAsDataURL(f)
 })
}
async function askMakeTake(f){
 const src=await askReadFile(f),type=askFieldType(src)
 if(!type)throw Error('暂不支持这种文件，请用 JPG、PNG、GIF、WebP、MP4、WebM、MP3 或 WAV。')
 const a={type,src,caption:''}
 const v=document.createElement(type==='image'?'img':type)
 await new Promise((ok,fail)=>{
  const timer=setTimeout(()=>fail(Error('等待时间太长，请换个文件。')),18000)
  const done=()=>{clearTimeout(timer);ok()}
  v.onerror=()=>{clearTimeout(timer);fail(Error('浏览器打不开这个文件，请换个格式。'))}
  if(type==='image')v.onload=done
  else{v.muted=true;v.preload='auto';v.playsInline=true;v.onloadeddata=()=>{if(Number.isFinite(v.duration))a.duration=v.duration;if(type==='video')a.poster=askGrabFrame(v);done()}}
  v.src=src
 })
 return a
}
function askTaken(){
 const a=askState,strip=$('#askStrip')
 if(!a||!strip)return
 strip.innerHTML=a.media.map((m,i)=>{
  const visual=m.type==='image'?'<img src="'+esc(m.src)+'" alt="上传的照片">':'<'+m.type+' controls playsinline preload="metadata" id="askRaw'+i+'" src="'+esc(m.src)+'" '+(m.poster?'poster="'+esc(m.poster)+'"':'')+'></'+m.type+'>'
  const cue=m.type==='image'?'':'<div class="cueBtns">'+(m.type==='video'?'<button type="button" data-raw="frame">截这一帧做封面</button>':'')+'<button type="button" data-raw="moment">'+askIcon('clock',14)+(m.at!=null?'重新标记 '+askDuration(m.at):'标出这一秒')+'</button>'+(m.at!=null?'<button type="button" data-raw="clear">取消标记</button>':'')+'</div>'+(m.at!=null?'<input aria-label="这一秒发生了什么" data-line="note" placeholder="时间点备注（选填）" value="'+esc(m.note||'')+'">':'')
  return '<div class="askPiece" data-num="'+i+'"><div class="line"><button type="button" class="asCover '+(i===a.lead?'chosen':'')+'" data-raw="lead">'+(i===a.lead?'✓ 当前封面':'设为封面')+'</button><div class="order">'+(m.type==='audio'?'':'<button type="button" data-raw="draw">'+askIcon('pen',14)+'圈重点</button>')+'<button type="button" aria-label="前移" data-raw="up" '+(i?'':'disabled')+'>↑</button><button type="button" aria-label="后移" data-raw="down" '+(i===a.media.length-1?'disabled':'')+'>↓</button><button type="button" aria-label="删除" data-raw="delete">×</button></div></div>'+visual+cue+'<textarea rows="2" aria-label="这一段的旁白" data-line="caption" placeholder="旁白（选填）">'+esc(m.caption||'')+'</textarea></div>'
 }).join('')
 const heading=$('#askPicker .dropTitle')
 if(heading)heading.textContent=a.media.length?'再加一段':'把现场带过来'
 askPostcard()
}
function askStoreSoon(){
 askDirty=true
 clearTimeout(askSaveTick)
 const a=askState,status=$('#askSaved')
 if(status)status.textContent='正在暂存…'
 askSaveTick=setTimeout(()=>askFlush(),320)
}
function askFlush(){
 clearTimeout(askSaveTick)
 const a=askState
 if(!a||!askDirty)return
 const key=askRecordKey(a.editId)
 return askDraftPut({...a,id:key,draftId:a.id,draft:true,time:Date.now()}).then(()=>{
  if(a===askState&&$('#askSaved')){$('#askSaved').textContent='草稿已保存在本机';askDirty=false}
 }).catch(err=>{
  if(a===askState&&$('#askSaved'))$('#askSaved').textContent=err.message||'草稿未能保存'
 })
}
function askLock(on){
 askBusy=on
 const form=$('#askForm')
 if(!form)return
 const submit=form.querySelector('[type=submit]'),peek=$('#askPeek')
 if(submit)submit.disabled=on
 if(peek)peek.disabled=on
 form.querySelectorAll('input[type=file]').forEach(el=>el.disabled=on)
 form.setAttribute('aria-busy',String(on))
}
async function askAdd(files){
 const a=askState
 if(!a||!files.length||askBusy)return
 const wait=$('#askWait')
 askLock(true)
 let total=0
 try{
  for(const f of files){
   if(a.media.length>=12)throw Error('每次最多添加 12 段素材。')
   if(wait)wait.textContent='正在读取素材 '+(++total)+' / '+files.length
   if(f.size>30000000)throw Error('单个文件请控制在 30 MB 内。')
   const take=await askMakeTake(f)
   if(a!==askState)return
   a.media.push(take)
   askTaken();askStoreSoon()
  }
  if(wait)wait.textContent=''
 }catch(err){if(wait)wait.textContent=err.message||'素材读取失败。'}
 finally{askLock(false)}
}

function askDrawNote(base){
 const a=askState
 if(!a)return
 const item=a.media[base],isVideo=item?.type==='video'
 const source=base<0?null:document.querySelector('.askPiece[data-num="'+base+'"] '+(isVideo?'video':'img'))
 if(isVideo){source.pause();if(source.readyState<2)return askToast('先播放到想标记的一帧吧。')}
 if(source&&!isVideo&&!source.naturalWidth)return askToast('图片正在载入。')
 const palette=['#172149','#fd5039','#fff5e3','#ffcf32','#308466','#407ddf']
 d.className='askSketchDialog'
 pop('把关键的地方圈出来','<div class="askSketch"><div class="brush">'+palette.map((c,i)=>'<button type="button" data-color="'+i+'" style="background:'+c+'" aria-label="笔色 '+(i+1)+'"></button>').join('')+'<button type="button" id="askUndo">撤销</button><button type="button" id="askReset">重画</button></div><canvas id="askPad" aria-label="绘画区域"></canvas><div class="line"><small>原素材会保留，标注图另存一张。</small><button type="button" class="primary" id="askKeepDraw">加入创作</button></div></div>')
 d.onclose=()=>{d.className='';d.onclose=null}
 const c=$('#askPad'),g=c.getContext('2d')
 const w=source?.naturalWidth||source?.videoWidth||1080,h=source?.naturalHeight||source?.videoHeight||720,k=Math.min(1600/w,1600/h)
 c.width=Math.round(w*k);c.height=Math.round(h*k)
 const field=document.createElement('canvas');field.width=c.width;field.height=c.height
 const bg=field.getContext('2d')
 bg.fillStyle='#f4f8f8';bg.fillRect(0,0,c.width,c.height)
 if(source)bg.drawImage(source,0,0,c.width,c.height)
 else{bg.fillStyle='#cfdcdd';for(let i=28;i<c.width;i+=42)for(let j=28;j<c.height;j+=42)bg.fillRect(i,j,3,3)}
 let color=source?1:0,lines=[],down=false
 function redraw(){
  g.drawImage(field,0,0)
  g.lineCap='round';g.lineJoin='round';g.lineWidth=Math.max(3,Math.round(Math.max(c.width,c.height)*.007))
  for(const l of lines){
   g.strokeStyle=l.color;g.beginPath();g.moveTo(l.path[0][0]-.5,l.path[0][1])
   for(const xy of l.path)g.lineTo(...xy)
   g.stroke()
  }
  $('#askKeepDraw').disabled=!lines.length
  document.querySelectorAll('.askSketch .brush [data-color]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.color===color)))
 }
 redraw()
 document.querySelectorAll('.askSketch .brush [data-color]').forEach(b=>b.onclick=()=>{color=+b.dataset.color;redraw()})
 $('#askUndo').onclick=()=>{lines.pop();redraw()}
 $('#askReset').onclick=()=>{lines=[];redraw()}
 function point(e){const b=c.getBoundingClientRect();return [(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height]}
 c.onpointerdown=e=>{if(!e.isPrimary)return;down=true;c.setPointerCapture(e.pointerId);lines.push({color:palette[color],path:[point(e)]});redraw()}
 c.onpointermove=e=>{if(down&&e.isPrimary){lines.at(-1).path.push(point(e));redraw()}}
 c.onpointercancel=c.onpointerup=()=>{down=false}
 $('#askKeepDraw').onclick=()=>{
  const index=base<0?a.media.length:base+1,main=a.media[a.lead]
  a.media.splice(index,0,{type:'image',src:c.toDataURL('image/png'),caption:isVideo?'我想问的是 '+askDuration(source.currentTime)+' 这一秒。':''})
  a.lead=Math.max(0,a.media.indexOf(main))
  d.close()
  askTaken();askStoreSoon()
  document.querySelector('.askPiece[data-num="'+index+'"]')?.scrollIntoView({block:'center'})
 }
}

function askRules(){
 d.className='askRulesDialog'
 pop('社区约定','<div class="askRules"><p>一张拍下麻烦的照片，一句刚冒出来的「要是能……」，都能是起点。做出东西后，也请说说别人该怎么试。</p>'+
 '<h4>你的创造，随时带走</h4><p>在「我的」可以下载自己的发布、讨论记录和愿意留下名片的关注者资料。公开回应会随提问者的私人存档导出，请勿在讨论里填写隐私信息。请尊重每位参与者的署名，转载他人内容前先取得同意。</p>'+
 '<h4>如果一起做的东西赚到了钱</h4><p>请让提出问题、参与制作和试用的人一起商量署名、成本和收益怎么分，在开始收费前写下来。内测期间，TAMAKO 不抽成，暂不代收或自动分账。</p>'+
 '<p>我们想给好奇心留块地方。下面这些内容，请留在别处：</p>'+
 askPrinciples.map(([h,n,y])=>'<div class="askRule"><b>'+h+'</b><span>'+n+'</span><em>'+y+'</em></div>').join('')+
 '<p>如果没人催、没人打分、也不用拿它证明什么，你还想继续折腾它吗？我们看分享的内容和邀请别人做的事。职业、学历、收入，甚至创作工具，都不会替你回答这个问题。</p>'+
 '<button class="primary" type="button" onclick="d.close()">知道啦</button></div>')
 d.onclose=()=>{d.className='';d.onclose=null}
}
function askPeek(){
 const a=askState
 if(!a)return
 if(!a.title.trim()){askToast('请填写标题。');return $('#askTitle').focus()}
 d.className=''
 pop('问题预览','<div class="askCardPreview askPeek">'+askPostcardHTML(a)+(a.tip.trim()?'<p class="askTip">'+esc(a.tip.trim())+'</p>':'')+'<button type="button" class="secondary" onclick="d.close()">接着编辑</button></div>')
}

async function askCompress(blob){
 if(blob.type==='image/gif'||(blob.size<400000&&blob.type!=='image/jpeg'))return blob
 const img=await createImageBitmap(blob)
 try{
  for(const edge of [1920,1350,960,640]){
   const scale=Math.min(1,edge/Math.max(img.width,img.height))
   const c=document.createElement('canvas')
   c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
   c.getContext('2d').drawImage(img,0,0,c.width,c.height)
   const b=await new Promise(r=>c.toBlob(r,'image/webp',.83))
   if(b&&b.size<=480000)return b
  }
 }finally{img.close()}
 throw Error('请再压缩一下这张图片。')
}
async function askPublishSrc(src){
 if(/^\/api\/community\/media\/u[a-f0-9]{32}$/.test(src))return src
 if(!/^data:image\//i.test(src))throw Error('暂时只支持图片，视频和录音可保留在本地草稿中。')
 let blob=await (await fetch(src)).blob()
 blob=await askCompress(blob)
 const result=await callTown('upload',blob)
 return result.url
}

function askMissing(){
 main.innerHTML='<div class="desk askPage"><div class="deskTop"><h1>编辑创作</h1><div><a href="#board0">返回创作台 →</a></div></div><div class="askCard askMissing"><p>这条创作不存在，或者不属于当前账号。</p><a class="primary" href="#ask">发起新的创作</a></div></div>'
}

function askRender(editId,restored){
 const a=askState
 if(!a)return
 main.innerHTML='<div class="desk askPage">'+
 '<div class="deskTop"><h1>'+(editId?'编辑创作':'发起创作')+'</h1><div><a href="#studio">我想发作品 ↗</a></div></div>'+
 '<div class="intents" role="group" aria-label="创作类型">'+
 '<button type="button" aria-pressed="'+(a.intent==='solve')+'" data-ask-intent="solve">解决困扰</button>'+
 '<button type="button" aria-pressed="'+(a.intent==='fun')+'" data-ask-intent="fun">整活</button></div>'+
 '<div class="askSplit"><form class="askCard" id="askForm">'+
 '<label class="askField askTitleField"><span class="askSr">标题</span><textarea id="askTitle" rows="2" maxlength="150" required placeholder="一句话说清你遇到的困扰，或者想整的活">'+esc(a.title)+'</textarea></label>'+
 '<div id="askStrip"></div>'+
 '<div id="askPicker" class="askPicker"><h3 class="dropTitle">把现场带过来</h3><p>可拖入文件 · '+(cloud.r2?'短片限 60 秒、30 MB，图片会自动压缩':'内测暂时只支持公开图片，视频和录音可以先存在本机草稿')+'</p><div class="pickLines">'+
 [['askVideo','camera','拍 / 选视频','video/mp4,video/webm,video/ogg'],['askPic','picture','照片 / GIF','image/jpeg,image/png,image/gif,image/webp,image/avif'],['askSound','mic','录音文件','audio/*']].map(([id,icon,name,formats])=>'<label class="chooseAsset">'+askIcon(icon,18)+name+'<input type="file" id="'+id+'" accept="'+formats+'" multiple></label>').join('')+
 '</div><small id="askWait"></small></div>'+
 '<label class="askField"><span>正文（选填）</span><textarea id="askIntro" rows="5" maxlength="6000" placeholder="发生了什么？你试过什么？">'+esc(a.intro)+'</textarea></label>'+
 '<label class="askField"><span>补充说明（选填）</span><input id="askTip" maxlength="400" placeholder="比如：预算、时间、限制条件" value="'+esc(a.tip)+'"></label>'+
 '<label class="askField"><span>兴趣标签（选填）</span><input id="askTopic" maxlength="40" list="askTopicList" placeholder="日常观察" value="'+esc(a.topic)+'"><datalist id="askTopicList">'+groups.map(g=>'<option>'+esc(g)+'</option>').join('')+'</datalist></label>'+
 '<label class="giftChoice"><input type="checkbox" id="askReward" '+(a.reward?'checked':'')+'> 我愿意提供悬赏</label>'+
 '<label class="askField" id="askPrizeRow"><span>谢礼</span><input id="askPrize" maxlength="35" placeholder="写下谢礼，由双方约定，社区不代收款" value="'+esc(a.prize)+'"></label>'+
 '<div class="askActions"><button class="primary" type="submit">'+(editId?'更新公开问题':'发布到创作台')+'</button><button class="secondary" type="button" id="askPeek">预览</button><button class="link askRulesBtn" type="button" id="askRulesBtn">社区约定</button></div>'+
 '</form>'+
 '<aside class="askAside"><div class="askPreview"><h3>素材预览</h3><div id="askPostcard" class="askCardPreview"></div></div>'+
 '<p class="hint" id="askSaved" role="status">'+(restored?'已恢复本机草稿':'发布前，草稿只存在这台设备上。')+'</p>'+
 '<p class="hint">'+(cloud.r2?'短片限 60 秒、30 MB，图片会自动压缩。':'内测暂时只支持公开图片。自带的视频和录音可以先存入本机草稿。')+'照片和视频里记得避开门牌、车牌等私人信息。</p></aside>'+
 '</div></div>'
 const form=$('#askForm')
 if(!form)return
 const title=$('#askTitle'),intro=$('#askIntro'),tip=$('#askTip'),topic=$('#askTopic'),reward=$('#askReward'),prize=$('#askPrize'),prizeRow=$('#askPrizeRow')
 const syncReward=()=>{
  prizeRow.hidden=!reward.checked
  prize.disabled=!reward.checked
  prize.required=reward.checked
  prize.setCustomValidity(reward.checked&&!prize.value.trim()?'请填写悬赏内容':'')
 }
 syncReward()
 document.querySelectorAll('[data-ask-intent]').forEach(b=>b.onclick=()=>{
  a.intent=b.dataset.askIntent
  document.querySelectorAll('[data-ask-intent]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.askIntent===a.intent)))
  askPostcard();askStoreSoon()
 })
 const pick=$('#askPicker')
 pick.ondragover=e=>{e.preventDefault();pick.classList.add('drag')}
 pick.ondragleave=()=>pick.classList.remove('drag')
 pick.ondrop=e=>{e.preventDefault();pick.classList.remove('drag');askAdd([...e.dataTransfer.files])}
 pick.onchange=e=>{if(e.target.type!=='file')return;askAdd([...e.target.files]);e.target.value=''}
 form.oninput=e=>{
  const t=e.target
  if(t.type==='file')return
  if(t===reward){a.reward=t.checked;syncReward()}
  else if(t===prize){a.prize=t.value;syncReward()}
  else if(t===title)a.title=t.value
  else if(t===intro)a.intro=t.value
  else if(t===tip)a.tip=t.value
  else if(t===topic)a.topic=t.value
  else if(t.dataset.line&&t.closest('.askPiece'))a.media[+t.closest('.askPiece').dataset.num][t.dataset.line]=t.value
  askPostcard();askStoreSoon()
 }
 const strip=$('#askStrip')
 strip.onclick=e=>{
  const btn=e.target.closest('[data-raw]')
  if(!btn)return
  const i=+btn.closest('.askPiece').dataset.num,k=btn.dataset.raw,v=$('#askRaw'+i),m=a.media[i]
  if(!m)return
  let cover=a.media[a.lead]
  if(k==='draw')return askDrawNote(i)
  if(k==='lead')cover=m
  if(k==='frame'){
   const pic=askGrabFrame(v)
   if(!pic)return askToast('先播放到喜欢的一帧。')
   m.poster=pic;cover=m;v.pause();askToast('选中了 '+askDuration(v.currentTime)+' 的画面')
  }
  if(k==='moment'){m.at=Math.round((v?.currentTime||0)*10)/10;if(v)v.pause()}
  if(k==='clear'){delete m.at;delete m.note}
  if(k==='delete')a.media.splice(i,1)
  if(k==='up'||k==='down'){a.media.splice(i,1);a.media.splice(i+(k==='up'?-1:1),0,m)}
  a.lead=Math.max(0,a.media.indexOf(cover))
  if(k==='delete'&&a.lead>=a.media.length)a.lead=Math.max(0,a.media.length-1)
  const time=v?.currentTime
  askTaken();askStoreSoon()
  if(['moment','frame','clear'].includes(k)&&time&&$('#askRaw'+i))$('#askRaw'+i).currentTime=time
  if(k==='moment')$('.askPiece[data-num="'+i+'"] [data-line=note]')?.focus()
 }
 $('#askPeek').onclick=askPeek
 $('#askRulesBtn').onclick=askRules
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!a||askBusy)return
  const heading=title.value.trim()
  if(!heading){askToast('请填写标题。');title.focus();return}
  if(a.reward&&!prize.value.trim()){askToast('请填写悬赏内容，或者取消勾选。');prize.focus();return}
  if(a.media.some(m=>m.type!=='image')){askToast('内测暂时只支持公开图片。视频和录音可以先留在本机草稿里，移除后再发布。');return}
  askLock(true)
  clearTimeout(askSaveTick)
  const wait=$('#askWait')
  try{
   const uploaded=[]
   for(let i=0;i<a.media.length;i++){
    const m=a.media[i]
    if(wait)wait.textContent=a.media.length>1?'正在上传图片 '+(i+1)+' / '+a.media.length:'正在上传图片…'
    const out={type:m.type,caption:(m.caption||'').trim()}
    if(typeof m.uid==='string'&&/^u[a-f0-9]{32}$/.test(m.uid))out.uid=m.uid
    out.src=await askPublishSrc(m.src)
    if(m.poster)out.poster=await askPublishSrc(m.poster)
    if(Number.isFinite(m.duration))out.duration=m.duration
    if(Number.isFinite(m.at)){out.at=m.at;out.note=(m.note||'').trim()}
    uploaded.push(out)
   }
   const doc={id:a.id,by:cloud.me,intent:a.intent,title:heading,intro:intro.value.trim(),topic:topic.value.trim()||'日常观察',tips:tip.value.trim()?[tip.value.trim()]:[],items:[],outputs:[],media:uploaded,lead:uploaded[a.lead]?a.lead:0,tone:0,board:a.reward?0:1,prize:a.reward?prize.value.trim():''}
   if(a.editId)doc.revision=a.revision
   await callTown('save',{kind:'question',id:doc.id,doc})
   if(wait)wait.textContent=''
   await askDraftDrop(askRecordKey(a.editId))
   askDirty=false;askState=null
   location.replace('/#p'+doc.id)
   location.reload()
  }catch(err){
   if(wait)wait.textContent=err.message||'发布失败，请稍后再试。'
   askLock(false)
  }
 }
 askTaken()
}

async function askPage(editId){
 editId=editId||''
 const seq=++askSeq
 if(!cloud.me){board();account();return}
 let a=askState,restored=false
 if(!a||a.by!==cloud.me||a.editId!==editId){
  if(editId){
   const post=posts.find(p=>p.id===editId)
   if(!post||post.u!==6){askState=null;askMissing();return}
   a=askFromPost(post)
  }else{
   a=askFromBlank()
   const saved=await askDraftGet(askRecordKey(''))
   if(seq!==askSeq||!(location.hash==='#ask'||location.hash.startsWith('#ask/')))return
   restored=askRestore(a,saved)
  }
  if(seq!==askSeq)return
  askState=a
 }
 askRender(editId,restored)
}
