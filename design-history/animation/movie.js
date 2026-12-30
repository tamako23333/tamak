async () => {
const c=document.createElement('canvas');c.width=1080;c.height=608;document.body.appendChild(c);const g=c.getContext('2d')
let seed=24355;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const stars=Array.from({length:175},()=>[rnd()*1080,rnd()*300,rnd()*1.65+.45,rnd()*6])
const boxes=Array.from({length:70},()=>[rnd()*1160-42,325+rnd()*100,20+rnd()*45,rnd()])
const ease=k=>Math.max(0,Math.min(1,k)), rgb=(a,b,p)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*p)).join()+')'
const r=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)}
const disc=(x,y,rad,f)=>{g.beginPath();g.arc(x,y,rad,0,Math.PI*2);g.fillStyle=f;g.fill()}
function frame(q){
 let t=q*q*(3-2*q),p=ease(t*1.12)
 const sky=g.createLinearGradient(0,0,0,445)
 sky.addColorStop(0,rgb([74,120,183],[12,21,59],p))
 sky.addColorStop(.43,rgb([246,160,130],[31,55,104],p))
 sky.addColorStop(.91,rgb([255,210,133],[139,104,157],p))
 r(0,0,1080,608,sky)
 for(let [x,y,size,ph] of stars){g.globalAlpha=ease((p-.26)*1.5)*(.72+.26*Math.cos(ph+q*12));disc(x,y,size,'#fff4cf')}
 g.globalAlpha=1
 const sx=735-64*t,sy=178+228*t
 g.shadowColor='#fff58c';g.shadowBlur=45;disc(sx,sy,50,'#fff3b8');g.shadowBlur=0
 g.globalAlpha=ease(1.8*p-.74)
 g.beginPath();g.arc(258,165-72*t,26,-1.16,2.66);g.arc(245,155-72*t,27,1.99,-.43,true);g.fillStyle='#fff9da';g.fill();g.globalAlpha=1
 for(let i=0;i<13;i++){
  g.globalAlpha=.28-.19*p;const x=(371*i+83*q)%1360-210,y=52+(i*127)%240
  for(let j=0;j<4;j++){g.beginPath();g.ellipse(x+j*47,y+j*3,60+20*Math.sin(i+j),2.4+Math.cos(j+i),-.012,0,Math.PI*2);g.fillStyle='#fff1c3';g.fill()}
 }
 g.globalAlpha=1
 for(let i=0;i<4;i++){
 const color=rgb([[188,121,140],[127,93,135],[82,78,122],[53,56,92]][i],[[66,72,130],[45,56,107],[31,47,87],[22,34,67]][i],t)
 g.beginPath();g.moveTo(0,600)
 for(let x=0;x<=1081;x+=2){
 let a=x+t*(7+i*11)
 g.lineTo(x,290+i*42+Math.sin(a/134+i)*36+Math.sin(a/51+i)*12+Math.sin(a/24+.2*i)*5+Math.sin(a/9)*2+Math.sin(a/5)*1.5)}
 g.lineTo(1082,608);g.fillStyle=color;g.fill()
 }
 for(let [x,y,w,s] of boxes){
 x+=q*39;r(x,y,w,216,'#192743');r(x+3,y-6,7,7,'#192743')
 for(let j=0;j<6;j++)for(let i=0;i<3;i++)if((s*(j+2)*(i+1)*36)%1<.065+.53*t)r(x+5+i*10,y+6+j*12,4,6,'#ffd695')
 }
 for(let i=-1;i<13;i++){
 const x=i*107+20*q
 r(x,485,22,132,'#0a152f')
 r(x-9,490,40,25,'#0a152f')
 }
 r(0,472,1080,25,'#0c132d')
 for(let j=0;j<5;j++){
 let x=1130-q*2110+j*192
 r(x,457,196,8,'#172342');r(x,413,182,52,'#344867')
 r(x+6,408,169,5,'#5d7088')
 r(x,449,182,4,'#e7894a')
 for(let i=0;i<8;i++)r(x+7+i*22,421,15,17,'#ffdc92')
 if(!j){disc(x+2,447,4,'#fff3e0');r(x+21,394,38,3,'#172342')}
 }
 r(0,396,1080,1,'#131931')
 for(let k=0;k<3;k++){
 let x=k*500+55+q*55;r(x,262,7,211,'#101832');r(x-23,274,55,5,'#101832')
 g.strokeStyle='#121a33';g.lineWidth=1.8
 g.beginPath();g.moveTo(x-500,274);g.quadraticCurveTo(x-266,365,x,274);g.stroke()
 }
 g.beginPath();g.moveTo(0,610);for(let x=0;x<1083;x+=2)g.lineTo(x,561+22*Math.sin((x+110*q)/108)+3*Math.sin(x+110*q));g.lineTo(1082,610);g.fillStyle='#080f24';g.fill()
}
let chunks=[]
const stream=c.captureStream(25)
const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:2200000})
const done=new Promise(res=>rec.onstop=res)
rec.ondataavailable=e=>chunks.push(e.data)
frame(0);rec.start()
const start=performance.now()
await new Promise(resolve=>{function tick(){const q=ease((performance.now()-start)/12000);frame(q);q<1?requestAnimationFrame(tick):resolve()}tick()})
rec.stop();await done;stream.getTracks().forEach(x=>x.stop())
const read=blob=>new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.readAsDataURL(blob)})
frame(.34)
return [await read(new Blob(chunks)),c.toDataURL().split(',')[1]]
}
