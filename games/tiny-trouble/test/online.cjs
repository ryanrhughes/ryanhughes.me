// Eight clients plus a ninth join attempt. Run against the local LAN server
// by default or pass --worker to target a local Wrangler instance instead.
const create=require('./rig.cjs'),assert=require('node:assert/strict');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label){for(let i=0;i<180;i++){if(fn())return;await sleep(25)}throw Error('Timeout: '+label)}
async function test(){
 let server, transport;
 if(process.argv.includes('--worker')){
  const base='http://127.0.0.1:'+(process.env.TT_TEST_PORT||8787);
  const WS=require('ws');
  class Client extends WS { constructor(url){super(url,{origin:base})} }
  transport={URL,WebSocket:Client,location:{protocol:'http:',href:base+'/games/tiny-trouble/'}};
 }else{
  server=require('../server.cjs');
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  transport={fetch:(url,o)=>fetch(base+url,o),location:{protocol:'http:'}};
 }
 const clients=Array.from({length:9},(_,i)=>{
  const {run}=create({},transport);
  run('prefs.hero='+(6+i%8));
  return run
 });
 let [host,guest]=clients;
 try{
  await host("mode='create';connectRoom()");await until(()=>host("view==='lobby'"),'host');
  const code=host('party.code');assert.match(code,/^[A-HJ-NP-Z2-9]{6}$/);
  for(let i=1;i<=8;i++){
   await clients[i]("mode='join';connectRoom('"+code+"')");
   await until(()=>clients[i](i===8?'party.failed':"view==='lobby'"),'guest '+i);
  }
  assert.equal(host('party.roster.length'),8);assert.equal(clients[8]('party.failed'),true);
  console.log('Eight connected clients, ninth declined.');
  host('start(0)');await until(()=>clients.slice(1,8).every(c=>c('party.started')),'start');
  guest("heldPointers.set(0,{id:myID(),key:'right'});act(myID(),'jump')");
  await until(()=>host('inputs[1].jump && inputs[1].right'),'input');
  host('held()');assert.ok(host('inputs[1].right'),'Host input should preserve guest movement');
  host('for(let k=0;k<24;k++)step(game);netStep(performance.now(),.016)');
  await until(()=>guest('game.players[1].y<205&&game.players[1].x>84'),'snapshot');
  assert.equal(host('game.players[1].x'),guest('game.players[1].x'));
  console.log('Movement, jump and position sync OK.');
  guest('leave()');await until(()=>host('party.roster.length===7'),'drop');
  await guest("connectRoom('"+code+"')");await until(()=>guest("view==='game'&&game.players.length===8"),'rejoin');
  assert.equal(guest('myID()'),1);console.log('Mid-level rejoin OK.');
  host('start(3)');await until(()=>guest('game.level===3'),'restart');
  host('game.ready=0;game.players[0].carry=true;inputs[0].use=true;for(let j=0;j<130;j++)step(game);netStep(performance.now()+400,.016)');
  await until(()=>clients.slice(1,8).every(c=>c('game.a.done===1')),'pop');console.log('Gift scoring synchronized.');
  host('finish(game);netStep(performance.now()+800,.016)');
  await until(()=>guest("game.won && !!prefs.best[3]"),'result saved');
  host('exitPlay()');await until(()=>guest("view==='lobby'"),'lobby');
  console.log('Results, save, return to lobby OK.');
  host('start(9)');await until(()=>guest('game?.level===9'),'safe load');
  guest('chooseAction("say",0);if(game.a.elf)chooseAction("elf",0)');
  await until(()=>host('game.players.find(q=>q.id===1).said===0'),'guest message');
  host('let player=game.players.find(q=>q.id===1);game.a.done=3;game.a.clues.forEach(o=>o.found=true);player.x=382;player.y=140;press(game,player);netStep(performance.now()+1200,.016)');
  await until(()=>guest('game.a.keeper===1'),'safe user');
  guest('for(let v of game.a.code)chooseAction("digit",v)');
  await until(()=>host('game.a.key&&game.a.open'),'remote unlock');
  host('netStep(performance.now()+1700,.016)');
  await until(()=>clients.slice(1,8).every(c=>c('game.a.key&&game.players.find(p=>p.id===1).said===0')),'key sync');
  if(host('!!game.a.elf'))assert.ok(clients.slice(0,8).every(c=>c('prefs.elfLevels[9]')));
  host('start(29)');await until(()=>clients.slice(1,8).every(c=>c('game.level===29')),'laser');
  let it=host('game.a.it');assert.ok(clients.slice(1,8).every(c=>c('game.a.it')===it));
  host('game.ready=0;for(let j=0;j<909;j++)step(game);netStep(performance.now()+2100,.016)');
  await until(()=>clients.slice(1,8).every(c=>c('game.a.it')!==it),'tag reset');
  host('start(49)');await until(()=>guest('game.level===49'),'item');
  for(let i=0;i<8;i++){
   let id=host('game.a.playerTurn');let c=clients[id];
   await until(()=>c('game.a.playerTurn')===id,'item turn');
   c('chooseAction("question",0);chooseAction("guess",game.a.secret)');
   await until(()=>host('game.a.delay>0&&game.a.asked.includes(0)'),'remote guess');
   host('for(let j=0;j<111;j++)step(game);netStep(performance.now()+'+(2500+i*500)+',.016)');
  }
  await until(()=>clients.slice(1,8).every(c=>c('game.won&&game.a.turn===8')),'guess done');
  console.log('Eight clients shared the same keypad, quick chat, random tagger, tag reset, turns and guesses.');
  assert.equal(host('party.roster.find(p=>p.id===7).h'),13);
  for(const index of [100,101,102,103]){
   host('start('+index+')');
   await until(()=>clients.slice(1,8).every(c=>c('game.level==='+index)),'Buddy Pack start');
   if(index===102){
    for(let i=1;i<8;i++)clients[i]('chooseAction("hide",'+i+')');
    await until(()=>host('game.a.phase==="ready"'),'guest hiding spots');
    host('chooseAction("ready",0)');
   }
   if(index===103){
    guest('chooseAction("tile",game.players.find(p=>p.id===myID()).side*25+3)');
    await until(()=>host('game.a.boards.some(b=>b.presses===1)'),'guest puzzle action');
    host('for(let k=0;k<2700;k++)step(game)');
   }
   host('for(let k=0;k<10;k++)step(game);netStep(performance.now()+'+(20000+index*200)+',.016)');
   await until(()=>guest('game.age>0'),'Buddy Pack frame');
   if(index===102)assert.equal(guest('game.a.phase'),'hunt');
   if(index===103)assert.equal(guest('game.a.swaps'),1);
   for(const c of clients.slice(0,8))c('draw()');
  }
  console.log('New pets, Buddy Pack, hiding and puzzle swap OK.');
  host('leave()');
  await until(()=>clients.slice(1,8).every(c=>c('party.failed')),'host closed room');
  console.log('Host exit closed all guest sessions.');
 }finally{for(let c of clients)c('leave()');await sleep(150);server?.closeAllConnections();server?.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
