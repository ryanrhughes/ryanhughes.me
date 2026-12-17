// Adapted from the Lights Out v0.2.6 Web Audio synth. Brighter, shorter room and new score.
const SFX=(()=>{
  'use strict';
  let ctx, output, mix, hiss, room, bed, timer, last;
  let level = .48, current = 'silent';
  const cooldown = { hover: .065, type: .044, scare: .75, alarm: .34, heartbeat: .31 };
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const note = n => 440 * 2 ** ((n - 69) / 12);
  const gain = (value, dest) => {
    const g = ctx.createGain();
    g.gain.value = value;
    g.connect(dest);
    return g;
  };

  function volume(value) {
    if (Number.isFinite(value)) level = Math.min(1, Math.max(0, value));
    if (!output) return;
    const t = ctx.currentTime;
    const v = output.gain;
    v.cancelScheduledValues(t);
    v.setValueAtTime(v.value, t);
    v.linearRampToValueAtTime(document.hidden ? 0 : level, t + .024);
  }

  function init() {
    const Engine = window.AudioContext || window.webkitAudioContext;
    if (!Engine) return;
    if (!ctx || ctx.state === 'closed') {
      try { ctx = new Engine(); } catch { return; }
      last = Object.create(null);
      output = gain(0, ctx.destination);
      volume(level);
      document.addEventListener('visibilitychange', volume);

      // Round off coincident transients before the user's volume control.
      const limit = ctx.createWaveShaper();
      limit.curve = Float32Array.from({ length: 2049 },
        (_, i) => .58 * Math.tanh((i / 1024 - 1) / .58));
      limit.connect(output);
      const top = ctx.createBiquadFilter();
      top.type = 'lowpass';
      top.frequency.value = 6700;
      top.Q.value = .5;
      top.connect(limit);
      mix = ctx.createBiquadFilter();
      mix.type = 'highpass';
      mix.frequency.value = 34;
      mix.Q.value = .66;
      mix.connect(top);

      // A single shared stereo impulse, for the winter soundstage.
      const rate = ctx.sampleRate;
      hiss = ctx.createBuffer(1, rate * 4, rate);
      const data = hiss.getChannelData(0);
      for (let i = 0; i < data.length; ++i) data[i] = random(-1, 1);
      const impulse = ctx.createBuffer(2, rate * 0.45, rate);
      for (let ch = 0; ch < 2; ++ch) {
        const ir = impulse.getChannelData(ch);
        let rustle = 0;
        for (let i = Math.floor(.029 * rate); i < ir.length; ++i) {
          rustle = .81 * rustle + .19 * random(-1, 1);
          ir[i] = rustle * (1 - i / ir.length) ** 3.5;
        }
      }
      const space = ctx.createConvolver();
      space.buffer = impulse;
      space.connect(mix);
      room = gain(.14, space);
      
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  // Noise voices use their pitch envelope to sweep a bandpass filter.
  function voice(t, wave, from, to, duration, peak, o = {}) {
    const noisy = wave === 'noise';
    const src = noisy ? ctx.createBufferSource() : ctx.createOscillator();
    let tail = src, hz;
    if (noisy) {
      src.buffer = hiss;
      src.loop = true;
      tail = ctx.createBiquadFilter();
      tail.type = 'bandpass';
      tail.Q.value = o.q || 1;
      src.connect(tail);
      hz = tail.frequency;
    } else {
      src.type = wave;
      hz = src.frequency;
    }
    hz.setValueAtTime(from, t);
    hz.exponentialRampToValueAtTime(to, t + duration);
    if (o.wobble) {
      const mod = ctx.createOscillator();
      mod.frequency.value = o.wobble;
      mod.connect(gain(o.depth, hz));
      mod.start(t);
      mod.stop(t + duration);
    }
    if (o.pan && ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = o.pan;
      tail.connect(pan);
      tail = pan;
    }
    const env = gain(0, o.dest || mix);
    if (o.wet) env.connect(room);
    tail.connect(env);
    const a = t + (o.attack || .003);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(peak, a);
    if (o.hold) env.gain.linearRampToValueAtTime(.76 * peak, a + o.hold);
    env.gain.exponentialRampToValueAtTime(.00001, t + duration);
    if (noisy) src.start(t, random(0, 3));
    else src.start(t);
    src.stop(t + duration + .01);
  }

  function bell(t, hz, strength, duration, dest, pan = 0) {
    const o = { wet: !dest, dest, pan, attack: .006 };
    voice(t, 'sine', hz * 1.006, hz * .991, duration, strength, o);
    voice(t, 'sine', hz * 2.87, hz * 2.9, duration * .42, strength * .36, o);
    voice(t, 'triangle', hz * .993, hz * 1.01, duration * .8, strength * .46, o);
  }
let beat=0, next=0;
function unlock(){if(!prefs.mute) {init();volume(.48)}else volume(0)}
function music(){
 if(!ctx||prefs.mute||!prefs.music||document.hidden||ctx.state!=='running'||ctx.currentTime<next-.05)return;
 const t=Math.max(ctx.currentTime,next),b=beat++%32;
 next=t+0.228;
 const key=(game&&game.level%2===1)?2:0;
 const tune=[76,0,79,81,0,79,74,0,72,74,76,0,0,67,0,0,69,0,72,76,0,74,72,0,71,0,74,0,79,0,0,0];
 if(tune[b])bell(t,note(tune[b]+key),.05,.42,mix);
 if(!(b%2))voice(t,'triangle',note([48,48,55,52,45,45,52,45,41,41,48,45,43,50,47,50][b/2]+key),note([48,45,41,43][b>>3]+key),.22,.085);
 if(b%4===2)voice(t,'noise',4500,1300,.068,.03)
}
function play(id){
 if(!ctx||prefs.mute||document.hidden)return;
 const t=ctx.currentTime;if(id!=='bonk'&&t-(last[id]??-2)<.052)return;last[id]=t;
 const tones={tap:[72,79],clear:[72,76,79,84,88,91],star:[86,91,98],switch:[67,74,79],paint:[74,77,81],red:[55,50],green:[72,84],pick:[79,83,86],help:[76,84,79],go:[67,71,74,79]};
 if(tones[id])tones[id].forEach((n,i)=>bell(t+i*(id==='clear'?.106:.062),note(n),.11,.36));
 if(id==='jump')voice(t,'triangle',310,870,.19,.19);
 if(id==='laser')voice(t,'triangle',1650,335,.16,.14);
 if(id==='bonk'){
  voice(t,'noise',3200,340,.055,.21);
  voice(t,'sine',855,175,.155,.49,{attack:.002});
  voice(t+.018,'triangle',404,228,.28,.32,{wobble:22,depth:58});
  voice(t+.05,'sine',645,483,.21,.17,{wet:true})
 }
 if(id==='pop'){voice(t,'noise',3300,460,.18,.22);voice(t,'sine',540,72,.27,.38);if(id==='pop')for(let j=0;j<6;j++)voice(t+j*.042,'triangle',400+90*j,1650,.1,.155)}
 if(id==='oops')voice(t,'triangle',600,135,.45,.23,{wobble:9,depth:70});
 if(id==='swing')voice(t,'noise',800,4700,.17,.12)
}
function ring(i){if(ctx&&!prefs.mute&&!document.hidden)bell(ctx.currentTime,note([72,76,79][i]),.18,.64)}
return {unlock,play,music,ring};
})();
