// All fourteen pets are made from small pixel shapes. The little moth has her own two-foot rig.
const pets=['OTTER','BUNNY','REINDEER','PINK KITTY','TUXEDO','PUPPY','LAMB','MOTH','GLITZ','PEACH','BEAN','MOCHI','MISTY','SUNNY'];
const outfits=['ORIGINAL','SANTA','EAR MUFFS','GOLD CROWN','SNOW SCARF'];
const colors=[
 ['#ffa6c2','#de688d','#ffdde0','#ff799c','#58afa5'],
 ['#fff9ed','#cebbd9','#ffdfed','#d6bfea','#84c8e4'],
 ['#b989db','#8151ab','#ffe9ee','#653998','#b16dbb'],
 ['#ffacc5','#dc699b','#fff6eb','#ee84b4','#809be3'],
 ['#635272','#403455','#fff3ec','#342943','#6cdbcb'],
 ['#83e6c9','#4cadad','#defee5','#894d46','#77cb7e'],
 ['#fff0c5','#dfb395','#fff9da','#80d97e','#93cc76'],
 ['#d6d4f4','#9b97d0','#fff3fa','#ff799b','#aa86ea'],
 ['#29d5d0','#069ca4','#eeffff','#ff5949','#d583c5'],
 ['#ffab99','#ed6553','#fff9ee','#ff6247','#ce8d64'],
 ['#393447','#211e31','#ce6441','#f18a50','#60bcff'],
 ['#fffaff','#d9d7ee','#fffaff','#7777d9','#b996f7'],
 ['#92ded4','#4caab5','#e9ffff','#368bb2','#bc8953'],
 ['#ffe12c','#ff9f0d','#ffb51d','#ff6469','#f88aba']
];
function puff(x,y,a,b,color,shade,edge=ink){oval(x,y,a,b,edge);oval(x,y,a-1,b-1,shade);oval(x,y-1,a-1,b-2,color)}
function eye(x,y,r,col,blink,ouch){
 c.save();c.translate(x,y);c.scale(r,1);
 if(blink||ouch){line(-2,1,2,ouch?-1:0,ink,2);if(ouch)line(-2,1,2,3,ink);c.restore();return}
 slab(-3,-3,7,8,ink,2);box(3,-3,2,1,ink);box(3,-2,1,1,ink);
 box(-2,2,5,2,col);box(-1,3,2,1,'#fff7ef');box(-2,-2,2,2,'#fff');box(1,1,1,1,'#fff');box(0,-1,1,1,'#fff');
 c.restore()
}
function dress(skin,a,b){
 if(skin===1){
  for(let i=0;i<9;i++){let w=10-i,x=round(-i*.75);box(x-w,-8-i,w*2,1,ink);box(x-w+1,-8-i,w*2-2,1,'#e84058');box(x-w+2,-8-i,2,1,'#ff8991')}
  slab(-12,-10,24,6,ink);slab(-11,-9,22,4,'#ffdbe1');slab(-10,-9,20,3,white,1);
  line(-6,-16,-11,-13,ink,3);puff(-11,-13,3,3,white,'#f1bcdc')
 }else if(skin===2){
  slab(-13,-10,26,9,ink,4);slab(-12,-9,24,8,'#ff7d99',3);slab(-10,-7,20,8,a);
  for(let r of [-1,1])puff(12*r,0,4,5,'#ff95bf','#cb5888')
 }else if(skin===3){
  sprite(['.....o.....','o...oyo...o','oo.oywyo.oo','oyoyyyyyoyo','oyyyyyyyyyo','.oyyypy yyo.'.replace(' ',''),'.oyyyyyyyo.','.ooooooooo.'],{o:ink,y:lemon,w:white,p:'#e55d87'},-10,-16,2)
 }else if(skin===4){
  slab(-9,6,19,5,ink);box(-8,7,17,3,'#e73561');box(-6,7,3,3,white);box(2,7,3,3,white);
  slab(-9,9,6,7,ink,1);box(-8,9,4,6,'#dc2c53');box(-8,11,4,2,white)
 }
}
function pet(h,x,y,z=1,dir=1,skin=0,phase=time,walk=false,jump=false,ouch=false,paint='',blink=false){
 let [a,b,w,d,e]=colors[h],m=h===7,rabbit=h===1;
 const sway=round(sin(phase*15)),step=walk?sway*2:0,bob=jump?0:walk?round(abs(sin(phase*15))*2):round(0.52*sin(phase*3+h));
 c.save();c.translate(round(x),round(y));c.scale(z*dir,z);
 if(m){
  for(let r of [-1,1]){
   c.save();c.scale(r,1);let f=round((1+sin(phase*12))*2);
   for(let j=0;j<=1;j++){
    let x0=j?8:12,y0=j?-7:-14-f;
    for(let i=0;i<3;i++)line(4,-9,x0+4-f,y0, [ink,'#228cae','#48ced8'][i],7-i*2);
    puff(x0+3-f,y0+2, j?4:6,j?4:5,'#42c6d4','#228cae');box(x0+1-f,y0+2,3,2,j?d:white);box(x0+3-f,y0+1,2,1,white)
   }
   c.restore()
  }
 }else{
  const ty=-10-bob+round(1.7*sin(phase*5));
  if(h===8||h===9){
   const y0=ty+(h===9?-1:2);
   puff(-13,y0,7,4,h===9?d:a,b);puff(-17,y0-2,4,4,h===9?w:d,h===9?'#fdd4cb':'#cf4151');
  }else if(h===10){
   line(-11,-6,-17,ty,ink,3);line(-17,ty,-18,ty-5,ink,3);
   line(-11,-6,-17,ty,a,2);line(-17,ty,-18,ty-5,a,2)
  }else if(h===12){
   puff(-14,-5,6,3,a,b);puff(-18,-6+sway,3,2,a,b);box(-19,-7+sway,2,1,w)
  }else if(h===13){
   const tip=ty-9;
   line(-11,-4,-18,-7,ink,5);line(-18,-7,-19,tip,ink,5);
   line(-10,-4,-17,-7,b,3);line(-17,-7,-18,tip,a,3);
   puff(-17,tip,4,6,a,b);box(-19,tip-2,4,1,b);box(-18,tip+1,4,1,b)
  }else if(h===0){line(-11,-6,-20,ty+5,ink,5);line(-11,-5,-19,ty+6,a,3)}
  else if(h===3||h===4||h===5){for(let i=0;i<2;i++){line(-10,-5,-17,ty, i?a:ink,5-2*i);line(-17,ty,-15,ty-5,i?a:ink,5-2*i);c.translate(1,1)}c.translate(-2,-2);box(-14,ty-4,2,2,w)}
  else puff(-12,-9,4,4,w,b)
 }
 // Rear and front pairs move out of phase, with just one pair for the moth.
 for(let i=0;i<(m?2:4);i++){
  let s=i%2?1:-1,xx=(m?s*3:[-8,5,-4,9][i])+s*(i<2?step:-step);
  let yy=jump?(s>0?-5:-3):Math.min(0,s*(i<2?step:-step));
  slab(xx-3,-9+yy,6,9,ink,1);box(xx-2,-8+yy,4,7,i<2?b:a);box(xx-2,-3+yy,4,2,h===2||h===8||h===11?d:m?'#44c7d6':w)
 }
 c.translate(0,-bob-(m?0:2));
 puff(m?0:-2,-8,m?6:11,6,m?'#43bacb':a,m?'#3075ae':b);
 if(h===10)puff(-7,-8,9,5,a,b);
 if(h===11)for(let r of [-1,1])slab(r*7-3,-9,6,8,d);
 if(h===13){oval(1,-7,5,4,'#fff279');oval(2,-6,2,2,d);box(-2,-11,7,2,'#59ddd2')}
 if(h===9||h===10||h===12||h===8)oval(2,-8,5,5,w);
 if(m||h===4||h===5)oval(1,-7,4,3,m?d:w);
 if(h===6)for(let i=0;i<4;i++)oval(-10+4*i,-8+(i%2)*2,2,2,w);
 c.translate(m?0:3,m?-19:-17);
 for(let r of [-1,1]){
  c.save();c.scale(r,1);
  if(h===8||h===9){
   for(let i=0;i<11;i++){
    const x=13-floor(i*.09),y=-16+i;
    box(x-i,y,i+2,1,ink);if(i>0)box(x-i+1,y,i,1,d);
    if(i>=4)box(x-i+3,y,i-3,1,h===8?'#c7f8fd':'#ffd1d6')
   }
  }else if(h===11){
   puff(11,-8,6,6,d,'#5456ac');oval(11,-8,3,3,'#ff9cda')
  }else if(h===13){
   puff(10,-10,5,8,a,b);oval(10,-11,3,5,r<0?'#ff7493':'#52d5bc');oval(10,-10,2,3,r<0?'#c33d67':'#ffe850')
  }else if(m||rabbit){
   let end=m?-15:r===1?-13:-11,xx=m?8:r===1?9:13;
   line(5,-5,xx-2,end,ink,5);puff(xx,end,3,m?4:5,m?'#57d2ea':a,m?'#3691c5':b);line(6,-5,xx-1,end+1,m?'#41bbd7':a,3);box(xx-1,end-2,2,5,m?'#d9fffe':'#ffb5d3')
  }else if(h===2){
   puff(12,-5,5,3,a,b);box(12,-6,3,2,'#ed9dcc');
   for(let i=0;i<=1;i++){let co=i?white:ink,k=i?3:5;line(5+i,-6+i,12+i,-12+i,co,k);line(12+i,-12+i,12+i,-15+i,co,k);line(8+i,-8+i,7+i,-14+i,co,k)}
  }else if(h===3||h===4){
   for(let i=0;i<9;i++){box(10-i,-11+i,i+2,1,ink);if(i>0)box(11-i,-11+i,i,1,h===4&&r===1?w:a);if(i>2)box(12-i,-11+i,i-2,1,'#f086a1')}
  }else if(h===6){puff(13,-4,6,3,a,b);box(12,-4,5,2,'#f1aea9')}
  else if(h===0)puff(10,-6,3,3,a,b);
  c.restore()
 }
 puff(0,0,12,9,a,b);slab(-10,-5,21,11,a,4);oval(0,5,6,3,w);
 if(h===8){
  for(let r of [-1,1]){line(9*r,3,13*r,2,b,2);box(r*8-1,-6,2,1,w)}
  sparkle(-3,-6,w);box(2,-4,1,1,w);box(5,-7,1,1,w)
 }
 if(h===9){
  for(let r of [-1,1]){oval(r*7,4,4,2,'#ffe0d0');puff(11*r,3,3,2,a,b)}
  for(let i=-1;i<=1;i++)puff(i*3,-8+abs(i),4,5,w,'#ffc8c1');
  oval(1,-6,2,4,w)
 }
 if(h===10){
  for(let r of [-1,1]){puff(12*r,0,4,10,'#302a3c','#201d2b');oval(r*5,-5,2,1,d);oval(r*6,4,4,2,w)}
  oval(0,5,6,3,w);box(-2,3,4,2,ink)
 }
 if(h===11)for(let r of [-1,1]){oval(r*6,0,5,5,'#a69bdc');oval(r*6,-1,5,4,'#6864b6')}
 if(h===12)for(let r of [-1,1]){oval(7*r,4,4,2,'#b9ffff');box(8*r,3,2,1,w);box(4*r,5,1,1,d)}
 if(h===13){oval(-6,0,5,5,'#ff84aa');oval(0,4,4,3,'#fff47c');box(-1,-5,2,2,d);box(2,-7,2,2,b);box(-4,-8,2,1,b)}
 if(h===5)for(let r of [-1,1])puff(12*r,1,4,10,d,'#653743');
 if(h===4)for(let i=0;i<4;i++)box(-i,1+i,2*i+1,1,w);
 if(h===1||h===2||h===5||h===6||m){
  const hair=m||h===2?d:w;
  for(let j=-1;j<=1;j++){let v=(m||h===2)?5:3;oval(j*4,-6-abs(j),3,v,h===2?'#493271':m?'#cf527d':b);oval(j*4,-7-abs(j),3,v-1,hair);box(j*4-1,-9,1,3,m?'#ffc4d6':h===2?'#a477c2':white)}
  if(h===6){puff(-9,-9,3,3,'#acfb81','#6eb659');puff(-3,-9,3,3,'#acfb81','#6eb659');slab(-8,-10,4,4,d,1)}
 }else box(-6,-6,4,1,h===4?'#9583aa':w);
 for(let r of [-1,1]){eye(6*r,0,r,e,blink||mod(phase+h*.4,4.5)<.105,ouch);box(7*r-1,5,3,1,'#fc8fa7')}
 if(!blink&&!ouch&&mod(phase+h*.4,4.5)>=.105){
  for(let r of [-1,1]){
   if(h===11){box(6*r-2,-2,1,1,white);box(6*r,-2,1,1,white);box(6*r-2,-1,3,1,white);box(6*r-1,0,1,1,white)}
   if(h===8||h===9||h===12){box(6*r-1,-3,1,4,white);box(6*r-3,-2,4,1,white)}
  }
 }
 box(-1,4,3,1,h===10?ink:h===12?d:h===9?'#eb6644':h===5?'#793f45':'#c4496b');box(0,5,1,1,ink);box(-1,6,1,1,ink);box(1,6,1,1,ink);
 dress(skin,a,b);
 if(paint){c.globalAlpha=.64;slab(-11,-7,23,15,paint,6);slab(-12,8,21,6,paint,2);c.globalAlpha=1;box(-10,-7,17,3,paint);box(-8,-6,3,5,paint);box(2,-6,2,7,paint)}
 c.restore()
}
