const scrawl=(path,stroke='#1e3051',w=6,fill='none')=>'<path d="'+path+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="'+fill+'"/>'
const grain=(seed,ink)=>{let rnd=randn(seed);return Array.from({length:700},()=>disk(Math.round(rnd()*600),Math.round(rnd()*400),(rnd()*1.6+.25).toFixed(1),ink)).join('')}
function benchMap(){
 let s=rect(0,0,600,400,'#ffd24d')
 const blue='#16467a',cream='#fff5d7'
 s+=scrawl('M-6 327Q42 387 164 314T392 290T613 260',cream,110)
 s+='<path d="M-6 326Q42 387 164 314T392 290T613 260" stroke="#f06545" stroke-width="7" stroke-dasharray="14 13" fill="none"/>'
 const r=randn(233)
 for(const [x,y,scale] of [[49,119,1.18],[514,126,1.1],[88,165,.73],[555,207,.74],[486,380,.82]]){
 s+='<g transform="translate('+x+' '+y+') scale('+scale+')">'+
 scrawl('M-30 31C-114 -1 -40 -110 6 -78C54 -107 105 21 31 34Z','none',0,'#268657')+scrawl('M0 85V-33M-27 -16L0 8L27 -11',blue,7)+'</g>'
 }
 s+='<g transform="translate(127 111) rotate(-6 176 90)">'+scrawl('M42 145L32 200M272 143L277 205M73 90L59 5M294 104L288 7',blue,15)+
 scrawl('M35 5H316L323 42H42ZM46 51H327L333 86H53ZM57 98H338L299 145H13Z',blue,6,'#ff693c')+
 scrawl('M12 145H299V163H14Z',blue,6,'#e24a31')+scrawl('M40 118H319',blue,4)+
 scrawl('M95 29L194 27M172 70H282M115 130H234',cream,3)+scrawl('M13 130L11 79L52 72M303 130V80L337 72V117',blue,8)+'</g>'
 for(let i=0;i<32;i++){let x=r()*600,y=r()*400;if((x<125||x>480||y<70)&&y<260)s+=scrawl('M'+x+' '+y+'l-7 -9m9 7l3 -11','#ec923d',4)}
 return svg(s+scrawl('M222 75L202 50M253 62L251 22M287 62L314 32',blue,8)+grain(14,'#fff2c1ab'))
}
function hardware(which){
 let a='',navy='#113b56',cream='#fff1cb'
 if(which==='cloth'){
 a=rect(0,0,600,400,'#435ddb')+'<g transform="translate(298 188) rotate(27)">'+rect(-53,-330,106,660,navy)
 for(let j=-17;j<=16;j++)a+=rect(j%2?-34:-6,j*22,40,19,'#96c6fe')
 a+=scrawl('M-56 -70Q-99 -66 -86 -23L-61 81Q0 115 61 81L85 -22Q96 -66 54 -70Z',navy,9,'#feac40')+scrawl('M-9 35L7 -20',navy,65)+scrawl('M-9 35L7 -20','#fbd06c',44)+scrawl('M7 -11L-3 -44L19 -105M-8 -106L-30 -56L-3 -10',cream,14)+'</g>'+scrawl('M161 72L211 99M206 28L233 78M289 11L273 55',cream,8)
 }else if(which==='sign'){
 a=rect(0,0,600,400,'#9edfe5')
 for(let j of [0,1])a+='<g transform="translate('+(j*223+183)+' 234) rotate('+(j?7:-7)+')">'+scrawl('M0 -94V-148H-60M9 -148H-10',navy,19)+scrawl('M-34 -86V-120H34V-86C84 -77 87 -58 86 -18L84 98Q84 126 52 126H-53Q-86 126 -86 98V-18Q-87 -73 -34 -86Z',navy,7,j?'#fc6d4f':'#ffd266')+scrawl('M-62 -43V47',cream,9)+disk(9,19,41,cream)+'</g>'
 for(let [x,y,h] of [[60,55,30],[282,154,44],[436,37,17],[562,151,39],[294,305,21]])a+=disk(x,y,h,'#fffae4aa')+disk(x-h*.25,y-h*.34,h*.22,'white')
 }else if(which==='music'){
 a=rect(0,0,600,400,'#478f7f')+'<g transform="translate(78 57) rotate(-7 200 160)">'+rect(-9,15,476,302,navy)+scrawl('M0 0Q117 -15 230 25Q325 -10 460 0V291Q310 285 230 312Q110 279 0 286Z',navy,4,cream)
 for(let i=0;i<11;i++)a+=scrawl('M24 '+(32+20*i)+'l172 18M265 '+(47+20*i)+'l163 -21','#c6bca4',4)
 a+=scrawl('M284 -36h113v269l-54 -41 -59 41Z','none',0,'#fc5939')+disk(337,60,27,'#ffd472')+scrawl('M229 26V303','#caad86')+'</g>'
 }else if(which==='press'){
 a=rect(0,0,600,400,'#ffb4c5')+'<g transform="translate(115 44) rotate(6 184 144)">'+rect(0,0,382,312,'#fff9e1')
 a+=scrawl('M46 157L178 35L315 182L261 137L262 263H105V105','#31358c',8)+scrawl('M140 261V192H191V265M297 125L289 35H235V84','#ea512e',8)+scrawl('M51 270L116 261L95 276L229 249L116 279L319 251L280 276L340 268','#60a067',10)+disk(54,48,33,'#ffb729')+'</g>'
 }else if(which==='bus'){
 a=rect(0,0,600,400,'#e4845e')
 for(let j=0;j<9;j++)a+=scrawl('M0 '+(40*j)+'l600 102','#ed9d71',5)
 a+='<g transform="translate(300 185) rotate(-8)">'+scrawl('M-200 99L-169 -86Q-162 -114 -137 -114H171Q204 -111 204 -71V99Z',navy,8,'#ffe0a1')
 for(let i=0;i<5;i++)a+=rect(-146+i*68,-74,58,84,'#327e8a')
 a+=rect(-187,42,382,40,'#da402f')
 for(let i of [-112,125])a+=disk(i,96,47,navy)+disk(i,96,22,cream)
 a+='</g>'
 }
 return svg(a+grain(22,'#ffecc782'))
}
const scene=(src,caption)=>({type:'image',src,caption})
const demoMedia={
 cat:[{type:'video',src:runSrc,poster:pics.run,duration:12,at:3.3,note:'从沙发落地的一瞬间',caption:'我照着夜里听到的动静画了 12 秒。第二段脚步特别快。'}],
 photos:[scene(pics.album,'同一张相片的两面。正面是姐妹俩，背面的日期是姑姑亲手写的。')],
 bench:[scene(benchMap(),'我画了张想象中的路线。想沿着长椅慢慢走，不必赶路。')],
 color:[{type:'video',src:videoSrc,poster:pics.dusk,duration:12,at:5.1,note:'天色刚要变蓝的一刻',caption:'我把两地的傍晚接在一段小动画里，想让家人能并排看各自的天空。'}],
 birds:[scene(pics.bird,'我把麦克风靠在窗边。爸爸看得见树枝在晃，却不知道刚才是谁在唱歌。')],
 kitchen:[scene(pics.recipe,'外婆做番茄炒蛋，从来不说用了几克盐。')],
 home:[scene(pics.window,'我试着画出奶奶记忆中的那扇窗。')],
 map:[scene(pics.shade,'出发前画的野餐图。中午的日头会移到哪边呢？')],
 route:[scene(pics.paper,'我们想带走这条山路的轮廓。')],
 ...Object.fromEntries([['sign','挤到手上才发现，拿错了。'],['cloth','就是这片小铁片断掉了。'],['music','我想把下一段故事，留给另一位读者。'],['press','外婆很喜欢小朋友画的这个家。'],['bus','窗外的风景很像。过了两站我才发现坐反了。']].map(([k,m])=>[k,[scene(hardware(k),m)]]))
}
const mediaOf=q=>q.media||demoMedia[q.id]||[]
const leadOf=q=>mediaOf(q)[q.lead||0]||mediaOf(q)[0]||{}
const durationLabel=n=>{let v=Math.max(0,Math.floor(n||0));return [Math.floor(v/60),v%60].map(i=>String(i).padStart(2,'0')).join(':')}
