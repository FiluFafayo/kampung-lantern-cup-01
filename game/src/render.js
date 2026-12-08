// All art drawn in code: dusk kampung rooftops, lantern strings, marked pitch,
// readable kits, scoreboard and clock. Quiet chrome, rich pitch (unslop direction).
import { W,H,PITCH,TEAMS,COL } from './config.js';
import { clockText, clamp } from './world.js';
const P=PITCH, CX=P.x+P.w/2, CY=P.y+P.h/2;

export function draw(ctx,s,t){
  drawSky(ctx,t); drawPitch(ctx); drawGoals(ctx);
  const sorted=[...s.players].sort((a,b)=>a.y-b.y);
  for(const p of sorted) drawPlayer(ctx,s,p,t);
  drawBall(ctx,s);
  drawScoreboard(ctx,s); drawChainMeter(ctx,s); drawFooter(ctx,s);
  if(s.phase==='title') drawTitle(ctx,s,t);
  if(s.phase==='goal') drawBanner(ctx,s,'Scored by '+s.scorer);
  if(s.phase==='end') drawEnd(ctx,s);
  if(s.bannerT>0 && s.phase==='play') drawBanner(ctx,s,'');
}
function drawSky(ctx,t){
  const g=ctx.createLinearGradient(0,0,0,P.y+40);
  g.addColorStop(0,COL.skyTop); g.addColorStop(0.55,COL.skyMid); g.addColorStop(1,COL.skyLow);
  ctx.fillStyle=g; ctx.fillRect(0,0,W,P.y+44);
  ctx.fillStyle='#f7e3b0'; ctx.beginPath(); ctx.arc(1130,58,26,0,7); ctx.fill();
  ctx.fillStyle=COL.skyMid; ctx.beginPath(); ctx.arc(1118,50,23,0,7); ctx.fill();
  // kampung rooftops + lit windows
  const roofs=[[0,86,150],[140,64,190],[320,92,160],[470,58,210],[670,84,170],[830,62,200],[1020,90,260]];
  ctx.fillStyle=COL.roof;
  for(const [x,y,w] of roofs){ ctx.fillRect(x,y,w,P.y+44-y);
    ctx.beginPath(); ctx.moveTo(x-8,y); ctx.lineTo(x+w/2,y-30); ctx.lineTo(x+w+8,y); ctx.fill(); }
  ctx.fillStyle='rgba(244,201,93,.9)';
  for(let i=0;i<46;i++){ const x=(i*173)%W, y=66+((i*61)%52); if((i*7)%3) ctx.fillRect(x,y,7,9); }
  // lantern strings across the roof pitch
  for(let row=0;row<2;row++){
    ctx.strokeStyle='rgba(20,14,30,.55)'; ctx.lineWidth=2; ctx.beginPath();
    for(let x=0;x<=W;x+=40){ const y=34+row*40+Math.sin(x/W*Math.PI)*26; x?ctx.lineTo(x,y):ctx.moveTo(x,y); }
    ctx.stroke();
    for(let i=0;i<16;i++){ const x=40+i*80, y=34+row*40+Math.sin(x/W*Math.PI)*26+10;
      const sway=Math.sin(t*1.4+i)*2, warm=['#f4c95d','#e4572e','#0e7c86','#f2e3c6'][(i+row)%4];
      ctx.fillStyle=warm; ctx.beginPath(); ctx.ellipse(x+sway,y,8,11,0,0,7); ctx.fill();
      ctx.fillStyle='rgba(255,240,200,.28)'; ctx.beginPath(); ctx.ellipse(x+sway,y,16,20,0,0,7); ctx.fill(); }
  }
  // crowd silhouettes along the near touchline
  ctx.fillStyle='#1d1529'; ctx.fillRect(0,P.y+P.h+34,W,H-P.y-P.h-34);
  for(let i=0;i<90;i++){ const x=14+i*14.2, bob=Math.sin(t*3+i*1.7)*2.2;
    ctx.fillStyle=i%5?'#241a33':'#31234a';
    ctx.beginPath(); ctx.arc(x,H-26+bob,6,0,7); ctx.fill(); ctx.fillRect(x-6,H-21+bob,12,22); }
}
function drawPitch(ctx){
  ctx.fillStyle='#173d2a'; ctx.fillRect(P.x-46,P.y-16,P.w+92,P.h+52);
  for(let i=0;i<10;i++){ ctx.fillStyle=i%2?COL.grassA:COL.grassB;
    ctx.fillRect(P.x+i*P.w/10,P.y,P.w/10,P.h); }
  ctx.strokeStyle=COL.line; ctx.lineWidth=3;
  ctx.strokeRect(P.x,P.y,P.w,P.h);
  ctx.beginPath(); ctx.moveTo(CX,P.y); ctx.lineTo(CX,P.y+P.h); ctx.stroke();
  ctx.beginPath(); ctx.arc(CX,CY,78,0,7); ctx.stroke();
  ctx.fillStyle=COL.line; ctx.beginPath(); ctx.arc(CX,CY,4,0,7); ctx.fill();
  for(const side of [0,1]){
    const gx=side?P.x+P.w:P.x, dir=side?-1:1;
    ctx.strokeRect(side?gx-150:gx,CY-150,150,300);            // penalty box
    ctx.strokeRect(side?gx-58:gx,CY-72,58,144);               // six-yard box
    ctx.beginPath(); ctx.arc(gx+dir*104,CY,3.5,0,7); ctx.fill(); // penalty spot
    ctx.beginPath(); ctx.arc(gx+dir*150,CY,62,side?Math.PI*0.62:-Math.PI*0.38,side?Math.PI*1.38:Math.PI*0.38); ctx.stroke();
  }
  for(const [x,y] of [[P.x,P.y],[P.x+P.w,P.y],[P.x,P.y+P.h],[P.x+P.w,P.y+P.h]]){
    ctx.beginPath(); ctx.arc(x,y,16,0,7); ctx.stroke();
    ctx.strokeStyle='#f4c95d'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-26); ctx.stroke();
    ctx.fillStyle='#e4572e'; ctx.beginPath(); ctx.moveTo(x,y-26); ctx.lineTo(x+16,y-20); ctx.lineTo(x,y-14); ctx.fill();
    ctx.strokeStyle=COL.line;
  }
}
function drawGoals(ctx){
  for(const side of [0,1]){
    const gx=side?P.x+P.w:P.x, dir=side?1:-1;
    ctx.fillStyle='rgba(255,250,235,.16)'; ctx.fillRect(side?gx:gx-40,CY-P.goalH/2,40,P.goalH);
    ctx.strokeStyle='rgba(255,250,235,.4)'; ctx.lineWidth=1;
    for(let i=0;i<=5;i++){ ctx.beginPath(); ctx.moveTo(gx+dir*i*8,CY-P.goalH/2); ctx.lineTo(gx+dir*i*8,CY+P.goalH/2); ctx.stroke(); }
    for(let i=0;i<=6;i++){ ctx.beginPath(); ctx.moveTo(gx,CY-P.goalH/2+i*P.goalH/6); ctx.lineTo(gx+dir*40,CY-P.goalH/2+i*P.goalH/6); ctx.stroke(); }
    ctx.strokeStyle='#fff7e8'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.moveTo(gx,CY-P.goalH/2); ctx.lineTo(gx,CY+P.goalH/2); ctx.stroke();
  }
}
function drawPlayer(ctx,s,p,t){
  const team=TEAMS[p.team], active=s.players[s.active]===p && p.team===0;
  const run=Math.sin(p.runPhase)*7, moving=Math.hypot(p.vx,p.vy)>20;
  ctx.fillStyle='rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(p.x,p.y+17,15,5,0,0,7); ctx.fill();
  if(active){ ctx.strokeStyle=COL.gold; ctx.lineWidth=3;
    ctx.beginPath(); ctx.ellipse(p.x,p.y+17,20,7,0,0,7); ctx.stroke();
    ctx.fillStyle=COL.gold; ctx.beginPath();
    ctx.moveTo(p.x,p.y-40+Math.sin(t*5)*2); ctx.lineTo(p.x-7,p.y-50+Math.sin(t*5)*2); ctx.lineTo(p.x+7,p.y-50+Math.sin(t*5)*2); ctx.fill(); }
  // legs + boots
  ctx.strokeStyle='#2a2135'; ctx.lineWidth=6; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(p.x-4,p.y+4); ctx.lineTo(p.x-5+(moving?run:0),p.y+17); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x+4,p.y+4); ctx.lineTo(p.x+5-(moving?run:0),p.y+17); ctx.stroke();
  // kit body with batik sash stripe
  ctx.fillStyle=team.kit;
  ctx.beginPath(); ctx.roundRect(p.x-11,p.y-16,22,23,7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.roundRect(p.x-11,p.y-16,22,23,7); ctx.clip();
  ctx.strokeStyle=team.trim; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(p.x-13,p.y+4); ctx.lineTo(p.x+13,p.y-13); ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.85)'; ctx.font='700 10px system-ui'; ctx.textAlign='center';
  ctx.fillText(String(p.idx+1),p.x,p.y+3); ctx.restore();
  // arms
  ctx.strokeStyle=team.skin[p.idx]; ctx.lineWidth=5;
  ctx.beginPath(); ctx.moveTo(p.x-10,p.y-11); ctx.lineTo(p.x-16,p.y+(moving?-run*0.6:2)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x+10,p.y-11); ctx.lineTo(p.x+16,p.y+(moving?run*0.6:2)); ctx.stroke();
  // head + hair
  ctx.fillStyle=team.skin[p.idx]; ctx.beginPath(); ctx.arc(p.x,p.y-24,8.5,0,7); ctx.fill();
  ctx.fillStyle='#1d1529'; ctx.beginPath(); ctx.arc(p.x,p.y-27,8.5,Math.PI,0); ctx.fill();
  if(p.idx===0){ ctx.strokeStyle=team.trim; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(p.x,p.y-24,10,0,7); ctx.stroke(); } // keeper ring
  if(active){ ctx.fillStyle=COL.ink; ctx.font='600 12px system-ui'; ctx.textAlign='center';
    ctx.fillText(p.name,p.x,p.y-56); }
}
function drawBall(ctx,s){
  const b=s.ball;
  ctx.fillStyle='rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(b.x,b.y+9,10-b.z*0.02,4,0,0,7); ctx.fill();
  if(s.golden && b.owner && b.owner.team===0){
    ctx.fillStyle='rgba(244,201,93,.4)'; ctx.beginPath(); ctx.arc(b.x,b.y-b.z,24,0,7); ctx.fill(); }
  ctx.fillStyle='#fffaf0'; ctx.beginPath(); ctx.arc(b.x,b.y-b.z,10,0,7); ctx.fill();
  ctx.fillStyle='#241b3a';
  for(let i=0;i<5;i++){ const a=i/5*Math.PI*2+b.x*0.02;
    ctx.beginPath(); ctx.arc(b.x+Math.cos(a)*6,b.y-b.z+Math.sin(a)*6,2.6,0,7); ctx.fill(); }
  ctx.beginPath(); ctx.arc(b.x,b.y-b.z,3.2,0,7); ctx.fill();
}
function panel(ctx,x,y,w,h){ ctx.fillStyle=COL.panel; ctx.beginPath(); ctx.roundRect(x,y,w,h,10); ctx.fill();
  ctx.strokeStyle='rgba(255,247,232,.18)'; ctx.lineWidth=1; ctx.stroke(); }
