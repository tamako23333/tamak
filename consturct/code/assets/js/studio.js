const dbName='tamako-editions-v3'
let db,library=[],bundled=[],book=null,dirty=false,previewing=false,loaded=false
const newId=()=>'u'+crypto.randomUUID().replaceAll('-','')
const labels={text:'正文',heading:'章节',image:'图片 / GIF',video:'视频',html:'动画 / 自定义页',quote:'引文',link:'链接'}
function refreshWorks(){
 const all=online.on?[...online.works,...library.filter(w=>w.author===online.me&&w.type===3&&!w.hidden)]:[...library,...bundled.filter(x=>!library.some(w=>w.id===x.id))].filter(x=>!x.hidden)
 works.splice(0,works.length,...all.filter(x=>x.type!==3),...seeded.values())
 data.notes=[...all.filter(x=>x.type===3),...data.notes.filter(x=>!x.user)]
}
function loadStore(){
 return new Promise(ok=>{
  try{
   const req=indexedDB.open(dbName,1)
   req.onupgradeneeded=()=>req.result.createObjectStore('posts',{keyPath:'id'})
   req.onsuccess=()=>{db=req.result;const list=db.transaction('posts').objectStore('posts').getAll();list.onsuccess=()=>{library=list.result.sort((a,b)=>b.time-a.time);ok()};list.onerror=()=>ok()}
   req.onerror=()=>ok();req.onblocked=()=>ok()
  }catch{ok()}
 })
}
async function putRecord(w){
 if(!db)throw Error('浏览器未能开启本地存储，请导出作品文件留存。')
 await new Promise((resolve,reject)=>{
   const tx=db.transaction('posts','readwrite');tx.onabort=()=>reject(new Error('保存失败，请检查可用空间，先导出作品文件。'));tx.oncomplete=resolve;tx.objectStore('posts').put(w)
 })
 library=[w,...library.filter(x=>x.id!==w.id)];refreshWorks()
}
const neat=(x)=>typeof x==='string'?x.trim():''
const holding=(s,tp)=>/^\/api\/community\/media\/u[a-f0-9]{32}$/.test(s)?true:tp==='video'?/^data:video\/(mp4|webm|ogg);base64,/i.test(s):/^data:image\/(png|jpeg|jpg|gif|webp|avif);base64,/i.test(s)
const publicLink=s=>{try{return new URL(s).protocol==='https:'}catch{return false}}
function parseMd(t){
 const a=[],rows=t.replace(/\r/g,'').split('\n');let acc=[],title=''
 const flush=()=>{const s=acc.join('\n').trim();if(s)a.push(para(s));acc=[]}
 for(const l of rows){
  let m=l.match(/^(#{1,6})\s+(.+)/)
  if(m){flush();if(!title&&m[1]==='#')title=m[2];else a.push(section(m[2]))}
  else if(l.startsWith('> ')){flush();a.push(cite(l.slice(2)))}
  else acc.push(l)
 }
 flush();return {title,blocks:a}
}
function fromRaw(s,file=''){
 s=s.trim()
 if(!s)throw Error('先粘贴内容或选一个文件。')
 if(/^\x60{3}(json|html|markdown)/i.test(s))s=s.replace(/^\x60{3}\w+\s*/,'').replace(/\x60{3}$/,'').trim()
 if(s.startsWith('{')||/\.json$/i.test(file))return JSON.parse(s)
 const title=file.replace(/\.[^.]*$/,'')
 if(/\.html?$/i.test(file)||/^<(?:!doctype|html|style|svg|section|main|div|article)/i.test(s))return {title,blocks:[B('html',s,{wide:true})]}
 const md=parseMd(s);return {title:md.title||title,blocks:md.blocks}
}
function checked(raw,id=newId(),draft=false,assets={},current=null){
 if(!raw||!Array.isArray(raw.blocks))throw Error('作品需要一个 blocks 数组，请查看 AI 投稿说明。')
 const title=neat(raw.title||raw.name)
 if(!draft&&!title)throw Error('请给作品取个名字。')
 const asset=(s,type)=>{
  s=neat(s)
  if(/^keep:\d+$/.test(s))s=current?.blocks[Number(s.slice(5))]?.src
  else if(s==='keep:cover')s=current?.cover
  else if(s.startsWith('asset:'))s=assets[s.slice(6)]
  if(!s||typeof s!=='string'||!holding(s,type)&&!publicLink(s))throw Error('找不到可用的'+labels[type]+'。请附上对应素材，或使用 HTTPS 直链。')
  return s
 }
 const blocks=raw.blocks.map((x,i)=>{
  if(!x||!Object.hasOwn(labels,x.type))throw Error('第 '+(i+1)+' 段类型无法识别。')
  let b={type:x.type,text:neat(x.text),caption:neat(x.caption),wide:!!x.wide}
  if(['image','video'].includes(x.type))b.src=(draft&&!x.src)?'':asset(x.src,x.type)
  if(x.type==='link'){b.src=neat(x.src);if(!(draft&&!b.src)&&!publicLink(b.src))throw Error('第 '+(i+1)+' 段需要 HTTPS 链接。')}
  return b
 }).filter(b=>draft||b.text||b.src)
 if(!draft&&!blocks.length)throw Error('请写几句话或添加一段媒体。')
 const topics=Array.isArray(raw.topics)?raw.topics.map(neat).filter(Boolean):[]
 const parent=neat(raw.parent)
 const w={user:true,id,author:joinUser(),request:/^[a-z0-9-]+$/i.test(raw.request||'')?raw.request:'',reuse:neat(raw.reuse),name:title||'未命名草稿',intro:neat(raw.summary||raw.intro),topics:[...new Set(topics)],blocks,theme:['pine','midnight','cream'].includes(raw.theme)?raw.theme:'cream',cover:raw.cover?asset(raw.cover,'image'):'',parent:parent!==id&&/^[\w-]+$/.test(parent)?parent:'',type:draft?3:({idea:2,concept:1,work:0}[raw.kind]??0),kind:['idea','concept','work'].includes(raw.kind)?raw.kind:'work',time:Date.now()}
 w.tags=w.topics.join(' · ');return w
}
function asJson(src,thin=false){
 return {version:1,request:src.request||'',reuse:src.reuse||'',title:src.name,summary:src.intro,topics:src.topics||[],theme:src.theme,kind:src.kind||'work',parent:src.parent||'',cover:thin&&src.cover?'keep:cover':src.cover||'',blocks:src.blocks.map((b,i)=>{
 const part={...b};if(thin&&b.src&&b.type!=='link')part.src='keep:'+i;delete part.poster;return part})}
}
function offerDownload(text,name,type='text/plain'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000)
}
async function submit(raw,{publish=false}={}){
 if(online.on&&!signed())throw Error('请先登录。')
 const w=checked(typeof raw==='string'?fromRaw(raw):raw,newId(),!publish)
 if(online.on&&publish)await saveOnlineWork(w);else await putRecord(w);if(!home.hidden)render();return {id:w.id,hash:publish?'#work/'+w.id:'#studio/edit/'+w.id}
}
function readAsset(f){
 return new Promise((resolve,reject)=>{
   const fr=new FileReader();fr.onload=()=>resolve(fr.result);fr.onerror=()=>reject(Error('文件未能读取。'));fr.readAsDataURL(f)
 })
}
function startBook(action,id){
 let w=find(id)
 if(action==='edit'&&w?.user&&w.author===joinUser())book=structuredClone(w)
 else if(action==='edit'&&w?.type===3)book={id:newId(),legacy:w.id,name:w.name,intro:'',topics:[],kind:'idea',parent:w.base,theme:'cream',blocks:[para(w.full)]}
 else {
  const ref=action==='branch'&&w
  book={id:newId(),name:'',intro:'',topics:ref?[...w.topics]:[],theme:'cream',kind:ref?'idea':'work',blocks:[para('')],parent:ref?w.id:''}
  if(action==='question'&&id==='town17')book.request=id
  if(action==='question'&&getQ(id))Object.assign(book,{request:id,topics:[getQ(id).topic],kind:'work'});if(ref&&fromQ(w))book.request=fromQ(w).id; if(w?.id==='rain'&&ref)book.blocks=[{...w.blocks[0]},para('')]
 }
 dirty=false;previewing=false
}
const opts=(arr,selected)=>arr.map(([id,label])=>'<option value="'+id+'" '+(selected===id?'selected':'')+'>'+label+'</option>').join('')
function boxEditor(b,i){
 const file=['video','image'].includes(b.type),html=b.type==='html'
 let h='<div class="editBlock"><div class="line"><strong>'+('0'+(i+1)).slice(-2)+'　'+labels[b.type]+'</strong><div class="order"><button aria-label="上移" data-order="'+i+'" data-step="-1" '+(!i?'disabled':'')+'>↑</button><button aria-label="下移" data-order="'+i+'" data-step="1" '+(i===book.blocks.length-1?'disabled':'')+'>↓</button><button aria-label="删除这段" data-cut="'+i+'">×</button></div></div>'
 if(file){
  const v=b.src||'',valid=holding(v,b.type)||publicLink(v)
  if(v&&valid)h+=b.type==='image'?'<img class="localmedia" src="'+esc(v)+'" alt="媒体预览">':'<video class="localmedia" controls preload="metadata" src="'+esc(v)+'"></video>'
  h+='<label class="pick">'+(v?'替换':'添加')+labels[b.type]+'<input type="file" data-pick="'+i+'" accept="'+(b.type==='image'?'image/jpeg,image/png,image/webp,image/gif,image/avif':'video/mp4,video/webm,video/ogg')+'"></label>'
 }
 if((file&&!holding(b.src||'',b.type))||b.type==='link')h+='<input aria-label="链接" data-index="'+i+'" data-k="src" placeholder="https://… 直链" value="'+esc(b.src||'')+'">'
 if(!file)h+='<textarea class="'+(html?'codebox':'')+'" aria-label="'+labels[b.type]+'" rows="'+(html?8:b.type==='text'?5:2)+'" data-index="'+i+'" data-k="text" placeholder="'+(html?'粘贴 HTML / SVG，支持内联样式和 CSS 动画。脚本和外部资源不会执行。':b.type==='link'?'链接文字':'从这里开始……')+'">'+esc(b.text||'')+'</textarea>'
 if(file||html)h+='<div class="line footBlock"><input aria-label="图注" data-index="'+i+'" data-k="caption" placeholder="说明文字（可选）" value="'+esc(b.caption||'')+'"><label><input data-index="'+i+'" data-k="wide" type="checkbox" '+(b.wide?'checked':'')+'>宽幅</label></div>'
 return h+'</div>'
}
function drawStudio(){
 const w=book,p=findWork(w.parent)
 const available=allQ().filter(q=>q.club==null&&q.board!==3&&(q.by===joinUser()||q.id===w.request||online.participated?.includes(q.id)))
 if(online.participated?.includes('town17')||w.request==='town17')available.push({id:'town17',title:'每天早上都点那几样，为什么还要从头选一遍？'})
 sectionPage.innerHTML='<div class="editPage"><div class="edithead"><h2>发布作品</h2><a href="#studio/drafts">草稿箱</a><div class="buttons"><button class="secondary" data-action="import">AI 投稿</button><button id="draftbtn" data-action="draft">存草稿</button><button class="secondary" data-action="preview">预览</button><button class="cta" data-action="publish">'+(w.user&&w.type!==3?'更新作品':online.on?'公开发布':'发布到本机')+'</button></div></div><div class="workdesk"><div class="writeCol"><div class="qset"><label>作品来源<select data-head="request"><option value="">独立创作</option>'+opts(available.map(q=>[q.id,esc(q.title)]),w.request)+'</select></label><label>试用或反馈方式（共创必填）<textarea rows="2" data-head="reuse" placeholder="试用地址、使用方法，或你想听到的反馈">'+esc(w.reuse||'')+'</textarea></label><small>关联创作帖后，作品会同时出现在原帖下方。</small></div>'+(p?'<p class="hint">灵感来自「'+esc(p.name)+'」</p>':'')+
 '<input class="bigtitle" aria-label="作品标题" data-head="name" placeholder="给作品取个名字" value="'+esc(w.name)+'"><textarea class="introbox" rows="2" aria-label="简介" data-head="intro" placeholder="用一两句话，给路过的人一个停下来的理由。">'+esc(w.intro)+'</textarea><div id="pieces">'+w.blocks.map(boxEditor).join('')+'</div><div class="addstrip">'+Object.entries(labels).map(([id,t])=>'<button data-add="'+id+'">＋ '+t+'</button>').join('')+'</div></div>'+
 '<aside class="toolPanel"><h3>作品设置</h3><p class="hint">以「'+esc(person(joinUser()).name)+'」的身份发布'+(online.on?'。草稿仅存本机。'+(online.r2?'短片限 60 秒、30 MB。':'当前支持上传图片，视频可留在草稿。'):'')+'</p>'+
 '<label>分类<select data-head="kind">'+opts([['work','已有作品'],['concept','概念设计'],['idea','开放想法']],w.kind)+'</select></label><label>阅读风格<select data-head="theme">'+opts([['cream','暖白纸页'],['pine','松绿笔记'],['midnight','夜间放映']],w.theme)+'</select></label>'+
 '<label>兴趣标签<input aria-label="兴趣标签" data-head="topics" value="'+esc(w.topics.join('，'))+'" placeholder="用逗号隔开"></label><div class="tagpick">'+Object.keys(groups).map(t=>'<button data-topic="'+t+'"># '+t+'</button>').join('')+'</div>'+
 (w.cover?'<img class="coverMini" src="'+esc(w.cover)+'" alt=""><button class="under" data-action="uncover">移除封面</button>':'')+
 '<label class="pick">'+(w.cover?'替换封面':'添加封面')+'<input type="file" data-pick="cover" accept="image/png,image/jpeg,image/gif,image/webp"></label>'+
 '<p class="hint">未选封面时会使用正文第一张图。每一段都可移动，内容支持长文、视频和动画。</p>'+
 '<button class="under" data-action="export">导出完整作品 JSON</button><br><button class="under" data-act="rules">社区约定</button>'+
 (w.user?'<br><button class="under danger" data-action="delete">移除这份'+(w.type===3?'草稿':'作品')+'</button>':'')+'</aside></div></div>'
}

function importPanel(){
 pop('<div class="plain"><div class="kicker">TAMAKO　/　AI 投稿</div><h2 id="dTitle">把内容交给 AI 整理</h2><p>复制当前文字和排版要求交给你用的 AI，再贴回它整理的稿件。照片和视频用位置编号留在本机。</p><div class="buttons"><button class="cta" id="copyPrompt">复制整理要求和正文</button><button class="secondary" id="exportBrief">下载投稿说明</button></div><textarea id="raw" class="codebox" aria-label="AI 来稿" placeholder="粘贴 JSON、Markdown 长文或独立 HTML / CSS 页面"></textarea><label class="pick">导入文稿和素材<input id="packages" type="file" multiple accept=".json,.md,.txt,.html,.htm,.svg,image/*,video/*"></label><p class="hint" id="filesPicked">可同时选一份文稿和它引用的媒体。也能只选图片或视频。HTML 段支持样式、SVG 和 CSS 动画，禁用外部资源及自带脚本。</p><div class="buttons"><button id="replace" class="cta">载入编辑器</button><button class="secondary" id="append">追加到末尾</button></div><p class="hint">这一步不会发布。本地 AI 可以通过页面接口 TAMAKO.submit 提交到当前浏览器。</p></div>')
 $('#copyPrompt').onclick=async()=>{
  const prompt=spec.split('## 命令行')[0]+'\n以下是待整理的素材。保持原意与媒体编号，不要编造作者经历，只返回作品 JSON。\n'+JSON.stringify(asJson(book,true),null,2)
  try{await navigator.clipboard.writeText(prompt);notify('已复制整理要求与正文')}catch{offerDownload(prompt,'TAMAKO-给AI.txt')}
 }
 $('#exportBrief').onclick=()=>offerDownload(spec,'TAMAKO-AI.md')
 $('#packages').onchange=()=>$('#filesPicked').textContent=[...$('#packages').files].map(f=>f.name).join('、')||'没有选文件'
 async function take(append){
  try{
   const files=[...$('#packages').files],assets=Object.create(null),extras=[]
   let obj=$('#raw').value.trim()?fromRaw($('#raw').value):null
   for(let f of files){
    if(/\.(md|txt|html?|json|svg)$/i.test(f.name)){
      if(obj)throw Error('一次只导入一份文稿。')
      obj=fromRaw(await f.text(),f.name)
    }else{
     let src=await readAsset(f),type=holding(src,'video')?'video':'image'
     if(!holding(src,type))throw Error('请选用常见图片、GIF、MP4 或 WebM。')
     assets[f.name]=src;extras.push({type,src})
    }
   }
   if(!obj&&!extras.length)throw Error('先粘贴一段内容或选一个文件。')
   const ref=JSON.stringify(obj)
   if(!obj)obj={title:files[0].name.replace(/\.[^.]+$/,''),blocks:extras}
   else if(Array.isArray(obj.blocks))for(const [k,src] of Object.entries(assets))if(!ref.includes('asset:'+k))obj.blocks.push(extras.find(x=>x.src===src))
   const ready=checked(obj,book.id,true,assets,book)
   if(!ready.blocks.length)throw Error('没有可导入的正文。')
   if(append)book.blocks.push(...ready.blocks)
   else {
    if((dirty||book.user)&&!confirm('用整理后的内容替换编辑器里的稿件？保存前不会改动已发布作品。'))return
    Object.assign(book,{blocks:ready.blocks,name:obj.title||book.name,intro:obj.summary??book.intro,topics:obj.topics?ready.topics:book.topics,theme:obj.theme?ready.theme:book.theme,cover:ready.cover||book.cover,kind:obj.kind?ready.kind:book.kind,parent:ready.parent||book.parent,request:ready.request||book.request,reuse:ready.reuse||book.reuse})
   }
   dirty=true;drawStudio();sheet.close();notify('内容已载入，可以继续编辑')
  }catch(e){$('#filesPicked').textContent='未导入 · '+e.message}
 }
 $('#append').onclick=()=>take(true);$('#replace').onclick=()=>take(false)
}
async function studioDo(a){
 try{
 if(a==='import')return importPanel()
 if(a==='resume'){previewing=false;drawStudio();window.scrollTo(0,0);return}
 if(a==='uncover'){book.cover='';dirty=true;drawStudio();return}
 if(a==='delete'){
   if(!confirm(online.on&&book.type!==3?'撤回这份公开作品？请先导出需要保留的内容。':'从本机移除这份内容？'))return
   if(online.on&&book.type!==3){await api('remove',{id:book.id});await cloudRead()}else await putRecord({id:book.id,hidden:true,time:Date.now()});dirty=false;go('saved');return
 }
 if(a==='export'){offerDownload(JSON.stringify(asJson(book),null,2),'TAMAKO-'+(book.name||'草稿').slice(0,40)+'.json','application/json');return}
 const posting=checked(asJson(book),book.id,a==='draft')
 if(a==='publish'&&posting.request&&!posting.reuse)throw Error('请填写试用或反馈方式。')
 if(a==='publish'&&book.user&&book.type!==3&&!book.showcase&&!book.request&&!confirm('更新后，这件作品会出现在公共作品板。继续吗？'))return
 if(a==='preview'){previewing=true;mountArticle(posting,true);window.scrollTo(0,0);return}
 if(a==='publish'||a==='draft'){
  if(a==='draft'&&book.user&&book.type!==3)posting.id=newId()
  if(online.on&&a==='publish'){posting.revision=book.revision;await saveOnlineWork(posting)}else await putRecord(posting)
  if(book.legacy){data.notes=data.notes.filter(x=>x.id!==book.legacy);persist()}
  dirty=false;go(a==='publish'?'work/'+posting.id:'studio/drafts');notify(a==='publish'?(online.on?'已发布到社区':'已发布到本机，未向外发送'):'已存入草稿箱')
 }
 }catch(e){notify(e.message)}
}
document.addEventListener('input',e=>{
 if(!book)return
 const d=e.target.dataset,v=e.target.value
 if(d.head){book[d.head]=d.head==='topics'?v.split(/[,，、]/).map(neat).filter(Boolean):v;dirty=true}
 if(d.k){book.blocks[+d.index][d.k]=e.target.type==='checkbox'?e.target.checked:v;dirty=true}
})
document.addEventListener('change',async e=>{
 const d=e.target.dataset,f=e.target.files?.[0];if(!f||!d.pick||!book)return
 try{
 const src=await readAsset(f),c=d.pick==='cover',b=c?null:book.blocks[+d.pick]
 if(!holding(src,c?'image':b.type))throw Error('请检查媒体文件类型。')
 if(c)book.cover=src;else b.src=src
 dirty=true;drawStudio()
 }catch(err){notify(err.message)}
})
function moveBlock(d){
 if(d.topic){
   book.topics=[...new Set([...book.topics,d.topic])]
   $('[data-head=topics]').value=book.topics.join('，');dirty=true;return
 }
 let arr=book.blocks,i=0
 if(d.add){arr.push(B(d.add,''));i=arr.length-1}
 if(d.cut!==undefined){i=+d.cut;if((arr[i].text||arr[i].src)&&!confirm('移除这一段？'))return;arr.splice(i,1)}
 if(d.order!==undefined){i=+d.order + +d.step;arr.splice(i,0,arr.splice(+d.order,1)[0])}
 dirty=true;drawStudio()
 const box=$$('.editBlock')[i]
 if(box){box.scrollIntoView({block:'center'});if(d.add)box.querySelector('textarea')?.focus({preventScroll:true})}
}
