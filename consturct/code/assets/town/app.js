const photos=["/trip/images/dl-xinghai.jpg", "/tamako/album.webp", "/tamako/midnight.webp", "/trip/images/cc-jingyuetan.jpg", "/tamako/dusk.webp", "/tamako/bird.webp", "/tamako/window.webp", "/tamako/vase.webp", "/trip/images/hrb-zaoshi.jpg", "/trip/images/cbs-mojie.jpg", "/tamako/tamako.svg", "/tamako/run.webm", "/tamako/dusk.webm"]
const users=['七点三分','桃子汽水','南风慢一拍','阿沅','林间电波','大米']
const bios=['周末带爸爸沿海边散步，走得越来越慢。','我在给家里三个抽屉的旧东西编目录。','带娃出门，经常走到半路发现路断了。','家有一只每天凌晨三点准时上班的猫。','收集窗外的声音，会一点硬件。','做小网页，最爱把它们拿给爸妈试。']
const groups=['带爸妈出门','旧物和记忆','城里散步','和小动物住','异地生活']
const data=[
[0,0,'海边这段路，能不能每走两百米就有个歇脚的地方？','我爸能走二十分钟，但得中途坐一会儿。我在地图上找得到厕所，找不到椅子。','我周日去走一遍，把能坐的台阶也拍下来。','带靠背的椅子，跟石头台阶得分开标。','海边歇脚地图',2],
[1,1,'翻拍了 327 张老照片，背面的字全乱了','我姑姑习惯在照片背面写人名。有一张只写了「二姐」，家里三个二姐都说是自己。','先别做识别。试试拍完正面自动提示拍背面？','给姑姑试了，她横着翻手机。能把翻面方向也改成横向吗？','能翻面的相册',5],
[3,3,'只有一块隔音垫。昨晚这声咚，垫子该铺哪？','楼下说三点听到一声闷响。我一开门，猫已经趴在沙发上了。不想装监控，画了段小动画还原一下。','第 3 秒从沙发落地的那一下，先往外挪半米试试。','昨晚挪过去了，第一声小了。跑过走廊还是听得见。','橘子的夜间路线',4],
[2,2,'下午四点，湖边哪一侧还有树荫？','婴儿车上那片小遮阳篷，一到拐弯就不管用了。手里的这张图是好多年前拍的。','我下班走西岸，明天四点可以拍同一段路。','我星期六带着推车走东岸，两边对照。','树荫散步图',0],
[4,4,'我和姐姐，各拍了同一分钟的天','姐姐搬到西边以后，我们下班时看到的天空差得太远。想拼在一张图里，留一点当天的声音。','拼了一张小样，点左半边就听你那边的声音。','她在公交车上试了。能默认静音吗？','两地的黄昏',3],
[4,3,'我爸听不见高频鸟鸣了，能画给他看吗？','他以前隔着窗就知道是谁来了。我还有他录的十二种叫声。','我拿两段录音画了频谱，你看哪种更好分？','他说能看出长短，但还想知道声音从哪边来。','给鸟鸣上色',5],
[3,4,'奶奶说，她想看一场老屋窗外的雨','家里剩下一段四十秒的录像，和一台闲置平板。想让她推开屏幕上的窗，就看到这场雨。','做了扇可以用手指推开的窗。','她会推开了，但一直问我，雨怎么停不下来。','一扇旧窗',1],
[2,1,'孩子想把走过的山路带回家，纸能折出来吗？','手上有沿途的海拔和几张照片，家里只有打印机。','我按每一百米画了一条等高线，给你一张剪纸样。','第二层的转弯和孩子记的一样。','纸上的山路',0],
[1,2,'早市上卖豆腐的阿姨，周三一般在哪个路口？','流动摊位的地址在地图上标不准。想让邻居路过的时候能留个记号。','我试着画了一张按星期翻的街区图。','今天去晚了，最好再记上收摊时间。','星期三早市',2],
[0,0,'这棵树前面，轮椅能一直推到水边吗？','照片很美，只是不知道最后那段小路有没有台阶。','我在旁边住，周末去拍沿路的坡。','还想知道积雪之后哪段路会封。','冬日无障碍路线',3]]

users.push('我');bios.push('社区成员');groups.push('其他奇想')

