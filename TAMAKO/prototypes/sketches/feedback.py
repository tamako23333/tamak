from pathlib import Path
w=Path(__file__).resolve().parent
p=w/'questions.js'
s=p.read_text(encoding="utf8")
def change(a,b):
 global s
 assert a in s
 s=s.replace(a,b)
change("颜色。']],['paper']]", "颜色。'],['qi','helped','孩子照着虚线折好了，还在休息的地方画了半只梨。带回家的这张纸，正好能把那天讲给爷爷听。']],['paper']]")
change("connect:'一起动手',show:'带来作品'","connect:'一起动手',show:'带来作品',helped:'帮上忙了',again:'还卡在这里'")
change("function stage(q){return linked(q).length?", """function verdict(q){return logs(q).findLast(r=>r[0]===q.by&&(r[1]==='helped'||r[1]==='again'))}
function priority(q){let v=verdict(q);return v?.[1]==='again'?-1:v?2:linked(q).length?1:0}
function stage(q){const v=verdict(q);return v?(v[1]==='helped'?'帮上忙了':'等待回应'):linked(q).length?""")
change("let log=logs(q),partner=","let log=logs(q),v=verdict(q),partner=")
change("esc(q.title)+'</button><p>'+esc(q.intro)+'</p><div class=\"line qbar\">","""esc(q.title)+'</button><p>'+(v?'<b class="verdict '+v[1]+'">'+keyType[v[1]]+'</b>'+esc(v[2]):esc(q.intro))+'</p><div class="line qbar">""")
change("Number(!!linked(a).length)-Number(!!linked(b).length)","priority(a)-priority(b)")
change("'一起在试','已有尝试','我也遇到'","'一起在试','已有尝试','帮上忙了','我也遇到'")
change("const optsQ=(my?['detail','test','try']","const optsQ=(my?['detail','test','try',...(aids.length||results.length?['helped','again']:[])]")
change("""<textarea required id="say" ""","""'+(my&&(aids.length||results.length)?'<div class="judge"><span>试过以后怎么样？</span><button type="button" data-judge="helped">帮上忙了</button><button type="button" data-judge="again">还卡在这里</button></div>':'')+'<textarea required id="say" """)
change(" const push=(type,", """ const judge=()=>{
   const type=$('#kindQ').value
   for(const b of $$('[data-judge]'))b.setAttribute('aria-pressed',String(b.dataset.judge===type))
   $('#say').placeholder=type==='again'?'哪一步仍然不方便？写下后会重新排到等待回应的问题前面。':type==='helped'?'哪一点帮到了你？写下一句真实的使用感受。':'还有什么想补充的？'
 }
 $('#kindQ').onchange=judge
 $$('[data-judge]').forEach(b=>b.onclick=()=>{$('#kindQ').value=b.dataset.judge;judge();$('#say').focus()})
 const push=(type,""")
change("$('#kindQ').value='test';$('#say').value", "$('#kindQ').value='test';judge();$('#say').value")
p.write_text(s,encoding="utf8")
with (w/'more.css').open('a',encoding='utf8') as f:f.write("""
.judge{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;margin-top:14px}.judge button,.verdict{padding:5px 10px;background:#edecff;border-radius:9px;font-size:13px;color:#343064}.judge button[aria-pressed=true]{background:#2a265b;color:white}.verdict{display:inline-block;line-height:1.3;margin-right:8px;background:#ffe7b4}.verdict.helped{background:#daf1e2;color:#285c46}
@media(max-width:375px){.qfilters button{padding:6px 2px;font-size:10.5px}.judge span{width:100%}}
""")
with (w/'README.md').open('a',encoding='utf8') as f:f.write('\n* 有人参与后，提问者可以在回应区选择「帮上忙了」或「还卡在这里」，同时留下具体经历。后者会让问题重新回到等待回应列表前面。只有提问者的最新判断会改变这个状态。\n')
p=w/'deep.py'
s=p.read_text(encoding='utf8').replace("print('thread: OK')","""print('thread: OK')
hit('[data-judge=helped]')
fill('#say','孩子可以清楚看到猫粮了')
hit('#send [type=submit]')
assert t.locator('.sidebox .badge').inner_text()=='帮上忙了'
state('discover')
hit('[data-queue="帮上忙了"]')
assert '可以清楚' in t.locator('#questions').inner_text()
hit('.qrow .question')
hit('[data-judge=again]')
fill('#say','晚上又看不到了，需要新想法')
hit('#send [type=submit]')
t.reload()
t.wait_for_selector('.sidebox')
assert t.locator('.sidebox .badge').inner_text()=='等待回应'
state('discover')
assert '需要新想法' in t.locator('.qrow p').first.inner_text()
print('verdict + reopen ok')""")
p.write_text(s,encoding='utf8')
