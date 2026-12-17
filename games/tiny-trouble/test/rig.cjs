const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm');
module.exports=function rig(db={},opt={}){
const cvs=createCanvas(1024,576),handlers={};
Object.assign(cvs,{style:{},addEventListener(n,f){handlers[n]=f},setPointerCapture(){},getBoundingClientRect(){return {width:1024,height:576,left:0,top:0}}});
let env=vm.createContext({console,document:{getElementById:id=>id==='play'?cvs:{style:{},blur(){},focus(){},addEventListener(){}},body:{clientWidth:1024,clientHeight:576},createElement:()=>createCanvas(1,1),addEventListener(){}},window:{matchMedia:()=>({matches:false}),addEventListener(){},innerWidth:1024,innerHeight:576},getComputedStyle:()=>({paddingLeft:'0',paddingRight:'0',paddingTop:'0',paddingBottom:'0'}),innerWidth:1024,innerHeight:576,localStorage:{getItem:k=>db[k],setItem:(k,v)=>db[k]=v},navigator:{maxTouchPoints:0},requestAnimationFrame(){},crypto,performance,fetch,AbortSignal,AbortController,setTimeout,clearTimeout,setInterval,clearInterval,location:{protocol:'file:'},...opt});
let run=s=>vm.runInContext(s,env);
for(let n of ['base','audio','art','scenery','decor','special','actions','special-art','challenges','world','buddy','buddy-art','play','draw','network',opt.WebSocket?'rooms':'relay','menu','dialog','events'])if(fs.existsSync('src/'+n+'.js'))run(fs.readFileSync('src/'+n+'.js','utf8'));
function snap(name,s='home()'){run('buttons=[];'+s);fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/'+name+'.png',cvs.toBuffer('image/png'))}
return {run,snap,handlers,env}}