const $=s=>document.querySelector(s),main=$('main'),d=$('dialog'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let state={works:[],ideas:[],comments:{},joined:[],stars:[]},galleryDB,all=[],section=0,sea=false,dx=0,dy=0
function pop(title,html){d.innerHTML='<div class="flex"><h3 class="grow">'+title+'</h3><button aria-label="关闭" onclick="d.close()" style="font-size:22px">×</button></div><hr>'+html;d.showModal();d.scrollTop=0}
d.onclick=e=>{if(!d.querySelector("#personalKey")&&e.target===d&& (e.clientX<d.getBoundingClientRect().left||e.clientX>d.getBoundingClientRect().right))d.close()}
function home(n=0){sea=false;section=n;let labels=['全部作品','我的收藏','我的作品'],list=state.works.map((w,i)=>(n===2&&!w.mine)||n===1&&!state.stars.includes(i)?'':'<button class="work" onclick="work('+i+')"><img src="'+w.pic+'"><strong>'+esc(w.title)+'</strong>'+esc(w.desc)+'</button>').reverse().join('')
main.innerHTML=`<header><img src="${photos[10]}"><b class="grow">作品展厅</b><button class="mobile" onclick="home(section===1?0:1)">${n===1?'全部':'收藏'}</button><button onclick="enter()">街区情报板 ↗</button><button class="btn wide" onclick="upload()">＋ 上传作品</button></header>
${statusBar()}<div class="layout"><div class="side"><small>展厅</small>${labels.map((s,i)=>'<button class="'+(i===n?'active':'')+'" onclick="home('+i+')"><i>'+['▦','☆','◎'][i]+'</i>'+s+'</button>').join('')}<hr><small>探索</small><button onclick="enter()"><i>≋</i>街区情报板</button></div>
<section class="box"><div class="flex"><b class="grow">${labels[n]}</b><small>${n===1?state.stars.length:n===2?state.works.filter(w=>w.mine).length:state.works.length} 件作品</small><button class="mobile name" onclick="upload()">＋ 上传</button></div><hr>${list||`<div class="empty"><svg viewBox="0 0 180 115" fill="none" stroke="#33504d" stroke-width="2"><ellipse cx="90" cy="102" rx="70" ry="5" fill="#eef3ef" stroke="none"/><path d="M46 87L38 21 119 12 128 83Z" fill="#c5dfd4"/><rect x="55" y="28" width="86" height="66" rx="4" fill="white"/><path d="M55 81L80 55 99 74 110 62 141 86"/><circle cx="115" cy="45" r="8" fill="#ffd242"/><path d="M21 44H35M28 37V51M145 15H159M152 8V22"/></svg><h3>${n===1?'还没有收藏':'展厅还空着'}</h3><p class="muted">${n===1?'喜欢的作品可以留在这里。':'第一件作品，会从哪个想法里长出来？'}</p><button class="name" onclick="${n===1?'home()':'upload()'}">${n===1?'回到全部作品':'上传第一件作品'} →</button></div>`}</section>
<aside><button onclick="enter()" class="portal"><canvas></canvas><div><b>进入街区情报板 <span>↗</span></b><p>逛悬赏、找线索，看看大家在聊什么。</p></div></button><p class="wide muted" style="margin-top:18px">展厅只放作品。想找人一起试试，或是跟作者聊聊，去街区见。</p>${travelButton()}</aside></div>`
paint($('canvas'),'gate')}
function upload(){if(!cloud.me)return account();pop('上传作品',`<form><input required maxlength="48" placeholder="作品名" name="title"><label>封面图片<input required type="file" accept="image/*" name="pic"></label><textarea name="desc" placeholder="介绍一下你的作品"></textarea><select name="origin"><option value="">暂不关联想法</option>${all.map((a,i)=>'<option value="'+i+'">'+esc(a[2])+'</option>')}</select><small>作品将公开发布到云端，封面压缩后限 480 KB。</small><button class="btn">放入展厅</button></form>`);$('form').onsubmit=async e=>{e.preventDefault();let v=new FormData(e.target),f=v.get('pic');try{let img=await createImageBitmap(f),c=document.createElement('canvas');c.width=Math.min(1100,img.width);c.height=c.width*img.height/img.width;c.getContext('2d').drawImage(img,0,0,c.width,c.height);await act(()=>publishWork(v,c))}catch{alert('请选择可读取的图片')}}}
function work(i){let w=state.works[i];pop('作品展厅',`<img class="cover" src="${w.pic}"><h2>${esc(w.title)}</h2><p>${esc(w.desc)}</p><p>${users[w.u]} · <a href="/community#work/${w.id}">查看完整作品 ↗</a> ${manageContent(w.id,w.mine)}</p><button onclick="galleryToggle('stars',${i})">${state.stars.includes(i)?'★ 已收藏':'☆ 收藏'}</button><hr><button class="portal" onclick="enter(${w.origin})"><canvas></canvas><div><b>${w.origin===''?'进入街区情报板':'回到最初的问题'} ↗</b><p>${w.origin===''?'看看街区里的新发现':esc(all[w.origin][2])}</p></div></button>`);paint($('dialog canvas'),'gate')}
function galleryToggle(k,i){act(async()=>{const l=state[k],enabled=!l.includes(i);await callTown('react',{kind:'pick',target:state.works[i].id,enabled});if(enabled)l.push(i);else l.splice(l.indexOf(i),1);home(section);work(i)})}
function paint(c,type,finish){
let ctx=c.getContext('2d'),start=performance.now(),gate=type==='gate',warp=type==='warp',seed=42,r=()=>((seed=seed*16807%2147483647)/2147483647),dots=Array.from({length:gate?1100:1650},()=>[r(),r(),r(),r()])
function draw(now){
if(!c.isConnected||c.closest('dialog:not([open])'))return
let w=c.clientWidth,h=c.clientHeight,t=(now-start)/1000,k=Math.min(t/1.48,1),z=Math.min(devicePixelRatio,1.6)
if(c.width!==Math.floor(w*z)||c.height!==Math.floor(h*z)){c.width=w*z;c.height=h*z;ctx.scale(z,z)}
let x=gate&&w>h?w*.79:w*.5,y=gate?(w>h?h*.5:h*.39):h*.5,R=Math.min(w,h)*(gate?.32:.47)
function glow(a,b,size,color){let g=ctx.createRadialGradient(a,b,0,a,b,size);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(a-size,b-size,size*2,size*2)}
ctx.globalCompositeOperation='source-over';ctx.fillStyle='#020e21';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter'
glow(x,y,R*2.4,'#084166')
if(gate||warp){
let radius=R*(warp?.29+3*k**4:1)
glow(x,y,radius*1.38,'#2660aa')
for(let j=0;j<48;j++){ctx.beginPath();for(let m=0;m<=120;m++){let a=m*Math.PI/60,l=radius*(.84+j*.006+.098*Math.sin(3*a+t+j*.069)+.055*Math.cos(5*a-t*.6+j*.12));ctx.lineTo(x+l*Math.cos(a),y+l*Math.sin(a))}ctx.strokeStyle=j%3?'#41edff28':'#a78aff44';ctx.stroke()}
ctx.globalCompositeOperation='source-over';glow(x,y,radius*.98,'#010417');ctx.globalCompositeOperation='lighter'
}else{
glow(w*.12,h*.3,h*.62,'#044045');glow(w*.89,h*.83,h*.68,'#26195a')
for(let j=0;j<54;j++){ctx.beginPath();for(let m=-2;m<=w+6;m+=6){let u=m/w;ctx.lineTo(m,h*(.56+.003*j+.14*Math.sin(5*u+.025*j+t*.25)+.072*Math.cos(9*u-.034*j+t*.19)))}ctx.strokeStyle=j%4?'#50b8ed13':'#87fce526';ctx.stroke()}
}
for(let [a,b,f,g] of dots){
let px,py
if(gate||warp){let angle=a*6.28+t*.18+b*1.6,rr=warp?R*.039/Math.max(.012,(b+1-k*k*.93)%1):R*(.67+1.78*b*b);px=x+Math.cos(angle)*rr;py=y+Math.sin(angle)*rr
if(warp){ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+(px-x)*k*.72,py+(py-y)*k*.72);ctx.strokeStyle=f>.5?'#81ffffaa':'#a9caff99';ctx.stroke();continue}
}else{px=a*w+Math.sin(t*.3+f*9)*5;py=(b*h-t*3*f+h)%h}
ctx.fillStyle=f>.92?'#befff8cc':'#7ac9f574';ctx.fillRect(px,py,g*1.8,g*1.8)
}
if(warp){ctx.fillStyle='rgba(184,247,255,'+Math.max(0,(k-.78)*4.6)+')';ctx.fillRect(0,0,w,h);if(k>=1)return finish()}
if(!reduced)requestAnimationFrame(draw)}
requestAnimationFrame(draw)}
function enter(i){d.close();let c=document.createElement('canvas'),done=false;function go(){if(done)return;done=true;c.remove();location.hash=i==null?'board0':postLink(all[i][4])}
if(reduced)return go();c.className='warp';c.onclick=go;document.body.append(c);paint(c,'warp',go)}
const colors=['#8ce8e0','#ffcf96','#a4dbff','#d1bcff','#ffc1d6']
function ocean(i){sea=true;main.innerHTML=`<section class="sea"><canvas></canvas><div class="world"></div><nav><button class="glass" onclick="location.hash='board'+mode">‹ 情报板</button><strong>想法之海</strong><small class="wide">拖动画面探索 · 含示例讨论</small><div class="grow"></div><button class="glass" onclick="directory()">☷ 找想法</button><button class="glass" onclick="directory(true)">我的</button></nav><footer><button class="glass" onclick="positionAll(1)">◎ 回中心</button><small class="wide">点开一个想法，和提出它的人聊聊</small><div class="grow"></div><button class="btn" onclick="createIdea()">＋ 放一个想法</button></footer></section>`
paint($('canvas'),'ocean');let world=$('.world')
world.innerHTML=all.map((a,j)=>`<button class="node" onclick="readSea(${j})" style="--c:${colors[a[1]]};animation-delay:-${j*.84}s">${j<10?'<img src="'+photos[j]+'">':'<span class="orb"></span>'}<span><small>${esc(users[a[0]])}<em>${j<10?'示例':'社区'}</em></small><strong>${esc(a[2].slice(0,34))}${a[2].length>34?"…":""}</strong></span></button>`).join('')
let drag,moved=false
world.onpointerdown=e=>{drag=[e.clientX-dx,e.clientY-dy];moved=false}
world.onpointermove=e=>{if(!drag)return;let x=e.clientX-drag[0],y=e.clientY-drag[1];if(!moved&&Math.hypot(x-dx,y-dy)<6)return;moved=true;world.setPointerCapture(e.pointerId);dx=x;dy=y;place()}
world.onpointerup=world.onpointercancel=()=>drag=null
world.addEventListener('click',e=>{if(moved&&e.detail)e.stopPropagation()},true)
world.onwheel=e=>{dy-=e.deltaY;dx-=e.deltaX;place()}
positionAll(i??1)}
let coords=[]
function positionAll(i){let mobile=innerWidth<851,sx=mobile?290:Math.max(310,Math.min(383,innerWidth*.28)),sy=Math.max(160,Math.min(210,innerHeight*.235))
coords=all.map((_,j)=>{let [a,b]=[[0,-1],[0,0],[0,1],[-1,0],[1,0],[1,-1],[-1,1],[-1,-1],[1,1],[0,2]][j]||[(j-10)%3-1,3+Math.floor((j-10)/3)];return [a*sx+(b%2)*.13*sx,b*sy+Math.sin(a*2+b)*sy*.19]})
document.querySelectorAll('.node').forEach((el,j)=>{el.style.left=innerWidth/2+coords[j][0]-el.offsetWidth/2+'px';el.style.top=innerHeight/2+coords[j][1]-el.offsetHeight/2+'px'})
dx=-coords[i][0];dy=-coords[i][1];place()}
function place(){let lim=(v,k)=>Math.min(-Math.min(...coords.map(a=>a[k])),Math.max(-Math.max(...coords.map(a=>a[k])),v));dx=lim(dx,0);dy=lim(dy,1);$('.world').style.transform='translate('+dx+'px,'+dy+'px)'}
const resizeSea=()=>{if(sea&&!d.open)positionAll(seaFocus)}
function entries(f){return all.map((a,i)=>f(a,i)?`<button class="entry" onclick="positionAll(${i});readSea(${i})">${esc(a[2])}<small>${users[a[0]]} · ${groups[a[1]]} · ${i<10?'示例':'社区'} ${db.save.includes(a[4])?' · 已关注':''}</small></button>`:'').reverse().join('')||'<p>这里还没有想法。</p>'}
function directory(mine=false){pop(mine?'我提出或参与的想法':'找想法','<input placeholder="搜索想法、兴趣或昵称…"><div id="list"></div>');let el=$('dialog input');el.oninput=()=>$('#list').innerHTML=entries((a,i)=>(!mine||a[0]===6||db.save.includes(a[4])||participates(a[4]))&&[users[a[0]],groups[a[1]],a[2],a[3]].join(' ').includes(el.value.trim()));el.oninput()}
function createIdea(){if(!cloud.me)return account();pop('放一个想法',`<form><input required maxlength="34" placeholder="最近有什么小事让你觉得不方便？"><textarea maxlength="1600" placeholder="发生在哪里？你都试过什么？"></textarea><select>${groups.map(g=>'<option>'+g+'</option>').join('')}</select><small>这个想法会浮到眼前。会公开发布到社区。</small><button class="btn">放进街区情报板</button></form>`);$('form').onsubmit=e=>{e.preventDefault();let s=$('form input').value.trim();if(!s)return;let a=[6,$('dialog select').selectedIndex,s,$('textarea').value];
newTopic({title:s,body:a[3]||s,type:1,group:a[1]})}}
let seaFocus=1
function syncSea(){all=posts.map((p,i)=>[p.u,p.group??data[i]?.[1]??5,p.title,p.body,i]).filter(a=>posts[a[4]].type!==3)}
function readSea(i){seaFocus=i;location.hash='wave'+(posts[all[i][4]].id||all[i][4])}

