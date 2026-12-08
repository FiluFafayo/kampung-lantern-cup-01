// Kampung Lantern Cup tuning: pitch geometry, kits, match length, physics.
export const W = 1280, H = 720;
export const PITCH = { x: 90, y: 128, w: 1100, h: 500, goalH: 150 };
export const MATCH_SECONDS = 180; // 3:00 on the clock, shown as a full match
export const TEAMS = [
  { id: 'lantern', name: 'LANTERN FC', short: 'LAN', kit: '#0e7c86', trim: '#f4c95d', skin: ['#8d5a3b','#a9714b','#6f452c','#c1885e','#7a4e32'] },
  { id: 'coral', name: 'CORAL ROOF', short: 'COR', kit: '#e4572e', trim: '#fff3e2', skin: ['#a9714b','#6f452c','#c1885e','#8d5a3b','#5d3a24'] },
];
export const NAMES = [
  ['Bima','Sari','Damar','Rani','Joko'],
  ['Tono','Maya','Bambang','Lilis','Agus'],
];
export const FORMATION = [ // [x fraction of half, y fraction] for GK, DF, MF, MF, FW
  [0.04,0.50],[0.30,0.28],[0.46,0.62],[0.58,0.34],[0.74,0.55],
];
export const PHYS = {
  playerSpeed: 235, sprintSpeed: 335, aiSpeed: 218, ballFriction: 0.55,
  passSpeed: 520, shotSpeed: 760, tackleRange: 34, controlRange: 30,
};
export const COL = {
  skyTop:'#241b3a', skyMid:'#5b2a4a', skyLow:'#c96f4a', roof:'#2b2135',
  grassA:'#2e6b46', grassB:'#357a50', line:'rgba(255,250,235,.92)',
  ink:'#fff7e8', dim:'rgba(255,247,232,.72)', gold:'#f4c95d', panel:'rgba(24,17,36,.88)',
};
