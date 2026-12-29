// Cloudflare Pages advanced mode worker.
// /api/records POST: insert a measurement row into D1 (binding DB).
// /api/records GET:  return all rows as JSON (for the page's cloud CSV export).
// All other paths are served from the Pages static assets binding.

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function authorized(request, env) {
  const expected = env.WRITE_KEY || '';
  const got = request.headers.get('x-write-key') || '';
  return expected.length > 0 && got === expected;
}

function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function text(v, max = 500) {
  return String(v == null ? '' : v).trim().slice(0, max);
}

async function handlePost(request, env) {
  if (!authorized(request, env)) return json({ error: 'unauthorized' }, 401);
  const DB = env.DB || env['tamak-coil-eff'];
  if (!DB) return json({ error: 'D1 binding not configured' }, 500);

  let b;
  try {
    b = await request.json();
  } catch (e) {
    return json({ error: 'invalid json' }, 400);
  }

  const d = num(b.d);
  const r = num(b.r);
  const ui = num(b.ui);
  const ii = num(b.ii);
  const uo = num(b.uo);
  if (d === null || r === null || r <= 0 || ui === null || ii === null || uo === null) {
    return json({ error: 'missing d, r, U_in, I_in or U_out' }, 400);
  }
  const io = uo / r;
  const po = uo * io;
  const pi = ui * ii;
  if (!(pi > 0)) return json({ error: 'P_in must be positive' }, 400);
  const eta = po / pi;

  const date = text(b.date, 20) || new Date().toISOString().slice(0, 10);
  const repeat = Math.max(1, Math.min(99, Math.round(num(b.repeat) || 1)));
  const testId = text(b.test_id, 60) || `D${d}-${r}-${repeat}`;
  const notes = text(b.notes, 500);
  const temp = num(b.temp);

  const stmt = DB.prepare(
    `INSERT INTO records
     (date, test_id, d_mm, R_load_ohm, U_in_V, I_in_A, U_out_V, I_out_A,
      P_in_W, P_out_W, eta, repeat_no, temp_C, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(date, testId, d, r, ui, ii, uo, io, pi, po, eta, repeat, temp, notes);

  const result = await stmt.run();
  return json({ ok: true, id: result.meta && result.meta.last_row_id ? result.meta.last_row_id : null });
}

async function handleGet(request, env) {
  if (!authorized(request, env)) return json({ error: 'unauthorized' }, 401);
  const DB = env.DB || env['tamak-coil-eff'];
  if (!DB) return json({ error: 'D1 binding not configured' }, 500);
  const result = await DB.prepare(
    'SELECT * FROM records ORDER BY id ASC LIMIT 10000'
  ).all();
  return json({ records: result.results || [] });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/community/')) return handleCommunity(request,env);
    if (url.pathname === '/api/records') {
      try {
        if (request.method === 'POST') return await handlePost(request, env);
        if (request.method === 'GET') return await handleGet(request, env);
        return json({ error: 'method not allowed' }, 405);
      } catch (e) {
        return json({ error: 'server error', detail: String(e && e.message ? e.message : e) }, 500);
      }
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Not found', { status: 404 });
  },
};

// TAMAKO. All social APIs use a dedicated binding, never the experiment DB.
const API = '/api/community/'
const DAY = 86400000
const seedQuestions = new Set('cat cloth photos map kitchen sign bench music press birds bus route home color'.split(' '))
const seedWorks = new Set('window printer roads bird vase blanket recipe shade sun paper rain dusk'.split(' '))
const seedPeople = new Set('lin yu qi nan momo'.split(' '))
const uid = ()=>'u'+crypto.randomUUID().replaceAll('-','')
const isId = s=>typeof s==='string' && /^u[a-f0-9]{32}$/.test(s)
const enc = new TextEncoder()
const hex = bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')
const keyGen = ()=>hex(crypto.getRandomValues(new Uint8Array(24)))
async function digest(value) {return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(value))))}
class CommunityError extends Error {
  constructor(status,msg){ super(msg); this.status=status }
}
function check(ok,msg='提交的内容格式不正确。',status=400) {
  if(!ok) throw new CommunityError(status,msg)
}
function clean(v,n,required=false){
  const s=typeof v==='string'?v.trim():''
  check(s.length<=n,'文字太长，请控制在 '+n+' 字以内。')
  check(!required||s,'有必填内容尚未填写。')
  return s
}
function items(v,n){
  if(v==null)return []
  check(Array.isArray(v)&&v.length<=n,'每次最多可以提交 '+n+' 项。')
  return v
}
function answer(obj,code=200,cookie=''){
  const headers={'Content-Type':'application/json;charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
  if(cookie)headers['Set-Cookie']=cookie
  return new Response(JSON.stringify(obj),{status:code,headers})
}
const stmt=(db,q,...args)=>args.length?db.prepare(q).bind(...args):db.prepare(q)
const one=(db,q,...args)=>stmt(db,q,...args).first()
const run=(db,q,...args)=>stmt(db,q,...args).run()
async function limit(db,key,cap,ms=DAY){
  const now=Date.now(),bucket=key+':'+Math.floor(now/ms)
  const result=await one(db,'INSERT INTO limits(key,n,expiry) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET n=n+1 WHERE n<? RETURNING n',bucket,now+ms*2,cap)
  check(result,'操作过于频繁，请稍后再试。',429)
}
async function readBytes(req,max){
  const n=Number(req.headers.get('Content-Length'))
  check(n<=max,'文件太大，请先压缩。',413)
  check(req.body,'没有收到内容。')
  const reader=req.body.getReader(),parts=[]
  let count=0
  while(true){
    const x=await reader.read()
    if(x.done)break
    count+=x.value.byteLength
    if(count>max){await reader.cancel();check(false,'上传超过大小限制。',413)}
    parts.push(x.value)
  }
  check(count>0)
  return new Uint8Array(await new Blob(parts).arrayBuffer())
}
async function input(req){
  check(req.headers.get('Content-Type')?.split(';')[0]==='application/json')
  const bytes=await readBytes(req,140000)
  let obj
  try{obj=JSON.parse(new TextDecoder().decode(bytes))}catch{}
  check(obj&&typeof obj==='object'&&!Array.isArray(obj))
  return obj
}
function cookieName(req){return new URL(req.url).protocol==='https:'?'__Host-tamako':'tamako_local'}
function cookie(req,token){
  const secure=new URL(req.url).protocol==='https:'?'; Secure':''
  return cookieName(req)+'='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+(token?2592000:0)+secure
}
async function session(req,db){
  const token=(req.headers.get('Cookie')||'').split(';').map(t=>t.trim()).find(x=>x.startsWith(cookieName(req)+'='))?.split('=')[1]
  if(!token||!/^[a-f0-9]{48}$/.test(token))return null
  const key=await digest(token)
  const m=await one(db,'SELECT m.id,m.role FROM sessions s JOIN members m ON m.id=s.member WHERE s.digest=? AND s.expiry>? AND m.banned=0',key,Date.now())
  return m?{...m,key}:null
}
async function authenticate(req,db,b,register,open=false){
  const ip=await digest(req.headers.get('CF-Connecting-IP')||'local')
  await limit(db,'auth:'+ip,30,600000)
  const now=Date.now()
  const credential=open?keyGen():clean(b.code,64,true)
  check(/^[0-9a-f]{48}$/.test(credential),'请检查邀请码或登录密钥。')
  const hash=await digest(credential)
  let member,login
  if(register){
    const name=clean(b.name,24,true)
    check(!['我','大米','访客','管理员','我的万事屋','阿沅的放映室','林间电波','桃子汽水','南风慢一拍','七点三分'].includes(name),'这个称呼已保留。')
    member=uid();login=keyGen()
    if(open){
      await limit(db,'signup:'+ip,5,3600000)
      const created=await run(db,`INSERT INTO tickets(digest,role,created,expiry,revoked)
        SELECT ?,'member',?,?,0 WHERE NOT EXISTS(SELECT 1 FROM members WHERE nickname=?)
        AND (SELECT COUNT(*) FROM members WHERE role='member')<50`,hash,now,now+60000,name)
      check(created.meta.changes,'昵称被占用或内测名额已满。',409)
    }
    const insert=await run(db,'INSERT OR IGNORE INTO members(id,nickname,ticket,login,role,joined) SELECT ?,?,digest,?,role,? FROM tickets WHERE digest=? AND expiry>? AND revoked=0 AND (role=? OR (SELECT COUNT(*) FROM members WHERE role=\'member\')<50)',member,name,await digest(login),now,hash,now,'admin')
    check(insert.meta.changes===1,'邀请码无效、已使用、名额已满或昵称已被占用。',409)
  }else{
    const m=await one(db,'SELECT id FROM members WHERE login=? AND banned=0',hash)
    check(m,'登录密钥无效或账号已停用。',401);member=m.id
  }
  const token=keyGen()
  await db.batch([
    stmt(db,'DELETE FROM sessions WHERE expiry<=?',now),
    stmt(db,'DELETE FROM limits WHERE expiry<=?',now),
    stmt(db,'INSERT INTO sessions(digest,member,expiry) VALUES(?,?,?)',await digest(token),member,now+30*DAY)
  ])
  return answer({id:member,login},200,cookie(req,token))
}
async function state(db,user,r2,town=false){
  const me=user?.id||''
  const [people,posts,replies,reactions,totals]=await db.batch([
    stmt(db,'SELECT id,nickname AS name,bio,COALESCE(s.homepage,\'\') AS homepage,COALESCE(s.feed,\'\') AS feed FROM members LEFT JOIN sites s ON s.member=id WHERE banned=0 ORDER BY joined'),
    stmt(db,'SELECT p.id,p.kind,p.author,p.doc,p.created,p.updated FROM posts p JOIN members m ON p.author=m.id WHERE p.hidden=0 AND m.banned=0 ORDER BY p.created DESC'),
    stmt(db,'SELECT r.id,r.q,r.author,r.type,r.message,r.target,r.mediaKey,r.stamp FROM replies r JOIN members m ON r.author=m.id LEFT JOIN posts p ON p.id=r.q WHERE r.hidden=0 AND m.banned=0 AND (p.id IS NULL OR (p.hidden=0 AND EXISTS(SELECT 1 FROM members owner WHERE owner.id=p.author AND owner.banned=0))) ORDER BY r.stamp,r.rowid'),
    stmt(db,'SELECT kind,target FROM reactions WHERE member=?',me),
    stmt(db,"SELECT target,COUNT(*) AS total FROM reactions JOIN members ON members.id=reactions.member WHERE kind='also' AND banned=0 GROUP BY target")
  ])
  let stats=[],pins=[]
  if(town){
    const [a,b]=await db.batch([
      stmt(db,`SELECT target,kind,COUNT(*) AS n FROM reactions r JOIN members m ON m.id=r.member WHERE kind BETWEEN 'face0' AND 'face5' AND m.banned=0 GROUP BY target,kind`),
      stmt(db,`SELECT r.target FROM reactions r JOIN replies c ON c.id=r.target JOIN posts p ON p.id=c.q WHERE r.kind='pin' AND r.member=p.author AND c.hidden=0 AND p.hidden=0`)
    ])
    stats=a.results;pins=b.results.map(r=>r.target)
  }
  return answer({version:1,stats,pins,me,admin:user?.role==='admin',r2,people:people.results,posts:posts.results,replies:replies.results,reactions:reactions.results,totals:totals.results})
}
async function lookup(db,id,kind){
  if(kind==='question'&&typeof id==='string'&&(seedQuestions.has(id)||/^town(?:[0-9]|10)$/.test(id))||kind==='work'&&seedWorks.has(id)||kind==='member'&&seedPeople.has(id))return {author:'sample'}
  check(isId(id))
  const row=kind==='member'?await one(db,'SELECT id AS author FROM members WHERE id=? AND banned=0',id):await one(db,'SELECT p.author FROM posts p JOIN members m ON p.author=m.id WHERE p.id=? AND p.kind=? AND p.hidden=0 AND m.banned=0',id,kind)
  check(row,'这条内容已不可用。',404)
  return row
}
async function reply(db,me,b){
  const row=await lookup(db,b.q,'question'),mine=row.author===me
  const type=clean(b.type,12,true)
  check(['idea','try','detail','test','connect','helped','again'].includes(type))
  if(['connect','helped','again'].includes(type)) check(mine,'只有提问者可以确认合作或给出结论。',403)
  if(type==='idea')check(!mine,'请用补充情况继续描述。')
  let target=''
  if(type==='connect'){
    target=b.target
    check(isId(target)&&target!==me)
    check(await one(db,"SELECT 1 FROM replies r JOIN members m ON m.id=r.author WHERE q=? AND author=? AND type='idea' AND hidden=0 AND m.banned=0",b.q,target),'请先等对方发出合作提议。')
  }
  if(type==='helped'||type==='again')check(await one(db,'SELECT 1 FROM replies WHERE q=? AND author<>? AND hidden=0 UNION ALL SELECT 1 FROM posts WHERE kind=? AND hidden=0 AND json_extract(doc,?)=? LIMIT 1',b.q,me,'work','$.request',b.q),'先等伙伴参与或记录一次尝试。')
  const id=uid()
  const ret=await run(db,'INSERT OR IGNORE INTO replies(id,q,author,type,message,target,mediaKey,stamp) SELECT ?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM replies WHERE hidden=0 AND author=?)<240',id,b.q,me,type,clean(b.message,1500,true),target,isId(b.mediaKey)?b.mediaKey:'',Date.now(),me)
  check(ret.meta.changes===1,'已确认合作或已达到内测回应上限。',409)
  return answer({id})
}
function parsePost(kind,b){
  const files=new Map()
  function asset(v,type){
    const path=clean(v,500,true)
    const sample=['tamako/run.webm','tamako/run.webp']
    if(path===sample[type==='video'?0:1]&&type!=='audio')return path
    const k=path.match(/^\/api\/community\/media\/(u[0-9a-f]{32})$/)?.[1]
    check(k,'请直接上传素材，外部网址可放入链接段落。')
    check(!files.has(k)||files.get(k)===type)
    files.set(k,type);return path
  }
  let doc
  if(kind==='question'){
    const media=items(b.media,12).map(m=>{
      check(m&&['image','video','audio'].includes(m.type))
      const type=m.type,record={type,uid:isId(m.uid)?m.uid:uid(),src:asset(m.src,type),caption:clean(m.caption,1200)}
      if(m.poster)record.poster=asset(m.poster,'image')
      if(Number.isFinite(m.duration)){
        check(m.duration>=0&&(type!=='video'||m.duration<=60.1),'视频请控制在 60 秒以内。')
        record.duration=m.duration
      }
      if(Number.isFinite(m.at)&&m.at>=0&&m.at<86400){record.at=m.at;record.note=clean(m.note,150)}
      return record
    })
    doc={board:[0,1,2,3].includes(b.board)?b.board:1,prize:clean(b.prize,35),title:clean(b.title,150,true),intro:clean(b.intro,6000),topic:clean(b.topic,40)||'日常观察',tips:items(b.tips,6).map(s=>clean(s,400)),media,
      lead:Number.isInteger(b.lead)&&media[b.lead]?b.lead:0,tone:[0,1,2,3,4].includes(b.tone)?b.tone:0}
  }else{
    const blocks=items(b.blocks,120).map(x=>{
      check(x&&['heading','text','html','quote','image','video','link'].includes(x.type))
      const r={type:x.type,text:clean(x.text,80000),caption:clean(x.caption,1000),wide:!!x.wide}
      if(['image','video'].includes(x.type))r.src=asset(x.src,x.type)
      if(x.type==='link'){
        let url
        try{url=new URL(clean(x.src,1200))}catch{}
        check(url&&url.protocol==='https:'&&!url.username&&!url.password,'外链必须是 HTTPS。');r.src=url.href
      }
      if(x.type==='html')check(!/<\s*(script|iframe|frame|meta|base|embed|object|form|link|portal)\b|\son[a-z]+\s*=|javascript\s*:/i.test(r.text),'自定义页仅支持静态 HTML、CSS 和 SVG。')
      return r
    })
    check(blocks.length,'作品中还没有内容。')
    const type=[0,1,2].includes(b.type)?b.type:0
    doc={name:clean(b.name,130,true),intro:clean(b.intro,1500),topics:items(b.topics,12).map(t=>clean(t,40,true)),cover:b.cover?asset(b.cover,'image'):'',
      theme:['pine','midnight'].includes(b.theme)?b.theme:'cream',parent:clean(b.parent,60),request:clean(b.request,60),reuse:clean(b.reuse,1600),kind:['work','concept','idea'][type],type,blocks}
    check(!doc.request||doc.reuse,'关联问题的作品需说明试用办法。')
  }
  check(files.size<=28)
  return {files,doc}
}
async function savePost(db,me,b){
  const kind=b.kind,id=b.id
  check(['work','question'].includes(kind)&&isId(id)&&b.doc)
  const current=await one(db,'SELECT author,kind,hidden,updated FROM posts WHERE id=?',id)
  if(current){
    check(!current.hidden&&current.kind===kind&&current.author===me,'只能编辑自己的公开内容。',403)
    check(current.updated===b.doc.revision,'这篇内容已更新，请刷新后再编辑。',409)
  }else check(!b.doc.revision,'原内容不存在。',409)
  const {doc,files}=parsePost(kind,b.doc)
  if(doc.request)await lookup(db,doc.request,'question')
  if(doc.parent){check(doc.parent!==id);await lookup(db,doc.parent,'work')}
  if(files.size){
    const marks=Array.from(files,()=>'?').join(',')
    const rows=await stmt(db,'SELECT id,mime FROM uploads WHERE ready=1 AND owner=? AND id IN ('+marks+')',me,...files.keys()).all()
    check(rows.results.length===files.size&&rows.results.every(r=>r.mime.split('/')[0]===files.get(r.id)),'素材类型或所有者不符，请重新上传。')
  }
  const raw=JSON.stringify(doc)
  check(enc.encode(raw).length<120000,'正文超过 120 KB，请将图片放在独立段落。')
  const rev=Math.max(Date.now(),(current?.updated||0)+1)
  const writes=[stmt(db,'INSERT INTO posts(id,kind,author,doc,created,updated) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM posts WHERE author=? AND hidden=0 AND id!=?)<40 ON CONFLICT(id) DO UPDATE SET doc=excluded.doc,updated=excluded.updated WHERE author=? AND updated=? AND hidden=0 AND kind=?',id,kind,me,raw,rev,rev,me,id,me,current?.updated||-1,kind)]
  const guard='EXISTS(SELECT 1 FROM posts WHERE id=? AND author=? AND updated=?)'
  writes.push(stmt(db,'DELETE FROM attached WHERE post=? AND '+guard,id,id,me,rev))
  for(const file of files.keys())writes.push(stmt(db,'INSERT OR IGNORE INTO attached(upload,post) SELECT ?,? WHERE '+guard,file,id,id,me,rev))
  const res=await db.batch(writes)
  check(res[0].meta.changes===1,'已达到内测投稿上限，或内容已被其他设备更新。',409)
  return answer({id,revision:rev})
}

function mimeOK(bytes,mime){
  const a=new TextDecoder('latin1').decode(bytes.slice(0,64))
  switch(mime){
    case 'image/jpeg':return bytes[0]===255&&bytes[1]===216&&bytes[2]===255
    case 'image/png':return bytes[0]===137&&a.startsWith('PNG\r\n\x1a\n',1)
    case 'image/gif':return /^GIF8[79]a/.test(a)
    case 'image/webp':return a.startsWith('RIFF')&&a.startsWith('WEBP',8)
    case 'image/avif':return a.startsWith('ftyp',4)&&a.includes('avif')
    case 'audio/wav':return a.startsWith('RIFF')&&a.startsWith('WAVE',8)
    case 'video/webm':case 'audio/webm':return hex(bytes.slice(0,4))==='1a45dfa3'
    case 'video/mp4':case 'audio/mp4':return a.startsWith('ftyp',4)
    case 'audio/ogg':case 'video/ogg':return a.startsWith('OggS')
    case 'audio/mpeg':return a.startsWith('ID3')||(bytes[0]===255&&bytes[1]>=224)
    default:return false
  }
}
async function upload(req,db,bucket,me){
  const raw=req.headers.get('Content-Type')?.split(';')[0]
  const mime=({'audio/mp3':'audio/mpeg','audio/x-wav':'audio/wav','audio/x-m4a':'audio/mp4'})[raw]||raw||''
  check(typeof mime==='string'&&/^(audio|image|video)\//.test(mime))
  const image=mime.startsWith('image/')
  check(bucket||image,'暂时只接收图片，请先保存草稿。',409)
  const bytes=await readBytes(req,bucket?(image?5000000:30000000):480000)
  check(mimeOK(bytes,mime),'请上传可识别的图片、视频或录音。')
  const id=uid(),now=Date.now(),store=bucket?'R2':'D1'
  const limitBytes=bucket?7000000000:100000000,perUser=bucket?150000000:6000000
  const res=await run(db,'INSERT INTO uploads(id,owner,mime,bytes,storage,created) SELECT ?,?,?,?,?,? WHERE (SELECT COALESCE(SUM(bytes),0) FROM uploads WHERE storage=?) + ? <= ? AND (SELECT COALESCE(SUM(bytes),0) FROM uploads WHERE owner=? AND storage=?) + ? <= ? AND (SELECT COUNT(*) FROM uploads WHERE owner=? AND created>?) < 64',
    id,me,mime,bytes.length,store,now,store,bytes.length,limitBytes,me,store,bytes.length,perUser,me,now-DAY)
  check(res.meta.changes===1,'已达到内测存储或上传数量上限。',429)
  try{
    if(bucket)await bucket.put(id,bytes,{httpMetadata:{contentType:mime}})
    else await run(db,'INSERT INTO pictures(id,content) VALUES(?,?)',id,bytes.buffer)
    await run(db,'UPDATE uploads SET ready=1 WHERE id=?',id)
  }catch(e){
    if(bucket)await bucket.delete(id)
    await run(db,'DELETE FROM uploads WHERE id=?',id)
    throw e
  }
  return answer({url:API+'media/'+id})
}
async function fileResponse(req,db,bucket,id){
  check(isId(id),'找不到文件。',404)
  const f=await one(db,'SELECT u.id,u.bytes,u.mime,u.storage FROM uploads u JOIN attached a ON u.id=a.upload JOIN posts p ON p.id=a.post JOIN members m ON p.author=m.id WHERE u.id=? AND u.ready=1 AND p.hidden=0 AND m.banned=0 LIMIT 1',id)
  check(f,'文件不存在或未发布。',404)
  const h={'Content-Type':f.mime,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Cross-Origin-Resource-Policy':'same-origin','Cache-Control':'private,max-age=120','Accept-Ranges':'bytes'}
  const range=req.headers.get('Range')
  let start=0,end=f.bytes-1
  if(range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(range)
    if(!m||!(m[1]||m[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+f.bytes}})
    if(m[1]){start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]))}
    else start=Math.max(f.bytes-Number(m[2]),0)
    if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+f.bytes}})
    h['Content-Range']='bytes '+start+'-'+end+'/'+f.bytes
  }
  h['Content-Length']=String(end-start+1)
  let body=null
  if(req.method!=='HEAD'){
    if(f.storage==='D1'){
      const file=await one(db,'SELECT content FROM pictures WHERE id=?',id)
      check(file,'图片未找到。',404)
      body=new Uint8Array(file.content).slice(start,end+1)
    }else{
      check(bucket,'媒体存储未绑定。',503)
      const file=await bucket.get(id,{range:{offset:start,length:end-start+1}})
      check(file,'文件未找到。',404)
      body=file.body
    }
  }
  return new Response(body,{status:range?206:200,headers:h})
}
async function management(db,b,me,bucket){
  if(b.action==='list'){
    const [reports,users,hidden,tickets,storage]=await db.batch([
      stmt(db,"SELECT r.id,r.target,r.reason,r.stamp,m.nickname AS reporter,COALESCE(json_extract(p.doc,'$.title'),json_extract(p.doc,'$.name'),c.message,o.nickname) AS detail,COALESCE(p.author,c.author,o.id) AS author,c.q FROM reports r JOIN members m ON m.id=r.reporter LEFT JOIN posts p ON p.id=r.target LEFT JOIN replies c ON c.id=r.target LEFT JOIN members o ON o.id=r.target WHERE r.closed=0 ORDER BY r.stamp DESC LIMIT 100"),
      stmt(db,'SELECT id,nickname,banned,role FROM members ORDER BY joined DESC'),
      stmt(db,"SELECT id, COALESCE(json_extract(doc,'$.title'),json_extract(doc,'$.name')) AS detail FROM posts WHERE hidden=1 UNION ALL SELECT id,message FROM replies WHERE hidden=1 LIMIT 100"),
      stmt(db,"SELECT substr(t.digest,1,16) AS id,t.expiry FROM tickets t LEFT JOIN members m ON m.ticket=t.digest WHERE t.revoked=0 AND m.id IS NULL AND t.role='member' AND t.expiry>? ORDER BY t.created DESC",Date.now()),
      stmt(db,'SELECT storage,sum(bytes) AS bytes FROM uploads GROUP BY storage')
    ])
    return answer({users:users.results,reports:reports.results,hidden:hidden.results,tickets:tickets.results,storage:storage.results})
  }
  if(b.action==='invite'){
    const code=keyGen(),now=Date.now(),hash=await digest(code)
    const ok=await run(db,"INSERT INTO tickets(digest,role,created,expiry) SELECT ?,'member',?,? WHERE (SELECT count(*) FROM tickets WHERE revoked=0 AND expiry>?)<51",hash,now,now+14*DAY,now)
    check(ok.meta.changes===1,'内测名额已满。',409)
    return answer({code,id:hash.slice(0,16)})
  }
  if(b.action==='revoke'){
    check(/^[0-9a-f]{16}$/.test(b.id))
    await run(db,"UPDATE tickets SET revoked=1 WHERE substr(digest,1,16)=? AND role='member'",b.id)
    return answer({ok:true})
  }
  if(b.action==='cleanup'){
    const rows=await stmt(db,'SELECT id,storage FROM uploads WHERE created<? AND NOT EXISTS(SELECT 1 FROM attached WHERE upload=uploads.id) LIMIT 20',Date.now()-DAY).all()
    let count=0
    for(const r of rows.results){
      if(r.storage==='R2'&&!bucket)continue
      const freed=await run(db,'DELETE FROM uploads WHERE id=? AND NOT EXISTS(SELECT 1 FROM attached WHERE upload=?)',r.id,r.id)
      if(freed.meta.changes){if(r.storage==='R2')await bucket.delete(r.id);count++}
    }
    return answer({count})
  }
  check(isId(b.id))
  if(b.action==='close')await run(db,'UPDATE reports SET closed=1 WHERE id=?',b.id)
  else if(['ban','unban'].includes(b.action)){
    check(b.id!==me)
    await db.batch([stmt(db,"UPDATE members SET banned=? WHERE id=? AND role='member'",b.action==='ban'?1:0,b.id),stmt(db,"DELETE FROM sessions WHERE member=? AND member IN (SELECT id FROM members WHERE banned=1)",b.id)])
  }else if(['hide','restore'].includes(b.action)){
    const h=b.action==='hide'?1:0
    await db.batch([stmt(db,'UPDATE posts SET hidden=? WHERE id=? AND hidden<>2',h,b.id),stmt(db,'UPDATE replies SET hidden=? WHERE id=? AND hidden<>2',h,b.id)])
  }else check(false)
  return answer({ok:true})
}

// Stable IDs, never visual floor numbers, are used for parent links and reactions.
async function townAction(db,me,b){
  const post=await lookup(db,b.q,'question')
  const mine=post.author===me
  const target=clean(b.target,48)
  if(target){
    const sample=target.match(/^town(\d+)-(\d+)$/)
    if(sample){
      const sizes=[6,4,4,2,3,2,2,2,2,2,0]
      check('town'+sample[1]===b.q && +sample[2]>0 && +sample[2]<=sizes[+sample[1]])
    }else{
      check(isId(target)&&await one(db,'SELECT r.id FROM replies r JOIN members m ON m.id=r.author WHERE r.q=? AND r.id=? AND r.hidden=0 AND m.banned=0',b.q,target),'该回复已不可用。',404)
    }
  }
  if(b.action==='reply'){
    const tag=clean(b.tag,12,true)
    check(['闲聊','我也遇到过','线索','猜想','试过了','待确认','现成办法','结案'].includes(tag))
    if(tag==='结案')check(mine,'只有楼主可以结案。',403)
    const id=uid(),type=tag==='结案'?'helped':'detail'
    const r=await run(db,`INSERT INTO replies(id,q,author,type,message,target,stamp)
      SELECT ?,?,?,?,?,?,? WHERE (SELECT count(*) FROM replies WHERE author=? AND hidden=0)<240`,
      id,b.q,me,type,clean(b.message,1500,true),'town:'+tag+':'+target,Date.now(),me)
    check(r.meta.changes,'已达到回应上限。',409)
    return answer({id})
  }
  if(b.action==='emoji'){
    check(target&&Number.isInteger(b.index)&&b.index>=-1&&b.index<=5)
    const batch=[stmt(db,"DELETE FROM reactions WHERE member=? AND kind BETWEEN 'face0' AND 'face5' AND target=?",me,target)]
    if(b.index>=0)batch.push(stmt(db,'INSERT INTO reactions(member,kind,target) VALUES(?,?,?)',me,'face'+b.index,target))
    await db.batch(batch)
    return answer({ok:true})
  }
  check(['pin','watch'].includes(b.action)&&typeof b.enabled==='boolean')
  if(b.action==='pin')check(mine&&target,'只有楼主可以收录线索。',403)
  await run(db,b.enabled?'INSERT OR IGNORE INTO reactions(member,kind,target) VALUES(?,?,?)':'DELETE FROM reactions WHERE member=? AND kind=? AND target=?',me,b.action,b.action==='pin'?target:b.q)
  return answer({ok:true})
}
async function community(req,env){
  const path=new URL(req.url).pathname.slice(API.length)
  const db=env.TAMAKO_DB,bucket=env.TAMAKO_MEDIA
  check(db,'社区数据库尚未连接。',503)
  if(['GET','HEAD'].includes(req.method)&&path.startsWith('media/'))return fileResponse(req,db,bucket,path.slice(6))
  if(req.method==='GET'&&path==='town')return state(db,await session(req,db),!!bucket,true)
  if(req.method==='GET'&&path==='state')return state(db,await session(req,db),!!bucket)
  if(req.method==='GET'&&path.startsWith('rss/'))return publicFeed(req,db,path.slice(4))
  check(req.method==='POST','请求方式不支持。',405)
  check(req.headers.get('Origin')===new URL(req.url).origin&&req.headers.get('X-Tamako')==='1','请从本站页面提交。',403)
  if(path==='register')return authenticate(req,db,await input(req),true,true)
  if(path==='join'||path==='login')return authenticate(req,db,await input(req),path==='join')
  const who=await session(req,db)
  if(path==='logout'){
    if(who)await run(db,'DELETE FROM sessions WHERE digest=?',who.key)
    return answer({ok:true},200,cookie(req,''))
  }
  check(who,'请先注册或登录。',401)
  if(req.headers.has('X-Town-Member'))check(req.headers.get('X-Town-Member')===who.id,'账号已切换，请刷新页面。',409)
  const me=who.id
  if(path==='transfer'){
    await limit(db,'transfer:'+me,10,600000)
    return transfer(db,me)
  }
  await limit(db,'write:'+me,who.role==='admin'?1000:240)
  if(path==='upload')return upload(req,db,bucket,me)
  const b=await input(req)
  if(path==='admin'){
    check(who.role==='admin','需要管理员权限。',403)
    return management(db,b,me,bucket)
  }
  if(path==='renew'){
    const login=keyGen()
    await db.batch([stmt(db,'UPDATE members SET login=? WHERE id=?',await digest(login),me),stmt(db,'DELETE FROM sessions WHERE member=? AND digest<>?',me,who.key)])
    return answer({login})
  }
  if(path==='profile'){
    const home=website(b.homepage),feed=website(b.feed)
    const name=clean(b.name,24,true)
    check(!['我','大米','访客','管理员','我的万事屋','阿沅的放映室','林间电波','桃子汽水','南风慢一拍','七点三分'].includes(name),'这个称呼已保留。')
    const ok=await run(db,'UPDATE OR IGNORE members SET nickname=?,bio=? WHERE id=?',name,clean(b.bio,360),me)
    check(ok.meta.changes===1,'昵称已被占用。',409)
    await run(db,'INSERT INTO sites(member,homepage,feed) VALUES(?,?,?) ON CONFLICT(member) DO UPDATE SET homepage=excluded.homepage,feed=excluded.feed',me,home,feed)
    return answer({ok:true})
  }
  if(path==='town-action')return townAction(db,me,b)
  if(path==='save')return savePost(db,me,b)
  if(path==='reply')return reply(db,me,b)
  if(path==='remove'){
    check(isId(b.id))
    const result=await db.batch([
      stmt(db,'UPDATE posts SET hidden=2 WHERE id=? AND author=?',b.id,me),
      stmt(db,'UPDATE replies SET hidden=2 WHERE id=? AND author=?',b.id,me),
      stmt(db,'DELETE FROM attached WHERE post=? AND EXISTS(SELECT 1 FROM posts WHERE id=? AND author=? AND hidden=2)',b.id,b.id,me)
    ])
    check(result[0].meta.changes||result[1].meta.changes,'只能撤回自己发布的内容。',403)
    return answer({ok:true})
  }
  if(path==='react'){
    const kind=clean(b.kind,12,true)
    check(['also','follow','pick'].includes(kind)&&typeof b.enabled==='boolean')
    if(kind==='follow'){
      const target=clean(b.target,50,true)
      if(b.enabled){check(target!==me);await lookup(db,target,'member')}
      const change=(k,yes)=>yes?stmt(db,'INSERT OR IGNORE INTO reactions(member,kind,target) VALUES(?,?,?)',me,k,target):stmt(db,'DELETE FROM reactions WHERE member=? AND kind=? AND target=?',me,k,target)
      await db.batch([change('follow',b.enabled),change('card',b.enabled&&isId(target)&&b.card===true)])
      return answer({ok:true})
    }
    if(b.enabled){
      await lookup(db,b.target,{also:'question',follow:'member',pick:'work'}[kind])
      await run(db,'INSERT OR IGNORE INTO reactions(member,kind,target) VALUES(?,?,?)',me,kind,b.target)
    }else{
      await run(db,'DELETE FROM reactions WHERE member=? AND kind=? AND target=?',me,kind,clean(b.target,50,true))
    }
    return answer({ok:true})
  }
  if(path==='report'){
    check(isId(b.id))
    check(await one(db,'SELECT id FROM posts WHERE id=? UNION SELECT id FROM replies WHERE id=? UNION SELECT id FROM members WHERE id=?',b.id,b.id,b.id),'内容不存在。',404)
    await limit(db,'reports:'+me,10)
    await run(db,'INSERT INTO reports(id,reporter,target,reason,stamp) VALUES(?,?,?,?,?)',uid(),me,b.id,clean(b.reason,400,true),Date.now())
    return answer({ok:true})
  }
  check(false,'无此接口。',404)
}
async function handleCommunity(request,env){
  try{return await community(request,env)}
  catch(error){
    if(error instanceof CommunityError)return answer({error:error.message},error.status)
    console.error('TAMAKO operation failed',error.name)
    return answer({error:'暂时无法完成操作，请稍后再试。'},503)
  }
}

function website(raw){
  const text=clean(raw,600)
  if(!text)return ''
  let url
  try{url=new URL(text)}catch{}
  check(url&&url.protocol==='https:'&&!url.username&&!url.password&&url.hostname.includes('.'),'请填写完整的 HTTPS 网址。')
  return url.href
}
// Only followers who explicitly leave a card appear in another person's archive.
async function transfer(db,me){
  const [followers,total,comments]=await db.batch([
    stmt(db,"SELECT m.id,m.nickname AS name,s.homepage,s.feed FROM reactions r JOIN reactions ok ON ok.member=r.member AND ok.target=r.target AND ok.kind='card' JOIN members m ON m.id=r.member LEFT JOIN sites s ON s.member=m.id WHERE r.kind='follow' AND r.target=? AND m.banned=0",me),
    stmt(db,"SELECT count(*) AS n FROM reactions r JOIN members m ON m.id=r.member WHERE r.kind='follow' AND r.target=? AND m.banned=0",me),
    stmt(db,"SELECT id,q,author,type,message,target,mediaKey,stamp FROM replies WHERE author=? AND hidden=0 ORDER BY stamp",me)
  ])
  return answer({me,cards:followers.results,count:total.results[0].n,comments:comments.results})
}
function xml(s){
  return String(s||'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
}
async function publicFeed(req,db,id){
  check(isId(id),'找不到订阅源。',404)
  const [user,items]=await db.batch([
    stmt(db,'SELECT nickname,bio,homepage,feed FROM members LEFT JOIN sites ON member=id WHERE id=? AND banned=0',id),
    stmt(db,"SELECT id,kind,COALESCE(json_extract(doc,'$.name'),json_extract(doc,'$.title')) AS title,json_extract(doc,'$.intro') AS summary,updated FROM posts WHERE author=? AND hidden=0 ORDER BY updated DESC LIMIT 40",id)
  ])
  const m=user.results[0]
  check(m,'找不到订阅源。',404)
  const root=new URL(req.url).origin+'/#'
  const link=m.homepage||root+'person/'+id
  const rows=items.results.map(r=>{
    const page=root+(r.kind==='question'?'q':'work')+'/'+r.id
    return '<item><title>'+xml(r.title)+'</title><link>'+page+'</link><guid isPermaLink="false">'+r.id+'</guid><pubDate>'+new Date(r.updated).toUTCString()+'</pubDate><description>'+xml(r.summary)+'</description></item>'
  })
  return new Response('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>'+xml(m.nickname)+'</title><link>'+xml(link)+'</link><description>'+xml(m.bio||m.nickname)+'</description>'+(m.feed?'<item><title>也可以从我的独立站订阅</title><link>'+xml(m.feed)+'</link><guid isPermaLink="false">'+xml(m.feed)+'</guid></item>':'')+rows.join('')+'</channel></rss>',{headers:{'Content-Type':'application/rss+xml; charset=utf-8','X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=120'}})
}

