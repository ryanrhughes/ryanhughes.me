class PartyRelayEvents{
 constructor(){this.listeners=new Map()}
 on(name,fn){const a=this.listeners.get(name)||[];a.push(fn);this.listeners.set(name,a);return this}
 emit(name,...args){for(const fn of this.listeners.get(name)||[])fn(...args)}
}
function partyCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',bytes=crypto.getRandomValues(new Uint8Array(6));return Array.from(bytes,b=>chars[b%chars.length]).join('')}
function partySend(c,data){if(c?.open){try{c.send(data)}catch{}}}
function partyBroadcast(data){if(!party)return;if(party.broadcast)return party.broadcast(data);for(const c of party.conns.values())partySend(c,data)}

// The host runs physics. Guests send only directional inputs and action counters.
// Numeric quick-chat selections only. No free text, stored room history, camera, microphone, or user names.
const cleanCode=s=>s.toUpperCase().replace(/[\s-]/g,'');
const validHero=(i,n=8)=>Number.isInteger(i)&&i>=0&&i<n;
function leave(){let p=party;party=null;if(p){clearTimeout(p.timeout);try{p.peer?.destroy()}catch{}}}
async function copyCode(){let s=party?.code;if(!s)return;try{await navigator.clipboard.writeText(s);notify('COPIED!')}catch{notify('YOUR CODE IS '+s)}}
function roomError(p,s){
 if(p!==party)return;
 clearTimeout(p.timeout);p.failed=true;p.status=s;game=null;go('connecting');try{p.peer?.destroy()}catch{}
}
function sendInput(){
 const p=party;if(!guest()||!p.started||!p.ready)return;
 let v=inputs[p.id];if(!v)return;
 partySend(p.host,{type:'input',round:p.round,l:v.left,r:v.right,j:v.j,u:v.u});
 p.sent=performance.now()
}
function hostListen(p,link){
 let slot=-1,ready=false;
 function reject(reason){partySend(link,{type:'reject',reason});setTimeout(()=>{try{link.close()}catch{}},500)}
 function drop(){
  if(p!==party||p.conns.get(slot)!==link)return;
  p.conns.delete(slot);p.roster=p.roster.filter(q=>q.id!==slot);
  if(game){
    game.players=game.players.filter(q=>q.id!==slot);specialRoster(game);
    if(game.a.finishers&&!game.a.open){game.a.finishers=game.players.length;game.a.done=game.players.filter(q=>q.finished).length}
  }
  p.status='P'+(slot+1)+' LEFT. THEY CAN REJOIN.';partyBroadcast({type:'roster',roster:p.roster});
  if(p.roster.length===1&&p.started){exitPlay();p.status='WAITING FOR A FRIEND TO REJOIN'}
 }
 link.on('open',()=>{
  if(p!==party||p.failed)return link.close();
  if(p.roster.length>=8)return reject('ROOM FULL');
  if(link.metadata?.version!==PARTY_VERSION)return reject('DIFFERENT VERSION');
  slot=range(8).find(i=>!p.roster.some(q=>q.id===i));
  let {h,skin}=link.metadata;
  let who={id:slot,h:validHero(h,pets.length)?h:0,skin:validHero(skin,5)?skin:0};
  p.conns.set(slot,link);p.roster.push(who);ready=true;
  p.status='EVERYONE HERE? PRESS PLAY!';
  inputs[slot]={left:false,right:false,jump:false,use:false,j:0,u:0};delete p.recv[slot];
  if(p.started&&game){let q=newPet(who,37+slot*28);q.immune=1.1;game.players.push(q);specialRoster(game);if(game.a.finishers&&!game.a.open)game.a.finishers++}
  partySend(link,{type:'welcome',id:slot,roster:p.roster,round:p.round,version:PARTY_VERSION});
  partyBroadcast({type:'roster',roster:p.roster});
  if(p.started&&game)partySend(link,{type:'start',round:p.round,state:game})
 });
 link.on('data',msg=>{
  if(p===party&&ready&&p.conns.get(slot)===link&&p.started&&msg?.type==='choice'&&msg.round===p.round){
   applyChoice(game,slot,msg.kind,msg.value);return
  }
  if(p!==party||!ready||p.conns.get(slot)!==link||!p.started||msg?.type!=='input'||msg.round!==p.round||!Number.isSafeInteger(msg.j)||!Number.isSafeInteger(msg.u))return;
  let v=inputs[slot],old=p.recv[slot]||{j:0,u:0};
  v.left=msg.l===true;v.right=msg.r===true;
  if(msg.j!==old.j)v.jump=true;
  if(msg.u!==old.u)v.use=true;
  p.recv[slot]={j:msg.j,u:msg.u,when:performance.now()}
 });
 link.on('close',drop);link.on('error',drop)
}
function guestData(p,msg){
 if(p!==party||p.failed||!msg||typeof msg!=='object')return;
 if(msg.type==='reject')return roomError(p,msg.reason==='ROOM FULL'?'ROOM FULL - TRY AGAIN LATER':'USE THE SAME GAME VERSION');
 if(msg.type==='welcome'&&msg.version===PARTY_VERSION&&validHero(msg.id)){
  clearTimeout(p.timeout);p.id=msg.id;p.ready=true;p.roster=msg.roster;p.status='YOUR HOST PICKS THE LEVEL';p.round=msg.round;go('lobby')
 }
 if(!p.ready)return;
 if(msg.type==='roster'||msg.type==='lobby'){
  p.roster=msg.roster;
  if(msg.type==='lobby'){p.started=false;game=null;go('lobby')}
 }
 if(msg.type==='start'){
  start(msg.state.level,msg.state);p.round=msg.round;p.seen=msg.state.eventId;p.lastPacket=performance.now();
  if(game.won)record(game)
 }
 if(msg.type==='snapshot'&&game&&msg.round===p.round&&p.started&&msg.frame>p.latest){
  p.latest=msg.frame;p.lastPacket=performance.now();
  let next=msg.state;
  if(next.won&&!game.won){record(next);overlay='';resetInputs()}
  for(let ev of next.events)if(ev.id>p.seen)showFX(ev);
  p.seen=next.eventId;
  // Brief visual easing between packets. Authoritative state never comes from a guest.
  for(let q of next.players){
   let old=game.players.find(o=>o.id===q.id);if(!old||q.dead>0||abs(q.x-old.x)>30||abs(q.y-old.y)>36)continue;
   q.dx=old.x+(old.dx||0)-q.x;q.dy=old.y+(old.dy||0)-q.y
  }
  game=next;bankElf(game)
 }
}
async function connectRoom(raw){
 let join=raw!==undefined,code=join?cleanCode(raw):partyCode();
 if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)){notify('CHECK THE 6 CHARACTER CODE');return}
 leave();go('connecting');picked=prefs.last;
 let p=party={role:join?'guest':'host',id:join?-1:0,code,ready:false,round:0,roster:join?[]:[character(0)],conns:new Map(),recv:{},status:'CONNECTING...',sent:0,started:false};
 p.timeout=setTimeout(()=>{if(p===party&&!p.ready)roomError(p,'NO CONNECTION. CHECK YOUR NETWORK AND CODE.')},18000);
 try{
  await openRoomTransport(p,join,code);
 }catch{roomError(p,'ROOMS OFFLINE. TRY TWO PLAYERS.')}
}
function netStep(now,delta){
 let p=party;
 if(!p?.started||!game)return;
 if(guest()){
  for(let q of game.players){q.dx=(q.dx||0)*Math.exp(-delta*39);q.dy=(q.dy||0)*Math.exp(-delta*39)}
  if(now-p.sent>125)sendInput();
  if(now-p.lastPacket>4500)notify('WAITING FOR HOST...',.28);
 }else{
  for(let [id,v]of Object.entries(p.recv))if(now-v.when>680)inputs[id].left=inputs[id].right=false;
  if(now-p.sent>=(game.won?350:46)||p.ended!==game.won){
   p.sent=now;p.ended=game.won;
   let state={...game,events:game.events.slice(-16)};
   partyBroadcast({type:'snapshot',frame:++p.frame,round:p.round,state})
  }
 }
}
