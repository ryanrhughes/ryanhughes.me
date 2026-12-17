// Fixed-step adaptation of the Lights Out platform controller, with one-way head collisions.
const dt=1/90,groundSpeed=153;
function resetInputs(){inputs=range(9).map(()=>({left:false,right:false,jump:false,use:false,j:0,u:0}));heldPointers.clear();if(typeof keys!=='undefined')keys.clear()}
function start(level,remote,classic=false){
 if(!remote&&guest())return;
 if(!Number.isInteger(level)||level<0||level>=titles.length+buddyNames.length)return;
 let roster=party?party.roster:mode==='duo'?[character(0),character(1)]:[character(0)];
 if(party&&!guest()&&roster.length<2){notify('WAIT FOR A FRIEND TO JOIN');return}
 elfAwarded=!!remote?.a?.elf?.found;modalOwner=-1;picked=level;prefs.last=level;save();game=remote||newGame(level,roster,classic);go('game');fx=[];spark=[];clock=0;
 if(party){party.seen=0;party.recv={};party.started=true;party.round++;party.latest=0;party.frame=0;
 if(!guest())partyBroadcast({type:'start',round:party.round,state:game})}
 SFX.play('go')
}
function effect(g,type,x,y,label='',color=lemon,who=null,note=0){
 const ev={id:++g.eventId,type,x,y,label,color,who,note};
 g.events.push(ev);if(g.events.length>16)g.events.shift();showFX(ev)
}
function showFX(e){
 SFX.play(e.type);if(e.type==='pop'&&e.label==='POP!')SFX.play('bonk');if(e.type==='note')SFX.ring(e.note);
 if(e.who)fx.push({...e,label:'',t:.45,bounce:true});
 if(e.type==='pop')for(let j=0;j<12;j++)spark.push({x:e.x,y:e.y,vx:cos(j*Math.PI/6)*133,vy:sin(j*Math.PI/6)*133-38,life:.42,col:[white,lemon,pink,mint][j%4],big:true,glint:true});
 if(e.label)fx.push({...e,t:.85});
 let count=({pop:50,bonk:24,star:16,pick:8,clear:85,jump:4,paint:14,oops:18,switch:16})[e.type]||0;
 for(let i=0;i<count;i++){
  let life=.29+Math.random()*.42,large=e.type==='pop'||e.type==='clear';
  spark.push({x:e.x,y:e.y,vx:(Math.random()-.5)*(large?330:103),vy:-(Math.random()*(large?205:100)),life:large?life*1.6:life,
   col:large?[pink,lemon,ice,mint,'#f9b6ff',white][i%6]:i%2?e.color:white,big:large})
 }
}
function stepFX(delta){
 for(let p of spark){p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=delta*321;p.life-=delta}
 spark=spark.filter(p=>p.life>0);
 for(let f of fx)f.t-=delta;fx=fx.filter(f=>f.t>0)
}
function finish(g){
 g.won=true;g.earned=g.a.stars.filter(t=>t.taken).length;g.elapsed=Math.max(1,round(g.playTime*10));
 record(g);effect(g,'clear',255,143,'',lemon);resetInputs()
}
function record(g){
 const key=scoreKey(g);prefs.stars[key]=Math.max(g.earned,prefs.stars[key]||0);
 prefs.best[key]=Math.min(g.elapsed,prefs.best[key]||Infinity);prefs.last=g.level>=100?Math.min(103,g.level+1):Math.min(99,g.level+1);save()
}
function near(p,o,r=21,h=11){return abs(p.x-o.x)<=r&&abs(p.y-o.y)<=h}
function unlocked(a){
 if(a.special)return a.complete||(!a.room||a.key)&&a.pads.length>0&&a.pads.every(o=>o.on);
 if(a.duel)return a.k===8?a.active>=a.limit:a.done>=a.need;
 if(a.k===4)return a.zones.every(z=>z.got);
 if(a.k===5)return a.done>=(a.finishers||1);
 if(a.k===7)return a.done===a.tune.length;
 return a.pads.every(p=>p.on)
}
function openGate(g){
 if(g.a.open)return;g.a.open=true;
 for(let p of g.players){p.carry=false;p.stun=0;p.dead=0}
 g.shots=[];effect(g,'switch',EXIT,179,'OPEN!',mint)
}
function respawn(g,p,knocked=false){
 let a=g.a;
 p.x=knocked?(p.x>256?50:449):26;p.y=F;p.vy=0;p.vx=0;p.support=1;p.coyote=.1;p.stun=0;p.jumpBuffer=0;p.paint='';p.carry=false;
 p.immune=knocked?1.15:.75;
 if(knocked)p.dead=.58
}
function tag(g,attacker,target,pop){
 if(!target||target.immune>0||target.dead>0||g.a.open||unlocked(g.a))return;
 attacker.points++;g.a.done++;attacker.swing=.26;
 effect(g,pop?'pop':'bonk',target.x,target.y-18,pop?'POP!':g.a.k===8?'+1':'BONK!',pop?pink:lemon,{h:target.h,skin:target.skin,dir:target.facing});
 target.talk=['POOF!','WOW!','HEY!','LOL!'][g.a.done%4];target.talkTime=1.68;respawn(g,target,true)
}
function closest(g,p){
 return g.players.filter(q=>p!==q&&q.dead<=0).sort((q,r)=>abs(q.x-p.x)+abs(q.y-p.y)-abs(r.x-p.x)-abs(r.y-p.y))[0]
}
function press(g,p){
 let a=g.a;
 if(a.open){p.talk='YAY!';p.talkTime=.9;return}
 if(unlocked(a)&&near(p,{x:EXIT,y:F},32,16)){openGate(g);return}
 if(a.special&&!unlocked(a)&&specialPress(g,p))return;
 if(a.duel&&!unlocked(a)){
  if(p.cool>0)return;
  let q=closest(g,p);
  if(a.pop&&!p.carry){if(!p.bot)effect(g,'help',p.x,p.y-34,'GET A GIFT',ice);return}
  if(q)p.facing=q.x>=p.x?1:-1;
  p.swing=.24;p.cool=a.pop?.54:.38;
  if(a.pop){
   p.carry=false;
   g.shots.push({id:p.id,to:q?.id,x:p.x+7*p.facing,y:p.y-19,vx:p.facing*238,vy:-60,t:1.8});
   effect(g,'swing',p.x,p.y-19)
  }else if(q&&near(p,q,a.k===8?49:44,37)&&q.immune<=0)tag(g,p,q,false);
  else effect(g,'swing',p.x,p.y-14);
  return
 }
 let pad=a.pads.find(o=>o.kind==='button'&&near(p,o,23,14));
 if(pad){
   if(a.hold&&!a.hold.on){effect(g,'help',p.x,p.y-34,'HOLD BLUE!',ice);return}
   if(!pad.on){pad.on=true;effect(g,'switch',pad.x,pad.y-28,'CLICK!',mint)}
  if(unlocked(a))openGate(g);return}
 if(a.k===7&&!unlocked(a)){
  let bell=a.lamps.find(o=>near(p,o,25,17));
  if(bell){
   if(a.alternate&&a.lastRing===p.id){effect(g,'help',p.x,p.y-34,'PAL NEXT!',ice);return}
   if(bell.number===a.tune[a.done]){a.lastRing=p.id;a.done++;effect(g,'note',p.x,p.y-35,'DING!',mint,null,bell.number)}
   else {a.done=Math.max(0,a.done-1);effect(g,'oops',p.x,p.y-35,'OOPS!',pink)}
   return
  }
 }
 if(a.bonus&&p.carry){
  let q=closest(g,p);
  if(q){
   p.facing=q.x>=p.x?1:-1;p.carry=false;p.swing=.24;
   g.shots.push({id:p.id,to:q.id,x:p.x+7*p.facing,y:p.y-19,t:1.8,bonus:true});effect(g,'swing',p.x,p.y-19);return
  }
 }
 if(!p.bot){p.talk=a.open?'GO!':near(p,{x:EXIT,y:F},27,22)?'LOCKED':'HERE!';p.talkTime=1.2;effect(g,'tap',p.x,p.y-25)}
}
function auto(g,p){
 let a=g.a,q=closest(g,p),dir=0,use=false,jump=false;
 if(a.special===30)return tagBot(g,p);
 if(a.stack||!q||unlocked(a))return {left:false,right:false,jump:false,use:false};
 let target=q.x;
 if(a.pop&&!p.carry){
  const gifts=a.drops.filter(d=>d.wait<=0).sort((a,b)=>abs(a.x-p.x)-abs(b.x-p.x));target=gifts[0]?.x??256
 }
 let slow=sin(g.age*2)<.42-a.d*.05;
 if(abs(target-p.x)>(a.pop?8:24))dir=Math.sign(target-p.x);
 if(near(p,q,a.pop?195:40,45)&&p.cool<=0&&q.immune<=0&&(!a.pop||p.carry)&&g.age>3.9&&sin(g.age*4)>.25)use=true;
 if(q.y<p.y-26&&abs(q.x-p.x)<58&&p.support&&sin(g.age*4)>.4)jump=true;
 return {left:dir<0&&!slow,right:dir>0&&!slow,jump,use}
}
function pushBoxes(a,p,old){
 for(let b of a.boxes){
  if(p.y<=F-28||p.support===2)continue;
  let r=old<=b.x?1:-1;
  if(abs(p.x-b.x)>=24)continue;
  if(!b.lock&&p.vx*r>0){
   let aim=clamp(p.x+r*24,37,466);
   for(let other of a.boxes)if(other!==b&&abs(aim-other.x)<30)aim=other.x-r*30;
   b.x=clamp(aim,37,466);
   let pad=a.pads.find(o=>o.kind==='plate'&&!o.on&&abs(o.x-b.x)<8);
   if(pad){pad.on=true;b.x=pad.x;b.lock=true;effect(game,'switch',b.x,F-40,'PARKED',mint)}
  }
  p.x=b.x-r*24
 }
}
function stepPlayer(g,p,input){
 const a=g.a;
 for(let key of ['immune','swing','cool','stun','talkTime','dead'])if(p[key]>0)p[key]=Math.max(0,p[key]-dt);
 if(p.dead>0||a.room&&a.keeper===p.id){p.vx=0;return}
 let dir=Number(input.right)-Number(input.left);
 if(input.jump||input.use&&a.special===30&&a.it!==p.id){p.jumpBuffer=.14;if(a.special===30&&a.it!==p.id)input.use=false}
 if(a.light==='STOP'&&!a.open&&!unlocked(a)&&p.x>32&&p.x<452&&(dir||input.jump)&&a.remaining<1.1&&p.immune<=0){
  effect(g,'oops',p.x,p.y-30,'FROZEN!',pink);p.x=Math.max(28,p.x-78);p.vx=0;p.stun=.7;p.immune=1.19;p.jumpBuffer=0
 }
 if(p.stun>0||a.light==='STOP'&&!unlocked(a)){dir=0;p.vx=0;p.jumpBuffer=0}
 if(dir)p.facing=dir;
 if(p.jumpBuffer>0&&(p.support||p.coyote>0)){
  p.vy=-347;p.jumpBuffer=0;p.coyote=0;p.support=0;effect(g,'jump',p.x,p.y,'',ice)
 }
 p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);
 const max=p.bot?(a.special===30?87:100+a.d*4):groundSpeed;
 p.vx+=clamp(dir*max-p.vx,-dt*1530,dt*1530);
 let oldX=p.x;p.x=clamp(p.x+p.vx*dt,17,W-17);
 pushBoxes(a,p,oldX);p.travel+=abs(p.x-oldX);
 const prev=p.y,was=p.support;
 p.vy=Math.min(p.vy+944*dt,610);p.y+=p.vy*dt;
 p.support=0;
 if(p.vy>=0){
  let land=F,kind=1;
  for(let o of a.platforms){
   if(p.x>o.x-7&&p.x<o.x+o.w+7&&prev<=o.y+1.5&&p.y>=o.y-1&&o.y<land){land=o.y;kind=1}
  }
  for(let b of a.boxes)if(abs(p.x-b.x)<21&&prev<=F-27&&p.y>=F-28&&F-28<land){land=F-28;kind=2}
  for(let q of g.players)if(q!==p&&q.support&&q.dead<=0&&q.y>76&&abs(p.x-q.x)<19&&prev<=q.y-25&&p.y>=q.y-27&&q.y-27<land){land=q.y-27;kind=3}
  if(p.y>=land-1){p.y=land;p.support=kind;p.vy=0;if(kind===3&&was!==3)effect(g,'pick',p.x,p.y,'',pink)}
 }
 if(p.support)p.coyote=.105;else p.coyote=Math.max(0,p.coyote-dt);
 if(a.stack&&p.bot&&p.x!==a.stack)p.x=a.stack;
 if(!p.bot&&p.support===1&&p.y>=F-1&&a.springs.some(x=>abs(p.x-x)<14)){
  p.vy=-510;p.support=0;p.coyote=0;effect(g,'pick',p.x,p.y-12,'BOING!',pink)
 }
 if(!p.bot&&!a.open&&p.immune<=0&&p.y>F-12&&a.bumps.some(x=>abs(p.x-x)<12)){
  effect(g,'oops',p.x,F-20,'SPLAT!',pink);p.vy=-260;p.vx=-p.facing*245;p.stun=.26;p.immune=.85;p.x=clamp(p.x-24*p.facing,17,495)
 }
 if(!p.bot)for(let s of a.stars)if(!s.taken&&abs(p.x-s.x)<18&&abs(p.y-17-s.y)<24){s.taken=true;effect(g,'star',s.x,s.y,'',lemon)}
 if(a.k===4&&!a.open&&!a.complete){
  let z=a.zones.find(z=>p.x>=z.x&&p.x<z.x+z.w);
  if(z&&abs(p.x-z.bucket)<20&&p.y>F-25&&p.paint!==z.color&&input.use){input.use=false;
   p.paint=z.color;z.got=true;effect(g,'paint',p.x,p.y-31,'SPLASH!',z.color)
  }
  if(z&&abs(p.x-a.clerk)<39&&p.paint!==z.color&&p.immune<=0&&abs(p.x-z.bucket)>17&&p.x>z.bucket){
   effect(g,'oops',p.x,p.y-30,'SPOTTED!',pink);respawn(g,p)
  }
 }
 if(a.k===5&&p.x>=452&&!p.finished){p.finished=true;a.done++;effect(g,'switch',p.x,F-35,'SAFE!',mint)}
 if((a.pop||a.bonus)&&!unlocked(a)&&!p.carry){
  let gift=a.drops.find(o=>o.wait<=0&&near(p,o,21,26));
  if(gift){gift.wait=a.pop?2.1:6;p.carry=true;effect(g,'pick',p.x,p.y-30,'GIFT!',lemon)}
 }
 if(a.special)specialPerson(g,p,input);
 if(input.use&&p.stun<=0)press(g,p);
 if(a.open&&!p.bot&&p.x>=EXIT-14&&p.y>=F-23&&!g.won)finish(g)
}
function step(g){
 if(g.won)return;let a=g.a;g.age+=dt;
 if(a.elf&&!a.elf.found&&g.age-a.elf.at>=9){let e=a.elf;e.at=g.age;e.x=512-e.x;e.y=80+roll(42)}
 if(g.ready>0){g.ready=Math.max(0,g.ready-dt);if(!g.ready)effect(g,'go',256,117,'GO!',mint);return}
 if(a.buddy){buddyTick(g);return}
 g.playTime+=dt;
 if(a.special){specialTick(g);if(g.won||a.ask)return}
 if(a.duel&&!unlocked(a))a.active+=dt;
 if(a.k===5&&!unlocked(a)){
  const green=1.58-a.d*.072,yellow=.62,red=1.15;
  let v=g.playTime%(green+yellow+red),next=v<green?'GO':v<green+yellow?'WAIT':'STOP';
  a.remaining=(next==='GO'?green:next==='WAIT'?green+yellow:green+yellow+red)-v;
  if(a.light!==next){a.light=next;effect(g,next==='GO'?'green':'red',256,100)}
 }
 if(a.hold)a.hold.on=g.players.some(p=>near(p,a.hold,20,5));
 if(a.k===4){a.clerk=256+177*cos(.95+g.age*(.82+a.d*.185));a.face=sin(.95+g.age*(.82+a.d*.185))>0?-1:1}
 for(let o of a.platforms)if(o.travel){
  let old=o.y;o.y=o.base+o.travel*sin(1.8*g.age+o.phase);
  for(let p of g.players)if(p.support===1&&abs(p.y-old)<.1&&p.x>o.x-7&&p.x<o.x+o.w+7)p.y=o.y;
  for(let sw of a.pads)if(sw.kind==='button'&&sw.x>=o.x&&sw.x<=o.x+o.w&&abs(sw.y-old)<.1)sw.y=o.y
 }
 for(let item of a.drops)item.wait=Math.max(0,item.wait-dt);
 for(let p of g.players){
  let input=p.bot?auto(g,p):inputs[p.id];if(!input)continue;
  stepPlayer(g,p,input);input.jump=false;input.use=false;
  if(g.won)break
 }
 g.shots=g.shots.filter(s=>{
  let p=g.players.find(q=>q.id===s.id),q=g.players.find(q=>q.id===s.to);
  if(!p||!q||s.t<=0||q.dead>0||unlocked(a)){effect(g,'pop',s.x,s.y,'POOF!',pink);return false}
  s.t-=dt;let dx=q.x-s.x,dy=q.y-18-s.y,d=Math.max(1,Math.hypot(dx,dy));
  s.x+=dt*dx/d*270;s.y+=dt*dy/d*270;
  if(d<14){
   if(s.bonus){q.talk='LOL!';q.talkTime=.95;q.swing=.3;effect(g,'pop',q.x,q.y-19,'POP!',pink)}
   else if(q.immune>0)effect(g,'pop',s.x,s.y,'POOF!',pink);else tag(g,p,q,true);return false}
  return true
 })
 if(a.k===2&&unlocked(a)&&a.pads.some(o=>o.kind==='button'))openGate(g)
}
