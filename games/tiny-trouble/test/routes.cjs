// Complete rooms via the normal movement, jump and use inputs, without moving the player or objectives directly.
const make=require('./rig.cjs');
const {run}=make();
const result=run(`(()=>{
 const failed=[],completed=[];let trace=[];
 function solve(index){
  mode='solo';start(index,null,index%10===9);
  const g=game,a=g.a,p=g.players[0],i=inputs[0],bumps=a.bumps;
  let tick=0;
  function move(target=null,jump=false,use=false){
   let dir=target===null?0:target-p.x;
   i.right=dir>3;i.left=dir< -3;i.jump=jump;i.use=use;step(g);tick++;
   if(!Number.isFinite(p.x+p.y)||tick>13500)throw Error('timeout');
   if(g.won)return
  }
  function until(cond,fn,n=450){
   for(let ix=0;ix<n&&!g.won&&!cond();ix++)fn(ix);
   if(!g.won&&!cond())throw Error('stuck at '+[p.x,p.y].map(round)+' '+trace[trace.length-1]);
  }
  function goTo(x,dist=6,hop=false){
   trace.push('walk '+x);
   until(()=>abs(p.x-x)<dist,()=>move(x,hop&&p.support&&bumps.some(b=>abs(p.x-b)<48)));
   for(let j=0;j<10&&!g.won;j++)move()
  }
  function use(){move(null,false,true)}
  function rest(n){for(let j=0;j<n&&!g.won;j++)move()}
  function land(x){trace.push('land '+x);move(x,true);restMove(x,12);until(()=>p.support,()=>move(x));rest(8)}
  function restMove(x,n){for(let j=0;j<n;j++)move(x)}
  function hit(o){trace.push('switch '+o.x);until(()=>o.on,()=>move(o.x,p.support&&p.y>o.y+12,true),200)}
  function hopTo(x){goTo(x-21,7,true);land(x);goTo(x)}
  if(a.k===0){
   let [l,r,t]=a.platforms;
   goTo(l.x-8);land(l.x+35);
   for(let sw of a.pads)if(sw.x<l.x+l.w)hit(sw);
   goTo(l.x+l.w-6);land(r.x+27);if(!a.pads[0].on&&a.pads[0].x<r.x+r.w)hit(a.pads[0]);
   if(a.d){goTo(r.x+r.w-7);land(t.x+30);hit(a.pads[0]);if(a.pads.length>2){goTo(412,5,true);hit(a.pads[2])}}
  }else if(a.k===1){
   goTo(a.stack-30,6,true);land(a.stack);
   if(p.support!==3)land(a.stack);
   hit(a.pads[0]);if(a.pads[1]){goTo(411,6,true);hit(a.pads[1])}
   if(a.pads[2]){goTo(74,5,true);hit(a.pads[2])}
  }else if(a.k===2){
   for(let j=0;j<a.boxes.length;j++){
    let b=a.boxes[j],sw=a.pads[j];if(j)land(a.boxes[0].x+51);
    if(b.x>sw.x){goTo(b.x-34);land(b.x+44);goTo(b.x+34)}
    trace.push('push '+b.x+' to '+sw.x);
    until(()=>b.lock,()=>move(sw.x))
   }
   if(a.pads.length>2){let o=a.pads[2];until(()=>o.on,()=>move(o.x,p.support&&p.y>o.y+12,true))}
  }else if(a.duel){
   let q=g.players[1];trace.push('duel');
   until(()=>unlocked(a),j=>{
    let gift=a.drops.filter(b=>b.wait<=0).sort((l,r)=>abs(l.x-p.x)-abs(r.x-p.x))[0];
    move(a.pop&&!p.carry?gift?.x||255:q.x,q.y<p.y-16&&p.support&&abs(p.x-q.x)<53,j%7===0&&(a.pop?p.carry&&q.immune<=0:true))
   },8200)
  }else if(a.k===4){
   for(let z of a.zones){
    trace.push('paint '+z.bucket);
    until(()=>z.got,()=>move(z.bucket,p.support&&bumps.some(b=>abs(p.x-b)<55&&p.x<b),true))
   }
  }else if(a.k===5){until(()=>a.done,()=>move(a.light==='GO'?480:null,a.light==='GO'&&p.support&&bumps.some(b=>p.x<b&&b-p.x<44)),2800)}
  else if(a.k===7){
   for(let j of a.tune){let b=a.lamps[j];goTo(b.x,6,true);until(()=>p.y===F,()=>move());use()}
  }else if(a.k===9){
   if(a.pads.length===4)hit(a.pads[3]);
   for(let j=0;j<Math.min(2,a.pads.length);j++){
    let x=a.springs[j],o=a.pads[j];
    trace.push('spring '+x);
    until(()=>p.vy< -400,()=>move(x,p.support&&bumps.some(b=>abs(b-p.x)<40&&b>p.x)));
    until(()=>o.on,()=>move(o.x,false,true))
   }
   if(a.pads.length>=3){goTo(445,6,true);hit(a.pads[2])}
  }
  trace.push('exit '+JSON.stringify(a.pads));
  until(()=>g.won,()=>move(483,p.support&&(a.boxes.some(b=>b.x>p.x&&b.x-p.x<48)||bumps.some(b=>abs(p.x-b)<50)),true),1200);
  return g.elapsed
 }
 for(let i=0;i<100;i++){
  trace=[];try{completed.push(solve(i))}catch(e){failed.push([i+1,e.message,trace.slice(-2)])}
 }
 return {failed,completed:completed.length}
})()`);
console.log(result.completed+' of 100 original solo paths passed.');
if(result.failed.length){console.log(JSON.stringify(result.failed).slice(0,2400));process.exitCode=1}
