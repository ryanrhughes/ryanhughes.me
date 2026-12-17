const assert=require('node:assert/strict'),make=require('./rig.cjs'),fs=require('node:fs');
const db={},s=make(db),{run,handlers}=s;
function click(id,ptr=10,hold=false){
 run('draw()');
 const b=run('buttons.find(b=>b.id==='+JSON.stringify(id)+')');
 assert.ok(b,id);
 handlers.pointerdown({clientX:2*b.x+b.w,clientY:2*b.y+b.h,pointerId:ptr,preventDefault(){}});
 if(!hold)handlers.pointerup({pointerId:ptr})
}
click('PETS');click('pet6');click('next');click('DONE');assert.equal(run('prefs.hat'),1);
click('FRIENDS');click('TWO PLAYERS');click('pet7');click('PLAYER 2');click('pet3');click('PLAY 1');
assert.equal(run("game.players.map(p=>p.h).join(',')"),'7,3');
click('pad0:right',1,true);click('pad1:right',2,true);click('pad0:jump',3,true);click('pad1:jump',4,true);
run('for(let i=0;i<18;i++)step(game)');
assert.ok(run("game.players.every(p=>p.y<210&&p.vx>0)"));
for(let i=1;i<=4;i++)handlers.pointerup({pointerId:i});
assert.ok(run('inputs.every(v=>!v.left&&!v.right)'));
click('help');assert.equal(run("overlay"),'hint');click('GOT IT');click('pause');click('RESTART');assert.equal(run('game.age'),0);
click('pause');click('LEVELS');click('next');click('level20');click('PLAY 20');assert.equal(run('game.level'),19);
run("start(1);game.players[0].x=game.a.stack;game.players[1].x=game.a.stack;inputs[1].jump=true;for(let i=0;i<60;i++)step(game)");
assert.equal(run('game.players[1].support'),3);
run('inputs[1].jump=true;for(let i=0;i<53;i++)step(game)');
assert.equal(run('game.players[1].y'),143);
run('inputs[1].right=true;for(let i=0;i<21;i++)step(game);inputs[1].use=true;step(game)');
assert.ok(run('game.a.open'));
console.log('Pet picker, four simultaneous touches, releases, hint, pause, restart, levels, two-player head stack and latch OK.');
run('start(9,null,true);game.players[0].x=game.a.pads[0].x;game.players[0].y=game.a.pads[0].y;inputs[0].use=true;step(game)');
assert.ok(!run('game.a.open'));
run('game.players[1].x=game.a.hold.x;inputs[0].use=true;step(game)');
assert.ok(run('game.a.open'));
run('start(7);for(let id of [0,0,1,0]){let p=game.players[id];p.x=game.a.lamps[game.a.tune[game.a.done]].x;inputs[id].use=true;step(game)}');
assert.equal(run('game.a.done'),3);
run('start(5);game.players[0].x=461;step(game)');
assert.ok(!run('unlocked(game.a)'));
run('game.players[1].x=461;step(game)');assert.ok(run('unlocked(game.a)'));
run('start(4);game.players[0].x=game.a.zones[0].bucket;inputs[0].use=true;step(game);game.players[0].x=130;game.age=2;step(game)');
assert.equal(run('game.players[0].paint'),run('paintColors[0]'));
run('game.players[1].x=game.a.clerk;step(game)');assert.equal(run('game.players[1].x'),26);
console.log('Co-op pressure pad, alternating bells, team finish, paint and detection OK.');
run('start(3);game.ready=0;game.players[0].x=99;step(game);inputs[0].use=true;for(let j=0;j<115;j++)step(game)');
assert.equal(run('game.players[0].points'),1);assert.ok(run('game.players[1].dead>0'));
run('for(let j=0;j<60;j++)step(game)');assert.equal(run('game.players[1].dead'),0);
run('start(6);game.ready=0;game.players[1].x=77;inputs[0].use=true;step(game)');
assert.equal(run('game.players[0].points'),1);
run('start(8);game.ready=0;game.players[1].x=77;inputs[0].use=true;for(let j=0;j<2300;j++)step(game)');
assert.equal(run('game.players[0].points'),1);assert.ok(run('unlocked(game.a)'));
run('game.players[0].x=482;inputs[0].use=true;step(game)');
assert.ok(run('game.won'));
click('REPLAY');assert.equal(run('game.level'),8);assert.equal(run('game.players[0].points'),0);
assert.ok(make(db).run('prefs.best[8]>0&&prefs.hero===7'));
console.log('Pop, respawn, candy cane, sword time, scoring, exit, replay, saved best and character OK.');
for(let [w,h]of [[844,390],[1024,768],[667,375],[1366,768],[390,844]]){
 run('innerWidth='+w+';innerHeight='+h+';resize();draw()');
 let [sw,sh]=run('[parseInt(stage.style.width),parseInt(stage.style.height)]');
 assert.ok(sw<=w&&sh<=h&&Math.abs(sw/sh-16/9)<.01);
 assert.ok(run('buttons.every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=512&&b.y+b.h<=288)'))
}
console.log('Five modeled viewports fit. No physical-device tests.');
for(let i=0;i<100;i++)run('start('+i+');draw();pause("hint");draw();pause("");finish(game);draw()');
console.log('Rendered every game board, hint and result.');
const html=fs.readFileSync('dist/index.html','utf8');
new Function(html.split('<script>')[1].split('</script>')[0]);
assert.ok(!html.includes('/*game*/'));console.log('Standalone script parses.');
