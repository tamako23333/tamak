import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {createHash,randomBytes} from 'node:crypto'
import worker from './public/_worker.js'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const sql=new DatabaseSync(':memory:')
sql.exec(read('schema.sql')+'\n'+read('migration.sql'))
const db={prepare(query){
 let s=sql.prepare(query),args=[]
 return {bind(...a){args=a;return this},first(){return s.get(...args)},run(){return {meta:s.run(...args)}},all(){return s.columns().length?{results:s.all(...args)}:this.run()}}
},batch(stmts){return stmts.map(s=>s.all())}}
const invite=randomBytes(24).toString('hex')
sql.prepare("INSERT INTO tickets(digest,role,created,expiry) VALUES(?,'member',?,?)").run(createHash('sha256').update(invite).digest('hex'),Date.now(),Date.now()+86400000)
const port=Number(process.argv[2]||5188),base='http://127.0.0.1:'+port
export {db,invite,worker,sql}
if(!process.env.TAMAKO_TEST)createServer(async(req,res)=>{
 try{
 if(req.url==='/local-invite'){res.end(invite);return}
 if(!req.url.startsWith('/api/community/')){
 const type={'/':'text/html','/logo.svg':'image/svg+xml','/app.js':'text/javascript','/style.css':'text/css'}[req.url]
 if(!type){res.writeHead(404).end();return}
 res.setHeader('Content-Type',type+'; charset=utf-8')
 res.end(read('public/'+(req.url==='/'?'index.html':req.url.slice(1))));return}
 const data=[]
 for await(const part of req)data.push(part)
 const r=await worker.fetch(new Request(base+req.url,{method:req.method,headers:req.headers,body:data.length?Buffer.concat(data):undefined}),{TAMAKO_DB:db})
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))
 }catch(e){console.error(e);res.writeHead(500).end()}
}).listen(port,'127.0.0.1',()=>console.log(base))



