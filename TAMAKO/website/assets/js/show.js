Object.assign(paths,{
 play:'M7 4L20 12 7 20Z', picture:'M5 3.5H19Q21 3.5 21 6V18Q21 20.5 19 20.5H5Q3 20.5 3 18V6Q3 3.5 5 3.5ZM3 16L9 10 16 18M12 13L16 9 21 14M15 7.7h.2',
 mic:'M4 10V14M8 5V19M12 2V22M16 8V16M20 6V18',
 album:'M2 7V20Q2 22 4 22H17M8 2H20Q22 2 22 4V15Q22 17 20 17H8Q6 17 6 15V4Q6 2 8 2ZM6 14L13 7 21 15',
 msg:'M6 18C0 14 1 3 12 3S25 17 15 20Q12 21 9 20L4 22Z M8 11h.2M12 11h.2M16 11h.2',
 next:'M9 5l7 7-7 7',prev:'M15 5l-7 7 7 7',clock:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0 M12 7V12L15 14',
 camera:'M2 6H15V18H2ZM15 10L22 6V18L15 14Z'
})
const paint=[['#ffdc73','#2f2a59'],['#2c577e','#fff3d4'],['#f59b89','#371e51'],['#bcdfb9','#133c43'],['#cbc1ff','#232151']]
const featured=[
 ['cat','凌晨三点，我家猫<br>到底在跑哪条路线？','楼下邻居又被吵醒了。我只有一块隔音垫，铺在哪儿才好？',pics.midnight],
 ['color','同一分钟，<br>你那边的天是什么颜色？','姐姐搬去西边以后，我们好像再也没见过同一个黄昏。',pics.dusk],
 ['home','搬了家，怎么让奶奶<br>再看看老屋窗外的雨？','我只有一段老街的录像、一张照片，还有一部旧手机。',pics.window]]
