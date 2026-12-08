// Synthesised WebAudio: kicks, whistle, crowd swell on goals. No audio files.
let ctx = null, muted = false;
export function toggleMute(){ muted = !muted; return muted; }
function ac(){ if(!ctx) ctx = new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==='suspended') ctx.resume(); return ctx; }
function tone(freq, dur, type='sine', gain=0.12, slide=0){
  if(muted) return; const c=ac(), o=c.createOscillator(), g=c.createGain();
  o.type=type; o.frequency.value=freq;
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(40,freq+slide), c.currentTime+dur);
  g.gain.setValueAtTime(gain,c.currentTime); g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+dur);
  o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime+dur);
}
function noise(dur, gain=0.15, freq=900){
  if(muted) return; const c=ac(), n=c.sampleRate*dur, buf=c.createBuffer(1,n,c.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n);
  const s=c.createBufferSource(); s.buffer=buf;
  const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq;
  const g=c.createGain(); g.gain.value=gain;
  s.connect(f).connect(g).connect(c.destination); s.start();
}
export const sfx = {
  kick(){ noise(0.08,0.18,300); tone(90,0.09,'sine',0.16,-40); },
  pass(){ noise(0.05,0.10,500); },
  tackle(){ noise(0.12,0.14,220); },
  post(){ tone(620,0.35,'triangle',0.14,-120); },
  whistle(n=1){ for(let i=0;i<n;i++) setTimeout(()=>tone(2200,0.16,'square',0.045), i*220); },
  goal(){ noise(1.4,0.22,1100); [523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,0.32,'triangle',0.12),i*110)); },
  chain(n){ tone(440+n*70,0.12,'triangle',0.09); },
};
