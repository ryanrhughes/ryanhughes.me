const mark={
 T:['111111','111111','001100','001100','001100','001100','001100'],
 I:['1111','1111','0110','0110','0110','1111','1111'],
 N:['110011','111011','111011','111111','110111','110111','110011'],
 Y:['110011','110011','110011','011110','001100','001100','001100'],
 R:['111110','111111','110011','111111','111100','110110','110011'],
 O:['011110','111111','110011','110011','110011','111111','011110'],
 U:['110011','110011','110011','110011','110011','111111','011110'],
 B:['111110','111111','110011','111110','110011','111111','111110'],
 L:['11000','11000','11000','11000','11000','11111','11111'],
 E:['11111','11111','11000','11110','11000','11111','11111']
};
function logo(word,y,z,top,mid,bot,edge){
 let w=0,ps=[];for(let ch of word){let rows=mark[ch];ps.push([w,rows]);w+=(rows[0].length+1)*z+2}
 let x=(512-w+z+2)/2;
 const layers=[[5,5,deep],[5,0,ink],[3,3,edge],[2,0,edge],[0,0,gradient(y,y+z*7,top,mid,bot)]];
 for(let [p,dy,col] of layers){
  ps.forEach(([left,rows],i)=>{
   let base=y+round((abs((ps.length-1)*.5-i)**1.6)*.84);
   for(let j=0;j<7;j++)for(let k=0;k<rows[j].length;k++){
    if(rows[j][k]!=='1')continue;
    const xx=x+left+z*k,yy=base+z*j;
    box(xx-p,yy+dy-p,z+2*p,z+2*p,col);
    if(!p){if(!j||rows[j-1][k]!=='1')box(xx,yy,z,2,'#fffce7');if(!k||rows[j][k-1]!=='1')box(xx,yy,1,z,'#ffffffaa');if(j===6||rows[j+1][k]!=='1')box(xx,yy+z-2,z,2,edge)}
   }
  })
 }
}
function control(x,y,w,h,fn,id){buttons.push({x,y,w,h,fn,id});return hoverX>=x&&hoverX<=x+w&&hoverY>=y&&hoverY<=y+h}
const palettes={gold:['#ffda56','#e67b37','#fff3a2'],blue:['#7edffd','#4585d0','#d2ffff'],coral:['#ff95b7','#cf4d7d','#ffd1df'],mint:['#81efba','#319e8d','#daffe7'],lilac:['#dcbfff','#8a69c0','#fbe4ff'],gray:['#9183b0','#665185','#cec0db']};
function button(label,x,y,w,h,fn,type='gold',size=1.5,icon='',id=label){
 let hi=control(x,y,w,h+3,fn,id),[base,shade,shine]=palettes[type];
 if(hi)y-=1;
 slab(x,y+3,w,h,deep,5);slab(x,y,w,h,ink,5);slab(x+2,y+2,w-4,h-4,shade,4);slab(x+2,y+2,w-4,h-8,hi?shine:base,4);
 box(x+6,y+2,w-12,2,shine);box(x+4,y+5,3,2,shine);
 let gap=icon?18:0,ax=x+w/2+gap*.5,ay=y+h/2-1.5;
 if(icon)symbol(icon,x+w/2-(Math.min(w-12-gap,tw(label,size))+gap)/2+6,ay,ink);
 if(label)txt(label,ax,ay-size*3.5,size,ink,'center',false,w-12-gap)
}
function symbol(name,x,y,col){
 c.save();c.translate(round(x),round(y));if(name==='play')for(let i=0;i<6;i++)box(-4+i*2,-6+i,2,13-i*2,col);
 if(name==='pals'){for(let r of [-1,1]){oval(4*r,-3,3,3,col);slab(4*r-4,2,9,5,col,2)}box(-1,1,2,6,'#c3efff')}
 if(name==='paw'){oval(0,2,5,4,col);for(let i of [-1,1]){oval(i*6,-2,1,2,col);oval(i*2,-5,1,2,col)}}
 if(name==='grid')for(let i=0;i<4;i++)slab(-6+7*(i%2),-6+7*floor(i/2),6,6,col,1);
 if(name==='x')for(let r of [-1,1])line(-5,-5*r,4,4*r,col,3);
 if(name==='pause'){box(-5,-6,4,12,col);box(2,-6,4,12,col)}
 if(name==='speaker'){box(-7,-2,4,6,col);for(let i=0;i<5;i++)box(-5+i,-2-i,1,6+2*i,col);
 if(prefs.mute){line(2,-2,7,3,col,2);line(7,-2,2,3,col,2)}else{box(2,-2,2,6,col);box(6,-4,2,10,col);box(4,-6,2,2,col);box(4,6,2,2,col)}}
 if(name==='help')txt('?',0,-7,2,col);
 if(name==='next'||name==='prev'){let r=name==='next'?1:-1;line(-3*r,-6,2*r,-1,col,3);line(2*r,-1,-3*r,4,col,3)}
 c.restore()
}
function iconBtn(ic,x,y,fn,type='lilac',size=29){
 button('',x,y,size,size,fn,type,1,'',ic);symbol(ic,x+size/2,y+size/2-1,ink)
}
let newCrew=true;
function home(){
 c.drawImage(sky('home'),0,0);
 stringLights(-24,-7,189,29,11);stringLights(347,-7,189,29,11);snow(58);
 if(!backgrounds.logo)backgrounds.logo=cache(W,125,()=>{
  logo('TINY',12,6,'#ffffdd','#ffeb78','#ffae4f','#ca5432');
  logo('TROUBLE',64,6,'#ffeffd','#ff9bc6','#ff6394','#ad325f');
  for(let r of [-1,1]){star(256+r*91,35,2);sparkle(256+r*108,50,lemon,1);sparkle(256+r*79,21,white);heart(256+r*145,68,pink,1)}
 });
 c.drawImage(backgrounds.logo,0,reduced?0:round(sin(time*2)));
 for(let i=0;i<6;i++)if(sin(time*2+i*4)>0.3)sparkle([126,366,241,307,166,384][i],[73,109,68,14,106,71][i],white,1);
 const order=newCrew?[8,9,10,11,12,13]:[0,1,2,7,3,4,5,6];
 for(let i of [0,1])iconBtn(i?'next':'prev',i?463:15,134,()=>newCrew=!newCrew,'lilac',33);
 for(let i of [0,1])slab(246+i*13,181,8,4,i===Number(newCrew)?lemon:'#948bcb',1);
 order.forEach((h,i)=>{
  let x=newCrew?91+i*66:87+i*48,y=171+(i%2?2:-1);
  let hi=control(x-23,119,46,60,()=>{prefs.hero=h;save();choose('solo')},'pet'+h);
  oval(x,y,18,3,'#7967aa64');pet(h,x,y-(hi?5:0)-(h===7?round(2*sin(time*3)):0),newCrew?1.57:1.5,i<order.length/2?1:-1,prefs.hero===h?prefs.hat:!newCrew&&(i===1||i===5)?1:0,time+i*.34);
  if(hi)heart(x,118+sin(time*4)*2)
 });
 button('PLAY',60,191,115,39,()=>choose('solo'),'gold',2.5,'play');
 button('FRIENDS',183,191,130,39,()=>go('friends'),'blue',2,'pals');
 button('BUDDY PACK',321,191,132,39,()=>openPack(true),'coral',1.9);
 slab(421,183,35,14,ink);txt('NEW!',438,186,1,lemon); 
 button('14 PETS',93,239,96,27,()=>{edit=0;go('closet')},'coral',1.5,'paw','PETS');
 button('SPECIALS',199,239,114,27,()=>{mode='solo';go('specials')},'mint',1.5);
 button('LEVELS',323,239,96,27,()=>{mode='solo';baseLevels()},'lilac',1.5,'grid');
 iconBtn('speaker',473,9,()=>go('sound'));
 frame(9,9,52,22);star(21,20);txt(total(),37,16,1.5,white);
 if(holiday()){elfArt(32,252,1.15);txt('FIND ME!',33,260,1,mint,'center',true);control(6,220,58,58,()=>notify('TAP THE HIDDEN ELF IN EACH LEVEL!'),'elfInfo')}
 txt('0.2.3',503,274,1,'#dfccff','right',true)
}
function backdrop(title){
 c.drawImage(sky('home'),0,0);snow();box(0,0,512,288,'#17112985');frame(46,16,420,252);
 txt(title,256,31,2,lemon,'center',true);iconBtn('x',427,24,back,'coral');
}
function go(v){view=v;overlay='';notice='';buttons=[];codeBox.style.display=v==='join'?'block':'none';if(v==='join'){codeBox.value='';codeBox.focus()}else codeBox.blur();resetInputs()}
function choose(kind){mode=kind;edit=0;picked=prefs.last;go('pick')}
function levels(){if(picked>=100){openPack(false);return}page=floor(picked/10);go('levels')}
function back(){
 if(view==='pack'){if(packHome&&!party)go('home');else baseLevels()}
 else if(view==='specials'&&(party||mode==='duo'))levels();
 else if(view==='levels'&&party)go('lobby');
 else if(view==='join')go('friends');
 else if(view==='lobby'||view==='connecting'){leave();go('friends')}
 else if(view==='pick'&&edit===1){edit=0}
 else if(view==='pick'&&mode!=='solo')go('friends');
 else go('home')
}
function closet(){
 const standalone=view==='closet',id=edit?prefs.second:prefs.hero,hat=edit?prefs.hat2:prefs.hat;
 backdrop(standalone?'YOUR PETS':mode==='duo'?'PLAYER '+(edit+1)+' - PICK A PET':'PICK YOUR PET');
 frame(53,63,107,142,'#8064ad','#bf91e3');
 for(let i=0;i<5;i++)sparkle(65+i*20,86+round(13*sin(time+i*3)),lemon);
 oval(106,170,43,6,'#604c96');pet(id,106,168,2.25,1,hat,time,true);txt(pets[id],106,182,1.5,white,'center',true,98);
 for(let i=0;i<pets.length;i++){
  let x=167+i%7*42,y=63+floor(i/7)*52;
  let hi=control(x,y,41,49,()=>{if(edit)prefs.second=i;else prefs.hero=i;save()},'pet'+i);
  frame(x,y,40,47,i===id?'#ffd575':hi?'#9877bb':'#63548b',i===id?'#fffcc1':'#937abb');
  pet(i,x+20,y+41,.93,1,0,time+i*.1,hi);if(i===id)heart(x+33,y+6)
 }
 const setHat=j=>{if(edit)prefs.hat2=mod(j,5);else prefs.hat=mod(j,5);save()};
 iconBtn('prev',175,172,()=>setHat(hat-1),'blue');iconBtn('next',419,172,()=>setHat(hat+1),'blue');
 txt('SKIN',311,171,1,ice);txt(outfits[hat],311,185,1.5,white);
 if(standalone)button('DONE',193,217,126,33,back);
 else if(mode==='duo'&&!edit)button('PLAYER 2',184,217,144,33,()=>{edit=1});
 else if(mode==='create'||mode==='join')button(mode==='create'?'CREATE ROOM':'ENTER CODE',174,217,164,33,()=>mode==='create'?connectRoom():go('join'));
 else{button('BUDDY PACK',65,217,119,33,()=>openPack(false),'coral');button('LEVELS',190,217,105,33,baseLevels,'lilac',1.5,'grid');button('PLAY '+(picked+1),301,217,144,33,()=>start(picked),'gold',2,'play')}
}
function friends(){
 backdrop('PLAY WITH FRIENDS');
 txt('ON THIS DEVICE',256,63,1.5,ice);
 button('TWO PLAYERS',144,81,224,35,()=>choose('duo'),'mint',1.5,'pals');
 txt('SHARE A KEYBOARD OR A TOUCH SCREEN',256,127,1,white);
 txt('ONLINE  /  UP TO 8',256,153,1.5,ice);
 button('CREATE ROOM',79,175,172,35,()=>choose('create'),'gold');
 button('JOIN ROOM',261,175,172,35,()=>choose('join'),'blue');
 txt('ONLY SHARE THE CODE WITH FRIENDS YOU KNOW.',256,224,1,white);
 txt('KEEP THE HOST SCREEN OPEN WHILE YOU PLAY.',256,239,1,'#d1c8ed')
}
function soundPage(){
 backdrop('SOUND');pet(7,256,113,1.5);
 button('SOUND '+(prefs.mute?'OFF':'ON'),148,128,216,33,()=>{prefs.mute=!prefs.mute;save();SFX.unlock()},'mint',1.5,'speaker');
 button('MUSIC '+(prefs.music?'ON':'OFF'),148,175,216,33,()=>{prefs.music=!prefs.music;if(prefs.music)prefs.mute=false;save();SFX.unlock()},'blue');
 txt('GAME DESIGN BY EMMA',256,232,1.5,lemon)
}
