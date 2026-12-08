// ================= 배경: 시간대별 다중 패럴랙스 =================
const BG = (() => {
const OL = '#2b1a0e';
const PAL = {
  morning: { sky:['#7ec8f2','#bfe6f7','#f4f9e0'], sun:'#fff3a8', sunY:110, sunX:760, far:['#9cc4dc','#b6d6e6'], mid:['#8fcf6e','#7ab85a'], tree:['#5fae44','#4a9636'], near:['#6cbf4a','#58a83c'], soil:['#9a7148','#6e4a2a'], grass:'#74c04e', grassD:'#4e9a34', crop:'cabbage', tint:null, cloud:'rgba(255,255,255,.92)' },
  noon:    { sky:['#3fa8ec','#86cdf5','#e0f4ff'], sun:'#fffbe0', sunY:70,  sunX:480, far:['#8ab8d8','#a6cce4'], mid:['#9ad66a','#84c254'], tree:['#56a83a','#418f2c'], near:['#7ac84e','#64b03e'], soil:['#a37a4c','#74502e'], grass:'#82cc50', grassD:'#58a034', crop:'corn', tint:null, cloud:'rgba(255,255,255,.95)' },
  sunset:  { sky:['#6a4a9a','#f07a5a','#ffd28a'], sun:'#ffb04a', sunY:300, sunX:640, far:['#9a6a8a','#b8808a'], mid:['#b8945a','#a07e4a'], tree:['#7a8a3a','#5e6e2a'], near:['#9aa04a','#7e883a'], soil:['#8a5a3a','#5a3a22'], grass:'#a0a848', grassD:'#6e7a2e', crop:'pumpkin', tint:'rgba(255,120,60,.08)', cloud:'rgba(255,200,170,.85)' },
  rain:    { sky:['#56657e','#8494ac','#c4ccd6'], sun:'#e8eef4', sunY:-300, sunX:700, far:['#7a8aa0','#93a2b4'], mid:['#5e8a72','#4e7a62'], tree:['#3e6e52','#2e5a42'], near:['#5a8e5e','#4a7a4e'], soil:['#7a6450','#54442f'], grass:'#5e9a5a', grassD:'#3e7a40', crop:'reed', tint:'rgba(60,80,120,.14)', cloud:'rgba(190,200,218,.92)', rain:true },
  frost:   { sky:['#86b2d6','#c4dcef','#eef6fb'], sun:'#ffffff', sunY:100, sunX:600, far:['#a8c4dc','#c6dbea'], mid:['#9ac8c0','#86b4ac'], tree:['#5a8a8a','#467474'], near:['#8ec0b4','#74a89c'], soil:['#8a8a9a','#5e5e6e'], grass:'#9ad0c0', grassD:'#6aa898', crop:'reed', tint:'rgba(160,210,255,.10)', cloud:'rgba(255,255,255,.95)', snow:true },
  night:   { sky:['#0c1030','#23285a','#4a3a6a'], sun:'#fff8d8', sunY:90,  sunX:780, far:['#2a3058','#343a68'], mid:['#2e4a3a','#263e30'], tree:['#22402a','#1a3220'], near:['#2e5030','#244228'], soil:['#4a3424','#2e2014'], grass:'#3a6a34', grassD:'#24482a', crop:'pumpkin', tint:'rgba(20,30,80,.25)', cloud:'rgba(120,130,190,.35)', night:true },
};
const cache = {};
let W = 960, H = 480, DY = 0;
function setSize(w,h){ W = w; H = h; DY = h - 480; }
let DPR = 1;

function mk(w,h){ const cv = document.createElement('canvas'); cv.width = w*DPR; cv.height = h*DPR; const x = cv.getContext('2d'); x.setTransform(DPR,0,0,DPR,0,0); return [cv,x]; }
function rnd(seed){ let s = seed; return () => (s = (s*16807) % 2147483647) / 2147483647; }

function tree(x, gx, y, s, col, colD){
  x.lineJoin='round';
  x.fillStyle = '#7a5230'; x.strokeStyle = OL; x.lineWidth = 2;
  x.beginPath(); x.roundRect(gx-4*s, y-26*s, 8*s, 26*s, 2); x.fill(); x.stroke();
  const blobs = [[0,-44,20],[-14,-34,14],[14,-34,15],[-6,-56,14],[9,-54,13]];
  x.beginPath(); for (const [bx,by,r] of blobs){ x.moveTo(gx+bx*s+r*s, y+by*s); x.arc(gx+bx*s, y+by*s, r*s, 0, Math.PI*2); }
  x.fillStyle = col; x.fill(); x.lineWidth = 2.2; x.stroke();
  x.fillStyle = col; for (const [bx,by,r] of blobs){ x.beginPath(); x.arc(gx+bx*s, y+by*s, r*s-1.2, 0, Math.PI*2); x.fill(); }
  x.fillStyle = colD; x.globalAlpha = .55;
  for (const [bx,by,r] of blobs){ x.beginPath(); x.arc(gx+bx*s+r*s*0.25, y+by*s+r*s*0.3, r*s*0.6, 0, Math.PI*2); x.fill(); }
  x.globalAlpha = .35; x.fillStyle = '#fff';
  x.beginPath(); x.arc(gx-8*s, y-52*s, 5*s, 0, Math.PI*2); x.fill(); x.globalAlpha = 1;
}

function windmill(x, gx, y, pal){
  x.lineJoin='round'; x.strokeStyle = OL; x.lineWidth = 2;
  x.fillStyle = '#f4ead8'; x.beginPath(); x.moveTo(gx-16,y); x.lineTo(gx-10,y-70); x.lineTo(gx+10,y-70); x.lineTo(gx+16,y); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#c8432a'; x.beginPath(); x.moveTo(gx-14,y-68); x.lineTo(gx,y-86); x.lineTo(gx+14,y-68); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#8a5a2b'; x.beginPath(); x.roundRect(gx-5,y-22,10,22,2); x.fill(); x.stroke();
}

function buildLayer(kind, pal, tw){
  const H = 480;
  const [cv, x] = mk(tw, H);
  const r = rnd(kind.length*999 + tw);
  const sw = (fn) => { for (const o of [-tw, 0, tw]) { x.save(); x.translate(o,0); fn(); x.restore(); } };
  const wave = (base, parts) => { x.beginPath(); x.moveTo(0,H); for (let i=0;i<=tw;i+=8){ let y=base; for (const [a,k,ph] of parts) y -= a*(0.5+0.5*Math.sin(i/tw*Math.PI*2*k+ph)); x.lineTo(i,y);} x.lineTo(tw,H); x.closePath(); };
  if (kind === 'far'){
    const g = x.createLinearGradient(0,180,0,360); g.addColorStop(0,pal.far[0]); g.addColorStop(1,pal.far[1]);
    wave(330, [[90,2,0.3],[40,5,1.1],[20,11,2]]); x.fillStyle = g; x.fill();
    if (!pal.night){ x.globalAlpha=.5; wave(330,[[90,2,0.3],[40,5,1.1],[20,11,2]]); x.save(); x.clip(); x.fillStyle='#fff'; x.fillRect(0,0,tw,250); x.restore(); x.globalAlpha=1; }
    const g2 = x.createLinearGradient(0,260,0,370); g2.addColorStop(0,pal.far[1]); g2.addColorStop(1,pal.mid[1]);
    wave(350, [[50,3,2.2],[24,7,0.4]]); x.globalAlpha=.75; x.fillStyle = g2; x.fill(); x.globalAlpha=1;
  } else if (kind === 'mid'){
    wave(372, [[46,3,0.8],[18,7,2.4]]);
    const g = x.createLinearGradient(0,300,0,380); g.addColorStop(0,pal.mid[0]); g.addColorStop(1,pal.mid[1]);
    x.fillStyle = g; x.fill(); x.strokeStyle = OL; x.lineWidth = 2; x.globalAlpha=.6; x.stroke(); x.globalAlpha=1;
    // 밭 줄무늬
    x.save(); wave(372, [[46,3,0.8],[18,7,2.4]]); x.clip();
    x.globalAlpha=.18; x.strokeStyle = '#2b4a1a'; x.lineWidth=3;
    for (let i=0;i<tw;i+=34){ x.beginPath(); x.moveTo(i,330); x.lineTo(i-30,380); x.stroke(); }
    x.restore(); x.globalAlpha=1;
    const n = Math.round(tw/120);
    sw(()=>{ const rr = rnd(77);
      for (let i=0;i<n;i++){ const gx = (i+0.3*rr())*tw/n; let y=372; for (const [a,k,ph] of [[46,3,0.8],[18,7,2.4]]) y -= a*(0.5+0.5*Math.sin(gx/tw*Math.PI*2*k+ph));
        tree(x, gx, y+4, 0.55+rr()*0.35, pal.tree[0], pal.tree[1]); }
      if (pal.crop !== 'pumpkin'){ const gx = tw*0.62; let y=372; for (const [a,k,ph] of [[46,3,0.8],[18,7,2.4]]) y -= a*(0.5+0.5*Math.sin(gx/tw*Math.PI*2*k+ph)); windmill(x,gx,y+4,pal); }
    });
  } else if (kind === 'near'){
    // 덤불 라인
    x.beginPath(); x.moveTo(0,H);
    for (let i=0;i<=tw;i+=4){ const y = 384 - 10*(0.5+0.5*Math.sin(i/tw*Math.PI*2*9)) - 6*(0.5+0.5*Math.sin(i/tw*Math.PI*2*23+1)); x.lineTo(i,y); }
    x.lineTo(tw,H); x.closePath();
    const g = x.createLinearGradient(0,360,0,400); g.addColorStop(0,pal.near[0]); g.addColorStop(1,pal.near[1]);
    x.fillStyle = g; x.fill(); x.strokeStyle = OL; x.lineWidth = 2.2; x.stroke();
    sw(()=>{
      const rr = rnd(31);
      // 울타리
      x.lineJoin='round';
      for (let px=10; px<tw; px+=56){
        x.fillStyle='#d9b27a'; x.strokeStyle=OL; x.lineWidth=2;
        x.beginPath(); x.moveTo(px-5,390); x.lineTo(px-5,346); x.lineTo(px,340); x.lineTo(px+5,346); x.lineTo(px+5,390); x.closePath(); x.fill(); x.stroke();
      }
      for (const y of [352,370]){ x.fillStyle='#c9a06a'; x.beginPath(); x.roundRect(0,y,tw,7,3); x.fill(); x.stroke(); }
      // 작물/소품
      const n = Math.round(tw/90);
      for (let i=0;i<n;i++){
        const cx = (i+rr())*tw/n, cy = 390 + rr()*4;
        if (pal.crop==='cabbage') cabbage(x,cx,cy,0.8+rr()*0.3);
        else if (pal.crop==='corn') cornStalk(x,cx,cy,0.9+rr()*0.3);
        else if (pal.crop==='reed') reed(x,cx,cy,0.9+rr()*0.4);
        else pumpkinDeco(x,cx,cy,0.7+rr()*0.4,pal.night);
      }
      haystack(x, tw*0.33, 392); scarecrow(x, tw*0.78, 392);
    });
  }
  if (DPR < 1){ // 픽셀용: 반투명 가장자리 제거
    const im = x.getImageData(0,0,cv.width,cv.height), d = im.data;
    for (let i=3;i<d.length;i+=4) d[i] = d[i] > 100 ? 255 : 0;
    x.putImageData(im,0,0);
  }
  return cv;
}

function cabbage(x,cx,cy,s){
  x.strokeStyle=OL; x.lineWidth=1.8;
  for (const [dx,dy,r,c] of [[-8,-6,9,'#5fae44'],[8,-6,9,'#5fae44'],[0,-10,10,'#8fd66a'],[0,-6,7,'#b8ec8a']]){
    x.fillStyle=c; x.beginPath(); x.arc(cx+dx*s,cy+dy*s,r*s,0,Math.PI*2); x.fill(); x.stroke();
  }
}
function cornStalk(x,cx,cy,s){
  x.lineCap='round'; x.strokeStyle=OL; x.lineWidth=6*s; x.beginPath(); x.moveTo(cx,cy); x.lineTo(cx+2,cy-64*s); x.stroke();
  x.strokeStyle='#6fb84a'; x.lineWidth=3.6*s; x.stroke();
  for (const [y,d] of [[-20,1],[-34,-1],[-48,1]]){
    x.fillStyle='#7cc95a'; x.strokeStyle=OL; x.lineWidth=1.6; x.beginPath(); x.moveTo(cx,cy+y*s); x.quadraticCurveTo(cx+d*22*s,cy+(y-14)*s,cx+d*30*s,cy+(y+2)*s); x.quadraticCurveTo(cx+d*14*s,cy+(y-4)*s,cx,cy+y*s); x.fill(); x.stroke();
  }
  x.fillStyle='#ffd84a'; x.beginPath(); x.ellipse(cx+6*s,cy-36*s,4*s,9*s,0.3,0,Math.PI*2); x.fill(); x.stroke();
  x.strokeStyle='#c9893a'; x.lineWidth=1.4; x.beginPath(); x.moveTo(cx+2,cy-64*s); x.lineTo(cx-4,cy-74*s); x.moveTo(cx+2,cy-64*s); x.lineTo(cx+7,cy-73*s); x.stroke();
}
function pumpkinDeco(x,cx,cy,s,night){
  x.strokeStyle=OL; x.lineWidth=1.8;
  for (const [dx,rx] of [[-7,8],[7,8],[0,9]]){ const g=x.createLinearGradient(0,cy-22*s,0,cy); g.addColorStop(0,'#ffb04a'); g.addColorStop(1,'#d8641a'); x.fillStyle=g; x.beginPath(); x.ellipse(cx+dx*s,cy-10*s,rx*s,11*s,0,0,Math.PI*2); x.fill(); x.stroke(); }
  x.fillStyle='#6b4a22'; x.beginPath(); x.roundRect(cx-2*s,cy-25*s,4*s,6*s,1); x.fill(); x.stroke();
  if (night){ x.fillStyle='#ffe27a'; x.beginPath(); x.moveTo(cx-5*s,cy-13*s); x.lineTo(cx-1*s,cy-10*s); x.lineTo(cx-5*s,cy-8*s); x.fill(); x.beginPath(); x.moveTo(cx+5*s,cy-13*s); x.lineTo(cx+1*s,cy-10*s); x.lineTo(cx+5*s,cy-8*s); x.fill(); }
}
function reed(x,cx,cy,s){   // 갈대·부들
  for (const [dx,h] of [[-6,34],[0,44],[7,30]]){
    x.strokeStyle = OL; x.lineWidth = 3; x.beginPath(); x.moveTo(cx+dx*s, cy); x.lineTo(cx+dx*s, cy-h*s); x.stroke();
    x.strokeStyle = '#6a9a5a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx+dx*s, cy); x.lineTo(cx+dx*s, cy-h*s); x.stroke();
    x.fillStyle = '#8a5a3a'; x.beginPath(); x.ellipse(cx+dx*s, cy-h*s+5*s, 2.6*s, 6*s, 0, 0, Math.PI*2); x.fill(); x.lineWidth = 2; x.strokeStyle = OL; x.stroke();
  }
  x.lineWidth = 3;
}
function haystack(x,cx,cy){
  x.strokeStyle=OL; x.lineWidth=2.2;
  const g=x.createLinearGradient(0,cy-40,0,cy); g.addColorStop(0,'#ffe080'); g.addColorStop(1,'#c99a30');
  x.fillStyle=g; x.beginPath(); x.moveTo(cx-30,cy); x.quadraticCurveTo(cx-32,cy-40,cx,cy-44); x.quadraticCurveTo(cx+32,cy-40,cx+30,cy); x.closePath(); x.fill(); x.stroke();
  x.globalAlpha=.4; x.lineWidth=1.2; for (let i=-20;i<=20;i+=8){ x.beginPath(); x.moveTo(cx+i,cy-30+Math.abs(i)*0.4); x.lineTo(cx+i*1.2,cy-4); x.stroke(); } x.globalAlpha=1;
}
function scarecrow(x,cx,cy){
  x.lineJoin='round'; x.strokeStyle=OL; x.lineWidth=2;
  x.fillStyle='#8a5a2b'; x.beginPath(); x.roundRect(cx-2,cy-58,4,58,1); x.fill(); x.stroke();
  x.beginPath(); x.roundRect(cx-22,cy-46,44,4,1); x.fill(); x.stroke();
  x.fillStyle='#4a77b8'; x.beginPath(); x.moveTo(cx-14,cy-48); x.lineTo(cx+14,cy-48); x.lineTo(cx+11,cy-24); x.lineTo(cx-11,cy-24); x.closePath(); x.fill(); x.stroke();
  x.fillStyle='#f3d79a'; x.beginPath(); x.arc(cx,cy-58,9,0,Math.PI*2); x.fill(); x.stroke();
  x.fillStyle='#d9a83a'; x.beginPath(); x.ellipse(cx,cy-65,14,3.5,0,0,Math.PI*2); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(cx-8,cy-66); x.quadraticCurveTo(cx,cy-80,cx+8,cy-66); x.fill(); x.stroke();
  x.fillStyle=OL; x.fillRect(cx-4,cy-60,2,2); x.fillRect(cx+2,cy-60,2,2);
}

function get(time, dpr){
  DPR = dpr || 1;
  const key = time+'_'+DPR;
  if (cache[key]) return cache[key];
  const pal = PAL[time];
  const b = { pal,
    far:  { cv:buildLayer('far',pal,1400), tw:1400, par:0.1 },
    mid:  { cv:buildLayer('mid',pal,1600), tw:1600, par:0.3 },
    near: { cv:buildLayer('near',pal,1200), tw:1200, par:0.62 },
    clouds: Array.from({length:7},(_,i)=>({ x:i*260+Math.random()*120, y:40+Math.random()*120, s:0.6+Math.random()*0.7 })),
    stars: Array.from({length:70},()=>({ x:Math.random()*W, y:Math.random()*(260+DY), r:Math.random()*1.4+0.3, p:Math.random()*6 })),
    flies: Array.from({length:18},()=>({ x:Math.random()*2600, y:300+Math.random()*90, p:Math.random()*6 })),
    tufts: null,
  };
  cache[key] = b; return b;
}

function cloud(x, cx, cy, s, col){
  x.fillStyle = col;
  x.beginPath();
  for (const [dx,dy,r] of [[-30,4,18],[-10,-8,24],[16,-4,20],[34,6,15],[0,8,20]]){ x.moveTo(cx+dx*s+r*s,cy+dy*s); x.arc(cx+dx*s,cy+dy*s,r*s,0,Math.PI*2); }
  x.fill();
}

function drawTile(x, L, camX){
  const off = -Math.round(((camX*L.par) % L.tw)/3)*3;
  for (let px = off - L.tw; px < W; px += L.tw) if (px + L.tw > 0) x.drawImage(L.cv, px, DY, L.tw, 480);
}

// 지면은 월드 좌표로 그림 (GROUND = 지면 높이)
function drawGround(x, b, camX, GROUND, WORLD){
  const pal = b.pal;
  const g = x.createLinearGradient(0,GROUND-14,0,H); g.addColorStop(0,pal.soil[0]); g.addColorStop(1,pal.soil[1]);
  x.fillStyle = g; x.fillRect(0, GROUND-14, W, H);
  // 흙길 줄
  x.globalAlpha = .22; x.fillStyle = '#2b1a0e';
  const o = -(camX % 70);
  for (let px=o; px<W+70; px+=70){ x.beginPath(); x.ellipse(px+20, GROUND+38, 16, 3, 0, 0, Math.PI*2); x.ellipse(px+55, GROUND+58, 11, 2.4, 0, 0, Math.PI*2); x.fill(); }
  x.globalAlpha = 1;
  // 돌멩이
  if (!b.stones){ const r = rnd(5); b.stones = Array.from({length:60},()=>({ x:r()*WORLD, y:GROUND+20+r()*50, s:2+r()*4 })); }
  x.strokeStyle = OL; x.lineWidth = 1.4;
  for (const s of b.stones){ const sx = s.x - camX; if (sx<-10||sx>W+10) continue; x.fillStyle = pal.night ? '#6a6a78' : '#c8b8a0'; x.beginPath(); x.ellipse(sx, s.y, s.s*1.4, s.s, 0, 0, Math.PI*2); x.fill(); x.stroke(); }
  // 잔디 가장자리
  x.fillStyle = pal.grass; x.strokeStyle = OL; x.lineWidth = 2.2;
  x.beginPath(); x.moveTo(0, GROUND-28);
  const step = 18, base = Math.floor(camX/step)*step;
  for (let wx = base; wx <= camX + W + step; wx += step){ const sx = wx - camX; x.quadraticCurveTo(sx+step/2, GROUND-2 + ((wx/step)%2?4:0), sx+step, GROUND-10); }
  x.lineTo(W, GROUND-28); x.lineTo(W, GROUND-30); x.lineTo(0, GROUND-30); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-step, GROUND-10);
  for (let wx = base - step; wx <= camX + W + step; wx += step){ const sx = wx - camX; x.quadraticCurveTo(sx+step/2, GROUND-2 + ((wx/step)%2?4:0), sx+step, GROUND-10); }
  x.stroke();
  // 잔디 띠 윗부분 어둡게
  const g2 = x.createLinearGradient(0,GROUND-34,0,GROUND-8); g2.addColorStop(0,pal.grassD); g2.addColorStop(1,pal.grass);
  x.fillStyle = g2; x.fillRect(0, GROUND-36, W, 10);
  // 풀포기
  if (!b.tufts){ const r = rnd(9); b.tufts = Array.from({length:140},()=>({ x:r()*WORLD, y:GROUND-12+r()*6, s:0.7+r()*0.6, f:r()<0.25 })); }
  for (const t of b.tufts){ const sx = t.x - camX; if (sx<-20||sx>W+20) continue; tuft(x, sx, t.y, t.s, pal, t.f); }
}
function tuft(x, cx, cy, s, pal, flower){
  x.strokeStyle = OL; x.lineWidth = 1.6; x.fillStyle = pal.grass;
  x.beginPath(); x.moveTo(cx-8*s,cy); x.quadraticCurveTo(cx-8*s,cy-8*s,cx-11*s,cy-14*s); x.quadraticCurveTo(cx-3*s,cy-9*s,cx-2*s,cy-4*s);
  x.quadraticCurveTo(cx,cy-12*s,cx+1*s,cy-18*s); x.quadraticCurveTo(cx+4*s,cy-10*s,cx+3*s,cy-4*s);
  x.quadraticCurveTo(cx+7*s,cy-10*s,cx+12*s,cy-13*s); x.quadraticCurveTo(cx+9*s,cy-6*s,cx+8*s,cy); x.closePath(); x.fill(); x.stroke();
  if (flower){ x.fillStyle = pal.night ? '#b8a8ff' : '#fff4f0'; for (let i=0;i<5;i++){ const a=i*1.256; x.beginPath(); x.arc(cx+1*s+Math.cos(a)*3*s, cy-19*s+Math.sin(a)*3*s, 2.2*s, 0, Math.PI*2); x.fill(); } x.fillStyle='#ffd23a'; x.beginPath(); x.arc(cx+1*s,cy-19*s,1.6*s,0,Math.PI*2); x.fill(); }
}

function drawSky(x, b, camX, t){
  const pal = b.pal;
  const g = x.createLinearGradient(0,0,0,360+DY); g.addColorStop(0,pal.sky[0]); g.addColorStop(0.55,pal.sky[1]); g.addColorStop(1,pal.sky[2]);
  x.fillStyle = g; x.fillRect(0,0,W,H);
  if (pal.night){
    for (const s of b.stars){ x.globalAlpha = 0.5+0.5*Math.sin(t*2+s.p); x.fillStyle='#fff'; x.beginPath(); x.arc(s.x,s.y,s.r,0,Math.PI*2); x.fill(); }
    x.globalAlpha = 1;
  }
  // 해/달
  const sx = (pal.sunX/960)*W - camX*0.03, sy = pal.sunY + DY*0.45;
  const rg = x.createRadialGradient(sx,sy,10,sx,sy,pal.night?90:140);
  rg.addColorStop(0, pal.night ? 'rgba(255,250,220,.5)' : 'rgba(255,250,200,.85)'); rg.addColorStop(1,'rgba(255,250,200,0)');
  x.fillStyle = rg; x.fillRect(sx-150,sy-150,300,300);
  x.fillStyle = pal.sun; x.beginPath(); x.arc(sx,sy,pal.crop==='pumpkin'&&!pal.night?52:34,0,Math.PI*2); x.fill();
  if (pal.night){ x.fillStyle = pal.sky[1]; x.beginPath(); x.arc(sx+12,sy-8,30,0,Math.PI*2); x.fill(); }
  // 구름
  for (const c of b.clouds){ const cy = c.y + DY*0.4; const cx = Math.round((((c.x - camX*0.05 + t*6*c.s) % 1820 + 1820) % 1820 - 200)/3)*3; cloud(x, cx, cy, c.s, pal.cloud); }
  drawTile(x, b.far, camX);
  drawTile(x, b.mid, camX);
  drawTile(x, b.near, camX);
}

function drawForeground(x, b, camX, t){
  const pal = b.pal;
  if (!b.fg){ const r = rnd(21); b.fg = Array.from({length:40},()=>({ x:r()*3600, s:0.9+r()*0.8, f:r()<0.35 })); }
  const par = 1.25;
  for (const g of b.fg){
    const sx = ((g.x - camX*par) % 3600 + 3600) % 3600 - 100; if (sx < -60 || sx > W+60) continue;
    const sway = Math.sin(t*1.5 + g.x)*0.06;
    x.save(); x.translate(sx, H+4); x.rotate(sway); tuft(x, 0, 0, g.s*1.6, pal, g.f); x.restore();
  }
}
function drawOverlay(x, b, camX, t){
  const pal = b.pal;
  if (pal.tint){ x.fillStyle = pal.tint; x.fillRect(0,0,W,H); }
  if (pal.night){
    for (const f of b.flies){ const fx = ((f.x - camX) % 2600 + 2600) % 2600; if (fx > W) continue;
      const fy = f.y + DY + Math.sin(t*1.5+f.p)*10; x.globalAlpha = 0.5+0.5*Math.sin(t*3+f.p);
      const rg = x.createRadialGradient(fx,fy,0,fx,fy,8); rg.addColorStop(0,'rgba(220,255,140,1)'); rg.addColorStop(1,'rgba(220,255,140,0)');
      x.fillStyle = rg; x.fillRect(fx-8,fy-8,16,16); }
    x.globalAlpha = 1;
  }
  if (pal.rain){   // 비
    x.strokeStyle = 'rgba(210,225,245,.55)'; x.lineWidth = 2;
    for (let i=0;i<70;i++){ const px = ((i*137 + t*-120 - camX*0.3) % (W+80) + W+80) % (W+80) - 40, py = ((i*263 + t*520) % (H+40)) - 20;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px - 6, py + 16); x.stroke(); }
  }
  if (pal.snow){   // 눈
    x.fillStyle = 'rgba(255,255,255,.9)';
    for (let i=0;i<55;i++){ const px = ((i*151 + Math.sin(t + i)*20 - camX*0.3) % (W+40) + W+40) % (W+40) - 20, py = ((i*197 + t*40) % (H+20)) - 10;
      x.fillRect(Math.round(px), Math.round(py), 3, 3); }
  }
  // 비네팅
  const v = x.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,H*0.95);
  v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'rgba(20,10,0,.28)');
  x.fillStyle = v; x.fillRect(0,0,W,H);
}

return { setSize, get, drawSky, drawGround, drawForeground, drawOverlay, PAL };
})();
