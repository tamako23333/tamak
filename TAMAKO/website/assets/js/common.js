const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q))
function esc(t){return String(t).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]))}
const paths={same:'M12 21S2 15 2 8.5C2 2.6 9 1 12 6C15 1 22 2.6 22 8.5Q22 15 12 21Z',arrow:'M4 12H20M13 5l7 7-7 7',link:'M5 19L19 5M7 5H19V17',search:'M17 17l5 5M19 10.6A8.2 8.2 0 1 1 2.6 10.6A8.2 8.2 0 1 1 19 10.6Z',mark:'M6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-7-4.6L5 21V4.5A1.5 1.5 0 0 1 6.5 3Z',plus:'M5 12H19M12 5V19',x:'M5 5L19 19M19 5L5 19',pen:'M15 5L19 9M4 16L3 21L8 20L21 7Q23 5 20 3Q18 1 16 3Z',download:'M4 17v4h16v-4M12 3v13M7 11l5 5 5-5'}
const ic=(k,n=20)=>'<svg viewBox="0 0 24 24" width="'+n+'" height="'+n+'" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
$$('[data-i]').forEach(i=>i.innerHTML=ic(i.dataset.i,19))

let data={picks:[],notes:[]},view='discover',filter=-1,back=null,isSecure=true,tm
const key='tamako.creators.2'
try{Object.assign(data,JSON.parse(localStorage.getItem(key)||'{}'))}catch{isSecure=false}
function persist(){if(online.on)return;try{localStorage.setItem(key,JSON.stringify({...data,notes:data.notes.filter(n=>!n.user)}));isSecure=true}catch{isSecure=false}}
const sheet=$('#sheet'),body=$('#body'),query=$('#query'),toast=$('#toast')
function notify(s){
 clearTimeout(tm);(sheet.open?sheet:document.body).appendChild(toast)
 toast.innerText=s;toast.classList.add('show');tm=setTimeout(()=>toast.classList.remove('show'),2300)
}
function meta(w){
 return '<div class="meta"><span class="status t'+w.type+'">'+types[w.type]+'</span><span class="tags">'+esc(w.tags)+'</span></div>'
}
function mark(w){
 const l=data.picks.includes(w.id)
 return '<button class="bookmark '+(l?'on':'')+'" aria-pressed="'+l+'" aria-label="'+(l?'取消收藏':'收藏')+' · '+esc(w.name)+'" data-like="'+w.id+'">'+ic('mark')+'</button>'
}
function pop(html,cls=''){
 sheet.className=cls;body.innerHTML='<button class="close" data-act="close" aria-label="关闭">'+ic('x')+'</button>'+html
 sheet.setAttribute('aria-labelledby','dTitle')
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0;$('#dTitle').tabIndex=-1;$('#dTitle').focus({preventScroll:true})
}
function rules(inForm=false){
 pop('<div class="plain"><div class="kicker">TAMAKO　/　社区约定</div><h2 id="dTitle">今天，只为喜欢的事花时间。</h2><p>一张拍下麻烦的照片，一句刚冒出来的「要是能……」，都能是起点。做出东西后，也请说说别人该怎么试。</p><div class="item"><h3>你的创造，随时带走</h3><p>在个人主页可以下载自己的发布、媒体、讨论记录和愿意留下名片的关注者资料。公开回应会随提问者的私人存档导出，请勿在讨论里填写隐私信息。请尊重每位参与者的署名，转载他人内容前先取得同意。</p></div><div class="item"><h3>如果一起做的东西赚到了钱</h3><p>请让提出问题、参与制作和试用的人一起商量署名、成本和收益怎么分，在开始收费前写下来。内测期间，TAMAKO 不抽成，暂不代收或自动分账。</p></div><p class="quote">我们想给好奇心留块地方。下面这些内容，请留在别处。</p>'+principles.map(([h,n,y])=>'<div class="item"><h3>'+h+'</h3><p>'+n+'</p><p>'+y+'</p></div>').join('')+'<p class="quote">如果没人催、没人打分、也不用拿它证明什么，你还想继续折腾它吗？</p><p>我们看分享的内容和邀请别人做的事。职业、学历、收入，甚至创作工具，都不会替你回答这个问题。</p><div class="buttons"><button class="cta" data-act="'+(inForm?'back':'close')+'">'+(inForm?'继续写':'知道啦')+'</button></div></div>')
}
