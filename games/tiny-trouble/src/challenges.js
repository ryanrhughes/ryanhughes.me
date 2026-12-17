function specialBack(g){
 const a=g.a;
 if(a.room){safeScene(g);return}
 if(a.special===20){
  for(let x=0;x<512;x++){
   let h=165-abs(x-265)*.51;if(h<0)continue;
   box(x,round(252-h),1,round(h),'#6e3f6499');
   if(abs(x-265)<32)box(x,104,1,29+8*sin(x/7),'#ff6236')
  }
  for(let i=0;i<28;i++)box(265+sin(i*7+time)*i,100-mod(20*i+time*27,54),2,3,lemon)
 }
 if(a.special===30){
  box(0,0,512,222,'#15104d83');
  for(let i=0;i<10;i++){
   let x=i*55;box(x,145+sin(i*17)*28,34,120,'#282457a0');
   for(let j=0;j<4;j++)box(x+4,180+j*10,8,3,i%2?'#ea90ff77':'#74e6ff77')
  }
  for(let j=0;j<11;j++)box(0,206+j*2,512,1,'#99daff3b')
 }
 if(a.ornaments){
  pine(409,222,2.38,'#203d52','#268671','#6bb999',a.open);
  star(409,99,2,a.open||a.lit===3);
  a.ornaments.forEach((s,i)=>{
   let x=s.found?409+[-19,9,1][i]:s.x,y=s.found?[185,169,137][i]:s.y+sin(time*4+i)*3;
   box(x-2,y-12,5,7,ink);puff(x,y,9,9,[pink,lemon,ice][i],'#a34374');box(x-4,y-5,3,3,white)
  })
 }
 if(a.bridge){box(49,187,411,35,'#261952c7');for(let j=0;j<60;j++)box(51+mod(j*43,400),193+sin(time+j)*9+j%14,2,2,'#ad9af0')}
 if(a.beast){
  let x=251,y=116,wake=a.listen||a.swipe;
  for(let r of [-1,1]){puff(x+29*r,y-18,12,16,'#c998ec','#8a69c0');puff(x+32*r,y-32,6,7,lemon,'#d37857')}
  puff(x,y,43,29,wake?'#fc98b7':'#b587dc','#794b98');
  for(let r of [-1,1]){
   if(wake)eyeAt(x+15*r,y-3,r);else line(x+15*r-5,y-1,x+15*r+4,y-1,ink,3);
   oval(x+20*r,y+9,5,2,pink)
  }
  oval(x,y+9,5,4,ink);box(x-3,y+6,3,3,white);
  txt(wake?'!':'ZZZ',293,78+sin(time*3)*2,2,white,'center',true);
  for(let v of a.toys){puff(v,F-5,11,6,lemon,'#db792e');puff(v+6,F-11,6,6,lemon,'#db792e');box(v+7,F-13,2,2,ink);box(v+11,F-10,5,3,'#f7633b')}
  frame(188,48,136,24);txt(wake?'FREEZE!':'SNEAK',256,53,1.5,wake?pink:mint);box(197,65,117,4,deep);box(197,65,117*a.noise,4,pink)
 }
 if(a.shopping)a.shopping.forEach((s,i)=>{if(!s.got){slab(s.x-17,F-36,34,35,ink);itemArt([0,5,2][i],s.x,F-19);pointer(s.x,F-48,lemon)}})
}
function eyeAt(x,y,r){c.save();c.translate(x,y);c.scale(2,2);eye(0,0,r,ice,false,false);c.restore()}
function specialFront(g){
 let a=g.a;
 if(a.room&&!a.key){
  clueStrip(a,256,41);
  if(a.done===a.clues.length){slab(305,77,101,14,ink);txt('JUMP TO SAFE',355,81,1,lemon)}
 }
 if(a.special===20&&!a.open){
  let y=a.lava;
  if(y<F+6){
   box(0,y,512,F+7-y,gradient(y,F+8,'#ffba28','#ff542b','#c12852'));
   for(let x=0;x<512;x+=4){let yy=y+2*sin(x*.2+time*6);box(x,yy-2,4,4,lemon);box(x,yy+2,4,3,'#ff9e2f')}
   for(let i=0;i<36;i++)box((i*41)%512,y+6+mod(i*13+time*17,Math.max(1,F-y-7)),6,2,'#ffc436')
  }
  if(a.wave<2.25){slab(194,49,124,22,ink);txt('LAVA IN '+Math.ceil(2.25-a.wave),256,55,1.5,lemon)}
 }
 if(a.special===30){
  const p=g.players.find(q=>q.id===a.it);if(!p)return;
  let width=47*g.players.length;
  g.players.forEach((q,i)=>{
   let x=256-width/2+i*47;
   slab(x,43,44,22,ink);txt(whoName(q)+(q===p?' IT':''),x+22,46,1,q===p?'#ff8097':playerCol(q.id));txt(q.free.toFixed(1)+'S',x+22,55,1,white)
  });
  drawLaser(a,p);
  let x=clamp(p.x,24,488);
  slab(x-22,p.y-48,44,14,'#9b123d');txt('IT '+a.chase.toFixed(1),x,p.y-44,1,white);
  for(let i=0;i<9;i++){let u=time*2+i*6.28/9;box(p.x+20*cos(u),p.y-16+18*sin(u),3,3,'#ff456c')}
 }
}
function specialGoal(g){
 let a=g.a;
 if(a.buddy)return a.goal;
 if(a.room&&!a.key)return a.done===a.clues.length?'STACK UP AND UNLOCK THE SAFE':a.done+'/'+a.clues.length+'  SEARCH BEHIND FURNITURE';
 if(a.bridge)return a.crossed<5?a.crossed+'/5   LAND ON EACH ISLAND IN ORDER':'TAP THE SWITCH ON THE LAST ISLAND';
 if(a.special===30)return whoName(g.players.find(p=>p.id===a.it)||g.players[0])+' IS IT    '+a.chase.toFixed(1)+'S   /   MATCH '+Math.ceil(a.match)+'S';
 if(a.ornaments)return a.lit===3?'TAP LIGHT AT THE TREE':a.lit+'/3  FIND THE ORNAMENTS';
 if(a.shopping)return a.done+'/3  MATCH PAINT. BAG THE GROCERIES!';
 if(a.course||a.key)return a.pads.filter(p=>p.on).length+'/'+a.pads.length+'   '+a.goal;
 return a.goal
}
function specialLabel(a,p){
 if(a.room&&!a.key)return p?.y<160&&p.x>310?'SAFE':'SEARCH';
 if(a.special===30)return p?.id===a.it?(a.grace>0||p.cool>0?'WAIT':'FIRE'):'DODGE';
 if(a.ornaments)return 'LIGHT';
 if(a.bridge&&(a.crossed<5||!near(p||{},a.pads[0],24,16)))return a.flash?'WAIT':'GLOW';
 if(a.shopping)return a.shopping.some(s=>abs(p?.x-s.x)<24)?'BAG':'PAINT';
 return 'USE'
}
function specialTip(g,p){
 let a=g.a;
 if(a.room&&!a.key)return a.done<a.clues.length?'SEARCH BY EACH QUESTION MARK':'STAND ON A PAL AND JUMP!';
 if(a.special===30)return p?.id===a.it?(a.grace>0?'GET READY TO FIRE':'FACE A PAL AND FIRE!'):a.charge?'JUMP OVER THE BEAM!':'DODGE FOR 10 SECONDS!';
 if(a.ornaments)return a.lit===3?'TAP LIGHT AT THE TREE':'JUMP THRU EACH ORNAMENT';
 if(a.bridge)return a.reveal?'REMEMBER WHERE TO JUMP':'TAP GLOW FOR A PEEK';
 if(a.beast)return a.listen?'FREEZE!':'JUMP OVER THE SQUEAKY TOYS';
 if(a.shopping)return 'PAINT. BAG A MATCHING ITEM.';
 if(a.special===20)return 'CLIMB TO THE RED SWITCH';
 return 'TAP USE ON EACH RED BUTTON'
}
function drawLaser(a,p){
 const d=p.facing,y=p.y-14,x=p.x;
 if(a.charge&&p.id===a.charge.owner){
  const lock=a.charge;
  for(let j=27;j<W;j+=14){
   let cx=x+j*lock.dir;if(cx>W||cx<0)break;
   box(cx-4,y-2,9,4,'#bb1745');box(cx-3,y-1,7,2,'#ffdb72')
  }
  const mid=clamp(x+lock.dir*101,70,442);
  pill('JUMP!  '+lock.left.toFixed(1),mid,y-29,lemon,106,1.5)
 }
 if(!a.grace&&!p.bot&&!p.cool){
  for(let j=30;j<512;j+=16)box(x+j*d,y,3,1,'#ff97af')
 }
 c.save();c.translate(round(x),round(y));c.scale(d,1);
 slab(8,-5,17,11,ink);box(11,-3,11,6,ice);box(11,1,10,2,'#4c74bd');
 slab(20,-6,7,13,ink);box(22,-4,3,9,a.grace||p.cool?'#876fa4':'#ff305f');
 box(12,-2,6,2,white);box(11,5,5,3,ink);
 if(a.charge)puff(26,0,round(4+4*(1-a.charge.left)),5,white,pink);
 c.restore();
 if(a.beam){
  const b=a.beam,L=Math.min(b.x,b.tx),w=abs(b.tx-b.x)+1;
  c.save();c.globalAlpha=clamp(b.life*8,0,1);
  box(L,b.y-6,w,13,'#ff3b784d');box(L,b.y-3,w,7,'#ff0c49');box(L,b.y-1,w,3,white);
  sparkle(clamp(b.tx,6,505),b.ty,lemon,2);c.restore()
 }
}