const labels=['★ 悬赏','✦ 探案','闲聊','广告','已结案'],tabs=['情报板','悬赏','讨论聊天','小广告','我的'],sorts=['街区推荐','最新回复','待解之谜','已结案']
const db={own:[],talk:{},save:[],closed:{},time:{},pins:{}}
const titles=['陪爸走海边，哪儿有带靠背的长椅？','翻拍了 327 张老照片，背面的字全乱了','凌晨三点这一声「咚」，到底是从哪儿来的？','下午四点，湖边哪一侧还有树荫？','有人愿意和我交换一分钟的黄昏吗？','我爸听不见高频鸟鸣了，能画给他看吗？','奶奶想再看一场老屋窗外的雨','有没有办法把爬过的山折成一张纸？','周三卖豆腐的阿姨找到了！','轮椅能一路推到水边吗？']
const kinds=[0,1,0,1,2,1,2,2,4,0],prizes=['请喝一杯冰美式','','一张主子亲爪签名照','','','','','','','手绘一张旅行明信片']
const posts=data.map((a,i)=>({title:titles[i],body:a[3],u:a[0],type:kinds[i],prize:prizes[i],pic:i,lines:[[a[7],a[4],'猜想'],[a[0],a[5],'补充']]}))
posts[2].lines=[[4,'先别急着铺隔音垫。第 3 秒从沙发跳下来的时候，听起来和走廊里的声音不一样。','线索'],[3,'昨晚挪过去了，第一声小了。跑过走廊还是听得见。','试过了'],[5,'能不能把手机放在走廊录一次？想确认是脚步声，还是门碰到墙。','待确认']]
posts[2].lines.push([0,'我投走廊一票。沙发只是起点，走廊才是百米决赛。','闲聊']);posts[4].lines.push([0,'我这边的夕阳被晾衣杆截住了，算不算限定版？','闲聊']);posts[1].lines.unshift([0,'为什么不按正反面的顺序，拍两张算一组？','猜想'],[1,'拍到一半接了个电话，回来忘了上次拍的是哪一面。','线索'])
posts[4].body='我和姐姐在不同的城市，想把同一分钟的天空拼在一起。今天 18:30，你那边是什么颜色？'
posts[8].lines=[[2,'往路口西边走，修鞋摊旁边有块蓝布。','线索'],[1,'找到了！周三她把摊子挪到树荫底下了。','结案']]
posts.push({title:'让旧耳机再响一次！',body:'周六下午的街角维修摊，带上你那副只响一边的耳机，来一起找找断线的地方。工具和零件都备好了。\n\n这是展示广告位的虚构样例，没有实际活动。',u:5,type:3,lines:[]},...db.own)
const mascot=`<svg viewBox="0 0 260 144" fill="none" stroke="#202445" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><g transform="rotate(-10 130 80)"><path d="M76 69Q73 7 130 8Q189 9 185 75" stroke-width="12"/><path d="M82 84C82 50 105 16 130 16S179 52 179 84 155 128 130 128 82 116 82 84Z" fill="#fffef3"/><rect x="66" y="58" width="23" height="43" rx="10" fill="#a699fc"/><rect x="171" y="58" width="23" height="43" rx="10" fill="#a699fc"/><circle cx="131" cy="82" r="31" fill="#ffb326"/><path d="M119 79v5m22-5v5m-17 9q6 6 12 0"/><path d="M183 102q0 34 31 24t31 8M99 122l-10 12H75m76-10 10 12h13"/></g><path d="M32 35v28m-14-14h28m168 31 15-14m-10 31h17M47 96l-16 17" stroke-width="7"/><path fill="#6af2cf" d="m218 6 4 14 15 6-15 5-4 15-6-15-13-5 13-6Z"/></svg>`
let mode=0,sort=0,search='',lastY=0,columns=0
const comments=i=>[...posts[i].lines,...(db.talk[i]||[])],closed=i=>posts[i].type===4||db.closed[i],name=u=>'<span class="face" style="background:'+['#a9d7ff','#ffcd9f','#bdedbb','#ffe046','#d5bdff','#ffb3d7','#75f4d3' ][u%7]+'">'+users[u][0]+'</span>'+users[u]
function header(){ $('header').innerHTML=`<div class="wrap"><a href="#hall" title="返回作品展厅"><img src="${photos[10]}" alt="TAMAKO"></a><nav>${tabs.map((s,i)=>'<a href="#board'+i+'" class="'+(i===mode?'on':'')+'">'+s+'</a>').join('')}</nav><div class="grow"></div><a class="halllink" href="#hall">‹ 展厅</a><input aria-label="搜索帖子" placeholder="搜帖、线索…" value="${esc(search)}"><a class="primary" href="#new">＋ 发帖</a></div>`;$('header input').oninput=e=>{search=e.target.value;if(!location.hash.startsWith('#board'))history.replaceState({},'','#board'+mode);board()}}
function card(i){let p=posts[i],c=comments(i),t=closed(i)?4:p.type,label='<span class="label t'+t+'">'+(i<11?'示例 · ':'')+labels[t]+'</span>',pic=p.pic!=null&&![5,7].includes(i),last=c.at(-1)
if(i===10)return '<a href="#p10" class="card ad"><div class="row">'+label+'<b class="grow"></b><b>周六维修社 ↗</b></div>'+mascot+'<h2>'+p.title+'</h2><span class="slogan">街角修理摊　/　自带坏耳机 ↗</span></a>'
return `<a href="#${postLink(i)}" class="card ${pic?'':'poster '+(i===5?'alt':'')}">${pic?'<div class="cover"><img alt="" style="object-position:'+(i===2?'75%':i===0?'70%':'50%')+' center;height:'+([1,4,6].includes(i)?163:204)+'px" src="'+photos[i]+'">'+label+([2,4].includes(i)?'<span class="play">▶ 视频</span>':'')+'</div>':''}<div class="copy">${pic?'':label}<h2>${esc(p.title)}</h2><p>${esc(p.body.slice(0,60))}${p.body.length>60?'…':''}</p>${p.prize?'<div class="reward"><b>谢礼</b>'+esc(p.prize)+'</div>':last?'<div class="quote">'+users[last[0]]+'：'+esc(last[1].slice(0,42))+'</div>':''}<div class="by row">${name(p.u)}<span class="grow"></span>${c.length} 条回复 ↗</div></div></a>`}
function cols(){return innerWidth>1120?4:innerWidth>850?3:innerWidth>560?2:1}
function board(){columns=cols();let ids=[2,5,10,1,0,7,4,8,3,6,9];for(let i=11;i<posts.length;i++)ids.unshift(i)
ids=ids.filter(i=>{let p=posts[i];return [true,p.type===0,[1,2].includes(p.type),p.type===3,p.u===6||db.save.includes(i)||participates(i)][mode]&&(!search||[p.title,p.body,p.prize,users[p.u],...comments(i).map(a=>a[1])].join(' ').toLowerCase().includes(search.trim().toLowerCase()))&&(sort<2|| (sort===2?!closed(i)&&[0,1].includes(p.type):closed(i)))})
if(sort===1)ids.sort((a,b)=>(db.time[b]||0)-(db.time[a]||0))
$('main').innerHTML=`<div class="tool row"><h1>${mode===0?'街区情报板':tabs[mode]}</h1><a class="explore" href="#sea"><i></i>自由探索 <span>↗</span></a><div class="grow"></div>${sorts.map((s,i)=>'<button class="chip '+(sort===i?'on':'')+'" onclick="sort='+i+';board()">'+s+'</button>').join('')}</div>`+(ids.length?'<div class="board" style="--n:'+columns+'">'+'<div class="col"></div>'.repeat(columns)+'</div>':'<div class="paper">这里暂时没有帖子。<a href="#new" class="link">去发第一帖 ↗</a></div>')
if(mode===4)$('main').insertAdjacentHTML('afterbegin','<div class="assetRow"><div class="grow"><strong>你的创作，随时带走。</strong><p>打包一份自己的作品和互动记录。</p></div>'+travelButton()+'</div>')
let buckets=Array.from({length:columns},()=>[]);ids.forEach((i,j)=>buckets[j%columns].push(card(i)));document.querySelectorAll('.col').forEach((el,j)=>el.innerHTML=buckets[j].join(''))}

