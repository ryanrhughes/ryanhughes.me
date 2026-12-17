// Ten packs of ten. Every room is open from the start. The layout recipe is deterministic.
const chapters=['SNOW DAY','SUGAR RUSH','STARLIGHT','MINT VALLEY','PEACH PEAKS','FROST FAIR','LUNAR LAKE','JELLY JAM','GLOW GARDEN','MIDNIGHT MIX'];
const titles=[
'FIRST STEPS|HEADS UP|SPECIAL DELIVERY|POP PRESENTS|AISLE TROUBLE|RED LIGHT|CANE CHAOS|COPY CAT|SWORD PARTY|SPRING BREAK',
'SUGAR STEPS|STACK ATTACK|PUSH POP|FIZZY FACES|PAINT SALE|CANDY CROSSING|CANE LANE|GUMDROP BEAT|SUGAR DUEL|JELLY JUMPS',
'MOON WALK|STAR TOWER|NIGHT SHIFT|SPARKLE BURST|CLOSING TIME|STAR SIGNAL|MIDNIGHT MINT|LIGHT SHOW|MOON DUEL|LUNAR LAUNCH',
'MINT HOP|PUPPY PILE|FRESH FREIGHT|MINT SPLASH|CLEANUP CREW|STOP AND HOP|PEPPERMINTS|ECHO VALLEY|MINT MATCH|LEAF LEAP',
'PEACH PATH|REACH A PEACH|FRUIT CRATE|PIT PARTY|PRODUCE AISLE|SUNSET STOP|SWEET SWING|PEACH CHORD|PIT DUEL|PIT STOP',
'COLD FEET|SNOW STACK|ICE BOX|SNOW POP|FREEZER AISLE|FLASH FREEZE|FROST FIGHT|ICE BELLS|FROSTY FOILS|SKY FAIR',
'LAKE SKIP|TIDAL TOWER|MOON MAIL|BUBBLE WRAP|AFTER HOURS|LAKE LIGHTS|CANES AHOY|ECHO LAKE|LUNAR CLASH|TIDAL BOUNCE',
'JELLY JOG|JAM STACK|TOAST EXPRESS|JAM BURST|JELLY AISLE|JIGGLE STOP|CANDY CRUSHERS|JAM SESSION|JELLY JOUST|JELLY ROCKET',
'GLOW UP|FLOWER TOWER|SEED BOX|PETAL POP|PLANT SHOP|BLOOM GO|CANE GARDEN|FIREFLY SONG|GLOW DUEL|LEAP FROG',
'LAST STEPS|TOP OF THE WORLD|EXPRESS MAIL|CONFETTI CLUB|FINAL SALE|LAST LIGHT|MINT MAYHEM|ENCORE|GRAND DUEL|TINY TROUBLE'
].flatMap(s=>s.split('|'));
const F=222, EXIT=482, paintColors=['#42d6ce','#ff77ac','#ffc450','#b69aff'];
function makeLevel(index){
 if(index>=100)return buddyLevel(index);
 const k=index%10,d=floor(index/10),n=index+1;
 let a={index,k,d,n,title:titles[index],theme:['dawn','candy','night','mint','dawn','snow','night','candy','mint','night'][d],platforms:[],stars:[],pads:[],zones:[],bumps:[],springs:[],boxes:[],drops:[],lamps:[],open:false,need:0,done:0,duel:[3,6,8].includes(k),pop:k===3,active:0};
 const ledge=(x,y,w=66,travel=0,phase=0)=>a.platforms.push({x,y,base:y,w,travel,phase});
 const stars=(...p)=>a.stars=p.map(([x,y])=>({x,y,taken:false}));
 const pad=(x,y=F,kind='button')=>a.pads.push({x,y,kind,on:false});
 const bump=x=>a.bumps.push(x);
 const variation=[0,12,-9,21,-15,10,-5,15,-10,8][d];
 if(k===0){
  a.goal='PRESS THE SWITCH. FIND THE EXIT!';
  a.hint=['JUMP UP TO THE RED BUTTON.','STAND ON IT AND TAP USE.','RUN INTO THE OPEN DOOR ON THE RIGHT.'];
  if(d===0){
   ledge(114,177,75);ledge(214,138,91);ledge(345,173,66);
   pad(258,138);stars([151,151],[261,104],[381,148]);
  }else{
   const x=97+variation,y=180-d%4*3;
   ledge(x,y,66);ledge(x+89,y-39,62,5+d);ledge(x+185,y-55,67,0);ledge(384,174,62,d);
   pad(x+215,y-55);if(d>=3)pad(x+21,y);if(d>=7)pad(412,174);
   bump(x+86);if(d>4)bump(367);stars([x+33,y-34],[x+121,y-70],[411,130])
  }
 }else if(k===1){
  let x=225+variation*3,y=143-Math.min(d,4);
  a.stack=x;a.goal='JUMP ON A FRIEND TO REACH THE SWITCH';
  a.hint=['JUMP AND LAND ON A FRIEND AT THE PAWS.','JUMP AGAIN FROM THEIR HEAD TO THE SHELF.','TAP USE AT THE SWITCH. ONE PET CAN EXIT.'];
  ledge(x-27,y,104);pad(x+30,y);stars([x-61,181],[x+38,103],[418,174]);
  if(d>1){ledge(381,175,57,d);pad(411,175)}
  if(d>3)bump(105);if(d>6)bump(366);
  if(d>=5){ledge(52,176,50);pad(74,176)}
 }else if(k===2){
  a.goal='PUSH THE BOX ONTO THE STRIPED PAD';
  a.hint=['WALK AGAINST A BOX TO PUSH IT.','JUMP OVER IT TO PUSH FROM THE OTHER SIDE.','MATCH EACH BOX TO A STRIPED PAD.'];
  let two=d>1,offset=variation*2;
  let x=two?100+variation:150+offset,end=two?188+variation:337-offset;
  a.boxes.push({x,y:F,lock:false});pad(end,F,'plate');
  if(two){a.boxes.push({x:d%2?409:349,y:F,lock:false});pad(d%2?312:408,F,'plate')}
  ledge(two?190:202,170,two?58:92,d>3?9:0);stars([124,172],[two?220:249,136],[382,170]);
  if(d>4){pad(220,170);a.goal='PARK BOTH BOXES AND HIT THE SWITCH'}
  else if(two)a.goal='PARK BOTH BOXES ON THE STRIPES';
 }else if(a.duel){
  const gift=k===3,sword=k===8;
  a.need=sword?0:3+floor(d*.56);a.limit=sword?25+floor(d/3)*5:0;
  a.goal=gift?'GRAB A GIFT AND TAP POP!':sword?'MOST TAGS WINS! TAP SWING.':'BONK FRIENDS WITH YOUR CANDY CANE';
  a.hint=gift?['WALK OVER A WRAPPED PRESENT.','GET CLOSE TO A FRIEND AND TAP POP.','THE BOX CHASES THEM AND BURSTS!']:sword?['TAP SWING WHEN A FRIEND IS CLOSE.','THE MOST TAGS WHEN TIME RUNS OUT WINS.','EVERYONE RESPAWNS. OPEN THE EXIT AFTER.']:['STAND CLOSE TO A FRIEND AND TAP BONK.','YOU BOTH RESPAWN AND KEEP YOUR POINTS.','FILL THE TEAM METER TO OPEN THE EXIT.'];
  let x=85+variation,y=175-d%3*5;
  ledge(x,y,75,d>4?9:0);ledge(348-variation,y,75,d>4?9:0,3);
  if(k!==3||d>0)ledge(215,131+d%3*7,82,d>1?11:0);
  if(d>3)a.springs.push(190,322);
  for(let drop of [99,255,404])a.drops.push({x:drop,y:F,wait:0});
  stars([x+28,y-26],[256,k===3&&!d?169:107+d%3*7],[386-variation,y-26]);
 }else if(k===4){
  let count=d<3?2:d<8?3:4,width=410/count;
  a.goal='MATCH THE WALL TO HIDE FROM THE CLERK';
  a.hint=['TAP PAINT AS YOU STAND AT EACH BUCKET.','MATCH THE WALL INSIDE THE YELLOW BEAM.','USE EVERY COLOR TO SLIP OUT OF THE STORE.'];
  for(let j=0;j<count;j++){
   let x=55+width*j;
   a.zones.push({x,w:width,color:paintColors[(j+d)%4],got:false,bucket:x+10+d%3*3});
   if(d>0&&j>0)bump(x-34);
  }
  stars([141,173],[266,175],[404,173]);
  a.clerk=360;a.face=-1;
 }else if(k===5){
  a.goal='MOVE ON GREEN. FREEZE ON RED!';
  a.hint=['WATCH THE LIGHT AND THE COUNTDOWN.','STOP BEFORE RED. RELEASE THE MOVE BUTTON.','CROSS THE FINISH LINE TO OPEN THE EXIT.'];
  a.traffic=0;a.light='GO';a.remaining=2;
  stars([104,176],[259,176],[408,176]);
  if(d>0)bump(156+variation);if(d>2)bump(317-variation);if(d>6)bump(395);
 }else if(k===7){
  let len=3+floor(d/2),seq=[0,2,1,0,1,2,0,2,1,2,0];
  a.tune=range(len).map(j=>(seq[(j+d)%seq.length]+d)%3);
  a.goal='PLAY THE NOTES IN THE ORDER ABOVE';
  a.hint=['READ THE NUMBERED NOTES FROM LEFT TO RIGHT.','STAND AT A MATCHING BELL AND TAP RING.','A WRONG NOTE ONLY COSTS ONE STEP.'];
  for(let j=0;j<3;j++)a.lamps.push({x:118+j*132,y:F,number:j});
  if(d>2)bump(185);if(d>5)bump(316);stars([119,162],[251,162],[382,162])
 }else{
  a.goal='BOUNCE UP TO THE HIGH SWITCH';
  a.hint=['WALK ONTO THE PINK SPRING.','STEER AS YOU FLY. LAND ON THE HIGH SHELF.','USE ALL THE SWITCHES. THEN RUN TO THE EXIT.'];
  let x=138+variation,y=115-d%4*3;
  a.springs.push(x,377-variation);ledge(x+26,y,69,d>1?7:0);ledge(282-variation,y,70,d>2?8:0,3);
  pad(x+62,y);if(d>0)pad(315-variation,y);if(d>=4)bump(244);
  if(d>5){pad(445,F);bump(77)}
  if(d===9){pad(41,F);a.goal='THE FINALE! LIGHT ALL FOUR SWITCHES'}
  stars([x,97],[253,103],[377-variation,94]);
 }
 if(a.pads.length>1&&k!==2&&k!==1&&d!==9)a.goal='LIGHT ALL '+a.pads.length+' SWITCHES';
 if(k===1&&a.pads.length>1)a.goal='STACK UP! LIGHT ALL '+a.pads.length+' SWITCHES';
 if(k===0&&a.pads.length>1)a.goal='LIGHT ALL '+a.pads.length+' SWITCHES';
 return a
}
function newPet({id,h,skin},x,bot=false){
 return {id,h,skin,x,y:F,finished:false,vx:0,vy:0,facing:x<300?1:-1,support:1,coyote:.105,jumpBuffer:0,
  immune:0,stun:0,swing:0,cool:0,dead:0,paint:'',points:0,carry:false,bot,travel:0,talk:'',talkTime:0}
}
function newGame(level,roster,classic=false){
 const a=makeLevel(level);
 // Give each challenge a setting of its own, even within the first pack.
 if(!a.d)a.theme=['dawn','mint','snow','candy','night','dawn','candy','night','night','mint'][a.k];
 if(roster.length>1){
  if((a.k===0&&a.d>=1)||a.k===9){
   a.hold={x:a.k===9?192:51,y:F,on:false};
   a.goal='HOLD BLUE WHILE A PAL USES RED';
   a.hint=['ONE FRIEND STANDS STILL ON THE BLUE PAD.',a.k===9?'ANOTHER RIDES THE SPRING TO THE TOP.':'ANOTHER JUMPS UP TO THE RED BUTTONS.','TAP USE ON EACH RED BUTTON WHILE BLUE IS LIT.']
  }
  if(a.k===5){
   a.finishers=roster.length;
   a.hint=['THE WHOLE TEAM NEEDS TO FINISH.','RUN ON GREEN. STOP BEFORE RED.','THE FIRST TO FINISH CAN WAIT BY THE DOOR.']
  }
  if(a.k===7){
   a.alternate=true;a.lastRing=-1;a.goal='TAKE TURNS PLAYING THE NOTES';
   a.hint=['RING THE NUMBERED BELLS FROM LEFT TO RIGHT.','A DIFFERENT PET MUST RING THE NEXT NOTE.','YOU CAN TAKE TURNS WITH ANY FRIEND.']
  }
  if(a.k===2&&a.d===0)a.hint=['WALK INTO THE BOX TO SLIDE IT.','PUSH TOGETHER OR TAKE TURNS.','PARK IT ON THE STRIPES. USE THE EXIT LATCH.'];
  if(a.k===0||a.k===2||a.k===1||a.k===9){
   a.bonus=true;a.drops=[{x:a.k===2?68:396,y:F,wait:0}];
  }
 }
 const players=roster.map((who,i)=>newPet(who,a.duel?[49,440,179,318,132,365,222,270][i]:[32,71,109,144,182,217,254,288][i]));
 if(players.length===1&&(a.duel||a.stack))players.push(newPet({id:8,h:(players[0].h+3)%pets.length,skin:1},a.stack||361,true));
 return setupRound({level,a,players,age:0,playTime:0,elapsed:0,shots:[],won:false,earned:0,prior:prefs.best[level]||0,ready:a.duel?2.4:0,events:[],eventId:0},classic)
}
function levelPage(){
 backdrop('LEVELS');button('BUDDY PACK',323,25,99,24,()=>openPack(false),'gold',1.25);button('SPECIALS',66,25,98,24,()=>go('specials'),'mint',1.25);
 let count=chapters.length;
 iconBtn('prev',66,58,()=>{page=mod(page-1,count);picked=page*10},'blue');
 iconBtn('next',417,58,()=>{page=mod(page+1,count);picked=page*10},'blue');
 txt((page+1)+' / '+count+'   '+chapters[page],256,68,1.5,ice);
 for(let i=0;i<10;i++){
  let id=i+page*10,x=75+(i%5)*74,y=96+floor(i/5)*50;
  let hi=control(x,y,65,44,()=>{if(picked===id)start(id);else picked=id},'level'+(id+1));
  let active=picked===id,key=i===9?'s'+id:id;
  frame(x,y,65,43,active?'#ffcf61':hi?'#8665ae':'#66538b',active?'#fff4ac':'#9481ba');
  if(i===9)sparkle(x+53,y+10,active?pink:lemon);if(prefs.elfLevels?.[id])heart(x+9,y+10,mint);
  txt(id+1,x+32,y+7,2,active?ink:white);
  for(let j=0;j<3;j++)star(x+20+j*12,y+31,1,j<(prefs.stars[key]||0))
 }
 if(picked%10===9){
  txt(specials[page],160,200,1.5,white,'center',false,193);
  button('CLASSIC',81,217,100,26,()=>start(picked,null,true),'lilac',1.5);
  txt(prefs.best['s'+picked]?'BEST '+(prefs.best['s'+picked]/10).toFixed(1)+'S':'NEW',226,225,1,ice)
 }else{
 txt(titles[picked],166,209,1.5,white,'center',false,200);
 txt(prefs.best[picked]?'BEST '+(prefs.best[picked]/10).toFixed(1)+'S':'PLAY ANY TIME',166,231,1,ice)}
 button('PLAY '+(picked+1),281,204,149,38,()=>start(picked),'gold',2,'play')
}
