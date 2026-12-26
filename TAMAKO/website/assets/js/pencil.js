function drawNote(base=-1){
 const a=editing
 const item=a.media[base],isVideo=item?.type==='video',source=base<0?null:$('.piece[data-num="'+base+'"] '+(isVideo?'video':'img'))
 if(source&&location.protocol==='file:'&&!source.src.startsWith('data:'))return notify('在本地预览服务中打开，可标注示例素材。')
 if(isVideo){source.pause();if(source.readyState<2)return notify('先播放到想标记的一帧吧。')}
 if(source&&!isVideo&&!source.naturalWidth)return notify('图片正在载入。')
 const palette=['#172149','#fd5039','#fff5e3','#ffcf32','#308466','#407ddf']
 pop('<div class="plain sketch"><h2 id="dTitle">'+(source?'把关键的地方圈出来':'画下你脑子里的样子')+'</h2><div class="brush">'+palette.map((c,i)=>'<button data-color="'+i+'" style="background:'+c+'" aria-label="笔色 '+(i+1)+'"></button>').join('')+'<button id="undoDraw">撤销</button><button id="redoDraw">重画</button></div><canvas id="pad" aria-label="绘画区域"></canvas><div class="line"><small>'+(source?'原素材会保留，标注图另存一张。':'可以用手指或鼠标画。')+'</small><button class="cta" id="keepDraw">加入提问</button></div></div>','project')
 const c=$('#pad'),g=c.getContext('2d'),w=source?.naturalWidth||source?.videoWidth||1080,h=source?.naturalHeight||source?.videoHeight||720,k=Math.min(1600/w,1600/h)
 c.width=Math.round(w*k);c.height=Math.round(h*k)
 const field=document.createElement('canvas');field.width=c.width;field.height=c.height
 const bg=field.getContext('2d')
 bg.fillStyle='#fffbef';bg.fillRect(0,0,c.width,c.height)
 if(source)bg.drawImage(source,0,0,c.width,c.height)
 else{bg.fillStyle='#d5d1c1';for(let i=28;i<c.width;i+=42)for(let j=28;j<c.height;j+=42)bg.fillRect(i,j,3,3)}
 let color=source?1:0,lines=[],down=false
 function redraw(){
  g.drawImage(field,0,0)
  g.lineCap='round';g.lineJoin='round';g.lineWidth=Math.max(3,Math.round(Math.max(c.width,c.height)*.007))
  for(const l of lines){
    g.strokeStyle=l.color;g.beginPath();g.moveTo(l.path[0][0]-.5,l.path[0][1])
    for(let xy of l.path)g.lineTo(...xy);g.stroke()
  }
  $('#keepDraw').disabled=!lines.length
  for(let b of $$('.brush [data-color]'))b.setAttribute('aria-pressed',String(+b.dataset.color===color))
 }
 redraw()
 for(let b of $$('.brush [data-color]'))b.onclick=()=>{color=+b.dataset.color;redraw()}
 $('#undoDraw').onclick=()=>{lines.pop();redraw()}
 $('#redoDraw').onclick=()=>{lines=[];redraw()}
 function point(e){let b=c.getBoundingClientRect();return [(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height]}
 c.onpointerdown=e=>{if(!e.isPrimary)return;down=true;c.setPointerCapture(e.pointerId);lines.push({color:palette[color],path:[point(e)]});redraw()}
 c.onpointermove=e=>{if(down&&e.isPrimary){lines.at(-1).path.push(point(e));redraw()}}
 c.onpointercancel=c.onpointerup=()=>down=false
 $('#keepDraw').onclick=()=>{
  let index=base<0?a.media.length:base+1,main=a.media[a.lead]
  a.media.splice(index,0,{type:'image',src:c.toDataURL('image/png'),caption:isVideo?'我想问的是 '+durationLabel(source.currentTime)+' 这一秒。':''})
  a.lead=Math.max(0,a.media.indexOf(main))
  sheet.close();taken();storeSoon()
  $('.piece[data-num="'+index+'"]').scrollIntoView({block:'center'})
 }
}
