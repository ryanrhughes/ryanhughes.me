// Tiny Trouble 0.2.0 • Emma's ten milestone rooms
const specials=['THE SECRET SAFE','FLOOR IS LAVA','LASER TAG','CHRISTMAS ESCAPE','GUESS MY ITEM','INVISIBLE BRIDGE','SLEEPY MONSTER','STORE LOCKDOWN','OBSTACLE COURSE','TINY TROUBLE'];
const messages=['JUMP ON ME!','OVER HERE!','I FOUND IT!','HELP!','WAIT FOR ME!','BONK!','YOUR TURN!','NICE ONE!'];
const items=['COOKIE','MITTEN','CANDY','BELL','SCARF','APPLE'];
const questions=['CAN I EAT IT?','CAN I WEAR IT?','IS IT RED?','IS IT FRUIT?'];
const answers=[[1,0,0,0],[0,1,1,0],[1,0,1,0],[0,0,0,0],[0,1,0,0],[1,0,1,1]];
const shadeCodes=[ice,pink,lemon,mint];
let lastSafe='',lastElf=-1,chatPlayer=0,modalOwner=-1;
const roll=n=>Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*n);
function shuffle(a){let p=[...a];for(let i=p.length-1;i>0;i--){let j=roll(i+1);[p[i],p[j]]=[p[j],p[i]]}return p}
const scoreKey=g=>g.a.special?'s'+g.level:g.level;
const whoName=p=>p.bot?'PAL':'P'+(p.id+1);
function holiday(date=new Date()){return date.getFullYear()===2026&&date.getMonth()===11&&date.getDate()<=25}
function setupRound(g,classic){
 let a=g.a,players=g.players;
 g.classic=!!classic;modalOwner=-1;
 if(a.buddy){buddySetup(g);g.prior=prefs.best[scoreKey(g)]||0;return g}
 if(holiday()){
  let pos=[[24,117],[489,111],[148,91],[319,94],[60,124],[456,133],[118,122],[279,113]];
  let i=roll(pos.length);if(i===lastElf)i=(i+1)%pos.length;lastElf=i;
  a.elf={x:pos[i][0],y:pos[i][1],found:false,where:i,at:0}
 }
 if(a.k!==9||classic)return g;
 const n=a.special=a.n;
 Object.assign(a,{k:-1,title:specials[a.d],complete:false,platforms:[],pads:[],drops:[],stars:[],springs:[],bumps:[],hold:null,bonus:false,starsAt:0});
 const ledge=(x,y,w=73,travel=0,phase=0)=>a.platforms.push({x,y,w,base:y,travel,phase});
 const pad=(x,y)=>a.pads.push({x,y,kind:'button',on:false});
 const stars=(...ps)=>a.stars=ps.map(([x,y])=>({x,y,taken:false}));
 const note=(goal,...hint)=>Object.assign(a,{goal,hint});
 const buddy=x=>{if(players.length===1)players.push(newPet({id:8,h:(players[0].h+3)%pets.length,skin:1},x,true))};
 if(n===10||n===100){
  const end=n===100;
  a.stack=361;buddy(a.stack);a.room=true;
  a.clues=(end?[46,125,208,283]:[63,163,263]).map((x,i)=>({x,i,found:false}));
  const len=a.clues.length;
  a.order=shuffle(range(len));
  if(a.order.every((v,i)=>i===v))a.order.push(a.order.shift());
  a.code=shuffle(range(10)).slice(0,len);
  if(a.code.join('')===lastSafe)a.code.push(a.code.shift());
  lastSafe=a.code.join('');a.keeper=-1;a.entry='';a.error=0;a.key=false;
  ledge(333,140,98);
  if(end){a.theme='night';a.finale=true}
  stars([90,167],[231,177],[416,111]);
  note('SEARCH THE FURNITURE FOR '+len+' DIGITS','TAP SEARCH BESIDE EACH PIECE OF FURNITURE.','STACK AT THE PAWS. JUMP FROM A FRIEND TO THE SAFE.','MATCH EACH DIGIT TO ITS SHAPE ON THE KEYPAD.');
 }
 if(n===20){
  a.theme='dawn';a.lava=F+22;a.wave=0;
  ledge(53,179,72);ledge(150,137,77);ledge(249,97,81);ledge(357,123,76);pad(395,123);
  stars([91,144],[190,108],[287,67]);
  note('OUTRUN THE LAVA. TAP THE RED SWITCH!','JUMP UP THE THREE STEPS BEFORE LAVA RISES.','LEAP RIGHT TO THE SWITCH AND TAP USE.','THE SWITCH DRAINS THE LAVA FOR EVERYONE.');
 }
 if(n===30){
  a.theme='night';buddy(410);g.ready=2.45;
  players.forEach((p,i)=>{p.x=[55,452,165,345,111,391,207,286][i];p.facing=p.x<256?1:-1;p.free=0});
  ledge(65,173,98);ledge(203,130,106);ledge(350,173,98);stars([111,138],[256,99],[398,138]);
  a.it=players[roll(players.length)].id;a.chase=10;a.match=60;a.grace=.68;a.beam=null;a.charge=null;
  note('LASER TAG','FACE A PET AND FIRE. JUMP OVER THE RED BEAM.','DODGE FOR 10 SECONDS. DASHES MEAN GET READY!','AFTER 60 SECONDS THE MOST FREE TIME WINS.');
 }
 if(n===40){
  a.theme='snow';a.ornaments=[{x:105,y:147},{x:216,y:106},{x:317,y:151}];a.lit=0;
  ledge(70,178);ledge(176,135,84);ledge(276,181,82);stars([121,135],[204,94],[330,138]);
  note('FIND THE THREE MISSING ORNAMENTS','JUMP THROUGH ALL THREE ORNAMENTS.','STAND AT THE TREE ON THE RIGHT AND TAP LIGHT.','LIGHTING THE TREE OPENS THE EXIT.');
 }
 if(n===50){
  a.theme='mint';a.ask=true;a.turn=0;a.playerTurn=0;a.guesses=0;a.lastGuess='';a.order=shuffle(range(items.length));a.elf=null;
  prepareGuess(g);
  note('GUESS MY ITEM','ASK A QUESTION FOR A YES OR NO CLUE.','TAP A PICTURE TO GUESS THE SECRET ITEM.','EVERY PET GETS A TURN. FEWER MISSES SCORE MORE.');
 }
 if(n===60){
  a.theme='night';a.bridge=true;a.crossed=0;a.reveal=4;a.flash=0;
  [179,141,159,118,156].forEach((y,i)=>ledge(59+i*84,y,60));
  pad(424,156);stars([88,144],[258,124],[424,109]);
  note('MEMORIZE THE BRIDGE. REACH THE SWITCH!','LAND ON EACH ISLAND IN ORDER FROM LEFT TO RIGHT.','TAP GLOW TO SHOW THEM AGAIN BRIEFLY.','THE LAST ISLAND HAS A RED SWITCH.');
 }
 if(n===70){
  a.theme='night';a.beast=true;a.noise=0;a.listen=false;a.swipe=0;
  a.toys=[136,278,385];stars([135,176],[277,176],[385,176]);pad(438,F);
  note('TIPTOE PAST THE MONSTER','JUMP OVER THE SQUEAKY TOYS.','FREEZE WHEN THE MONSTER LISTENS.','TAP THE RED SWITCH TO PUT IT BACK TO SLEEP.');
 }
 if(n===80){
  a.k=4;a.clerk=395;a.face=-1;a.shopping=[{x:139},{x:272},{x:410}];
  a.zones=range(3).map((i)=>({x:46+135*i,w:135,color:paintColors[i],got:false,bucket:61+135*i}));
  stars([123,174],[252,174],[394,174]);
  note('MATCH PAINT AND BAG THREE GROCERIES','TAP PAINT AT EACH BUCKET. STAY THAT COLOR.','TAP BAG AT THE ITEM IN THE MATCHING AISLE.','ALL THREE ITEMS ARE NEEDED AT THE EXIT.');
 }
 if(n===90){
  a.theme='candy';a.course=true;
  ledge(57,173,64);ledge(147,133,66,10);ledge(246,159,65,12,2);ledge(352,102,80,6,2);
  a.bumps=[121,246];a.springs=[334];pad(87,173);pad(180,133);pad(393,102);
  stars([88,135],[186,91],[399,68]);
  note('LIGHT ALL THREE SWITCHES','HIT THE TWO LEFT SWITCHES FIRST.','JUMP OVER THE PINK BLOBS.','RIDE THE SPRING TO THE LAST HIGH SWITCH.');
 }
 g.prior=prefs.best[scoreKey(g)]||0;return g
}
function prepareGuess(g){
 const a=g.a,ps=g.players;
 a.playerTurn=ps[a.turn%ps.length].id;a.target=ps.length===1?8:ps[(a.turn+1)%ps.length].id;
 a.secret=a.order[a.turn%a.order.length];a.asked=[];a.wrong=[];a.lastGuess='';a.delay=0
}
function specialRoster(g){
 let a=g.a;if(!a.special||a.complete||g.won)return;
 if(a.buddy){buddyRoster(g);return}
 if(a.it!==undefined){for(let p of g.players)p.free??=0;
 if(!g.players.some(p=>p.id===a.it)){a.it=g.players[roll(g.players.length)].id;a.chase=10;a.grace=1}}
 if(a.room&&!g.players.some(p=>p.id===a.keeper)){a.keeper=-1;a.entry=''}
 if(a.ask&&!g.players.some(p=>p.id===a.playerTurn)){a.turn=0;prepareGuess(g)}
 if(a.ask&&a.target!==8&&!g.players.some(p=>p.id===a.target))prepareGuess(g)
}
function giveStars(g,n){g.a.stars=range(3).map((i)=>({x:-32,y:-32,taken:i<n}))}
function endTag(g,instant){
 let a=g.a;a.complete=true;a.beam=null;
 const list=g.players.slice().sort((p,q)=>q.free-p.free),champ=instant||list[0];
 let tied=!instant&&list[1]&&abs(list[0].free-list[1].free)<.01;
 a.champ=champ.id;a.summary=(tied?'TIE GAME':whoName(champ)+' WINS')+' / '+(instant?'10S ESCAPE':champ.free.toFixed(1)+'S FREE');
 a.results=g.players.map(q=>whoName(q)+' '+q.free.toFixed(1)+'S');
 finish(g)
}
function tagTick(g){
 const a=g.a,ps=g.players;
 a.chase=Math.max(0,a.chase-dt);a.match=Math.max(0,a.match-dt);a.grace=Math.max(0,a.grace-dt);
 if(a.beam&&(a.beam.life-=dt)<=0)a.beam=null;
 if(a.charge&&a.charge.owner!==a.it)a.charge=null;
 for(let p of ps)if(p.id!==a.it)p.free+=dt;
 if(a.chase<.0001){
  let safe=ps.filter(q=>q.id!==a.it);
  if(ps.length===2){endTag(g,safe[0]);return}
  for(let p of safe)p.points++;
  a.it=safe[roll(safe.length)].id;a.grace=.85;a.chase=10;a.charge=null;
  effect(g,'go',256,115,'NEW TAGGER!',lemon)
 }
 if(a.match<.0001)endTag(g)
}
// Horizontal beam, stopped by the first pet in its path. No proximity auto-tag.
function tagPress(g,p){
 const a=g.a;if(p.id!==a.it||a.grace>0||p.cool>0)return;
 p.cool=p.bot?2.15:.48;
 const x=p.x,y=p.y-14,dir=p.facing;
 let hit=null,dist=dir===1?W-x:x;
 for(let q of g.players){
  if(q===p||q.dead>0||y<q.y-28||y>q.y-1)continue;
  const forward=(q.x-x)*dir;
  if(forward>=0&&forward<=dist){hit=q;dist=forward}
 }
 a.beam={x,y,tx:x+dist*dir,ty:y,life:.24};a.charge=null;
 effect(g,'laser',x,y);
 if(hit){
  a.it=hit.id;a.chase=10;a.grace=hit.bot?1.55:1.05;hit.cool=0;
  effect(g,'bonk',hit.x,hit.y-40,'TAG!',pink)
 }
}
function tagBot(g,p){
 const a=g.a,q=closest(g,p);
 let idle={left:false,right:false,jump:false,use:false};
 if(!q)return idle;
 // Only use a past observation. The pal never reads player input or extrapolates velocity.
 if(!p.look||g.playTime>=p.look.next){
  p.look={x:q.x,y:q.y,next:g.playTime+.47}
 }
 const d=p.look.x-p.x,dy=p.look.y-p.y;
 if(a.it===p.id){
  if(a.charge){
   const lock=a.charge;p.facing=lock.dir;
   lock.left-=dt;
   if(lock.left<=0)idle.use=true;
   return idle
  }
  if(!a.grace&&!p.cool&&p.support&&abs(dy)<15){
   p.facing=Math.sign(d)||p.facing;
   a.charge={owner:p.id,dir:p.facing,left:.82};effect(g,'red',p.x,p.y-10);
   return idle
  }
  if(dy< -28&&p.support&&sin(g.age*3)>.2)idle.jump=true;
  if(abs(d)>64){idle.left=d<0;idle.right=d>0}
 }else if(sin(g.playTime*2.2)<.46){
  let dir=p.x<47?1:p.x>465?-1:-Math.sign(d);
  idle.left=dir<0;idle.right=dir>0;
  idle.jump=!!(p.support&&abs(d)<90&&sin(g.playTime*2.8)<-.88)
 }
 return idle
}
function specialTick(g){
 let a=g.a,t=g.playTime;
 if(a.special===30){tagTick(g);return}
 if(a.special===50&&a.delay>0){
  a.delay-=dt;
  if(a.delay<=0){
   if(++a.turn>=g.players.length){
    let best=g.players.slice().sort((a,b)=>b.points-a.points)[0];a.champ=best.id;
    if(g.players.length>1)a.results=g.players.map(q=>whoName(q)+' '+q.points+' PTS');
    a.summary=g.players.length===1?'MYSTERY SOLVED!':g.players.filter(p=>p.points===best.points).length>1?'TIE GAME':whoName(best)+' WINS!';
    giveStars(g,Math.max(1,3-a.guesses));a.complete=true;finish(g)
   }else prepareGuess(g)
  }
 }
 if(a.open)return;
 if(a.special===20){
  a.wave+=dt;a.lava=F+18-Math.max(0,a.wave-2.2)*13;
  if(a.wave>=10){a.wave=0;effect(g,'go',208,115,'NEW WAVE',ice)}
 }
 if(a.bridge){a.reveal=Math.max(0,a.reveal-dt);a.flash=Math.max(0,a.flash-dt)}
 if(a.beast){a.listen=t%4.6>3.3;a.noise=Math.max(0,a.noise-dt*.19);a.swipe=Math.max(0,a.swipe-dt)}
 if(a.room){
  a.error=Math.max(0,a.error-dt);
  if(a.keeper>=0&&!g.players.some(p=>p.id===a.keeper&&near(p,{x:382,y:140},50,11))){a.keeper=-1;a.entry=''}
 }
}
function specialPerson(g,p,input){
 let a=g.a;
 if(a.open||p.bot)return;
 if(a.bridge&&p.support===1&&a.crossed<5){let o=a.platforms[a.crossed];if(abs(p.y-o.y)<1&&p.x>=o.x-7&&p.x<=o.x+o.w+7){a.crossed++;effect(g,'pick',p.x,p.y-25,a.crossed+'/5',mint)}}
 if(a.special===20&&p.x>42&&p.y>a.lava&&p.immune<=0){
  effect(g,'oops',p.x,p.y-28,'HOT!',pink);respawn(g,p);a.wave=0;a.lava=F+18;return
 }
 if(a.ornaments)for(let z of a.ornaments)if(!z.found&&near(p,z,22,39)){
  z.found=true;a.lit++;effect(g,'pick',z.x,z.y,'+1',lemon)
 }
 if(a.beast&&p.immune<=0&&p.x>40){
  let toy=a.toys.some(x=>abs(p.x-x)<11&&p.y>F-8);
  if(toy||a.listen&&abs(p.vx)>28)a.noise+=toy?1:dt*1.6;
  if(a.noise>=1){effect(g,'oops',p.x,p.y-30,'SHHH!',pink);a.noise=0;a.swipe=1;respawn(g,p)}
 }
}
function safePress(g,p){
 let a=g.a;
 if(a.finale&&a.key)return false;
 if(a.keeper===p.id){a.keeper=-1;a.entry='';return true}
 if(near(p,{x:382,y:140},50,11)){
  if(a.done<a.clues.length)effect(g,'help',p.x,108,'MORE CLUES!',pink);
  else if(a.keeper===-1){a.keeper=p.id;a.entry='';a.error=0;effect(g,'tap',p.x,125)}
  else effect(g,'help',p.x,114,'IN USE',pink);
  return true
 }
 let clue=a.clues.find(o=>abs(o.x-p.x)<33&&p.y>185);
 if(clue){
  if(!clue.found){a.done++;clue.found=true}
  effect(g,'star',clue.x,129,'CLUE '+a.code[a.order.indexOf(clue.i)],shadeCodes[clue.i]);return true
 }
 effect(g,'help',p.x,p.y-36,a.done===a.clues.length?'STACK UP!':'TRY FURNITURE',ice);return true
}
function specialPress(g,p){
 const a=g.a;
 if(a.room)return safePress(g,p);
 if(a.special===30){tagPress(g,p);return true}
 if(a.bridge&&(a.crossed<5||!near(p,a.pads[0],24,16))){
  if(!a.flash){a.reveal=1.55;a.flash=3.5;effect(g,'pick',p.x,p.y-32,'GLOW!',ice)}
  return true
 }
 if(a.ornaments){
  if(a.lit===3&&p.x>365&&p.x<464){a.complete=true;openGate(g)}
  else effect(g,'help',p.x,p.y-32,a.lit===3?'GO TO TREE':(3-a.lit)+' LEFT',lemon);
  return true
 }
 if(a.shopping){
  const item=a.shopping.findIndex(s=>abs(s.x-p.x)<24);
  if(item>=0){
   let obj=a.shopping[item];
   if(p.paint!==a.zones[item].color)effect(g,'help',p.x,170,'PAINT FIRST',ice);
   else if(!obj.got){obj.got=true;a.done++;effect(g,'pick',p.x,163,'BAGGED!',lemon)}
   if(a.done===3)a.complete=true;return true
  }
 }
 return false
}
