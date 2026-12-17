// Chapter illustrations are rasterized just once. Foreground items stay high contrast.
function peppermint(x,y,r,col){
 box(x-3,y,6,F-y,'#724782');box(x-2,y,4,F-y,'#fff3ec');
 for(let j=y;j<F;j+=10)box(x-2,j,4,4,col);
 oval(x,y,r+2,r+2,'#693d77');oval(x,y,r+1,r+1,white);
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
  let d=Math.hypot(j,i);
  if(d<=r&&sin(Math.atan2(j,i)*5+d*.36)>0)box(x+i,y+j,1,1,col)
 }
 box(x-r*.45,y-r*.7,6,2,white);box(x-r*.65,y-r*.5,3,4,white)
}
function cane(x,y,r){
 c.save();c.translate(x,y);c.scale(r,1);
 for(let i=0;i<3;i++){
  let color=['#693a69','#f4729a','#ffe8e8'][i],w=16-i*2;
  for(let j=0;j<26;j++){
   let t=Math.PI*j/25;if(i!==2||floor(j/4)%2===0)slab(17-17*cos(t)-w/2,-17*sin(t)-w/2,w,w,color,4)
  }
  for(let j=0;j<F-y;j++)if(i!==2||j%20<9)box(-w/2,j,w,1,color)
 }
 c.restore()
}
function festive(a){
 if(a.k===4)return;
 const key='set'+a.theme;
 if(!backgrounds[key])backgrounds[key]=cache(W,H,()=>{
  if(a.theme==='candy'){
   cane(17,117,1);cane(491,136,-1);peppermint(64,156,25,'#ff608b');peppermint(440,151,19,'#5bd7d7');
   for(let j=0;j<13;j++){
    let x=j*42,y=208+round(9*sin(j));
    puff(x,y,25,18,j%2?'#f6aaca':'#dbabef','#ae7dc0','#674c9d');
    box(x-11,y-11,5,2,white);box(x+11,y-5,6,2,lemon)
   }
  }else if(a.theme==='mint'){
   let cols=['#ffacc5','#ffcc83','#fdf1a7','#a5eece','#97d9ff','#bcabed'];
   for(let x=0;x<295;x++){let y=192-Math.sqrt(210**2-(x-108)**2)*.57;for(let j=0;j<6;j++)box(x,y+j*5,1,6,cols[j]+'92')}
   for(let i=0;i<3;i++)cloud(180+i*33,116+i*3,68,'#ffffffbc');
   for(let j=0;j<5;j++)pine(9+j*118,226,1.33-.16*(j%4),'#417798','#509b9e','#c3eadf',true)
  }else if(a.theme==='night'){
   for(let j=0;j<14;j++){let x=(j+.5)*37,y=46+round(16*sin(j*.8));
    box(x,0,1,y,'#4b4391');star(x,y,1,j%3!==2);sparkle(x-14,y-8,ice)
   }
  }else if(a.theme==='snow'){
   for(let side of [0,1]){
    let x=side?406:34;
    puff(x,201,18,18,white,'#b9cef7','#6f75b3');puff(x,176,13,12,white,'#b9cef7','#6f75b3');
    for(let i of [-1,1])box(x-1+5*i,173,3,3,ink);
    box(x,177,7,2,'#ef8747');box(x-11,186,22,4,'#fb6895');box(x+4,187,5,13,'#fb6895');
    slab(x-16,162,33,5,ink);slab(x-10,150,21,14,ink);box(x-10,158,21,4,'#e74869')
   }
  }
 });
 c.save();c.globalAlpha=.65;c.drawImage(backgrounds[key],0,0);c.restore();
 if(a.theme==='night')for(let i=0;i<12;i++)sparkle(i*46+sin(time+i)*6,109+44*sin(i*7+time*.4),'#ffe37d94')
}
function banner(g){
 if(g.a.duel||g.age>2.35||g.a.k===5||g.a.k===7||g.a.k===4||overlay)return;
 c.save();c.globalAlpha=clamp((2.35-g.age)/.45,0,1);slab(173,43,166,17,'#3e2c63db',4);
 txt(chapters[g.a.d]+'    '+(g.a.k+1)+'/10',256,48,1,white);c.restore()
}
