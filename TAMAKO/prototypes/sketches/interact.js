const closeB='<button class="round" data-close aria-label="关闭">'+ic('close',18)+'</button>'
function panel(title,body,opt=''){
   inside.innerHTML='<div class="line top"><h2 id="dt">'+text(title)+'</h2>'+opt+closeB+'</div>'+body
   if(!dlg.open)dlg.showModal()
   dlg.scrollTop=0
   $('#dt').tabIndex=-1
   $('#dt').focus({preventScroll:true})
}
dlg.addEventListener('click',e=>{
   if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}
})
dlg.addEventListener('close',()=>{clearTimeout(notice);$('#toast').className='';document.body.appendChild($('#toast'))})
$('#help').onclick=()=>panel('第一次来？', '<p class="txt">这里是一间开在网上的万事屋。可以来试个小发明，留半个点子，或者只躺在草地上看热闹。</p>'+
'<button class="rowBtn" id="prompt">'+ic('idea')+'<span>想到「要是有……就好了」？</span>'+ic('arrow',18)+'</button><button class="rowBtn" id="play">'+ic('dice')+'<span>想先玩一个？</span>'+ic('arrow',18)+'</button><p class="txt">给猫做张工牌，给一朵云画上耳朵，或者在别人写下的点子后面添一句。喜欢的放进口袋，下回接着玩。</p><p class="note">这是本地试玩版。示例来自虚构的小伙伴，你写的内容只有你能看见。清除浏览器数据可能会丢失记录，喜欢的画和工牌记得下载。</p>')
const prompts=['如果我家的猫也能写日记，它今天会写什么？','能不能把一周的天气织成一条围巾？','想找个办法，让冰箱里的半颗洋葱提醒我用掉它。','想把和家人聊过的拿手菜，做成一本会说话的菜谱。','要是每次和朋友散步，都能捡到一个新故事就好了。']
let pNum=0,look=0
const bgs=['#ffc5b8','#c5e9c7','#badfff']
function spark(){
 look=0
 panel('我在想……','<p class="txt">有点不方便的事，或者一个突然冒出来的脑洞。写半句话就可以。</p><form id="spark"><textarea id="seed" maxlength="180" rows="4" placeholder="要是有……就好了。" required aria-label="你的点子"></textarea><div class="line" style="margin-top:8px"><button type="button" class="tiny" id="spin">'+ic('dice',17)+' 换个例子</button><small id="len">0 / 180</small></div><label class="formLabel">挑一张封面</label><div class="choices">'+bgs.map((c,i)=>'<button type="button" data-look="'+i+'" class="choice '+(i===0?'active':'')+'" aria-label="'+['星星','小蛋','纸飞机'][i]+'" aria-pressed="'+(!i)+'" style="background:'+c+'">'+S(seedArt(i))+'</button>').join('')+'</div><div class="ctaRow"><button class="btn primary" type="submit" disabled>让它冒个泡 '+ic('plus',18)+'</button></div><p class="note" style="text-align:center">只保存在本机，随时可以收回。</p></form>')
 const a=$('#seed')
 a.oninput=()=>{$('#len').textContent=a.value.length+' / 180';$('#spark [type=submit]').disabled=!a.value.trim()}
 $('#spin').onclick=()=>{a.placeholder=prompts[pNum++%prompts.length];a.focus()}
 $$('.choice').forEach(b=>b.onclick=()=>{
  look=+b.dataset.look;$$('.choice').forEach(c=>{c.classList.toggle('active',c===b);c.setAttribute('aria-pressed',c===b)})
 })
 $('#spark').onsubmit=e=>{
  e.preventDefault()
  const full=a.value.trim();if(!full)return
  const characters=Array.from(full)
  let title=characters.length>21?characters.slice(0,20).join('')+'…':full
  const id='m'+Date.now()
  data.mine.unshift({id,look,type:'idea',by:'我',title,full,summary:characters.length>21?characters.slice(20).join(''):'还有什么好玩的可能？一起来添一句。',bg:bgs[look],replies:[],input:'想接着试试什么？',go:'继续想'})
  const ok=save();filter='all';render();dlg.close()
  $('#board').scrollIntoView({block:'start'});if(ok)setTimeout(()=>msg('你的点子冒泡了！'),120)
 }
}
function pocket(key='liked'){
 const ids=key==='liked'?data.hearted:key==='mine'?data.mine.map(x=>x.id):Array.from(new Set([...Object.keys(data.notes),...(data.touched||[])]))
 const cards=ids.map(id=>entry(id)).filter(Boolean)
 panel('我的口袋','<div class="tabs">'+[['liked','收藏'],['mine','我的点子'],['played','玩过的']].map(([k,t])=>'<button class="tab '+(key===k?'active':'')+'" data-pocket="'+k+'">'+t+'</button>').join('')+'</div>'+
 (cards.length?cards.map(it=>'<button class="rowBtn" data-open="'+it.id+'">'+avatar(Math.max(seeds.indexOf(it),0))+'<span>'+text(it.title)+'</span>'+ic('arrow',19)+'</button>').join(''):
 '<div class="empty"><img alt="" src="'+$('footer img').src+'"><p class="txt">'+({liked:'点一下卡片上的爱心，就会收到这里。',mine:'那个「要是有……就好了」的念头，还在吗？',played:'来画两笔，或者随手添一句吧。'})[key]+'</p><button class="tiny" '+(key==='mine'?'id="prompt"':key==='liked'?'data-close':'id="play"')+'>'+(key==='mine'?'我有个点子':key==='liked'?'逛一逛':'随机玩一个')+'</button></div>')+'<p class="note">这些小东西只放在当前浏览器里。</p>')
}
function touch(id){data.touched=[id,...(data.touched||[]).filter(x=>x!==id)];save()}
let active
function go(id,view){
 const it=entry(id);if(!it)return
 active=id
 const toy=it.type==='toy',discussion=!toy||view==='talk'
 const strip=toy?'<div class="tabs"><button data-open="'+id+'" class="tab '+(!discussion?'active':'')+'">'+it.go+'</button><button class="tab '+(discussion?'active':'')+'" data-open="'+id+'" data-talk>接着聊 '+(it.replies.length+(data.notes[id]||[]).length)+'</button></div>':''
 const intro=it.full?'<p class="blurb" style="white-space:pre-wrap">'+text(it.full)+'</p>':'<p class="blurb">'+text(it.summary)+'</p>'
 panel(it.full?'我的点子':it.title,intro+strip+'<div id="content"></div>',fav(id,'round'))
 if(discussion){chat(it);return}
 const out=$('#content')
 if(id==='cat')badge(out)
 if(id==='cloud')draw(out)
 if(id==='walk')walk(out)
 touch(id)
}
function chat(it){
 const id=it.id,box=$('#content'),mine=data.notes[id]||[]
 const reply=(n,v,j=-1)=>'<article class="reply"><div class="line">'+by(n,{小谷:3,阿梨:1,一小朵:2,小麦:4,山竹:5}[n]||0)+(j>=0?'<button class="smallLink" data-erase="'+j+'">收回</button>':'')+'</div><p>'+text(v)+'</p></article>'
 box.innerHTML='<form id="chat"><textarea aria-label="接着聊" required maxlength="180" rows="2" placeholder="'+it.input+'"></textarea><div class="line" style="gap:8px;margin-top:9px"><small>本地试玩，只有你看得见</small><button class="tiny primary" type="submit" disabled>添一句 '+ic('plus',16)+'</button></div></form>'+mine.map((line,i)=>reply('我',line,i)).join('')+it.replies.map(([a,b])=>reply(a,b)).join('')+
 (it.full?'<div class="ctaRow"><button class="smallLink" id="forget">收回我的点子</button></div>':'')
 const ta=$('#chat textarea')
 ta.oninput=()=>$('#chat button').disabled=!ta.value.trim()
 $('#chat').onsubmit=e=>{
   e.preventDefault();const val=ta.value.trim();if(!val)return
   data.notes[id]=[val,...mine];touch(id);render();go(id,'talk')
 }
 $$('[data-erase]').forEach(b=>b.onclick=()=>{mine.splice(+b.dataset.erase,1);if(!mine.length)delete data.notes[id];save();go(id,'talk')})
 if(it.full)$('#forget').onclick=()=>{
  panel('收回这个点子？','<p class="txt">这个点子和下面的留言会一起从本机移除。</p><div class="ctaRow"><button data-open="'+id+'" class="tiny">留着吧</button><button class="tiny primary" id="yes">确认收回</button></div>')
  $('#yes').onclick=()=>{data.mine=data.mine.filter(obj=>id!==obj.id);data.hearted=data.hearted.filter(v=>id!==v);data.touched=(data.touched||[]).filter(v=>v!==id);delete data.notes[id];save();render();dlg.close()}
 }
}
function surprise(){
 const toys=seeds.filter(x=>x.type==='toy'&&x.id!==last)
 last=toys[Math.floor(Math.random()*toys.length)].id;go(last)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return
 if(b.dataset.heart){
   const id=b.dataset.heart
   const removed=liked(id)
   data.hearted=removed?data.hearted.filter(x=>x!==id):[id,...data.hearted]
   const ok=save();render()
   if(dlg.open){$('.top [data-heart]').outerHTML=fav(id,'round')}
   if(ok)msg(removed?'已移出口袋':'装进口袋啦！')
 }
 if(b.hasAttribute('data-close'))dlg.close()
 if(b.dataset.open)go(b.dataset.open,b.hasAttribute('data-talk')?'talk':'play')
 if(b.dataset.filter){filter=b.dataset.filter;render()}
 if(b.dataset.pocket)pocket(b.dataset.pocket)
 if(b.id==='my')pocket()
 if(b.id==='add'||b.id==='prompt')spark()
 if(b.id==='random'||b.id==='play')surprise()
})

