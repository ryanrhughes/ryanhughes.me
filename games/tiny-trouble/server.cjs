// Optional single-process LAN relay, for the standalone build. No dependencies.
// node server.cjs --lan    (default is loopback only)
const {createServer}=require('node:http'),{randomBytes}=require('node:crypto'),os=require('node:os');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'dist','index.html'));
const sessions=new Map(),rooms=new Map(),links=new Map();
const uid=()=>randomBytes(24).toString('hex');
const version='TT023';
function respond(res,obj,code=200){
 res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))
}
function flush(s){if(!s.res)return;clearTimeout(s.timeout);let r=s.res;s.res=null;respond(r,{events:s.events.splice(0,64)})}
function queue(s,e){
 if(!s||!sessions.has(s.token))return;
 if(e.type==='data'&&['snapshot','input'].includes(e.data?.type)){
  let i=s.events.findIndex(v=>v.link===e.link&&v.data?.type===e.data.type);
  if(i>=0)s.events.splice(i,1)
 }
 if(s.events.length>=128)s.events.shift();s.events.push(e);flush(s)
}
function other(s,key){
 let l=links.get(key);return l?.host===s?l.guest:l?.guest===s?l.host:null
}
function detach(s,key){
 let peer=other(s,key);if(!peer)return;
 links.delete(key);peer.links.delete(key);s.links.delete(key);queue(peer,{type:'close',link:key})
}
function remove(s){for(let key of s.links)detach(s,key);sessions.delete(s.token);rooms.delete(s.id);flush(s)}
setInterval(()=>{for(let s of sessions.values())if(Date.now()-s.time>32000)remove(s)},3000).unref();
const server=createServer(async(req,res)=>{
 let url=req.url.split('?')[0],fail=(msg,code=400)=>respond(res,{error:msg},code);
 try{
  if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return fail('Use this host only',403);
  if(req.method==='GET'&&(url==='/'||url==='/index.html')){
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});return res.end(html)
  }
  if(!url.startsWith('/tt-relay/'))return fail('Not found',404);
  let op=url.slice(10);if(op==='health')return respond(res,{relay:true,version});
  let s=sessions.get(req.headers['x-tt-session']);
  if(op!=='register'&&!s)return fail('Expired room',401);
  if(s)s.time=Date.now();
  if(op==='events'&&req.method==='GET'){
   flush(s);s.res=res;res.once('close',()=>{if(s.res===res){s.res=null;clearTimeout(s.timeout)}});
   if(s.events.length)flush(s);else s.timeout=setTimeout(()=>flush(s),10000);
   return
  }
  if(req.method!=='POST'||req.headers['content-type']!=='application/json')return fail('Use JSON POST');
  let body='';for await(let chunk of req){body+=chunk;if(body.length>262144)return fail('Too large',413)}
  let b=JSON.parse(body);
  if(op==='register'){
   if(sessions.size>=160||b.version!==version)return fail('Unavailable');
   let id=b.id||uid();if(b.id&&!/^tinytrouble-tt023-[a-z2-9]{6}$/.test(id)||rooms.has(id))return fail('Invalid room');
   s={token:uid(),id,host:!!b.id,links:new Set(),time:Date.now(),events:[]};sessions.set(s.token,s);rooms.set(id,s);
   return respond(res,{id,token:s.token})
  }
  if(op==='connect'){
   const host=rooms.get(b.peer),key=b.link;
   if(s.host||s.links.size||!host?.host||host.links.size>=8||links.has(key)||!/^[0-9a-f]{1,8}-[0-9a-f]{1,8}-[0-9a-f]{1,8}$/.test(key)||b.metadata?.version!==version)return fail('Check code');
   links.set(key,{host,guest:s});host.links.add(key);s.links.add(key);
   queue(host,{type:'connection',peer:s.id,link:key,metadata:b.metadata});
   queue(host,{type:'open',link:key});queue(s,{type:'open',link:key})
  }else if(op==='send'){
   if(!Array.isArray(b.messages)||b.messages.length>20)return fail('Invalid packet');
   for(let m of b.messages){
    let peer=other(s,m.link);
    if(peer&&(s.host||['input','choice'].includes(m.data?.type)))queue(peer,{type:'data',link:m.link,data:m.data})
   }
  }else if(op==='unregister')remove(s);
  else if(op==='close')detach(s,b.link);
  else return fail('Unknown action');
  respond(res,{ok:true})
 }catch{if(!res.headersSent)fail('Invalid request')}
});
module.exports=server;
if(require.main===module){
 const lan=process.argv.includes('--lan'),port=Number(process.env.PORT)||8123;
 server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
 console.log('Tiny Trouble 0.2.3 - http://127.0.0.1:'+port+'/');
 if(lan)for(let entry of Object.values(os.networkInterfaces()).flat())if(entry.family==='IPv4'&&!entry.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(entry.address))console.log('On your Wi-Fi, open http://'+entry.address+':'+port+'/ in Safari.');
 console.log('Keep this window open. Close it to stop the game server.')
 })
}
