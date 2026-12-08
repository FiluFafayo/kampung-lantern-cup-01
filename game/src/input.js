// Keyboard and mouse state. WASD/arrows move, mouse aims, J pass, K shoot, X tackle.
export const keys = new Set();
export const mouse = { x: 980, y: 360, down: false };
export const pressed = new Set();
export function initInput(canvas){
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) e.preventDefault();
    if(!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX-r.left) * canvas.width/r.width;
    mouse.y = (e.clientY-r.top) * canvas.height/r.height;
  });
  canvas.addEventListener('mousedown', () => { mouse.down = true; pressed.add('mouse'); });
  addEventListener('mouseup', () => mouse.down = false);
}
export function moveAxis(){
  let x=0,y=0;
  if(keys.has('a')||keys.has('arrowleft')) x-=1;
  if(keys.has('d')||keys.has('arrowright')) x+=1;
  if(keys.has('w')||keys.has('arrowup')) y-=1;
  if(keys.has('s')||keys.has('arrowdown')) y+=1;
  const m=Math.hypot(x,y)||1; return {x:x/m,y:y/m,active:x||y};
}
export function takePressed(k){ const had=pressed.has(k); pressed.delete(k); return had; }
export function clearPressed(){ pressed.clear(); }
