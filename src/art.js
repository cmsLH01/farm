// ================= ART: 카와이 스타일 (점 눈 · 작은 미소 · 동그란 볼터치 · 막대 팔다리) =================
// 원점 = 발 아래 중앙, 오른쪽을 바라봄
const ART = (() => {
const OL = '#4a3020';
const LW = 3;
let c = null, BLINK = false;
const PI = Math.PI;
function P(){ c.beginPath(); }
function fs(fill, lw){ if (fill){ c.fillStyle = fill; c.fill(); } if (lw){ c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin='round'; c.lineCap='round'; c.stroke(); } }
function E(x,y,rx,ry,fill,lw=LW,rot=0){ P(); c.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot,0,PI*2); fs(fill,lw); }
function C(x,y,r,fill,lw=LW){ E(x,y,r,r,fill,lw); }
function RR(x,y,w,h,r,fill,lw=LW){ P(); c.roundRect(x,y,w,h,r); fs(fill,lw); }
const pc = {};
function path(d){ return pc[d] || (pc[d] = new Path2D(d)); }
function D(d,fill,lw=LW){ const p = path(d); if (fill){ c.fillStyle = fill; c.fill(p); } if (lw){ c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin='round'; c.lineCap='round'; c.stroke(p); } }
function L(x1,y1,x2,y2,w=LW,col=OL){ c.lineCap='round'; P(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.strokeStyle=col; c.lineWidth=w; c.stroke(); }
function Q(x1,y1,cx,cy,x2,y2,w=LW,col=OL){ c.lineCap='round'; P(); c.moveTo(x1,y1); c.quadraticCurveTo(cx,cy,x2,y2); c.strokeStyle=col; c.lineWidth=w; c.stroke(); }
function curve(pts,w,fill,lw=3){ c.lineCap='round'; c.lineJoin='round'; P(); c.moveTo(pts[0],pts[1]); for (let i=2;i<pts.length;i+=4) c.quadraticCurveTo(pts[i],pts[i+1],pts[i+2],pts[i+3]); c.strokeStyle = OL; c.lineWidth = w + lw*2; c.stroke(); c.strokeStyle = fill; c.lineWidth = w; c.stroke(); }
function alpha(a,fn){ const o=c.globalAlpha; c.globalAlpha=o*a; fn(); c.globalAlpha=o; }
function rot(x,y,a,fn){ c.save(); c.translate(x,y); c.rotate(a); fn(); c.restore(); }

// 몸통: 평면 채색 + 부드러운 하이라이트/그늘 (레퍼런스 느낌)
function body(d, fill, shade, hl='#ffffff', lw=LW){
  const p = path(d);
  c.fillStyle = fill; c.fill(p);
  c.save(); c.clip(p);
  const b = boundsOf(d);
  alpha(0.22,()=>E(b.cx + b.w*0.22, b.y1 - b.h*0.02, b.w*0.62, b.h*0.42, shade, 0));
  alpha(0.32,()=>E(b.cx - b.w*0.22, b.y0 + b.h*0.24, b.w*0.18, b.h*0.14, hl, 0, -0.5));
  c.restore();
  c.lineWidth = lw; c.strokeStyle = OL; c.lineJoin='round'; c.stroke(p);
}
const bc = {};
function boundsOf(d){
  if (bc[d]) return bc[d];
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for (let i=0;i+1<n.length;i+=2){ x0=Math.min(x0,n[i]); x1=Math.max(x1,n[i]); y0=Math.min(y0,n[i+1]); y1=Math.max(y1,n[i+1]); }
  return bc[d] = { x0,x1,y0,y1,w:x1-x0,h:y1-y0,cx:(x0+x1)/2,cy:(y0+y1)/2 };
}

// 얼굴: 점 눈 + 작은 입 + 볼터치
function face(x, y, o={}){
  const g = o.gap ?? 12, e = o.eye ?? 3.2, mood = o.mood || 'happy';
  const lx = x - g/2, rx = x + g/2;
  if (o.blush !== false){
    const bc = o.blushCol || '#f2836b';
    alpha(0.62,()=>{ E(lx-5.5, y+5.5, 4.4, 3.2, bc, 0); E(rx+5.5, y+5.5, 4.4, 3.2, bc, 0); });
  }
  if (BLINK && mood !== 'sleepy' && mood !== 'closed' && !o.eyeCol){ Q(lx-3,y,lx,y+1.5,lx+3,y,2.6); Q(rx-3,y,rx,y+1.5,rx+3,y,2.6); }
  else if (mood === 'closed'){ Q(lx-3,y,lx,y-3.5,lx+3,y,2.6); Q(rx-3,y,rx,y-3.5,rx+3,y,2.6); }
  else if (mood === 'sleepy'){ Q(lx-3.2,y-0.5,lx,y+2.2,lx+3.2,y-0.5,2.6); Q(rx-3.2,y-0.5,rx,y+2.2,rx+3.2,y-0.5,2.6); }
  else {
    const ec = o.eyeCol || OL;
    E(lx, y, e*0.78, e, ec, 0); E(rx, y, e*0.78, e, ec, 0);
    C(lx+e*0.3, y-e*0.38, e*0.32, '#fff', 0); C(rx+e*0.3, y-e*0.38, e*0.32, '#fff', 0);
    if (mood === 'angry' || mood === 'evil'){ L(lx-4,y-e-4.5,lx+3,y-e-2,2.6); L(rx-3,y-e-2,rx+4,y-e-4.5,2.6); }
    if (mood === 'determined'){ L(lx-3.5,y-e-4,lx+3,y-e-3,2.4); L(rx-3,y-e-3,rx+3.5,y-e-4,2.4); }
    if (mood === 'worried'){ L(lx-3,y-e-2.5,lx+3,y-e-4.5,2.4); L(rx-3,y-e-4.5,rx+3,y-e-2.5,2.4); }
    if (mood === 'sly'){ alpha(1,()=>{ c.save(); c.fillStyle = o.lidCol || '#fff'; c.fillRect(lx-e,y-e-1,e*2,e*0.9); c.fillRect(rx-e,y-e-1,e*2,e*0.9); c.restore(); }); L(lx-3.5,y-e*0.15,lx+3.5,y-e*0.35,2.4); L(rx-3.5,y-e*0.35,rx+3.5,y-e*0.15,2.4); }
  }
  const m = o.mouth || 'smile', my = y + (o.my ?? 5);
  if (m === 'smile') Q(x-3.4,my,x,my+3.4,x+3.4,my,2.6);
  else if (m === 'big'){ D(`M${x-4.5} ${my} Q${x} ${my+7} ${x+4.5} ${my} Z`,'#c8463a',2.4); alpha(1,()=>E(x,my+3.2,2.2,1.3,'#ff9a8a',0)); }
  else if (m === 'w'){ Q(x-4,my,x-2,my+3,x,my,2.4); Q(x,my,x+2,my+3,x+4,my,2.4); }
  else if (m === 'o') E(x,my+1.5,2.2,2.6,'#c8463a',2.2);
  else if (m === 'flat') L(x-3,my+1,x+3,my+1,2.4);
  else if (m === 'frown') Q(x-3.4,my+2.5,x,my-0.5,x+3.4,my+2.5,2.6);
  else if (m === 'grin'){ Q(x-5,my,x,my+4,x+5,my,2.6); D(`M${x+1.5} ${my+2.6} L${x+3} ${my+5.5} L${x+4.2} ${my+1.8} Z`,'#fff',1.4); }
  else if (m === 'fang'){ D(`M${x-5} ${my} Q${x} ${my+6} ${x+5} ${my} Z`,'#5a1a14',2.2); D(`M${x-3} ${my+0.4} L${x-2} ${my+3} L${x-1} ${my+0.6} Z`,'#fff',1.2); D(`M${x+1} ${my+0.6} L${x+2} ${my+3} L${x+3} ${my+0.4} Z`,'#fff',1.2); }
}

// 막대 다리 (걷기), 작은 발
function legs(x1, x2, hy, L, sw){
  for (const [x, s] of [[x1, sw], [x2, -sw]]){
    const fx = x + Math.sin(s)*L*0.8, fy = Math.min(0, hy + Math.cos(s)*L);
    L_(x, hy, fx, fy - 1.5);
    L_(fx, fy - 1.5, fx + 3.5, fy - 1.5);
  }
}
function L_(x1,y1,x2,y2,w=3.2){ L(x1,y1,x2,y2,w); }
function arm(x, y, ang, len, w=3.2){ const hx = x + Math.cos(ang)*len, hy = y + Math.sin(ang)*len; L(x,y,hx,hy,w); return [hx,hy]; }

const atkK = p => p.a>0 ? Math.sin(Math.min(1,p.a)*PI) : 0;
const swingOf = p => p.moving ? Math.sin(p.w)*0.6 : 0;
const bobOf = (p,amt=2) => p.moving ? Math.abs(Math.cos(p.w))*amt : Math.sin(p.t*3)*0.7;
function squash(p, fn, amt=0.04){
  const s = p.moving ? Math.abs(Math.cos(p.w))*amt : (Math.sin(p.t*3)*0.5+0.5)*amt*0.6;
  c.save(); c.scale(1+s*0.6, 1-s); fn(); c.restore();
}
function lean(k, fn){ c.save(); c.translate(k*4,0); c.rotate(k*0.08); fn(); c.restore(); }

// ================== 주인공 보리 / 할머니 (시안 스타일) ==================
// ---- 보리 장비 (pk = 호박 세트, on = 양파 세트) ----
const EQC = {
  pk: { main:'#f0902e', dark:'#c0601a', light:'#ffc070', trim:'#6a9a3a', trimD:'#4a7a2a' },
  on: { main:'#b47ad8', dark:'#8a52b0', light:'#f0e2fa', trim:'#f6eefc', trimD:'#5aa040' },
  cu: { main:'#8fd8f0', dark:'#4a9ac0', light:'#f2fcff', trim:'#e8fbff', trimD:'#5ab0d8' },
};
function eqHelm(s){
  const q = EQC[s];
  if (s === 'pk'){
    D('M50 86 Q46 40 100 34 Q154 40 150 86 Q126 74 100 74 Q74 74 50 86 Z', q.main, SV);
    Q(100,36,94,56,100,74,3.5,q.dark); Q(74,44,64,62,70,78,3.5,q.dark); Q(126,44,136,62,130,78,3.5,q.dark);
    alpha(0.5,()=>E(80,50,10,6,q.light,0,-0.4));
    RR(93,18,14,20,4,q.trim,4); D('M106 26 Q124 14 128 28 Q116 34 106 30 Z',q.trim,3.5);
  } else {
    D('M50 86 Q46 50 100 22 Q154 50 150 86 Q126 74 100 74 Q74 74 50 86 Z', q.main, SV);
    Q(100,24,88,52,92,74,3,q.light); Q(100,24,112,52,108,74,3,q.light); Q(100,24,70,50,66,80,3,q.light); Q(100,24,130,50,134,80,3,q.light);
    L(100,24,100,8,5,q.trimD); L(100,14,112,4,4.5,q.trimD); L(100,16,90,6,4.5,q.trimD);
  }
  RR(56,74,88,10,4,q.dark,4);
}
function eqArmor(s){
  const q = EQC[s];
  D('M68 132 Q100 120 132 132 L132 162 Q132 176 118 176 L82 176 Q68 176 68 162 Z', q.main, SV);
  if (s === 'pk'){ Q(90,126,84,150,88,174,3.5,q.dark); Q(110,126,116,150,112,174,3.5,q.dark); alpha(0.45,()=>E(80,140,6,9,q.light,0)); RR(68,152,64,9,3,q.trim,3.5); C(100,156,5,'#ffd24a',3); }
  else { Q(72,140,100,150,128,140,3.5,q.light); Q(72,154,100,164,128,154,3.5,q.light); RR(88,124,24,8,3,q.trim,3.5); }
}
function eqWeapon(s){   // 회전 좌표계: 손잡이 (0,0) 근처, 위쪽이 -y
  const q = EQC[s];
  if (s === 'pk'){
    L(0,28,0,-70,11); L(0,28,0,-70,5,'#6a8a3a');
    Q(-6,-10,8,-30,-6,-50,3,q.trimD);
    C(0,-88,20,q.main,SV); Q(0,-108,-8,-88,0,-68,3.5,q.dark); Q(-12,-104,-22,-88,-12,-72,3,q.dark); Q(12,-104,22,-88,12,-72,3,q.dark);
    alpha(0.5,()=>E(-8,-96,5,4,q.light,0)); RR(-4,-116,8,10,3,q.trim,3.5);
  } else {
    L(0,24,0,-14,10); L(0,24,0,-14,4,'#6a4a2a'); C(0,26,5,q.main,3);
    RR(-18,-20,36,9,4,q.main,4);
    D('M-8 -20 L-8 -96 L0 -114 L8 -96 L8 -20 Z', q.light, SV);
    L(0,-24,0,-100,2.5,q.main);
  }
}
function eqShield(s, x, y){
  const q = EQC[s];
  if (s === 'pk'){ E(x,y,19,23,q.main,SV); Q(x,y-22,x-6,y,x,y+22,3.5,q.dark); Q(x-10,y-20,x-18,y,x-10,y+20,3,q.dark); Q(x+10,y-20,x+18,y,x+10,y+20,3,q.dark); RR(x-4,y-32,8,10,3,q.trim,3.5); }
  else { C(x,y,22,q.main,SV); C(x,y,15,q.light,3.5); C(x,y,8,q.main,3); C(x,y,2.5,q.light,0); }
}
function eqBoot(s, x){
  const q = EQC[s];
  D(`M${x-8} 174 L${x+6} 174 L${x+6} 182 Q${x+18} 182 ${x+18} 190 L${x-8} 190 Z`, q.main, 4);
  RR(x-10,170,18,7,3,s==='pk'?q.trim:q.trim,3.5);
}
const HERO_PX = 1/(0.46*0.4);   // 픽셀 1칸 = SVG 좌표 약 5.4 — 머리 흔들림을 칸 단위로 맞춰 얼굴이 안 깨지게
function hero(p){
  const sw = swingOf(p), b = Math.round(bobOf(p)*2.2/HERO_PX)*HERO_PX, k = atkK(p), eq = p.eq || {};
  V(0.46,()=>{
    sleg(88,170,sw); sleg(112,170,-sw);
    if (eq.boots){ eqBoot(eq.boots, 88 + Math.sin(sw)*12); eqBoot(eq.boots, 112 + Math.sin(-sw)*12); }
    c.translate(0,-b);
    stick(74,140,60,150,54+sw*8,164);
    // 몸: 셔츠 + 멜빵바지 (또는 갑옷)
    if (eq.armor) eqArmor(eq.armor);
    else {
      RR(70,126,60,24,12,'#ffd86a',SV);
      D('M72 140 L128 140 L128 162 Q128 174 116 174 L84 174 Q72 174 72 162 Z','#5b8fd6',SV);
      L(80,128,82,142,4); L(120,128,118,142,4); RR(90,148,20,12,3,'#7aa8e6',3.5);
    }
    if (eq.shield) eqShield(eq.shield, 58 + sw*4, 154);
    // 머리
    body('M100 52 C128 52 146 72 146 96 C146 120 128 134 100 134 C72 134 54 120 54 96 C54 72 72 52 100 52 Z','#ffd9b8','#e89a6a','#ffffff',SV);
    D('M58 82 Q70 92 80 80 Q90 92 100 80 Q110 92 120 80 Q130 92 142 82 L140 70 L60 70 Z','#9a6030',SV);
    sface(104,104,{open:k>0.2});
    if (eq.helm) eqHelm(eq.helm);
    else {
      // 밀짚모자
      E(100,66,62,13,'#f3c862',SV);
      alpha(0.35,()=>{ for (let x=52;x<=148;x+=12) L(x,62,x+4,72,3,'#b08a2a'); });
      D('M70 64 Q72 30 100 30 Q128 30 130 64 Z','#f8d472',SV);
      RR(70,52,60,10,3,'#e45a46',4);
    }
    // 무기 (손으로 쥠, 찌르기)
    const hx = 158 + k*14, hy = 150 - k*4;
    rot(hx,hy,0.12 + k*1.25,()=>{
      if (eq.weapon) eqWeapon(eq.weapon);
      else { pole(0,30,0,-78); RR(-18,-84,36,8,3,'#a8b4c4',3.5); for (const x of [-15,0,15]){ L(x,-82,x,-108,7); L(x,-82,x,-106,3.5,'#e8eef6'); D(`M${x-4} -106 L${x} -116 L${x+4} -106 Z`,'#e8eef6',2.5); } }
    });
    stick(126,140,144,146,hx-4,hy);
    hand(hx,hy,'#ffd9b8');
  });
}
// 장비 아이콘 (원점 중앙, 대략 ±60 크기)
function equipIcon(s, slot){
  c.save();
  if (slot === 'helm'){ c.translate(-100,-60); eqHelm(s); }
  else if (slot === 'armor'){ c.translate(-100,-150); eqArmor(s); }
  else if (slot === 'weapon'){ c.rotate(0.7); c.translate(0,44); eqWeapon(s); }
  else if (slot === 'shield'){ c.scale(1.5,1.5); eqShield(s, 0, 4); }
  else { c.scale(2.2,2.2); c.translate(-97,-182); eqBoot(s, 92); }
  c.restore();
}

function granny(p){
  const b = Math.sin(p.t*2)*1.5;
  V(0.46,()=>{
    sleg(90,172,0); sleg(110,172,0);
    c.translate(0,-b);
    stick(68,138,56,150,52,162);
    D('M74 128 L126 128 L138 176 L62 176 Z','#a88ad8',SV);
    D('M84 132 L116 132 L122 172 L78 172 Z','#fff8ea',4);
    body('M100 56 C126 56 142 74 142 98 C142 120 126 132 100 132 C74 132 58 120 58 98 C58 74 74 56 100 56 Z','#ffdcc0','#e8a07a','#ffffff',SV);
    D('M60 90 Q66 62 100 60 Q134 62 140 90 Q124 74 100 74 Q76 74 60 90 Z','#f0eef6',SV);
    C(100,48,14,'#f0eef6',SV);
    alpha(0.72,()=>{ E(71,113,9,7,'#e8604a',0); E(129,113,9,7,'#e8604a',0); });
    Q(79,100,84,94,89,100,4.5,'#3a2418'); Q(111,100,116,94,121,100,4.5,'#3a2418');
    E(84,99,11,9,null,3.5); E(116,99,11,9,null,3.5); L(95,99,105,99,3.5);
    Q(93,112,100,119,107,112,4.5,'#3a2418');
    const [hx,hy] = [148,150];
    L(hx,hy,hx+4,190,8); L(hx,hy,hx+4,190,3,'#c08a50');
    stick(130,138,140,142,hx-2,hy);
    hand(hx,hy,'#ffdcc0');
  });
}

// ================== 채소 아군 ==================
// ---- 시안(SVG 좌표: 중심 x=100, 발 y=190)을 그대로 쓰는 헬퍼 ----
const SV = 5; // SVG 선 굵기
function V(K, fn){ c.save(); c.scale(K,K); c.translate(-100,-190); fn(); c.restore(); }
function sface(cx, cy, o={}){
  const g = 16, er = o.er || 1;
  alpha(0.72,()=>{ E(cx-29,cy+13,9,7.5,'#e8604a',0); E(cx+29,cy+13,9,7.5,'#e8604a',0); });
  if (BLINK){ Q(cx-g-5,cy,cx-g,cy+3,cx-g+5,cy,4.5,'#3a2418'); Q(cx+g-5,cy,cx+g,cy+3,cx+g+5,cy,4.5,'#3a2418'); }
  else { E(cx-g,cy,5*er,6.2*er,'#3a2418',0); E(cx+g,cy,5*er,6.2*er,'#3a2418',0); }
  if (o.brow){ L(cx-24,cy-14,cx-12,cy-10,4,'#3a2418'); L(cx+12,cy-10,cx+24,cy-14,4,'#3a2418'); }
  if (o.mouth === 'fang'){ D(`M${cx-10} ${cy+10} Q${cx} ${cy+22} ${cx+10} ${cy+10} Z`,'#5a1a14',4); D(`M${cx-6} ${cy+11} L${cx-4} ${cy+16} L${cx-2} ${cy+12} Z`,'#fff',2); D(`M${cx+2} ${cy+12} L${cx+4} ${cy+16} L${cx+6} ${cy+11} Z`,'#fff',2); }
  else if (o.mouth === 'frown') Q(cx-7,cy+16,cx,cy+9,cx+7,cy+16,4.5,'#3a2418');
  else if (o.mouth === 'grin'){ Q(cx-9,cy+10,cx,cy+18,cx+9,cy+10,4.5,'#3a2418'); D(`M${cx+2} ${cy+14} L${cx+4} ${cy+19} L${cx+6} ${cy+13} Z`,'#fff',2); }
  else if (o.open){ D(`M${cx-8} ${cy+9} Q${cx} ${cy+22} ${cx+8} ${cy+9} Z`,'#c8463a',4); }
  else Q(cx-7,cy+10,cx,cy+18,cx+7,cy+10,4.5,'#3a2418');
}
function wface(cx, cy, o={}){ // 어두운 몸용: 흰 눈 + 검은 눈동자
  const g = o.gap || 16;
  E(cx-g,cy,8,9,'#fff',3.5); E(cx+g,cy,8,9,'#fff',3.5);
  E(cx-g+2,cy+1,4,5,'#1a1010',0); E(cx+g+2,cy+1,4,5,'#1a1010',0);
  if (o.brow !== false){ L(cx-g-9,cy-15,cx-g+7,cy-9,4.5,'#1a1010'); L(cx+g-7,cy-9,cx+g+9,cy-15,4.5,'#1a1010'); }
  if (o.blush) alpha(0.7,()=>{ E(cx-g-12,cy+14,8,6,o.blush,0); E(cx+g+12,cy+14,8,6,o.blush,0); });
}
function sleg(x, y0, sw, w=SV){ L(x, y0, x + Math.sin(sw)*12, 190, w); }
function hand(x, y, fill, r=9){ C(x, y, r, fill, 4.5); }
function stick(x1,y1,cx,cy,x2,y2,w=SV){ Q(x1,y1,cx,cy,x2,y2,w); }
function pole(x1,y1,x2,y2){ L(x1,y1,x2,y2,11); L(x1,y1,x2,y2,5,'#c8935a'); }

function sprout(p){
  const sw = swingOf(p), b = bobOf(p)*2.2, k = atkK(p), t = p.t;
  V(0.45,()=>{
    sleg(88,168,sw); sleg(112,168,-sw);
    c.translate(0,-b);
    stick(54,124,40,132,34+sw*8,148-Math.abs(sw)*4);
    const s = Math.sin(t*2.5)*0.12;
    L(100,64,100,46);
    rot(100,46,s,()=>{ D('M0 0 Q-16 -20 -34 -10 Q-20 6 0 0 Z','#7cc24a',SV); D('M0 0 Q14 -24 36 -16 Q24 4 0 0 Z','#8fd458',SV); });
    body('M100 62 C130 62 150 88 152 118 C154 152 134 172 100 172 C66 172 46 152 48 118 C50 88 70 62 100 62 Z','#a8d968','#6fae3c','#ffffff',SV);
    sface(100,114,{open:k>0.2});
    const hx = 168 + k*8, hy = 112 + k*6;
    rot(hx,hy,-0.87 + k*1.5,()=>{
      D('M14 -8 L60 -7 L72 0 L60 7 L14 8 Z','#e8eef6',SV);
      L(18,0,58,0,3,'#a8b4c4'); alpha(0.9,()=>L(20,-4.5,56,-4.5,2.2,'#ffffff'));
      RR(-12,-5,22,10,4,'#7a4a24',4); C(-15,0,6,'#e2b04a',3.5);
      RR(7,-16,8,32,3,'#e2b04a',3.5);
      D('M11 -16 Q2 -26 12 -30 Q17 -22 11 -16 Z','#7cc24a',3);
    });
    stick(148,122,160,122,hx-2,hy+2);
    hand(hx,hy,'#a8d968');
  });
}

function carrot(p){
  const sw = swingOf(p), b = bobOf(p)*2.2, k = atkK(p), t = p.t;
  V(0.45,()=>{
    sleg(92,164,sw); sleg(108,164,-sw);
    c.translate(0,-b);
    stick(62,100,44,112,38+sw*8,130);
    const s = Math.sin(t*2.2)*0.1;
    rot(100,60,s,()=>{ D('M0 0 Q-20 -20 -30 -42 Q-8 -34 0 0 Z','#6cc04a',SV); D('M0 0 Q22 -24 36 -40 Q22 -14 0 0 Z','#6cc04a',SV); D('M0 0 Q-4 -30 4 -50 Q12 -26 0 0 Z','#86d45e',SV); });
    // 창: 손(hx,hy)을 축으로 찌르기
    const hx = 168 + k*14, hy = 120 - k*4, ang = 0.12 + k*1.3;
    rot(hx,hy,ang,()=>{ pole(0,70,0,-80);
      D('M0 -128 L15 -98 L9 -82 L-9 -82 L-15 -98 Z','#e8eef6',SV);
      L(0,-120,0,-86,3,'#a8b4c4'); alpha(0.9,()=>L(-6,-112,-8,-92,2.2,'#ffffff'));
      RR(-10,-86,20,9,3,'#8a8f9a',3.5);
      D('M-4 -77 Q-16 -62 -9 -48 Q-2 -60 0 -77 Z','#e8402a',3); D('M4 -77 Q16 -62 9 -48 Q2 -60 0 -77 Z','#ff6a4a',3); });
    body('M58 74 C58 54 142 54 142 74 C142 112 124 148 106 168 C102 172 98 172 94 168 C76 148 58 112 58 74 Z','#f59c42','#d77622','#ffffff',SV);
    alpha(0.7,()=>{ L(70,126,80,126,3.5,'#b8621c'); L(122,112,132,111,3.5,'#b8621c'); L(84,150,92,150,3.5,'#b8621c'); });
    sface(100,94,{open:k>0.2});
    stick(138,100,154,106,hx-4,hy-2);
    hand(hx,hy,'#f59c42');
  });
}

function potato(p){
  const sw = swingOf(p)*0.8, b = bobOf(p,1.5)*2.2, k = atkK(p);
  V(0.45,()=>{
    sleg(86,168,sw); sleg(114,168,-sw);
    c.translate(0,-b);
    stick(46,118,36,128,30+sw*8,146);
    body('M100 50 C130 50 148 74 155 104 C163 142 152 172 100 172 C48 172 37 142 45 104 C52 74 70 50 100 50 Z','#e48d4f','#cf7638','#ffffff',SV);
    alpha(0.65,()=>{ E(64,128,4,6,'#c46a30',0); E(122,70,2.6,2,'#c46a30',0); E(80,156,3.2,2.4,'#c46a30',0); E(140,134,3,4,'#c46a30',0); });
    sface(100,108,{open:k>0.2});
    const sx = 164 + k*14;
    c.save(); c.translate(sx,148);
    C(0,0,32,'#e6b06e',SV);
    c.save(); P(); c.arc(0,0,32,0,PI*2); c.clip(); L(-14,-30,-14,30,3,'#c88a48'); L(0,-32,0,32,3,'#c88a48'); L(14,-30,14,30,3,'#c88a48'); c.restore();
    P(); c.arc(0,0,29,0,PI*2); c.strokeStyle='#9aa4b2'; c.lineWidth=7; c.stroke();
    for (let i=0;i<8;i++){ const a2=i*0.785; C(Math.cos(a2)*29, Math.sin(a2)*29, 2.6,'#e8eef6',1.5); }
    C(0,0,32,null,SV); C(0,0,10,'#c8d0da',3.5); alpha(0.9,()=>C(-3,-3,3.5,'#ffffff',0));
    c.restore();
    stick(150,116,146,128,sx-28,138);
    hand(sx-28,142,'#e48d4f',9.5);
  });
}

function corn(p){
  const sw = swingOf(p), b = bobOf(p)*2.2, k = atkK(p), t = p.t;
  V(0.45,()=>{
    sleg(90,168,sw); sleg(110,168,-sw);
    c.translate(0,-b);
    const fl = Math.sin(t*3)*3;
    Q(94,50,88,36,80+fl,30,4,'#c88a3a'); Q(100,50,100,34,98+fl,24,4,'#c88a3a'); Q(106,50,112,36,120+fl,30,4,'#c88a3a');
    stick(66,120,52,130,46+sw*8,146);
    const bp = 'M100 48 C128 48 136 70 136 96 L136 140 C136 164 122 172 100 172 C78 172 64 164 64 140 L64 96 C64 70 72 48 100 48 Z';
    c.save(); c.fillStyle='#ffd45a'; c.fill(path(bp)); c.clip(path(bp));
    alpha(0.55,()=>{ for (const [x,y] of [[78,66],[92,60],[108,60],[122,66],[72,80],[128,80],[72,140],[128,140],[76,124],[124,124]]) C(x,y,3.4,'#e8b23a',0); });
    alpha(0.3,()=>E(126,156,40,30,'#d8962a',0)); alpha(0.3,()=>E(78,90,7,16,'#fff',0));
    c.restore(); D(bp,null,SV);
    D('M66 132 Q48 150 60 176 Q74 160 84 150 Z','#7cc24a',SV);
    D('M134 132 Q152 150 140 176 Q126 160 116 150 Z','#8fd458',SV);
    sface(100,104,{open:k>0.2});
    const rc = k*7;
    rot(160,118,-0.56,()=>{
      c.translate(-rc,0);
      RR(-22,-12,64,24,12,'#a8b4c8',SV);
      RR(0,-13,7,26,2,'#f2c24a',3.5);
      E(42,0,6,11,'#4a5466',4);
      RR(-8,10,9,18,4,'#6a7486',3.5);
      if (k>0.2) alpha(Math.min(1,k*1.5),()=>{ C(58,-6,8,'#fffaf0',3.5); C(68,5,7,'#fff6e0',3.5); C(72,-10,5,'#fffaf0',3); });
    });
    stick(134,124,150,132,160-rc*0.8,144);
    hand(161-rc*0.8,146,'#ffd45a');
  });
}

function onion(p){
  const sw = swingOf(p), b = bobOf(p)*2.2, k = atkK(p), t = p.t;
  V(0.45,()=>{
    sleg(88,168,sw); sleg(112,168,-sw);
    c.translate(0,-b);
    stick(54,122,40,132,34+sw*8,148);
    const up = k*14;
    pole(168,190-up,168,58-up);
    const gr = 22 + k*10;
    alpha(0.45 + k*0.3,()=>C(168,46-up,gr,'#c8f0ff',0));
    Q(156,64-up,148,42-up,160,30-up,6,'#c8935a'); Q(180,64-up,188,42-up,176,30-up,6,'#c8935a');
    C(168,46-up,15,'#7ad8ff',SV); C(168,46-up,8,'#c8f4ff',0); alpha(0.9,()=>E(162,40-up,4,5,'#ffffff',0));
    D(`M168 ${31-up} L172 ${24-up} L168 ${17-up} L164 ${24-up} Z`,'#ffe066',3);
    const bp = 'M100 58 C110 72 142 84 148 114 C154 150 134 172 100 172 C66 172 46 150 52 114 C58 84 90 72 100 58 Z';
    c.save(); c.fillStyle='#f5e6f3'; c.fill(path(bp)); c.clip(path(bp));
    Q(84,70,66,110,78,172,4,'#d2a6d8'); Q(116,70,134,110,122,172,4,'#d2a6d8'); Q(100,60,96,110,100,172,4,'#d2a6d8');
    alpha(0.3,()=>E(126,156,50,32,'#b88ac8',0));
    c.restore(); D(bp,null,SV);
    const hs = Math.sin(t*2)*0.04;
    rot(98,64,hs,()=>{
      E(0,0,30,8,'#8e64d6',SV);
      D('M-22 -2 Q-8 -10 -2 -46 Q6 -56 14 -50 Q6 -46 6 -38 Q10 -14 22 -2 Z','#9c74e2',SV);
      C(4,-20,3.5,'#ffe066',0);
    });
    sface(100,116,{open:k>0.2});
    stick(146,120,158,124,164,118-up);
    hand(168,118-up,'#f5e6f3');
  });
}

function pumpkin(p){
  const sw = swingOf(p)*0.7, b = bobOf(p,2)*2.2, a = p.a, t = p.t;
  const ang = a>0 ? (a<0.5 ? -1.1 + (-1.9+1.1)*(a/0.5) : -1.9 + (0.6+1.9)*((a-0.5)/0.5)) : -1.1 + Math.sin(t*2)*0.06;
  V(0.5,()=>{
    sleg(80,168,sw,7); sleg(120,168,-sw,7);
    c.translate(0,-b);
    // 뒷팔
    curve([28,128,12,140,14+sw*6,158],5,'#7cc24a',3.5);
    C(14+sw*6,164,14,'#8fd458',SV);
    RR(93,44,14,22,5,'#8a6a3a',SV);
    D('M107 52 Q124 36 136 48 Q128 60 112 56 Z','#7cc24a',SV);
    Q(93,54,80,42,72,50,4);
    const bp = 'M100 64 C150 58 176 88 174 124 C172 160 142 174 100 174 C58 174 28 160 26 124 C24 88 50 58 100 64 Z';
    body(bp,'#f79a3a','#d6741c','#ffffff',SV);
    Q(74,66,56,120,74,174,4,'#d6741c'); Q(126,66,144,120,126,174,4,'#d6741c');
    D(bp,null,SV);
    sface(100,118,{brow:true, open:a>0});
    // 앞팔 (내려찍기)
    rot(172,126,ang,()=>{
      RR(-6,-6,34,12,5,'#7a4a24',4.5);
      D('M24 -14 Q60 -26 74 -4 Q74 14 60 18 Q40 22 24 12 Z','#a06a3a',SV);
      for (const [x,y] of [[40,-20],[58,-20],[70,-8],[70,8],[56,16],[40,16]]) D(`M${x-4} ${y} L${x} ${y + (y<0?-9:9)} L${x+4} ${y} Z`,'#c8d0da',2.5);
      alpha(0.35,()=>E(44,-6,12,5,'#ffe0b0',0));
      RR(20,-12,6,24,2,'#8a8f9a',3); });
  });
}

// ================== 적 (시안 스타일, 오른쪽 보기로 그리고 게임에서 반전) ==================
function aphid(p){
  const sw = swingOf(p), k = atkK(p);
  V(0.4,()=>{
    for (const [x,s2] of [[78,sw],[94,-sw],[110,sw],[124,-sw]]) L(x,170,x+Math.sin(s2)*10,190,4.5);
    c.translate(k*10,0);
    Q(86,118,78,100,70,96,4); Q(112,118,120,98,130,96,4); C(70,96,5,'#ff8a7a',3.5); C(130,96,5,'#ff8a7a',3.5);
    body('M100 112 C130 112 146 130 146 150 C146 170 128 178 100 178 C72 178 54 170 54 150 C54 130 70 112 100 112 Z','#f6a8c8','#b04a7a','#ffffff',SV);
    alpha(0.4,()=>{ Q(72,124,66,150,74,174,4,'#b04a7a'); });
    D('M58 136 Q100 108 144 134 L144 124 Q100 98 58 126 Z','#e8402a',SV);
    D('M58 128 Q44 122 40 132 Q48 136 58 134 Z','#e8402a',3.5); D('M58 132 Q46 142 50 150 Q56 142 60 136 Z','#c8301a',3.5);
    C(100,118,3,'#ffffff',0); C(116,122,3,'#ffffff',0);
    sface(106,150,{brow:true, mouth:'grin'});
  });
}

function hopper(p){
  const sw = swingOf(p), b = bobOf(p,3.5)*2.2, k = atkK(p), t = p.t;
  V(0.42,()=>{
    c.translate(0,-b);
    // 접힌 뒷다리
    L(70,150,52,116,6); L(52,116,62,190,6); L(62,190,74,190,5);
    sleg(104,170,sw);
    Q(92,62,80,30,60,20,4); Q(108,62,114,30,132,18,4);
    stick(70,134,58,146,52,158);
    body('M100 58 C126 58 138 80 138 110 C138 150 124 176 100 176 C76 176 62 150 62 110 C62 80 74 58 100 58 Z','#5ec4b8','#1e6a64','#ffffff',SV);
    // 빨간 두건
    const fl = Math.sin(t*10)*4;
    D('M62 92 Q100 70 138 92 L138 82 Q100 58 62 82 Z','#e85a46',SV);
    D(`M64 88 L40 ${80+fl} L44 ${96+fl} Z`,'#e85a46',4.5);
    sface(104,112,{brow:true, mouth:'grin'});
    const hx = 150 + k*12, hy = 136 + k*4;
    rot(hx,hy,-0.6 + k*1.2,()=>{ RR(-6,-5,16,10,4,'#8a5a2b',3.5); D('M10 -7 L46 0 L10 7 Z','#e8f0d0',4); });
    stick(132,128,142,132,hx-4,hy);
    hand(hx,hy,'#5ec4b8');
  });
}

function snail(p){
  const k = atkK(p), sq = p.moving ? Math.sin(p.w*1.5)*3 : 0;
  V(0.42,()=>{
    c.translate(k*10,0);
    body(`M30 190 Q24 168 44 166 L120 166 Q132 162 134 130 Q136 104 150 104 Q166 104 166 130 Q166 176 ${150+sq} 190 Z`,'#f6deb0','#c09050','#ffffff',SV);
    L(144,108,136,80,4.5); L(160,108,166,82,4.5);
    C(136,76,7,'#3a2418',0); C(166,78,7,'#3a2418',0); C(138,74,2.5,'#fff',0); C(168,76,2.5,'#fff',0);
    L(128,66,142,70,4); L(160,70,174,66,4);
    Q(144,148,151,142,158,148,4.5,'#3a2418');
    alpha(0.72,()=>E(134,138,7,5,'#e8604a',0));
    // 쇠 껍데기
    C(80,128,46,'#a8b4c8',SV);
    alpha(0.3,()=>E(92,146,34,22,'#4a5468',0));
    P(); c.moveTo(80,128); for (let i=0;i<40;i++){ const a=i*0.36, r=2+i*0.95; c.lineTo(80+Math.cos(a)*r,128+Math.sin(a)*r); } c.strokeStyle=OL; c.lineWidth=4.5; c.stroke();
    for (let i=0;i<5;i++){ const a = PI*1.1 + i*(PI*0.8/4); const x=80+Math.cos(a)*46, y=128+Math.sin(a)*46; rot(x,y,a+PI/2,()=>D('M-8 2 L0 -16 L8 2 Z','#d8dee8',4)); }
    C(80,128,46,null,SV);
  });
}

function rat(p){
  const sw = swingOf(p), b = bobOf(p,2.5)*2.2, k = atkK(p), t = p.t;
  V(0.42,()=>{
    Q(60,160,30,150+Math.sin(t*5)*8,24,124,8); Q(60,160,30,150+Math.sin(t*5)*8,24,124,3,'#f0b0b8');
    sleg(90,170,sw); sleg(112,170,-sw);
    c.translate(0,-b);
    D('M44 128 Q34 92 64 86 Q86 84 80 112 Q76 130 44 128 Z','#d0a46a',SV);
    L(66,86,72,76,4);
    for (const [x,y] of [[52,104],[64,96],[60,116],[72,108]]) C(x,y,3,'#a07a40',0);
    C(84,76,15,'#c4c4d2',SV); C(84,76,7,'#f6b8c4',0);
    body('M96 72 C130 72 150 96 158 116 C166 132 156 140 146 142 C142 166 124 178 100 178 C72 178 58 160 58 128 C58 92 72 72 96 72 Z','#c4c4d2','#6a6a80','#ffffff',SV);
    C(160,122,6,'#ff8a9a',4);
    L(148,128,170,124,2.5); L(148,134,170,138,2.5);
    RR(90,104,48,18,8,'#2a2230',3.5); L(90,112,78,104,4,'#2a2230'); L(90,114,76,120,4,'#2a2230');
    C(104,113,5.5,'#ffffff',0); C(126,113,5.5,'#ffffff',0); C(106,114,3,'#2a1c14',0); C(128,114,3,'#2a1c14',0);
    L(98,100,110,104,3.5); L(120,104,132,100,3.5);
    Q(108,134,118,140,128,134,4,'#3a2418');
    alpha(0.7,()=>{ E(100,132,6,4,'#ff8a9a',0); E(138,130,5,3.5,'#ff8a9a',0); });
    stick(66,132,54,142,48,154);
    const hx = 150 + k*14, hy = 152;
    rot(hx,hy,-0.2,()=>{ RR(-6,-5,14,10,4,'#8a5a2b',3.5); D('M8 -6 L36 0 L8 6 Z','#e8eef4',4); });
    stick(134,146,142,150,hx-4,hy);
    hand(hx,hy,'#c4c4d2');
  });
}

function magpie(p){
  const k = atkK(p), fly = -40 + Math.sin(p.t*5)*6, wa = Math.sin(p.t*14)*0.6;
  V(0.42,()=>{
    c.translate(0,fly);
    L(92,170,90,186,4,'#e0a040'); L(108,170,110,186,4,'#e0a040');
    D('M60 136 L22 120 L26 144 L60 150 Z','#3a4478',SV);
    rot(84,130,-0.5+wa,()=>D('M0 0 Q-30 -26 -48 -8 Q-26 8 0 6 Z','#4a5890',SV));
    body('M100 96 C130 96 146 116 146 140 C146 164 128 174 100 174 C72 174 54 164 54 140 C54 116 70 96 100 96 Z','#4a5078','#1a1e3a','#c8d4ff',SV);
    D('M88 138 Q106 128 128 140 Q124 168 102 168 Q86 162 88 138 Z','#f8f8fa',4);
    D('M144 124 L166 130 L144 138 Z','#f0b040',4);
    wface(110,122,{gap:14});
    L(96,110,108,115,4,'#0e1024'); L(116,115,128,110,4,'#0e1024');
    rot(100,140,0.3 - k*1.2 + wa*0.3,()=>{ D('M0 0 Q24 -12 42 2 Q24 14 0 8 Z','#4a5890',4); if (k>0 && k<0.6) C(48,2,6,'#b07a3a',3.5); });
  });
}

function ladybug(p){   // 무당벌레 주술사: 빨간 등딱지 + 검은 점, 나뭇가지 지팡이 끝에 보라 구슬
  const sw = swingOf(p), b = bobOf(p,1.5)*2.2, k = atkK(p);
  V(0.42,()=>{
    sleg(84,172,sw); sleg(110,172,-sw);
    c.translate(0,-b);
    // 등딱지
    body('M98 96 C134 96 148 124 148 146 C148 170 128 180 98 180 C68 180 50 170 50 146 C50 122 64 96 98 96 Z','#ee4a3a','#7a1a14','#ffd0c8',SV);
    L(96,98,90,178,4);
    for (const [x,y,r] of [[72,124,9],[116,118,8],[70,160,8],[118,156,10],[96,140,6]]) C(x,y,r,'#2a1a1a',0);
    alpha(0.45,()=>E(80,110,10,5,'#ffffff',0,-0.4));
    // 머리 (검정)
    C(138,116,30,'#7a6a9e',SV);
    Q(130,90,124,68,112,60,5); Q(146,90,152,68,164,60,5); C(112,60,7,'#c890ff',4); C(164,60,7,'#c890ff',4);
    wface(146,114,{gap:17, blush:'#ff7a9a'});
    // 지팡이 (손으로 쥠, 공격 때 번쩍 들기)
    const hx = 168 + k*6, hy = 152 - k*12;
    rot(hx,hy,-0.15 - k*0.6,()=>{
      L(0,30,0,-62,13); L(0,30,0,-62,6,'#b07a3a');
      alpha(0.35 + k*0.5,()=>C(0,-78,22,'#d8a8ff',0));
      C(0,-76,14,'#b070f0',5); C(-4,-80,5,'#f4e0ff',0);
    });
    stick(134,146,148,150,hx-3,hy);
    hand(hx,hy,'#7a6a9e');
  });
}

// ================= 3탄 캐릭터 =================
function spinach(p){   // 시금치 초롱: 잎 세 장 머리, 빨간 권투 장갑
  const sw = swingOf(p), b = bobOf(p)*2.2, k = atkK(p), t = p.t;
  V(0.45,()=>{
    sleg(88,168,sw); sleg(112,168,-sw);
    c.translate(0,-b);
    stick(58,126,46,134,40+sw*8,148);
    C(40+sw*8,148,12,'#e8403a',SV);
    const s = Math.sin(t*2.5)*0.1;
    rot(100,72,s,()=>{
      D('M0 0 Q-44 -16 -48 -56 Q-14 -54 0 0 Z','#3f8f3a',SV);
      D('M0 0 Q44 -16 48 -56 Q14 -54 0 0 Z','#4aa040',SV);
      D('M0 0 Q-16 -48 0 -74 Q16 -48 0 0 Z','#58b04a',SV);
      L(0,-4,0,-62,3,'#2f6a2a');
    });
    body('M100 64 C132 64 150 90 150 120 C150 154 130 172 100 172 C70 172 50 154 50 120 C50 90 68 64 100 64 Z','#5cb84a','#2f7a2a','#d8ffc8',SV);
    D('M78 160 Q100 172 122 160 L120 170 Q100 182 80 170 Z','#e86a8a',4);
    sface(100,112,{open:k>0.2, brow:true});
    const hx = 152 + k*28, hy = 120;
    stick(146,124,156,124,hx-10,hy+2);
    C(hx,hy,16,'#e8403a',SV); RR(hx-22,hy-9,10,18,3,'#fff4e8',3.5); alpha(0.5,()=>C(hx+4,hy-6,5,'#ffffff',0));
  });
}
function cucumber(p){   // 오이 쿨이: 긴 오이 몸, 노란 꽃, 얼음 화살 활
  const sw = swingOf(p), b = bobOf(p)*2.2, k = atkK(p), t = p.t;
  V(0.45,()=>{
    sleg(90,170,sw); sleg(110,170,-sw);
    c.translate(0,-b);
    stick(70,122,56,130,50+sw*8,144);
    const fl = Math.sin(t*3)*0.15;
    rot(100,40,fl,()=>{ for (let i=0;i<5;i++){ const a = i*1.256; C(Math.cos(a)*9, -8+Math.sin(a)*9, 7,'#ffd84a',3.5); } C(0,-8,5,'#f0a020',3); });
    const bp = 'M100 40 C124 40 132 58 132 80 L132 150 C132 168 120 176 100 176 C80 176 68 168 68 150 L68 80 C68 58 76 40 100 40 Z';
    body(bp,'#5cae4a','#2f7a2a','#d8ffc8',SV);
    for (const [x,y] of [[80,70],[118,64],[76,108],[124,100],[82,146],[120,140],[100,160]]) C(x,y,3,'#a8e07a',0);
    alpha(0.35,()=>E(86,88,6,18,'#ffffff',0));
    RR(70,120,60,11,5,'#a8ecff',4); D('M120 124 L134 150 L124 152 Z','#a8ecff',4);
    sface(100,96,{open:k>0.2});
    const pull = k > 0.05 && k < 0.6 ? 12 : 0;
    Q(152,72,178,120,152,168,7); Q(152,72,178,120,152,168,3,'#c08a4a');
    L(152,74,140-pull,120,2.5,'#ffffff'); L(140-pull,120,152,166,2.5,'#ffffff');
    if (k < 0.6){ L(134-pull,120,190,120,4,'#a8ecff'); D('M190 112 L204 120 L190 128 Z','#e8fbff',3.5); }
    stick(130,122,146,120,152,120);
    hand(154,120,'#5cae4a');
    hand(140-pull,120,'#5cae4a',8);
  });
}
function frogBody(p, cap){
  const sw = swingOf(p), b = bobOf(p,1.4)*2.2, k = atkK(p);
  sleg(84,172,sw); sleg(112,172,-sw);
  c.translate(k*10,-b);
  stick(56,146,44,154,40,166);
  body('M100 94 C136 94 152 120 152 142 C152 168 130 180 100 180 C70 180 48 168 48 142 C48 120 64 94 100 94 Z','#5aa8e8','#1e5a9a','#e8f6ff',SV);
  E(100,154,30,18,'#e0f0ff',0);
  C(80,94,15,'#5aa8e8',SV); C(122,94,15,'#5aa8e8',SV);
  if (BLINK){ L(72,94,88,94,4.5,'#3a2418'); }
  else { C(80,93,8,'#ffffff',3); C(83,93,4.2,'#2a1c14',0); }
  if (cap){ C(122,93,9,'#2a1c14',0); L(108,84,140,100,4,'#2a1c14'); }
  else if (BLINK){ L(114,94,130,94,4.5,'#3a2418'); }
  else { C(122,93,8,'#ffffff',3); C(125,93,4.2,'#2a1c14',0); }
  alpha(0.7,()=>{ E(66,124,8,5,'#ff8a9a',0); E(134,124,8,5,'#ff8a9a',0); });
  Q(84,128,102,142,122,128,4.5,'#3a2418');
}
function frog(p){   // 개구리 졸병: 작은 칼
  const k = atkK(p);
  V(0.42,()=>{
    frogBody(p, false);
    const hx = 156 + k*10, hy = 142;
    rot(hx,hy,-0.9 + k*1.4,()=>{ D('M8 -6 Q34 -8 48 0 Q34 8 8 6 Z','#dfe6ee',SV); RR(-6,-3,16,6,3,'#9a6a3a',3.5); RR(6,-9,5,18,2,'#e2b04a',3); });
    stick(146,146,154,146,hx-2,hy+2); hand(hx,hy,'#5aa8e8');
  });
}
function frogcap(p){   // 개굴 선장: 해적 모자, 안대, 닻
  const k = atkK(p);
  V(0.42,()=>{
    frogBody(p, true);
    D('M52 84 Q100 40 148 84 Q124 70 100 70 Q76 70 52 84 Z','#2a2230',SV);
    RR(70,70,60,8,3,'#e2b04a',3.5); C(100,58,6,'#f6f0e0',3); L(96,56,104,62,2.5,'#2a2230');
    const hx = 160 + k*8, hy = 150;
    rot(hx,hy,-0.3 - k*0.9,()=>{ L(0,30,0,-46,10,'#6a7486'); L(0,30,0,-46,4,'#a8b4c8'); C(0,-52,8,'#a8b4c8',4); Q(-24,22,0,40,24,22,8,'#6a7486'); });
    hand(hx,hy,'#5aa8e8');
  });
}
function mosquito(p){   // 모기떼: 날개, 긴 침, 줄무늬 배
  const k = atkK(p), fly = -44 + Math.sin(p.t*7)*6, wa = Math.sin(p.t*30)*0.5;
  V(0.42,()=>{
    c.translate(0,fly);
    L(92,150,80,178,3.5); L(104,152,104,180,3.5); L(116,150,128,176,3.5);
    alpha(0.65,()=>{ rot(92,112,-0.7+wa,()=>E(0,-26,13,30,'#dff4ff',4)); rot(110,112,0.5-wa,()=>E(0,-26,13,30,'#eef9ff',4)); });
    E(74,140,32,17,'#9a9aae',SV,-0.25);
    for (const x of [62,74,86]) L(x,128,x-4,154,4,'#5a5a70');
    C(122,126,22,'#b4b4c6',SV);
    sface(126,124,{er:0.9});
    L(142,134,176 + k*16,148,4.5,'#2a1c14');
  });
}
function strider(p){   // 소금쟁이 궁수: 긴 다리, 작은 활
  const sw = swingOf(p), k = atkK(p);
  V(0.42,()=>{
    const w = Math.sin(sw)*6;
    L(92,140,52+w,188,4.5); L(108,140,148-w,188,4.5); L(96,144,74-w,190,4.5); L(104,144,126+w,190,4.5);
    E(98,126,42,22,'#5a6a8e',SV);
    alpha(0.4,()=>E(88,120,14,5,'#ffffff',0));
    C(134,108,24,'#a8b8dc',SV);
    D('M112 92 Q134 78 158 90 L157 86 Q134 72 112 88 Z','#e8402a',3);
    sface(138,108,{er:0.95, brow:true});
    const pull = k > 0.05 && k < 0.6 ? 8 : 0;
    Q(160,86,178,112,160,138,5.5); Q(160,86,178,112,160,138,2.5,'#c08a4a');
    L(160,88,152-pull,112,2,'#ffffff'); L(152-pull,112,160,136,2,'#ffffff');
    if (k < 0.6) L(148-pull,112,186,112,3.5,'#e8d8b0');
    hand(162,112,'#8a9ac0',7);
  });
}

function cart(p){   // 재료 수레: 나무 수레 + 채소 상자
  const roll = p.moving ? p.t*6 : 0;
  V(0.45,()=>{
    RR(40,112,120,44,6,'#b07a3e',SV);
    for (const x of [70,100,130]) L(x,114,x,154,3,'#8a5a2a');
    alpha(0.35,()=>RR(46,116,108,8,3,'#ffe0b0',0));
    C(72,108,20,'#d8a460',SV); C(104,100,22,'#ff8a3a',SV); C(134,108,18,'#5cb84a',SV);
    D('M104 78 Q96 64 104 58 Q110 66 104 78 Z','#5cb84a',3.5);
    alpha(0.4,()=>{ C(66,102,5,'#ffffff',0); C(98,92,5,'#ffffff',0); });
    L(160,124,192,112,6,'#8a5a2a');
    for (const cx of [66,136]){ C(cx,166,22,'#7a4a24',SV); C(cx,166,7,'#c8d0da',4);
      for (let i=0;i<4;i++){ const ang = roll + i*PI/2; L(cx, 166, cx + Math.cos(ang)*18, 166 + Math.sin(ang)*18, 4,'#a06a3a'); } }
  });
}

function beetle(p){
  const sw = swingOf(p), b = bobOf(p,1.5)*2.2, k = atkK(p);
  V(0.42,()=>{
    sleg(84,170,sw); sleg(116,170,-sw);
    c.translate(k*16,-b);
    stick(56,140,46,150,42,164);
    // 뿔
    D('M120 84 Q140 46 124 18 Q148 24 152 56 Q152 80 136 94 Z','#2e2448',SV);
    body('M100 74 C136 74 152 104 152 132 C152 162 130 178 100 178 C70 178 48 162 48 132 C48 104 64 74 100 74 Z','#5a4a8a','#1e1636','#e8e0ff',SV);
    L(78,82,74,176,4);
    alpha(0.4,()=>{ E(70,104,10,20,'#ffffff',0,0.3); E(120,96,14,6,'#ffffff',0,-0.2); });
    C(126,24,7,'#ffd24a',3.5);
    E(116,128,30,26,'#8a78c0',4);
    C(104,122,8,'#ffffff',3.5); C(128,122,8,'#ffffff',3.5); C(106,123,4,'#1a1010',0); C(130,123,4,'#1a1010',0);
    L(94,108,110,114,4.5,'#1a1010'); L(122,114,138,108,4.5,'#1a1010');
    alpha(0.7,()=>{ E(98,140,6,4,'#ff7a6a',0); E(136,140,6,4,'#ff7a6a',0); });
    Q(108,146,116,140,124,146,4.5,'#1a1010');
    stick(146,136,156,140,160,148); C(162,150,10,'#5a4a8a',4.5);
  });
}

function mole(p){
  const sw = swingOf(p)*0.6, b = bobOf(p,2)*2.2, k = atkK(p), t = p.t;
  V(0.5,()=>{
    sleg(80,168,sw,7); sleg(120,168,-sw,7);
    c.translate(0,-b);
    L(34,126,20,150,9); E(16,156,12,10,'#f6aab4',SV);
    body('M100 56 C146 56 166 92 166 124 C166 160 140 178 100 178 C60 178 34 160 34 124 C34 92 54 56 100 56 Z','#9a8478','#4a362c','#ffffff',SV);
    E(100,150,30,24,'#d8c4b4',0);
    // 헬멧
    D('M48 86 Q52 40 100 40 Q148 40 152 86 Z','#ffd24a',SV);
    RR(44,80,112,12,5,'#e8b030',SV);
    RR(130,46,18,18,5,'#9aa4b2',4); C(148,55,6,'#fffbe0',3.5);
    alpha(0.22+Math.sin(t*6)*0.06,()=>D('M152 52 L210 20 L210 90 Z','#fff6b0',0));
    wface(104,112,{gap:18});
    E(132,130,12,10,'#ff8aa0',SV); alpha(0.6,()=>C(128,126,3,'#fff',0));
    Q(104,140,96,148,86,146,4); Q(104,140,96,152,88,154,4);
    C(100,160,6,'#ffd24a',3.5);
    rot(158,128, 0.5 - k*1.3,()=>{ L(0,0,26,0,9); E(38,0,14,11,'#f6aab4',SV); for (const tt of [-7,0,7]) L(50,tt,60,tt*1.3,4); });
  });
}

function crow(p){
  const sw = swingOf(p), b = bobOf(p,2.5)*2.2, k = atkK(p);
  V(0.5,()=>{
    for (const [x,s2] of [[88,sw],[112,-sw]]){ const fx=x+Math.sin(s2)*12; L(x,172,fx,190,5,'#e0a040'); L(fx,190,fx+10,190,5,'#e0a040'); }
    c.translate(0,-b);
    D('M44 118 Q24 82 58 70 Q86 64 80 100 Q78 120 44 118 Z','#c89048',SV);
    for (const [x,y] of [[54,74],[66,68],[78,72]]) C(x,y,7,'#ffd84a',4);
    D('M52 140 L14 128 L20 158 L52 160 Z','#3a3466',SV);
    body('M100 58 C140 58 160 92 160 126 C160 164 136 178 100 178 C64 178 40 164 40 126 C40 92 60 58 100 58 Z','#5a5288','#1e1838','#d8ccff',SV);
    D('M84 128 Q108 116 136 130 Q132 168 106 170 Q84 164 84 128 Z','#ece6ff',4);
    D('M156 96 L184 104 L156 114 Z','#f0b040',SV);
    wface(118,98,{gap:16});
    E(134,98,11,10,'#1a1a1a',3.5); L(110,80,152,112,4);
    // 해적 모자
    D('M58 76 Q100 26 150 74 Q124 62 104 62 Q80 62 58 76 Z','#2a2a3a',SV);
    D('M80 64 Q102 28 126 62 Z','#3a3a4a',4.5);
    C(102,50,5,'#ffe066',3);
    Q(70,62,52,36,40,46,6,'#e85a46');
    rot(150,138, 0.4 - k*1.5,()=>{ D('M0 -10 Q22 -14 34 0 Q22 14 0 10 Z','#6a62a0',SV); RR(32,-6,10,12,4,'#ffd84a',3.5); D('M42 -6 Q70 -14 86 -4 L42 6 Z','#e8eef4',4); });
  });
}

function weedking(p){
  const k = atkK(p), t = p.t;
  V(0.5,()=>{
    for (let i=0;i<5;i++){ const x=62+i*19, ph=p.moving?Math.sin(p.w*1.5+i)*5:0; Q(x,170,x+ph,180,x-4+ph*1.5,190,7,'#6a4a2a'); }
    Q(40,110,10,120+Math.sin(t*2)*6,6,160,12); Q(40,110,10,120+Math.sin(t*2)*6,6,160,5,'#5a9a34');
    let d = ''; const N = 26;
    for (let i=0;i<=N;i++){ const a = -PI/2 + i*(PI*2/N); const r = i%2 ? 66 : 78; const x = 100+Math.cos(a)*r*1.05; let y = 108 + Math.sin(a)*r; if (y > 176) y = 176; d += (d?'L':'M') + x.toFixed(1)+' '+y.toFixed(1)+' '; }
    d += 'Z';
    body(d,'#5a9a34','#1a3a0e','#d8ffb0',SV);
    for (let i=0;i<5;i++){ const x = 72 + i*14, y = 28 - (i===2?10:i%2?5:0);
      D(`M${x-6} ${y+14} Q${x} ${y} ${x+6} ${y+14} Z`,'#3e7a22',4);
      for (let j=0;j<5;j++){ const a=-PI/2+(j-2)*0.35; L(x,y,x+Math.cos(a)*12,y+Math.sin(a)*12,4.5,'#c06ae0'); } }
    if (p.happy){ sface(108,110,{open:true}); }
    else {
      alpha(0.3,()=>{ E(88,108,15,16,'#ff6a3a',0); E(128,108,15,16,'#ff6a3a',0); });
      E(88,108,8,9,'#e8302a',0); E(128,108,8,9,'#e8302a',0); C(90,105,3,'#fff',0); C(130,105,3,'#fff',0);
      L(74,90,96,98,5.5); L(120,98,142,90,5.5);
      const mo = k*10; D(`M90 128 Q108 ${144+mo} 126 128 Q108 136 90 128 Z`,'#5a1a14',4.5); D('M95 130 L98 138 L101 132 Z','#fff',2.5); D('M116 132 L119 138 L122 130 Z','#fff',2.5);
    }
    const ext = k*110;
    Q(166,120,196+ext*0.4,90+Math.sin(t*3)*8,214+ext,130,12); Q(166,120,196+ext*0.4,90+Math.sin(t*3)*8,214+ext,130,5,'#5a9a34');
    C(214+ext,130,10,'#c06ae0',4.5);
  });
}

// ================== 건물 ==================
function barn(o){
  const hpR = o.hp ?? 1, t = o.t||0;
  for (const [x,h] of [[-92,58],[-80,44]]){
    L(x,0,x+2,-h,3); L(x,0,x+2,-h,1.4,'#5aa03a');
    for (let i=0;i<8;i++){ const a=i*PI/4+t*0.2; E(x+2+Math.cos(a)*7,-h+Math.sin(a)*7,4.4,2.6,'#ffd23a',1.8,a); }
    C(x+2,-h,4.6,'#8a5a2a',2);
  }
  body('M-70 0 L-70 -116 L70 -116 L70 0 Z','#e8664a','#8a2a14');
  alpha(0.18,()=>{ for (let y=-108;y<0;y+=12) L(-68,y,68,y,1.6,OL); });
  D('M-82 -112 L0 -170 L82 -112 Z','#c8452e',3);
  D('M-82 -112 L0 -170 L82 -112','#0000',3);
  D('M-86 -110 L0 -174 L86 -110','#0000',7);
  D('M-86 -110 L0 -174 L86 -110','#0000',0);
  c.lineWidth=3; c.strokeStyle='#fff3e0'; c.stroke(path('M-80 -112 L0 -168 L80 -112'));
  RR(-14,-146,28,24,4,'#fff3e0',3); RR(-10,-142,20,16,2,'#7a4428',2.4);
  RR(-36,-76,72,76,4,'#fff3e0',3);
  RR(-32,-72,30,72,2,'#d8503a',2.4); RR(2,-72,30,72,2,'#d8503a',2.4);
  for (const x of [-32,2]){ L(x+3,-69,x+27,-3,3.4,'#fff3e0'); L(x+27,-69,x+3,-3,3.4,'#fff3e0'); }
  for (const x of [-58,44]){ RR(x,-100,14,14,3,'#ffe7a0',2.6); }
  // 할머니 화분
  RR(46,-20,26,20,4,'#f3c862',2.6); alpha(0.4,()=>{ for (let i=0;i<5;i++) L(49+i*5,-18,50+i*5,-2,1.4,'#a07a20'); });
  L(-102,0,-102,-26,3); RR(-112,-38,20,13,6,'#6f9fdc',2.6); RR(-94,-38,3,8,1,'#e45a46',1.8);
  if (hpR < 0.66){ L(-50,-60,-42,-50,2.6); L(-42,-50,-48,-40,2.6); L(30,-100,38,-92,2.6); }
  if (hpR < 0.33){ alpha(0.5,()=>{ C(-20,-128,8,'#666',0); C(-12,-140,10,'#777',0); C(-4,-154,12,'#888',0); }); }
}

function nest(o){
  const hpR = o.hp ?? 1, t = o.t||0;
  for (let i=0;i<7;i++){
    const x = -66 + i*22, h = 104 + (i%3)*20 - Math.abs(i-3)*10;
    Q(x,0,x-10+Math.sin(t+i)*2,-h*0.5,x+6,-h,7,OL); Q(x,0,x-10+Math.sin(t+i)*2,-h*0.5,x+6,-h,3,'#3e6a22');
  }
  body('M-84 0 Q-90 -86 -40 -114 Q0 -130 40 -114 Q90 -86 84 0 Z','#4e7a2e','#14280a','#c8ff9a');
  D('M-32 0 Q-36 -60 0 -66 Q36 -60 32 0 Z','#1e120c',3);
  const blink = (Math.sin(t*1.3) > 0.95) ? 0.2 : 1;
  E(-10,-32,3.4,4*blink,'#ff5a3a',0); E(10,-32,3.4,4*blink,'#ff5a3a',0);
  L(-16,-40,-6,-37,2.6,'#ff8a6a'); L(6,-37,16,-40,2.6,'#ff8a6a');
  for (const [x,y] of [[-56,-78],[-20,-112],[24,-116],[60,-72],[0,-126]]){
    D(`M${x-5} ${y+9} Q${x} ${y-2} ${x+5} ${y+9} Z`,'#3e7a22',2.4);
    for (let j=0;j<5;j++){ const a=-PI/2+(j-2)*0.35; L(x,y,x+Math.cos(a)*9,y+Math.sin(a)*9,3.2,'#c06ae0'); }
  }
  if (hpR < 0.5){ L(-60,-40,-48,-30,3); L(-48,-30,-54,-18,3); L(50,-90,56,-78,3); }
}

// ================== 요리대회 심사위원 ==================
function starEye(x, y, r){ P(); for (let i=0;i<8;i++){ const ang = -PI/2 + i*PI/4, rr = i%2 ? r*0.4 : r; c.lineTo(x+Math.cos(ang)*rr, y+Math.sin(ang)*rr); } c.closePath(); fs('#ffe066', 3); }
function judgeFace(cx, cy, react){
  if (react){
    alpha(0.72,()=>{ E(cx-29,cy+13,9,7.5,'#e8604a',0); E(cx+29,cy+13,9,7.5,'#e8604a',0); });
    starEye(cx-16, cy, 11); starEye(cx+16, cy, 11);
    D(`M${cx-12} ${cy+10} Q${cx} ${cy+34} ${cx+12} ${cy+10} Z`,'#c8463a',4); alpha(1,()=>E(cx,cy+22,6,4,'#ff9a8a',0));
  } else sface(cx, cy, {});
}
function judgeRice(p){ // 심사위원장: 주먹밥 할아버지
  V(0.46,()=>{
    sleg(88,170,0); sleg(112,170,0);
    stick(56,140,44,150,40,164); stick(144,140,156,150,160,164);
    body('M100 58 C122 58 156 120 156 146 C156 168 134 176 100 176 C66 176 44 168 44 146 C44 120 78 58 100 58 Z','#fbfbf6','#c8c4b0','#ffffff',SV);
    RR(52,148,96,26,6,'#2f4a3a',SV);
    alpha(0.4,()=>{ for (const [x,y] of [[78,100],[118,92],[96,126],[130,130],[70,132]]) E(x,y,4,2.6,'#e8e4d0',0); });
    judgeFace(100,118,p.happy);
    if (!p.happy){ D('M84 132 Q92 140 100 132 Q108 140 116 132 Q110 146 100 140 Q90 146 84 132 Z','#ffffff',3.5); }
    // 셰프 모자
    D('M70 64 L70 40 Q60 20 80 16 Q90 0 106 10 Q126 2 132 22 Q146 30 130 42 L130 64 Z','#ffffff',SV);
    L(70,56,130,56,3.5);
  });
}
function judgeTomato(p){ // 토마토 마담
  V(0.46,()=>{
    sleg(88,170,0); sleg(112,170,0);
    stick(54,132,42,144,38,158); stick(146,132,158,144,162,158);
    body('M100 70 C138 70 156 96 156 124 C156 156 132 176 100 176 C68 176 44 156 44 124 C44 96 62 70 100 70 Z','#f0503a','#a82a1a','#ffffff',SV);
    D('M100 72 L84 56 L96 64 L100 50 L104 64 L116 56 Z','#5cbf48',4);
    for (let i=0;i<7;i++){ C(70+i*10, 162 - Math.sin(i/6*PI)*6, 4, '#fff4e8', 2.5); }
    judgeFace(100,120,p.happy);
    if (!p.happy){ E(84,120,11,9,null,3.5); E(116,120,11,9,null,3.5); L(95,120,105,120,3.5); }
  });
}
function judgeEggplant(p){ // 가지 셰프
  V(0.46,()=>{
    sleg(88,170,0); sleg(112,170,0);
    stick(60,132,48,144,44,158); stick(140,132,152,144,156,158);
    body('M100 52 C124 52 138 76 140 104 C144 140 138 176 100 176 C62 176 56 140 60 104 C62 76 76 52 100 52 Z','#8a4ab8','#4a1a6a','#e8c8ff',SV);
    D('M78 58 Q100 34 122 58 Q112 50 100 54 Q88 50 78 58 Z','#5cbf48',SV);
    RR(96,30,8,20,3,'#5cbf48',4);
    D('M88 150 L100 156 L112 150 L112 162 L100 156 L88 162 Z','#e85a46',3.5);
    judgeFace(100,112,p.happy);
    if (!p.happy){ Q(80,100,86,96,92,100,4,'#3a2418'); Q(108,100,114,96,120,100,4,'#3a2418'); }
  });
}

// ================== 완성 요리 (원점 = 접시 바닥 중앙) ==================
function dish(name){
  if (name === 'soup'){
    // ===== 바삭 감자 호박 고로케 =====
    E(0,-6,100,14,'#f4efe6',LW*1.4); alpha(0.25,()=>E(0,-4,84,9,'#c8b8a0',0));
    // 양상추 깔기
    for (const [x,y,r] of [[-70,-14,-0.3],[-30,-18,0.1],[20,-17,-0.1],[64,-14,0.3]]) rot(x,y,r,()=>D('M-26 0 Q-20 -16 0 -14 Q20 -18 26 0 Q14 6 0 2 Q-14 6 -26 0 Z','#8fd85a',2.4));
    // 통 고로케 2개 (뒤)
    const cro = (x,y,rx,ry,r) => rot(x,y,r,()=>{
      E(0,0,rx,ry,'#d88a2a',LW*1.3);
      alpha(0.6,()=>E(-rx*0.2,-ry*0.35,rx*0.65,ry*0.4,'#f4b84a',0));
      for (let i=0;i<22;i++){ const t=i*2.4, rr=0.25+((i*37)%60)/100; RR(Math.cos(t)*rx*rr-1.5, Math.sin(t)*ry*rr-1.5, 3, 3, 1, i%3?'#ffd27a':'#a8601a', 0); }
    });
    cro(-48,-40,38,22,-0.15); cro(30,-46,38,22,0.12);
    // 반으로 가른 고로케 (앞): 감자(노랑) + 호박(주황) 속, 치즈 쭉
    rot(-2,-24,0.04,()=>{
      D('M-40 0 Q-40 -26 0 -28 Q40 -26 40 0 Z','#d88a2a',LW*1.3);
      D('M-33 -2 Q-32 -20 0 -22 Q32 -20 33 -2 Z','#ffe08a',0);
      D('M2 -2 Q4 -18 26 -14 Q32 -8 32 -2 Z','#ff9a2a',0);
      for (const [x,y] of [[-20,-12],[-8,-16],[14,-10],[22,-6]]) RR(x-2,y-2,4,4,1,'#fff4c8',0);
      // 녹은 치즈가 흘러내림
      D('M-14 -4 Q-14 8 -10 12 Q-6 8 -6 2 Q-2 14 2 16 Q6 12 4 2 Q10 8 14 6 Q14 0 14 -4 Z','#fff07a',2.4);
      for (let i=0;i<18;i++){ const t=i*2.1; RR(Math.cos(t)*36-1.5, -Math.abs(Math.sin(t))*3-1.5, 3, 3, 1, '#a8601a', 0); }
    });
    // 케첩 지그재그
    for (const [x0,y0] of [[-66,-50],[12,-56]]){ P(); for (let i=0;i<6;i++) c.lineTo(x0+i*7, y0 + (i%2?-5:3)); c.strokeStyle='#e8402a'; c.lineWidth=3.6; c.lineCap='round'; c.lineJoin='round'; c.stroke(); }
    // 반짝 + 파슬리
    for (const [x,y] of [[-64,-50],[50,-60],[16,-36]]) RR(x-2,y-2,4,4,1,'#ffffff',0);
    for (const [x,y] of [[-36,-56],[40,-38],[-60,-34],[64,-50]]) RR(x-2,y-2,4,4,1,'#3f8e24',0);
  } else if (name === 'gratin'){
    // ===== 지글지글 콘치즈 철판 스테이크 =====
    // 나무 받침
    E(0,-6,108,14,'#a8682a',LW*1.4); alpha(0.3,()=>E(-10,-9,90,8,'#e0a060',0));
    // 무쇠 철판 (손잡이)
    RR(-110,-28,24,10,4,'#2a2420',LW);
    E(0,-20,96,22,'#3a3430',LW*1.4); alpha(0.4,()=>E(-20,-24,60,10,'#6a625a',0));
    // 스테이크
    D('M-70 -26 Q-78 -52 -40 -60 Q-6 -66 14 -54 Q26 -44 16 -28 Q-20 -14 -70 -26 Z','#8a3a1a',LW*1.3);
    alpha(0.55,()=>D('M-62 -34 Q-66 -50 -38 -54 Q-12 -58 4 -50 Q-20 -44 -62 -34 Z','#b8582a',0));
    for (const [x1,y1,x2,y2] of [[-60,-30,-36,-56],[-42,-26,-16,-58],[-22,-24,4,-52]]) L(x1,y1,x2,y2,4.5,'#3a1408');
    // 버터 한 조각
    rot(-30,-50,0.3,()=>{ RR(-9,-6,18,12,3,'#fff4a0',2.4); alpha(0.6,()=>RR(-6,-5,8,4,2,'#ffffff',0)); });
    // 콘치즈 (오른쪽)
    D('M24 -24 Q22 -50 52 -54 Q82 -52 84 -26 Q54 -16 24 -24 Z','#ffd860',LW*1.2);
    alpha(0.6,()=>{ for (const [x,y,rx] of [[40,-40,8],[64,-44,7],[56,-30,9]]) E(x,y,rx,4,'#e0902a',0); });
    for (const [x,y] of [[34,-34],[44,-46],[54,-38],[66,-48],[74,-34],[48,-28],[62,-30],[38,-44],[70,-40]]) E(x,y,3.6,3,'#fff07a',1.8);
    // 구운 양파링
    for (const [x,y] of [[-84,-34],[90,-34]]){ E(x,y,12,7,'#c88a4a',3); E(x,y,6,3,'#3a3430',0); alpha(0.6,()=>Q(x-8,y-4,x,y-8,x+8,y-4,2.4,'#ffe0a0')); }
    // 기름 튐
    for (const [x,y] of [[-92,-50],[94,-56],[0,-72],[-22,-68]]) RR(x-2,y-2,4,4,1,'#fff4c8',0);
  } else if (name === 'kimbap'){
    // ===== 무지개 김밥 도시락 =====
        // 도시락 통
    RR(-108,-82,216,82,10,'#e8503a',LW*1.4);
    RR(-100,-74,200,66,6,'#fff6e6',LW*0.9);
    alpha(0.3,()=>RR(-100,-74,200,8,4,'#c8b8a0',0));
    // 칸막이
    L(28,-74,28,-8,4,'#e8503a');
    // 김밥 단면 (왼쪽 칸, 두 줄)
    const slice = (cx, cy, r) => {
      C(cx,cy,r,'#22302a',LW*1.1);
      C(cx,cy,r-4,'#fbf8f0',0);
      for (let i=0;i<7;i++){ const a2=i*0.9; C(cx+Math.cos(a2)*(r-7), cy+Math.sin(a2)*(r-7), 1.4,'#e8e0d0',0); }
      const fill = [['#ff8a3a',-5,-5],['#3f9e34',5,-5],['#ffd84a',-5,5],['#8fd8a0',5,5],['#ff7a9a',0,0]];
      for (const [col,dx,dy] of fill) RR(cx+dx-3,cy+dy-3,6,6,1.5,col,1.6);
    };
    for (const [cx,cy] of [[-80,-54],[-48,-54],[-16,-54],[-80,-26],[-48,-26],[-16,-26]]) slice(cx,cy,15);
    // 오른쪽 칸: 오이 꽃 + 시금치 + 계란말이
    for (const [x,y] of [[46,-58],[70,-62]]){ C(x,y,10,'#3f8e34',2.4); C(x,y,7,'#d8f4b0',0); for (let i=0;i<5;i++){ const a3=i*1.256; C(x+Math.cos(a3)*4, y+Math.sin(a3)*4, 1.4,'#8ab870',0); } }
    D('M84 -70 Q96 -66 92 -50 Q86 -44 82 -54 Z','#3f9e34',2);
    for (let i=0;i<3;i++){ RR(38+i*20,-36,18,22,3,'#ffd84a',2.4); L(41+i*20,-30,53+i*20,-30,2,'#e8a020'); L(41+i*20,-23,53+i*20,-23,2,'#e8a020'); }
    // 깨 + 하트 픽
    for (const [x,y] of [[-64,-40],[-32,-40],[-2,-40],[-90,-40]]) E(x,y,2.2,1.3,'#fff4d0',1);
    L(-48,-54,-30,-86,2.4,'#c8904a'); D('M-30 -86 Q-36 -94 -30 -96 Q-24 -94 -30 -86 Z','#ff5a7a',2);
  }
}
const CH = { judgeRice, judgeTomato, judgeEggplant, hero, granny, sprout, carrot, potato, corn, onion, pumpkin, aphid, hopper, snail, rat, magpie, ladybug, beetle, mole, crow, weedking, spinach, cucumber, frog, frogcap, mosquito, strider, cart };
function draw(ctx, name, p){ c = ctx; BLINK = !!p.blink; c.save(); c.lineJoin='round'; c.lineCap='round'; CH[name](p); c.restore(); }
function drawEquip(ctx, s, slot){ c = ctx; c.save(); c.lineJoin='round'; c.lineCap='round'; equipIcon(s, slot); c.restore(); }
function drawDish(ctx, name){ c = ctx; c.save(); c.lineJoin='round'; c.lineCap='round'; dish(name); c.restore(); }
function drawBuilding(ctx, name, o){ c = ctx; c.save(); (name==='barn'?barn:nest)(o); c.restore(); }
return { draw, drawBuilding, drawDish, drawEquip, CH, OL };
})();
