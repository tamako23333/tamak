function findEgg(step=0){
 const shell=G('translate(90 81) scale(1.12) rotate(-9)',egg(step===0?paper:gold)+(step===2?face(2,-6,1,0,true):face(2,-5,.96))+
 (step>0?P('M26 -57L32 -68','none',ink,6):'')+(step===2?P('M37 -51L46 -60','none',ink,6):''))
 const pic=shell+(step>0?star(20,58,.85,gold):'')+(step===2?star(158,84,.9,coral,8)+plus(39,22,.8,ink,-10)+dot(165,55,4,lilac)+dot(32,90,4,mint):'')
 const sub=['TAMAKO 离一颗蛋，只差两笔。','第一笔，是有人冒出一个小念头。','第二笔，是有人说「我也想试试！」'][step]
 panel('两笔小彩蛋','<div class="secret"><div id="secretPic">'+S(pic,180,146)+'</div><div class="kana" aria-label="'+(step===2?'たまご':'たまこ')+'">たまこ<span class="'+(step>0?'on':'')+'"></span><span class="'+(step===2?'on':'')+'"></span></div><b>'+(step===2?'TAMAGO · 鸡蛋':'TAMAKO')+'</b><p class="txt">'+sub+'</p><div class="ctaRow" style="margin:4px 0 10px"><button class="btn primary" id="nextMark">'+['添上第一笔','再添一笔','随机玩一个'][step]+ic(step===2?'dice':'plus',20)+'</button></div>'+(step===2?'<button class="smallLink" id="again" style="margin-top:11px">再孵一次</button>':'')+'</div>')
 $('#nextMark').onclick=()=>step===2?surprise():findEgg(step+1)
 if($('#again'))$('#again').onclick=()=>findEgg(0)
}
$('#story').onclick=()=>findEgg(0)
