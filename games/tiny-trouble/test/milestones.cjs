const assert=require('node:assert/strict'),make=require('./rig.cjs'),{run,snap}=make();
run(`function check(val,s){if(!val)throw Error(s)}
function route(n){
 mode='solo';start(n-1);
 const g=game,a=g.a,p=g.players[0],i=inputs[0];
 function move(x=null,jump=false,use=false){
  i.left=x!=null&&p.x>x+2;i.right=x!=null&&p.x<x-2;i.jump=jump;i.use=use;step(g);
 }
 function wait(n){for(let j=0;j<n&&!g.won;j++)move()}
 function until(test,fn,n=420){
  for(let j=0;j<n&&!test()&&!g.won;j++)fn();
  check(test()||g.won,'stuck at '+round(p.x)+','+round(p.y)+' '+p.support+' after '+g.age.toFixed(2)+'s');
 }
 function walk(x){until(()=>abs(p.x-x)<6,()=>move(x));wait(11)}
 function land(x){move(x,true);until(()=>p.support,()=>move(x));wait(11)}
 function use(){move(null,false,true)}
 function exit(){
  if(g.won)return;
  until(()=>g.won,()=>move(482,p.support&&a.bumps.some(b=>b>p.x&&b-p.x<40),true),760);
 }
 if(a.room){
  for(let clue of a.clues){walk(clue.x);use()}
  check(a.done===a.clues.length,'clues');
  walk(322);land(361);check(p.support===3,'pal missing');
  land(382);check(p.y===140,'missed upper shelf');use();check(a.keeper===0,'keypad');
  for(let x of a.code)chooseAction('digit',(x+1)%10);
  check(!a.key&&a.error>0,'error was ignored');wait(74);
  let wall=a.clues.map(cl=>a.code[a.order.indexOf(cl.i)]);
  for(let v of a.order)chooseAction('digit',wall[v]);
  check(a.key,'missing key');
  if(a.finale){walk(217);if(p.y!==131){walk(111);land(122);use();land(218);use()}else{use();walk(129);use()}}
 }
 if(n===20){walk(40);land(91);land(185);land(282);land(382);use()}
 if(n===30){until(()=>g.won,()=>move(250,false,a.it===p.id),6000);check(!!a.summary,'no result')}
 if(n===40){walk(37);land(104);land(199);land(301);walk(415);use()}
 if(n===50){
  for(let v=0;v<4;v++)chooseAction('question',v);
  check(a.asked.length===4,'questions');
  chooseAction('guess',(a.secret+1)%6);check(a.wrong.length===1,'guess');
  chooseAction('guess',a.secret);wait(140);check(g.won,'missing guess result')
 }
 if(n===60){wait(390);use();check(a.reveal>0,'glow');walk(45);for(let v of [87,171,255,339,423])land(v);check(a.crossed===5,'bridge '+a.crossed);use()}
 if(n===70){walk(85);land(181);walk(225);land(322);wait(160);walk(336);land(436);use()}
 if(n===80){for(let j=0;j<3;j++){walk(a.zones[j].bucket);use();walk(a.shopping[j].x);use()}check(a.done===3,'shopping')}
 if(n===90){
  land(80);use();walk(94);land(177);use();
  until(()=>p.vy< -400,()=>move(334,p.support&&p.x<246&&p.x>198));
  until(()=>p.support,()=>move(398));use()
 }
 if(!g.won)check(a.open||unlocked(a),'goal incomplete '+JSON.stringify(a.pads)+' at '+round(p.x)+','+round(p.y));
 exit();check(g.won,'not completed');draw();return g.elapsed/10
}`);
let missed=0;
for(let n=10;n<=100;n+=10){
 try{console.log(n,run('route('+n+')'),'seconds')}
 catch(e){console.log(n,e.message);snap('failure'+n,'draw()');missed++}
}
assert.ok(run('new Set(Array.from({length:25},()=>{start(9);return game.a.code.join("")})).size>10'));
assert.ok(run('holiday(new Date(2026,11,25,23,59))&&!holiday(new Date(2026,11,26,0,0))&&!holiday(new Date(2027,0,1))'));
run('mode="duo";start(29);game.ready=0;for(let i=0;i<900;i++)step(game)');
assert.ok(run('game.won&&game.a.summary.includes("ESCAPE")'));
run('start(29);game.ready=0;game.players[0].x=250;game.players[1].x=314;var originalIt=game.a.it;for(let j=0;j<75;j++)step(game);inputs[originalIt].use=true;step(game)');
assert.ok(run('game.a.it!==originalIt&&game.a.chase===10&&game.a.beam.life>0'));
assert.ok(run('game.events.some(e=>e.type==="bonk")'));
run('for(let j=0;j<5400;j++){if(j%225===0)inputs[game.a.it].use=true;step(game)}');
assert.ok(run('game.won&&game.a.summary.includes("FREE")'));
run('game=newGame(29,[character(0),character(1),{id:2,h:6,skin:3}]);resetInputs();game.ready=0;let first=game.a.it;for(let j=0;j<905;j++)step(game)');
assert.ok(run('!game.won&&game.a.it!==first&&game.players.filter(p=>p.points===1).length===2'));
run('for(let j=0;j<4520;j++)step(game)');assert.ok(run('game.won&&game.a.results.length===3'));
run('start(49);chooseAction("guess",game.a.secret,1);check(!game.a.delay,"wrong player");chooseAction("guess",game.a.secret,0);for(let j=0;j<110;j++)step(game);check(game.a.playerTurn===1,"turn order");chooseAction("guess",game.a.secret,1);for(let j=0;j<110;j++)step(game)');
assert.ok(run('game.won&&game.a.summary==="TIE GAME"'));
run('start(9);chooseAction("say",5,0);chooseAction("say",1000,1)');assert.ok(run('game.players[0].said===5&&game.players[1].said===undefined'));
run('start(9,null,true);check(game.a.springs.length>0,"classic missing")');
console.log('Duel timeout, pass, full match, group resets, mystery turns, elf dates, chat and Classic passed.');
if(missed)process.exitCode=1;
