let fields=[],fieldDB,editing=null,saveTick
const records=()=>online.on?online.questions:fields.filter(q=>!q.draft)
function openFields(){
 return new Promise(resolve=>{
  try{
    const r=indexedDB.open('tamako-questions',1)
    r.onupgradeneeded=()=>r.result.createObjectStore('fields',{keyPath:'id'})
    r.onerror=r.onblocked=()=>resolve()
    r.onsuccess=()=>{fieldDB=r.result;const a=fieldDB.transaction('fields').objectStore('fields').getAll();a.onsuccess=()=>{fields=a.result.sort((a,b)=>b.time-a.time);resolve()};a.onerror=()=>resolve()}
  }catch{resolve()}
 })
}
function putField(q,saveAsDraft){
 const id='pending-'+q.by+'-'+(q.editOf||'new')
 if(!saveAsDraft)for(const m of q.media)m.uid??=newId()
 if(!saveAsDraft&&online.on)return saveOnlineField(q)
 const record={...q,id:saveAsDraft?id:q.id,draft:saveAsDraft,time:Date.now()}
 if(!saveAsDraft)delete record.editOf
 return new Promise((ok,fail)=>{
  if(!fieldDB)return fail(Error('本地存储不可用，请换到正常模式的浏览器。'))
  const t=fieldDB.transaction('fields','readwrite'),s=t.objectStore('fields')
  s.put(record)
  if(!saveAsDraft)s.delete(id)
  t.onabort=()=>fail(Error('空间不足，问题没有保存。可以先换一段较短的视频。'))
  t.oncomplete=()=>{fields=[record,...fields.filter(v=>v.id!==id&&v.id!==record.id)];ok()}
 })
}
function fieldType(s){return /^data:video\/(mp4|webm|ogg);base64,/i.test(s)?'video':/^data:audio\/(ogg|mp3|mpeg|x-m4a|mp4|x-wav|wav|aac|webm|flac);base64,/i.test(s)?'audio':holding(s,'image')?'image':''}
function grabFrame(v){
 if(!v.videoWidth||v.readyState<2)return ''
 let c=document.createElement('canvas'),k=Math.min(1,960/v.videoWidth,1280/v.videoHeight)
 c.width=Math.round(v.videoWidth*k);c.height=Math.round(v.videoHeight*k)
 c.getContext('2d').drawImage(v,0,0,c.width,c.height)
 try{return c.toDataURL('image/jpeg',.86)}catch{return ''}
}
async function makeTake(f){
 const src=await readAsset(f),type=fieldType(src)
 if(!type)throw Error('暂不支持这种文件，请用 JPG、PNG、GIF、WebP、MP4、WebM、MP3 或 WAV。')
 let a={type,src,caption:''}
 const v=document.createElement(type==='image'?'img':type)
 await new Promise((ok,fail)=>{
  let timer=setTimeout(()=>fail(Error('等待时间太长，请换个文件。')),18000)
  const done=()=>{clearTimeout(timer);ok()}
  v.onerror=()=>{clearTimeout(timer);fail(Error('浏览器打不开这个文件，请换个格式。'))}
  if(type==='image')v.onload=done
  else{
    v.muted=true;v.preload='auto';v.playsInline=true
    v.onloadeddata=()=>{if(Number.isFinite(v.duration))a.duration=v.duration;if(type==='video')a.poster=grabFrame(v);done()}
  }
  v.src=src
 })
 return a
}
function setFieldCard(){
 if(!editing||!$('#postcard'))return
 const a=editing
 $('#postcard').innerHTML='<div class="poster">'+snippets(a)+'</div><h3>'+esc(a.title||'最近，什么小事难住了你？')+'</h3>'+by(a.by)+'<span class="fieldTag"># '+esc(a.topic||'日常观察')+'</span>'
 $('#colors').hidden=!!leadOf(a).poster||leadOf(a).type==='image'
}
function storeSoon(){
 dirty=true;clearTimeout(saveTick)
 const a=editing
 $('#savedField').textContent='正在暂存…'
 saveTick=setTimeout(async()=>{
   try{await putField(a,true);if(a===editing&&$('#savedField')){$('#savedField').textContent='草稿已保存在本机';dirty=false}}
   catch(e){if(a===editing&&$('#savedField'))$('#savedField').textContent=e.message}
 },320)
}
function taken(){
 const a=editing
 if(!a)return
 $('#strip').innerHTML=a.media.map((m,i)=>{
  let visual=m.type==='image'?'<img src="'+m.src+'" alt="上传的照片">':'<'+m.type+' controls playsinline preload="metadata" id="raw'+i+'" src="'+m.src+'" '+(m.poster?'poster="'+m.poster+'"':'')+'></'+m.type+'>'
  let slider=m.type==='image'?'':'<div class="cueBtns">'+(m.type==='video'?'<button type="button" data-raw="frame">截这一帧做封面</button>':'')+'<button type="button" data-raw="moment">'+ic('clock',15)+(m.at!=null?'重新标记 '+durationLabel(m.at):'标出这一秒')+'</button>'+(m.at!=null?'<button type="button" data-raw="clear">取消标记</button>':'')+'</div>'+(m.at!=null?'<input aria-label="这一秒发生了什么" data-line="note" placeholder="这一秒发生了什么？" value="'+esc(m.note||'')+'">':'')
  return '<div class="piece" data-num="'+i+'"><div class="line"><button type="button" class="asCover '+(i===a.lead?'chosen':'')+'" data-raw="lead">'+(i===a.lead?'✓ 当前封面':'设为封面')+'</button><div class="order">'+(m.type==='audio'?'':'<button type="button" data-raw="draw">'+ic('pen',14)+'圈重点</button>')+'<button type="button" aria-label="前移" data-raw="up" '+(i?'':'disabled')+'>↑</button><button type="button" aria-label="后移" data-raw="down" '+(i===a.media.length-1?'disabled':'')+'>↓</button><button type="button" aria-label="删除" data-raw="delete">×</button></div></div>'+visual+slider+'<textarea rows="2" aria-label="这一段的旁白" data-line="caption" placeholder="为这段画面写一句旁白……">'+esc(m.caption)+'</textarea></div>'
 }).join('')
 $('#demoClip').hidden=a.media.length>0
 $('#picker .dropTitle').textContent=a.media.length?'再加一段':'把现场带过来'
 setFieldCard()
}
function askPage(editId){
 const by=joinUser(),prev=getQ(editId)
 if(editId&&(!prev||prev.by!==by)){sectionPage.innerHTML=missing();return}
 const hold=fields.find(q=>q.id==='pending-'+by+'-'+(editId||'new')),old=data['pending'+by]||{}
 editing={by,title:old.qt||'',intro:old.qd||'',topic:old.qtag||'',tips:old.ql?[old.ql]:[],items:[],outputs:[],media:[],lead:0,tone:0,...structuredClone(hold||prev||{}),id:editId||newId(),editOf:editId||''}
 const a=editing
 sectionPage.innerHTML=trailHead('提个问题')+'<div class="makeField"><div><div class="fieldHeader"><h1>'+(editId?'接着讲你的故事':'怎么讲，听你的。')+'</h1><button class="under" data-go="studio">我想发作品 '+ic('link',15)+'</button></div>'+
 '<form id="questionForm"><textarea id="qt" rows="2" required aria-label="问题标题" placeholder="你想请大家一起琢磨什么？"></textarea>'+
 '<div id="strip"></div><div id="picker"><h3 class="dropTitle">把现场带过来</h3><p>把文件拖到这里，或从设备上选择。可以混排，也可以只写一句。</p><div class="pickLines"><button type="button" id="sketchQ" class="chooseAsset">'+ic('pen',18)+'画一画</button>'+
 [['localClip','camera','拍 / 选视频','video/mp4,video/webm,video/ogg'],['localPic','picture','照片 / GIF','image/jpeg,image/png,image/gif,image/webp,image/avif'],['localSound','mic','录音文件','audio/*']].map(([id,icon,name,formats])=>'<label class="chooseAsset">'+ic(icon,19)+name+'<input type="file" id="'+id+'" accept="'+formats+'" multiple></label>').join('')+
 '</div><button class="under" id="demoClip" type="button">先拿猫咪短片试一试</button><small id="waiting"></small></div>'+
 '<label>再讲一点（可选）<textarea id="qd" rows="4" placeholder="事情是怎么发生的？有哪一步最让你头疼？"></textarea></label><label>有什么限制？（可选）<input id="ql" placeholder="比如，家里只有一块隔音垫"></label><label>和什么兴趣有关？（可选）<input id="qtag" list="suggest" placeholder="日常观察"><datalist id="suggest">'+Object.keys(groups).map(t=>'<option>'+t+'</option>').join('')+'</datalist></label>'+
 '<div class="buttons"><button class="cta" type="submit">'+(online.on?(editId?'更新公开问题':'公开提问'):(editId?'更新本机问题':'发布到本机首页'))+'</button><button id="peekField" class="secondary" type="button">预览问题</button><button class="under" type="button" data-act="rules">社区约定</button></div></form></div>'+
 '<aside><div class="sample"><h3>在首页会长这样</h3><div id="postcard"></div>'+
 '<div id="colors"><p>换张底色</p><div>'+paint.map(([col],i)=>'<button aria-label="封面颜色 '+(i+1)+'" data-tone="'+i+'" style="background:'+col+'"></button>').join('')+'</div></div></div><p class="hint" id="savedField" role="status">'+(hold?'已恢复本机草稿':(online.on?'发布前，草稿只存在这台设备上。':'内容仅保存在当前浏览器'))+'</p><p class="hint">'+(online.on?(online.r2?'短片限 60 秒、30 MB，图片会自动压缩。':'内测暂时只支持公开图片和内置短片。自带的视频和录音可以先存入本机草稿。'):'短片可以暂停选封面，标出最想让大家看的一秒。')+'照片和视频里记得避开门牌、车牌等私人信息。</p></aside></div>'
 for(const [key,v] of Object.entries({qt:a.title,qd:a.intro,ql:a.tips.join(' '),qtag:a.topic}))$('#'+key).value=v
 taken()
 const form=$('#questionForm'),pick=$('#picker'),status=$('#waiting'),submitter=form.querySelector('[type=submit]')
 $('#sketchQ').onclick=()=>drawNote()
 $('#demoClip').onclick=()=>{a.media=[{...demoMedia.cat[0],at:null,note:'',caption:'试试拖动进度条，找到它从沙发跳下来的那一刻。'}];taken();storeSoon();$('#raw0').scrollIntoView({block:'center'})}
 function lock(value){submitter.disabled=$('#peekField').disabled=value;pick.querySelectorAll('input').forEach(el=>el.disabled=value)}
 async function add(files){
  if(!files.length||submitter.disabled)return
  lock(true);let total=0
  try{
   for(let f of files){
     status.textContent='正在读取素材 '+(++total)+' / '+files.length
     if(online.on&&f.size>30000000)throw Error('单个文件请控制在 30 MB 内。')
     const take=await makeTake(f)
     if(a!==editing)return
     a.media.push(take);taken();storeSoon()
   }
   status.textContent=''
  }catch(err){status.textContent=err.message}finally{lock(false)}
 }
 pick.ondragover=e=>{e.preventDefault();pick.classList.add('drag')}
 pick.ondragleave=()=>pick.classList.remove('drag')
 pick.ondrop=e=>{e.preventDefault();pick.classList.remove('drag');add([...e.dataTransfer.files])}
 pick.onchange=e=>{add([...e.target.files]);e.target.value=''}
 form.oninput=e=>{
  const d=e.target.dataset
  if(d.line)a.media[+e.target.closest('.piece').dataset.num][d.line]=e.target.value
  else if(e.target.type==='file')return
  else Object.assign(a,{title:$('#qt').value.trim(),intro:$('#qd').value.trim(),topic:$('#qtag').value.trim(),tips:[$('#ql').value.trim()].filter(Boolean)})
  setFieldCard();storeSoon()
 }
 $('#colors').onclick=e=>{const k=e.target.dataset.tone;if(k!=null){a.tone=+k;setFieldCard();storeSoon()}}
 $('#strip').onclick=e=>{
  const btn=e.target.closest('[data-raw]');if(!btn)return
  const i=+btn.closest('.piece').dataset.num,k=btn.dataset.raw,v=$('#raw'+i),m=a.media[i]
  let main=a.media[a.lead]
  if(k==='draw')return drawNote(i)
  if(k==='lead')main=m
  if(k==='frame'){
    let pic=grabFrame(v);if(!pic)return notify('先播放到喜欢的一帧。')
    m.poster=pic;main=m;v.pause();notify('选中了 '+durationLabel(v.currentTime)+' 的画面')
  }
  if(k==='moment'){m.at=Math.round(v.currentTime*10)/10;v.pause()}
  if(k==='clear'){delete m.at;delete m.note}
  if(k==='delete')a.media.splice(i,1)
  if(k==='up'||k==='down'){a.media.splice(i,1);a.media.splice(i+(k==='up'?-1:1),0,m)}
  a.lead=Math.max(0,a.media.indexOf(main))
  let time=v?.currentTime;taken();storeSoon()
  if(['moment','frame','clear'].includes(k)&&time)$('#raw'+i).currentTime=time
  if(k==='moment')$('.piece[data-num="'+i+'"] [data-line=note]').focus()
 }
 $('#peekField').onclick=()=>{
  if(!a.title){notify('先写一句你的问题吧。');return $('#qt').focus()}
  pop('<div class="qhero proof"><div id="dTitle">问题预览</div>'+qTop(a,false)+a.tips.map(s=>'<div class="must">'+esc(s)+'</div>').join('')+'<button class="secondary" data-act="close">接着编辑</button></div>')
 }
 form.onsubmit=async e=>{
   e.preventDefault();if(submitter.disabled)return
   if(!a.title)return notify('请先写一句你的问题。')
   lock(true);clearTimeout(saveTick)
   try{
     a.topic=a.topic||'日常观察'
     await putField(a,false)
     if(!editId){delete data['pending'+by];persist()}
     if(a===editing){dirty=false;go('q/'+a.id);notify(online.on?'已公开提问，复制链接就能请朋友一起想。':'已保存到本机，可以请朋友一起想了。')}
   }catch(err){notify(err.message)}finally{lock(false)}
 }
}
