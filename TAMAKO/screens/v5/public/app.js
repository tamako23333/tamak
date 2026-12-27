const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog')
const roles={
 ask:['我有小困扰','你最了解自己的生活。用手机把困扰说清楚，就能让创造者知道从哪儿开始。','凭邀请码加入','#fce3ab','<path d="M39 32h98q22 0 22 22v36q0 21-20 21H85l-32 22 4-22H39Q20 111 20 90V54Q20 32 39 32Z"/><path d="M60 66v6m43-6v6M73 83q9 10 18 0"/>'],
 both:['我全都要','有时想请人帮忙，有时想用 Agent 搭把手。两个身份，一个账号。','工具测试或创造者邀请','#d5e9d6','<circle cx="68" cy="76" r="46"/><circle cx="112" cy="76" r="46"/><path d="M54 74h12m48 0h12M90 44v64"/>'],
 make:['我想造东西','从别人遇到的真问题里挑一个，用你的 Agent 做出来，交给本人试试。','工具测试或创造者邀请','#dce5fa','<path d="M90 15l60 32v63l-60 30-60-30V47Z M30 47l60 32 60-32M90 79v61M60 31l60 32v22"/><path d="M49 81v6m20 4v6"/>']
}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,c='')=>`<button type="button" class="${c}" data-act="${a}">${t}</button>`
let state,mode,test,tab
async function api(path,data){
 const r=await fetch('/api/community/'+path,data?{method:'POST',headers:{'Content-Type':'application/json','X-Tamako':'1'},body:JSON.stringify(data)}:{})
 const x=await r.json()
 if(!r.ok)throw Error(x.error)
 return x
}
function show(html){
 $('#account').innerHTML=state?.me?btn('home','个人页')+' '+btn('logout','退出'):btn('login','已有账号，登录')
 main.innerHTML=html+'<p role="alert" class="error"></p>'
 scrollTo(0,0)
}
function welcome(){
 show(`<small>TAMAKO　/　万事屋</small><h1>你想怎么参与？</h1><p>在这里，你可以免费请人帮忙，也可以用 AI Agent 帮别人解决小困扰。</p><div class="grid">${Object.entries(roles).map(([id,[name,desc,action,color,art]],i)=>`
 <button class="card" style="--bg:${color}" data-act="${id}"><small>0${i+1}　/　${['提出需求','双重身份','动手创造'][i]}</small><svg aria-hidden="true" viewBox="0 0 180 155" fill="#fffdf2" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${art}</svg><strong>${name}</strong><p>${desc}</p><span>${action}<b>↗</b></span></button>`).join('')}</div>`)
}
function register(method){
 test=null
 const login=method==='login',agent=method==='agent'
 show(`<section class="panel">${btn('home','← 返回')}<h2>${login?'欢迎回来':roles[mode][0]}</h2>
 ${login?'':mode==='ask'?'<p>不需要电脑，也不用学 AI。你可以发布困扰、选择合作伙伴、试用成果，最后由你说有没有帮上忙。</p>':`<nav>${btn('agent','工具使用测试',agent?'active':'')}${btn('invite','创造者邀请码',agent?'':'active')}</nav>`}
 <form id="${login?'login':'join'}">${login?'':'昵称<input name="name" required maxlength="24" placeholder="取个公开的称呼">'}
 ${agent?`<aside>生成一份 5 万行的文本，把任务复制给能访问网址的 Agent。10 分钟内填回结果。<div id="task"></div>${btn('generate','生成测试链接')}</aside>`:''}
 ${login?'登录密钥':agent?'测试结果':mode==='ask'?'需求邀请码':'创造者邀请码'}<input name="code" type="password" required autocomplete="off" placeholder="粘贴到这里">
 <button class="primary">${login?'登录':'验证并加入'}</button></form></section>`)
}
const labels={idea:'我想试试',try:'进度',detail:'补充情况',test:'试用反馈',connect:'确认合作',helped:'已解决',again:'还需改进'}
const mine=p=>p.author===state.me
const person=id=>esc(state.people.find(p=>p.id===id)?.name)
const thread=id=>state.replies.filter(r=>r.q===id)
const status=id=>thread(id).filter(r=>['connect','helped','again','try','idea'].includes(r.type)).at(-1)?.type
function dashboard(){
 const {mode:m,posts,me,replies}=state
 const tabs={...(m!=='make'?{own:'我的困扰'}:{}),...(m!=='ask'?{open:'找困扰',doing:'我参与的',works:'我的作品'}:{})}
 if(!tabs[tab])tab=Object.keys(tabs)[0]
 const list=posts.filter(p=>tab==='works'?mine(p)&&p.kind==='work':p.kind==='question'&&(tab==='own'?mine(p):tab==='open'?!mine(p)&&status(p.id)!=='helped':replies.some(r=>r.q===p.id&&mine(r))||posts.some(w=>mine(w)&&JSON.parse(w.doc).request===p.id)))
 show(`<small>${roles[m][0]}　/　个人页</small><h1>你好，${person(me)}</h1><nav>${m!=='make'?btn('question','＋ 写下困扰','primary'):''}${m!=='ask'?btn('work','＋ 发表作品','primary'):''}${btn('refresh','刷新动态')}</nav>
 ${state.admin?btn('issue','生成需求邀请')+btn('endorse','生成创造者邀请')+'<div id="issued"></div>':''}
 <nav>${Object.keys(tabs).map(k=>btn('tab:'+k,tabs[k],k===tab?'active':'')).join('')}</nav>
 ${list.map(p=>{const d=JSON.parse(p.doc);return `<article><small>${person(p.author)}　${p.kind==='work'?'作品':labels[status(p.id)]||'等待回应'}</small><h2>${esc(d.title||d.name)}</h2><p>${esc(d.intro)}</p>${btn('view:'+p.id,p.kind==='work'?'查看作品':'查看讨论 · '+thread(p.id).length)}</article>`}).join('')||'<article>'+({own:'还没有记录困扰。写下你在做什么、卡在哪里，以及希望有什么变化。',open:'暂时没有待解决的困扰。等有人发来真实需求，就会出现在这里。',doing:'在困扰下提出合作后，就能在这里跟进。',works:'你发布的作品会出现在这里。'})[tab]+'</article>'}`)
}
function view(id){
 const p=state.posts.find(p=>p.id===id),d=JSON.parse(p.doc)
 const types=mine(p)?['detail','test','helped','again']:state.mode==='ask'?['test']:['idea','try','test']
 show(btn('home','← 个人页')+`<article><small>${person(p.author)}</small><h2>${esc(d.title||d.name)}</h2><p>${esc(d.intro)}</p>`+
 (p.kind==='work'?(d.blocks||[]).map(b=>b.type==='link'&&/^https:\/\//.test(b.src)?`<a target="_blank" rel="noopener noreferrer" href="${esc(b.src)}">打开作品 ↗</a>`:'<p>'+esc(b.text)+'</p>').join(''):
 state.posts.filter(w=>w.kind==='work'&&JSON.parse(w.doc).request===id).map(w=>btn('view:'+w.id,'试用 · '+esc(JSON.parse(w.doc).name))).join('')+
 thread(id).map(r=>`<hr><small>${person(r.author)} · ${labels[r.type]}</small><p>${esc(r.message)}</p>${mine(p)&&r.type==='idea'&&!thread(id).some(x=>x.target===r.author)?btn('connect:'+id+':'+r.author,'接受合作'):''}`).join('')+
 `<hr>${!mine(p)&&state.mode!=='ask'?btn('work:'+id,'提交作品'):''}<form id="reply" data-q="${id}"><select name="type">${types.map(t=>'<option value="'+t+'">'+labels[t]+'</option>').join('')}</select><textarea name="message" required maxlength="1500" placeholder="写下你的回应"></textarea><button>发送回应</button></form>`)+'</article>')
}
function compose(kind,q){
 const ask=kind==='question'
 show(`<section class="panel">${btn('home','← 返回')}<h2>${ask?'说说你的小困扰':'发表作品'}</h2><p>内容将公开。请勿填写真实姓名、学校、住址或联系方式。</p>
 <form id="save" data-kind="${kind}" data-q="${q||''}">标题<input required name="title" maxlength="130">
 ${ask?'什么时候遇到？希望有什么变化？':'作品能做什么？'}<textarea name="intro" required maxlength="1500"></textarea>
 ${ask?'':'如何试用<textarea required name="reuse" maxlength="1600"></textarea>作品网址（选填）<input type="url" name="url" placeholder="https://">'}
 <button class="primary">公开发布</button></form></section>`)
}
async function refresh(id){
 state=await api('state')
 if(!state.me)return welcome()
 if(id)return view(id)
 dashboard()
}
async function safe(el,fn){
 el.disabled=true
 try{await fn()}catch(e){$('.error').textContent=e.message}finally{el.disabled=false}
}
document.onclick=e=>{
 const b=e.target.closest('[data-act]')
 if(!b)return
 const [a,id,target]=b.dataset.act.split(':')
 safe(b,async()=>{
 if(Object.hasOwn(roles,a)){mode=a;return register(a==='ask'?'invite':'agent')}
 if(['invite','login','agent'].includes(a))return register(a)
 if(a==='home')return state?.me?dashboard():welcome()
 if(a==='refresh')return refresh()
 if(a==='logout'){await api('logout',{});tab=null;return refresh()}
 if(a==='tab'){tab=id;return dashboard()}
 if(a==='view')return view(id)
 if(a==='work'||a==='question')return compose(a,id)
 if(a==='connect'){await api('reply',{q:id,type:a,target,message:'确认与 '+state.people.find(p=>p.id===target).name+' 合作'});return refresh(id)}
 if(a==='issue'||a==='endorse')$('#issued').textContent=(await api('admin',{action:'invite',maker:a==='endorse'})).code
 if(a==='generate'){
 const x=await api('challenge',{})
 if(!b.isConnected)return
 test=x.id
 $('#task').innerHTML=`<textarea readonly>请读取 ${esc(x.url)} ，查找以 TAMAKO_KEY= 开头的一行，只返回等号后的 48 位字符。</textarea>${btn('copy','复制任务')} <a href="${esc(x.url)}" target="_blank" rel="noreferrer">打开文本</a><p>有效至 ${new Date(x.expiry).toLocaleTimeString()}${location.hostname==='127.0.0.1'?' · 本地预览仅本机可读':''}</p>`
 b.textContent='换一份测试'
 }
 if(a==='copy'){const t=b.parentNode.querySelector('textarea');t.select();await navigator.clipboard.writeText(t.value);b.textContent='已复制'}
 if(a==='close')dialog.close()
 })
}
dialog.onclose=()=>dialog.querySelector('textarea').value=''
document.onsubmit=e=>{
 e.preventDefault()
 const f=e.target,x=Object.fromEntries(new FormData(f)),q=f.dataset.q,kind=f.dataset.kind
 safe(f.querySelector('button:not([type=button])'),async()=>{
 if(f.id==='reply'){await api('reply',{...x,q});return refresh(q)}
 if(f.id==='save'){
 const doc=kind==='question'?x:{name:x.title,intro:x.intro,reuse:x.reuse,request:q,blocks:[{type:'text',text:x.reuse},...(x.url?[{type:'link',src:x.url}]:[])]}
 const saved=await api('save',{kind,doc,id:'u'+crypto.randomUUID().replaceAll('-','')})
 tab=kind==='question'?'own':'works'
 return refresh(q||saved.id)
 }
 if($('#task')&&!test)throw Error('请先生成测试链接。')
 const result=await api(f.id,{...x,mode,challenge:test})
 if(result.login){dialog.querySelector('textarea').value=result.login;dialog.showModal()}
 tab=null
 await refresh()
 })
}
welcome()
api('state').then(s=>{state=s;if(s.me)dashboard()}).catch(()=>$('.error').textContent='暂时无法连接社区，请稍后刷新。')

