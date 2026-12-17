const W=512,H=288,canvas=document.getElementById('play'),codeBox=document.getElementById('code'),stage=document.getElementById('stage');
let c=canvas.getContext('2d',{alpha:false});c.scale(2,2);c.imageSmoothingEnabled=false;
const ink='#302043',deep='#211938',white='#fffaf0',lemon='#ffe56d',pink='#ff8ab5',ice='#98f5ff',mint='#85f2bc',lilac='#d5b4ff';
const abs=Math.abs,sin=Math.sin,cos=Math.cos,round=Math.round,floor=Math.floor;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const mod=(v,n)=>((v%n)+n)%n;
const range=n=>Array.from({length:n},(_,i)=>i);
let seed=911;function rand(){return (seed=seed*16807%2147483647)/2147483647}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function slab(x,y,w,h,col,r=2){r=Math.min(r,floor(w/2),floor(h/2));box(x+r,y,w-r*2,h,col);box(x,y+r,w,h-r*2,col);if(r>=3)box(x+1,y+1,w-2,h-2,col)}
function line(x,y,X,Y,col,d=1){let n=Math.max(abs(X-x),abs(Y-y),1);for(let i=0;i<=n;i++)box(x+i*(X-x)/n,y+i*(Y-y)/n,d,d,col)}
function oval(x,y,a,b,col){for(let i=-b;i<=b;i++){let w=round(a*Math.sqrt(1-(i/(b+.45))**2));box(x-w,y+i,w*2+1,1,col)}}
function gradient(y,end,...colors){let g=c.createLinearGradient(0,y,0,end);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function sprite(rows,pal,x,y,z=1){rows.forEach((row,j)=>[...row].forEach((a,i)=>{if(pal[a])box(x+i*z,y+j*z,z,z,pal[a])}))}
function cache(w,h,fn){let old=c,b=document.createElement('canvas');b.width=w;b.height=h;c=b.getContext('2d');c.imageSmoothingEnabled=false;fn();c=old;return b}
const glyph={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101311110f',H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11111319110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',
 '!':'04040404040004','?':'0e110102040004','.':'00000000000606',',':'00000000000408',':':'00040000000400','+':'0004041f040400','-':'0000000e000000','/':'01010204081010',"'":'04040800000000','(':'02040808080402',')':'08040202020408','&':'0c12140815120d','<':'02040810080402','>':'08040201020408','=':'00001f001f0000','%':'19190204081313','#':'0a0a1f0a1f0a0a'};
let fontCache={};
function letters(str){
 str=String(str).toUpperCase();if(fontCache[str])return fontCache[str];
 if(Object.keys(fontCache).length>340)fontCache={};
 const cells=[];let x=0;for(let a of str){let g=glyph[a];if(!g){x+=4;continue}
 let cols=[];for(let j=0;j<7;j++){let n=parseInt(g.slice(j*2,j*2+2),16);for(let i=0;i<5;i++)if(n&(16>>i))cols.push([i,j])}
 let left=Math.min(...cols.map(p=>p[0])),right=Math.max(...cols.map(p=>p[0]));
 for(let [i,j]of cols)cells.push([x+i-left,j]);x+=right-left+2}
 return fontCache[str]={cells,w:x-1}
}
const tw=(s,z=1)=>letters(s).w*z;
function txt(s,x,y,z=1,col=white,align='center',shadow=false,limit=505){
 const {cells,w}=letters(s);let scale=Math.min(z,limit/w);let left=x-(align==='center'?w*scale/2:align==='right'?w*scale:0);
 c.save();c.translate(round(left*2)/2,round(y*2)/2);c.scale(scale,z);if(shadow){c.fillStyle=shadow===true?ink:shadow;for(let [i,j] of cells)c.fillRect(i,j+1,1,1)}
 c.fillStyle=col;for(let [i,j] of cells)c.fillRect(i,j,1,1);c.restore()
}
function frame(x,y,w,h,base='#453462',edge='#8470b3'){
 slab(x,y+2,w,h,deep,5);slab(x,y,w,h,ink,5);slab(x+2,y+2,w-4,h-4,edge,4);slab(x+3,y+4,w-6,h-7,base,3)
}
function sparkle(x,y,col=white,z=1){box(x,y-3*z,z,7*z,col);box(x-2*z,y,5*z,z,col);box(x-z,y-z,z*3,z*3,col);box(x,y,z,z,'#fff')}
function star(x,y,z=1,on=true){sprite(['....o....','...oyo...','...owo...','ooowyyooo','oyyyyyyyo','.oyyyyyo.','..oyyyo..','.oyyoyyo.','.ooo.ooo.'],{o:on?'#913e55':'#392951',w:on?'#fffde0':'#776790',y:on?'#ffdc45':'#76658a'},x-4*z,y-4*z,z)}
function heart(x,y,col=pink,z=1){sprite(['.oo.oo.','owrorro','orrrrro','.orrro.','..oro..','...o...'],{o:ink,r:col,w:white},x-3*z,y-3*z,z)}
const saveKey='tinytrouble:01';let prefs={hero:7,hat:0,second:3,hat2:1,mute:false,music:true,stars:{},best:{},last:0};
try{let old=JSON.parse(localStorage.getItem(saveKey));if(old&&old.stars&&old.best)Object.assign(prefs,old)}catch{}
function save(){try{localStorage.setItem(saveKey,JSON.stringify(prefs))}catch{}}
let time=0,view='home',game=null,party=null,mode='solo',picked=prefs.last,overlay='',edit=0,notice='',noticeUntil=0,page=0;
let buttons=[],hoverX=-50,hoverY=-50,heldPointers=new Map(),inputs=[],fx=[],spark=[],clock=0;
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function notify(s,d=2.5){notice=s;noticeUntil=time+d}
function myID(){return party?.id??0}
function guest(){return party?.role==='guest'}
function total(){return Object.values(prefs.stars).reduce((s,n)=>s+n,0)}
function character(i){return {id:i,h:i?prefs.second:prefs.hero,skin:i?prefs.hat2:prefs.hat}}
