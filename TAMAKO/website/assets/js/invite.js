// Export self-contained files even when examples use separate static media.
async function inlineScene(q){
 const media=await Promise.all(mediaOf(q).map(async item=>{
   const part={...item}
   for(const field of ['src','poster']){
     const url=part[field]
     if(!url||url.startsWith('data:'))continue
     if(!/^tamako\/[a-z]+\.(webp|webm)$/.test(url))throw Error('不能打包外部素材。')
     const response=await fetch(url)
     if(!response.ok)throw Error('读取素材失败。')
     const type=url.endsWith('.webp')?'image/webp':'video/webm'
     part[field]=await readAsset(new Blob([await response.arrayBuffer()],{type}))
   }
   return part
 }))
 return reel({...q,media}).replace(/<div class="cueBtns">.*?<\/div>/g,'')
}
function invite(q){
 const who=person(joinUser()).name
 pop('<div class="plain"><div class="kicker">TAMAKO  /  分享这一个问题</div><h2 id="dTitle">请一个朋友一起想</h2><p>邀请页会带上你的昵称、问题标题、经历和限制。默认不携带媒体。它不包含浏览器记录、其他人的留言或你的作品与草稿。</p><p class="quote">'+esc(q.title)+'</p>'+(mediaOf(q).length?'<label class="carry"><input id="carry" type="checkbox"> 附上提问中的全部媒体与说明</label>':'')+'<textarea id="letterWords"  rows="3" style="min-height:90px" placeholder="可以多说一句，你希望朋友帮你看看什么？"></textarea><p class="hint">你可以把下载的 HTML 文件自己发给朋友。对方用浏览器打开，写下回应并把 JSON 文件发回。这里只生成文件，不会替你发送。</p><div class="buttons"><button class="cta" id="packQ">下载邀请页</button><button class="secondary" id="loadQ">带回回应</button></div></div>')
 $('#packQ').onclick=async e=>{
 const pack=e.currentTarget
 pack.disabled=true
 try {
 const note=esc($('#letterWords').value.trim())
 const scene=$('#carry')?.checked?await inlineScene(q):''
 if(!pack.isConnected)return
 const vars={scene,id:q.id,person:esc(who),title:esc(q.title),intro:esc(q.intro),tips:esc(q.tips.join('\n')),note,logo:document.querySelector('.brand img').src}
 offerDownload(invitationTemplate.replace(/@@(\w+)@@/g,(_,k)=>vars[k]),'TAMAKO-一起想想.html','text/html')
 }catch(error){notify('素材未能打包。请在站点预览地址打开此页，或取消附带媒体。')}
 finally{pack.disabled=false}
 }
 $('#loadQ').onclick=()=>mergeReply(q)
}
function mergeReply(q){
 pop('<div class="plain"><h2 id="dTitle">带回朋友的回应</h2><p>选择对方发回的 JSON，确认之后才会加入本机讨论。文件中的昵称由对方填写，未经账号验证。</p><label class="pick">选择回应文件<input id="loadReply" type="file" accept="application/json,.json"></label><div id="checkReply"></div></div>')
 $('#loadReply').onchange=async e=>{
 const f=e.target.files?.[0];if(!f)return
 const out=$('#checkReply')
 try{
  if(f.size>200000)throw Error('文件过大，请选择邀请页生成的回复。')
  const r=JSON.parse(await f.text())
  if(r.format!=='tamako-reply-1'||r.q!==q.id||!['test','try','detail','idea'].includes(r.type)||!neat(r.name)||!neat(r.message)||r.name.length>24||r.message.length>8000)throw Error('这份回应不属于当前问题，或文件格式不匹配。')
  if((data.events||[]).some(x=>x.q===q.id&&x.type===r.type&&x.message===r.message&&person(x.author).name===r.name))throw Error('这份回应已经在讨论里了。')
  out.innerHTML='<p><b>'+esc(r.name)+'</b> · '+keyType[r.type]+'</p><p class="quote" style="white-space:pre-wrap">'+esc(r.message)+'</p><button class="cta" id="confirmReply">加入这次讨论</button>'
  $('#confirmReply').onclick=()=>{
   let id=Object.keys(data.guests||{}).find(k=>data.guests[k].name===r.name&&data.guests[k].q===q.id)||newId()
   ;(data.guests??={})[id]={name:r.name,q:q.id}
   ;(data.events??=[]).push({q:q.id,author:id,type:r.type,message:r.message,when:Date.now()})
   persist()
   if(!isSecure){data.events.pop();out.textContent='浏览器存储空间不足，请保留回应文件。';return}
   initGuests();sheet.close();questionPage(q);$('#send').scrollIntoView({block:'center'});notify('已带回这次回应')
  }
 }catch(e){out.textContent=e.message}
 }
}
function initGuests(){for(const [id,v] of Object.entries(data.guests||{}))members[id]={...v,bio:'来自离线邀请的回应。昵称由对方填写。',picks:[],color:'#ffd8b6',mark:'moon',series:'参与记录',now:'',local:true}}
initGuests()
