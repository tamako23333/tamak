async ()=>{
const c=document.createElement('canvas');c.width=1080;c.height=608;document.body.append(c)
let g=c.getContext('2d')
const ink='#151831',creme='#fff2cb',gold='#ffcf4e',fur='#f59b43',stripe='#b64329'
const box=(x,y,w,h,col,r=0)=>{g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
const oval=(x,y,w,h,col,a=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()}
const pen=(d,col,w=0)=>{let p=new Path2D(d);if(!w){g.fillStyle=col;g.fill(p)}else{g.lineCap='round';g.strokeStyle=col;g.lineWidth=w;g.stroke(p)}}
const label=(m,x,y,s,col=creme,font='Microsoft YaHei')=>{g.fillStyle=col;g.font='bold '+s+'px '+font;g.fillText(m,x,y)}
const room=document.createElement('canvas');room.width=1080;room.height=608;g=room.getContext('2d')
let r=932;const rand=()=>((r=r*16807%2147483647)/2147483647)
let grad=g.createLinearGradient(0,0,860,580);grad.addColorStop(0,'#393477');grad.addColorStop(1,'#105d73')
box(0,0,1080,490,grad)
box(0,413,1080,31,'#181e49')
box(0,435,1080,173,'#4c4668')
for(let j=0;j<5;j++){box(0,435+j*38,1080,3,'#24274b');for(let i=0;i<6;i++)box(i*215-(j*89)%215,435+j*38,3,38,'#333454')}
box(560,25,369,303,'#122447',6);box(574,39,341,268,'#2e5091')
for(let i=0;i<77;i++)oval(585+rand()*320,56+rand()*128,1.2,1.75,creme)
oval(794,123,43,43,creme);oval(780,112,40,40,'#2e5091')
for(let i=0;i<9;i++){
 let x=574+38*i,y=213-Math.floor(rand()*52)
 box(x,y,37,307-y,'#1d3266')
 for(let b=0;b<5;b++)for(let k=0;k<2;k++)if(rand()<.55)box(x+6+k*15,y+7+b*15,8,8,rand()<.75?'#48669d':gold)
}
box(703,34,13,279,'#112247');box(548,304,391,17,'#20234f',4)
pen('M580 321H916L1120 608H309Z','#69c7e626')
pen('M704 321H724L765 608H726Z','#24274b33')
for(let i=0;i<4;i++)box(498+i*22,-19,43,395+i*9,i%2?'#3f5687':'#323666',16)
box(198,66,125,138,ink,4);box(204,73,113,125,'#cf8345');box(210,79,101,113,'#ddae7e')
oval(260,114,21,21,'#db5555');pen('M211 161L248 120L273 143L284 131L310 170V192H211Z','#2b7069')
oval(201,483,255,25,'#222141')
box(15,233,365,149,'#192048',34);box(11,226,351,149,'#6d7cc1',30)
box(14,237,165,134,'#58579b',24);box(185,237,175,134,'#525896',23)
for(let x of [45,322])box(x,399,23,83,ink,4)
box(0,336,397,109,'#232955',22);box(0,334,367,62,'#727abd',21);box(-26,299,92,148,'#404980',23)
box(61,284,85,51,'#c85b5f',16);pen('M78 299l16 16 15 -16 17 16','#f9b15a',6)
oval(861,507,184,54,'#27284e');oval(861,501,184,54,'#d57353');oval(861,498,164,43,'#c25353');oval(861,496,156,39,'#e58a63')
for(let i=0;i<15;i++){let x=987+rand()*45,y=154+rand()*182;pen('M1023 384L'+x+' '+y,'#1a3e50',5);oval(x,y,22,54,i%2?'#25867e':'#144956',rand()*3)}
pen('M963 339H1081L1068 455Q1023 467 980 455Z','#22294e');box(959,335,132,23,'#396080',6)
for(let i=0;i<48000;i++)box(rand()*1080,rand()*608,1.25,1.25,rand()>.5?'#fdd7b621':'#0806212b')
g=c.getContext('2d')
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
function kitty(x,y,t,dir,run,jump,squash){
 g.save();g.translate(x,y);g.scale(dir*(1+squash*.16),1-squash*.3)
 const swing=run*Math.cos(t*19),w=6*Math.sin(t*4),bob=6*run*Math.sin(t*38)
 const tail='M-38 -53C-99 '+(-40+w)+' -104 '+(-133+run*68+w)+' -147 '+(-100+run*70+w)
 pen(tail,stripe,18);pen(tail,fur,14);oval(-147,-100+run*70+w,10,9,creme)
 const leg=(a,offset,col)=>{
 let dx=offset*swing*29+(a>0?18:-28)*jump
 let dy=(offset>0?Math.max(0,-swing):Math.max(0,swing))*16
 pen('M'+a+' -44 Q'+(a-4)+' -15 '+(a+dx)+' '+(-8-dy),col,16)
 oval(a+dx+3,-7-dy,11,7,creme)}
 leg(-23,-1,stripe);leg(45,1,stripe)
 oval(0,-55+bob,62+run*7,35,fur);oval(4,-43+bob,49,22,'#ffd292')
 leg(-37,1,fur);leg(34,-1,fur)
 for(let i=-1;i<=1;i++){g.save();g.translate(-10+16*i,-85+bob);pen('M-6 0Q-3 16 6 20L5 0Z',stripe);g.restore()}
 g.translate(54,-82+bob);g.rotate(run*.1)
 pen('M-32 -6L-31 -50L-5 -30H10L32 -52L37 1Z',fur);pen('M-26 -21L-26 -40L-14 -25ZM20 -24L29 -42L29 -20Z','#e06964')
 oval(2,0,40,34,fur);oval(13,14,24,15,creme);pen('M-9 -32L-4 -19L1 -32M5 -32L9 -19L15 -32',stripe)
 for(let a of [-4,26]){oval(a,-3,8,t%3<.1?1:11,ink);if(t%3>=.1)oval(a+2,-7,2.7,3,'white')}
 oval(13,11,5,3,stripe);pen('M-10 11L-43 6M-10 16L-42 20M33 12L48 9M33 18L47 21',creme,2)
 g.restore()
}
function frame(q){
 const t=q*12;g.drawImage(room,0,0)
 const f=clamp((t-2.2)/1.1),r=ease((t-3.3)/1.52),h=ease((t-5.6)/2.1),l=ease((t-8.25)/1.8)
 const dx=192+326*f+356*r-675*h+547*l,dy=334+157*f-141*Math.sin(f*Math.PI)
 const speed=Math.min(1,4*(Math.sin(f*Math.PI)+Math.sin(r*Math.PI)+Math.sin(h*Math.PI)+Math.sin(l*Math.PI)))
 const dir=t<5.45||t>8.15?1:-1
 oval(dx,f===0?331:494,88,11,'#080d2555')
 kitty(dx,dy,t,dir,speed,Math.sin(f*Math.PI),.1+.06*Math.cos(4*t)+.6*Math.max(0,1-7*Math.abs(t-3.33)))
 for(let [start,x,m] of [[3.3,520,'咚！'],[6.82,440,'哒哒哒…'],[10,744,'扑通']]){
   let a=t-start;if(a<0||a>1.28)continue;g.save();g.globalAlpha=clamp(1.3-a)
   for(let i=0;i<2;i++){let k=clamp((a-.12*i)*1.6);g.beginPath();g.ellipse(x,495,155*k,36*k,0,0,7);g.strokeStyle=i?gold:creme;g.lineWidth=5*(1-k);g.stroke()}
   label(m,x-35,324-49*a,38,gold);g.restore()
 }
 box(37,36,137,40,'#121939c9',20);oval(59,56,6,6,'#ff785a');label('03 : 1'+(t<6?'6':'7'),76,64,21,creme,'Consolas')
 const text=t<2.2?'凌晨三点，橘子醒了。':t<5.45?'沙发跳下来的那一下？':t<8.15?'还是冲过走廊的这几步？':'只买了一块垫子，该铺在哪儿呢？'
 box(250,537,580,46,'#0d1332dd',22);g.textAlign='center';label(text,540,569,23);g.textAlign='start'
}
const chunks=[],stream=c.captureStream(25),rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:2000000})
const end=new Promise(ok=>rec.onstop=ok);rec.ondataavailable=e=>chunks.push(e.data);frame(0);rec.start()
const start=performance.now()
await new Promise(ok=>{function tick(){let q=clamp((performance.now()-start)/12000);frame(q);if(q<1)requestAnimationFrame(tick);else ok()}tick()})
rec.stop();await end;stream.getTracks().forEach(t=>t.stop())
const vid=await new Promise(ok=>{let f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.readAsDataURL(new Blob(chunks))})
frame(.237)
return [vid,c.toDataURL().split(',')[1]]
}
