// Pixel scenery and controls for the milestone rooms.
function elfArt(x,y,z=1){
 c.save();c.translate(round(x),round(y));c.scale(z,z);
 for(let r of [-1,1]){
  for(let j=0;j<4;j++)box(r*4-2,-5-j*2,4,2,j%2?white:'#e84b71');
  slab(r*5-3,-4,6,4,ink,1);line(r*3,-13,r*9,-11+round(2*sin(time*5+r)),ink,4)
 }
 slab(-7,-16,14,10,ink);box(-5,-14,10,6,'#46cf8f');box(-5,-10,10,2,ink);box(-1,-10,3,2,lemon);
 puff(0,-21,10,8,'#ffdaaa','#ec986e');
 for(let r of [-1,1]){slab(r*10-2,-23,5,5,ink,1);box(r*10-1,-22,3,3,'#ffa47c');box(r*4-1,-22,2,4,ink);box(r*6-1,-19,3,1,'#f37c83')}
 box(-1,-17,3,1,ink);
 for(let i=0;i<10;i++){let w=10-i;box(-w+i*.6,-25-i,2*w+1,1,ink);box(1-w+i*.6,-25-i,2*w-1,1,i%5<2?'#85e676':'#35bc7d')}
 slab(-11,-28,22,5,ink);slab(-10,-27,20,3,white,1);puff(7,-34,3,3,lemon,'#f99148');
 c.restore()
}
function hiddenElf(g){
 let e=g.a.elf;if(!e||e.found||!holiday())return;
 let x=e.x,y=e.y;
 let peek=sin(g.age*1.3)>-.5?0:9;
 elfArt(x,y+peek,.78);slab(x-14,y-5,28,7,ink);box(x-13,y-4,26,3,'#d08c65');box(x-11,y+1,22,3,ink);
 if(peek){box(x-11,y-4,22,10,'#965d76');box(x-12,y+5,24,2,ink)}
 if(g.age>9&&sin(time*4)>.55)sparkle(x-13,y-21,lemon);
 control(x-16,y-31,32,36,()=>chooseAction('elf',0),'elf')
}
function specialPage(){
 backdrop('SPECIALS');
 button('BUDDY PACK',67,25,105,26,()=>openPack(!party&&mode==='solo'),'coral');
 txt('PICK A BIG CHALLENGE',256,56,1,ice);
 specials.forEach((s,i)=>{
  let n=(i+1)*10,x=61+(i%2)*198,y=73+floor(i/2)*36;
  button('',x,y,190,30,()=>start(n-1),['gold','coral','blue','mint','lilac'][(i+floor(i/2))%5],1,'','special'+n);
  slab(x+6,y+4,30,18,ink);txt(n,x+21,y+9,1,lemon);txt(s,x+112,y+8,1.5,ink,'center',false,142)
 })
}
function markShape(j,x,y,z=1){
 if(j===0){for(let k=0;k<6;k++)box(x-k*z,y+(k-3)*z,(2*k+1)*z,z,ice)}
 else if(j===1)heart(x,y,pink,z);
 else if(j===2)star(x,y,z);
 else slab(x-3*z,y-3*z,7*z,7*z,mint,1)
}
function lodgeArt(){
 if(backgrounds.lodge)return backgrounds.lodge;
 return backgrounds.lodge=cache(512,288,()=>{
  box(0,0,512,F,gradient(0,F,'#392854','#935477','#703d61'));
  for(let i=0;i<515;i+=19){box(i,0,2,201,'#874d71');box(i+2,0,1,201,'#592f5d');for(let j=0;j<210;j+=38)box(i+8,j+i%5,4,4,'#ea8b8725')}
  for(let i=0;i<3;i++){
   const x=30+150*i;
   slab(x,51,96,89,ink,4);slab(x+3,54,90,83,'#d78779',3);
   box(x+7,58,82,75,gradient(58,133,'#2c2e73','#bb8bd0'));
   oval(x+65,78,13,13,'#fff3bf');
   for(let j=0;j<3;j++)pine(x+23+j*24,132,.6+j*.12,'#373966','#445787','#ceecff');
   for(let j=0;j<20;j++)box(x+9+j*31%78,60+j*17%70,2,1,white);
   box(x+46,56,4,78,ink);box(x+5,93,86,4,ink);slab(x-3,134,102,7,ink);box(x-1,135,98,3,'#e4966a');
   for(let r of [0,1]){let xx=x+(r?77:1);slab(xx,53,17,78,'#682946',4);box(xx+3,56,10,70,'#b23b63');box(xx+5,58,3,65,'#d9586e');box(xx,104,17,5,lemon)}
  }
  box(0,195,512,26,'#502e47');box(0,196,512,4,'#c77562');
  for(let x=0;x<512;x+=31){box(x,201,28,18,'#814960');box(x+2,203,24,13,'#653650')}
  for(let x=0;x<512;x+=128)stringLights(x,34,128,15,8)
 })
}
function safeScene(g){
 let a=g.a;
 c.drawImage(lodgeArt(),0,0);
 for(let clue of a.clues){
  let i=clue.i,x=clue.x,seen=clue.found;
  let xx=x+(seen?16:0);
  if(i===0){
   for(let r of [-1,1])box(xx+r*24,214,5,8,ink);
   frame(xx-30,174,60,41,'#b74069','#f48294');
   for(let k=0;k<2;k++)slab(xx-27+k*28,180,26,19,'#ee7585');
   slab(xx-30,199,60,10,'#ffadb0');for(let r of [-1,1])puff(xx+28*r,201,7,10,'#cb6077','#a54362')
  }else if(i===1){
   frame(xx-24,144,48,75,'#69394c','#f29a65');
   for(let j=0;j<3;j++){for(let k=0;k<6;k++){let h=12+(k+j)%3*3;box(xx-18+6*k,168+21*j-h,5,h,[ice,pink,mint,lemon,lilac][(k+j)%5]);box(xx-18+6*k,163+21*j,5,1,white)}box(xx-21,168+21*j,42,3,'#d78663')}
  }else if(i===2){
   frame(xx-22,142,44,42,'#675094','#ffb679');pet(4,xx,180,1,1,0,2);
   slab(xx-28,194,56,27,ink);box(xx-25,197,50,21,'#b0625c');box(xx-23,199,46,11,'#d2826a');box(xx-3,202,6,4,lemon)
  }else{
   box(xx-3,158,6,62,ink);slab(xx-17,215,34,7,ink);slab(xx-16,145,32,27,ink);slab(xx-14,147,28,22,'#ffd473');box(xx-5,150,4,15,white)
  }
  if(!seen){slab(x-11,148,22,21,ink);txt('?',x,152,1.5,lemon);pointer(x,170,lemon)}
  else {frame(x-20,143,40,23);markShape(i,x-10,155);txt(a.code[a.order.indexOf(i)],x+7,149,1.5,white)}
 }
 let x=382;
 frame(x-23,94,46,44,'#605a8c','#b2c6da');slab(x-16,101,33,31,ink);
 if(a.key){
  box(x-13,104,27,25,'#e49653');star(x,115,2);box(x+17,102,13,30,ice)
 }else{
  puff(x,116,10,10,'#b6cdeb','#6981ae');
  for(let j=0;j<8;j++)box(x+round(cos(j*.785)*7)-1,115+round(sin(j*.785)*7),2,2,ink);
  box(x-1,108,2,9,pink);box(x+15,106,3,18,'#ffe1ac')
 }
 if(a.done===a.clues.length&&!a.key)pointer(x,85,lemon)
}
function clueStrip(a,x,y){
 let n=a.order.length;
 frame(x-n*19-5,y,n*38+10,27);
 a.clues.forEach(({i:v,found},j)=>{let xx=x+(j-(n-1)/2)*38;markShape(v,xx-8,y+14);txt(found?a.code[a.order.indexOf(v)]:'?',xx+7,y+9,1.5,white)})
}
function keypad(g,id){
 const a=g.a;buttons=[];box(0,0,512,288,'#251835b0');frame(64,19,384,248);
 txt('CRACK THE SAFE',247,36,2,lemon);iconBtn('x',405,27,()=>chooseAction('digit',11,id),'coral');
 txt('WALL CLUES',161,85,1.5,ice);clueStrip(a,161,107);
 txt(a.error?'TRY AGAIN':'MATCH THE SHAPES',161,148,1.5,a.error?pink:white);
 frame(87,179,148,42,deep);
 a.code.forEach((_,i)=>{let x=161+(i-(a.code.length-1)/2)*29;markShape(a.order[i],x,169,1);txt(a.entry[i]??'-',x,191,2,lemon)});
 for(let i=0;i<10;i++){
  let x=258+i%3*56,y=71+floor(i/3)*44,n=(i+1)%10;
  button(String(n),x,y,49,35,()=>chooseAction('digit',n,id),'blue',2,'','digit'+n)
 }
 button('ERASE',314,203,105,35,()=>chooseAction('digit',10,id),'coral',1.5);
}
function itemArt(i,x,y){
 if(i===0){puff(x,y,12,12,'#ec9852','#be6749');for(let j=0;j<6;j++)box(x-7+j*7%14,y-8+j*5%15,3,3,'#65364c')}
 if(i===1){puff(x,y-2,9,12,'#ff5574','#cc385b');puff(x-8,y+3,5,5,'#ff5574','#cc385b');slab(x-9,y+7,19,7,ink);box(x-7,y+9,15,3,white);heart(x,y-2,white)}
 if(i===2){for(let r of [-1,1])for(let j=0;j<7;j++)box(x+r*(7+j),y-j,2,j*2+2,'#fe5470');puff(x,y,8,8,white,'#ff9fab');line(x-2,y-5,x-4,y+2,'#ec476f',3);line(x+4,y-4,x+1,y+4,'#ec476f',3)}
 if(i===3){puff(x,y+7,5,5,lemon,'#cf763a');puff(x,y-1,9,11,lemon,'#c16a33');slab(x-13,y+2,26,6,ink);box(x-11,y+3,22,3,lemon);box(x-4,y-8,3,6,white)}
 if(i===4){slab(x-9,y-9,20,11,ink);slab(x-7,y-7,16,7,mint);box(x-4,y-3,7,16,ink);box(x-3,y-3,5,16,mint);box(x-3,y+8,5,2,ice);box(x-3,y+4,5,2,ice)}
 if(i===5){puff(x,y+2,11,11,'#fe5472','#bf365a');box(x-1,y-13,3,7,ink);oval(x+5,y-12,4,2,mint);box(x-6,y-4,3,5,white)}
}
function guessBoard(g){
 const a=g.a,id=a.playerTurn,active=mode==='duo'||id===myID();
 c.drawImage(sky('mint'),0,0);snow(14);
 frame(8,6,416,34);txt('GUESS MY ITEM',99,16,2,lemon);txt('P'+(id+1)+' GUESSES '+(a.target===8?'PAL':('P'+(a.target+1)))+"'S ITEM",305,18,1.5,white,'center',false,194);
 iconBtn('help',436,6,()=>pause('hint'),'blue');iconBtn('pause',473,6,()=>pause('pause'),'lilac');
 frame(10,50,214,228);frame(232,50,270,228);
 txt(active?'ASK A QUESTION':'WATCH P'+(id+1)+' GUESS',117,65,1.5,mint);
 questions.forEach((q,i)=>{
  let asked=a.asked.includes(i),yes=answers[a.secret][i],y=87+i*43;
  button(asked?q+' '+(yes?'YES':'NO'):q,22,y,190,33,()=>{if(active)chooseAction('question',i,id)},asked?yes?'mint':'coral':active?'blue':'gray',1.5,'','ask'+i)
 });
 const owner=!!party&&a.target===myID();
 txt(a.lastGuess||(owner?'YOUR ITEM IS '+items[a.secret]:active?'PICK THE SECRET ITEM':'GUESS ALONG!'),366,65,1.5,a.lastGuess||owner?lemon:ice);
 items.forEach((item,i)=>{
  const x=243+i%3*84,y=88+floor(i/3)*72,bad=a.wrong.includes(i);
  button('',x,y,79,62,()=>{if(active)chooseAction('guess',i,id)},bad?'gray':a.delay&&i===a.secret?'gold':'lilac',1,'','guess'+i);
  itemArt(i,x+39,y+20);txt(item,x+39,y+41,1.5,ink,'center',false,70);
  if(bad){line(x+19,y+5,x+55,y+35,ink,3);line(x+55,y+5,x+19,y+35,ink,3)}
 });
 txt('TURN '+(a.turn+1)+' OF '+g.players.length+'    '+Math.max(1,3-a.wrong.length)+' POINTS',367,246,1.5,white)
}
