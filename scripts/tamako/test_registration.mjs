import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import worker from '../../consturct/code/static/_worker.js'

const sql=new DatabaseSync(':memory:')
sql.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))
const db={
  prepare(query){
    const statement=sql.prepare(query)
    return {bind(...args){
      args=args.map(value=>value instanceof ArrayBuffer?new Uint8Array(value):value)
      return {
        first:()=>statement.get(...args),
        all:()=>({results:statement.all(...args)}),
        run:()=>statement.columns().length?{results:statement.all(...args)}:{meta:statement.run(...args)}
      }
    }}
  },
  batch(steps){
    sql.exec('BEGIN')
    try{
      const results=steps.map(step=>step.run())
      sql.exec('COMMIT')
      return Promise.resolve(results)
    }catch(error){
      sql.exec('ROLLBACK')
      return Promise.reject(error)
    }
  }
}
let otp,sends=0
globalThis.fetch=async(url,options)=>{
  sends++
  assert.equal(url,'https://api.resend.com/emails')
  otp=JSON.parse(options.body).text.match(/\d{6}/)[0]
  return Response.json({ok:true})
}
const env={TAMAKO_DB:db,RESEND_API_KEY:'mock',TAMAKO_MAIL_FROM:'test@example.com',TAMAKO_PASSWORD_SECRET:'local-test-only'}
const origin='https://example.com'
async function post(path,body,status,headers={}){
  const request=new Request(origin+'/api/community/'+path,{
    method:'POST',headers:{Origin:origin,'X-Tamako':'1','Content-Type':'application/json',...headers},body:JSON.stringify(body)
  })
  const result=await worker.fetch(request,env)
  const data=await result.json()
  if(status!==undefined)assert.equal(result.status,status,path+': '+(data.error||result.status))
  return result.status
}
const first={name:'Test',email:'first@example.com',purpose:'register',passwordKey:'a'.repeat(64)}
await post('nickname',first,200)
await post('mail-code',first,200)
const firstCode=otp
await post('register',{...first,otp:otp==='111111'?'222222':'111111'},401)
await post('register',{...first,otp:firstCode},200)
const second={...first,name:'Second',email:'second@example.com'}
const duplicate={...second,name:'  TEST '}
await post('nickname',duplicate,409)
await post('mail-code',duplicate,409)
await post('mail-code',second,200)
await post('register',{...duplicate,otp},409)
await post('register',{...second,otp},200)
await post('register',{...second,name:'Replay',otp},401)
const third={...first,name:'Third',email:'third@example.com'}
await post('mail-code',third,200)
const results=await Promise.all([third,{...third,name:'Other'}].map(body=>post('register',{...body,otp})))
assert.deepEqual(results.sort(),[200,401])
assert.equal(sql.prepare('SELECT COUNT(*) AS total FROM member_emails').get().total,3)
const beforeLogin=sends
await post('mail-code',{...first,purpose:'email-login'},400)
await post('email-login',{email:first.email,otp},400)
await post('email-login',{email:first.email,passwordKey:'b'.repeat(64)},401)
await post('email-login',{email:first.email.toUpperCase(),passwordKey:first.passwordKey},200)
await post('email-login',{email:first.email,passwordKey:first.passwordKey},200)
assert.equal(sends,beforeLogin)
const reset={email:first.email,purpose:'reset',passwordKey:'c'.repeat(64)}
await post('mail-code',{email:'unknown@example.com',purpose:'reset'},200)
assert.equal(sends,beforeLogin)
await post('mail-code',reset,200)
await post('reset',{...reset,otp:'wrong'},400)
await post('reset',{...reset,otp},200)
await post('reset',{...reset,otp},401)
assert.equal(sql.prepare('SELECT count(*) AS total FROM sessions JOIN member_emails USING(member) WHERE address=?').get(first.email).total,0)
await post('email-login',first,401)
await post('email-login',reset,200)
sql.prepare('DELETE FROM member_passwords WHERE member=(SELECT member FROM member_emails WHERE address=?)').run(second.email)
await post('email-login',second,401)
await post('mail-code',{email:second.email,purpose:'reset'},200)
await post('reset',{email:second.email,passwordKey:second.passwordKey,otp},200)
await post('email-login',second,200)
assert.equal(sends,beforeLogin+2)
const expired={...first,name:'Expired',email:'expired@example.com'}
await post('mail-code',expired,200)
sql.exec('UPDATE mail_codes SET expires=0')
await post('register',{...expired,otp},401)
assert.equal(sql.prepare('SELECT COUNT(*) AS total FROM tickets').get().total,3)
const legacy=sql.prepare('SELECT member FROM member_emails WHERE address=?').get(third.email)
sql.prepare('DELETE FROM member_emails WHERE member=?').run(legacy.member)
const sessionToken='d'.repeat(48)
const tokenHash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sessionToken))
sql.prepare('INSERT INTO sessions VALUES(?,?,?)').run(Buffer.from(tokenHash).toString('hex'),legacy.member,Date.now()+60000)
const headers={Cookie:'__Host-tamako='+sessionToken,'X-Town-Member':legacy.member}
const bind={email:'bind@example.com',purpose:'bind'}
await post('mail-code',bind,200,headers)
await post('mail-bind',{...bind,passwordKey:third.passwordKey,otp},200,headers)
await post('email-login',{email:bind.email,passwordKey:third.passwordKey},200)
for(const path of ['login','renew','join'])await post(path,{},410,headers)
await post('profile',{name:' TEST '},409,headers)
await post('profile',{name:'NewName'},200,headers)
await post('profile',{name:'TooSoon'},409,headers)
await post('profile',{bio:'still editable',homepage:'https://example.com',feed:''},200,headers)
assert.equal(sql.prepare('SELECT bio FROM members WHERE id=?').get(legacy.member).bio,'still editable')
sql.prepare('UPDATE nickname_changes SET changed=changed-? WHERE member=?').run(30*86400000,legacy.member)
await post('profile',{name:'NextName'},200,headers)
await post('profile',{name:'Again'},409,headers)
for(const kind of ['avatar','wallpaper','avatar']){
  const request=new Request(origin+'/api/community/'+kind,{
    method:'POST',headers:{Origin:origin,'X-Tamako':'1','Content-Type':'image/jpeg',...headers},
    body:new Uint8Array([255,216,255,224,0,0,255,217])
  })
  const response=await worker.fetch(request,env)
  assert.equal(response.status,200)
  const {imageId}=await response.json()
  const image=await worker.fetch(new Request(origin+'/api/community/profile-image/'+imageId),env)
  assert.equal(image.status,200)
  assert.equal(image.headers.get('Content-Type'),'image/jpeg')
}
assert.equal(sql.prepare('SELECT COUNT(*) AS total FROM profile_images').get().total,2)
console.log('Registration, account recovery, profile images and nickname cooldown passed')
