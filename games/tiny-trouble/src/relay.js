// Lights Out v0.2.6 transport. Same-origin relay for the optional local server and PeerJS for static hosting.
const PARTY_VERSION='TT023';let partyPeerPromise;
async function partyRelayRequest(path,body,token,signal,keepalive=false){const headers={};if(token)headers['X-TT-Session']=token;const opts={method:body===undefined?'GET':'POST',headers,cache:'no-store',signal,keepalive};if(body!==undefined){headers['Content-Type']='application/json';opts.body=JSON.stringify(body)}const res=await fetch('/tt-relay/'+path,opts),data=await res.json();if(!res.ok)throw Error(data.error||'Relay request failed');return data;}
class PartyRelayConnection extends PartyRelayEvents{
 constructor(owner,peer,key,metadata){super();this.owner=owner;this.peer=peer;this.key=key;this.metadata=metadata;this.open=false;this.closed=false}
 send(data){if(this.open&&!this.closed)this.owner.enqueue(this.key,data)}
 close(){if(this.closed)return;this.closed=true;this.open=false;this.owner.connections.delete(this.key);partyRelayRequest('close',{link:this.key},this.owner.token,undefined,true).catch(()=>{});this.emit('close')}
}
class PartyRelayPeer extends PartyRelayEvents{
 constructor(id,opts){super();this.id=id;this.connections=new Map();this.destroyed=false;this.queue=[];this.flushing=false;this.controller=new AbortController();this.failures=0;this.register(id)}
 async register(id){try{const r=await partyRelayRequest('register',{id:id||null,version:PARTY_VERSION});if(this.destroyed){partyRelayRequest('unregister',{},r.token,undefined,true).catch(()=>{});return}this.id=r.id;this.token=r.token;this.emit('open',this.id);this.poll()}catch(e){if(!this.destroyed)this.emit('error',{type:'relay-unavailable',message:e.message})}}
 async poll(){while(!this.destroyed){try{const r=await partyRelayRequest('events',undefined,this.token,this.controller.signal);this.failures=0;for(const event of r.events||[]){if(this.destroyed)return;this.event(event)}}catch(e){if(this.destroyed)return;if(++this.failures>=4){this.emit('disconnected');this.emit('error',{type:'relay-disconnected',message:e.message});for(const c of this.connections.values()){c.open=false;c.closed=true;c.emit('close')}this.connections.clear();return}await new Promise(r=>setTimeout(r,650))}}}
 event(e){if(e.type==='connection'){const c=new PartyRelayConnection(this,e.peer,e.link,e.metadata);this.connections.set(e.link,c);this.emit('connection',c);return}const c=this.connections.get(e.link);if(!c||c.closed)return;if(e.type==='open'){c.open=true;c.emit('open')}else if(e.type==='data'){c.emit('data',e.data)}else if(e.type==='close'){c.open=false;c.closed=true;this.connections.delete(e.link);c.emit('close')}}
 connect(peer,opts){const key=Array.from(crypto.getRandomValues(new Uint32Array(3))).map(a=>a.toString(16)).join('-'),c=new PartyRelayConnection(this,peer,key,opts.metadata);this.connections.set(key,c);partyRelayRequest('connect',{peer,link:key,metadata:opts.metadata},this.token).catch(e=>{if(this.destroyed)return;c.closed=true;this.connections.delete(key);c.emit('error',e)});return c}
 enqueue(link,data){if(this.destroyed)return;if(data.type==='snapshot'||data.type==='input'){const i=this.queue.findIndex(q=>q.link===link&&q.data.type===data.type);if(i>=0)this.queue[i]={link,data};else this.queue.push({link,data})}else this.queue.push({link,data});if(this.queue.length>150)this.queue=this.queue.slice(-150);this.flush()}
 async flush(){if(this.flushing||this.destroyed||!this.queue.length)return;this.flushing=true;while(!this.destroyed&&this.queue.length){const messages=this.queue.splice(0,20);try{await partyRelayRequest('send',{messages},this.token)}catch(e){if(!this.destroyed)this.emit('error',{type:'relay-send',message:e.message});break}}this.flushing=false;if(this.queue.length&&!this.destroyed)setTimeout(()=>this.flush(),100)}
 destroy(){if(this.destroyed)return;this.destroyed=true;this.controller.abort();this.queue=[];for(const c of this.connections.values()){c.open=false;c.closed=true}this.connections.clear();if(this.token)partyRelayRequest('unregister',{},this.token,undefined,true).catch(()=>{})}
}
function partyRoomId(code){return 'tinytrouble-'+PARTY_VERSION.toLowerCase()+'-'+code.toLowerCase()}
async function partyPeerLibrary(){if(typeof window.Peer==='function')return Promise.resolve(window.Peer);if(partyPeerPromise)return partyPeerPromise;if(location.protocol==='https:'||location.protocol==='http:'){try{const a=await fetch('/tt-relay/health',{cache:'no-store',signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(1800):undefined});if(a.ok){const info=await a.json();if(info.relay&&info.version===PARTY_VERSION)return PartyRelayPeer}}catch{}}partyPeerPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';script.async=true;const timer=setTimeout(()=>{script.remove();reject(Error('Could not load the online connection library.'))},12000);script.onload=()=>{clearTimeout(timer);typeof window.Peer==='function'?resolve(window.Peer):reject(Error('Online library unavailable.'))};script.onerror=()=>{clearTimeout(timer);script.remove();reject(Error('Online library blocked or offline.'))};document.head.append(script)}).catch(e=>{partyPeerPromise=null;throw e});return partyPeerPromise}

async function openRoomTransport(p,join,code){
  const Peer=await partyPeerLibrary();if(p!==party||p.failed)return;
  let peer=p.peer=new Peer(join?undefined:partyRoomId(code),{host:'0.peerjs.com',port:443,path:'/',secure:true,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}});
  peer.on('open',()=>{
   if(p!==party||p.failed)return;
   if(!join){clearTimeout(p.timeout);p.ready=true;p.status='SHARE THE CODE AND WAIT FOR A FRIEND';go('lobby');return}
   p.status='FINDING ROOM...';
   let link=p.host=peer.connect(partyRoomId(code),{serialization:'json',reliable:true,metadata:{version:PARTY_VERSION,h:prefs.hero,skin:prefs.hat}});
   link.on('data',msg=>guestData(p,msg));
   link.on('close',()=>{if(!p.failed)roomError(p,'ROOM CLOSED. REJOIN WITH THE SAME CODE.')});
   link.on('error',()=>{if(!p.failed)roomError(p,'ROOM NOT FOUND. CHECK THE CODE.')})
  });
  peer.on('connection',link=>join?link.close():hostListen(p,link));
  peer.on('error',e=>{if(p!==party||p.failed)return;
   if(!p.ready||e.type==='relay-disconnected')roomError(p,e.type==='peer-unavailable'?'ROOM NOT FOUND. CHECK THE CODE.':'CONNECTION FAILED. TRY TWO PLAYERS.')
   else notify('CONNECTION ISSUE. CHECK YOUR NETWORK.')
  });
  peer.on('disconnected',()=>{if(p===party&&!p.failed)p.status='CONNECTION LOST. TRY REJOINING.'})
}