const back=()=>'<div class="tool row"><a class="chip" href="'+(location.hash.startsWith('#wave')?'#sea':'#board'+mode)+'">← 返回'+(location.hash.startsWith('#wave')?'想法之海':tabs[mode])+'</a><div class="grow"></div><a class="explore" href="#sea"><i></i>自由探索 ↗</a></div>'
function toggle(i){act(async()=>{const enabled=!db.save.includes(i);await action(i,'watch',{enabled});db.save=enabled?[...db.save,i]:db.save.filter(j=>j!==i);$('#follow').textContent=enabled?'★ 已关注':'☆ 关注'})}
function pin(i,j){act(async()=>{let l=db.pins[i]??=[],enabled=!l.includes(j);await action(i,'pin',{target:floorId(i,j),enabled});if(enabled)l.push(j);else l.splice(l.indexOf(j),1);detail(i);jump(j)})}
function finish(i){let s=prompt('后来怎么样了？');if(s?.trim())respond(i,s,'结案',0)}
function compose(){$('main').innerHTML=back()+`<form class="paper postform"><h2>在街区发一帖</h2><label>发到哪里<select id="kind"><option>悬赏</option><option>探案讨论</option><option>闲聊</option><option>小广告</option></select></label><label>标题<input id="title" maxlength="65" placeholder="最近遇到了什么事？" required></label><textarea maxlength="2500" placeholder="可以先讲一小段，之后再回来盖楼。"></textarea><label id="gift">谢礼（选填）<input id="prize" maxlength="35" placeholder="一张手绘地图，或者请喝一杯咖啡"></label><small>会公开发布到社区。悬赏为文字约定，不收付款。</small><button class="primary">发布到情报板 ↗</button></form>`
let k=$('#kind');k.onchange=()=>$('#gift').hidden=k.selectedIndex!==0;k.selectedIndex=[0,0,1,3,0][mode];k.onchange()
$('form').onsubmit=e=>{e.preventDefault();let title=$('#title').value.trim();if(!title)return;let item={u:6,created:Date.now(),title,body:$('textarea').value.trim()||title,lines:[],type:k.selectedIndex,prize:k.selectedIndex?'':$('#prize').value.trim()};newTopic(item)}}