function png(el,name,w=1360){
 const box=el.viewBox.baseVal
 const h=Math.round(w*box.height/box.width)
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const im=new Image(),copy=el.cloneNode(true);copy.setAttribute('width',w);copy.setAttribute('height',h)
 const source=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}))
 im.onload=()=>{
  canvas.getContext('2d').drawImage(im,0,0,w,h);URL.revokeObjectURL(source)
  const link=document.createElement('a');link.href=canvas.toDataURL('image/png');link.download='TAMAKO-'+name+'.png';link.click()
 };im.onerror=()=>{URL.revokeObjectURL(source);msg('这次没能生成图片，试试截图吧。')}
 im.src=source
}
const swatches=(arr,selected)=>arr.map(([c,name],i)=>'<button class="swatch '+(i===selected?'active':'')+'" aria-pressed="'+(i===selected)+'" title="'+name+'" aria-label="'+name+'" data-color="'+i+'" style="background:'+c+'"></button>').join('')
function colors(cb){$$('[data-color]').forEach(b=>b.onclick=()=>{$$('[data-color]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});cb(+b.dataset.color)})}
function badge(out){
 const fur=[[gold,'金黄'],[paper,'奶白'],['#c2c4ec','灰紫'],['#ff9b77','橘色']]
 const jobs=['被窝暖床师','纸箱质检员','夜间跑酷教练','阳光收藏家','键盘总监','零食鉴定师','人类观察员','门口迎宾员']
 out.innerHTML='<div id="pass"></div><div class="toolrow">'+swatches(fur,data.coat)+'</div><div class="line" style="gap:10px"><div style="width:35%"><label for="ename" class="formLabel">猫猫大名</label><input id="ename" maxlength="6" placeholder="年糕"></div><div style="flex:1"><label for="job" class="formLabel">在家担任</label><input id="job" maxlength="9" placeholder="纸箱质检员"></div></div><div class="ctaRow"><button class="btn" id="different">'+ic('dice',19)+' 换个职位</button><button class="btn primary" id="download">'+ic('save',19)+' 带走工牌</button></div>'
 const n=$('#ename'),j=$('#job')
 n.value=data.catName;j.value=data.job
 const refresh=()=>{
   data.catName=n.value;data.job=j.value
   const font='font-family="Microsoft YaHei, PingFang SC, sans-serif" fill="'+ink+'" font-weight="bold" '
   const name=text(n.value.trim()||'年糕'),title=text(j.value.trim()||'纸箱质检员')
   $('#pass').innerHTML=S(R(0,0,340,200,0,'#ffc1b5','none')+R(14,14,312,172,14,paper,ink,3)+P('M14 51H326')+star(31,32,.65,gold)+
   '<text x="49" y="38" font-size="15" letter-spacing="1.4" '+font+'>TAMAKO</text><text text-anchor="end" x="308" y="38" font-size="13" '+font+'>家庭事务部</text>'+
   R(29,66,104,104,13,'#c4ddff',ink,2.4)+G('translate(81 125) scale(.81)',cat(fur[data.coat][0],1))+
   '<text x="149" y="99" font-size="'+Math.min(27,148/(n.value.trim().length||2))+'" '+font+'>'+name+'</text><text x="150" y="129" font-size="16" '+font+'>'+title+'</text>'+
   Array.from({length:32},(_,i)=>R(151+i*4.2,149,[2.5,1,2,3,1][i%5],16,0,ink,'none')).join('')+star(300,156,.7,gold,-7),340,200,'class="pass"')
   save()
 }
 n.oninput=j.oninput=refresh
 $('#different').onclick=()=>{const rest=jobs.filter(x=>x!==j.value);j.value=rest[Math.floor(Math.random()*rest.length)];refresh()}
 colors(i=>{data.coat=i;refresh()});refresh()
 $('#download').onclick=()=>png($('.pass'),'猫猫工牌')
}
function draw(out){
 const paints=[[ink,'墨蓝'],['#ff7468','珊瑚红'],['#ffbf23','橘黄'],['#36b887','绿松石'],['#9264eb','紫罗兰']]
 const stage=cloudBg()+G('translate(180 109) scale(1.18)',mainCloud)
 out.innerHTML=S(stage+'<g id="lines"></g>',360,190,'class="draw" role="img" aria-label="用手指或鼠标画在白云上"')+
 '<div class="toolrow">'+swatches(paints,0)+'<button class="round" id="undo" title="撤销" aria-label="撤销">'+ic('undo',19)+'</button></div><div class="ctaRow"><button class="btn" id="hint">'+ic('dice',19)+' 给点灵感</button><button class="btn primary" id="download">'+ic('save',19)+' 带走这朵云</button></div><p class="note" style="text-align:center" id="advice">用鼠标或手指随便画，画到云外也可以。</p>'
 const surface=$('.draw'),group=$('#lines'),lines=data.strokes
 let paint=0,drawing=null,current
 colors(index=>paint=index)
 function setLines(){
  group.innerHTML=lines.map(s=>P(s[0],'none',paints[s[1]][0],3.6)).join('')
  $('#undo').disabled=!lines.length
 }
 setLines()
 const pos=e=>{const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(surface.getScreenCTM().inverse());return [pt.x.toFixed(1),pt.y.toFixed(1)].join(' ')}
 surface.onpointerdown=e=>{
  if(drawing!==null||e.button!==0)return
  if(lines.length>=400){$('#advice').textContent='这朵云画满了，可以先带走它。';return}
  drawing=e.pointerId;surface.setPointerCapture(drawing)
  current=['M'+pos(e)+'l0.01 0',paint];lines.push(current);setLines()
 }
 surface.onpointermove=e=>{
  if(e.pointerId!==drawing)return
  if(current[0].length>22000)return
  current[0]+='L'+pos(e)
  group.lastElementChild.setAttribute('d',current[0])
 }
 surface.onlostpointercapture=surface.onpointerup=surface.onpointercancel=e=>{if(drawing===e.pointerId){drawing=null;save()}}
 $('#undo').onclick=()=>{if(drawing===null){lines.pop();setLines();save()}}
 $('#download').onclick=()=>png(surface,'云朵',1440)
 const hints=['加上一根天线，它能收到谁的消息？','给它画条尾巴，会变成什么？','一只袜子，一对翅膀，选一个试试。','画一位住在云上的小房客。','想象它刚吃了颗很酸的柠檬。']
 let h=0;$('#hint').onclick=()=>{$('#advice').textContent=hints[h++%hints.length]}
}
const walks=[
 ['寻找街角的脸','把两扇窗当作眼睛。你能找到一栋偷偷在笑的房子吗？'],
 ['黄色收集家','找到三件黄色的小东西。最后一件会是会动的吗？'],
 ['和影子捉迷藏','找一片长得像小动物的树影，给它取个名字。'],
 ['偶遇一个圆','除了车轮，今天还能找到哪些藏在城市里的圆？'],
 ['今天的背景音','在一张长椅上坐一会儿，数数能听见几种不同的声音。'],
 ['树叶调色盘','挑一棵喜欢的树，试试看能不能找出四种不同的绿色。']]
function walk(out){
 if(data.walk<0)data.walk=Math.floor(Math.random()*walks.length)
 save()
 const [title,desc]=walks[data.walk]
 out.innerHTML='<div class="walk">'+S(walkCover(),360,190,'style="width:160px;margin:auto;border-radius:50%;background:#ffe998"')+'<h3>'+title+'</h3><p>'+desc+'</p></div><div class="ctaRow"><button class="btn" id="newWalk">'+ic('dice',18)+' 再抽一张</button><button class="btn primary" data-open="walk" data-talk>'+ic('chat',18)+' 记下发现</button></div>'
 $('#newWalk').onclick=()=>{data.walk=(data.walk+1+Math.floor(Math.random()*(walks.length-1)))%walks.length;walk(out)}
}
