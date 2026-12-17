function ledge(o,a){
 let {x,y,w}=o,candy=a.theme==='candy',top=candy?'#fff4d8':'#edf9ff',rim=candy?'#ff8eb0':'#88cdff';
 slab(x-1,y-1,w+2,17,ink,3);slab(x+1,y+1,w-2,13,candy?'#c84c82':'#4d6399',2);
 for(let i=3;i<w-8;i+=10){
  box(x+i,y+6,6,6,candy?'#fa7a93':'#838ce3');box(x+i,y+10,3,2,candy?'#ffe496':'#b7bafa');
  let len=round(6+sin(i)*3);if(i%4===1){box(x+i,y+14,4,len,ink);box(x+i+1,y+13,2,len-1,rim)}
 }
 slab(x,y,w,8,rim,2);slab(x,y,w,5,top,2);
 for(let i=5;i<w-8;i+=17)slab(x+i,y+2,6,5,top,1);
 if(o.travel){for(let r of [1,-1])for(let j=0;j<3;j++)box(x+w/2-1-j,y+10+r*(3-j),j*2+1,1,white)}
}
function gift(x,y,z=1){
 sprite(['..oo..oo..','.oyyoyyyo.','..oyyyyo..','oooooooooo','opppyypppo','orrryyrrro','.oryyypro.','.opryypro.','.opryypro.','.orpyyrro.','.oooooooo.'],{o:ink,p:'#ff97aa',r:'#f0466a',y:lemon},x-5*z,y-11*z,z)
}
function exitDoor(a){
 const x=EXIT,y=F,open=a.open,rdy=unlocked(a);
 slab(x-22,y-52,44,53,ink,6);slab(x-20,y-50,40,50,open?'#4cd8b0':'#635281',5);
 slab(x-17,y-47,34,47,deep,3);
 if(open){
  box(x-15,y-42,30,42,gradient(y-42,y,'#4f89cb','#74f3e3',white));
  for(let i=0;i<7;i++)sparkle(x+sin(i*5)*12,y-4-mod(i*6+time*12,36),white)
 }else{
  for(let j=-2;j<3;j++){box(x+j*6-2,y-41,5,40,'#896483');box(x+j*6-2,y-38,1,36,'#ac829e')}
  box(x-16,y-19,32,7,ink);box(x-16,y-18,32,4,'#b9bfd5');
  slab(x-6,y-29,12,16,ink);slab(x-4,y-27,8,8,lemon);box(x-2,y-25,4,6,ink);
  slab(x-8,y-22,16,12,ink);slab(x-6,y-20,12,8,rdy?mint:lemon,1);box(x-1,y-18,3,4,ink)
 }
 slab(x-21,y-55,42,16,ink,3);txt('EXIT',x,y-51,1,open||rdy?mint:white);
 if(rdy&&!open)pointer(x,y-66,lemon)
}
function pointer(x,y,col){y+=round(sin(time*5)*2);for(let i=0;i<6;i++){box(x-6+i,y+i,13-2*i,1,ink);if(i>0&&i<5)box(x-5+i,y+i,11-i*2,1,col)}}
function objects(g){
 let a=g.a;
 c.drawImage(a.k===4?shop():sky(a.theme),0,0);
 festive(a);if(a.k!==4)snow(38);
 if(a.k===4){
  for(let z of a.zones){
   box(z.x,144,z.w,78,z.color+'85');box(z.x,144,z.w,3,z.color);
   for(let j=0;j<z.w-12;j+=16)box(z.x+j,147,3,75,'#ffffff19');
   box(z.x,218,z.w,5,z.color);
   let x=z.bucket;
   slab(x-9,204,18,19,ink);box(x-7,206,14,14,white);box(x-7,210,14,8,z.color);box(x-9,204,18,5,ink);box(x-8,205,16,3,z.color);box(x+3,206,3,8,z.color);
   if(z.got){star(x,194)}else pointer(x,191,z.color)
  }
  let x=round(a.clerk),y=F;
  for(let j=0;j<71;j++)box(x-8-j*.47,y-71+j,16+j*.94,1,'#fff39661');
  for(let r of [-1,1]){
   let yy=y+round(r*sin(g.age*12)*2);box(x+r*5-3,y-26,7,24,ink);slab(x+r*5-5,yy-5,10,5,deep);
   slab(x+r*12-3,y-39,7,17,ink);box(x+r*12-2,y-35,5,10,'#ffbc91')
  }
  slab(x-12,y-46,25,28,ink);box(x-10,y-45,21,24,'#286ace');box(x-1,y-45,2,24,'#8bdfff');box(x+3,y-38,6,5,lemon);
  slab(x-11,y-64,23,22,ink,4);slab(x-9,y-62,19,18,'#ffbd8e',3);slab(x-11,y-68,23,10,ink);
  box(x-10,y-66,21,6,'#327bec');box(x-10+a.face*6,y-62,20,4,ink);
  for(let i of [-1,1]){box(x+i*5-2+a.face*2,y-55,4,5,ink);box(x+i*5-2+a.face*2,y-55,1,1,white)}
  box(x-2+a.face*2,y-48,6,2,ink)
 }
 if(a.k===5){
  for(let i=0;i<15;i++)for(let j=0;j<2;j++)box(448+j*5,F-5*(i+1),5,5,(j+i)%2?ink:white);
  frame(202,69,108,36);for(let i=0;i<3;i++){
   let lit=['STOP','WAIT','GO'][i]===a.light;
   puff(225+i*31,87,10,10,lit?['#ff597a',lemon,mint][i]:'#5e5278',ink)
  }
  txt(unlocked(a)?'SAFE':a.light,256,111,2,unlocked(a)||a.light==='GO'?mint:a.light==='WAIT'?lemon:'#ffbcc2','center',true);
  box(212,131,88,5,ink);box(213,132,86*clamp(a.remaining/(a.light==='GO'?1.58-a.d*.072:a.light==='STOP'?1.15:.62),0,1),3,white)
 }
 if(a.special)specialBack(g);
 if(a.special!==30)exitDoor(a);
 if(a.stack){
  const x=a.stack;
  for(let j of [-1,1]){box(x+21*j-3,F-3,7,3,lemon);box(x+21*j,F-7,2,6,ink)}
  if(!(a.room?a.key:a.pads[0].on)&&!g.players.some(p=>abs(p.x-x)<20)){slab(x-30,162,60,14,ink);txt('STACK',x,166,1,lemon);pointer(x,181,lemon)}
 }
 for(let o of a.platforms){
  if(a.bridge&&a.platforms.indexOf(o)>=a.crossed&&!a.reveal&&!a.open&&!g.players.some(p=>abs(p.y-o.y)<2&&p.x>o.x-7&&p.x<o.x+o.w+7)){
   sparkle(o.x+o.w/2,o.y,'#d6e3ff9c');continue
  }
  ledge(o,a)
 }
 if(a.hold){
  let x=a.hold.x;
  slab(x-20,F-8,40,9,ink);slab(x-18,F-6,36,5,a.hold.on?mint:'#53bfff');
  if(!a.hold.on){slab(x-17,F-30,34,14,ink);txt('HOLD',x,F-27,1,ice);pointer(x,F-17,ice)}
 }
 for(let x of a.bumps){
  puff(x,F-4,13,9,'#fa729d','#c44881');box(x-6,F-8,3,3,ink);box(x+4,F-8,3,3,ink);box(x-2,F-5,4,2,ink)
 }
 for(let x of a.springs){
  for(let i=0;i<3;i++){line(x-9,F-11+i*4,x+8,F-13+i*4,ink,3);line(x-8,F-10+i*4,x+7,F-12+i*4,white)}
  slab(x-15,F-16,30,8,ink);box(x-13,F-14,26,4,pink);box(x-10,F-14,7,1,white);pointer(x,F-27,pink)
 }
 for(let sw of a.pads){
  if(a.room&&!a.key)continue;
  let {x,y,on}=sw;
  if(sw.kind==='plate'){
   slab(x-20,y-5,40,6,ink);for(let j=0;j<6;j++)box(x-18+j*6,y-4,4,4,on?mint:lemon);
   if(!on){for(let j=0;j<5;j++){box(x-13,y-29+j*5,2,3,white);box(x+11,y-29+j*5,2,3,white);box(x-13+j*5,y-29,3,2,white)}pointer(x,y-42,lemon)}
  }else{
   let u=on?6:12;slab(x-11,y-u,22,u,ink,3);slab(x-9,y-u+2,18,u-2,on?mint:'#ff365d');box(x-7,y-u+2,12,2,'#ffcece');slab(x-15,y-5,30,6,ink,1);box(x-13,y-4,26,2,'#9693b8');
   if(!on)pointer(x,y-21,lemon)
  }
 }
 for(let b of a.boxes){
  let x=b.x-14,y=F-28;slab(x-1,y,30,29,ink);box(x+1,y+2,26,25,b.lock?mint:'#e7994d');box(x+4,y+4,20,20,b.lock?'#3caa97':'#a55740');
  for(let j of [0,1])line(x+3,y+3+j*18,x+21,y+21-j*18,b.lock?mint:'#ffc572',4);
  for(let j of [2,24])for(let k of [2,24])box(x+j,y+k,2,2,ink)
 }
 if(a.lamps.length){
  if(a.alternate&&a.lastRing>=0&&!unlocked(a)){slab(178,114,156,16,ink);txt('P'+(a.lastRing+1)+' RANG. FRIEND NEXT!',256,118,1,lemon)}
  frame(256-a.tune.length*15-7,70,a.tune.length*30+14,38);
  a.tune.forEach((v,i)=>{let x=256+(i-(a.tune.length-1)/2)*30;slab(x-11,77,22,22,i<a.done?'#796c98':paintColors[v]);txt(v+1,x,81,2,ink);if(i===a.done)pointer(x,66,lemon)});
  a.lamps.forEach((v,i)=>{let x=v.x;puff(x,F-14,13,15,paintColors[i],ink);slab(x-17,F-9,34,9,ink);box(x-15,F-7,30,5,paintColors[i]);txt(i+1,x,F-23,1.5,ink)})
 }
 if((a.pop||a.bonus)&&!unlocked(a))for(let d of a.drops)if(d.wait<=0){gift(d.x,d.y-2+sin(time*5),2);sparkle(d.x-10,d.y-24,lemon)}
 for(let s of a.stars)if(!s.taken){let y=s.y+sin(time*4+s.x)*2;star(s.x,y,1.5);if(sin(time*4+s.x)>.02)sparkle(s.x+9,y-5,white)}
 box(0,F,512,66,gradient(F,288,'#726caa','#40346c','#29214c'));
 for(let i=0;i<64;i++){let h=8+round(sin(i*4)*3);box(i*8,F,8,h+3,'#3c3967');box(i*8,F,8,h+1,'#9d9ee0');box(i*8,F,8,h-2,'#c5d8ff')}
 box(0,F,512,5,'#fff9fc');
 for(let j=0;j<3;j++)for(let i=0;i<20;i++)slab(i*31-13*(j%2),237+j*18,28,15,'#b7b4fd17',2)
}
function renderPet(p,g){
 if(p.dead>0){sparkle(p.x,194+sin(time*4)*4,lemon,2);return}
 let a=g.a,x=p.x+(p.dx||0),y=p.y+(p.dy||0),d=p.facing;
 let hidden=a.k===4&&a.zones.some(z=>p.x>=z.x&&p.x<z.x+z.w&&p.paint===z.color);
 if(p.support)oval(x,y+1,14,2,'#34204e5c');
 c.save();
 if(hidden)c.globalAlpha=.57;
 else if(p.immune>0&&sin(p.immune*22)>0)c.globalAlpha=.65;
 pet(p.h,x,y,1,d,p.skin,time+p.id,abs(p.vx)>5,!p.support,p.stun>0,p.paint);
 c.restore();
 if(a.duel&&!a.pop&&!unlocked(a)){
  c.save();c.translate(round(x)+d*10,round(y)-8);c.scale(d,1);c.rotate(p.swing>0?1.2*sin(p.swing/.24*Math.PI):.2);
  if(a.k===8){
   sprite(['...o...','..owo..','..owo..','..owo..','..owo..','..owo..','..owo..','ooyo yoo'.replace(' ',''),'..opo..','..oyo..'],{o:ink,w:ice,y:lemon,p:pink},-3,-18,2)
  }else{
   sprite(['.oooo.','orrrro','owworo','oroowo','ooo.ro','....wo','....ro','....wo','....ro','....oo'],{o:ink,r:'#ff3453',w:white},-5,-18,2)
  }
  c.restore()
 }
 if(p.carry)gift(x+d*13,y-10,1.5);
 if(p.id!==a.it&&(p.talkTime>0||g.players.length>1||hidden)&&!g.players.some(q=>q!==p&&abs(q.x-x)<22&&q.y<y-16&&q.y>y-59)){
  let tag=p.talkTime>0?p.talk:hidden?'HIDDEN':p.bot?'PAL':p.id===myID()&&mode!=='duo'?'YOU':'P'+(p.id+1);
  let col=playerCol(p.id),w=tw(tag)+7,yy=Math.max(41,y-(p.h===7||p.h===1||p.h===2||p.h>=8||p.skin?52:44)),xx=clamp(x,w/2+1,W-w/2-1);
  slab(xx-w/2,yy,w,12,ink);txt(tag,xx,yy+2,1,col);box(xx-1,yy+12,3,2,ink)
 }
}
function playerCol(id){return [lemon,ice,pink,mint,lilac,'#ffb681','#ddff91','#ffa5f0',white][id]}
function hud(g){
 let a=g.a;
 frame(6,5,116,31);txt(a.n+'. '+a.title,64,10,1,white,'center',false,105);
 for(let i=0;i<3;i++)star(49+i*15,27,1,i<a.stars.filter(s=>s.taken).length);
 let top=a.open?'EXIT OPEN! RUN TO THE DOOR':unlocked(a)?'TAP USE AT THE EXIT TO UNLOCK IT':a.goal;
 if(a.special&&!a.open&&!unlocked(a))top=specialGoal(g);
 if(a.finishers&&!unlocked(a))top=a.done+'/'+a.finishers+'  EVERYONE CROSS ON GREEN';
 if(a.duel&&!unlocked(a))top=a.k===8?Math.ceil(a.limit-a.active)+'S  '+a.goal:a.done+'/'+a.need+'  '+a.goal;
 frame(127,5,307,31);txt(top,280,15,1.5,a.open?mint:lemon,'center',false,292);
 iconBtn('help',439,5,()=>pause('hint'),'blue');iconBtn('pause',474,5,()=>pause('pause'),'lilac');
 if(a.duel){let w=g.players.length*48;g.players.forEach((p,i)=>{let x=256-w/2+i*48;slab(x,41,46,16,ink);txt((p.bot?'PAL':'P'+(p.id+1))+' '+p.points,x+23,45,1,playerCol(p.id))})}
 if(g.ready>0){let s=String(Math.ceil(g.ready));frame(225,83,62,53);txt(s,256,93,5,lemon)}
}
function useLabel(p,a){
 if(a.special&&!a.open&&!unlocked(a))return specialLabel(a,p);
 if(a.bonus&&p?.carry&&!unlocked(a)&&!a.pads.some(sw=>near(p,sw,23,14)))return 'POP';
 return a.open?'WAVE':unlocked(a)?'USE':a.pop?p?.carry?'POP':'GRAB':a.k===8?'SWING':a.k===6?'BONK':a.k===7?'RING':a.k===4?'PAINT':'USE'}