function drawScoreboard(ctx,s){
  panel(ctx,392,14,496,54);
  ctx.textAlign='center'; ctx.fillStyle=COL.ink;
  ctx.font='700 21px system-ui';
  ctx.fillText(`${TEAMS[0].short}  ${s.score[0]} — ${s.score[1]}  ${TEAMS[1].short}`,CX-70,49);
  ctx.fillStyle=COL.gold; ctx.font='700 24px ui-monospace,monospace';
  ctx.fillText(clockText(s),CX+150,50);
  ctx.fillStyle=TEAMS[0].kit; ctx.fillRect(424,30,16,16);
  ctx.fillStyle=TEAMS[1].kit; ctx.fillRect(700,30,16,16);
  // stamina of the controlled player
  const me=s.players[s.active];
  ctx.fillStyle='rgba(255,247,232,.25)'; ctx.fillRect(424,56,120,5);
  ctx.fillStyle=me.stamina>0.3?COL.gold:'#e4572e'; ctx.fillRect(424,56,120*me.stamina,5);
  ctx.fillStyle=COL.dim; ctx.font='600 11px system-ui'; ctx.textAlign='left';
  ctx.fillText('stamina',550,61);
}
function drawChainMeter(ctx,s){
  panel(ctx,24,14,252,54);
  ctx.fillStyle=COL.ink; ctx.font='700 13px system-ui'; ctx.textAlign='left';
  ctx.fillText(s.golden?'GOLDEN SHOT READY':'LANTERN CHAIN',40,38);
  for(let i=0;i<4;i++){ const x=52+i*34,y=54;
    ctx.fillStyle=i<s.chain||s.golden?COL.gold:'rgba(255,247,232,.22)';
    ctx.beginPath(); ctx.ellipse(x,y,9,12,0,0,7); ctx.fill(); }
  ctx.fillStyle=COL.dim; ctx.font='600 11px system-ui';
  ctx.fillText('4 passes light the shot',150,58);
  if(s.charge>0){ ctx.fillStyle='rgba(255,247,232,.25)'; ctx.fillRect(24,76,252,7);
    ctx.fillStyle='#e4572e'; ctx.fillRect(24,76,252*s.charge,7); }
}
function drawFooter(ctx,s){
  ctx.fillStyle=COL.dim; ctx.font='600 13px system-ui'; ctx.textAlign='center';
  ctx.fillText('WASD move · Shift sprint · J / click pass · hold K shoot · X tackle · Q switch · P pause · M mute',CX,H-8);
  ctx.textAlign='right'; ctx.fillText(`shots ${s.shots[0]}–${s.shots[1]} · passes ${s.passes[0]}`,W-24,38);
}
function drawBanner(ctx,s,sub){
  ctx.fillStyle='rgba(24,17,36,.72)'; ctx.fillRect(0,300,W,104);
  ctx.fillStyle=COL.gold; ctx.font='800 46px system-ui'; ctx.textAlign='center';
  ctx.fillText(s.banner,CX,352);
  if(sub){ ctx.fillStyle=COL.ink; ctx.font='600 19px system-ui'; ctx.fillText(sub,CX,384); }
}
function drawTitle(ctx,s,t){
  ctx.fillStyle='rgba(20,14,32,.66)'; ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';
  ctx.fillStyle=COL.gold; ctx.font='700 17px system-ui';
  ctx.fillText('5V5 ROOFTOP SOCCER · 3-MINUTE MATCH · 10 NAMED PLAYERS',CX,196);
  ctx.fillStyle=COL.ink; ctx.font='800 76px system-ui';
  ctx.fillText('KAMPUNG',CX,272); ctx.fillText('LANTERN CUP',CX,348);
  ctx.font='500 20px system-ui'; ctx.fillStyle=COL.dim;
  ctx.fillText('String four passes together to light a Golden Lantern shot.',CX,396);
  ctx.fillText('Lantern FC (teal) vs Coral Roof — first to the final whistle.',CX,426);
  const pulse=0.72+Math.sin(t*4)*0.28;
  ctx.fillStyle=`rgba(244,201,93,${pulse})`; ctx.font='700 24px system-ui';
  ctx.fillText('Press Enter to kick off',CX,492);
}
function drawEnd(ctx,s){
  ctx.fillStyle='rgba(20,14,32,.72)'; ctx.fillRect(0,0,W,H);
  ctx.textAlign='center';
  const win=s.score[0]>s.score[1]?'LANTERN FC LIFT THE CUP':s.score[0]<s.score[1]?'CORAL ROOF TAKE IT':'HONOURS EVEN ON THE ROOF';
  ctx.fillStyle=COL.gold; ctx.font='800 52px system-ui'; ctx.fillText(win,CX,268);
  ctx.fillStyle=COL.ink; ctx.font='800 84px system-ui';
  ctx.fillText(`${s.score[0]} — ${s.score[1]}`,CX,366);
  ctx.font='500 19px system-ui'; ctx.fillStyle=COL.dim;
  ctx.fillText(`Best Lantern Chain x${s.bestChain} · shots ${s.shots[0]}–${s.shots[1]} · passes ${s.passes[0]}`,CX,412);
  ctx.fillStyle=COL.gold; ctx.font='700 22px system-ui';
  ctx.fillText('Press R for a rematch',CX,478);
}
export { clamp };
