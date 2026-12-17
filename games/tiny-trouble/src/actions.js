// Only bounded numeric selections cross the room connection. No user-supplied text.
function chooseAction(kind,value,id=myID()){
 if(!game||game.won)return;
 if(guest())partySend(party.host,{type:'choice',kind,value,round:party.round});
 else applyChoice(game,id,kind,value)
}
function applyChoice(g,id,kind,value){
 if(!g||g.won||!Number.isInteger(value))return;
 let p=g.players.find(q=>q.id===id&&!q.bot),a=g.a;
 if(!p)return;
 if(a.buddy&&kind!=='say'){buddyChoice(g,p,kind,value);return}
 if(kind==='say'&&validHero(value,messages.length)){
  if(g.age<(p.nextChat||0))return;
  p.nextChat=g.age+.65;p.said=value;p.until=g.age+3;
  effect(g,'tap',p.x,p.y-30);return
 }
 if(kind==='elf'&&a.elf&&!a.elf.found&&holiday()){
  a.elf.found=true;a.elf.by=id;a.elf.at=g.age;
  effect(g,'star',a.elf.x,a.elf.y,'ELF FOUND!',mint);bankElf(g);return
 }
 if(kind==='digit'&&a.room&&a.keeper===id&&!a.key&&a.error<=0){
  if(value===11){a.keeper=-1;a.entry='';return}
  if(value===10)a.entry=a.entry.slice(0,-1);
  if(validHero(value,10))a.entry+=String(value);
  if(a.entry.length===a.code.length){
   if(a.entry===a.code.join('')){
    a.keeper=-1;a.key=true;a.entry='';effect(g,'star',369,104,'KEY!',lemon);
    if(!a.finale){a.complete=true;openGate(g)}
    else {a.platforms.push({x:90,y:174,w:75},{x:188,y:131,w:64});a.pads.push({x:222,y:131,kind:'button',on:false},{x:125,y:174,kind:'button',on:false});a.goal='KEY FOUND! LIGHT BOTH SWITCHES';a.hint=['THE KEY UNLOCKED TWO SWITCHES.','CLIMB THE LEFT STEPS. TAP USE ON BOTH.','ENTER THE OPEN DOOR ON THE RIGHT.']}
   }else{a.entry='';a.error=.78;effect(g,'oops',256,53)}
  }
  return
 }
 if(a.ask&&a.playerTurn===id&&!a.delay){
  if(kind==='question'&&validHero(value,questions.length)&&!a.asked.includes(value)){
   a.asked.push(value);a.lastGuess='';effect(g,'note',200,150,'',mint,null,value%3);
  }
  if(kind==='guess'&&validHero(value,items.length)&&!a.wrong.includes(value)){
   if(a.secret===value){
    p.points+=Math.max(1,3-a.wrong.length);a.lastGuess='YES! '+items[value]+'!';a.delay=1.15;effect(g,'star',335,184)
   }else{a.guesses++;a.wrong.push(value);a.lastGuess='TRY AGAIN!';effect(g,'oops',345,196)}
  }
 }
}
let elfAwarded=false;
function bankElf(g){
 if(!g.a.elf?.found||elfAwarded)return;
 elfAwarded=true;prefs.elfLevels??={};prefs.elfLevels[g.level]=true;save();
 notify('ELF BADGE!  '+Object.keys(prefs.elfLevels).length+' LEVELS',1.4)
}
function openChat(id){
 if(!game||game.won||overlay)return;
 chatPlayer=id;pause('chat')
}
function quickChat(){
 frame(62,26,388,236);txt('QUICK CHAT  /  P'+(chatPlayer+1),246,47,2,lemon);
 iconBtn('x',408,35,()=>pause(''),'coral');
 messages.forEach((s,i)=>button(s,80+(i%2)*182,78+floor(i/2)*43,170,33,()=>{
   chooseAction('say',i,chatPlayer);pause('')
 },['mint','blue','gold','coral'][floor(i/2)],1.5,'','say'+i))
}
function chatButtons(g){
 if(g.players.length<2||g.won||g.a.ask||g.players.every(p=>p.bot||p.id===myID()))return;
 for(let j=0;j<(mode==='duo'?2:1);j++){
  const id=mode==='duo'?j:myID(),x=j?466:8;
  button(mode==='duo'?'P'+(j+1)+' ...':'CHAT',x,42,39,22,()=>openChat(id),j?'blue':'gold',1,'','chat'+id)
 }
 for(let p of g.players)if(p.until>g.age&&validHero(p.said,messages.length)){
  let s=whoName(p)+'  '+messages[p.said],w=tw(s)+12,y=Math.max(64,p.y-74),x=clamp(p.x,w/2+3,509-w/2);
  slab(x-w/2,y,w,19,ink);slab(x-w/2+2,y+2,w-4,15,playerCol(p.id));txt(s,x,y+6,1,ink);
  pointer(clamp(p.x,x-w/2+7,x+w/2-7),y+18,playerCol(p.id))
 }
}
function safePlayer(g){
 let id=g.a.keeper;
 return g.a.room&&id>=0&&(id===myID()||mode==='duo')?id:-1
}
function roomChoiceKey(key){
 if(view!=='game'||game?.won||overlay)return false;
 let id=safePlayer(game);
 if(id>=0){
  let digit=/^(Digit|Numpad)[0-9]$/.test(key)?+key.slice(-1):key==='Backspace'?10:key==='Escape'?11:-1;
  if(digit>=0)chooseAction('digit',digit,id);
  return true
 }
 if(key==='KeyC'&&game.players.some(p=>!p.bot&&p.id!==myID())&&!game.a.ask){openChat(myID());return true}
 return false
}
