import assert from 'node:assert/strict'
process.env.TAMAKO_TEST='1'
const {worker,db,invite,sql}=await import('./preview.mjs')
const origin='https://example.org'
async function call(path,data,cookie='',status=200){
 const req=new Request(origin+'/api/community/'+path,{method:data?'POST':'GET',headers:{origin,cookie,'X-Tamako':'1','Content-Type':'application/json'},body:JSON.stringify(data)})
 const r=await worker.fetch(req,{TAMAKO_DB:db})
 const t=await r.text()
 assert.equal(r.status,status,path+' '+t.slice(0,160))
 return path.startsWith('test/')&&status===200?t:{...JSON.parse(t),cookie:r.headers.get('set-cookie')?.split(';')[0]}
}
await call('join',{mode:'make',code:invite,name:'A'},'',409)
const a=await call('join',{mode:'ask',code:invite,name:'A'})
const q={kind:'question',id:'u'+'1'.repeat(32),doc:{title:'Q'}}
const w={kind:'work',id:'u'+'2'.repeat(32),doc:{name:'W',request:q.id,reuse:'ok',blocks:[{type:'text',text:'ok'}]}}
await call('save',w,a.cookie,403)
await call('save',q,a.cookie)
for(const mode of ['make','both']){
 const {id}=await call('challenge',{})
 const t=await call('test/'+id+'.txt')
 assert.equal(t.trim().split('\n').length,50000)
 const code=t.match(/^TAMAKO_KEY=(.+)$/m)[1]
 const join={name:mode,mode,code,challenge:id}
 const m=await call('join',join)
 await call('join',{...join,name:'retry'},'',409)
 assert.equal((await call('state',undefined,m.cookie)).mode,mode)
 await call('save',{...q,id:'u'+'3'.repeat(32)},m.cookie,mode==='make'?403:200)
 if(mode==='make'){
 await call('reply',{q:q.id,type:'idea',message:'ok'},m.cookie)
 await call('reply',{q:q.id,type:'connect',target:m.id,message:'ok'},a.cookie)
 await call('save',w,m.cookie)
 await call('reply',{q:q.id,type:'helped',message:'ok'},a.cookie)
 }
 sql.exec('UPDATE challenges SET expiry=0')
 await call('test/'+id+'.txt',undefined,'',410)
}
sql.exec("UPDATE members SET role='admin' WHERE nickname='A'")
const {code}=await call('admin',{action:'invite',maker:true},a.cookie)
await call('join',{mode:'both',code,name:'B'})
console.log('PASS')