function route(){
 if(!cloud.ready||d.querySelector('#personalKey'))return
 if(/^#(?:discover|explore|saved|ask|studio|person|topic|work|q|invite)(?:\/|$)/.test(location.hash)){location.replace('/community'+location.search+location.hash);return}

 d.close();sea=false;syncSea()
 let h=location.hash.slice(1)
 const deep=h.match(/^(wave|p)(u[0-9a-f]{32})$/)
 if(deep){let n=posts.findIndex(p=>p.id===deep[2]);h=n===-1?'board0':deep[1]+n}
 let town=/^(board[0-4]|new|register|(?:wave|p)\d+)$/.test(h)
 $('#boardCSS').disabled=!town;$('#seaCSS').disabled=town
 document.querySelectorAll('body>header,body>footer').forEach(el=>el.remove())
 main.className=town?'wrap':'';document.querySelector('.townStatus')?.remove()
 if(!town){scrollTo(0,0);if(h==='sea')ocean(seaFocus);else {home(section);if(/^work\d+$/.test(h)&&state.works[+h.slice(4)])work(+h.slice(4))};return}
 main.insertAdjacentHTML('beforebegin','<header></header>');main.insertAdjacentHTML('afterend','<footer>TAMAKO 社区 · 示例内容已标注 · 悬赏不提供支付服务</footer>')
 if(/^board[0-4]$/.test(h)){let next=+h.slice(-1);if(mode!==next){search='';sort=0;lastY=0}mode=next}
 header();$('body>header').insertAdjacentHTML('afterend',statusBar(true));let match=h.match(/^(?:p|wave)(\d+)$/)
 if(h==='new'){compose();if(!cloud.me)account()}else if(h==='register'){board();account(true)}else if(match&&posts[+match[1]]){let i=+match[1];seaFocus=Math.max(0,all.findIndex(a=>a[4]===i));detail(i)}
 else{board();scrollTo(0,lastY);return}scrollTo(0,0)
}
document.addEventListener('click',e=>{if(e.target.closest('.card,.explore')&&$('.board'))lastY=scrollY;if(e.target.closest('nav a')){lastY=0;search='';sort=0;if(e.target.closest('a').hash===location.hash)route()}})
window.onhashchange=()=>{if(/^#(?:p|wave)u[0-9a-f]{32}$/.test(location.hash)&&!posts.some(p=>p.id&&location.hash.endsWith(p.id)))location.reload();else route()};window.onresize=()=>{if(sea)resizeSea();if($('.board')&&cols()!==columns)board()};history.scrollRestoration='manual';


function related(i){return state.works.map((w,n)=>w.origin!==''&&all[w.origin]?.[4]===i?'<p><a class="chip" href="#work'+n+'">展厅作品 · '+esc(w.title)+' ↗</a></p>':'').join('')}
const digest={
 2:['凌晨三点有两声闷响，手里只有一块隔音垫。','第 3 秒，沙发落地声和走廊里的声音不一样。','垫子挪到沙发旁后，第一声变小了。','走廊里的第二声，是脚步声还是门撞墙？'],
 1:['327 张照片的正反面失去了对应关系。','按正反面顺序，两张一组。','接电话后容易忘记拍到了哪一面。','拍完正面自动提示拍背面。','姑姑习惯横着翻手机，能改成左右翻吗？'],
 0:['爸爸走 20 分钟就要坐下，地图上找不到长椅。','周日实地拍下沿路能坐的台阶。','带靠背的椅子和石阶需要分开标记。']
}
function intel(i,c){
 let p=posts[i],done=closed(i),ad=p.type===3
 let entries=[[p.u,p.body,'楼主描述'],...c].map(([u,s,k],j)=>{
 let score=scores(i,j,k);if(!score.tag&&(j>p.lines.length||k==='闲聊')&&!db.pins[i]?.includes(j)&&k!=='结案')return ''
 let cat=({楼主描述:'起因',线索:'现场线索',猜想:'有人提议',补充:'楼主补充',试过了:'试过了',待确认:'还没弄清',结案:'结案记录'})[k]||k
 let tint=k==='待确认'?'purple':k==='猜想'?'blue':k==='试过了'||k==='结案'?'green':'ink'
 let txt=digest[i]?.[j]||s
 return `<button class="note ${tint}" data-floor="${j}" onclick="jump(${j})"><b>${cat}<span>#${j+1} ↙</span></b><div>${esc(txt.slice(0,86))}${txt.length>86?'…':''}</div>${score.tag?'<span class="tally"><em class="flag '+(k==='闲聊'?'pink':'')+'">'+score.tag+'</em>'+score.summary+'</span>':''}</button>`
 }).join('')
 return `<aside class="paper"><div class="row"><h2 class="grow">${ad?'广告信息':'目前可公开的情报'}</h2><button class="only chip" onclick="this.closest('aside').classList.toggle('open')">情报</button></div><div class="clues"><div class="guide">${ad?'广告主发布':done?'已结案':'调查中'} · 点楼层号查看原话</div>${entries}</div></aside>`
}

const emoji=['👍','❤️','😂','💡','👀','🤔'],names=['赞同','喜欢','好笑','有启发','关注','存疑']
const seeds={}
db.reactions??={}
function scores(i,j,k){
 let key=i+':'+j,me=db.reactions[key],nums=emoji.map((s,n)=>(seeds[key]?.[n]||0)+(me===n?1:0)),total=nums.reduce((a,b)=>a+b,0)
 let type=k==='闲聊'?'闲聊':k==='线索'?'线索':k==='猜想'?'猜想':k==='待确认'?'疑问':k==='试过了'?'反馈':k==='我也遇到过'?'共鸣':'回应'
 let tag=total>=5?'关键'+type:''
 return {nums,me,total,tag,summary:nums.map((v,n)=>v?emoji[n]+' '+v:'').filter(Boolean).join('　')}
}
function reactions(i,j,k){
 let {nums,me,tag}=scores(i,j,k)
 function pill(n,menu=false){return `<button type="button" aria-label="${names[n]}" title="${names[n]} · 再点一次取消" aria-pressed="${me===n}" onclick="reactTo(${i},${j},${n})">${emoji[n]}${menu?'':' '+nums[n]}</button>`}
 return `<div class="reacts" id="rx${j}">${nums.map((v,n)=>v?pill(n):'').join('')}<button class="more" aria-label="添加表情" title="添加表情" aria-expanded="false" onclick="picker(this)">☺＋</button>${tag?'<span class="flag '+(k==='闲聊'?'pink':'')+'">✦ '+tag+'</span>':''}<div class="picker" hidden>${emoji.map((_,n)=>pill(n,true)).join('')}</div></div>`
}
function closePicks(){document.querySelectorAll('.picker:not([hidden])').forEach(p=>{p.hidden=true;p.parentElement.querySelector('.more').setAttribute('aria-expanded','false')})}
function picker(btn){let p=btn.parentElement.querySelector('.picker'),show=p.hidden;closePicks();p.hidden=!show;btn.setAttribute('aria-expanded',String(show))}
document.addEventListener('click',e=>{if(!e.target.closest('.more'))closePicks()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePicks()})
function reactTo(i,j,n){act(async()=>{
 await action(i,'emoji',{target:floorId(i,j),index:db.reactions[i+':'+j]===n?-1:n})
 updateEmoji(i,j,n)
})}
function updateEmoji(i,j,n){
 let key=i+':'+j,c=comments(i),k=c[j-1][2],prev=scores(i,j,k)
 if(db.reactions[key]===n)delete db.reactions[key];else db.reactions[key]=n
 let score=scores(i,j,k),side=$('.thread aside'),expanded=side.classList.contains('open'),y=side.scrollTop
 $('#rx'+j).outerHTML=reactions(i,j,k)
 side.outerHTML=intel(i,c)
 side=$('.thread aside');side.classList.toggle('open',expanded);side.scrollTop=y
 let note=side.querySelector('[data-floor="'+j+'"]')
 note?.classList.add('reading')
 if(score.tag!==prev.tag){
 let toast=document.createElement('div');toast.className='toast';toast.role='status';toast.textContent=score.tag?'✦ '+score.tag+' · 已标记在情报栏':'已取消关键标记';document.body.append(toast);setTimeout(()=>toast.remove(),2000)
 }
}

{
 posts[0].lines.push([4,'从东边停车场出来，沿木栈道走到第二个观景台有两张。上周去的时候其中一张在修。','线索',0],
 [0,'这段正好是我们想走的！从停车场到那儿大概走多久？','待确认',3],
 [4,'我们慢慢走差不多一刻钟。中间有台阶，我周末去看下有没有缓坡。','补充',4],
 [1,'我妈每次都说「你们走，我在这儿等」。其实她比谁都想去看海。','闲聊',0])

}
const repliesTo={0:[0,1],1:[0,1,2,3],2:[0,1,2,0]}
let current=-1,onlyOP=false,reverse=false,target=0,expanded=new Set()
const parentOf=(i,n)=>comments(i)[n-1]?.[3]??repliesTo[i]?.[n-1]??(n===2&&i<10?1:0)
function speaker(u){return u>=6?'<span class="portrait me">'+(u===6?'我':users[u][0])+'</span>':'<img class="portrait" src="'+photos[[0,1,3,2,5,4][u]]+'" alt="">'}
function dateAt(n){return n?new Date(n).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):''}
function authorLink(u){return cloud.ids[u]?'<a href="/community#person/'+cloud.ids[u]+'">'+users[u]+'</a>':users[u]}
function titleOf(i,n){return n?comments(i)[n-1]:[posts[i].u,posts[i].body]}
function quote(i,n){let [u,s]=titleOf(i,n);return `<button class="citation" onclick="jump(${n})"><b>引用 ${n+1} 楼 · ${users[u]}</b><span>${esc(s.slice(0,72))}${s.length>72?'…':''}</span></button>`}
function floors(){
 let i=current,p=posts[i],c=comments(i),ids=c.map((_,j)=>j+1).filter(n=>!onlyOP||c[n-1][0]===p.u)
 if(reverse)ids.reverse()
 $('#count').textContent=(onlyOP?'楼主回复 ':'全部回复 ')+ids.length
 $('#op').setAttribute('aria-pressed',onlyOP);$('#op').textContent=onlyOP?'查看全部':'只看楼主'
 $('#order').textContent=reverse?'最新在前 ↓':'正序 ↑'
 $('#floors').innerHTML=ids.map(n=>{
 let [u,s,k,_,ts]=c[n-1],parent=parentOf(i,n),children=c.map((_,m)=>m+1).filter(m=>parentOf(i,m)===n&&(!onlyOP||c[m-1][0]===p.u))
 return `<article class="floor ${u===p.u?'op':''}" id="f${n}">
 <div class="identity">${speaker(u)}<b>${authorLink(u)}</b>${u===p.u?'<em>楼主</em>':''}<button class="target" onclick="jump(${parent})">回复 <strong>${users[titleOf(i,parent)[0]]}</strong></button><small>${dateAt(ts)||k}</small><button class="num" onclick="jump(${n})">${n+1} 楼</button></div>
 <div class="message">${parent?quote(i,parent):''}<p>${esc(s)}</p>
 <div class="actions">${reactions(i,n,k)}${manageContent(c[n-1][5],u===6)}<button class="reply" onclick="writeTo(${n})">↩ 回复</button></div>
 ${p.u===6&&p.type!==3?'<button class="link" onclick="pin('+i+','+n+')">'+(db.pins[i]?.includes(n)?'移出情报栏':'＋ 收进情报栏')+'</button>':''}
 ${children.length?`<div class="branch"><button onclick="branch(${n},this)" aria-expanded="${expanded.has(n)}">${expanded.has(n)?'收起':'查看'} ${children.length} 条跟帖 ${expanded.has(n)?'⌃':'⌄'}</button>
 <div ${expanded.has(n)?'':'hidden'}>${children.map(m=>'<button class="child" onclick="jump('+m+')"><b>'+users[c[m-1][0]]+'</b> '+esc(c[m-1][1])+' <small>↗ '+(m+1)+' 楼</small></button>').join('')}</div></div>`:''}
 </div></article>`
 }).join('')||'<p class="none">'+(onlyOP?'楼主还没有追加回复。':'还没有回复，来坐沙发吧。')+'</p>'
}
function branch(n,btn){let el=btn.nextElementSibling;el.hidden=!el.hidden;if(el.hidden)expanded.delete(n);else expanded.add(n);btn.setAttribute('aria-expanded',!el.hidden);btn.textContent=(el.hidden?'查看':'收起')+' '+el.childElementCount+' 条跟帖 '+(el.hidden?'⌄':'⌃')}
function jump(j){
 if(!$('#f'+j)){onlyOP=false;floors()}
 let el=$('#f'+j);if(!el)return
 document.querySelectorAll('.hit').forEach(e=>e.classList.remove('hit'))
 el.classList.add('hit')
 document.querySelectorAll('.note').forEach(e=>e.classList.toggle('reading',+e.dataset.floor===j))
 if(innerWidth<=850)$('.thread aside').classList.remove('open')
 el.scrollIntoView({block:'center',behavior:reduced?'instant':'smooth'})
}
function writeTo(n,focus=true){if(focus&&!cloud.me)return account()
 target=n
 let [u,s]=titleOf(current,n)
 $('#to').innerHTML=n?'<b>回复 '+users[u]+' · '+(n+1)+' 楼</b><span>'+esc(s.slice(0,45))+'</span><button type="button" onclick="writeTo(0)" aria-label="取消引用">×</button>':''
 if(!cloud.me){$('#words').placeholder='登录后参与讨论';return}
 $('#words').placeholder=n?'回复 '+users[u]+'…':'说说你的想法…'
 if(focus){$('.composer').classList.add('active');$('#words').focus({preventScroll:true})}
}
function detail(i){
 let p=posts[i],c=comments(i),t=closed(i)?4:p.type,owner=p.u===6
 if(current!==i){current=i;onlyOP=false;reverse=false;expanded.clear();target=0}
 let count=new Set([p.u,...c.map(r=>r[0])]).size
 main.innerHTML=back()+`<div class="thread"><section class="stream">
 <article class="subject" id="f0">
 <div class="topicline"><strong>${labels[t].replace(/[★✦] /,'')}</strong><span>${i<10?groups[data[i][1]]:'街区情报板'}</span><span>·　${count} 人参与</span><button id="follow" class="star" onclick="toggle(${i})">${db.save.includes(i)?'★ 已关注':'☆ 关注'}</button></div>
 <h1>${esc(p.title)}</h1><div class="identity">${speaker(p.u)}<b>${authorLink(p.u)}</b><em>楼主</em><small>${p.created?dateAt(p.created):'示例帖'}</small><span class="num">1 楼</span></div>
 <p>${esc(p.body)}</p>${[2,4].includes(i)?'<video controls playsinline poster="'+photos[i]+'" src="'+photos[i===2?11:12]+'"></video>':i===10?mascot:p.photo?'<img class="cover" src="'+cleanMedia(p.photo)+'">':p.pic!=null?'<button class="media" onclick="enlarge('+i+')" aria-label="查看大图"><img alt="楼主配图" src="'+photos[i]+'"><span>↗</span></button>':''}
 <div class="endpost">${manageContent(p.id,owner)}${p.prize?'<span>谢礼 · '+esc(p.prize)+'</span>':''}${owner&&!closed(i)&&p.type!==3?'<button class="link" onclick="finish('+i+')">写下结果并结案</button>':''}<button class="reply" onclick="writeTo(0)">↩ 回复楼主</button></div>${related(i)}
 </article>
 <div class="discussion"><div id="filter"><b id="count"></b><button id="op" onclick="onlyOP=!onlyOP;floors()">只看楼主</button><button id="order" onclick="reverse=!reverse;floors()"></button><select id="goto" aria-label="跳楼" onchange="jump(+this.value);this.value=''"><option value="">跳楼</option>${Array.from({length:c.length+1},(_,j)=>'<option value="'+j+'">'+(j+1)+' 楼</option>').join('')}</select></div><div id="floors"></div></div>
 <form class="composer"><div id="to"></div><div class="composeLine"><textarea id="words" ${cloud.me?'':'readonly onclick="account()"'} required maxlength="1500" rows="1" onfocus="this.closest('form').classList.add('active')"></textarea><select aria-label="回复类型">${['闲聊','我也遇到过','线索','猜想','试过了','待确认','现成办法'].map(x=>'<option>'+x+'</option>').join('')}</select><button class="send">发布</button></div><div class="hint">Ctrl + Enter 发送　·　草稿保存在本机<button type="button" onclick="this.closest('form').classList.remove('active')">收起</button></div></form></section>${intel(i,c)}</div>`
 floors()
 let key=draftKey(i),field=$('#words'),form=$('.composer')
 let draft=JSON.parse(localStorage.getItem(key)||'{}')
 field.value=draft.s||'';writeTo(Math.max(0,c.findIndex((_,j)=>floorId(i,j+1)===draft.ref)+1),false)
 field.oninput=()=>localStorage.setItem(key,JSON.stringify({s:field.value,n:target,ref:floorId(i,target)}))
 field.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();form.requestSubmit()}}
 form.onsubmit=e=>{e.preventDefault();if(!cloud.me)return account();let s=field.value.trim();if(!s)return
 respond(i,s,form.querySelector('select').value,target)}
}
function enlarge(i){d.className='lightbox';d.innerHTML='<img src="'+photos[i]+'" alt="原图"><button onclick="d.close()">关闭 ×</button>';d.onclose=()=>{d.className='';d.onclose=null};d.showModal()}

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

