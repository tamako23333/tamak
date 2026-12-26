from pathlib import Path
w=Path(__file__).resolve().parent
def patch(fn,changes):
    f=w/fn
    s=f.read_text(encoding="utf8")
    for old,new in changes:
        assert old in s, old[:80]
        s=s.replace(old,new)
    f.write_text(s,encoding='utf8')
patch('edition.py',[
 ("read('router.js')","read('invite.js')+'\\n'+read('router.js')"),
 ("s=s.replace('::movie::',","s=s.replace('::invitation::',json.dumps(read('letter.html'),ensure_ascii=False).replace('<',chr(92)+'u003c'))\ns=s.replace('::movie::',"),
 ("['questions.js',","['invite.js','letter.html','questions.js',"),
 ('person/lin" id="featureAuthor','person/yu" id="featureAuthor')])
patch('router.js',[("artFace('lin')+'\" alt=\"\">林间电波","artFace('yu')+'\" alt=\"\">阿沅提问")])
patch('questions.js',[
 (" ['map','qi',",""" ['photos','lin','老照片背面有手写的日期，怎么让它跟着正面走？','周末帮家里翻拍了三大本相册。姑姑在背面写了人名和地点，一旦照片顺序乱了，有些字就再也找不到对应的人。','远方的日常',['想在手机上翻面看，不把照片发到网上。'],[]],
 ['map','qi',"""),
 (" ['press','qi',",""" ['bench','qi','和爸妈散步，能不能先找长椅，再把它们连成一条路？','每走十分钟，爸爸就想坐坐。公园的导览图画了很多景点，却看不出沿路哪里能歇脚。','城市散步',['雨天最好有个带顶的地方。'],[]],
 ['music','nan','小区的换书架，怎么让下一位读者接着写书里的那张便签？','上周借了一本旧书，发现有人在书签上画了小地图。我也补了一处，怕下次整理时被当成废纸扔掉。','手边的改造',['不能直接往书上写字。'],[]],
 ['press','qi',"""),
 ("const list=items.filter","const list=[...items].sort((a,b)=>Number(!!linked(a).length)-Number(!!linked(b).length)).filter"),
 ("z?works.filter(w=>matches","z?works.filter(w=>publicWork(w)&&matches"),
 ("(z?others.slice(0,4).map(card).join(''):selected.slice(0,4)", "(z?'':selected.slice(0,4)"),
 ("(my?'补充情况':'我想一起试')+'</button></div></div>'","""(my?'补充情况':'我想一起试')+'</button></div><div class="inviteBtns"><button class="under" id="inviteQ">请朋友一起想</button><button class="under" id="imports">带回回应</button></div></div>'"""),
 (" const push=(type,"," $('#inviteQ').onclick=()=>invite(q);$('#imports').onclick=()=>mergeReply(q)\n const push=(type,"),
 ("+esc(person(partner[0]).name)+' 等 · '+log.length+' 条记录'", "+esc(person(partner[0]).name)+' · '+log.length+' 条记录'")])
patch('network.js',[
 ("let expanded=false","const publicWork=w=>!w.user||!!(w.reuse&&getQ(w.request))\nlet expanded=false"),
 ("works.filter(w=>w.topics.includes(","works.filter(w=>publicWork(w)&&w.topics.includes("),
 ("...works.flatMap(w=>w.topics)","...works.filter(publicWork).flatMap(w=>w.topics)"),
 ("const kin=works.filter(item=>item.id", "const kin=works.filter(item=>publicWork(item)&&item.id"),
 ("...works.filter(x=>x.author===w.author", "...works.filter(x=>publicWork(x)&&x.author===w.author")])
patch('cases.js',[('const principles=[',"""const principles=[
 ['只晒成品或找买家','单纯陈列成品、引流卖货，或寻找分发渠道。','可以从一个别人也能试的小问题出发。比如，家里没有玻璃窑，怎么用手边的纸把走过的山路做成立体纪念品？'],""")])
with (w/'more.css').open('a',encoding='utf8') as f:f.write("""
.inviteBtns{display:flex;align-items:center;gap:22px;flex-wrap:wrap;margin-top:17px}.inviteBtns .under{font-size:14px}
@media(max-width:740px){#hero{order:3}#questions .qrow:nth-of-type(n+3){order:4}#questions .sub,#questions .grid{order:5}#hero{margin:2px 0 16px}}
""")
patch('README.md',[('* 在讨论区','* 在任意问题中点「请朋友一起想」，可单独下载这道问题的邀请页。自行把 HTML 发给信任的朋友，对方用浏览器填写，下载 JSON 发回。你在原问题点「带回回应」，核对再加入。昵称未经验证，同一问题同名回复会归到同一个访客。记录不会自动同步。\n* 在讨论区')])
