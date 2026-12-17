function pause(name){
 if(!game||game.won||view!=='game')return;
 overlay=overlay?'':name;resetInputs();if(guest())sendInput()
}
function exitPlay(){
 if(!party){game=null;go('home');return}
 if(guest()){leave();game=null;go('home');return}
 party.started=false;game=null;go('lobby');partyBroadcast({type:'lobby',roster:party.roster})
}
function dialog(g){
 box(0,0,W,H,'#1d153ba6');buttons=[];
 if(overlay==='chat'){quickChat();return}
 const hint=overlay==='hint';frame(61,39,390,211);
 txt(hint?'HINT':party?'ROOM MENU':'PAUSED',256,55,2,lemon,'center',true);
 iconBtn('x',410,48,()=>pause(''),'coral');
 if(hint){
  let lines=g.a.open?['THE DOOR IS OPEN!','RUN RIGHT THROUGH THE LIGHT.','ONLY ONE FRIEND NEEDS TO REACH IT.']:unlocked(g.a)?['EVERYTHING IS READY!','STAND BESIDE THE DOOR ON THE RIGHT.','TAP USE TO OPEN THE LATCH.']:g.a.hint;
  lines.forEach((s,i)=>txt(s,256,88+i*26,1.5,white,'center',false,361));
  if(party)txt('FRIENDS ARE STILL PLAYING',256,170,1,pink);
  button('GOT IT',184,192,144,35,()=>pause(''),'mint',2)
 }else{
  txt(party?'FRIENDS KEEP PLAYING DURING THIS MENU':g.a.buddy?'USE THE CONTROLS AT THE BOTTOM':'MOVE A/D OR ARROWS     JUMP W OR SPACE',256,83,1,ice);
  txt(party?'ROOM '+party.code:mode==='duo'?'P1 USE F    P2 ARROWS AND ENTER':'USE E    HINT H    PAUSE ESC',256,98,1,ice);
  button('RESUME',90,119,153,32,()=>pause(''),'mint');
  button(prefs.mute?'SOUND OFF':'SOUND ON',266,119,153,32,()=>{prefs.mute=!prefs.mute;save();SFX.unlock()},'blue');
  if(!guest()){
   button('RESTART',90,162,153,32,()=>start(g.level,null,g.classic),'gold');
   button('LEVELS',266,162,153,32,()=>{if(party){party.started=false;partyBroadcast({type:'lobby',roster:party.roster})}game=null;levels()},'lilac')
  }
  button(party?guest()?'LEAVE ROOM':'LOBBY':'HOME',181,205,150,28,exitPlay,'coral')
 }
}
function result(g){
 box(0,0,W,H,'#201039a6');buttons=[];
 frame(62,27,388,232);
 txt(g.level===99?'GRAND FINALE!':g.a.special===30?'TIME UP!':g.a.ask?'ALL GUESSED!':'LEVEL CLEAR!',256,44,2.5,lemon,'center',true);
 for(let j=0;j<3;j++)star(209+47*j,91+abs(j-1)*7,3,j<g.earned);
 let list=g.players.slice().sort((a,b)=>b.points-a.points);
 let winner=list[0],tied=list[1]?.points===winner.points;
 let champ=g.a.champ!==undefined?g.players.find(p=>p.id===g.a.champ):g.a.duel?winner:g.players.find(p=>p.id===myID())||winner;
 if(champ){pet(champ.h,118,113+round(3*sin(time*6)),1.3,1,champ.skin,time,true);
  let pal=g.players.find(q=>q!==champ)||champ;
  pet(pal.h,393,113+round(3*cos(time*6)),1.3,-1,pal.skin,time,true)}
 txt(g.a.summary|| (g.a.duel?(tied?'TIE GAME':(winner.bot?'PAL':'P'+(winner.id+1))+' WINS')+'  /  '+winner.points+' TAGS':g.a.title),256,124,1.5,mint,'center',false,351);
 if(g.a.results){let rows=g.a.results;for(let i=0;i<rows.length;i+=4)txt(rows.slice(i,i+4).join('   '),256,142+floor(i/4)*12,1,white,'center',false,344)}
 else txt('TIME '+(g.elapsed/10).toFixed(1)+'S    BEST '+(prefs.best[scoreKey(g)]/10).toFixed(1)+'S',256,146,1.5,white);
 if(guest()){
  txt('WAITING FOR THE HOST',256,180,1.5,ice);
  button('LEAVE ROOM',180,211,152,30,exitPlay,'coral');return
 }
 button('REPLAY',82,174,107,36,()=>start(g.level,null,g.classic),'blue');
 button('LEVELS',200,174,108,36,()=>{if(party){party.started=false;partyBroadcast({type:'lobby',roster:party.roster})}game=null;levels()},'lilac');
 button(g.level===99||g.level===103?'FIRST':'NEXT',319,174,108,36,()=>start(afterLevel(g)),'gold',1.5,'play');
 button(party?'LOBBY':'HOME',200,220,108,26,exitPlay,'coral',1)
}
function onlinePage(){
 if(view==='join'){
  backdrop('JOIN ROOM');txt('ENTER YOUR FRIEND’S CODE'.replace('’',"'"),256,73,1.5,white);
  button('JOIN',186,170,140,36,()=>connectRoom(codeBox.value),'gold',2);
  txt('6 LETTERS AND NUMBERS',256,227,1,ice);return
 }
 const p=party;
 if(!p)return;
 if(view==='connecting'){
  backdrop('FRIENDS');pet(7,256,134,1.8,1,0,time,true);
  txt(p.status,256,158,1.5,white,'center',false,380);
  if(p.failed)button('GO BACK',192,196,128,34,back,'blue');
  return
 }
 backdrop(guest()?'FRIENDS ROOM':'YOUR ROOM');
 txt('CODE',143,68,1.5,ice);txt(p.code,245,61,3,lemon);button('COPY',322,56,76,26,copyCode,'blue',1.5);
 txt(p.roster.length+' / 8     ONLY SHARE WITH FRIENDS',256,97,1,white);
 for(let j=0;j<8;j++){
  let x=92+j*47,r=p.roster.find(r=>r.id===j);
  slab(x-21,119,42,59,'#302249',4);
  if(r){pet(r.h,x,159,1,1,r.skin);txt(j===myID()?'YOU':'P'+(j+1),x,165,1,playerCol(j))}
  else txt('+',x,143,1.5,'#987fc7')
 }
 txt(p.status,256,187,1,ice,'center',false,372);
 if(guest())button('LEAVE',189,210,134,32,back,'coral');
 else{
  button('LEVELS',85,210,153,32,levels,'lilac');
  button('PLAY '+(picked+1),251,210,175,32,()=>start(picked),p.roster.length<2?'gray':'gold',1.5,'play')
 }
}