const traveler=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 222" fill="none" stroke="#203c44" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" aria-hidden="true">
<rect x="2" y="2" width="140" height="218" rx="10" fill="#fff6d8"/><rect x="9" y="9" width="126" height="204" rx="5" stroke-width="1.4"/>
<g transform="translate(0 2) scale(1 .90)"><path d="M15 183V80a57 57 0 0 1 114 0v103Z" fill="#88d4c4"/>
<g fill="#ffcf51"><circle cx="72" cy="59" r="22"/><path d="M23 17l3 8 8 3-8 3-3 8-3-8-8-3 8-3zm98 0 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" stroke-width="1.4"/></g>
<path d="M72 31v-4m-27 8 5 6m47-6-5 6m9 15h9m-77 0h10" stroke="#fff8d9" stroke-width="3"/>
<path d="m15 112 29-37 24 27 14-19 13 12 16-24 18 26v86H15Z" fill="#edf4db"/><path d="m15 131 23-26 20 16 19-8 16 12 20-22 16 14v66H15Z" fill="#509a8b"/>
<path d="M15 160q19-12 52-4t62-7v34H15Z" fill="#dcaf68"/><path d="m57 158-8-13 12-16 22 2 8 21 9 4-3 5H82l-9-17-8 6 2 8z" fill="#263d49"/>
<path d="M38 86q-11 5-7 26l6 20 23-6-4-45Z" fill="#c78947"/>
<path d="M51 90C56 59 71 59 83 77c17 28 9 38-13 38S46 106 51 90Z" fill="#fffcef"/>
<path d="M70 89v3m11-3v3m-9 6q4 3 6 0" stroke-width="3"/>
<path d="M47 86q0-19 16-22l11 1q11 3 12 15l13 3q-18 5-52 3Z" fill="#f7bc39"/>
<path d="M56 109q-9 9-11 32 22-7 48 0l-6-26-9-7Z" fill="#f48b63"/>
<path d="M83 107q-17 8-28-3-10-3-32 15l16-1-3 9 22-14q10 8 26 1Z" fill="#e45d4d"/>
<path d="m107 101-4 65" stroke-width="4"/><path d="M80 118q17 4 23-2 8-3 5 6-11 10-25 5" fill="#fff9dc"/>
<path d="M24 172h9m8-7h5m67 10h8" stroke-width="1.6"/>
</g>
<text x="74" y="201" fill="#102f35" stroke="none" font-family="Microsoft YaHei, PingFang SC, Noto Sans CJK SC, sans-serif" font-weight="bold" font-size="34" letter-spacing="4" text-anchor="middle">旅人</text>
<ellipse cx="72" cy="17" rx="4" ry="5" stroke-width="1.6"/></svg>
`
function travelButton(){return '<button class="packLink" onclick="openMyPack()">'+traveler+'<span>一键打包<small>把创作带回家 ↗</small></span></button>'}
function packData(){
 const now=new Date().toISOString(),works=state.works.map((w,i)=>({mine:w.mine,id:i,cloudId:w.id,title:w.title,description:w.desc,sourcePost:w.origin===''?null:all[w.origin]?.[4],cover:'covers/work-'+(i+1)+'.jpg'})).filter(w=>w.mine)
 const ownPosts=posts.flatMap((p,i)=>p.u!==6?[]:[{id:i,cloudId:qid(i),title:p.title,body:p.body,type:labels[p.type],reward:p.prize||'',created:p.created||null,outcome:db.closed[i]||null,clues:(db.pins[i]||[]).map(n=>n+1)}])
 const replies=[],drafts=[],reactions=[]
 posts.forEach((p,i)=>{
 comments(i).forEach(([u,s,k,_,time],j)=>{if(u===6)replies.push({cloudId:floorId(i,j+1),topicId:qid(i),post:i,floor:j+2,replyToFloor:parentOf(i,j+1)+1,text:s,kind:k,time:time||null})})
 const raw=localStorage.getItem(draftKey(i))
 if(raw){let draft=JSON.parse(raw);if(draft.s?.trim())drafts.push({post:i,replyToFloor:draft.n+1,body:draft.s})}
 })
 for(const [key,n] of Object.entries(db.reactions)){let [post,floor]=key.split(':').map(Number);reactions.push({post,floor:floor+1,emoji:emoji[n]})}
 return {format:'tamako.town.v1',exportedAt:now,profile:{name:cloud.name,bio:bios[6]},creation:{works,posts:ownPosts},activity:{replies,reactions,followedPosts:db.save,starredWorks:state.stars},followers:cloud.cards||[],drafts,contacts:[]}
}
function packOpen(){if(!cloud.me)return account();
 let x=packData(),rows=[
 ['creation','我的创作','发帖、结案记录、作品和保存的封面',x.creation.posts.length+x.creation.works.length],
 ['activity','我的互动','我的回复、引用楼号、表情、关注与收藏',Object.values(x.activity).reduce((a,l)=>a+l.length,0)],
 ['followers','授权名片','只包含主动同意分享名片的关注者',x.followers.length],
 ['drafts','未发布的草稿','仅包含本机保存的回复草稿',x.drafts.length],
 ['contacts','获准带走的邮箱','仅限主动同意向我分享邮箱的关注者',0]]
 d.className='suitcase';d.onclose=()=>{d.className='';d.innerHTML='';d.onclose=null}
 d.innerHTML=`<div class="intro">${traveler}<div><span class="kicker">TAMAKO　/　旅人</span><h2>你的创作，随时带走。</h2><p>你创作的内容属于你。TAMAKO 帮你保存、展示，也让你自由迁往下一站。打包不会删除这里的内容。</p></div><button class="cross" aria-label="关闭" onclick="d.close()">×</button></div>
 <div class="inside">${packTabs(false)}${rows.map(([key,label,desc,count],i)=>`<label><input type="checkbox" value="${key}" ${i<3?'checked':''} ${!count&&i>2?'disabled':''}><span><b>${label}</b><small>${desc}</small></span><em>${count}</em></label>`).join('')}
 <details><summary>为什么有些关注者的邮箱不能带走？</summary><p>关注你，只代表想看你的动态。愿意在你搬家后继续联系的人，可以另行授权你带走邮箱。登录邮箱不会自动分享。撤回授权后，后续导出将排除该地址，已下载的副本无法远程收回。</p></details>
 <small class="privacy">完整的云端关系和原始素材请在云端创作室的个人主页导出。此处归档含本机草稿选项，排除他人原文和账号凭据。ZIP 未加密，请妥善保管。</small>
 <button class="take" onclick="takeHome()">下载我的行囊　↓ ZIP</button><small id="packStatus" role="status">解压后打开 index.html 即可离线阅读，另附 JSON 迁移文件。</small></div>`
 d.querySelectorAll('input').forEach(el=>el.onchange=()=>d.querySelector('.take').disabled=!d.querySelector('input:checked'))
 d.showModal();d.scrollTop=0
}
async function takeHome(){
 const btn=d.querySelector('.take');btn.disabled=true
 try{
 let x=packData(),zip=portableZip()
 for(let el of d.querySelectorAll('input'))if(!el.checked||el.disabled)delete x[el.value]
 for(const w of x.creation?.works||[])await embeddedCover(w.id)
 const section=(title,items,render)=>items?'<h2>'+title+' · '+items.length+'</h2>'+items.map(render).join(''):''
 let html='<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; img-src &#39;self&#39; file:; style-src &#39;unsafe-inline&#39;"><title>TAMAKO · 我的行囊</title><style>body{margin:36px auto;max-width:700px;font:16px/1.75 system-ui;background:#f4f7f1;color:#193f3a;padding:0 20px;overflow-wrap:anywhere}svg{width:84px;float:right}h2{clear:both;padding-top:24px}article{background:white;padding:18px;border-radius:14px;margin-bottom:10px;white-space:pre-wrap}img{max-width:100%}</style>'+traveler+'<h1>我的 TAMAKO 行囊</h1><p>'+esc(x.profile.name)+' · '+x.exportedAt.slice(0,10)+'</p><p>这是你保存的社区副本。可直接阅读，也可以用 archive.json 迁移数据。</p>'
 html+=section('作品',x.creation?.works,(w,i)=>{
 let bytes=Uint8Array.from(atob(state.works[w.id].pic.split(',')[1]),s=>s.charCodeAt(0));zip.add(w.cover,bytes)
 return '<article><img src="'+w.cover+'"><h3>'+esc(w.title)+'</h3>'+esc(w.description)+'</article>'})
 html+=section('帖子',x.creation?.posts,p=>'<article><b>#'+p.id+'　'+esc(p.title)+'</b><p>'+esc(p.body)+'</p>'+esc(p.outcome||'')+'</article>')
 html+=section('我的回复',x.activity?.replies,r=>'<article>帖子 #'+r.post+' · '+r.floor+' 楼 → '+r.replyToFloor+' 楼<p>'+esc(r.text)+'</p></article>')
 html+=section('表情',x.activity?.reactions,r=>'<article>帖子 #'+r.post+' · '+r.floor+' 楼　'+r.emoji+'</article>')
 html+=section('关注的帖子',x.activity?.followedPosts,id=>'<article>帖子 #'+id+'</article>')+section('收藏的作品',x.activity?.starredWorks,id=>'<article>作品 #'+id+'</article>')
 html+=section('关注我的人',x.followers,f=>'<article>'+esc(f.name)+' '+esc(f.homepage||'')+'</article>')+section('草稿',x.drafts,r=>'<article>帖子 #'+r.post+'<p>'+esc(r.body)+'</p></article>')
 zip.add('index.html',html+'</html>');zip.add('archive.json',JSON.stringify(x,null,2))
 zip.add('README.txt','TAMAKO · 旅人行囊\n解压后用浏览器打开 index.html。archive.json 为 UTF-8 编码。帖子和作品使用本机编号，楼号从 1 开始。时间戳为毫秒。covers 保存作品上传时生成的 JPEG 展示图，不包含原始文件。缺失的分类表示未选择或本机不支持。关注关系未接入。请勿公开上传含私人数据的行囊。')
 let url=URL.createObjectURL(zip.finish()),a=document.createElement('a');a.href=url;a.download='TAMAKO-'+x.exportedAt.slice(0,10)+'.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
 $('#packStatus').textContent='已发起下载。解压后打开 index.html，就能离线阅读。'
 }catch(e){$('#packStatus').textContent='打包失败，请检查本机存储。'+e.message}finally{btn.disabled=false}
}

function packTabs(site){return `<div class="packTabs"><button class="${site?'':'selected'}" onclick="packOpen()">私人备份</button><button class="${site?'selected':''}" onclick="siteOpen()">一键建站 ↗</button></div>`}
function selectOrigin(el){
 const row=el.closest('.originRow')
 row.querySelector('select').hidden=!el.checked
 if(!el.checked)row.querySelector('select').selectedIndex=0
}
function syndication(){
 const items=[]
 for(let el of d.querySelectorAll('[data-choose=work]:checked')){
  let i=+el.value,scope=el.closest('.originRow').querySelector('select').value
  if(scope==='off')continue
  let w=state.works[i]
  items.push({source:'#work-'+i,scope,title:w.title,...(scope==='preview'?{excerpt:w.desc.slice(0,100)}:{})})
 }
 return items.length?{format:'tamako.display-intent.v1',audience:'https://tamak.xyz/',generatedAt:new Date().toISOString(),items}:null
}
function siteOpen(){
 syncSea()
 d.className='suitcase builder'
 const items=state.works.map((w,i)=>[i,w]).filter(r=>r[1].mine),saved=state.stars.map(i=>[i,state.works[i]]).filter(r=>r[1])
 const options=(type,arr)=>arr.map(([i,w])=>type==='work'?`<div class="originRow"><label><input type="checkbox" data-choose="work" value="${i}" onchange="selectOrigin(this)"><span>${esc(w.title)}</span></label><select hidden aria-label="TAMAKO 展示范围"><option value="off">仅在个人站展示</option><option value="link">允许 TAMAKO 展示标题与原址</option><option value="preview">允许 TAMAKO 展示标题、摘要与原址</option></select></div>`:`<label><input type="checkbox" data-choose="${type}" value="${i}"><span>${esc(w.title)}</span></label>`).join('')||'<small class="emptyhint">'+(type==='work'?'展厅里还没有作品。先上传，也可以只发一篇随笔。':type==='star'?'在作品详情中点 ☆ 收藏后，可以逐件公开。':'暂无自己发布的帖子。')+'</small>'
 d.innerHTML=`<div class="builderHead">${traveler}${packTabs(true)}<button class="cross" aria-label="关闭" onclick="d.close()">×</button></div>
 <div class="studio"><div class="controls"><button class="jumpPreview" onclick="d.querySelector('.preview').scrollIntoView()">看预览 ↓</button>
 <h3>给小站起个名字</h3>
 <input id="siteName" maxlength="50" aria-label="博客名称" value="旅人的手记"><input id="siteBio" maxlength="140" aria-label="一句介绍" placeholder="一句话介绍自己…" value="收集生活里的小问题，慢慢把它们做出来。">
 <details><summary>＋ 写一篇开站随笔</summary><input id="essayName" maxlength="65" aria-label="标题" placeholder="随笔标题"><textarea id="essayBody" maxlength="12000" aria-label="随笔正文" placeholder="写给来访的朋友…"></textarea></details>
 <h3>选择公开内容</h3><small>仅发布你勾选的条目。收藏默认私密，公开时只展示标题与原链接。</small>
 <details ${items.length?'open':''}><summary>我的作品 · ${items.length}</summary>${options('work',items)}${items.length?'<small>每件作品单独选择。授权意向保存在网站目录，默认不授权。当前不会自动同步，已有展厅副本不受影响。</small>':''}</details>
 <details><summary>精选收藏 · ${saved.length}</summary>${options('star',saved)}</details>
 <details><summary>我的帖子 · ${db.own.length}</summary>${options('post',posts.map((p,i)=>[i,p]).filter(r=>r[1].u===6))}</details>
 <label><input type="checkbox" id="connected"><span><b>和 TAMAKO 保持联系</b><small>展示社区入口和关联讨论的人数、回复数。仅生成时统计，不载入他人原话。</small></span></label>
 <small class="publishInfo" id="linkInfo"></small>
 <button class="take" id="buildSite" onclick="buildBlog()">生成并下载网站 ZIP</button>
 <small id="siteStatus" role="status">免费导出。解压后打开 index.html。此操作不会发布到互联网。</small>
 <details class="service"><summary>想用自己的域名？查看建站服务</summary><p>域名归你注册，网站放在你的云账户里。你可以随时更换服务商。</p>
 <select id="hosting" aria-label="域名方案"><option>协助注册新域名</option><option>绑定已有域名</option><option>先用托管平台提供的网址</option></select>
 <input id="domain" placeholder="想用的域名，例如 mygarden.com" aria-label="域名" maxlength="253">
 <select id="support" aria-label="服务"><option>一次性部署与交接</option><option>部署及持续维护</option></select>
 <small>费用分列域名首年与续费、云资源费、部署费和可选维护费。当前只生成本地清单，未查域名、下单或扣费。</small>
 <button onclick="sitePlan()">下载服务需求清单 ↓</button></details>
 </div><div class="preview"><div class="previewLine"><b>访客视图 · 纸页</b><span id="siteCount"></span></div><iframe sandbox="" title="个人博客实时预览"></iframe></div></div>`
 d.querySelector('.controls').oninput=()=>{clearTimeout(siteOpen.timer);siteOpen.timer=setTimeout(()=>{if(d.querySelector('#siteName'))previewBlog()},120)}
 d.querySelector('#hosting').onchange=()=>{$('#domain').hidden=$('#hosting').selectedIndex===2}
 d.scrollTop=0;previewBlog()
}
function publicBlog(){
 const val=id=>d.querySelector('#'+id).value.trim(),pick=k=>Array.from(d.querySelectorAll('[data-choose="'+k+'"]:checked'),el=>+el.value)
 let title=val('siteName')||'旅人的手记',bio=val('siteBio'),connected=$('#connected').checked,day=new Date().toLocaleDateString('zh-CN')
 function interaction(id){
 if(!connected||id==null||!posts[id])return ''
 let c=comments(id),authors=new Set([posts[id].u,...c.map(r=>r[0])])
 return '<small class="activity">'+(id<11?'示例讨论':'社区讨论')+'　'+authors.size+' 人参与 · '+c.length+' 条回复　/　'+day+' 快照</small>'
 }
 const articles=pick('post').map(i=>({title:posts[i].title,body:posts[i].body,stat:interaction(i)})).reverse()
 if(val('essayBody')||val('essayName'))articles.unshift({title:val('essayName')||'随笔',body:val('essayBody'),stat:''})
 const work=pick('work'),stars=pick('star')
 const cards=(ids,fav)=>ids.map(i=>{let w=state.works[i];if(fav)return '<article><a href="https://tamak.xyz/community#work/'+w.id+'">'+esc(w.title)+' ↗</a></article>';let thread=w.origin===''?null:all[w.origin]?.[4]
 return `<article id="${fav?'saved':'work'}-${i}"><img alt="" src="${w.pic}"><h3>${esc(w.title)}</h3>${fav?'':'<p>'+esc(w.desc)+'</p>'+interaction(thread)}</article>`}).join('')
 let sections=[['works','作品',cards(work,false)],['notes','随笔',articles.map(a=>'<article><h3>'+esc(a.title)+'</h3><p>'+esc(a.body)+'</p>'+a.stat+'</article>').join('')],['saved','收藏',cards(stars,true)]].filter(x=>x[2])
 let html=`<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><title>${esc(title)}</title><style>
 *{box-sizing:border-box}body{background:#fffdf6;color:#243f38;max-width:950px;margin:auto;padding:30px 6% 60px;font:16px/1.8 system-ui,sans-serif;overflow-wrap:anywhere}nav{display:flex;gap:15px;align-items:center;border-bottom:1px solid #ccd6c8;padding-bottom:18px}a{color:#296658;text-decoration:none;font-size:14px}a:hover{text-decoration:underline}nav b{margin-right:auto;font:italic bold 23px Georgia;color:#be542e}.hero{display:flex;gap:18px;align-items:center;padding:45px 0 40px}.hero div{flex:1}.hero svg{width:16%;max-width:95px;transform:rotate(7deg);filter:drop-shadow(4px 4px 0 #deb76344)}h1,h2,h3{font-family:Georgia,"Songti SC",SimSun,serif;line-height:1.4;margin:0}h1{font-size:clamp(28px,6vw,52px)}p{white-space:pre-wrap;margin:12px 0;font-size:15px;color:#53675c}h2{padding-bottom:12px;border-bottom:2px solid #2d5248;font-size:21px;margin-bottom:20px}h2 i{font:italic 18px Georgia;color:#b85636;margin-right:12px}section{margin:0 0 42px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(225px,100%),1fr));gap:24px}img{width:100%;max-height:520px;object-fit:contain;border-radius:6px}article{margin-bottom:18px}article h3{font-size:20px;margin-top:6px}small{display:block;color:#286158;font-size:13px}footer{padding:14px 0;border-top:1px solid #ccd6c8}footer a{display:inline-block;border-bottom:1px solid #296658}footer small{color:#657369}</style>
 <nav><b>folio.</b>${sections.map(([id,name])=>'<a href="#'+id+'">'+name+'</a>').join('')}</nav>
 <div class="hero"><div><h1>${esc(title)}</h1><p>${esc(bio)}</p></div>${traveler}</div>
 ${sections.map(([id,name,inner],n)=>'<section id="'+id+'"><h2><i>0'+(n+1)+'</i>'+name+'</h2><div class="'+(id==='notes'?'':'grid')+'">'+inner+'</div></section>').join('')}
 ${connected?'<footer><a href="https://tamak.xyz/" target="_blank" rel="noopener noreferrer">去 TAMAKO 逛逛 ↗</a><small>互动数字为建站时的快照。</small></footer>':''}</html>`
 return {html,connected,count:work.length+stars.length+articles.length,title}
}
function previewBlog(){
 let x=publicBlog();$('#siteCount').textContent=x.count+' 条内容 · '+(x.connected?'保持联系':'独立网站')
 $('#linkInfo').textContent=x.connected?'保持联系不授予任何作品展示权。仅访客点击链接时访问 TAMAKO。关闭后重新生成并替换网站，即可断开。':'独立模式。不加载平台资源，不显示社区链接、互动数字或跟踪脚本。'
 d.querySelector('iframe').srcdoc=x.html
}
function siteDownload(blob,filename){let url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
async function buildBlog(){try{for(const el of d.querySelectorAll('[data-choose=work]:checked'))await embeddedCover(+el.value);let x=publicBlog(),z=portableZip();z.add('index.html',x.html);let manifest=syndication();if(manifest)z.add('tamako-display.json',JSON.stringify(manifest,null,2));siteDownload(z.finish(),'my-blog.zip');$('#siteStatus').textContent='已发起下载。网站包含 '+x.count+' 条内容。'+(manifest?'另附 '+manifest.items.length+' 项公开展示意向，未发送或发布。':'解压后即可浏览。')}catch(e){$('#siteStatus').textContent='生成失败，请减少本次选择的图片数量后重试。'}}
function sitePlan(){let x=publicBlog();siteDownload(new Blob(['\uFEFF'+['个人网站服务需求 · 待确认',x.title,$('#hosting').value,$('#domain').hidden?'':$('#domain').value,$('#support').value,x.connected?'保留社区快照与链接':'独立网站','域名及云账号由本人持有。请分列注册费、续费、部署、托管及可选维护费用，确认后再操作。','验收项目包括域名解析、HTTPS、手机访问、可下载源文件、备份与迁移、撤销代管权限。','仅为本地意向清单，未向任何服务商提交。'].join('\n')],{type:'text/plain;charset=utf-8'}),'site-plan.txt')}

boot().then(()=>{const id=sessionStorage.getItem('townJump');if(id&&current>=0){sessionStorage.removeItem('townJump');const n=comments(current).findIndex(r=>r[5]===id);if(n>=0)jump(n+1)}})
