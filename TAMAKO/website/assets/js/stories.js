const members={
 momo:{name:'桃子汽水',bio:'看老照片的时候，我喜欢先把它翻过来。',color:'#ffc0bd',mark:'petal',now:'想让相册背面的故事，和正面的笑脸一起留得久一点。',picks:['rain','printer','sun'],series:'相册里的星期天',banner:'album'},
 lin:{name:'林间电波',bio:'修旧收音机，也拆过两台坏相框。最近总想给看不见的牵挂做个开关。',color:'#ffce9e',mark:'house',now:'想让一颗按钮把两张相隔千里的饭桌连起来。',picks:['blanket','bird','dusk'],series:'想念也有开关',banner:'window'},
 nan:{name:'南风慢一拍',bio:'带一只保温杯出门，用脚记路。攒了一抽屉地图和几根没削完的铅笔。',color:'#afd7fe',mark:'hill',now:'把走过的坡度折成纸样，试试什么样的山能站起来。',picks:['sun','shade','printer'],series:'走完一条路之后',banner:'vase'},
 qi:{name:'七点三分',bio:'追着太阳的影子散步。收集清晨的鸟叫、下午的树荫和傍晚的色温。',color:'#bbe4aa',mark:'bird',now:'在同一张长椅上坐过四季，想给它做一份小小的物候志。',picks:['dusk','roads','recipe'],series:'在附近过四季',banner:'bird'},
 yu:{name:'阿沅的放映室',bio:'白天记录一家人的小动作，晚上做不会结束的短片。喜欢画光线落在东西上的样子。',color:'#e2ccff',mark:'moon',now:'找不同城市的朋友，一起拍下同一分钟的天空。',picks:['window','paper','bird'],series:'留住很短的一刻',banner:'dusk'}
}
const groups={
 '远方的日常':['一扇窗、一条纸带、几声锅响。能不能把一个人的日常送到另一个人手里？','window'],
 '自制机器':['从一只按钮开始，拆开一件旧物，让它第一次做点别的事。','printer'],
 '城市散步':['有人把街巷变成线条，有人在同一片草地坐上整个下午。','roads'],
 '观天记':['抬头看同一片天空，把它的变化记在针脚、玻璃和影子上。','sun'],
 '自然观察':['追一段鸟鸣，走一座山，记住那些只有出门才能撞见的小事。','bird'],
 '数据手作':['借一段路、一组气温或一张地图，做一件双手可以捧住的东西。','vase'],
 '影像与动画':['我们在画面之间，留了一点时间给风、车窗和一阵雨。','dusk']}
const track={
window:['lin','远方的日常','自制机器','观天记'],printer:['lin','自制机器','远方的日常'],rain:['lin','影像与动画','自制机器','观天记'],
vase:['nan','数据手作','自然观察'],roads:['nan','城市散步','数据手作'],paper:['nan','数据手作','城市散步'],
bird:['qi','自然观察','城市散步'],shade:['qi','城市散步','自然观察','观天记'],blanket:['qi','观天记','数据手作','远方的日常'],
sun:['yu','观天记','影像与动画'],recipe:['yu','远方的日常','影像与动画'],dusk:['yu','影像与动画','城市散步','观天记']}
const relationship={paper:'vase',rain:'window',dusk:'sun',printer:'window',vase:'roads',shade:'bird',sun:'window',recipe:'printer',blanket:'sun'}

