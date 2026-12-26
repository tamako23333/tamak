const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)), ic=artIcon
const text=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const seeds=[
{id:'cat',title:'给家里的猫做张工牌',summary:'它每天准时趴在键盘上，也该有个正式职位了。',by:'阿橘',bg:'#ffc4b6',type:'toy',go:'做张工牌',input:'你家的小同事负责什么？',replies:[['小谷','我家那只半夜三点开运动会，申请当夜班体育老师。'],['阿橘','今天面试了一位纸箱质检员，咬得很专业。']]},
{id:'picnic',title:'哪片草地最适合喝咖啡？',summary:'想拼一张草地咖啡地图。树荫、晚风，或者一只常来的小狗，都算理由。',by:'阿梨',bg:'#b9e5fa',type:'idea',go:'添个地点',input:'在哪座城市？什么时候去最舒服？',replies:[['阿梨','我的第一票给杭州太子湾公园。想带个小本子，专门记下树影挪到哪儿了。'],['小麦','要是地图上能标出几点有树荫，我愿意去帮忙踩点！']]},
{id:'cloud',title:'给这朵云添两笔',summary:'一只困得睁不开眼的羊，还是一头会飞的鲸？画给大家看看。',by:'一小朵',bg:'#a7d6ff',type:'toy',go:'画两笔',input:'你刚才在云里看见了什么？',replies:[['阿橘','一开始是只绵羊，画着画着变成了一盘饺子。']]},
{id:'umbrella',title:'骑车遇到雨，鞋子怎么躲？',summary:'雨衣护住了我，鞋子却一路在洗澡。想给鞋尖发明个小屋檐。',by:'小谷',bg:'#b8b7f2',type:'idea',go:'加点脑洞',input:'要是鞋子也能穿雨衣……',replies:[['一小朵','小屋檐可以长得像鸭嘴吗？下雨天就会满街都是鸭子。']]},
{id:'walk',title:'把散步变成寻宝游戏',summary:'出门前抽个小题目，看看每天路过的那条街，还藏着什么。',by:'小麦',bg:'#ffe79b',type:'toy',go:'抽一张',input:'你发现了什么？也可以出下一道题。',replies:[['小麦','今天的收获是一扇正在打哈欠的窗户。']]},
{id:'letter',title:'让纸飞机捎一句好消息',summary:'要是能给陌生人寄一件今天的小好事，你会把什么写在机翼上？',by:'山竹',bg:'#c4e5fa',type:'idea',go:'写一句',input:'今天有什么小事值得开心？',replies:[['山竹','今天在路口等红灯，旁边的小朋友让我看了他的恐龙。'],['阿梨','昨天忘记浇水的番茄，今天还是开花了。']]}
]
let data={mine:[],hearted:[],notes:{},catName:'年糕',job:'纸箱质检员',coat:0,strokes:[],walk:-1}
let durable=true
try{Object.assign(data,JSON.parse(localStorage.getItem('tamako-plays-v1')||'{}'))}catch(e){durable=false}
function save(){try{localStorage.setItem('tamako-plays-v1',JSON.stringify(data));return true}catch{durable=false;msg('当前无法保存，请在关闭前下载作品。');return false}}
let filter='all',last='',notice
const entries=()=>[...data.mine,...seeds]
const entry=id=>entries().find(it=>it.id===id)
const liked=id=>data.hearted.includes(id)
const fav=(id,cls)=>'<button class="'+cls+'" data-heart="'+id+'" aria-label="'+(liked(id)?'移出口袋':'放进口袋')+'" aria-pressed="'+liked(id)+'" title="'+(liked(id)?'移出口袋':'放进口袋')+'">'+ic('heart',19)+'</button>'
const art=it=>S(covers[it.id]?covers[it.id]():seedArt(it.look))
const by=(name,index)=>'<span class="pair">'+avatar(index)+'<span>'+text(name)+'</span></span>'
const inside=$('#inside'),dlg=$('#dialog')
function msg(str){
const toast=$('#toast');(dlg.open?dlg:document.body).appendChild(toast);toast.textContent=str;toast.className='show';clearTimeout(notice);notice=setTimeout(()=>toast.className='',2200)
}
function render(){
$$('[data-filter]').forEach(b=>{let a=b.dataset.filter===filter;b.classList.toggle('chosen',a);b.setAttribute('aria-pressed',a)})
$('#my').classList.toggle('has',data.mine.length+data.hearted.length+Object.keys(data.notes).length>0)
$('#list').innerHTML=entries().filter(it=>filter==='all'||it.type===filter).map(it=>'<article class="card"><div class="art" style="background:'+it.bg+'">'+art(it)+'</div>'+fav(it.id,'fav')+'<div class="desc"><h3><button data-open="'+it.id+'">'+text(it.title)+'</button></h3><p>'+text(it.summary)+'</p><div class="who">'+by(it.by,Math.max(0,seeds.indexOf(it)))+'<span class="go">'+text(it.go)+ic('arrow',18)+'</span></div></div></article>').join('')
}
$('.left').innerHTML=leftScene()
$('.right').innerHTML=rightScene()
$$('[data-i]').forEach(i=>i.innerHTML=ic(i.dataset.i, i.closest('nav')?19:22))
render()
