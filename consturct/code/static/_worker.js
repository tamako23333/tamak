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

function emailAddress(b){
  const address=clean(b.email,254,true).toLowerCase()
  check(/^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(address),'请检查邮箱地址。')
  return address
}
async function mailChallenge(req,db,env,b,purpose,issue=false,member=''){
  check(['register','reset','bind'].includes(purpose),'请刷新后使用邮箱和密码登录。')
  check(purpose!=='bind'||member,'请先登录。',401)
  const email=emailAddress(b)
  check(env.RESEND_API_KEY&&env.TAMAKO_MAIL_FROM,'邮件服务暂未开通，请稍后再试。',503)
  const scope=await digest(JSON.stringify([email,purpose,member]))
  const ip=await digest(req.headers.get('CF-Connecting-IP')||'local')
  const now=Date.now()
  const proof=code=>digest(JSON.stringify([env.RESEND_API_KEY,scope,code]))
  if(!issue){
    await limit(db,'verify:'+ip,35,600000)
    check(/^\d{6}$/.test(b.otp||'')&&typeof b.otp==='string','请输入 6 位验证码。')
    const hash=await proof(b.otp)
    const [attempt,current]=await db.batch([
      stmt(db,'UPDATE mail_codes SET tries=tries-1 WHERE scope=? AND proof<>? AND expires>? AND tries>0',scope,hash,now),
      stmt(db,'SELECT tries,expires,proof=? AS valid FROM mail_codes WHERE scope=?',hash,scope)
    ])
    const code=current.results[0]
    check(code,'没有可用的验证码，请核对邮箱和注册或登录入口，重新获取验证码。',401)
    check(code.expires>now,'验证码已过期，请重新获取。',401)
    check(code.tries>0,'验证码尝试次数已用完，请重新获取。',401)
    check(!attempt.meta.changes&&code.valid,'验证码不正确，请使用最新邮件中的 6 位数字。',401)
    return {email,scope,hash}
  }
  await limit(db,'send:'+ip,12,3600000)
  await limit(db,'address:'+await digest(email),5,3600000)
  if(purpose==='reset'&&!await one(db,'SELECT 1 FROM member_emails WHERE address=?',email))return answer({ok:true})
  await limit(db,'mail-total',90,DAY)
  await run(db,'DELETE FROM mail_codes WHERE expires<=?',now)
  let n
  do{n=crypto.getRandomValues(new Uint32Array(1))[0]}while(n>=4294000000)
  const code=String(n%1000000).padStart(6,'0'),hash=await proof(code)
  const saved=await run(db,'INSERT INTO mail_codes VALUES(?,?,?,5) ON CONFLICT(scope) DO UPDATE SET proof=excluded.proof,expires=excluded.expires,tries=5 WHERE expires<=?',scope,hash,now+600000,now+540000)
  check(saved.meta.changes,'请等一分钟再获取验证码。',429)
  const label={register:'注册',reset:'设置密码',bind:'绑定邮箱'}[purpose]
  const sent=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'manual',
    headers:{Authorization:'Bearer '+env.RESEND_API_KEY.trim(),'Content-Type':'application/json'},
    body:JSON.stringify({from:env.TAMAKO_MAIL_FROM,to:[email],subject:'TAMAKO · '+label+'验证码',
      text:`你正在 TAMAKO ${label}。验证码为 ${code}，10 分钟内有效。请勿转发。若非本人操作，请忽略此邮件。`})
  }).catch(()=>null)
  if(!sent?.ok){
    const failure=sent?await sent.json().catch(()=>null):null
    const reason=!sent?'network_error':/^[a-z_]{3,48}$/.test(failure?.name||'')?failure.name:'unknown'
    const detail=/domain.*not verified/i.test(failure?.message||'')?'domain_not_verified':
      /only send testing emails/i.test(failure?.message||'')?'testing_only':''
    console.error('mail_delivery_failed',sent?.status||0,reason,detail)
    await run(db,'DELETE FROM mail_codes WHERE scope=? AND proof=?',scope,hash)
    check(false,'邮件没有发出，请稍后重试。',503)
  }
  return answer({ok:true})
}
async function mailPreferences(db,me,b){
  const row=await one(db,'SELECT address FROM member_emails WHERE member=?',me)
  if(b.target!==undefined){
    check(isId(b.target)&&b.target!==me&&typeof b.enabled==='boolean')
    if(b.enabled){
      check(row,'请先验证邮箱。')
      await lookup(db,b.target,'member')
      const result=await run(db,"INSERT OR REPLACE INTO reactions(member,kind,target) SELECT member,'sharemail',target FROM reactions WHERE member=? AND kind='follow' AND target=?",me,b.target)
      check(result.meta.changes,'请先关注这位作者。')
    }else await run(db,"DELETE FROM reactions WHERE member=? AND kind='sharemail' AND target=?",me,b.target)
  }
  const list=await stmt(db,`SELECT m.id,m.nickname AS name,ok.member IS NOT NULL AS shared FROM reactions r
    JOIN members m ON m.id=r.target LEFT JOIN reactions ok ON ok.member=r.member AND ok.target=r.target AND ok.kind='sharemail'
    WHERE r.member=? AND r.kind='follow' AND m.banned=0 ORDER BY shared DESC,m.nickname`,me).all()
  return answer({email:row?.address||'',list:list.results})
}
async function contacts(db,me,count=false){
  const rows=await stmt(db,`SELECT ${count?'COUNT(*) AS n':'m.id,m.nickname AS name,e.address AS email'} FROM reactions r
    JOIN reactions ok ON ok.member=r.member AND ok.target=r.target AND ok.kind='sharemail'
    JOIN members m ON m.id=r.member JOIN member_emails e ON e.member=m.id
    WHERE r.kind='follow' AND r.target=? AND m.banned=0`,me).all()
  return count?rows.results[0].n:rows.results
}
async function availableName(db,raw,owner=''){
  const name=clean(raw,24,true)
  check(!['我','大米','访客','管理员','我的万事屋','阿沅的放映室','林间电波','桃子汽水','南风慢一拍','七点三分'].includes(name),'这个称呼已保留。')
  check(!await one(db,'SELECT 1 FROM members WHERE nickname=? COLLATE NOCASE AND id<>?',name,owner),'昵称已被占用，请换一个。',409)
  return name
}
async function passwordVerifier(env,body,address){
  check(typeof body.passwordKey==='string'&&/^[a-f0-9]{64}$/.test(body.passwordKey),'请刷新页面后输入密码。')
  check(env.TAMAKO_PASSWORD_SECRET,'密码服务尚未配置。',503)
  const secret=await crypto.subtle.importKey('raw',enc.encode(env.TAMAKO_PASSWORD_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign'])
  const signature=await crypto.subtle.sign('HMAC',secret,enc.encode(JSON.stringify(['v1',address,body.passwordKey])))
  return hex(new Uint8Array(signature))
}
async function savePassword(req,db,env,body,member=''){
  const binding=!!member
  const verifier=await passwordVerifier(env,body,emailAddress(body))
  const {email,scope,hash}=await mailChallenge(req,db,env,body,member?'bind':'reset',false,member)
  const now=Date.now()
  const operations=[]
  const guard='EXISTS(SELECT 1 FROM mail_codes WHERE scope=? AND proof=? AND expires>? AND tries>0)'
  const args=[scope,hash,now]
  if(binding){
    check(!await one(db,'SELECT 1 FROM member_emails WHERE member=? OR address=?',member,email),'该账号或邮箱已绑定。',409)
    operations.push(stmt(db,`INSERT OR IGNORE INTO member_emails(member,address,verified)
      SELECT ?,?,? FROM mail_codes WHERE scope=? AND proof=? AND expires>? AND tries>0`,member,email,now,scope,hash,now))
  }else{
    const row=await one(db,'SELECT member FROM member_emails WHERE address=?',email)
    check(row,'请重新获取验证码。',401)
    member=row.member
    operations.push(stmt(db,'DELETE FROM sessions WHERE member=? AND '+guard,member,...args))
  }
  const write=binding?'INSERT OR IGNORE':'INSERT OR REPLACE'
  operations.push(stmt(db,write+` INTO member_passwords(member,verifier,updated)
    SELECT member,?,? FROM member_emails WHERE member=? AND address=? AND `+guard,verifier,now,member,email,...args),
    stmt(db,'DELETE FROM mail_codes WHERE scope=? AND proof=?',scope,hash))
  const results=await db.batch(operations)
  check(results[results.length-2].meta.changes===1,'验证码已失效或邮箱已绑定，请重新确认。',409)
}
async function authenticate(req,db,b,register,env){
  const ip=await digest(req.headers.get('CF-Connecting-IP')||'local')
  await limit(db,'auth:'+ip,30,600000)
  const now=Date.now()
  let member
  if(register){
    check(hasMail(env),'邮箱服务尚未配置，暂时无法注册。',503)
    const name=await availableName(db,b.name)
    const verifier=await passwordVerifier(env,b,emailAddress(b))
    const verified=await mailChallenge(req,db,env,b,'register')
    await limit(db,'signup:'+ip,5,3600000)
    member=uid()
    const invitation=clean(b.invitation,48)
    const hash=invitation?await digest(invitation):member
    const steps=[]
    if(!invitation)steps.push(stmt(db,"INSERT INTO tickets(digest,role,created,expiry,revoked) VALUES(?,'member',?,?,0)",hash,now,now+60000))
    const insertIndex=steps.length
    steps.push(stmt(db,`INSERT OR IGNORE INTO members(id,nickname,ticket,login,role,joined)
      SELECT ?,?,digest,?,role,? FROM tickets WHERE digest=? AND expiry>? AND revoked=0
      AND (role='admin' OR (SELECT COUNT(*) FROM members WHERE role='member')<50)
      AND NOT EXISTS(SELECT 1 FROM members WHERE nickname=? COLLATE NOCASE)
      AND EXISTS(SELECT 1 FROM mail_codes WHERE scope=? AND proof=? AND expires>? AND tries>0)`,
      member,name,member,now,hash,now,name,verified.scope,verified.hash,Date.now()),
      stmt(db,'INSERT INTO member_emails SELECT id,?,? FROM members WHERE id=?',verified.email,now,member),
      stmt(db,'INSERT INTO member_passwords SELECT member,?,? FROM member_emails WHERE member=?',verifier,now,member),
      stmt(db,'DELETE FROM mail_codes WHERE scope=? AND proof=? AND EXISTS(SELECT 1 FROM member_emails WHERE member=?)',verified.scope,verified.hash,member))
    if(!invitation)steps.push(stmt(db,'DELETE FROM tickets WHERE digest=? AND NOT EXISTS(SELECT 1 FROM members WHERE id=?)',hash,member))
    const results=await db.batch(steps).catch(err=>{
      if(String(err).includes('member_emails.address'))check(false,'该邮箱已绑定账号，请直接登录。',409)
      throw err
    })
    if(!results[insertIndex].meta.changes){
      await availableName(db,name)
      check(await one(db,'SELECT 1 FROM mail_codes WHERE scope=? AND proof=? AND expires>? AND tries>0',verified.scope,verified.hash,Date.now()),'验证码已失效，请重新获取。',401)
      check(false,invitation?'邀请码无效、已使用或名额已满。':'内测名额已满。',409)
    }
  }else{
    const address=emailAddress(b)
    await limit(db,'password:'+await digest(address),12,600000)
    const verifier=await passwordVerifier(env,b,address)
    const m=await one(db,`SELECT m.id FROM members m JOIN member_emails e ON e.member=m.id
      JOIN member_passwords p ON p.member=m.id WHERE e.address=? AND p.verifier=? AND m.banned=0`,address,verifier)
    check(m,'邮箱或密码不正确。还没有密码？请选择「忘记密码 / 首次设置」。',401)
    member=m.id
  }
  const token=keyGen()
  await db.batch([
    stmt(db,'DELETE FROM sessions WHERE expiry<=?',now),
    stmt(db,'DELETE FROM limits WHERE expiry<=?',now),
    stmt(db,'INSERT INTO sessions(digest,member,expiry) VALUES(?,?,?)',await digest(token),member,now+30*DAY)
  ])
  return answer({id:member},200,cookie(req,token))
}
// The founding admin is the only publisher, even if more admins are added later.
async function canPublishPartner(db,user){
  if(user?.role!=='admin')return false
  const owner=await one(db,"SELECT id FROM members WHERE role='admin' ORDER BY joined,rowid LIMIT 1")
  return owner?.id===user.id
}
const hasMail=env=>!!(env.RESEND_API_KEY&&env.TAMAKO_MAIL_FROM)
async function state(db,user,r2,town=false,mailEnabled=false){
  const me=user?.id||''
  const [people,posts,replies,reactions,totals]=await db.batch([
    stmt(db,`SELECT id,nickname AS name,bio,COALESCE(s.homepage,'') AS homepage,COALESCE(s.feed,'') AS feed,
      (SELECT image_id FROM profile_images WHERE member=id AND kind='avatar') AS avatar,
      CASE WHEN id=? THEN (SELECT image_id FROM profile_images WHERE member=id AND kind='wallpaper') END AS wallpaper,
      CASE WHEN id=? THEN (SELECT changed FROM nickname_changes WHERE member=id) END AS renamed
      FROM members LEFT JOIN sites s ON s.member=id WHERE banned=0 ORDER BY joined`,me,me),
    stmt(db,'SELECT p.id,p.kind,p.author,p.doc,p.created,p.updated FROM posts p JOIN members m ON p.author=m.id WHERE p.hidden=0 AND m.banned=0 ORDER BY p.created DESC'),
    stmt(db,'SELECT r.id,r.q,r.author,r.type,r.message,r.target,r.mediaKey,r.stamp FROM replies r JOIN members m ON r.author=m.id LEFT JOIN posts p ON p.id=r.q WHERE r.hidden=0 AND m.banned=0 AND (p.id IS NULL OR (p.hidden=0 AND EXISTS(SELECT 1 FROM members owner WHERE owner.id=p.author AND owner.banned=0))) ORDER BY r.stamp,r.rowid'),
    stmt(db,'SELECT kind,target FROM reactions WHERE member=?',me),
    stmt(db,"SELECT target,COUNT(*) AS total FROM reactions JOIN members ON members.id=reactions.member WHERE kind='also' AND banned=0 GROUP BY target")
  ])
  // Normalize historical labels without changing original posts or reply text.
  for(const row of replies.results)row.target=row.target?.replace(/^(town|contribution):试玩反馈(?=:|$)/,'$1:试用反馈')
  let stats=[],pins=[],forum=[]
  if(town){
    const [a,b,roles]=await db.batch([
      stmt(db,`SELECT target,kind,COUNT(*) AS n FROM reactions r JOIN members m ON m.id=r.member WHERE (kind GLOB 'face[0-9]*' OR kind='spark') AND m.banned=0 GROUP BY target,kind`),
      stmt(db,`SELECT r.target FROM reactions r JOIN replies c ON c.id=r.target JOIN posts p ON p.id=c.q WHERE r.kind='pin' AND r.member=p.author AND c.hidden=0 AND p.hidden=0`),
      stmt(db,`SELECT member,kind,target FROM reactions JOIN members ON members.id=member WHERE kind IN ('moderator','clubpin') AND banned=0`)
    ])
    // Gallery eligibility derives from public participation, never a client-supplied flag.
    const sources=new Map([['town17',new Map()]])
    for(const p of posts.results){
      if(p.kind==='question'&&JSON.parse(p.doc).board!==3)sources.set(p.id,new Map([[p.author,p.created]]))
    }
    for(const reply of replies.results){
      const dates=sources.get(reply.q)
      if(dates&&!dates.has(reply.author))dates.set(reply.author,reply.stamp)
    }
    for(const p of posts.results){
      if(p.kind!=='work')continue
      const doc=JSON.parse(p.doc)
      p.inHall=doc.request?!!doc.reuse&&(sources.get(doc.request)?.get(p.author)??Infinity)<=p.updated:doc.showcase===true
    }
    forum=roles.results
    stats=a.results;pins=b.results.map(r=>r.target)
  }
  const pendingReports=town&&user?.role==='admin'?(await one(db,'SELECT COUNT(*) AS n FROM reports WHERE closed=0')).n:0
  return answer({version:1,mailEnabled,pendingReports,forum,stats,pins,me,partnerPublisher:town&&await canPublishPartner(db,user),admin:user?.role==='admin',r2,people:people.results,posts:posts.results,replies:replies.results,reactions:reactions.results,totals:totals.results})
}
async function lookup(db,id,kind){
  if(kind==='question'&&id==='town17')return {author:'fieldNote'}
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
    check(b.club==null||validClub(b.club))
    check(b.board==null||(b.club==null?[0,1,3]:[2]).includes(b.board),'请选择有效的发帖类型。')
    doc={tags:[...new Set(items(b.tags,5).map(t=>clean(t,18,true)))],intent:b.club==null&&b.intent==='fun'?'fun':'solve',club:b.club??null,board:b.club!=null?2:b.board??1,prize:clean(b.prize,35),title:clean(b.title,150,true),intro:clean(b.intro,6000),topic:clean(b.topic,40)||'日常观察',tips:items(b.tips,6).map(s=>clean(s,400)),media,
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
    doc={showcase:b.showcase===true,name:clean(b.name,130,true),intro:clean(b.intro,1500),topics:items(b.topics,12).map(t=>clean(t,40,true)),cover:b.cover?asset(b.cover,'image'):'',
      theme:['pine','midnight'].includes(b.theme)?b.theme:'cream',parent:clean(b.parent,60),request:clean(b.request,60),reuse:clean(b.reuse,1600),kind:['work','concept','idea'][type],type,blocks}
    check(!doc.request||doc.reuse,'关联问题的作品需说明试用办法。')
  }
  check(files.size<=28)
  return {files,doc}
}
async function savePost(db,user,b){
  const me=user.id
  const kind=b.kind,id=b.id
  check(['work','question'].includes(kind)&&isId(id)&&b.doc)
  const current=await one(db,'SELECT author,kind,hidden,updated,doc FROM posts WHERE id=?',id)
  if(current){
    check(!current.hidden&&current.kind===kind&&current.author===me,'只能编辑自己的公开内容。',403)
    check(current.updated===b.doc.revision,'这篇内容已更新，请刷新后再编辑。',409)
  }else check(!b.doc.revision,'原内容不存在。',409)
  const {doc,files}=parsePost(kind,b.doc)
  if(kind==='question'&&doc.board===3){
    check(await canPublishPartner(db,user),'只有站长可以发布合作广告。',403)
    check(!current||JSON.parse(current.doc).partnership===true,'不能将普通帖转为广告。')
    doc.partnership=true
    doc.prize=''
    doc.topic='合作广告'
  }
  if(!current&&kind==='question'&&b.doc.spark){
    const {q,reply}=b.doc.spark
    check(doc.club==null&&doc.board===1&&typeof q==='string'&&typeof reply==='string')
    await lookup(db,q,'question')
    const topic=await one(db,'SELECT doc FROM posts WHERE id=?',q)
    check(topic&&validClub(JSON.parse(topic.doc).club))
    check(isId(reply)&&await one(db,'SELECT r.id FROM replies r JOIN members m ON m.id=r.author WHERE r.id=? AND r.q=? AND r.hidden=0 AND m.banned=0',reply,q),'原回复已不可见。',404)
    doc.spark={q,reply}
    doc.nextStep=clean(b.doc.nextStep,300)
  }
  if(current&&kind==="question"){
    const old=JSON.parse(current.doc)
    check(old.board!==3||doc.board===3,'合作广告请通过站长入口管理。')
    if(old.spark){doc.spark=old.spark;doc.nextStep=old.nextStep;doc.board=1}
    doc.club=old.club??null
    if(doc.club!=null)doc.board=2
    else check(doc.board===0||doc.board===1||doc.partnership===true)
  }
  if(doc.request){
    const origin=await lookup(db,doc.request,'question')
    if(doc.showcase){
      const source=doc.request==='town17'?{}:JSON.parse((await one(db,'SELECT doc FROM posts WHERE id=?',doc.request)).doc)
      check(source.club==null&&source.board!==3,'请关联创作台的帖子。')
      check(origin.author===me||await one(db,'SELECT 1 FROM replies WHERE q=? AND author=? AND hidden=0',doc.request,me),'请先参与这项创作，再发布共创作品。')
    }
  }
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
    const [reports,users,hidden,tickets,storage,audit]=await db.batch([
      stmt(db,"SELECT r.id,r.target,r.reason,r.stamp,m.nickname AS reporter,COALESCE(p.hidden,c.hidden,0) AS hidden,json_extract(p.doc,'$.intro') AS intro,COALESCE(json_extract(p.doc,'$.title'),json_extract(p.doc,'$.name'),c.message,o.nickname) AS detail,COALESCE(p.author,c.author,o.id) AS author,c.q FROM reports r JOIN members m ON m.id=r.reporter LEFT JOIN posts p ON p.id=r.target LEFT JOIN replies c ON c.id=r.target LEFT JOIN members o ON o.id=r.target WHERE r.closed=0 ORDER BY r.stamp DESC LIMIT 100"),
      stmt(db,'SELECT id,nickname,banned,role FROM members ORDER BY joined DESC'),
      stmt(db,"SELECT id, COALESCE(json_extract(doc,'$.title'),json_extract(doc,'$.name')) AS detail FROM posts WHERE hidden=1 UNION ALL SELECT id,message FROM replies WHERE hidden=1 LIMIT 100"),
      stmt(db,"SELECT substr(t.digest,1,16) AS id,t.expiry FROM tickets t LEFT JOIN members m ON m.ticket=t.digest WHERE t.revoked=0 AND m.id IS NULL AND t.role='member' AND t.expiry>? ORDER BY t.created DESC",Date.now()),
      stmt(db,'SELECT storage,sum(bytes) AS bytes FROM uploads GROUP BY storage'),
      stmt(db,`SELECT r.target,r.reason,r.stamp,m.nickname AS actor,COALESCE(json_extract(p.doc,'$.title'),c.message) AS detail
        FROM reports r JOIN members m ON m.id=r.reporter LEFT JOIN posts p ON p.id=r.target LEFT JOIN replies c ON c.id=r.target
        WHERE r.closed=2 ORDER BY r.stamp DESC LIMIT 100`)
    ])
    return answer({audit:audit.results,users:users.results,reports:reports.results,hidden:hidden.results,tickets:tickets.results,storage:storage.results})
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
  if(b.action==='close')await run(db,'UPDATE reports SET closed=1 WHERE id=? AND closed=0',b.id)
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
// Only asset contributions use this typed mediaKey. Old rows keep the default icon.
function encodeAssetIcon(raw){
  if(raw==null)return ''
  check(typeof raw==='object'&&!Array.isArray(raw))
  const glyph=clean(raw.glyph,32),color=clean(raw.color,7),image=clean(raw.image,5500)
  check(!color||/^#[a-f0-9]{6}$/i.test(color),'底色不正确。')
  check(!glyph||(!image&&![...glyph].some(c=>/[\u0000-\u001f\u007f]/.test(c))&&[...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(glyph)].length<=2),'图标最多两个字符。')
  if(image){
    check(/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(image),'仅支持 WebP 小图。')
    let data
    try{data=atob(image.split(',')[1])}catch{}
    check(data?.length>=30&&data.startsWith('RIFF')&&data.slice(8,12)==='WEBP')
    const read=n=>data.charCodeAt(n),word=n=>read(n)+256*read(n+1)
    const format=data.slice(12,16)
    const valid=format==='VP8 '?word(26)===96&&word(28)===96:
      format==='VP8L'?read(20)===47&&(word(21)&16383)===95&&((word(22)>>6)+(read(24)&15)*1024)===95:
      format==='VP8X'&&!(read(20)&2)&&word(24)===95&&!read(26)&&word(27)===95&&!read(29)
    check(valid,'请使用 96 × 96 的静态图标。')
  }
  return color||glyph||image?'icon:'+JSON.stringify({glyph,color,image}):''
}
async function townAction(db,me,b){
  const post=await lookup(db,b.q,'question')
  const mine=post.author===me
  const target=clean(b.target,48)
  if(b.action==='asset-icon'){
    check(isId(target))
    const result=await run(db,`UPDATE replies SET mediaKey=? WHERE id=? AND q=? AND author=? AND hidden=0
      AND (target='contribution:素材' OR target LIKE 'contribution:素材:%')`,encodeAssetIcon(b.icon),target,b.q,me)
    check(result.meta.changes,'只能更换自己提交的素材图标。',403)
    return answer({ok:true})
  }
  if(target){
    check(isId(target)&&await one(db,'SELECT r.id FROM replies r JOIN members m ON m.id=r.author WHERE r.q=? AND r.id=? AND r.hidden=0 AND m.banned=0 AND r.target NOT LIKE \'contribution:%\'',b.q,target),'该回复已不可用。',404)
  }
  if(b.action==='contribute'){
    check(!target,'贡献请提交到项目下。')
    if(b.q!=='town17'){
      const row=await one(db,'SELECT doc FROM posts WHERE id=?',b.q)
      const topic=JSON.parse(row.doc)
      check(topic.club==null&&topic.board!==3,'仅创作台项目可以提交贡献。')
    }
    const tag=clean(b.tag,12,true).replace(/^试玩反馈$/,'试用反馈')
    check(['素材','线索','猜想','试过的方案','现成方案','试用反馈','新版本'].includes(tag),'请选择贡献类型。')
    const kind=tag==='素材'?clean(b.kind,10)||'其他':''
    check(!kind||['模型','贴图','音频','代码','动画','文档','其他'].includes(kind),'请重新选择物品类型。')
    const message=clean(b.message,1500,true)
    if(tag==='新版本'){
      const address=message.split('\n').pop().trim()
      let url
      try{url=new URL(address)}catch{}
      check(/^https?:\/\/[^\s]+$/i.test(address)&&url&&!url.username&&!url.password,'请填写公开版本链接。')
    }
    const id=uid()
    const result=await run(db,`INSERT INTO replies(id,q,author,type,message,target,mediaKey,stamp)
      SELECT ?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM replies WHERE author=? AND hidden=0)<240`,
      id,b.q,me,'detail',message,'contribution:'+tag+(kind?':'+kind:''),kind?encodeAssetIcon(b.icon):'',Date.now(),me)
    check(result.meta.changes,'已达到回应上限。',409)
    return answer({id})
  }
  if(b.action==='reply'){
    const tag=clean(b.tag,12,true).replace(/^试玩反馈$/,'试用反馈')
    check(['闲聊','我也遇到过','线索','猜想','试过了','待确认','现成办法','素材','试用反馈','新版本','结案'].includes(tag))
    if(tag==='结案')check(mine,'只有楼主可以结案。',403)
    const id=uid(),type=tag==='结案'?'helped':'detail'
    const r=await run(db,`INSERT INTO replies(id,q,author,type,message,target,stamp)
      SELECT ?,?,?,?,?,?,? WHERE (SELECT count(*) FROM replies WHERE author=? AND hidden=0)<240`,
      id,b.q,me,type,clean(b.message,1500,true),'town:'+tag+':'+target,Date.now(),me)
    check(r.meta.changes,'已达到回应上限。',409)
    return answer({id})
  }
  if(b.action==='spark'){
    check(target&&typeof b.enabled==='boolean')
    {
      const topic=await one(db,'SELECT doc FROM posts WHERE id=?',b.q)
      check(topic&&validClub(JSON.parse(topic.doc).club))
    }
    if(isId(target))check(!await one(db,'SELECT id FROM replies WHERE id=? AND author=?',target,me),'不能给自己的回复点灯。',403)
    await run(db,b.enabled?"INSERT OR IGNORE INTO reactions(member,kind,target) VALUES(?,'spark',?)":"DELETE FROM reactions WHERE member=? AND kind='spark' AND target=?",me,target)
    const count=await one(db,"SELECT COUNT(*) AS total FROM reactions JOIN members ON member=members.id WHERE kind='spark' AND target=? AND banned=0",target)
    return answer({total:count.total})
  }
  if(b.action==='emoji'){
    check(target&&Number.isInteger(b.index)&&b.index>=-1&&b.index<=35)
    const batch=[stmt(db,"DELETE FROM reactions WHERE member=? AND kind GLOB 'face[0-9]*' AND target=?",me,target)]
    if(b.index>=0)batch.push(stmt(db,'INSERT INTO reactions(member,kind,target) VALUES(?,?,?)',me,'face'+b.index,target))
    await db.batch(batch)
    return answer({ok:true})
  }
  check(['pin','watch','inspire'].includes(b.action)&&typeof b.enabled==='boolean')
  if(b.action==='pin')check(mine&&target,'只有楼主可以收录线索。',403)
  await run(db,b.enabled?'INSERT OR IGNORE INTO reactions(member,kind,target) VALUES(?,?,?)':'DELETE FROM reactions WHERE member=? AND kind=? AND target=?',me,b.action,b.action==='pin'?target:b.q)
  return answer({ok:true})
}
const validClub=n=>Number.isInteger(n)&&n>=0&&n<37
async function community(req,env){
  const path=new URL(req.url).pathname.slice(API.length)
  const db=env.TAMAKO_DB,bucket=env.TAMAKO_MEDIA
  check(db,'社区数据库尚未连接。',503)
  if(req.method==='GET'&&path.startsWith('profile-image/')){
    const image=await one(db,'SELECT content FROM profile_images JOIN members ON members.id=member WHERE image_id=? AND banned=0',path.slice(14))
    check(image,'图片不存在。',404)
    return new Response(new Uint8Array(image.content),{headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff','Cache-Control':'private,max-age=3600'}})
  }
  if(['GET','HEAD'].includes(req.method)&&path.startsWith('media/'))return fileResponse(req,db,bucket,path.slice(6))
  if(req.method==='GET'&&path==='town')return state(db,await session(req,db),!!bucket,true,hasMail(env))
  if(req.method==='GET'&&path==='state')return state(db,await session(req,db),!!bucket,false,hasMail(env))
  if(req.method==='GET'&&path.startsWith('rss/'))return publicFeed(req,db,path.slice(4))
  check(req.method==='POST','请求方式不支持。',405)
  check(req.headers.get('Origin')===new URL(req.url).origin&&req.headers.get('X-Tamako')==='1','请从本站页面提交。',403)
  if(path==='nickname'){
    await limit(db,'nickname:'+await digest(req.headers.get('CF-Connecting-IP')||'local'),60,60000)
    await availableName(db,(await input(req)).name)
    return answer({ok:true})
  }
  if(path==='mail-code'){
    const b=await input(req)
    check(env.TAMAKO_PASSWORD_SECRET,'密码服务尚未配置。',503)
    if(b.purpose==='register'&&b.name!==undefined)await availableName(db,b.name)
    const user=b.purpose==='bind'?await session(req,db):null
    if(user)check(req.headers.get('X-Town-Member')===user.id,'请刷新页面。',409)
    return mailChallenge(req,db,env,b,b.purpose,true,user?.id)
  }
  if(path==='reset'){
    await savePassword(req,db,env,await input(req))
    return answer({ok:true},200,cookie(req,''))
  }
  if(path==='register'||path==='email-login')return authenticate(req,db,await input(req),path==='register',env)
  if(['join','login','renew'].includes(path))return answer({error:'请刷新页面，使用邮箱和密码登录。'},410)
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
  if(path==='avatar'||path==='wallpaper'){
    await limit(db,'appearance:'+me,24,DAY)
    const bytes=await readBytes(req,path==='avatar'?120000:480000)
    check(req.headers.get('Content-Type')==='image/jpeg'&&mimeOK(bytes,'image/jpeg'),'请选择有效的图片。')
    const imageId=uid()
    await run(db,`INSERT INTO profile_images(member,kind,image_id,content) VALUES(?,?,?,?)
      ON CONFLICT(member,kind) DO UPDATE SET image_id=excluded.image_id,content=excluded.content`,me,path,imageId,bytes.buffer)
    return answer({imageId})
  }
  const b=await input(req)
  if(path==='admin'){
    check(who.role==='admin','需要管理员权限。',403)
    return management(db,b,me,bucket)
  }
  if(path==='profile'){
    const current=await one(db,'SELECT nickname AS name,bio FROM members WHERE id=?',me)
    const name=b.name===undefined?current.name:await availableName(db,b.name,me)
    const bio=b.bio===undefined?current.bio:clean(b.bio,360)
    const now=Date.now(),steps=[]
    if(name!==current.name){
      steps.push(stmt(db,`UPDATE OR IGNORE members SET nickname=? WHERE id=?
        AND NOT EXISTS(SELECT 1 FROM nickname_changes WHERE member=? AND changed>?)
        AND NOT EXISTS(SELECT 1 FROM members WHERE nickname=? COLLATE NOCASE AND id<>?)`,
        name,me,me,now-30*DAY,name,me))
    }
    if(b.bio!==undefined)steps.push(stmt(db,'UPDATE members SET bio=? WHERE id=? AND nickname=?',bio,me,name))
    if(b.homepage!==undefined||b.feed!==undefined){
      steps.push(stmt(db,`INSERT INTO sites(member,homepage,feed) SELECT id,?,? FROM members WHERE id=? AND nickname=?
        ON CONFLICT(member) DO UPDATE SET homepage=excluded.homepage,feed=excluded.feed`,website(b.homepage),website(b.feed),me,name))
    }
    steps.push(stmt(db,`SELECT nickname AS name,bio,COALESCE(homepage,'') AS homepage,COALESCE(feed,'') AS feed,changed AS renamed
      FROM members LEFT JOIN sites s ON s.member=members.id LEFT JOIN nickname_changes n ON n.member=members.id WHERE members.id=?`,me))
    const results=await db.batch(steps)
    const updated=results.at(-1).results[0]
    if(updated.name!==name){
      check(!updated.renamed||updated.renamed<=now-30*DAY,'昵称每 30 天只能修改一次。',409)
      check(false,'昵称已被占用。',409)
    }
    return answer(updated)
  }
  if(path==='reflection'){
    await limit(db,'reflection:'+me,10,600000)
    return reflection(db,me)
  }
  if(path==='club-hide'){
    check(validClub(b.club)&&isId(b.target))
    const reason=clean(b.reason,300,true),room='club'+b.club
    // Scope comes from the saved topic (or the reply's parent), never from the client alone.
    const row=await one(db,`SELECT 'posts' AS source,doc FROM posts WHERE id=? AND kind='question' AND hidden=0
      UNION ALL SELECT 'replies',p.doc FROM replies r JOIN posts p ON r.q=p.id WHERE r.id=? AND r.hidden=0 AND p.hidden=0 AND p.kind='question'`,b.target,b.target)
    check(row&&JSON.parse(row.doc).club===b.club,'只能处理本版可见的帖子和回复。',403)
    const table=row.source==='posts'?'posts':'replies'
    // closed=2 records a moderator decision. Keep the action and its reason atomic.
    const result=await db.batch([
      stmt(db,`UPDATE ${table} SET hidden=1 WHERE id=? AND hidden=0 AND
        (?=1 OR EXISTS(SELECT 1 FROM reactions WHERE member=? AND kind='moderator' AND target=?))`,
        b.target,who.role==='admin'?1:0,me,room),
      stmt(db,`INSERT INTO reports(id,reporter,target,reason,stamp,closed)
        SELECT ?,?,?,?,?,2 WHERE changes()=1`,uid(),me,b.target,JSON.stringify({club:b.club,reason}),Date.now())
    ])
    check(result[0].meta.changes===1,'需要本版版主权限，或内容已被处理。',403)
    return answer({ok:true})
  }
  if(path==='club-mod'||path==='club-pin'){
    check(validClub(b.club)&&isId(b.target)&&typeof b.enable==='boolean')
    const room='club'+b.club
    if(path==='club-mod'){
      check(who.role==='admin','仅管理员可任免版主',403)
      check(await one(db,'SELECT id FROM members WHERE id=? AND banned=0',b.target))
      await run(db,b.enable?"INSERT OR IGNORE INTO reactions VALUES(?,'moderator',?)":"DELETE FROM reactions WHERE member=? AND kind='moderator' AND target=?",b.target,room)
    }else{
      check(who.role==='admin'||await one(db,"SELECT member FROM reactions WHERE member=? AND kind='moderator' AND target=?",me,room),'仅本版版主可置顶',403)
      const post=await one(db,"SELECT doc FROM posts WHERE id=? AND hidden=0 AND kind='question'",b.target)
      check(post&&JSON.parse(post.doc).club===b.club)
      if(b.enable)await run(db,"INSERT OR IGNORE INTO reactions VALUES(?,'clubpin',?)",me,b.target)
      else await run(db,"DELETE FROM reactions WHERE kind='clubpin' AND target=?",b.target)
    }
    return answer({ok:true})
  }
  if(path==='town-action')return townAction(db,me,b)
  if(path==='save')return savePost(db,who,b)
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
  if(path==='mail-settings')return mailPreferences(db,me,b)
  if(path==='mail-bind'){
    await savePassword(req,db,env,b,me)
    return mailPreferences(db,me,{})
  }
  if(path==='mail-contacts')return answer({me,contacts:await contacts(db,me)})
  if(path==='react'){
    const kind=clean(b.kind,12,true)
    check(['also','follow','pick'].includes(kind)&&typeof b.enabled==='boolean')
    if(kind==='follow'){
      const target=clean(b.target,50,true)
      if(b.enabled){check(target!==me);await lookup(db,target,'member')}
      const change=(k,yes)=>yes?stmt(db,'INSERT OR IGNORE INTO reactions(member,kind,target) VALUES(?,?,?)',me,k,target):stmt(db,'DELETE FROM reactions WHERE member=? AND kind=? AND target=?',me,k,target)
      await db.batch([change('follow',b.enabled),change('card',b.enabled&&isId(target)&&b.card===true),...(!b.enabled?[change('sharemail',false)]:[])])
      return answer({ok:true})
    }
    if(b.enabled){
      await lookup(db,b.target,{also:'question',follow:'member',pick:'work'}[kind])
      await run(db,'INSERT OR IGNORE INTO reactions(member,kind,target) VALUES(?,?,?)',me,kind,b.target)
    }else{
      await run(db,'DELETE FROM reactions WHERE member=? AND kind=? AND target=?',me,kind,clean(b.target,50,true))
    }
    if(kind==='also'){
      const row=await one(db,"SELECT COUNT(*) AS total FROM reactions JOIN members ON members.id=member WHERE kind='also' AND target=? AND banned=0",b.target)
      return answer({ok:true,total:row.total})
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
// Private export of the author's own public replies and limited public context.
async function reflection(db,me){
  const rows=await stmt(db,`SELECT r.id,r.q,r.type,r.message,r.target,r.stamp,
    json_extract(p.doc,'$.title') AS title,json_extract(p.doc,'$.intro') AS intro
    FROM replies r LEFT JOIN posts p ON p.id=r.q
    LEFT JOIN members owner ON owner.id=p.author
    WHERE r.author=? AND r.hidden=0 AND (p.id IS NULL OR (p.hidden=0 AND owner.banned=0))
    ORDER BY r.stamp,r.rowid`,me).all()
  const items=rows.results.map(r=>{
    const parent=r.target.startsWith('town:')?r.target.split(':')[2]:r.target
    return {id:r.id,topic:r.q,text:r.message,time:r.stamp,type:r.type,
      title:r.title||'',intro:(r.intro||'').slice(0,1200),parentId:isId(parent)||/^town\d+-\d+$/.test(parent)?parent:''}
  })
  const ids=[...new Set(items.map(r=>r.parentId).filter(isId))]
  const parents=new Map()
  for(let n=0;n<ids.length;n+=70){
    const part=ids.slice(n,n+70)
    const result=await stmt(db,`SELECT r.id,r.q,r.message,m.nickname FROM replies r
      JOIN members m ON m.id=r.author AND m.banned=0
      LEFT JOIN posts p ON p.id=r.q LEFT JOIN members owner ON owner.id=p.author
      WHERE r.hidden=0 AND (p.id IS NULL OR (p.hidden=0 AND owner.banned=0))
      AND r.id IN (${part.map(()=>'?').join(',')})`,...part).all()
    for(const r of result.results)parents.set(r.id,r)
  }
  return answer({items:items.map(r=>{
    const p=parents.get(r.parentId)
    return {...r,parent:p&&p.q===r.topic?{id:p.id,name:p.nickname,text:p.message.slice(0,1200)}:null}
  })})
}
async function transfer(db,me){
  const [followers,total,comments]=await db.batch([
    stmt(db,"SELECT m.id,m.nickname AS name,s.homepage,s.feed FROM reactions r JOIN reactions ok ON ok.member=r.member AND ok.target=r.target AND ok.kind='card' JOIN members m ON m.id=r.member LEFT JOIN sites s ON s.member=m.id WHERE r.kind='follow' AND r.target=? AND m.banned=0",me),
    stmt(db,"SELECT count(*) AS n FROM reactions r JOIN members m ON m.id=r.member WHERE r.kind='follow' AND r.target=? AND m.banned=0",me),
    stmt(db,"SELECT id,q,author,type,message,target,mediaKey,stamp FROM replies WHERE author=? AND hidden=0 ORDER BY stamp",me)
  ])
  return answer({me,contactCount:await contacts(db,me,true),cards:followers.results,count:total.results[0].n,comments:comments.results})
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