function controls(g){
 let duo=mode==='duo';
 for(let j=0;j<(duo?2:1);j++){
  let id=duo?j:myID(),p=g.players.find(q=>q.id===id),input=inputs[id]||{};
  let keys1=duo?(j?['LEFT','RIGHT','ENTER','UP']:['A','D','F','W']):['A','D','E','SPACE'];
  let pos=duo?[8+j*258,66+j*258,129+j*258,187+j*258]:[9,74,377,442];
  for(let i=0;i<4;i++){
   let x=pos[i],w=duo?51:60,key=['left','right','use','jump'][i],on=input[key]||[...heldPointers.values()].some(v=>v.id===id&&v.key===key);
   if(!overlay)control(x-3,230,w+6,57,()=>{},'pad'+id+':'+key);
   let y=on?241:238,co=duo?playerCol(j):i===2?pink:i===3?lemon:ice;
   slab(x,y+3,w,40,deep,6);slab(x,y,w,40,ink,6);slab(x+2,y+2,w-4,36,on?white:co,4);box(x+5,y+2,w-10,2,white);
   if(i<2)symbol(i?'next':'prev',x+w/2,y+15,ink);
   else txt(i===2?useLabel(p,g.a):'JUMP',x+w/2,y+10,1.5,ink,'center',false,w-6);
   txt(duo?'P'+(j+1)+' '+keys1[i]:keys1[i],x+w/2,y+26,1,ink,'center',false,w-6)
  }
 }
 if(!duo){
  let p=g.players.find(v=>v.id===myID()),a=g.a;
  let hint=a.open?'RUN RIGHT TO FINISH':unlocked(a)?'USE THE DOOR LATCH':a.pop?p?.carry?'TAP POP NEAR A PAL':'WALK OVER A GIFT':a.k===1?'LAND ON A HEAD. JUMP AGAIN.':a.k===2?'WALK INTO A BOX TO PUSH':a.k===4?'USE PAINT AT EACH BUCKET':a.k===7?'TAP RING AT A BELL':a.duel?'GET CLOSE TO TAG A FRIEND':a.k===5?'RELEASE BEFORE RED':'TAP USE ON THE RED BUTTON';
  if(!a.open&&!unlocked(a)&&a.special)hint=specialTip(g,p);
  if(!a.open&&!unlocked(a)&&a.hold)hint=a.hold.on?'BLUE IS ON. TAP RED!':'ONE PAL MUST HOLD BLUE';
  if(useLabel(p,a)==='POP')hint='POP A GIFT IN A PAL’S FACE!'.replace('’',"'");
  txt(hint,256,248,1.5,white,'center',true,222);
  txt('LEVEL '+(g.level+1)+' / 104',256,267,1,ice)
 }
}
function displayGame(g){
 if(g.a.buddy){buddyDisplay(g);return}
 if(g.a.ask){
  guessBoard(g);
  if(g.won)result(g);else if(overlay)dialog(g);
  return
 }
 objects(g);
 hiddenElf(g);
 for(let p of g.players)renderPet(p,g);
 for(let s of g.shots)gift(s.x,s.y+8,1.5);
 if(g.a.special)specialFront(g);
 hud(g);if(!g.a.special)banner(g);controls(g);chatButtons(g);
 const id=safePlayer(g);
 if(id!==modalOwner){modalOwner=id;loose();if(id>=0)inputs[id].jump=inputs[id].use=false}
 if(g.won)result(g);
 else if(overlay)dialog(g);
 else if(id>=0)keypad(g,id)
}
function particles(){
 for(let f of fx)if(f.bounce&&!reduced){
  let u=1-f.t/.45;
  c.save();c.translate(round(f.x),round(f.y-35*sin(u*Math.PI)));c.rotate(sin(u*7)*.36);c.globalAlpha=clamp(2-u*2,0,1);
  pet(f.who.h,0,15,1+.42*sin(Math.PI*u),f.who.dir,f.who.skin,time,false,true,true);c.restore()
 }
 for(let p of spark)if(p.y<285&&(!reduced||!p.big)){
  if(p.glint)sparkle(p.x,p.y,p.col);else box(p.x,p.y,p.big?3:2,p.big?2+sin(p.y)*2:2,p.col)
 }
 for(let f of fx){if(!f.label)continue;let w=tw(f.label,1.5)+8,x=clamp(f.x,w/2,512-w/2),y=Math.max(40,f.y-(1-f.t)*26-(f.who?52:0));slab(x-w/2,y-13,w,17,ink);txt(f.label,x,y-10,1.5,f.color)}
}
