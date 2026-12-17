// Buddy Pack art uses the original palette, pets and pixel glyphs.
function packPage(){
 backdrop('BUDDY PACK');
 if(!party){
  button('SOLO + PAL',65,55,118,27,()=>mode='solo',mode==='solo'?'mint':'gray',1.5);
  button('TWO PLAYERS',190,55,131,27,()=>mode='duo',mode==='duo'?'mint':'gray',1.5,'pals');
  button('PICK PETS',328,55,119,27,()=>choose(mode),'lilac',1.5,'paw')
 }else txt('ROOM   '+party.code+'    /    '+party.roster.length+' PLAYERS',256,62,1.5,mint);
 buddyNames.forEach((title,i)=>{
  let x=64+i%2*196,y=91+floor(i/2)*61,n=101+i;
  button('',x,y,188,54,()=>start(n-1),['mint','gold','coral','blue'][i],1,'','level'+n);
  slab(x+6,y+5,42,40,ink,4);
  const X=x+27,Y=y+25;
  if(i===0){
   line(X-17,Y+3,X+15,Y-3,'#e88e53',4);line(X-17,Y+3,X+15,Y-3,lemon,2);
   for(let j=0;j<11;j++)box(X-floor(j*.7),Y+3+j,1+2*floor(j*.7),1,mint);
   puff(X+8,Y-9,6,6,white,ice)
  }
  if(i===1)targetArt(X,Y,16);
  if(i===2){gift(X,Y+14,2);txt('?',X,Y-17,1.5,lemon)}
  if(i===3)for(let k=0;k<9;k++)star(X-11+k%3*11,Y-11+floor(k/3)*11,1,!!(crosses[6]&(1<<(k%3+5*floor(k/3)))));
  txt(title,x+118,y+8,1.5,ink,'center',false,130);
  txt(['BALANCE FOR 12S','AIM AND LAUNCH','30S TO FIND THEM','HARD! SWITCH EVERY 30S'][i],x+118,y+23,1,ink);
  slab(x+67,y+33,102,13,ink);
  txt(n,x+87,y+36,1,white);
  for(let j=0;j<3;j++)star(x+115+16*j,y+39,1,j<(prefs.stars['s'+(n-1)]||0))
 });
 button('30   LASER TAG',65,217,187,32,()=>start(29),'coral',1.5,'play','laser');
 button('ALL LEVELS',260,217,187,32,baseLevels,'lilac',1.5,'grid')
}
function pill(s,x,y,col=white,w=0,size=1){
 w=w||tw(s,size)+12;slab(x-w/2,y,w,7*size+8,ink,3);txt(s,x,y+4,size,col,'center',false,w-6)
}
function buddyDisplay(g){
 const a=g.a;
 if(a.n===101)plankScene(g);
 if(a.n===102)cannonScene(g);
 if(a.n===103)seekScene(g);
 if(a.n===104)starScene(g);
 hud(g);buddyKeys(g);
 if(a.n<=102)chatButtons(g);
 if(g.won)result(g);else if(overlay)dialog(g)
}
function buddyKeys(g){
 const a=g.a,duo=mode==='duo';
 box(0,229,512,59,gradient(229,288,'#58488c','#302350',deep));
 box(0,229,512,2,'#c0b0ff');
 for(let j=0;j<(duo?2:1);j++){
  const id=duo?j:myID(),p=g.players.find(v=>v.id===id);
  if(!p)continue;
  const width=duo?246:360,x=duo?6+j*254:76,keys1=duo?(j?['LEFT','RIGHT','ENTER','UP','DOWN']:['A','D','F','W','S']):['A','D','E','W','S'];
  const color=duo?playerCol(id):ice;
  let pads=[],desc='';
  if(a.n===101){pads=['LEFT','RIGHT'];desc='LEAN AWAY FROM BALL'}
  if(a.n===102){
   const flying=!!a.flight,canSteer=id===a.flyer||g.players.some(q=>q.bot);
   if(flying&&canSteer)pads=['UP','DOWN'];
   else if(!flying&&id===a.pilot)pads=['LOWER','RAISE','FIRE!'];
   else if(!flying&&id===a.flyer){pads=['','','TRADE'];desc='STEER IN FLIGHT'}
   else desc=flying?'WATCH THE FLYER!':'ON DECK';
   if(flying&&canSteer)desc='STEER!'
  }
  if(a.n===103){
   const seeks=id===a.seeker;
   if(a.phase==='hide'){
    if(seeks)desc=duo?'LOOK AWAY!':'WAIT FOR FRIENDS';
    else if(p.spot!==-1)desc='HIDDEN!';
    else pads=['PREV','NEXT','HIDE']
   }else if(a.phase==='ready'){
    if(seeks)pads=['','','READY'];else desc='YOU ARE HIDDEN!'
   }else if(a.phase==='hunt'){
    if(seeks)pads=['LEFT','RIGHT',p.cool>0?p.cool.toFixed(1)+'S':'SEARCH','JUMP'];
    else if(!p.found){pads=['','',a.hintAt?'WAIT':'PEEK'];desc='GIVE A CLUE'}
    else desc='FOUND!'
   }else desc=p.points+' POINTS'
  }
  if(a.n===104){
   if(a.boards[p.side].mask===litAll)desc='LOCKED! HELP YOUR PAL';
   else pads=['LEFT','RIGHT','FLIP','UP','DOWN']
  }
  const count=pads.filter(Boolean).length,compact=desc&&count<3;
  const w=compact?Math.min(80,round(width*.25)):floor((width+4)/Math.max(1,count))-4;
  let nx=x;
  pads.forEach((label,i)=>{
   if(!label)return;
   const key=['left','right','use','jump','down'][i],pressed=inputs[id]?.[key]||[...heldPointers.values()].some(v=>v.id===id&&v.key===key);
   if(a.n===102&&a.flight&&i<2)keys1[i]=duo&&j?['UP','DOWN'][i]:['W','S'][i];
   let y=pressed?241:238,k=duo?'P'+(id+1)+' '+keys1[i]:keys1[i];
   if(!overlay){
    if(i===4)control(nx-1,233,w+2,53,()=>chooseAction('down',0,id),'down'+id);
    else control(nx-1,233,w+2,53,()=>{},'pad'+id+':'+key)
   }
   slab(nx,y+3,w,41,deep,5);slab(nx,y,w,41,ink,5);
   slab(nx+2,y+2,w-4,36,pressed?white:i===2&&!duo?pink:color,4);box(nx+6,y+3,w-12,2,white);
   txt(label,nx+w/2,y+8,1.5,ink,'center',false,w-6);
   txt(k,nx+w/2,y+25,1,ink,'center',false,w-6);nx+=w+4
  });
  if(desc){
   const span=width+x-nx;
   txt(duo?'P'+(id+1):'TIP',nx+span/2,245,1,color);
   txt(desc,nx+span/2,260,1.5,white,'center',false,span-6)
  }
 }
}
function plankScene(g){
 const a=g.a,s=a.slope;
 c.drawImage(sky('mint'),0,0);festive({theme:'mint'});snow(26);
 box(0,162,512,68,gradient(162,228,'#99e8ff','#45b9cf','#4661b0'));
 for(let i=0;i<46;i++){
  let x=mod(i*71+time*12,534)-15,y=166+mod(i*17,58);
  slab(x,y,6+i%17,2,i%3?'#e8feff99':'#506ebe73',1)
 }
 for(let j of [0,1]){
  let x=j?486:25;
  puff(x,182,30,12,ice,'#6385d7');puff(x,177,29,9,white,'#addffc');
  pine(x,175,1.45,'#345684','#489392','#dcfcff',true)
 }
 oval(256,218,57,6,'#323d9982');
 for(let j=0;j<62;j++){
  let h=round(6+j*.57);
  box(256-h,156+j,2*h,1,ink);box(259-h,156+j,2*h-6,1,'#a44959');box(259-h,156+j,h-3,1,'#ea7958')
 }
 slab(210,211,92,10,ink);slab(212,213,88,5,lemon);
 c.save();c.translate(256,156);c.rotate(Math.atan(s));
 slab(-191,0,382,18,ink,4);slab(-189,2,378,13,'#ad5a41',3);box(-188,2,376,7,'#ffb665');box(-187,2,374,3,'#ffea9b');
 for(let i=-177;i<183;i+=23){
  box(i,9,2,6,'#6a3a49');box(i+3,11,12,2,'#f98455');box(i+7,5,11,2,'#e9824b')
 }
 for(let x of [-182,182]){slab(x-4,-5,9,22,ink);box(x-2,-3,5,18,pink)}
 let b=a.ball;
 puff(b,-13,14,14,'#efffff','#6ca9e9','#424376');oval(b-4,-19,6,4,white);
 for(let i=0;i<6;i++){let z=i*Math.PI/3+b/14;box(b+cos(z)*9-1,-14+sin(z)*9,3,3,'#99d5ff')}
 c.restore();puff(256,166,10,10,'#ffc461','#bf524f');star(256,166,1);
 for(let p of g.players){
  let y=p.y+(a.fall?Math.min(220-p.y,(1.15-a.fall)**2*240):0);
  pet(p.h,p.x,y,1,p.facing,p.skin,time+p.id,abs(p.vx)>4,!!a.fall);
  pill(whoName(p),p.x,y-53,playerCol(p.id))
 }
 frame(153,41,206,33,deep);
 for(let j=0;j<3;j++)slab(162+j*63,64,61,5,'#59447e');
 slab(162,64,187*clamp(a.balanced/12,0,1),5,mint,1);
 slab(162,48,188,9,'#ff617f');box(178,48,156,9,'#ffb758');box(222,48,68,9,mint);
 box(255,46,2,13,ink);const pos=256+273*s;
 slab(pos-4,44,9,17,ink);slab(pos-2,46,5,13,white);
 if(a.danger>0){pill('TIPPING!',256,77,pink,0,1.5);box(223,93,66*a.danger/.94,2,pink)}
}
function targetArt(x,y,r){
 for(let [m,col] of [[1,ink],[.94,white],[.81,'#e93262'],[.63,white],[.48,'#e93262'],[.31,ink],[.26,'#ffc63d']]){
  let d=round(r*m);oval(x,y,d,d,col)
 }
 if(r>30){star(x,y,1);for(let j of [-1,1]){box(x-1,y+j*(r-4)-2,3,4,ink);box(x+j*(r-4)-2,y-1,4,3,ink)}}
}
function cannonScene(g){
 const a=g.a,f=a.flight,pilot=g.players.find(p=>p.id===a.pilot),q=g.players.find(p=>p.id===a.flyer);
 c.drawImage(sky('dawn'),0,0);snow(25);
 for(let i=0;i<2;i++){
  const x=i?348:-16;
  for(let j=0;j<11;j++){
   let h=40+17*sin(Math.PI*j/10),color=[pink,lemon,ice,mint][j%4];
   line(x+16*j,h,x+16*j+16,40+17*sin(Math.PI*(j+1)/10),ink,2);
   for(let k=0;k<12;k++)box(x+16*j+2+k*.5,h+2+k,12-k,1,color)
  }
 }
 box(0,207,512,22,'#774578');
 for(let i=0;i<23;i++)slab(i*23,208,21,21,i%2?'#d66589':'#ffe5cf');
 box(0,206,512,4,ink);box(0,221,512,8,'#ffe4c4');
 for(let j of [-1,1]){
  line(438,a.goalY+12,438+j*29,218,ink,7);line(440,a.goalY+12,440+j*29,218,'#bd6d43',3)
 }
 targetArt(438,a.goalY,46);
 if(a.lastHit!=null&&!a.hit){
  let y=clamp(a.lastHit,51,216);line(481,y,497,y,ink,3);
  for(let i=0;i<7;i++)box(477+i,y+1-i,1,1+i*2,ink);
  sparkle(496,y+1,lemon)
 }
 if(!f){
  for(let u=.26;u<.79;u+=.055){
   let {x,y}=shotPoint(a.aim,u);
   oval(x,y,3,3,ink);oval(x,y,2,2,u<.52?white:lemon)
  }
  pill('AIM '+Math.round(Math.atan2(a.aim+237,342)*180/Math.PI)+' DEG',120,78,white);
  pill('SHOT '+(a.shots+1),256,48,lemon)
 }else{
  for(let j=1;j<=12;j++){
   let u=f.u-j*.023;if(u<.12)break;
   const h=shotPoint(f.rise,u,f.trim);
   if(j%3)sparkle(h.x,h.y+sin(j*4)*4,j%2?white:lemon);
   else star(h.x,h.y,1)
  }
 }
 if(!f)pet(q.h,q.x,q.y,.95,1,q.skin,time,false,true);
 c.save();c.translate(96,186);c.rotate(-Math.atan2(a.aim+237,342));
 let kick=f?Math.max(0,9-(f.u-.17)*92):0;c.translate(-kick,0);
 puff(0,0,22,22,'#8356c4','#543989');slab(-2,-19,56,38,ink);box(-4,-16,57,32,'#6549af');box(-4,-14,57,15,'#9975e8');box(-4,-12,57,4,'#dbc2ff');
 for(let x of [5,39]){box(x,-16,5,32,'#ffa64f');box(x,-13,5,5,lemon)}
 slab(47,-22,13,44,ink,3);slab(49,-20,9,40,pink,2);box(50,-16,7,5,white);star(26,0,2);c.restore();
 slab(68,199,64,12,ink);box(70,201,60,6,'#e68041');
 for(let x of [78,119]){puff(x,210,12,12,'#c94e65','#8d3750');puff(x,210,6,6,lemon,'#fc9843')}
 if(f){pet(q.h,q.x,q.y,1,1,q.skin,time,false,true);if(a.hit)sparkle(467,a.goalY-22,lemon,2)}
 pet(pilot.h,38,221,1,1,pilot.skin);pill(whoName(pilot),36,165,playerCol(pilot.id));
 if(!f)pill(whoName(q)+' FLIES',172,103,playerCol(q.id));
 for(let p of g.players)if(p!==pilot&&p!==q){pet(p.h,p.x,220,.74,1,p.skin);pill(whoName(p),p.x,175,playerCol(p.id))}
}
function wrapped(x,y,k,open=false){
 const col=[pink,ice,mint,'#ff975d',lilac,lemon][k%6],ribbon=[lemon,pink,white,ice][k%4];
 if(!open){
  for(let d of [-1,1]){
   puff(x+d*6,y-33,7,5,ribbon,'#884970');box(x+d*6-2,y-35,4,2,ink)
  }
 }
 let h=open?12:30;
 slab(x-18,y-h,36,h,ink);box(x-16,y-h+2,32,h-4,col);
 for(let v=0;v<4;v++)box(x-14+v*8,y-7,3,3,'#ffffffac');
 box(x-4,y-h+1,8,h-3,ribbon);box(x-2,y-h+1,2,h-3,white);
 if(open){slab(x-20,y-h-1,40,6,ink);box(x-18,y-h,36,2,'#683e6d');return}
 slab(x-21,y-31,42,10,ink);box(x-19,y-29,38,6,col);box(x-4,y-29,8,6,ribbon);box(x-17,y-28,10,1,white);
 slab(x-10,y-20,21,15,ink);txt(k+1,x,y-16,1,white)
}
function seekScene(g){
 const a=g.a,ps=g.players,s=ps.find(p=>p.id===a.seeker),duo=mode==='duo';
 const local=duo?ps.find(q=>q!==s):ps.find(q=>q.id===myID());
 c.drawImage(lodgeArt(),0,0);
 if(a.phase==='ready'||a.phase==='hide'&&(!local||local===s||local.spot>=0)){
  box(0,38,512,191,'#251835be');
  for(let i of [0,1]){
   for(let j=0;j<7;j++){
    let x=i?512-j*10:j*10;
    slab(x-8,38,16,186-6*j,ink,5);slab(x-7,38,14,184-6*j,j%2?'#af3873':'#d6486b',4);box(x-6,39,3,173-6*j,'#ec6c7f');box(x-6,212-j*6,12,4,lemon)
   }
  }
  pet(s.h,256,115,1.75,1,s.skin);
  if(a.phase==='ready'){
   txt('30 SECONDS TO FIND '+(ps.length===2?'A FRIEND':'EVERYONE'),256,128,1.5,white,'center',true);
   if(duo||s.id===myID())button('START SEARCH',159,154,194,38,()=>chooseAction('ready',0,s.id),'mint',1.5,'play');
   else txt('WAITING FOR '+whoName(s),256,165,1.5,lemon);
   txt('JUMP ON THE SHELVES. SEARCH BY EACH GIFT.',256,207,1,ice)
  }else txt(local===s?'WAIT FOR YOUR FRIENDS TO HIDE':'YOU ARE HIDDEN!',256,139,1.5,lemon);
  return
 }
 box(0,38,512,191,'#30204360');
 const hiding=a.phase==='hide',reveal=a.phase==='reveal';
 if(hiding)pill(whoName(local)+'  PICK A SECRET GIFT',256,45,lemon,255,1.5);
 else{
  pill('ROUND '+(a.turn+1)+' / '+a.rounds.length,76,46,white);
  pill(reveal?'HERE THEY ARE!':'JUMP TO A GIFT AND SEARCH',256,45,lemon,222,1.5);
  pill(s.cool?'WAIT '+s.cool.toFixed(1)+'S':'READY',438,46,s.cool?pink:mint)
 }
 for(let b of a.platforms){
  slab(b.x,b.y,b.w,11,ink);box(b.x+2,b.y+2,b.w-4,6,'#ce7556');box(b.x+2,b.y+2,b.w-4,2,'#ffde93');
  for(let i=0;i<3;i++)box(b.x+10+i*24,b.y+5,2,2,ink)
 }
 box(0,F,512,7,'#ffcf98');box(0,F+3,512,3,'#ad5b50');
 for(let k=0;k<12;k++){
  let x=seekX(k),y=seekY(k),open=a.opened.includes(k),hint=a.peek>0&&a.wiggle===k&&!open;
  let active=hiding?local.cursor===k:!open&&abs(x-s.x)<=35&&abs(y-s.y)<9;
  if(active){slab(x-26,y-45,52,45,lemon,5);slab(x-24,y-43,48,42,ink,4)}
  wrapped(x+(hint?3*sin(time*22):0),y,k,open);
  if(hint){sparkle(x-22,y-33,lemon,2);sparkle(x+24,y-16,ice)}
  if(hiding)control(x-38,y-43,76,47,()=>chooseAction('hide',k,local.id),'gift'+k);
  let shown=ps.filter(p=>p.spot===k&&(p.found||reveal));
  shown.forEach((p,j)=>pet(p.h,x+(j-(shown.length-1)/2)*12,y-4,.8,1,p.skin));
  if(shown.length)heart(x+23,y-30,shown[0].found?mint:pink)
 }
 if(!hiding){
  oval(s.x,s.y,14,2,'#21193899');pet(s.h,s.x,s.y,1,s.facing,s.skin,time,abs(s.vx)>5,!s.support);
  let lx=s.x+15*s.facing,ly=s.y-11;
  line(lx,ly,lx+5*s.facing,ly-5,ink,3);puff(lx+6*s.facing,ly-6,6,6,ice,'#4e93d4');
  if(!reveal)box(0,225,W*a.huntTicks/2700,4,a.huntTicks<900?pink:mint)
 }
}
function starScene(g){
 const a=g.a;
 c.drawImage(sky('night'),0,0);box(0,39,512,190,'#1c13439a');snow(19);
 a.boards.forEach((b,side)=>{
  const x=17+side*318,team=g.players.filter(p=>p.side===side);
  let player=mode==='duo'?team[0]:team.find(p=>p.id===myID());
  let color=playerCol(team[0]?.id||0),done=b.mask===litAll;
  let names=team.map(whoName).join(' + ');
  pill(done?names+'   LOCKED!':names,x+80,43,done?mint:color,162,1.5);
  frame(x-4,68,168,162,'#291f4e',done?mint:color);
  for(let k=0;k<25;k++){
   let pos=starPos(side,k),u=pos.x,v=pos.y,lit=!!(b.mask&(1<<k)),here=team.filter(p=>p.cell===k);
   const plus=player&&!done&&(crosses[player.cell]&(1<<k));
   slab(u-14,v-14,29,29,lit?'#e68241':'#474079',3);
   slab(u-14,v-14,29,26,lit?'#ffd86a':'#61568d',3);
   box(u-11,v-13,23,2,lit?'#fff3ac':'#796ca9');
   star(u,v-1,2,lit);
   if(plus)for(let r of [-1,1])for(let t of [-1,1])box(u+r*11-1,v+t*11-1,3,3,white);
   if(!done&&player)control(u-15,v-15,31,31,()=>chooseAction('tile',25*side+k,player.id),'tile'+side+'-'+k);
   if(here.length&&!done){
    here.forEach((p,i)=>{
     pet(p.h,u+(i-(here.length-1)/2)*7,v+10,.67,1,p.skin);
     box(u-11+floor(i*22/here.length),v+10,Math.ceil(22/here.length),3,playerCol(p.id))
    })
   }
   if(b.clue===k){slab(u-9,v-10,18,20,ink);txt('!',u,v-7,2,mint);sparkle(u+10,v-10,mint)}
  }
 });
 frame(190,44,132,65,'#362858','#ad80dd');
 let left=Math.ceil(a.swapTicks/90);
 txt(a.showSwap?'SWAPPED!':'SWAP IN',256,54,1.5,ice);
 txt(left+'S',256,73,3.5,left<=5?pink:lemon,'center',true);
 box(198,101,116,3,deep);box(198,101,116*a.swapTicks/2700,3,left<=5?pink:mint);
 txt('FLIP A PLUS',256,119,1.5,white,'center',true);
 for(let i=0;i<9;i++)if(i%3===1||floor(i/3)===1){
  const x=247+i%3*9,y=141+floor(i/3)*9;slab(x-4,y-4,8,8,i===4?pink:lemon,1)
 }
 txt('LIGHT EVERY STAR',256,172,1,white,'center',true);
 a.boards.forEach((b,i)=>{
  let ready=!b.wait&&b.mask!==litAll;
  button(b.mask===litAll?'DONE':b.clue!==-1?'SEE !':b.wait?Math.ceil(b.wait)+'S':(i?'R CLUE':'L CLUE'),191+i*67,188,63,31,()=>chooseAction('clue',i),ready?'mint':'gray',1.25,'','clue'+i)
 })
}
