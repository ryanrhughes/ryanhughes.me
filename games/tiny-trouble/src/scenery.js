// Painted once at native pixel resolution. Snowflakes, lamps and glints move above it.
const backgrounds={};
function pine(x,y,z,lo,hi,snow,lights=false){
 c.save();c.translate(x,y);c.scale(z,z);box(-2,-20,5,20,lo);
 for(let i=0;i<4;i++){
  let a=18-3*i,base=-5-11*i;
  for(let j=0;j<a+5;j++){
   let k=round(a*(1-j/(a+5))),d=j%6===0?1:0;
   box(-k,base-j,k*2+1,1,lo);if(j>3)box(-k+d,base-j,k+2,1,hi);
   if(j>6)box(-k,base-j,k*2+1,1,snow)
  }
  for(let j=-1;j<2;j++)slab(j*(a-7)-3,base-9+(1-abs(j))*2,7,4,snow,1);
  if(lights&&i<3)for(let j=0;j<4;j++)box(-a+3+j*(a-3)*.6,base-4-j%2*2,2,2,[pink,mint,lemon,white][(j+i)%4])
 }
 c.restore()
}
function cottage(x,y,z,roof){
 c.save();c.translate(x,y);c.scale(z,z);
 box(-23,-34,46,34,'#422d60');box(-21,-33,42,32,'#af5873');
 for(let j=0;j<8;j++)box(-21,-31+4*j,42,1,'#834674');
 box(9,-54,8,21,ink);box(10,-53,6,19,'#ae5674');box(7,-56,12,4,white);
 for(let i=0;i<25;i++){let w=29-i;box(-w,-29-i,w*2,1,ink);if(i>2)box(-w+2,-29-i,w*2-4,1,roof);if(i>5){box(-w,-29-i,6,1,'#ffe9fb');box(w-6,-29-i,6,1,'#bbc9fc')}}
 slab(-8,-55,16,6,white);slab(-29,-32,58,6,'#cecafa');slab(-29,-34,58,6,white);
 for(let i=-24;i<25;i+=6)box(i,-27,3,3,[mint,lemon,pink,ice][(i+24)/6%4]);
 for(let i of [-14,14]){box(i-5,-20,10,13,ink);box(i-4,-19,8,11,'#ffb350');box(i-4,-18,8,6,'#fff093');box(i,-19,1,11,'#a95869');box(i-4,-14,8,1,'#a95869');slab(i-6,-8,12,3,white,1)}
 slab(-6,-19,12,19,ink);slab(-4,-17,8,16,'#725091');box(1,-9,2,2,lemon);
 oval(0,-41,5,5,ink);oval(0,-41,4,4,'#ffdc81');box(-4,-41,9,1,roof);box(0,-45,1,9,roof);c.restore()
}
function cloud(x,y,w,col){
 slab(x,y,w,5,col);slab(x+w*.15,y-5,w*.65,7,col,3);slab(x+w*.33,y-10,w*.24,9,col,4);box(x+w+4,y+3,9,2,col)
}
function sky(theme){
 if(backgrounds[theme])return backgrounds[theme];
 return backgrounds[theme]=cache(W,H,()=>{
 seed=3405;
 const home=theme==='home',night=theme==='night'||theme==='candy',dawn=theme==='dawn',field=theme==='mint';
 const base=home?166:225;
 box(0,0,W,H,gradient(0,base,...(home?['#4a4299','#ab7dcc','#ffb3b3','#ffe098']:night?['#252063','#44469c','#8374d1','#f8acd3']:dawn?['#a265ac','#ff98a1','#ffd48e','#ffedca']:field?['#3b91b9','#64dddc','#b1f2e2','#ffecae']:['#4860ae','#75bce5','#d5edf7','#ffe0e8'])));
 for(let i=0;i<92;i++){let x=rand()*512,y=rand()*118;if(i%12===0)sparkle(x,y,'#ffdfbc');else box(x,y,1+i%2,1+i%2,'#ffffff99')}
 let sunX=home?408:388,sunY=home?87:98;
 for(let i=5;i>=1;i--)oval(sunX,sunY,17+6*i,17+6*i,'#fff5b511');
 oval(sunX,sunY,17,17,'#fff5bf');if(night)oval(sunX-7,sunY-6,15,15,'#5550a2');
 for(let i=0;i<17;i++)cloud(rand()*565-75,48+rand()*(base-85),30+rand()*64,night?'#ffcaff28':'#fff6ec66');
 if(night){
  for(let x=0;x<512;x+=3)box(x,26+12*sin(x/54),3,48+15*sin(x/38),gradient(22,82,'#4eeaff00','#71fff649','#a6e4ff00'))
 }
 for(let k=0;k<2;k++){
  for(let i=-1;i<8;i++){
   let mid=i*93+rand()*50,top=base-76+rand()*45+k*22;
   let col=night?['#6764b6','#514f99']:home||dawn?['#bf84b6','#926dae']:['#77b1d5','#6398c6'];
   for(let j=0;j<91;j++){let a=floor(j*1.21)+floor(sin(j/3)*2);box(mid-a,top+j,a*2+1,1,col[k]);box(mid-a,top+j,a,1,'#ffffff22');
    if(j<14){box(mid-a,top+j,a*2,1,night?'#afa9e9':'#ffe5f0');if(j>=8)box(mid-4,top+j,2*(j-7),1,col[k])}
   }
  }
 }
 for(let i=-6;i<540;i+=7)pine(i,base-10+9*sin(i/28),.35+rand()*.4,night?'#484085':'#63649d',night?'#544e92':'#8278b8',night?'#7872b7':'#bea6dc');
 for(let i=0;i<6;i++){let y=base-17+i*4;for(let x=0;x<W;x+=2)box(x,y+6*sin(x/40+i*.2),2,78,night?['#989cde','#bcbdee','#8988cf','#8586c5','#7879bc','#7979b7'][i]:['#ffedf8','#c2c9f4','#a5b8f0','#adbbef','#cad8ff','#a3c6fb'][i])}
 for(let i=0;i<7;i++){let x=i*81+22;pine(x,base-9,.56+rand()*.38,'#44447b','#5463a0','#beccfb',true)}
 if(home){cottage(51,169,1.51,'#cb4b72');cottage(454,166,1.26,'#7c4271');cottage(105,153,.69,'#a64c68');cottage(403,156,.7,'#994573')}
 else{cottage(54,213,.97,'#a55a8c');cottage(327,209,.8,'#bd5474');cottage(460,210,.96,'#8a5184')}
 for(let r of [-1,1])for(let i=0;i<2;i++)pine((r<0?0:512)-r*(i*31-3),base+9,(home?2.63:1.56)-i*.73,'#353266','#355689','#a2cbf2',true);
 if(home){
  for(let x=0;x<W;x++){let y=169+round(2*sin(x/21));box(x,y,1,130,'#7169bb');box(x,y,1,14,'#afb8f5');box(x,y+2,1,8,'#b8defb');box(x,y-2,1,8,'#fff8fa');box(x,y+12+round(2*cos(x/6)),1,3,'#584e94')}
  box(0,190,512,98,gradient(190,287,'#6858aa','#393374','#282151'));
  for(let i=0;i<540;i++)box(rand()*512,184+rand()*110,rand()*6+1,2,'#caaaff24');
  for(let r of [-1,1]){c.save();if(r<0){c.translate(512,0);c.scale(-1,1)}
   for(let i=0;i<4;i++)pine(i*30,294,2.1-i*.35,'#252149','#383567','#655894');
   c.restore()}
 }else box(0,0,W,H,'#3024531e')
 })
}
function stringLights(x,y,w,h,n){
 let old=y;for(let i=0;i<=w;i++){let cy=y+sin(i/w*Math.PI)*h;line(x+i,old,x+i,cy,ink,2);old=cy}
 for(let j=0;j<n;j++){let u=(j+.5)/n,xx=x+u*w,yy=y+sin(u*Math.PI)*h;
  box(xx-1,yy,3,4,ink);let col=[lemon,'#ff7794',mint,'#ffbd58',ice][j%5];
  if(sin(time*3+j)>-.45)oval(xx,yy+5,6,6,col+'24');puff(xx,yy+5,3,4,col,col);box(xx-1,yy+3,1,2,white)
 }
}
function snow(n=50){for(let i=0;i<n;i++){
 const t=reduced?0:time;let x=mod(i*71+sin(t*.6+i)*9,512),y=mod(i*137+t*(4+i%11),259);
 if(i%17===0)sparkle(x,y,'#fff8ffbb');else box(x,y,i%4?1:2,i%4?1:2,'#fff8ffba')
}}
function shop(){
 if(backgrounds.shop)return backgrounds.shop;
 return backgrounds.shop=cache(W,H,()=>{
  seed=402;box(0,0,W,H,'#475486');
  for(let i=0;i<12;i++){box(i*48,0,2,225,'#344372');box(i*48+2,0,1,225,'#616597')}
  box(0,52,W,32,'#293865');box(0,54,W,25,'#4679b5');box(0,79,W,3,'#f8b677');
  for(let i=0;i<4;i++){let x=24+i*132;slab(x,42,72,6,'#b4d2eb');box(x+3,47,66,2,white);box(x+9,49,54,36,gradient(49,85,'#f9fff535','#f9fff500'));txt('AISLE 0'+(i+1),x+35,64,1,white)}
  for(let i=0;i<5;i++){let x=i*112-13;box(x,105,100,117,'#25264e');
   for(let j=0;j<4;j++){let y=126+27*j;box(x,y,100,6,'#9796bf');box(x,y+1,100,4,'#575587');
    for(let a=x+3;a<x+90;a+=11){let h=9+rand()*9;let color=['#9fcbbc','#839bdb','#c97ba9','#d29c95','#ab88cb'][floor(rand()*5)];
     slab(a,y-h,9,h,color,1);box(a,y-h+2,9,2,'#ffffff70');box(a+2,y-6,5,4,'#51377355');box(a,y+1,5,3,'#d4b398')}
   }
  }
  box(0,0,W,H,'#1d24434f')
 })
}