function mountain(){
 const heights=[184,144,151,127,136,92,113,104,128,131,108,61,47,88,75,118,123,160,168,137,117,130,124,167,184]
 let p=heights.map((h,i)=>(36+22*i)+','+h).join(' '),body=rect(0,0,600,400,'#ede5d7')
 for(let j=0;j<4;j++)body+='<polyline points="'+p+'" transform="translate(0 '+(j*9+40)+')" fill="none" stroke="#eb6a39" stroke-width="3" opacity="'+(1-j*.23)+'"/>'
 body+='<polygon points="36,315 '+p+' 564,315" transform="translate(0 40)" stroke="#193e56" stroke-width="2" fill="#fff9e9"/>'
 heights.forEach((h,i)=>{body+='<path stroke="#557a93" stroke-width="1.5" stroke-dasharray="4 5" d="M'+(36+22*i)+' '+(h+40)+' V355"/>'})
 body+='<polyline points="'+p+'" transform="translate(0 46)" fill="none" stroke="#ed5e38" stroke-width="4"/>'
 return svg(body+disk(89,81,34,'#ef7741'))
}
pics.paper=mountain()
const rand=randn(125)
let drops=Array.from({length:44},(_,i)=>'<i style="--l:'+Math.floor(rand()*98)+'%;--d:'+(-rand()*7).toFixed(2)+'s;--s:'+(1.3+rand()*3.3).toFixed(2)+'s"></i>').join('')
const rimg=rect(0,0,600,400,'#13374c')+disk(384,104,37,'#fff2c9')+Array.from({length:40},(_,i)=>rect(i*16,201+rand()*100,18,207,'#091c34')+rect(i*16+4,308+rand()*42,6,10,i%3?'#e4a954':'#c5e8ed')).join('')+Array.from({length:66},()=>'<path d="M'+~~(rand()*600)+' '+~~(rand()*400)+'l-3 25" stroke="#c7e6ff" stroke-width="2" opacity=".53"/>').join('')
pics.rain=svg(rimg)
const rainHtml='<style>html,body{margin:0;overflow:hidden}main{overflow:hidden;position:relative;background:#0e253a;aspect-ratio:1.7}svg{width:100%;height:auto;display:block}i{position:absolute;top:-45px;left:var(--l);background:linear-gradient(transparent,#bfe5ff);width:1.7px;height:39px;opacity:.75;animation:drip var(--s) var(--d) infinite linear}@keyframes drip{from{transform:translate(17px,0) rotate(8deg)}to{transform:translate(-35px,calc(65vw + 80px)) rotate(8deg)}}@media(prefers-reduced-motion:reduce){i{animation-play-state:paused}}</style><main><svg viewBox="0 0 600 400">'+rimg+'</svg>'+drops+'</main>'
const chapters={
window:['先留一扇真窗','我最想留住的，是厨房的窗沿。下雨时，台阶先变成墨色，再过一会儿，对门的灯会亮起来。天气应用上的一把小伞装不下这些事。','木框里的三层光','最里面放旧屏幕，播一段固定机位的街景。中间垫一层半透明薄片，把灯晕留在照片前面。最外面是一块可以取下来的透明片，试着给它加上一层移动的雨丝。','小窗可以不联网','先把收集好的晴天和雨天片段放在本地。转动旋钮，就从此刻的天空切到记忆里的傍晚。等确定喜欢这扇窗，再决定要不要让两地天气同步。'],
printer:['给画留一条回家的路','小票纸够窄，画一只猫不用把身体画完，猫尾巴可以接着下一张。这种小小的不方便，倒像是一封信的开头。','先把线画粗','纸上写细小的字很容易糊，先试两种不同粗细的笔。最想问收信的人，三天后她还会留着哪张纸？'],
roads:['先找那条断掉的线','从一块空白开始。路在这里消失，又从另一边冒出来，空白中间也许是一条河、一座山，或者很大的车站。','走过的地方会发亮','试试只给走过的路上色。过几年再画一次，你可能会发现明明没有搬家，熟悉的城市却缩到了完全不同的一角。'],
vase:['从背包里掏出一条线','把横轴当作沿着山路走过的距离，把纵轴当作海拔。纸条围成圆，路就多了一个过去没见过的背面。','首尾相遇的地方','出发点和终点常常不在同一高度。可以保留这个落差，让它自然形成插花用的一处豁口。'],
bird:['听出两种早晨','同一次啼叫，关着窗听像一句口哨，开窗后才听见第二只鸟在回答。最好给原来的问题留一小块位置，让新发现挤进来。','一本可以手写的到访簿','我想把时间写在左边，鸟鸣画在右边。认不出的就先留白，秋天再看看同一页。'],
blanket:['给记忆配一组颜色','可以先把特别想记住的日子挑出来，再找一根和记忆相近的线。最热的一天，也许反而该是空调房里的蓝。'],
shade:['一个人坐过的地图','在纸上写下坐下和起身的时间，留一块空白标出太阳走到哪一边。几张这样的纸已经是一张很好用的地图。'],
sun:['让每个人都留在画面外','我想把画面里的地平线放在同样的高度。这么一来，不同地方的太阳就好像是在同一条街上慢慢走过去。'],
recipe:['别忘了锅铲的声音','字幕可以写「翻炒」，但很难告诉你铲子什么时候开始变沉。一句话录两遍，第一次只录锅，第二次请她边做边讲。']}
const B=(type,text,extras)=>({type,text,...extras})
const section=t=>B('heading',t),para=t=>B('text',t),cite=t=>B('quote',t)
const visual=(src,caption)=>({type:'image',src,caption})
works.push({id:'dusk',name:'末班车经过黄昏的十二秒',intro:'一段用代码画出来的无声短片。',type:0,blocks:[
 {type:'video',src:videoSrc,caption:'《经过》  /  00:12  /  原创无声短片',poster:pics.dusk},cite('把一座城市的灯一盏一盏地点亮，列车什么时候驶过才刚刚好？'),
 section('先画远处，再让近处动起来'),para('四层山脊慢慢向右移动。最近的草坡快一点，最后才是电线杆和列车。窗户亮起来的次序留给一组固定的随机数，让下一次回来看见的仍然是同一座城。'),
 section('这段黄昏从哪里来'),para('最初的想法是把几个地方同一刻的天空拼起来。这次动手时换了一个方向，把同一个地方的许多个时刻接起来。'),visual(pics.sun,'最初的色带草图。画面沿时间展开，地平线留在原处。'),cite('下一段，想等列车开远后再多留三秒。')]},
 {id:'rain',name:'雨有多少种速度？',intro:'一页会落雨的窗景，只用 SVG 和 CSS。',type:0,blocks:[{type:'html',text:rainHtml,caption:'动态研究 01  /  每一道雨线都有自己的起点和速度'},section('纸窗外的第二层'),para('最初给每滴雨安排了相同的速度。远远看过去，它们很像一面电梯门。于是把时间错开，让一些雨丝匆匆落下，另一些在玻璃上停得更久。'),section('留几块静止的地方'),para('房子、月亮、窗灯都保持不动。给眼睛一个固定的参照物，细小的雨线才看得清。可以从下面的创作入口把这段动画带入编辑器，改颜色、换远景，或者拆掉整座城市。')]},
 {id:'paper',name:'沿着山脊，折一张会站立的纸',intro:'花器动手之前，先用一张纸试试看。',type:0,blocks:[visual(pics.paper,'自制折线纸样 · 虚线表示折痕，山形使用示意数据'),section('把一整天放在掌心里'),para('先让纸条首尾一样高，留下二十四个等宽的小面。沿斜线剪掉上方的纸，顺着虚线轻轻折出角度。纸条不必围成正圆，握住其中一段，看看另一面向哪里倒。'),cite('最陡的那一坡，折完反而只剩了一条短短的斜线。'),section('下一步'),para('如果重新做，我想让每一折的宽度代表停下来看风景的时间。坐得最久的那一段，可以留给一行小字。'),visual(pics.vase,'最初的花器构想 · 概念效果图')]})
