let keys=new Map(),previous=0;
function resize(){
 const css=getComputedStyle(document.body),pad=k=>parseFloat(css[k])||0;
 const width=Math.min(innerWidth-pad('paddingLeft')-pad('paddingRight'),(innerHeight-pad('paddingTop')-pad('paddingBottom'))*16/9);
 stage.style.width=Math.floor(width)+'px';stage.style.height=Math.floor(width*9/16)+'px'
}
function point(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]}
function hit(x,y){return buttons.slice().reverse().find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)}
function held(){
 for(const i of (party ? [inputs[myID()]] : inputs)){if(i)i.left=i.right=false}
 for(let {id,key} of [...heldPointers.values(),...keys.values()])if(inputs[id]&&['left','right'].includes(key))inputs[id][key]=true;
 if(guest())sendInput()
}
function act(id,key){
 if(!inputs[id])return;
 if(key==='jump'||key==='use'){inputs[id][key]=true;inputs[id][key==='jump'?'j':'u']++}
 held()
}
function loose(){keys.clear();heldPointers.clear();held()}
function touchKey(b){let [i,key]=b.id.slice(3).split(':');return {id:+i,key}}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();SFX.unlock();
 const [x,y]=point(e),b=hit(x,y);if(!b)return;
 if(b.id.startsWith('pad')){
  try{canvas.setPointerCapture(e.pointerId)}catch{}
  const v=touchKey(b);heldPointers.set(e.pointerId,v);act(v.id,v.key)
 }else{SFX.play('tap');b.fn()}
});
canvas.addEventListener('pointermove',e=>{
 let [x,y]=point(e),b=hit(x,y);if(e.pointerType==='mouse'){hoverX=x;hoverY=y;canvas.style.cursor=b?'pointer':'default'}
 let old=heldPointers.get(e.pointerId);
 if(old&&b?.id.startsWith('pad')&&['left','right'].includes(old.key)){
  let v=touchKey(b);if(v.id===old.id&&v.key!==old.key&&['left','right'].includes(v.key)){heldPointers.set(e.pointerId,v);held()}
 }
});
for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(heldPointers.delete(e.pointerId))held()});
function keyFor(s){
 let m=mode==='duo',id=m&&['ArrowLeft','ArrowRight','ArrowUp','Enter','NumpadEnter','Slash'].includes(s)?1:myID();
 if(game?.a.n===102&&game.a.flight&&['ArrowUp','ArrowDown','KeyW','KeyS'].includes(s)){
  return {id:m&&s.startsWith('Arrow')?1:myID(),key:s==='ArrowUp'||s==='KeyW'?'left':'right'}
 }
 let key=({KeyA:'left',KeyD:'right',KeyW:'jump',Space:'jump',KeyE:'use',KeyF:'use',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',Enter:'use',NumpadEnter:'use',Slash:'use'})[s];
 return key?{id,key}:null
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const s=e.code;if(view==='join'&&s!=='Escape'){if(s==='Enter'){e.preventDefault();connectRoom(codeBox.value)}return}
 if(e.repeat)return;
 if(view==='game'&&!overlay&&!game.won&&game.a.special===104&&(s==='KeyS'||s==='ArrowDown')){e.preventDefault();chooseAction('down',0,mode==='duo'&&s==='ArrowDown'?1:myID());return}
 if(roomChoiceKey(s)){e.preventDefault();return}
 SFX.unlock();
 if(s==='Escape'||s==='KeyP'){
  if(view==='game')pause('pause');else if(view!=='home'&&s==='Escape')back();
  return
 }
 if(s==='KeyH'&&view==='game'){pause('hint');return}
 if(view==='game'&&!overlay&&!game.won){
  let v=keyFor(s);if(v){e.preventDefault();keys.set(s,v);act(v.id,v.key)}
 }else if(s==='Enter'||s==='Space'){
  e.preventDefault();
  if(view==='home')choose('solo');
  else if(view==='pick'&&mode==='solo')start(picked);
  else if(view==='levels')start(picked);
  else if(view==='game'&&game.won&&!guest())start(afterLevel(game));
  else if(overlay)pause('')
 }
});
window.addEventListener('keyup',e=>{if(keys.delete(e.code))held()});
window.addEventListener('blur',loose);
document.addEventListener('visibilitychange',()=>{loose();if(document.hidden&&view==='game'&&!party&&!overlay&&!game.won)pause('pause')});
window.addEventListener('pagehide',()=>{if(party){leave();game=null;go('home')}});
window.addEventListener('resize',resize);
function draw(){
 buttons=[];
 if(view==='home')home();
 else if(view==='closet'||view==='pick')closet();
 else if(view==='friends')friends();
 else if(view==='sound')soundPage();
 else if(view==='levels')levelPage();
 else if(view==='pack')packPage();
 else if(view==='specials')specialPage();
 else if(view==='game'){displayGame(game);if(!overlay&&safePlayer(game)<0)particles()}
 else onlinePage();
 if(notice&&noticeUntil>time){let w=Math.min(468,tw(notice,1.5)+20);frame((512-w)/2,238,w,26);txt(notice,256,246,1.5,lemon,'center',false,w-16)}
}
function tick(now){
 let delta=clamp((now-previous)*.001,0,.075);previous=now;time+=delta;
 if(view==='game'){
  if(!guest()&&(!overlay||party)&&!game.won){
   clock+=delta;
   while(clock>=dt){step(game);clock-=dt}
  }
  netStep(now,delta);stepFX(delta)
 }
 SFX.music();draw();requestAnimationFrame(tick)
}
resetInputs();resize();draw();requestAnimationFrame(tick);
