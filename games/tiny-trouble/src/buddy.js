// Emma's Buddy Pack. Four extra levels with the same host, controls and save slots.
const buddyNames=['TIPPY TIMBER','BULLSEYE!','HIDE & SEEK','STAR SWAP'];
let packHome=false;
function openPack(home){
 packHome=home;
 if(home)mode='solo';
 go('pack')
}
function baseLevels(){if(picked>=100)picked=0;page=floor(picked/10);go('levels')}
function afterLevel(g){return g.level===103?100:g.level===99?0:g.level+1}
function buddyLevel(index){
 return {buddy:true,index,n:index+1,special:index+1,k:-2,d:10,title:buddyNames[index-100],stars:[],pads:[],platforms:[],springs:[],bumps:[],boxes:[],drops:[],lamps:[],done:0,goal:'',hint:[]}
}
function buddySetup(g){
 const a=g.a,ps=g.players;
 if(ps.length===1)ps.push(newPet({id:8,h:(ps[0].h+3)%pets.length,skin:1},360,true));
 const instructions=(goal,...hint)=>Object.assign(a,{goal,hint});
 if(a.n===101){
  instructions('KEEP THE POINTER IN GREEN FOR 12S','MOVE LEFT AND RIGHT TOGETHER.','LEAN AWAY FROM THE ROLLING SNOWBALL.','STAY IN GREEN FOR 12S TOTAL. RED MEANS TIP!');
  a.falls=0;resetPlank(g);g.ready=2.3
 }
 if(a.n===102){
  instructions('LAUNCH A FRIEND INTO THE GOLD CENTER','LEFT LOWERS THE CANNON. RIGHT RAISES IT.','FIRE TO LAUNCH YOUR FRIEND. AIM FOR GOLD!','FLYER CAN STEER UP OR DOWN IN THE AIR.');
  a.shots=0;a.launcher=0;a.aim=3;a.goalY=110+roll(37);a.flight=null;a.lastHit=null;a.pause=0;a.hit=false;
  setCrew(g)
 }
 if(a.n===103){
  instructions('FIND YOUR FRIENDS IN 30S','SEEKER LOOKS AWAY. FRIENDS PICK A GIFT.','SEEKER JUMPS ON SHELVES AND TAPS SEARCH.','WATCH FOR WIGGLES. TAKE TURNS SEEKING!');
  for(let i=0;i<8;i++)a.platforms.push({x:seekX(i)-36,y:seekY(i),w:72});
  a.turn=0;a.rounds=ps.filter(p=>!p.bot).map(p=>p.id);beginHiding(g)
 }
 if(a.n===104){
  instructions('LIGHT BOTH STAR BOARDS','FLIP ONE TILE AND ITS FOUR NEIGHBORS.','TAP A TILE OR MOVE YOUR PET AND PRESS FLIP.','TRADE PLACES EVERY 30S. STUCK? TRY A CLUE!');
  a.boards=[makeStars(),makeStars()];a.swaps=0;a.assists=2;a.swapTicks=2700;a.showSwap=0;
  ps.forEach((p,i)=>{p.side=i%2;p.cell=[12,12,0,0,24,24,4,4][i];p.nextMove=0;locatePet(p)})
 }
}
function buddyRoster(g){
 const a=g.a,ps=g.players;
 if(a.n===101){resetPlank(g);g.ready=1.5}
 if(a.n===102){a.launcher=0;a.flight=null;a.hit=false;a.pause=0;setCrew(g)}
 if(a.n===103){
  a.rounds=ps.map(p=>p.id);a.turn=0;
  for(let p of ps)p.points=0;
  beginHiding(g)
 }
 if(a.n===104)ps.forEach((p,i)=>{p.side=i%2;p.cell??=12;p.nextMove=0;locatePet(p)})
}
function buddyTick(g){
 const a=g.a;
 if(a.n!==103||a.phase==='hunt')g.playTime+=dt;
 if(a.n===101)plankTick(g);
 if(a.n===102)cannonTick(g);
 if(a.n===103)seekTick(g);
 if(a.n===104)swapTick(g);
 for(let p of g.players)if(inputs[p.id])inputs[p.id].jump=inputs[p.id].use=false
}
function buddyChoice(g,p,kind,v){
 const a=g.a;
 if(a.n===103){
  if(kind==='hide'&&a.phase==='hide'&&p.id!==a.seeker&&p.spot===-1&&validHero(v,12))hidePet(g,p,v);
  if(kind==='ready'&&a.phase==='ready'&&p.id===a.seeker)startHunt(g)
 }
 if(a.n===104){
  if(kind==='tile'&&validHero(v,50)&&floor(v/25)===p.side){p.cell=v%25;locatePet(p);flipTile(g,p)}
  if(kind==='down')moveTile(p,5);
  if(kind==='clue'&&validHero(v,2))markClue(g,v)
 }
}
function buddyWin(g,n,text){
 g.a.complete=true;g.a.summary=text;giveStars(g,n);finish(g)
}
function direction(i){return Number(!!i?.right)-Number(!!i?.left)}
// A damped seesaw. The snowball rolls across the beam, adding a shifting load.
function resetPlank(g){
 const a=g.a,ps=g.players;
 Object.assign(a,{slope:0,omega:0,balanced:4*a.stars.length,danger:0,ball:0,plankTime:0,fall:0});
 ps.forEach((p,i)=>{p.x=256+(i-(ps.length-1)/2)*Math.min(136,260/(ps.length-1));p.y=156;p.vx=0;p.facing=p.x<256?1:-1})
}
function plankTick(g){
 const a=g.a,ps=g.players;
 if(a.fall>0){
  a.fall-=dt;
  if(a.fall<=0){resetPlank(g);g.ready=1.45;a.goal='TRY AGAIN! LEAN AWAY FROM THE BALL'}
  return
 }
 a.plankTime+=dt;
 a.ball=149*sin(a.plankTime*.97)*Math.min(1,a.plankTime/1.4);
 let center=0;
 for(let p of ps){
  let dir=direction(inputs[p.id]);
  if(p.bot){const dx=324-a.ball*.22-p.x;dir=clamp(dx*.1,-1,1)}
  p.vx+=clamp(dir*(ps.some(q=>q.bot)?128:101)-p.vx,-890*dt,890*dt);
  if(abs(p.vx)>1)p.facing=Math.sign(p.vx);
  p.x=clamp(p.x+p.vx*dt,82,430);center+=p.x-256
 }
 const target=(center/ps.length+a.ball*.59)*.0044;
 a.omega+=((target-a.slope)*23-7.1*a.omega)*dt;
 a.slope=clamp(a.slope+a.omega*dt,-.336,.336);
 for(let p of ps)p.y=156+(p.x-256)*a.slope;
 const tilt=abs(a.slope),ok=tilt<=.12;
 a.danger=tilt>=.277?a.danger+dt:Math.max(0,a.danger-2*dt);
 if(a.danger>=.94){
  a.falls++;a.fall=1.15;a.goal='WHOOPS! BACK ON THE PLANK';
  effect(g,'oops',256,133,'TIP!',pink);return
 }
 if(ok){
  a.balanced+=dt;
  if(a.balanced+.00001>=(a.stars.length+1)*4){
   a.stars.push({x:-60,y:-60,taken:true});effect(g,'star',256,159);
   if(a.stars.length===3){buddyWin(g,3,'PERFECT BALANCE!  /  12 SECONDS');return}
  }
 }
 const guide=target+.00052*(a.ball===0?0:149*.97*cos(a.plankTime*.97));
 a.goal=(abs(guide)<.086?(ok?'IN GREEN!  ':'HOLD!  '):guide>0?'MOVE LEFT!  ':'MOVE RIGHT!  ')+a.balanced.toFixed(1)+' / 12S'
}
// Fire a toy cannon. The same parabolic path drives the preview and the flight.
function setCrew(g){
 const a=g.a,ps=g.players;
 a.pilot=ps[a.launcher].id;a.flyer=ps[(a.launcher+1)%ps.length].id;
 ps.forEach((p,i)=>{p.x=p.id===a.pilot?39:p.id===a.flyer?134:190+i*26;p.y=p.id===a.flyer?172:222;p.facing=1});
 const seat=shotPoint(a.aim,.17);Object.assign(ps[(a.launcher+1)%ps.length],{x:seat.x,y:seat.y+12})
}
function shotPoint(rise,u,trim=0){return {x:96+342*u,y:clamp(186-rise*u-237*u*(1-u)+trim,58,208)}}
function cannonTick(g){
 const a=g.a,ps=g.players,f=a.flight;
 if(a.pause>0){
  a.pause-=dt;
  if(a.pause<=0){
   if(a.hit){buddyWin(g,Math.max(1,4-a.shots),'BULLSEYE!  /  '+a.shots+(a.shots===1?' SHOT':' SHOTS'));return}
   if(ps.length>2)a.launcher=(a.launcher+1)%ps.length;
   a.flight=null;setCrew(g)
  }
  return
 }
 const pilot=ps.find(p=>p.id===a.pilot),flyer=ps.find(p=>p.id===a.flyer);
 const i=inputs[pilot.id],j=inputs[flyer.id];
 if(!f){
  if(j.use&&!flyer.bot){
   a.launcher=(a.launcher+1)%ps.length;setCrew(g);effect(g,'switch',94,171);return
  }
  a.aim=clamp(a.aim+direction(i)*dt*52,-15,102);
  let seat=shotPoint(a.aim,.17);flyer.x=seat.x;flyer.y=seat.y+12;
  a.goal=whoName(pilot)+'  AIM AND FIRE!  /  HIT THE GOLD';
  if(i.use){
   a.flight={u:.17,rise:a.aim,trim:0};a.shots++;
   effect(g,'pop',seat.x,seat.y,'',lemon)
  }
  return
 }
 a.goal=(flyer.bot?'YOU':whoName(flyer))+'  STEER UP OR DOWN!';
 f.u=Math.min(1,f.u+dt*.61);
 f.trim=clamp(f.trim+direction(flyer.bot?i:j)*dt*51,-31,31);
 const point=shotPoint(f.rise,f.u,f.trim);
 flyer.x=point.x;flyer.y=point.y+13;
 if(f.u===1){
  a.lastHit=point.y;a.hit=abs(point.y-a.goalY)<=12;a.pause=a.hit?1.16:1.28;
  a.goal=a.hit?'BULLSEYE!':point.y>a.goalY?'TOO LOW! RAISE THE CANNON':'TOO HIGH! LOWER THE CANNON';
  effect(g,a.hit?'pop':'oops',point.x,point.y,'',a.hit?lemon:pink);
  if(a.hit)effect(g,'star',point.x,point.y)
 }
}
// Seekers run on the original platform controller. Hiders choose before the clock starts.
const seekX=k=>82+k%4*116,seekY=k=>118+floor(k/4)*52;
function beginHiding(g){
 const a=g.a;
 Object.assign(a,{seeker:a.rounds[a.turn],phase:'hide',huntTicks:2700,opened:[],peek:0,wiggle:-1,delay:0,hintAt:0});
 for(let p of g.players){
  let seek=p.id===a.seeker;
  Object.assign(p,{spot:p.bot?roll(12):-1,found:false,cursor:0,nav:0,x:seek?24:-80,y:F,vx:0,vy:0,support:seek?1:0,cool:0,stun:0,jumpBuffer:0});
 }
 a.goal='P'+(a.seeker+1)+' LOOK AWAY! FRIENDS HIDE';
 if(g.players.some(p=>p.bot))readyHunt(g)
}
function hidePet(g,p,n){
 p.spot=n;
 if(g.players.every(q=>q.id===g.a.seeker||q.spot>=0))readyHunt(g)
}
function readyHunt(g){
 g.a.phase='ready';g.a.goal='P'+(g.a.seeker+1)+' CAN LOOK NOW!';
 effect(g,'pick',256,180)
}
function startHunt(g){g.a.phase='hunt';g.a.goal='OPEN THE GIFTS!  /  30S';effect(g,'go',256,108)}
function finishHunt(g,left){
 const a=g.a,p=g.players.find(q=>q.id===a.seeker);
 a.phase='reveal';a.delay=2.35;
 for(let q of left)q.points++;
 a.goal=left.length?'TIME UP!  /  '+left.length+' STILL HIDING':whoName(p)+' FOUND EVERYONE!';
 effect(g,left.length?'oops':'star',p.x,p.y-30)
}
function seekTick(g){
 const a=g.a,ps=g.players,s=ps.find(p=>p.id===a.seeker);
 const free=()=>ps.filter(q=>q!==s&&!q.found);
 if(a.phase==='hide'){
  for(let p of free())if(p.spot<0){
   const i=inputs[p.id],d=direction(i);
   if(!d)p.nav=0;
   if(d&&p.nav<=0){p.cursor=mod(p.cursor+d,12);p.nav=.21}
   p.nav-=dt;
   if(i.use)hidePet(g,p,p.cursor)
  }
  return
 }
 if(a.phase==='ready'){if(inputs[s.id].use)startHunt(g);return}
 if(a.phase==='reveal'){
  a.delay-=dt;if(a.delay>0)return;
  if(ps.some(p=>p.bot)&&free().length){g.playTime=0;beginHiding(g);return}
  if(++a.turn<a.rounds.length){beginHiding(g);return}
  const best=ps.slice().sort((p,q)=>q.points-p.points);
  if(ps.some(p=>p.bot)){buddyWin(g,a.huntTicks>1350?3:a.huntTicks>450?2:1,'FOUND IN '+g.playTime.toFixed(1)+'S!');return}
  a.results=ps.map(p=>whoName(p)+' '+p.points+' PTS');
  a.champ=best[0].id;buddyWin(g,3,best[0].points===best[1].points?'TIE GAME!':whoName(best[0])+' WINS HIDE & SEEK!');return
 }
 const i=inputs[s.id];
 stepPlayer(g,s,{...i,use:false});
 a.peek=Math.max(0,a.peek-dt);a.hintAt=Math.max(0,a.hintAt-dt);
 if(i.use&&!s.cool){
  let spot=range(12).find(k=>abs(s.x-seekX(k))<=35&&abs(s.y-seekY(k))<9&&!a.opened.includes(k));
  if(spot===undefined)effect(g,'tap',s.x,s.y-29,'STAND BY A GIFT',ice);
  else{
   a.opened.push(spot);s.cool=2.1;
   const found=free().filter(p=>p.spot===spot);
   for(let p of found){p.found=true;s.points++}
   effect(g,found.length?'star':'tap',s.x,s.y-26,found.length?'FOUND!':'EMPTY',found.length?mint:white)
  }
 }
 const left=free();
 if(!left.length||--a.huntTicks<=0){finishHunt(g,left);return}
 const volunteer=left.find(p=>!p.bot&&inputs[p.id].use);
 if((volunteer&&!a.hintAt)||a.huntTicks===810||a.huntTicks===315){
  a.wiggle=(volunteer||left[0]).spot;a.peek=.92;a.hintAt=3;
  effect(g,'help',seekX(a.wiggle),seekY(a.wiggle))
 }
 a.goal=whoName(s)+' SEEKS  /  '+left.length+' HIDDEN  /  '+Math.ceil(a.huntTicks/90)+'S'
}
// 5 x 5 cross-toggle logic. Try all first rows, then chase each dark light down.
// Presses commute. This gives a shortest route from *any* reachable board.
const litAll=(1<<25)-1;
const crosses=range(25).map(k=>(1<<k)|(k%5?1<<(k-1):0)|(k%5<4?1<<(k+1):0)|(k>4?1<<(k-5):0)|(k<20?1<<(k+5):0));
function lightPlan(mask){
 let best=null;
 for(let top=0;top<32;top++){
  let m=mask,moves=[];
  for(let k=0;k<25;k++)if(k<5?(top>>k)&1:!((m>>(k-5))&1)){
   m^=crosses[k];moves.push(k)
  }
  if(m===litAll&&(!best||moves.length<best.length))best=moves
 }
 return best
}
function makeStars(){
 let mask=litAll;
 do{
  mask=litAll;
  for(let k of shuffle(range(25)).slice(0,12))mask^=crosses[k]
 }while(lightPlan(mask).length<10);
 return {mask,clue:-1,wait:0,auto:6,presses:0}
}
function starPos(side,k){return {x:35+side*318+k%5*31,y:87+floor(k/5)*31}}
function locatePet(p){Object.assign(p,starPos(p.side,p.cell))}
function moveTile(p,d){
 p.cell=abs(d)===1?floor(p.cell/5)*5+mod(p.cell+d,5):mod(p.cell+d,25);locatePet(p)
}
function markClue(g,side){
 let b=g.a.boards[side];
 if(b.mask===litAll||b.wait>0||b.clue!==-1)return;
 b.clue=lightPlan(b.mask)[0];b.wait=4;
 const pos=starPos(side,b.clue);effect(g,'help',pos.x,pos.y)
}
function flipTile(g,p){
 const b=g.a.boards[p.side];if(b.mask===litAll)return;
 b.mask^=crosses[p.cell];b.presses++;b.clue=-1;
 if(!p.bot)g.a.assists++;
 effect(g,'note',p.x,p.y,'',ice,null,p.cell%3);
 if(b.mask===litAll){
  g.a.stars.push({taken:true});effect(g,'star',p.x,p.y,'LOCKED!',mint);
  if(g.a.boards.every(b=>b.mask===litAll))buddyWin(g,3,'ALL 50 STARS LIT!  /  SWAPS '+g.a.swaps)
 }
}
function swapTick(g){
 const a=g.a,ps=g.players;
 a.showSwap=Math.max(0,a.showSwap-dt);
 if(--a.swapTicks<=0){
  const slots=ps.map(p=>({cell:p.cell,side:p.side}));
  ps.forEach((p,i)=>{Object.assign(p,slots[(i+1)%ps.length]);locatePet(p);p.nextMove=.18});
  a.swaps++;a.swapTicks=2700;a.showSwap=1.3;
  effect(g,'switch',256,120)
 }
 for(let b of a.boards)b.wait=Math.max(0,b.wait-dt);
 for(let p of ps){
  const b=a.boards[p.side];if(b.mask===litAll)continue;
  if(p.bot){
   const helping=a.boards[1-p.side].mask===litAll;
   if(a.assists===0&&!helping)continue;
   b.auto-=dt;
   if(helping)b.auto=Math.min(b.auto,1.1);
   if(b.auto<=0){if(a.assists>0)a.assists--;p.cell=lightPlan(b.mask)[0];locatePet(p);flipTile(g,p);b.auto=6}
  }else{
   const i=inputs[p.id],d=direction(i);
   p.nextMove=Math.max(0,p.nextMove-dt);
   if(!d)p.nextMove=0;
   if(d&&!p.nextMove){moveTile(p,d);p.nextMove=.19}
   if(i.jump)moveTile(p,-5);
   if(i.use)flipTile(g,p)
  }
  if(g.won)break
 }
 a.goal=a.showSwap?'SWAPPED! FOLLOW YOUR PET':a.swapTicks<=450?'GET READY! SWAP IN '+Math.ceil(a.swapTicks/90)+'S':'LIGHT BOTH BOARDS  /  FLIP A PLUS'
}
