const svg=(inside)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="900" height="600">'+inside+'</svg>')
function randn(seed){let a=seed;return ()=>{a=(a*16807)%2147483647;return a/2147483647}}
const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>'
const disk=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
function roads(){
 const r=randn(2811)
 let a=rect(0,0,600,400,'#173876')
 const map=(x,y,d)=>{
 let b=''
 for(let k=-500;k<500;k+=7+r()*8){
   b+='<path d="M'+k+' -600v1200" stroke-width="'+(r()>.9?1.85:.63)+'"/>'
 }
 for(let k=-620;k<620;k+=11+r()*10){
   b+='<path d="M-570 '+k+'h1200" stroke-width="'+(r()>.83?1.8:.64)+'"/>'
 }
 return '<g transform="translate('+x+' '+y+') rotate('+d+')" opacity=".82" stroke="#ecedda">'+b+'</g>'
 }
 a+='<defs><clipPath id="p"><path d="M0 0H310L195 75L280 120L225 195L120 260L207 400H0Z"/></clipPath><clipPath id="q"><path d="M310 0H600V400H207L120 260L225 195L280 120L195 75Z"/></clipPath></defs><g clip-path="url(#p)">'+map(160,190,23)+'</g><g clip-path="url(#q)">'+map(350,230,-21)+'</g>'
 a+='<g fill="none" stroke="#fcf9d9">'
 for(let i=0;i<31;i++){let angle=r()*Math.PI*2; a+='<path d="M257 185l'+(530*Math.cos(angle)).toFixed(1)+' '+(530*Math.sin(angle)).toFixed(1)+'" stroke-width="'+(.55+r()*2.4)+'"/>'}
 for(let i of [37,67,88,115,128,152,185,236])a+='<ellipse cx="257" cy="185" rx="'+(i*1.24)+'" ry="'+i+'" stroke-width="'+(i%2?2.5:1.2)+'" transform="rotate(-25 257 185)"/>'
 a+='</g><path d="M-10 360Q67 299 140 315T308 251Q378 100 483 134T625 -7" stroke="#163676" stroke-width="53" fill="none"/><path d="M-10 360Q67 299 140 315T308 251Q378 100 483 134T625 -7" stroke="#6394ec" stroke-width="34" fill="none"/><path d="M45 277L68 371M151 275L168 358M212 264L241 359M246 251L305 312M284 207L350 243M316 155L377 193M389 97L412 182M480 95L475 171M539 119L583 177M533 51L616 83" stroke="#fff5d9" stroke-width="4" fill="none"/>'
 return svg(a)
}
function yarn(){
 let a='<defs><pattern id="v" width="10" height="14" patternUnits="userSpaceOnUse"><path d="M0 0Q5 3 5 14Q5 5 10 0" fill="none" stroke="#291535" stroke-opacity=".33" stroke-width="2"/><path d="M0 4L3 12M9 3L6 12" stroke="white" stroke-opacity=".34" stroke-width="1.3"/></pattern></defs>'
 const r=randn(1942),colors=['#523c69','#486aab','#69a4c9','#b6d4c9','#fbdf8e','#f6ac57','#ed7b51','#df443a','#b32f50']
 a+='<g transform="rotate(-28 300 200)">'
 for(let j=-11;j<43;j++){
  let index=Math.floor(4.5+3.6*Math.sin(j*.18)+2*(r()-.5));a+=rect(-100,14*j,800,14.2,colors[Math.max(0,Math.min(8,index))])
 }
 a+=rect(-100,-154,800,740,'url(#v)')+'</g>'
 return svg(a)
}
function shade(){
 let r=randn(97),a=rect(0,0,600,400,'#bed88c')
 a+='<path fill="#81bee1" d="M-5 -5H265Q64 37 133 110Q196 226 97 256Q-25 276 4 416H-10Z"/><path d="M87 398Q92 336 203 296T184 122Q131 29 496 -17M624 83Q438 90 448 252Q441 332 633 352M185 146L446 216" fill="none" stroke="#f6e8b9" stroke-width="21"/>'
 for(let i=0;i<53;i++){
 let x=80+r()*550,y=r()*400,s=r()*25+11
 if((x>182&&x<428&&y>66&&y<314)||x<163&&y<221)continue
 a+='<path d="M'+x+' '+y+'l-67 39" stroke="#548254" stroke-width="'+(s*1.6)+'" stroke-linecap="round" opacity=".72"/>'+disk(x,y,s,'#206444')+disk(x+3,y-5,s*.86,['#4e9850','#75ac4c','#85b847'][i%3])
 }
 a+='<g transform="translate(319 185) rotate(13)"><defs><pattern id="cloth" width="16" height="16" patternUnits="userSpaceOnUse">'+rect(0,0,16,16,'#fff4d8')+rect(0,0,8,8,'#ff663f')+rect(8,8,8,8,'#ff663f')+'</pattern></defs>'+rect(-60,-39,120,78,'url(#cloth)')+disk(-21,8,18,'#fff8e3')+disk(21,-18,11,'white')+disk(21,-18,8,'#774230')+'</g>'
 return svg(a)
}
function dawn(){
 let s='<defs>',p=['#123772','#395dc1','#6686d7','#af97c5','#ff9282','#ffb351','#edd47d','#9fc2c3','#6ea4c1']
 for(let i=0;i<8;i++)s+='<linearGradient id="k'+i+'" x2="0%" y2="100%"><stop stop-color="'+p[Math.max(0,i-2)]+'"/><stop offset=".85" stop-color="'+p[i+1]+'"/></linearGradient>'
 s+='</defs>'
 let r=randn(5531)
 for(let i=0;i<8;i++)s+=rect(i*75,0,76,400,'url(#k'+i+')')
 s+=disk(401,225,24,'#fff8c2')
 for(let i=0;i<115;i++)s+=disk(Math.floor(r()*329),r()*180,r()*1.25,'#fffed1')
 for(let i=0;i<52;i++){let y=237+r()*135;s+=rect(i*12,y,19,401-y,'#222948');if(i%2===0)s+=rect(i*12+6,y-16,2,18,'#222948');for(let j=0;j<5;j++)if(r()>.45)s+=rect(i*12+5,y+7+j*11,5,7,'#fedd96')}
 return svg(s)
}
function tomato(){
 let s=rect(0,0,600,400,'#ffe9bd'),r=randn(344)
 for(let [x,y,a] of [[16,52,-40],[242,120,29],[498,54,16],[64,318,33],[368,338,-15],[627,280,-22]]){
 s+='<g transform="translate('+x+' '+y+') rotate('+a+')"><path d="M0 -79C-160 -158 -177 116 0 105C164 120 172 -152 0 -79Z" fill="#f1492d"/><path d="M-2 -76Q-19 -117 -64 -106L-23 -75L-88 -37L-11 -57L21 -18L16 -65L82 -48L24 -81Q48 -107 57 -136L7 -94L-6 -122Z" fill="#13674e"/><path d="M-74 -29Q-91 -10 -86 7" fill="none" stroke="#ff996b" stroke-width="13" stroke-linecap="round"/></g>'
 }
 for(let i=0;i<580;i++)s+=disk(~~(r()*600),~~(r()*400),.3+r()*1.4,'#ffdaab')
 return svg(s)
}
Object.assign(pics,{roads:roads(),blanket:yarn(),shade:shade(),sun:dawn(),recipe:tomato()})
