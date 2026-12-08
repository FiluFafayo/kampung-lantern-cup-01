// Deterministic staging for screenshots: ?shot=cover|play|goal|end
import { kickoff } from './world.js';
export function stageShot(s, name){
  if(!name) return false;
  kickoff(s,0);
  if(name==='cover'){ // attack in full flow, chain lit, clock mid-match
    s.phase='play'; s.clock=96; s.score=[2,1]; s.chain=3; s.bestChain=3; s.passes=[14,6]; s.shots=[5,3];
    const fw=s.players[4]; fw.x=880; fw.y=330; s.active=4;
    s.ball.owner=fw; s.ball.x=902; s.ball.y=330;
    s.players[3].x=760; s.players[3].y=470; s.players[2].x=640; s.players[2].y=300;
    s.players[8].x=960; s.players[8].y=420; s.players[7].x=1010; s.players[7].y=290;
    s.players[9].x=820; s.players[9].y=210;
  } else if(name==='play'){
    s.phase='play'; s.clock=141; s.score=[1,1]; s.chain=2; s.passes=[8,5]; s.shots=[3,2];
    const mf=s.players[3]; mf.x=560; mf.y=430; s.active=3;
    s.ball.owner=mf; s.ball.x=582; s.ball.y=430;
    s.players[6].x=660; s.players[6].y=400; s.players[8].x=760; s.players[8].y=500;
  } else if(name==='goal'){
    s.phase='goal'; s.clock=38; s.score=[3,1]; s.scorer='Joko'; s.banner='GOAL — LANTERN FC';
    s.ball.owner=null; s.ball.x=1216; s.ball.y=360; s.ball.z=18;
    s.players[4].x=1040; s.players[4].y=340; s.active=4;
  } else if(name==='end'){
    s.phase='end'; s.clock=0; s.score=[3,1]; s.bestChain=5; s.shots=[7,4]; s.passes=[21,9];
  } else if(name==='title'){ s.phase='title'; }
  return true;
}
