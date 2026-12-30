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

const rssURL=id=>location.origin+service+'rss/'+id
const authorURL=id=>location.origin+'/#person/'+id
const taleURL=(id,q)=>location.origin+'/#'+(q?'q/':'work/')+id
function portableProfile(id){
 const m=members[id]
 if(!m?.community||!$('.pInfo'))return
 const ext=(url,title)=>'<a class="under" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+title+' ↗</a>'
 const page=m.homepage?ext(m.homepage,'独立主页'):''
 const feed=m.feed?ext(m.feed,'独立站订阅'):''
 $('.pInfo').insertAdjacentHTML('beforeend','<div class="takeMe">'+page+feed+'<button class="under" id="rssLink">复制 RSS 地址</button></div>')
 $('#rssLink').onclick=()=>copyValue(rssURL(id))
 if(id===online.me){
   $('.profileAct').insertAdjacentHTML('beforeend','<button class="secondary" id="takeHome">带走我的数据</button>')
   $('#takeHome').onclick=transferPage
 }
}
function followChoice(id){
 if(!memberOnly())return
 const yes=!(data.following||[]).includes(id)
 const perform=(card=false)=>communityReaction('follow',id,yes,()=>{
    if(sheet.open)sheet.close()
    follow(id,true)
 },card)
 if(!yes||!members[id]?.community)return perform()
 pop('<div class="plain cloudBox"><h2 id="dTitle">关注 '+esc(members[id].name)+'</h2><p>私下关注，只有你知道。也可以给对方留一张名片，方便以后在别处重逢。</p><p>名片包含昵称、公开主页和订阅地址。邮箱需在「账号设置 → 邮箱与分享」中单独授权。对方可以下载保存。取消关注会停止后续分享，已经下载的副本无法收回。</p><div class="buttons"><button class="cta" id="quiet">私下关注</button><button class="secondary" id="leaveCard">关注并留名片</button></div></div>')
 $('#quiet').onclick=()=>perform()
 $('#leaveCard').onclick=()=>perform(true)
}
function transferPage(){
 pop('<div class="plain cloudBox"><div class="kicker">TAMAKO　/　我的行李</div><h2 id="dTitle">以后在哪儿写，都由你决定。</h2><p>下载一份 ZIP，解压后打开 site 里的 index.html，就能离线看自己的提问和作品。只上传 site 文件夹，就可以放到自己的域名。</p><h3>给自己的存档</h3><p>private 里有公开内容的原始数据、自己写的回应、问题下的公开讨论和协作出处、关注与收藏、粉丝人数和主动留给你的名片。有合作提议被回应或作品关联的问题，还会附上共创记录和收益讨论提纲。OPML 文件可导入阅读器继续订阅。</p><p>只带走已发布的媒体版本。草稿、已撤回或下架的内容、登录密钥不在包内。别人的评论和名片只供自己留存。下载不会删除账号。</p><label><input type="checkbox" id="exportEmail"> 包含关注者授权的邮箱（仅存入 private）</label><div class="buttons"><button id="goZip"  class="cta">下载我的行李</button><button class="under" data-act="close">再逛一会</button></div><div id="packStatus" role="status"></div></div>')
 const line=$('#packStatus')
 $('#goZip').onclick=e=>action(e.currentTarget,async()=>{
   try{await exportArchive(s=>line.textContent=s)}
   catch(err){line.textContent='未能完成打包。'+err.message}
 })
}
function standalone(m,posts,paths){
 const e=esc,str=t=>t?'<p>'+e(t)+'</p>':''
 const src=url=>e(paths[url]?.slice(5)||'')
 const figure=x=>{
    const caption=x.caption?'<figcaption>'+e(x.caption)+'</figcaption>':''
    let html=''
    if(x.type==='heading')return '<h3>'+e(x.text)+'</h3>'
    if(x.type==='link')return '<p><a href="'+e(x.src)+'" rel="noreferrer">'+e(x.text||x.src)+'</a></p>'
    if(x.type==='quote')return '<blockquote>'+e(x.text)+'</blockquote>'
    if(x.type==='image')html='<img loading="lazy" src="'+src(x.src)+'" alt="'+e(x.caption||'')+'">'
    else if(x.type==='video')html='<video controls playsinline preload="metadata" '+(x.poster?'poster="'+src(x.poster)+'"':'')+' src="'+src(x.src)+'"></video>'
    else if(x.type==='audio')html='<audio controls src="'+src(x.src)+'"></audio>'
    else if(x.type==='html'){
      const page='<meta charset="UTF-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; font-src data:; form-action \'none\'; base-uri \'none\'">'+x.text
      html='<iframe sandbox="" loading="lazy" referrerpolicy="no-referrer" title="作品内页" srcdoc="'+e(page)+'"></iframe>'
    }else return str(x.text)
    return '<figure>'+html+caption+(x.note?str(x.at+' s · '+x.note):'')+'</figure>'
 }
 const own=new Set(posts.map(r=>r.id))
 const section=r=>{
    const d=r.doc,q=r.kind==='question'
    const link=d.request||d.parent
    const back=link?'<a rel="noreferrer" href="'+(own.has(link)?'#'+link:taleURL(link,!!d.request))+'">'+(d.request?'最初的问题':'灵感来源')+' ↗</a>':''
    return '<article id="'+r.id+'"><small>'+(q?'问题':'创作')+'　/　'+new Date(r.created).toISOString().slice(0,10)+'</small><h2>'+e(d.title||d.name)+'</h2>'+str(d.intro)+(d.cover?figure({type:'image',src:d.cover}):'')+(d.media||d.blocks).map(figure).join('')+(d.tips||[]).map(str).join('')+str(d.reuse)+back+'</article>'
 }
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>'+e(m.name)+'</title><style>body{background:#faf9f4;color:#25244c;margin:auto;max-width:48rem;padding:6vw;font:17px/1.8 system-ui;overflow-wrap:anywhere}header{border-top:9px solid #ffce32}h1,h2{line-height:1.3}h1{font-size:clamp(36px,7vw,68px)}h2{font-size:clamp(23px,4vw,36px);margin:.5em 0}p,blockquote{white-space:pre-wrap}small,figcaption{color:#626078}a{color:#484dbc}article{margin:48px 0;border-top:1px solid #d9d7ce;padding-top:38px}figure{margin:24px 0}img,video,audio,iframe{width:100%;border:none;border-radius:14px}iframe{height:70vh;background:white}blockquote{border-left:6px solid #ffd23d;margin:1em 0;padding-left:1em}</style><header><h1>'+e(m.name)+'</h1>'+str(m.bio)+(m.homepage?'<a href="'+e(m.homepage)+'">'+e(m.homepage)+'</a>':'')+'</header><main>'+posts.map(section).join('')+'</main></html>'
}


async function exportArchive(status){
 status('整理你的发布和讨论…')
 const zip=portableZip(),me=online.me
 const [x,f]=await Promise.all([api('state'),api('transfer',{})])
 if(!me||me!==x.me||me!==f.me)throw Error('登录状态已变化，请刷新。')
 const people=new Map(x.people.map(p=>[p.id,p]))
 const personCard=id=>{
   const m=people.get(id)||members[id]
   return {id,name:m?.name||'',profile:authorURL(id),homepage:m?.homepage||'',feed:m?.feed||(people.has(id)?rssURL(id):'')}
 }
 const profile=people.get(me),own=x.posts.filter(r=>r.author===me).map(r=>({...r,doc:JSON.parse(r.doc)}))
 const mine=new Set(own.filter(r=>r.kind==='question').map(v=>v.id))
 const related=new Set([...mine,...own.map(r=>r.doc.request),...f.comments.map(c=>c.q)].filter(Boolean))
 const originals=x.replies.filter(r=>mine.has(r.q)&&r.author!==me).map(r=>({...r,attribution:personCard(r.author)}))
 const threads=Array.from(related,q=>{
    const a=x.posts.find(r=>r.id===q),d=getQ(q),author=a?.author||d?.by
    const linked=x.replies.filter(r=>r.q===q&&r.type==='connect'&&r.author===author).map(r=>({partner:personCard(r.target),at:r.stamp,reply:r.id}))
    return {id:q,title:a?JSON.parse(a.doc).title:d?.title||'',source:taleURL(q,true),proposedBy:author?personCard(author):null,also:x.totals.find(n=>n.target===q)?.total||0,linked,
      attempts:x.posts.filter(r=>r.kind==='work').map(r=>({...r,doc:JSON.parse(r.doc)})).filter(r=>r.doc.request===q).map(r=>({id:r.id,title:r.doc.name,source:taleURL(r.id,false),author:personCard(r.author),created:r.created}))}
 })
 const rel=kind=>x.reactions.filter(r=>r.kind===kind).map(r=>r.target)
 const following=rel('follow').map(i=>({...personCard(i),sharedCard:rel('card').includes(i)}))
 const bookmarks=rel('pick').map(i=>({id:i,title:findWork(i)?.name||'',url:taleURL(i,false)}))
 const files=new Set(),paths={}
 for(const r of own){
    const d=r.doc
    if(d.cover)files.add(d.cover)
    for(const m of d.media||d.blocks){
      if(m.src&&m.type!=='link')files.add(m.src)
      if(m.poster)files.add(m.poster)
    }
 }
 const types={'image/jpeg':'jpg','audio/mpeg':'mp3','audio/mp4':'m4a'}
 let count=0
 for(const url of files){
    status('正在打包媒体 '+(++count)+' / '+files.size)
    if(!/^\/api\/community\/media\/u[a-f0-9]{32}$|^tamako\/run\.(webp|webm)$/.test(url))throw Error('未知媒体来源。')
    const result=await fetch(url,{redirect:'error',cache:'no-store'})
    const type=result.headers.get('content-type')?.split(';')[0]
    if(!result.ok||! /^(image|video|audio)\/[a-z0-9]+$/.test(type))throw Error('有附件暂时无法读取，请刷新后再试。')
    const path='site/media/'+String(count).padStart(3,'0')+'.'+(types[type]||type.split('/')[1])
    paths[url]=path
    zip.add(path,new Uint8Array(await result.arrayBuffer()))
 }
 const obj={format:'tamako-1',time:new Date().toISOString(),source:location.origin,profile,posts:own,files:paths,comments:f.comments,received:originals,threads,bookmarks,also:rel('also'),following,followers:{count:f.count,cards:f.cards.map(v=>personCard(v.id))}}
 if($('#exportEmail')?.checked){
   const addresses=await api('mail-contacts',{})
   if(addresses.me!==me)throw Error('请重新登录。')
   obj.followers.contacts=addresses.contacts
 }
 zip.add('private/archive.json',JSON.stringify(obj,null,2))
 for(const thread of threads){
   if(!thread.linked.length&&!thread.attempts.length)continue
   const label=v=>v?(v.name||'未显示昵称').replace(/[\r\n]+/g,' ')+'  '+v.profile:'暂无公开资料'
   const lines=['TAMAKO · 共创记录与讨论草稿',obj.time,'','这个文件供参与者核对。记录来自导出时可见的公开讨论，不能代替任何人的同意。','',
     '原问题　'+thread.title.replace(/[\r\n]+/g,' '),thread.source,'提问者　'+label(thread.proposedBy),'',
     '提问者回应过的合作提议',...thread.linked.map(l=>new Date(l.at).toISOString()+'　'+label(l.partner)),'',
     '围绕问题公开的尝试',...thread.attempts.map(r=>r.title.replace(/[\r\n]+/g,' ')+'　'+r.source+'\r\n创作者　'+label(r.author)),'',
     '一起核对后再填写','还需要请哪些人参与讨论？比如补充了关键线索、做过试用的人。','每个人希望怎样署名？各自贡献的内容可以用在哪里？',
     '收入从哪里来？哪些成本可先扣除？凭证由谁保管？','给每位参与者的回报如何计算？怎样查看收入明细，何时结算？',
     '如果有人退出，原有成果、后续收入和新版本怎样处理？','各方确认的版本、日期和记录存在哪里？']
   zip.add('private/projects/'+thread.id+'.txt',lines.join('\r\n'))
 }
 zip.add('private/following.opml','<?xml version="1.0" encoding="UTF-8"?><opml version="2.0"><head><title>我的订阅</title></head><body>'+following.filter(v=>v.feed).map(v=>'<outline type="rss" text="'+esc(v.name)+'" xmlUrl="'+esc(v.feed)+'" htmlUrl="'+esc(v.homepage||v.profile)+'"/>').join('')+'</body></opml>')
 zip.add('site/index.html',standalone(profile,own,paths))
 zip.add('README.txt','TAMAKO · '+obj.time+'\r\n解压后打开 site/index.html。只部署 site 目录即可发布自己的独立主页，保留 media 子目录。网页是静态快照，不会自动同步。请勿公开 private 目录。\r\nprivate/archive.json 使用 UTF-8。posts 是自己公开的问题和作品，files 把原始媒体 URL 映射为包内路径。comments 是本人尚未撤回或被下架的回应，received 是自己问题下其他人的公开评论，threads 记录提问和创作出处。其他人的署名、评论和名片请仅供个人留存。时间戳为毫秒。following.opml 可导入 RSS 阅读器。\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(zip.finish());a.download='TAMAKO-'+obj.time.slice(0,10)+'.zip';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 status('已打包 '+own.length+' 条发布、'+count+' 个媒体文件。请在下载目录查看。')
}
