// Match simulation: 5v5 players, ball physics, team AI, Lantern Chain passing.
import { PITCH, MATCH_SECONDS, TEAMS, NAMES, FORMATION, PHYS } from './config.js';
import { sfx } from './audio.js';

export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const P=PITCH, CX=P.x+P.w/2, CY=P.y+P.h/2;

export function makeMatch(){
  const players=[];
  for(let t=0;t<2;t++) for(let i=0;i<5;i++){
    const home=homePos(t,i);
    players.push({team:t,idx:i,name:NAMES[t][i],x:home.x,y:home.y,hx:home.x,hy:home.y,
      vx:0,vy:0,dir:t?Math.PI:0,stamina:1,runPhase:Math.random()*6,cool:0});
  }
  return { players, ball:{x:CX,y:CY,vx:0,vy:0,z:0,vz:0,owner:null,lastTouch:0,passTo:null,passTeam:-1},
    score:[0,0], clock:MATCH_SECONDS, phase:'title', phaseT:0, active:3, chain:0, bestChain:0,
    shots:[0,0], passes:[0,0], banner:'', bannerT:0, scorer:'', golden:false, charge:0, seed:1 };
}
export function homePos(team,i){
  const [fx,fy]=FORMATION[i];
  const x = team===0 ? P.x + fx*(P.w/2) : P.x + P.w - fx*(P.w/2);
  return { x, y:P.y + fy*P.h };
}
export function kickoff(s, conceding){
  for(const p of s.players){ const h=homePos(p.team,p.idx); p.x=h.x; p.y=h.y; p.vx=p.vy=0; }
  const fw=s.players[conceding*5+4]; fw.x=CX+(conceding?26:-26); fw.y=CY;
  Object.assign(s.ball,{x:CX,y:CY,vx:0,vy:0,z:0,vz:0,owner:fw,passTo:null});
  s.active = conceding===0 ? 4 : nearestOf(s,0,s.ball);
  s.chain=0; s.golden=false;
}
export function nearestOf(s,team,pt,skipGK=false){
  let best=-1,bd=1e9;
  s.players.forEach((p,i)=>{ if(p.team!==team||(skipGK&&p.idx===0))return;
    const d=dist(p,pt); if(d<bd){bd=d;best=i;} });
  return best;
}
function moveToward(p,tx,ty,speed,dt){
  const dx=tx-p.x, dy=ty-p.y, d=Math.hypot(dx,dy);
  if(d<4){ p.vx*=0.7; p.vy*=0.7; return d; }
  const sp=Math.min(speed, d/dt*0.9);
  p.vx=dx/d*sp; p.vy=dy/d*sp; p.dir=Math.atan2(dy,dx);
  p.x+=p.vx*dt; p.y+=p.vy*dt; p.runPhase+=dt*sp*0.055;
  return d;
}
export function kickBall(s,p,tx,ty,speed,lift=0){
  const dx=tx-p.x, dy=ty-p.y, d=Math.hypot(dx,dy)||1;
  s.ball.owner=null; s.ball.passTo=null;
  s.ball.vx=dx/d*speed; s.ball.vy=dy/d*speed; s.ball.vz=lift; s.ball.lastTouch=p.team;
  p.cool=0.35;
}
export function passBall(s,p,target){
  const lead=0.32;
  kickBall(s,p,target.x+target.vx*lead,target.y+target.vy*lead,PHYS.passSpeed);
  s.ball.passTo=target; s.ball.passTeam=p.team; s.passes[p.team]++;
  sfx.pass();
}
export function shootBall(s,p,tx,ty,power=1,golden=false){
  kickBall(s,p,tx,ty,PHYS.shotSpeed*power*(golden?1.35:1), golden?190:120*power);
  s.shots[p.team]++; sfx.kick();
}
function goal(s,team){
  s.score[team]++; s.phase='goal'; s.phaseT=0;
  s.scorer = s.ball.lastScorer || '';
  s.banner = team===0 ? 'GOAL — LANTERN FC' : 'GOAL — CORAL ROOF';
  sfx.goal(); sfx.whistle(1);
}
export function stepMatch(s,dt,input){
  s.phaseT+=dt;
  if(s.bannerT>0)s.bannerT-=dt;
  if(s.phase==='goal'){ updateBall(s,dt,true); if(s.phaseT>2.4){ s.phase='play'; s.phaseT=0; kickoff(s, s.score[0]>s.score[1]&&s.ball.x>CX?1:0); } return; }
  if(s.phase!=='play') return;
  s.clock-=dt;
  if(s.clock<=0){ s.clock=0; s.phase='end'; s.phaseT=0; sfx.whistle(3); return; }
  const b=s.ball;
  // --- human control (team 0) ---
  if(b.owner && b.owner.team!==0) s.active=nearestOf(s,0,b,true);
  if(b.owner && b.owner.team===0) s.active=s.players.indexOf(b.owner);
  const me=s.players[s.active];
  const sprint=input.sprint && me.stamina>0.05;
  if(input.axis.active){
    const sp=sprint?PHYS.sprintSpeed:PHYS.playerSpeed;
    me.x=clamp(me.x+input.axis.x*sp*dt,P.x-24,P.x+P.w+24);
    me.y=clamp(me.y+input.axis.y*sp*dt,P.y-10,P.y+P.h+10);
    me.dir=Math.atan2(input.axis.y,input.axis.x); me.runPhase+=dt*sp*0.055;
    me.vx=input.axis.x*sp; me.vy=input.axis.y*sp;
    if(sprint) me.stamina=Math.max(0,me.stamina-dt*0.32);
  } else { me.vx*=0.6; me.vy*=0.6; }
  me.stamina=Math.min(1,me.stamina+dt*(sprint?0:0.11));
  if(b.owner===me){
    b.x=me.x+Math.cos(me.dir)*22; b.y=me.y+Math.sin(me.dir)*22; b.vx=me.vx; b.vy=me.vy;
    if(input.pass){
      let best=null,bs=-1e9;
      for(const p of s.players){ if(p.team!==0||p===me)continue;
        const d=dist(me,p), aim=Math.cos(Math.atan2(p.y-me.y,p.x-me.x)-Math.atan2(input.aim.y-me.y,input.aim.x-me.x));
        const score=aim*420-d*0.55+(p.x-me.x)*0.35;
        if(score>bs){bs=score;best=p;} }
      if(best) passBall(s,me,best);
    }
    if(input.shootHeld) s.charge=Math.min(1,s.charge+dt*1.6);
    if(input.shootReleased){
      const gy=CY+clamp((input.aim.y-CY)*0.7,-P.goalH/2+14,P.goalH/2-14);
      b.lastScorer=me.name;
      shootBall(s,me,P.x+P.w+30,gy,0.72+s.charge*0.55,s.golden);
      if(s.golden){ s.golden=false; s.chain=0; }
      s.charge=0;
    }
  } else s.charge=0;
  if(input.tackle && b.owner && b.owner.team===1 && dist(me,b)<PHYS.tackleRange+14){
    b.owner=null; b.vx=(me.x-b.x)*-3+120; b.vy=(Math.random()-0.5)*160; s.chain=0; sfx.tackle();
  }
  if(input.switchTo>=0 && (!b.owner||b.owner.team!==0)) s.active=input.switchTo;
  // --- AI ---
  for(const p of s.players){
    if(p===me) continue;
    p.cool=Math.max(0,p.cool-dt);
    p.stamina=Math.min(1,p.stamina+dt*0.08);
    if(b.owner===p){ aiWithBall(s,p,dt); continue; }
    const home=homePos(p.team,p.idx);
    const shift=(b.x-CX)*0.22*(p.idx===0?0.25:1);
    let tx=clamp(home.x+shift,P.x+16,P.x+P.w-16), ty=home.y+(b.y-CY)*0.16;
    const myTeamHas=b.owner&&b.owner.team===p.team;
    const chaser = nearestOf(s,p.team,b,p.idx!==0)===s.players.indexOf(p);
    if(p.idx===0){ tx=p.team===0?P.x+34:P.x+P.w-34; ty=clamp(CY+(b.y-CY)*0.55,CY-P.goalH/2,CY+P.goalH/2);
      if(!b.owner && Math.abs(b.x-tx)<150 && Math.abs(b.y-CY)<190){ tx=b.x; ty=b.y; } }
    else if(!myTeamHas && chaser && p.team===1){ tx=b.x; ty=b.y; } // Coral press
    else if(!b.owner && chaser && dist(p,b)<300){ tx=b.x; ty=b.y; }
    else if(myTeamHas && p.team===0){ tx=home.x+90; } // Lantern teammates push up
    const sp=PHYS.aiSpeed*(p.idx===0?1.12:1)*(0.92+((p.idx*37)%10)/60);
    moveToward(p,tx,ty,sp,dt);
    // AI tackle on the human carrier
    if(p.team===1 && b.owner && b.owner.team===0 && dist(p,b)<30 && Math.random()<dt*1.5){
      b.owner=null; b.vx=-160; b.vy=(Math.random()-0.5)*220; s.chain=0; sfx.tackle();
    }
  }
  updateBall(s,dt,false);
  // pickup / interception / completed pass = Lantern Chain
  if(!b.owner && b.z<26){
    for(const p of s.players){
      if(p.cool>0) continue;
      if(dist(p,b)<PHYS.controlRange){
        const wasPass=b.passTo;
        b.owner=p; b.vx=b.vy=0;
        if(wasPass && b.passTeam===0 && p.team===0 && wasPass===p){
          s.chain++; s.bestChain=Math.max(s.bestChain,s.chain); sfx.chain(s.chain);
          if(s.chain>=4 && !s.golden){ s.golden=true; s.banner='LANTERN CHAIN x4 — GOLDEN SHOT READY'; s.bannerT=2.2; }
        } else if(p.team===1) { s.chain=0; s.golden=false; }
        b.passTo=null;
        break;
      }
    }
  }
}
function aiWithBall(s,p,dt){
  const b=s.ball, atkX=p.team===0?P.x+P.w:P.x, dir=p.team===0?1:-1;
  b.x=p.x+dir*22; b.y=p.y; b.vx=p.vx; b.vy=p.vy;
  const goalDist=Math.abs(atkX-p.x);
  const pressure=Math.min(...s.players.filter(q=>q.team!==p.team).map(q=>dist(q,p)));
  if(p.idx===0){ // keeper clears to a midfielder
    const mate=s.players[p.team*5+2]; passBall(s,p,mate); return;
  }
  if(goalDist<300 && Math.random()<dt*2.2){
    b.lastScorer=p.name;
    shootBall(s,p,atkX+dir*30,CY+(Math.random()-0.5)*110,0.85+Math.random()*0.3);
    return;
  }
  if(pressure<95 && Math.random()<dt*3){
    const mates=s.players.filter(q=>q.team===p.team&&q!==p&&q.idx!==0);
    mates.sort((a,c)=>(dir*(c.x-a.x)));
    passBall(s,p,mates[0]); return;
  }
  moveToward(p,atkX,CY+(p.y-CY)*0.4,PHYS.aiSpeed*0.96,dt);
  b.x=p.x+dir*22; b.y=p.y;
}
function updateBall(s,dt,celebrating){
  const b=s.ball;
  if(b.owner) return;
  b.x+=b.vx*dt; b.y+=b.vy*dt;
  b.vz-=620*dt; b.z=Math.max(0,b.z+b.vz*dt); if(b.z===0)b.vz=0;
  const fr=Math.exp(-PHYS.ballFriction*dt); b.vx*=fr; b.vy*=fr;
  const inGoalMouth=Math.abs(b.y-CY)<P.goalH/2;
  if(!celebrating && inGoalMouth && b.x>P.x+P.w+16){ goal(s,0); return; }
  if(!celebrating && inGoalMouth && b.x<P.x-16){ goal(s,1); return; }
  // posts + walls: rooftop boards keep it in play
  if(!inGoalMouth && (b.x<P.x+8||b.x>P.x+P.w-8)){ b.x=clamp(b.x,P.x+8,P.x+P.w-8); b.vx*=-0.62; sfx.post(); }
  if(inGoalMouth && (b.x<P.x-44||b.x>P.x+P.w+44)){ b.vx*=-0.3; b.x=clamp(b.x,P.x-44,P.x+P.w+44); }
  if(b.y<P.y+8||b.y>P.y+P.h-8){ b.y=clamp(b.y,P.y+8,P.y+P.h-8); b.vy*=-0.62; }
}
export function clockText(s){
  const t=Math.max(0,Math.ceil(s.clock));
  return `${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
}
export { TEAMS };
