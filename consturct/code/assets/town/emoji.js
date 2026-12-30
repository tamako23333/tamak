// Indices are persisted as faceN in D1 and local archives. Append, never reorder.
const reactionChoices=[
 ['👍','赞同'],['❤️','喜欢'],['😂','笑死'],['💡','有启发'],['👀','蹲后续'],['🤔','存疑'],
 ['🔥','太燃了'],['👏','鼓掌'],['💯','满分'],['🤝','有同感'],['🙏','感谢'],['🏆','最佳'],
 ['🤣','绷不住了'],['🐶','狗头'],['🤡','小丑竟是我'],['😵','晕了'],['💀','笑没了'],['🍉','吃瓜'],
 ['😮','惊了'],['😭','泪目'],['🥺','感动'],['😅','尴尬'],['😎','酷'],['🥳','庆祝'],
 ['🧠','脑洞大开'],['🔍','好线索'],['🛠️','我想试试'],['🚀','冲'],['💖','比心'],['🤗','抱抱'],
 ['🤯','震撼'],['☕','请喝咖啡'],['🐟','摸鱼'],['🌚','暗中观察'],['🌟','闪光点'],['🎉','恭喜']
]
const emoji=reactionChoices.map(a=>a[0]),names=reactionChoices.map(a=>a[1])
function faceButton(i,j,n,me,count){
 return `<button type="button" aria-label="${names[n]}" title="${names[n]} · 再点一次取消" aria-pressed="${me===n}" onclick="reactTo(${i},${j},${n})">${emoji[n]}${count?' '+count:''}</button>`
}
function closePicks(){
 document.querySelectorAll('.picker:not([hidden])').forEach(p=>{
  const btn=p.parentElement.querySelector('.more')
  if(p.contains(document.activeElement))btn.focus({preventScroll:true})
  p.hidden=true
  btn.setAttribute('aria-expanded','false')
 })
}
function positionPicker(btn,p){
 const rect=btn.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight
 const above=rect.top-8-h
 p.style.left=Math.max(6,Math.min(innerWidth-w-6,rect.left+rect.width/2-w/2))+'px'
 p.style.top=Math.max(6,Math.min(innerHeight-h-6,above>=6?above:rect.bottom+8))+'px'
}
function picker(btn,i,j){
 const p=btn.parentElement.querySelector('.picker'),show=p.hidden
 closePicks()
 if(!show)return
 const me=db.reactions[i+':'+j]
 const club=posts[i].club!=null
 p.innerHTML=emoji.map((_,n)=>club&&n===3?'':faceButton(i,j,n,me)).join('')
 p.hidden=false
 btn.setAttribute('aria-expanded','true')
 positionPicker(btn,p)
}
window.addEventListener('resize',closePicks)
window.addEventListener('scroll',()=>{const p=document.querySelector('.picker:not([hidden])');if(p)positionPicker(p.parentElement.querySelector('.more'),p)},{passive:true})
