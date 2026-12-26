from pathlib import Path
w=Path(__file__).parent
def refine(fn,edits):
    p=w/fn
    s=p.read_text(encoding='utf8')
    for a,b in edits:
        if a in s: s=s.replace(a,b)
    p.write_text(s,encoding='utf8')
refine('cases.js',[
("['把热情当作免费劳力'","['批量灌水与搬运','用 AI 批量编造雷同的点子、拼贴别人的作品冒充原创、拿虚构的成果和数字博关注。','欢迎用 AI 做东西。试了什么、卡在哪里，哪怕只讲清一个小发现也有意思。'],\n['把热情当作免费劳力'"),
('招聘聚合、简历优化、面试题库、绩效周报、办公考核。','求职应用、招聘信息搜集器、简历优化、面试题库、绩效周报、职场晋升攻略。'),
('在窗边留一支麦克风，给鸟儿做一本到访日记。','用一支麦克风，给窗外的鸟写到访日记。'),
('一天织一行。夏日的热浪会变成一条长长的红纹。','一天织一行。夏天的热浪织成了红纹。'),
('想把手势、锅里的声音和家乡话一起装进菜谱。','把手势、锅里的声音和乡音装进菜谱。'),
('沿着影子的移动，找一块刚刚好晒不到的草地。','让影子带路，去找块晒不到的草地。'),
('想把不同城市的傍晚，拼成一张横跨时区的长照片。','把不同城市的傍晚，拼成一张长照片。')])
refine('discover.css',[('width:65%;background-position:50% 52%','width:61.5%;background-position:50% 44%'),('#0b2024ec 35%,#0a1f22a3 43%','#0b2024fc 38.5%,#0a1f22a3 45%'),('section#empty','section#empty')])
refine('discover.js',[('手工作者可以卖自己的作品。','手工作者可以卖自己的作品。'),('下班了，把考核留在门外。','今天，只为喜欢的事花时间。'),('当老家下雨','当老家下雨'),('用「','用「')])
css=w/'discover.css'
if 'text-wrap:balance' not in css.read_text(encoding='utf8'):
    with css.open('a',encoding='utf8') as f:
        f.write("""
.card h3 button{text-wrap:balance}
.card{display:flex;flex-direction:column}.card .meta{margin-top:auto;padding-top:12px}
@media(min-width:641px){.side:has([data-like=window]) img{object-position:66% 50%}.side:has([data-like=bird]) img{object-position:60% 50%}}
@media(max-width:640px){.bar{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto auto}.bar nav{order:0;grid-column:1;grid-row:2}.end .cta{grid-column:2;grid-row:1}.search{grid-column:2;grid-row:2;width:min(38vw,177px);margin-left:auto}.card .meta{padding-top:6px}.cover{aspect-ratio:1.35}}
@media(max-width:369px){.search{width:32vw}.bar nav{gap:9px}}
@media(max-width:800px) and (min-width:641px){#hero:before{background:linear-gradient(90deg,#0b2227 0%,#0b2024 36%,#0b202499 48%,transparent 65%)}}
""")