let spot=0,autoplayQ=''
const star='<svg viewBox="0 0 28 28" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M12 1Q13 12 23 14Q13 15 12 27Q11 16 1 14Q10 13 12 1M23 0Q23 5 28 6Q23 6 23 11Q22 6 18 6Q22 5 23 0"/></svg>'
const accent='<svg class="splash" viewBox="0 0 1200 394" width="100%" height="100%" fill="none" stroke="#ffda56" stroke-width="4.4" stroke-linecap="round" aria-hidden="true"><path d="M645 117L620 92M665 100L656 66M626 144L597 140"/><path d="M1040 121Q1069 71 1091 96Q1115 121 1070 139L1060 155M1051 175l-1 3" stroke-width="6" transform="rotate(-13 1050 130)"/><path stroke="#fff0ac" stroke-width="2.8" stroke-dasharray="7 10" d="M472 402C457 355 512 332 558 346S598 388 564 375S574 297 641 305"/><path stroke-width="3" d="M628 290L646 305 626 318"/></svg>'
function showSpot(){
 const [id,title,talk,src]=featured[spot],q=getQ(id),el=$('#spot')
 el.innerHTML='<div class="featureArt feat'+spot+'"><img alt="" src="'+src+'"></div>'+(spot===0?accent:'')+
 '<div class="headline"><div class="headBy">'+star+'今日好奇 <i></i>'+by(q.by)+'</div><h1><button data-go="q/'+id+'">'+title+'</button></h1><p>'+talk+'</p><div class="spotActs">'+
 (spot!==2?'<button class="playClip" data-film="'+id+'">'+ic('play',16)+'看短片 <span>00:12</span></button>':'<button class="playClip" data-go="q/home">看看他们怎么试 '+ic('arrow',16)+'</button>')+
 '<button class="joinSpot" data-go="q/'+id+'">一起想想 '+ic('arrow',18)+'</button></div></div>'+
 '<div class="selector"><span>0'+(spot+1)+' <i></i> 03</span><button data-slide="-1" aria-label="上一个问题">'+ic('prev',17)+'</button><button data-slide="1" aria-label="下一个问题">'+ic('next',17)+'</button></div>'
}
function snippets(q){
 let m=leadOf(q),src=m.poster||(m.type==='image'&&m.src),list=mediaOf(q)
 let ico=m.type==='video'?'play':m.type==='audio'?'mic':list.length>1?'album':'picture'
 let title=m.type==='video'||m.type==='audio'?(m.duration?durationLabel(Math.round(m.duration)):m.type==='video'?'视频':'声音'):list.length>1?list.length+' 段':''
 const tag=(title||m.at!=null)?'<span class="length '+ico+'">'+ic(ico,14)+title+'</span>':''
 let k=paint[q.tone??(q.id.charCodeAt(q.id.length-1)%paint.length)]||paint[0]
 let code=m.type==='audio'?'<span class="waves">'+Array.from({length:44},(_,i)=>'<i style="height:'+Math.round(4+Math.abs(Math.cos(i*i)*Math.sin(i*.21))*84)+'%"></i>').join('')+'</span>':'<span class="paperWords">'+esc((q.intro||(q.title?'「 '+q.title+' 」':'喜欢的一瞬间，也可以是个好问题。')).slice(0,35))+'</span>'
 return (src?'<img class="shot" src="'+esc(src)+'" alt="'+esc(m.caption||'')+'" loading="lazy">':('<span class="typeCover" style="background:'+k[0]+';color:'+k[1]+'">'+code+star+'</span>'))+tag
}
const empath=q=>'<button data-also="'+q.id+'" aria-label="我也有这困扰" title="我也有这困扰" aria-pressed="'+activeQ(q)+'" class="echo '+(activeQ(q)?'yes':'')+'">'+ic('same',18)+'</button>'
function qCard(q){
 const n=logs(q).length,v=verdict(q)
 return '<article class="qrow"><div class="poster"><button class="see" data-go="q/'+q.id+'" aria-label="'+esc(q.title)+'">'+snippets(q)+'</button>'+empath(q)+'</div>'+
 '<button class="question" data-go="q/'+q.id+'">'+esc(q.title)+'</button>'+
 (v?'<p class="verdictLine"><b>'+keyType[v[1]]+'</b> '+esc(v[2])+'</p>':'')+
 '<div class="line participants">'+by(q.by)+'<button class="how" data-go="q/'+q.id+'">'+(n?ic('msg',16)+n+' 条回应':'一起想想 '+ic('arrow',15))+'</button></div></article>'
}
function front(){
 const items=allQ(),z=query.value.trim().toLowerCase(),base=!z&&(!filter||filter==='全部')
 const matches=(w)=>String(w).toLowerCase().includes(z)
 let curated=['photos','color','birds','bench','kitchen','bus','cloth','sign','music','map','press','home','route','cat']
 const rank=q=>verdict(q)?.[1]==='again'?-3:curated.includes(q.id)?curated.indexOf(q.id):-1
 const list=[...items].sort((a,b)=>rank(a)-rank(b)).filter(q=>(!base||q.id!=='cat')&&(!filter||filter==='全部'||stage(q)===filter||filter==='我也遇到'&&activeQ(q)||filter==='影像'&&mediaOf(q).some(m=>m.type!=='image'))&&matches([q.title,q.intro,q.topic,person(q.by).name,...logs(q).flat(),...mediaOf(q).map(m=>m.caption)]))
 const selected=items.filter(q=>linked(q).length&&logs(q).some(r=>r[0]!==q.by&&['idea','try','connect'].includes(r[1]))).sort((a,b)=>Number(!!linked(b)[0]?.user)-Number(!!linked(a)[0]?.user))
 const others=z?works.filter(w=>publicWork(w)&&matches([w.name,w.topics,w.intro,person(w.author).name])):[]
 $('#spot').hidden=!base;if(base)showSpot()
 $('#questions').innerHTML='<div class="fieldTitle"><h2>'+(z?'搜到的问题':'大家在好奇什么？')+'<svg viewBox="0 0 36 31" width="31" height="27" stroke="#eda60b" stroke-width="4" fill="none" stroke-linecap="round"><path d="M4 18L8 3M12 21L26 8M18 28L32 26"/></svg></h2>'+
 '<div class="qfilters">'+['全部','等待回应','一起在试','已有尝试','帮上忙了','我也遇到'].map(tag=>'<button data-queue="'+tag+'" class="'+((filter||'全部')===tag?'active':'')+'">'+tag+'</button>').join('')+'</div></div>'+
 (list.length?'<div class="curios">'+list.map(qCard).join('')+ (base?'<button class="askTile" data-go="ask"><img src="'+egg+'" alt=""><b>你呢，最近在琢磨什么？</b><span>发个问题 '+ic('arrow',18)+'</span></button>':'')+'</div>':'<div class="emptybox"><p>这里还没有对应的提问。</p><button class="secondary" data-go="ask">把你的经历写下来</button></div>')+
 (others.length?sub('相关作品')+grid(others,'series'):'')
 $('#connections').innerHTML=(base?'<div class="line"><h2>后来，他们一起做了什么？</h2><button class="more" data-view="explore">去漫游 '+ic('arrow',16)+'</button></div><div class="together">'+selected.slice(0,4).map(q=>resultRow(q,linked(q).at(-1))).join('')+'</div>':'')+'<button class="guides" data-act="rules">这里欢迎哪些问题？ '+ic('arrow',16)+'</button>'
}
function reel(q){
 return mediaOf(q).map((m,i)=>{
 let timed=m.type==='video'||m.type==='audio',src=esc(m.src)
 let body=timed?'<'+m.type+' id="take'+i+'" controls playsinline preload="metadata" '+(m.poster?'poster="'+esc(m.poster)+'"':'')+' src="'+src+'"></'+m.type+'>':'<img src="'+src+'" alt="'+esc(m.caption||q.title)+'">'
 return '<figure class="take">'+body+(m.caption?'<figcaption>'+esc(m.caption)+'</figcaption>':'')+(timed?'<div class="cueBtns">'+(m.at!=null?'<button data-seek="'+i+'" data-at="'+m.at+'">'+ic('play',15)+durationLabel(m.at)+' '+esc(m.note||'看这里')+'</button>':'')+'<button data-cite="'+i+'">'+ic('msg',16)+'回应这一秒</button></div>':'')+'</figure>'
 }).join('')
}
function qTop(q,my){
 let b=my?'<button class="under" data-go="ask/'+q.id+'">'+ic('pen',15)+'编辑问题</button>':topicsHTML([q.topic])
 return '<div class="line">'+by(q.by,true)+b+'</div><h1>'+esc(q.title)+'</h1>'+reel(q)+(q.intro?'<p>'+esc(q.intro)+'</p>':'')
}
function jumpMoment(i,time){
 const v=$('#take'+i)
 if(!v)return
 v.scrollIntoView({block:'center'})
 v.currentTime=time
 v.play().catch(()=>notify('可以点击播放器播放这段媒体。'))
}
function cueComment(s,q,mediaKey){
 const m=s.match(/^\[第(\d+)段 (\d+):(\d+)\] /)
 if(!m)return esc(s)
 const i=mediaKey?mediaOf(q).findIndex(v=>v.uid===mediaKey):+m[1]-1
 if(!['video','audio'].includes(mediaOf(q)[i]?.type))return esc(s)
 return '<button class="replay" data-seek="'+i+'" data-at="'+(+m[2]*60+(+m[3]))+'">'+ic('play',12)+('第'+(i+1)+'段 '+m[2]+':'+m[3])+'</button> '+esc(s.slice(m[0].length))
}
document.addEventListener('click',e=>{
 const d=e.target.closest('button')?.dataset;if(!d)return
 if(d.slide){spot=(spot+ +d.slide+featured.length)%featured.length;showSpot()}
 if(d.film){autoplayQ=d.film;go('q/'+d.film)}
 if(d.seek!=null)jumpMoment(d.seek,+d.at)
 if(d.cite!=null){
   const v=$('#take'+d.cite);v.pause()
   const s=$('#say');s.value='[第'+(+d.cite+1)+'段 '+durationLabel(v.currentTime)+'] '+s.value.replace(/^\[第\d+段 \d+:\d+\] /,'')
   if($('#kindQ').value==='idea')$('#kindQ').value='detail'
   s.focus();s.scrollIntoView({block:'center'})
 }
})
document.addEventListener('play',e=>{for(const v of $$('audio,video'))if(v!==e.target)v.pause()},true)
