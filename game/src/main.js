// Boot, frame loop and state machine for Kampung Lantern Cup.
import { makeMatch, kickoff, stepMatch, nearestOf } from './world.js';
import { draw } from './render.js';
import { initInput, moveAxis, keys, mouse, takePressed, clearPressed } from './input.js';
import { stageShot } from './shots.js';
import { sfx, toggleMute } from './audio.js';

const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');
initInput(canvas);
const s=makeMatch();
const params=new URLSearchParams(location.search);
const staged=stageShot(s, params.get('shot'));
let paused=false, last=performance.now(), shootWas=false;

function frame(now){
  const dt=Math.min(0.033,(now-last)/1000); last=now;
  const t=now/1000;
  if(takePressed('m')) toggleMute();
  if(takePressed('p') && s.phase==='play') paused=!paused;
  if(s.phase==='title' && (takePressed('enter')||takePressed(' '))){
    s.phase='play'; kickoff(s,0); sfx.whistle(1);
  }
  if((s.phase==='end'||s.phase==='play') && takePressed('r')){
    Object.assign(s,makeMatch()); s.phase='play'; kickoff(s,0); sfx.whistle(1);
  }
  const shootHeld=keys.has('k')||keys.has('l');
  if(!paused && !staged){
    stepMatch(s,dt,{
      axis:moveAxis(),
      sprint:keys.has('shift'),
      aim:mouse,
      pass:takePressed('j')||takePressed('mouse')||takePressed(' '),
      shootHeld,
      shootReleased:shootWas&&!shootHeld,
      tackle:takePressed('x'),
      switchTo:takePressed('q')?nearestOf(s,0,s.ball,true):-1,
    });
  }
  shootWas=shootHeld;
  clearPressed();
  draw(ctx,s,t);
  if(paused){ ctx.fillStyle='rgba(20,14,32,.55)'; ctx.fillRect(0,0,1280,720);
    ctx.fillStyle='#f4c95d'; ctx.font='800 44px system-ui'; ctx.textAlign='center';
    ctx.fillText('PAUSED',640,368); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