for(const w of works){
 const [author,...topics]=track[w.id];Object.assign(w,{author,topics,parent:relationship[w.id],theme:['lin','qi'].includes(author)?'pine':w.id==='dusk'?'midnight':'cream'})
 if(w.blocks)continue
 const ch=chapters[w.id]||[]
 w.blocks=[visual(pics[w.id],w.type===1?'概念效果图 · 尚未制作实物':w.type===0?'主题配图 · 原作链接见下方':'构想草图'),cite(w.question),para(w.why)]
 if(w.links)for(const [t,url] of w.links)w.blocks.push({type:'link',text:t,src:url})
 for(let i=0;i<ch.length;i+=2){
  w.blocks.push(section(ch[i]),para(ch[i+1]))
  if(w.id==='window'&&i===2)w.blocks.push({type:'html',text:rainHtml,caption:'小窗的动态草图 · 窗外的城市静止，雨滴各自落下。'})
  if(w.id==='vase'&&i===0)w.blocks.push(visual(pics.paper,'器口展开后的纸样试验'))
  if(w.id==='sun')w.blocks.push({type:'video',src:videoSrc,caption:'从这个想法衍生的短片《经过》 · 无声',poster:pics.dusk})
 }
 w.blocks.push(section(w.type===0?'从这里继续探索':'可以先试的一小步'),para(w.start),cite(w.open))
}
types[0]='已有作品'
const seedCount=works.length
const seeded=new Map(works.map(w=>[w.id,w]))
function artFace(id){
 let person=members[id]
 if(!person||id==='me')return egg
 let a='<g fill="none" stroke="#222147" stroke-width="13" stroke-linejoin="round" stroke-linecap="round">'
 if(person.mark==='petal')a+='<path d="M150 70C106 12 188 -7 182 54C219 3 259 84 204 91C270 96 226 164 188 134C211 202 125 194 143 147C87 202 53 124 106 117C31 94 104 24 150 70Z" fill="#fffbea"/><circle cx="156" cy="102" r="22" fill="#ffcc43"/>'
 if(person.mark==='house')a+='<path fill="#fff9de" d="M98 192V92H205V192Z M63 101L150 31L237 101Z"/><path d="M135 190V148H169V190M154 46V17" />'
 if(person.mark==='hill')a+='<circle cx="193" cy="63" r="33" fill="#ffd558"/><path fill="#f8faff" d="M56 183L125 51L203 183ZM166 183L202 116L245 183Z"/><path d="M105 93l21 17 21-18"/>'
 if(person.mark==='bird')a+='<path fill="#ffdf63" d="M60 176Q87 149 96 94C107 15 222 26 210 116Q208 205 60 176Z"/><path d="M213 86l24 14-24 9M126 121l-25 24M140 180l-4 14M171 178l7 14"/><circle cx="175" cy="81" r="5"/>'
 if(person.mark==='moon')a+='<path fill="#fff6ce" d="M136 40C1 84 109 279 224 154Q111 149 136 40Z"/><path fill="#ffd755" d="M196 25L207 58L236 72L205 83L194 112L184 82L155 72L188 60Z"/>'
 return svg(rect(0,0,600,400,person.color)+'<g transform="translate(35 -9) scale(1.75)">'+a+'</g></g>')
}
function person(id){return id==='me'?{name:data.nick||'我的万事屋',color:'#ffe7a7',bio:data.bio||'先把好奇的事写下来，慢慢试。',now:'',series:'我的作品',picks:id===joinUser()?data.picks:[]}:members[id]||members.lin}
