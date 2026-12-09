// ================= GAME =================
(() => {
// 세로 휴대폰이면 세로 화면 구성
const PORTRAIT = window.matchMedia && matchMedia('(max-width: 700px) and (orientation: portrait)').matches;
// 세로 화면 높이: 화면 폭을 꽉 채우고, 세로 공간이 부족한 기기(아이폰 사파리 등)는 하늘을 줄임
const PORTRAIT_H = (() => {
  if (!PORTRAIT) return 480;
  const vh = (window.visualViewport ? window.visualViewport.height : window.innerHeight), vw = window.innerWidth;
  const avail = vh - 219 - 8 - 24, scale = (vw - 12) / 540;
  return Math.max(500, Math.min(639, Math.floor(avail / scale)));
})();
const W = PORTRAIT ? 540 : 960, H = PORTRAIT ? PORTRAIT_H : 480, WORLD = 2600, GROUND = H - 76;
BG.setSize(W, H);
document.documentElement.classList.toggle('portrait', PORTRAIT);
const FONT = '"Galmuri11","Galmuri9","Jua","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
const cv = document.getElementById('cv'), MAIN = cv.getContext('2d');
let ctx = MAIN;
let COACH = null, COACH_HOLD = false;   // 처음 설명 (아래 코치 참고)
// 아이폰 사파리: 두 손가락 확대·두 번 탭 확대 막기 (빠른 연타 소환은 그대로)
['gesturestart','gesturechange','gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive:false }));
document.addEventListener('dblclick', e => e.preventDefault(), { passive:false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive:false });
const DPR = Math.min(window.devicePixelRatio || 1, 2);
cv.width = W*DPR; cv.height = H*DPR; MAIN.setTransform(DPR,0,0,DPR,0,0); MAIN.imageSmoothingEnabled = false;
// 픽셀 월드 버퍼: 화면 3px = 픽셀 1칸
const PS = 3;
const wcv = document.createElement('canvas'); wcv.width = W/PS; wcv.height = H/PS;
const WCTX = wcv.getContext('2d');
const snap = v => Math.round(v/PS)*PS;
const $ = id => document.getElementById(id);
const rand = (a,b) => a + Math.random()*(b-a);
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const lerp = (a,b,t) => a + (b-a)*t;

// ---------- 데이터 ----------
const UNITS = {
  sprout:  { name:'새싹콩',     art:'sprout',  cost:15,  cd:1.2, hp:55,  atk:7,  range:24,  speed:62, rate:0.8, scale:0.9,  ad:0.32, desc:'싸고 빠른 꼬마 검사' },
  carrot:  { name:'당근 창병',   art:'carrot',  cost:30,  cd:2.5, hp:85,  atk:13, range:52,  speed:54, rate:1.0, scale:0.85, ad:0.36, desc:'긴 창으로 콕콕' },
  potato:  { name:'감자 방패병', art:'potato',  cost:45,  cd:4,   hp:280, atk:7,  range:26,  speed:38, rate:1.2, scale:0.92, ad:0.4,  desc:'든든한 방패 탱커' },
  corn:    { name:'옥수수 포병', art:'corn',    cost:60,  cd:5,   hp:70,  atk:17, range:230, speed:46, rate:1.6, scale:0.85, ad:0.4,  proj:'pop', desc:'멀리서 팝콘 포탄' },
  onion:   { name:'양파 마법사', art:'onion',   cost:85,  cd:8,   hp:80,  atk:25, range:180, speed:42, rate:2.2, scale:0.85, ad:0.5,  proj:'orb', splash:60, desc:'눈물 마법 광역 공격' },
  spinach: { name:'시금치 권투가', art:'spinach', cost:50, cd:3, hp:150, atk:13, range:26, speed:52, rate:0.9, scale:0.9, ad:0.32, desc:'때릴수록 힘이 붙는 권투가' },
  cucumber:{ name:'오이 궁수',   art:'cucumber', cost:75, cd:6, hp:72, atk:22, range:290, speed:44, rate:1.8, scale:0.88, ad:0.42, proj:'icearrow', desc:'가장 멀리 쏘는 얼음 화살' },
  pumpkin: { name:'호박 골렘',   art:'pumpkin', cost:160, cd:18,  hp:900, atk:48, range:42,  speed:30, rate:1.9, scale:0.95, ad:0.7,  splash:50, shake:4, desc:'느리지만 최강의 거인' },
};
const UNIT_ORDER = ['sprout','carrot','potato','corn','onion','pumpkin','spinach','cucumber'];
// ---------- 병과 상성: 🗡보병 → 🏹원거리 → 🔮마법 → 🛡중갑 → 🗡보병 (유리 ×1.5 / 불리 ×0.7), 보스·보리는 상성 없음 ----------
const CLS = {
  inf: { icon:'🗡', name:'보병' }, rng: { icon:'🏹', name:'원거리' },
  mag: { icon:'🔮', name:'마법' }, arm: { icon:'🛡', name:'중갑' },
};
const BEATS = { inf:'rng', rng:'mag', mag:'arm', arm:'inf' };
// 병과 픽셀 마크 (칼·화살·마법봉·방패) — 화면 글 속에 넣을 때
const ci = c => `<i class="ci ci-${c}"></i>`;
const CLS_SRC = {"inf": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2011%2013%22%20shape-rendering%3D%22crispEdges%22%3E%3Crect%20x%3D%224%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%226%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23eef3fa%22/%3E%3Crect%20x%3D%226%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23eef3fa%22/%3E%3Crect%20x%3D%226%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23eef3fa%22/%3E%3Crect%20x%3D%226%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23eef3fa%22/%3E%3Crect%20x%3D%226%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23eef3fa%22/%3E%3Crect%20x%3D%226%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23eef3fa%22/%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%226%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%227%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%228%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23ffc93a%22/%3E%3Crect%20x%3D%224%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23ffc93a%22/%3E%3Crect%20x%3D%225%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23ffc93a%22/%3E%3Crect%20x%3D%226%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23ffc93a%22/%3E%3Crect%20x%3D%227%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23ffc93a%22/%3E%3Crect%20x%3D%228%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%239a6430%22/%3E%3Crect%20x%3D%226%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%227%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%228%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%239a6430%22/%3E%3Crect%20x%3D%226%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%239a6430%22/%3E%3Crect%20x%3D%226%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%2212%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%2212%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%226%22%20y%3D%2212%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3C/svg%3E", "rng": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2011%2013%22%20shape-rendering%3D%22crispEdges%22%3E%3Crect%20x%3D%224%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%226%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b8c4d0%22/%3E%3Crect%20x%3D%225%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b8c4d0%22/%3E%3Crect%20x%3D%226%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b8c4d0%22/%3E%3Crect%20x%3D%227%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b8c4d0%22/%3E%3Crect%20x%3D%224%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b8c4d0%22/%3E%3Crect%20x%3D%225%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23ffffff%22/%3E%3Crect%20x%3D%226%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b8c4d0%22/%3E%3Crect%20x%3D%227%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b8c4d0%22/%3E%3Crect%20x%3D%228%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23c08a4a%22/%3E%3Crect%20x%3D%226%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%227%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23c08a4a%22/%3E%3Crect%20x%3D%226%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23c08a4a%22/%3E%3Crect%20x%3D%226%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23c08a4a%22/%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23c08a4a%22/%3E%3Crect%20x%3D%226%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%237ccf4a%22/%3E%3Crect%20x%3D%225%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23c08a4a%22/%3E%3Crect%20x%3D%226%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%237ccf4a%22/%3E%3Crect%20x%3D%227%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%237ccf4a%22/%3E%3Crect%20x%3D%224%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%237ccf4a%22/%3E%3Crect%20x%3D%225%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23c08a4a%22/%3E%3Crect%20x%3D%226%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%237ccf4a%22/%3E%3Crect%20x%3D%227%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%237ccf4a%22/%3E%3Crect%20x%3D%228%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%237ccf4a%22/%3E%3Crect%20x%3D%224%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23c08a4a%22/%3E%3Crect%20x%3D%226%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%227%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%237ccf4a%22/%3E%3Crect%20x%3D%228%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%227%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%228%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3C/svg%3E", "mag": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2011%2013%22%20shape-rendering%3D%22crispEdges%22%3E%3Crect%20x%3D%220%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23ffe14a%22/%3E%3Crect%20x%3D%2210%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23ffe14a%22/%3E%3Crect%20x%3D%224%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%226%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%225%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%226%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%227%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%224%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23f4e0ff%22/%3E%3Crect%20x%3D%225%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23f4e0ff%22/%3E%3Crect%20x%3D%226%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%227%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%228%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%224%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23f4e0ff%22/%3E%3Crect%20x%3D%225%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%226%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%227%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%228%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%224%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%226%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%227%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%237a3ab0%22/%3E%3Crect%20x%3D%228%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%225%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23b070f0%22/%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%237a3ab0%22/%3E%3Crect%20x%3D%227%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%2210%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23ffe14a%22/%3E%3Crect%20x%3D%224%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%226%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%239a6430%22/%3E%3Crect%20x%3D%226%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%239a6430%22/%3E%3Crect%20x%3D%226%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%239a6430%22/%3E%3Crect%20x%3D%226%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%239a6430%22/%3E%3Crect%20x%3D%226%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%2212%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%2212%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%226%22%20y%3D%2212%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3C/svg%3E", "arm": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2011%2013%22%20shape-rendering%3D%22crispEdges%22%3E%3Crect%20x%3D%221%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%226%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%227%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%228%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%229%22%20y%3D%220%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%220%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%221%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%222%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%223%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%224%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%225%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%226%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%227%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%228%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%229%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%2210%22%20y%3D%221%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%220%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%221%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%223%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%224%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%225%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%226%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%227%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%228%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%229%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%2210%22%20y%3D%222%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%220%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%221%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%222%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%223%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%224%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%225%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%226%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%227%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%228%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%229%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%2210%22%20y%3D%223%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%220%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%221%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%222%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%223%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%224%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%225%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%226%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%227%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%228%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%229%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%2210%22%20y%3D%224%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%220%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%221%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%222%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%223%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%224%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%225%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%226%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%227%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%228%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%229%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%2210%22%20y%3D%225%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%220%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%221%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%222%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%223%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%224%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%225%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%227%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%228%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%229%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%2210%22%20y%3D%226%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%221%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%223%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%224%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%225%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%226%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%227%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%228%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%229%22%20y%3D%227%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%221%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%223%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%224%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%225%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%226%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%227%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%228%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%229%22%20y%3D%228%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%222%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%224%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%225%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%23dbe8ff%22/%3E%3Crect%20x%3D%226%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%227%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%228%22%20y%3D%229%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%223%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%225%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%226%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%227%22%20y%3D%2210%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%224%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%235b8fd6%22/%3E%3Crect%20x%3D%226%22%20y%3D%2211%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3Crect%20x%3D%225%22%20y%3D%2212%22%20width%3D%221%22%20height%3D%221%22%20fill%3D%22%232a1c14%22/%3E%3C/svg%3E"};
const CLS_IMG = {}; for (const c in CLS_SRC){ const im = new Image(); im.src = CLS_SRC[c]; CLS_IMG[c] = im; }
// 대사 속 이모지 → 픽셀 마크
const EMO2CI = { '🗡':'inf', '🏹':'rng', '🔮':'mag', '🛡':'arm' };
const withCi = s => s.replace(/🗡|🏹|🔮|🛡/g, m => ci(EMO2CI[m]));
const CLS_OF = { sprout:'inf', carrot:'inf', potato:'arm', pumpkin:'arm', corn:'rng', onion:'mag', spinach:'inf', cucumber:'rng', frog:'inf', mosquito:'rng', strider:'rng',
  aphid:'inf', hopper:'inf', rat:'inf', magpie:'rng', ladybug:'mag', snail:'arm', beetle:'arm' };
const WEAK_TO = c => Object.keys(BEATS).find(k => BEATS[k] === c);
function clsMul(a, d){
  const ca = a && !a.boss && !a.isHero ? CLS_OF[a.kind] : null, cd = d && !d.boss && !d.isHero && !d.isBuilding ? CLS_OF[d.kind] : null;
  if (!ca || !cd) return 1;
  return BEATS[ca] === cd ? 1.5 : BEATS[cd] === ca ? 0.7 : 1;
}
// 희귀 변종: 소환할 때 확률로 등장
const VARIANTS = {
  shiny:  { name:'레어',   icon:'★', mul:1.5, chance:0.08,  col:'#ffe066', bg:'#8a5a10' },
  legend: { name:'유니크', icon:'◆', mul:2.2, chance:0.015, col:'#f0c8ff', bg:'#5a2a8a' },
};
// 구출한 재료가 합류하는 시점 (클리어한 스테이지 수)
const UNLOCK_AT = { sprout:0, carrot:0, potato:5, pumpkin:10, corn:15, onion:20, spinach:25, cucumber:30 };
const unitAvail = k => UNLOCK_AT[k] <= Math.max(G ? G.si : 0, SAVE.cleared);
const ENEMIES = {
  aphid:    { name:'진딧물',     art:'aphid',    hp:34,   atk:5,  range:22,  speed:62, rate:0.8, scale:0.9,  reward:4,   ad:0.3 },
  hopper:   { name:'메뚜기 도적', art:'hopper',   hp:52,   atk:9,  range:28,  speed:90, rate:0.85,scale:0.85, reward:6,   ad:0.3 },
  snail:    { name:'철갑 달팽이', art:'snail',    hp:240,  atk:9,  range:28,  speed:22, rate:1.3, scale:0.9,  reward:10,  ad:0.4 },
  rat:      { name:'들쥐 도둑',   art:'rat',      hp:100,  atk:16, range:30,  speed:70, rate:0.9, scale:0.85, reward:9,   ad:0.3 },
  magpie:   { name:'까치 졸개',   art:'magpie',   hp:68,   atk:12, range:170, speed:55, rate:1.7, scale:0.9,  reward:9,   ad:0.4, proj:'acorn' },
  ladybug:  { name:'무당벌레 주술사', art:'ladybug', hp:62, atk:15, range:145, speed:42, rate:1.9, scale:0.9, reward:9, ad:0.45, proj:'spell' },
  frog:     { name:'개구리 졸병',   art:'frog',     hp:100, atk:12, range:26,  speed:58, rate:1.1, scale:0.9, reward:10, ad:0.32, hop:true },
  mosquito: { name:'모기떼',       art:'mosquito', hp:42,  atk:7,  range:50,  speed:80, rate:1.0, scale:0.85, reward:7, ad:0.3, drain:0.3 },
  strider:  { name:'소금쟁이 궁수', art:'strider',  hp:58,  atk:12, range:150, speed:70, rate:1.6, scale:0.9, reward:9, ad:0.4, proj:'arrow' },
  frogcap:  { name:'개굴 선장',     art:'frogcap',  hp:2150, atk:28, range:44, speed:24, rate:1.6, scale:1.0, reward:200, ad:0.5, boss:true },
  bwcucumber:{ name:'세뇌된 쿨이',  art:'cucumber', hp:2100, atk:22, range:280, speed:20, rate:1.7, scale:1.0, reward:230, ad:0.45, boss:true, pk:0.72, tint:'evil', proj:'icearrow' },
  beetle:   { name:'장수풍뎅이',  art:'beetle',   hp:440,  atk:30, range:38,  speed:30, rate:1.6, scale:0.95, reward:18,  ad:0.45, splash:30 },
  mole:     { name:'두더지 장군 굴파', art:'mole', hp:1700, atk:33, range:56, speed:20, rate:1.5, scale:1.0, reward:120, ad:0.5, splash:45, boss:true },
  crow:     { name:'깍대장',      art:'crow',     hp:2230, atk:26, range:200, speed:22, rate:1.5, scale:1.0,  reward:150, ad:0.45, proj:'coin', splash:40, boss:true },
  bwpumpkin:{ name:'세뇌된 둥실', art:'pumpkin', hp:1600, atk:32, range:60, speed:18, rate:1.9, scale:1.0, reward:160, ad:0.7, splash:60, boss:true, pk:0.72, tint:'evil', shake:5 },
  bwonion:  { name:'세뇌된 매콤 도사', art:'onion', hp:2230, atk:24, range:220, speed:20, rate:1.8, scale:1.0, reward:220, ad:0.5, splash:60, boss:true, pk:0.72, tint:'evil', proj:'orb' },
  weedking: { name:'잡초대왕',    art:'weedking', hp:3200, atk:32, range:90, speed:14, rate:1.7, scale:1.0,  reward:300, ad:0.6, splash:70, boss:true },
};
const SC = 1.32;
const HERO_BASE = { hp:340, atk:16, range:48, rate:0.6, speed:150, aura:170, respawn:6, ad:0.3, scale:0.95 };
// ---------- 보리 장비 (10·20스테이지 보스 드롭, 칸마다 1개 착용, 외형 변경) ----------
const EQ_SLOTS = [
  { k:'helm',   name:'투구' }, { k:'armor', name:'갑옷' }, { k:'weapon', name:'무기' },
  { k:'shield', name:'방패' }, { k:'boots', name:'신발' },
];
const EQ_SETS = {
  pk: { name:'호박', si:9,  col:'#f0902e', items:{ helm:'호박 투구', armor:'호박 갑옷', weapon:'호박 넝쿨 철퇴', shield:'호박 방패', boots:'호박 장화' },
        val:{ helm:0.15, armor:0.10, weapon:0.20, shield:0.15, boots:0.15 } },
  on: { name:'양파', si:19, col:'#b47ad8', items:{ helm:'양파 투구', armor:'양파 갑옷', weapon:'양파 대검', shield:'양파 방패', boots:'양파 장화' },
        val:{ helm:0.30, armor:0.20, weapon:0.40, shield:0.25, boots:0.30 } },
  cu: { name:'오이 서리', si:29, col:'#a8ecff', items:{ helm:'서리 투구', armor:'서리 갑옷', weapon:'고드름 검', shield:'얼음 방패', boots:'서리 장화' },
        val:{ helm:0.42, armor:0.26, weapon:0.55, shield:0.30, boots:0.40 } },
};
const EQ_DESC = {
  helm:   v => `보리 체력 +${Math.round(v*100)}%`,
  armor:  v => `보리가 받는 피해 -${Math.round(v*100)}%`,
  weapon: v => `보리 공격력 +${Math.round(v*100)}%`,
  shield: v => `${Math.round(v*100)}% 확률로 공격을 완전히 막음`,
  boots:  v => `이동 속도 +${Math.round(v*100)}% · 부활 ${v>0.2?2:1}초 빨라짐`,
};
const eqVal = slot => { const s = SAVE.equip[slot]; return s ? EQ_SETS[s].val[slot] : 0; };
const eqSig = () => EQ_SLOTS.map(s => SAVE.equip[s.k] || '-').join('');
const heroSpeed = () => HERO_BASE.speed * (1 + eqVal('boots'));
const heroRespawn = () => HERO_BASE.respawn - ({ pk:1, on:2, cu:2.5 }[SAVE.equip.boots] || 0);
// 보스 드롭: 그 세트에서 아직 없는 칸 중 하나를 무작위로
function rollEquip(setKey){
  const missing = EQ_SLOTS.map(s => s.k).filter(k => !SAVE.items.includes(setKey + '_' + k));
  if (!missing.length) return null;
  const slot = missing[Math.floor(Math.random()*missing.length)];
  SAVE.items.push(setKey + '_' + slot);
  if (!SAVE.equip[slot]) SAVE.equip[slot] = setKey;   // 빈 칸이면 바로 착용
  return { set:setKey, slot };
}
// ---------- 별 기준 (클리어 시간) ----------
function starTimes(si){
  const st = STAGES[si];
  if (st.boss) return [360, 480];
  return si < 10 ? [120, 180] : [150, 210];
}
const fmtT = s => `${Math.floor(s/60)}:${String(Math.round(s)%60).padStart(2,'0')}`;
const SUN_UP_COST = [80,150,220,300,380];   // 처음에 모으기만 하면 선발대에 밀리도록 비싸게
const KILL_REWARD_MUL = 0.5; // 처치 보상 배율
const killReward = d => Math.max(1, Math.round(d.reward * KILL_REWARD_MUL));

// ---------- 저장 ----------
const store = {
  get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} },
};
const freshSave = () => ({ cleared:0, stars:[], seeds:0, gold:0, tree:{}, items:[], equip:{}, econ:3, seenPrologue:false, dex:{ e:{}, r:{}, d:{} }, lv:{ hero:1, sprout:1, carrot:1, potato:1, corn:1, onion:1, pumpkin:1, spinach:1, cucumber:1, water:1, compost:1, sun:1 } });
let SAVE = store.get('bori3_save') || freshSave();
SAVE.tree = SAVE.tree || {}; SAVE.gold = SAVE.gold || 0; SAVE.items = SAVE.items || []; SAVE.equip = SAVE.equip || {};
SAVE.dex = SAVE.dex || { e:{}, r:{}, d:{} };   // 도감: 만난 적, 레어·유니크로 소환한 채소, 완성한 요리
// 스킬 3종(회복·폭탄·햇빛+)은 강화 없음: 항상 기본 효과
SAVE.lv.water = 1; SAVE.lv.compost = 1; SAVE.lv.sun = 1; SAVE.lv.hero = 1;
for (const k of ['spinach','cucumber']) SAVE.lv[k] = SAVE.lv[k] || 1;
// ---- 경제 v2: 씨앗 = 별 3개 처음 달성마다 1개(기본 강화 1칸), 황금 씨앗 = 중간보스 1 · 스테이지 보스 2 (특성·각성 1칸)
const BOSS_GOLD = { 4:1, 9:2, 14:1, 19:2, 24:1, 29:2 };
function grantedSeeds(){ return SAVE.stars.filter(s => s >= 3).length; }
function grantedGold(){ let n = 0; for (const k in BOSS_GOLD) if (SAVE.cleared > +k) n += BOSS_GOLD[k]; return n; }
function resetTree(){   // 무료 초기화: 쓴 씨앗·황금 씨앗을 모두 돌려받음
  for (const k of UNIT_ORDER) SAVE.lv[k] = 1;
  SAVE.tree = {};
  SAVE.seeds = grantedSeeds(); SAVE.gold = grantedGold();
  persist();
}
// 규칙이 바뀌면 한 번 자동 초기화 (v3: 각성 = Lv5 + 특성 + 황금 씨앗 3개)
const persist = () => store.set('bori3_save', SAVE);
if (SAVE.econ !== 3){ resetTree(); SAVE.econ = 3; persist(); }
const lvMul = k => 1 + 0.15*((SAVE.lv[k]||1)-1);

const UPGRADES = [
  ...UNIT_ORDER.map(k => ({ key:k, name:UNITS[k].name, art:UNITS[k].art, base:[30,40,50,60,70,90][UNIT_ORDER.indexOf(k)], desc:'체력·공격력 +15% · Lv3★ Lv5👑', unit:true })),
];
const upCost = u => 1;
// ---- 스킬트리: Lv3에서 특성 A/B 중 하나, Lv5에서 각성
const TRAITS = {
  sprout:  { A:{ name:'떼거리',    desc:'소환 비용 -5, 다시 부르기 30% 빨라짐' },           B:{ name:'완두 검술', desc:'3번째 공격마다 2배 피해' } },
  carrot:  { A:{ name:'관통창',    desc:'찌른 적 뒤에 있는 적 1명에게도 80% 피해' },       B:{ name:'돌진',      desc:'소환 후 3초 동안 2배 빠르게, 첫 공격 2배' } },
  potato:  { A:{ name:'도발',      desc:'가까운 적들이 감자를 먼저 노려요' },             B:{ name:'가시 방패', desc:'근접 공격을 받으면 피해의 25% 되돌려줌' } },
  pumpkin: { A:{ name:'지진',      desc:'내려찍기 범위 +50%, 맞은 적 0.8초 기절' },        B:{ name:'씨앗 폭발', desc:'쓰러질 때 폭발하고 새싹콩 2마리 등장' } },
  corn:    { A:{ name:'팝콘 산탄', desc:'한 번에 3발 발사 (한 발당 70% 피해)' },           B:{ name:'버터 탄',   desc:'맞은 적이 2초 동안 느려짐' } },
  onion:   { A:{ name:'눈물 홍수', desc:'공격 범위 +50%' },                              B:{ name:'매운 눈물', desc:'맞은 적이 3초 동안 계속 피해' } },
  spinach: { A:{ name:'근성',      desc:'힘을 최대 8겹까지 쌓음 (기본 5겹)' },            B:{ name:'연타',      desc:'때릴 때마다 힘이 2겹씩 쌓임' } },
  cucumber:{ A:{ name:'관통 화살', desc:'화살이 뒤에 있는 적 1명도 꿰뚫음 (70% 피해)' },   B:{ name:'한파',      desc:'느려짐이 더 강하고 4초로 늘어남' } },
};
const AWAKE = { name:'각성', desc:'체력·공격 +25%<br>황금 테두리 · 레어·유니크 확률 2배' };
const TRAIT_GOLD = 1, AWAKE_GOLD = 3;   // 각성은 마지막 단계: Lv5 + 특성 필요
const treeOf = k => (SAVE.tree[k] || (SAVE.tree[k] = { trait:null, awake:false }));
const traitOf = k => (SAVE.tree[k] && SAVE.tree[k].trait) || null;
const unitCost = k => UNITS[k].cost - (k === 'sprout' && traitOf(k) === 'A' ? 5 : 0);
const unitCd = k => UNITS[k].cd * (k === 'sprout' && traitOf(k) === 'A' ? 0.7 : 1);

// ---------- 모드 ----------
let mode = 'title';
let sceneTime = 'morning', sceneCam = 0, T = 0;
let G = null, TALK = null, speed = 1;
const keys = { left:false, right:false };

function show(id, on){ $(id).classList.toggle('on', on); }
function hideAll(){ if (COACH) coachClose(true); ['title','map','shop','result','pause','resetAsk','talkBox','hud','ending','party','dex','navbar'].forEach(id => show(id,false)); document.documentElement.classList.remove('inbattle'); }

// ---------- 아이콘 ----------
function iconCanvas(art, size=84, bg, vk){
  const c = document.createElement('canvas'); c.width = size*2; c.height = size*2; c.style.width = size+'px'; c.style.height = size+'px';
  const x = c.getContext('2d'); x.scale(2,2);
  drawIcon(x, art, size, bg, vk);
  return c;
}
// 아이콘: 캐릭터 얼굴 높이(그림 좌표)와 가로 보정
const ICON_FACE = { hero:104, sprout:114, carrot:94, potato:108, corn:104, onion:116, pumpkin:118, spinach:112, cucumber:96 };
const ICON_DX = { hero:1, carrot:0, cucumber:0 };
const ICON_FIT = { hero:[0.92,104], spinach:[1.05,84], cucumber:[1.0,80], sprout:[1.25,86], carrot:[1.05,88], potato:[1.2,86], corn:[1.1,86], onion:[1.0,80], pumpkin:[0.85,74], granny:[0.92,98] };
function drawIcon(x, art, size, bg, vk){
  const s = size/84;
  if (bg !== false){
    x.fillStyle = bg || '#ffe6b8'; x.fillRect(2,2,size-4,size-4);
    x.fillStyle = 'rgba(255,255,255,.45)'; x.fillRect(2,2,size-4,Math.round(size*0.35));
  }
  if (art === 'water' || art === 'compost' || art === 'sun'){ drawSkillIcon(x, art, size); return; }
  const spr = sprite(art, 'i', 0, false, vk || null);
  x.save(); x.imageSmoothingEnabled = false;
  x.beginPath(); x.rect(2,2,size-4,size-4); x.clip();
  const fy = ICON_FACE[art];
  if (fy){   // 얼굴이 아이콘 가운데 조금 아래에 오게
    const K = PIXK[art], V = art === 'pumpkin' ? 0.5 : art === 'hero' ? 0.46 : 0.45;
    const faceFromTop = (fy - 190)*V*K - spr.offY;
    const zs = Math.max(1, Math.round((size*0.95) / (125*V*K) * 2) / 2);
    x.drawImage(spr, Math.round(size/2 + spr.offX*zs - (ICON_DX[art]||0)*zs), Math.round(size*0.6 - faceFromTop*zs), spr.width*zs, spr.height*zs);
  } else if (ENEMIES[art] || Object.values(ENEMIES).some(e => e.art === art)){   // 적: 몸 전체가 칸 안에
    const tr = trimCanvas(spr);
    const zs = Math.max(0.5, Math.floor(Math.min((size-10)/tr.width, (size-10)/tr.height) * 2) / 2);
    x.drawImage(tr, Math.round((size - tr.width*zs)/2), Math.round((size - tr.height*zs)/2 + 1), tr.width*zs, tr.height*zs);
  } else {
    const zs = Math.max(1, Math.round((size*1.55) / spr.height * 2) / 2);
    x.drawImage(spr, Math.round(size/2 + spr.offX*zs), Math.round(size*0.08), spr.width*zs, spr.height*zs);
  }
  x.restore();
}
function drawSkillIcon(x, k, size){
  const cx = size/2, cy = size/2, s = size/84;
  x.save(); x.translate(cx,cy); x.scale(s,s); x.lineJoin='round'; x.lineCap='round'; x.strokeStyle = ART.OL; x.lineWidth = 3;
  if (k==='water'){
    x.fillStyle='#7cc8f0'; x.beginPath(); x.moveTo(-18,-4); x.lineTo(14,-4); x.lineTo(10,18); x.lineTo(-14,18); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(12,0); x.lineTo(28,-14); x.stroke();
    x.beginPath(); x.arc(-4,-8,10,Math.PI,0); x.stroke();
    x.fillStyle='#a8e0ff'; for (const [dx,dy] of [[30,-6],[34,4],[26,6]]){ x.beginPath(); x.arc(dx,dy,2.6,0,Math.PI*2); x.fill(); x.stroke(); }
    x.fillStyle='#fff'; x.globalAlpha=.5; x.fillRect(-12,0,5,12); x.globalAlpha=1;
  } else if (k==='compost'){
    x.fillStyle='#9a6a3a'; x.beginPath(); x.arc(0,6,18,0,Math.PI*2); x.fill(); x.stroke();
    x.fillStyle='#7a4e28'; for (const [dx,dy] of [[-6,2],[6,10],[4,-2]]){ x.beginPath(); x.arc(dx,dy,3,0,Math.PI*2); x.fill(); }
    x.beginPath(); x.moveTo(4,-12); x.quadraticCurveTo(10,-24,18,-22); x.stroke();
    x.fillStyle='#ffcf4a'; x.beginPath(); x.arc(19,-23,4,0,Math.PI*2); x.fill(); x.stroke();
    x.fillStyle='#5cbf48'; x.beginPath(); x.moveTo(-4,-12); x.quadraticCurveTo(-16,-22,-20,-14); x.quadraticCurveTo(-12,-10,-4,-12); x.fill(); x.stroke();
  } else {
    x.fillStyle='#ffd24a';
    for (let i=0;i<8;i++){ const a=i*Math.PI/4; x.beginPath(); x.moveTo(Math.cos(a)*20,Math.sin(a)*20); x.lineTo(Math.cos(a)*28,Math.sin(a)*28); x.stroke(); }
    x.beginPath(); x.arc(0,0,16,0,Math.PI*2); x.fill(); x.stroke();
    x.fillStyle=ART.OL; x.beginPath(); x.ellipse(-5,-2,2,2.6,0,0,Math.PI*2); x.ellipse(5,-2,2,2.6,0,0,Math.PI*2); x.fill();
    x.beginPath(); x.moveTo(-3,4); x.quadraticCurveTo(0,7,3,4); x.stroke();
    x.globalAlpha=.6; x.fillStyle='#f2836b'; x.beginPath(); x.ellipse(-10,4,3.5,2.4,0,0,Math.PI*2); x.ellipse(10,4,3.5,2.4,0,0,Math.PI*2); x.fill(); x.globalAlpha=1;
  }
  x.restore();
}

// ---------- 제목 화면 ----------
function toTitle(){
  hideAll(); mode = 'title'; sceneTime = 'morning'; SFX.music('field');
  $('btnContinue').style.display = SAVE.seenPrologue ? '' : 'none';
  $('btnNew').textContent = SAVE.seenPrologue ? '처음부터' : '이야기 시작';
  show('title', true);
}
function newGame(){
  SAVE = freshSave(); persist();
  startTalk(PROLOGUE, 'morning', () => { SAVE.seenPrologue = true; persist(); goStage(0); });
}
// 확인 창: 브라우저 confirm()은 아트팩트·앱 안에서 막혀 있어 게임 안 창으로 대신해요
// 받침에 따라 조사 고르기 (을/를, 이/가)
const josa = (w, a, b) => { const c = w.charCodeAt(w.length-1); return (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28) ? a : b; };
// 게임 안 확인창 (제목, 내용, 예 버튼 글자, 예 눌렀을 때 할 일)
let askYes = null;
function ask(title, body, yesLabel, onYes, danger=false){
  $('raTitle').innerHTML = title; $('raBody').innerHTML = body; $('raYes').innerHTML = yesLabel;
  $('raYes').classList.toggle('go', !danger); askYes = onYes; show('resetAsk', true);
}
$('btnNew').onclick = () => {
  if (!SAVE.seenPrologue) return newGame();
  ask('처음부터 할까요?', '지금까지의 진행 상황이 모두 지워져요.', '처음부터', newGame, true);
};
$('raYes').onclick = () => { show('resetAsk', false); const f = askYes; askYes = null; if (f) f(); };
$('raNo').onclick = () => { show('resetAsk', false); askYes = null; };
$('btnContinue').onclick = toMap;

// ---------- 엔딩 ----------
function toEnding(){
  hideAll(); mode = 'ending'; sceneTime = 'morning'; SFX.music('field');
  show('ending', true);
}
$('endBtn').onclick = toMap;

// ---------- 지도 ----------
function toMap(){
  hideAll(); mode = 'map'; SFX.music('field');
  const last = Math.min(SAVE.cleared, STAGES.length-1);
  sceneTime = STAGES[last].time;
  $('seedCount').textContent = SAVE.seeds;
  const el = $('chapters'); el.innerHTML = '';
  CHAPTERS.forEach((ch, ci) => {
    const row = document.createElement('div'); row.className = 'chapter';
    row.innerHTML = `<div class="chname">${ch.name}</div><div class="nodes"></div>`;
    STAGES.forEach((st, si) => {
      if (st.ch !== ci) return;
      const locked = si > SAVE.cleared;
      const b = document.createElement('button');
      b.className = 'node' + (locked ? ' locked' : '') + (st.boss ? ' boss' : '') + (si === SAVE.cleared ? ' next' : '');
      const stars = SAVE.stars[si] || 0;
      b.innerHTML = `<span class="num">${si+1}</span><span class="nt">${locked ? '???' : st.title}</span><span class="stars">${[0,1,2].map(i=>`<i class="${i<stars?'on':''}">★</i>`).join('')}</span>${st.boss?'<span class="bosstag">BOSS</span>':''}${st.goal?`<span class="bosstag goaltag">${GOAL_NAME[st.goal.type]}</span>`:''}`;
      b.disabled = locked;
      b.onclick = () => goStage(si);
      row.querySelector('.nodes').appendChild(b);
    });
    el.appendChild(row);
  });
  show('map', true); navOn('map');
  const nx = el.querySelector('.node.next'); if (nx) nx.scrollIntoView({ block:'center' });
}
// 하단 고정 메뉴
const NAV_GO = { map: () => toMap(), shop: () => toShop(), dex: () => toDex(), title: () => toTitle() };
document.querySelectorAll('#navbar button').forEach(b => b.onclick = () => { if (b.classList.contains('cur')) return; NAV_GO[b.dataset.nav](); });
function navOn(k){ show('navbar', true); document.querySelectorAll('#navbar button').forEach(b => b.classList.toggle('cur', b.dataset.nav === k)); }

function goStage(si){
  const st = STAGES[si];
  const go = () => startTalk(st.intro, st.time, () => startBattle(si), CHAPTERS[st.ch].name + ` · ${si+1}. ${st.title}`);
  const cap = (st.goal && st.goal.party) || 6;
  if (availUnits(si).length > cap) showParty(si, go, cap); else go();
}
// ---------- 출전 편성: 채소가 6명을 넘으면 6명 고르기 ----------
const CARD_BG = { sprout:'#d8f5b8', carrot:'#ffe0c0', potato:'#f5ddb8', corn:'#fff2a8', onion:'#ecd8ff', pumpkin:'#ffd8b0', spinach:'#c8f0c0', cucumber:'#d0f4ff' };
const availUnits = si => UNIT_ORDER.filter(k => UNLOCK_AT[k] <= Math.max(si, SAVE.cleared));
function partyFor(si){
  const cap = (STAGES[si].goal && STAGES[si].goal.party) || 6;
  if (cap < 6){   // 출전 제한: 앞 cap명 + 금지 칸
    const p = (SAVE.party || []).filter(k => availUnits(si).includes(k));
    for (const k of availUnits(si)) if (p.length < cap && !p.includes(k)) p.push(k);
    return [...p.slice(0, cap), ...Array(6 - cap).fill('ban')];
  }
  const av = availUnits(si);
  if (av.length <= 6) return [...av, ...UNIT_ORDER.filter(k => !av.includes(k))].slice(0, 6);
  const p = (SAVE.party || []).filter(k => av.includes(k));
  for (const k of av) if (p.length < 6 && !p.includes(k)) p.push(k);
  return p.slice(0, 6);
}
function showParty(si, go, cap = 6){
  hideAll(); mode = 'party';
  const st = STAGES[si], av = availUnits(si);
  let pick = partyFor(si).filter(k => k !== 'ban').slice(0, cap);
  const ecl = [...new Set(Object.keys(st.pool).map(k => CLS_OF[k]).filter(Boolean))];
  $('ptTitle').textContent = `${si+1}. ${st.title}`;
  $('ptEnemy').innerHTML = `이번 적: ${ecl.map(c => ci(c) + CLS[c].name).join(' · ')}` +
    `<br><small>${ecl.map(c => `${ci(c)}${CLS[c].name} 적에는 ${ci(WEAK_TO(c))}${CLS[WEAK_TO(c)].name}이 유리`).join('<br>')}</small>`;
  const draw = () => {
    const el = $('ptList'); el.innerHTML = '';
    for (const k of av){
      const on = pick.includes(k), b = document.createElement('button');
      b.className = 'ptu' + (on ? ' on' : '');
      b.appendChild(iconCanvas(UNITS[k].art, 48, CARD_BG[k]));
      const t = document.createElement('span'); t.innerHTML = `${UNITS[k].name}<br>${ci(CLS_OF[k])} ${CLS[CLS_OF[k]].name}`; b.appendChild(t);
      if (on){ const n = document.createElement('i'); n.className = 'ptn'; n.textContent = pick.indexOf(k) + 1; b.appendChild(n); }
      b.onclick = () => { if (on) pick = pick.filter(x => x !== k); else if (pick.length < cap) pick.push(k); draw(); };
      el.appendChild(b);
    }
    $('ptCount').textContent = `${pick.length} / ${cap}`;
    $('ptGo').disabled = pick.length !== cap;
  };
  draw();
  $('ptGo').onclick = () => { if (pick.length !== cap) return; if (cap === 6) SAVE.party = pick.slice(); else SAVE.party = [...pick, ...(SAVE.party||[]).filter(k => !pick.includes(k))]; persist(); go(); };
  $('ptBack').onclick = toMap;
  show('party', true);
}

// ---------- 상점 ----------
function toShop(){
  hideAll(); mode = 'shop';
  renderShop(); show('shop', true); navOn('shop');
}
let treeTab = 'sprout';
function renderShop(){
  $('shopSeeds').textContent = SAVE.seeds; $('shopGold').textContent = SAVE.gold;
  const tabs = $('treeTabs'); tabs.innerHTML = '';
  const avail = UNIT_ORDER.filter(k => UNLOCK_AT[k] <= SAVE.cleared);
  if (!avail.includes(treeTab) && treeTab !== 'eq') treeTab = avail[0];
  for (const k of ['eq', ...avail]){
    const b = document.createElement('button'); b.className = 'ttab' + (treeTab === k ? ' on' : '');
    if (k === 'eq'){ const keep = SAVE.equip; SAVE.equip = {}; b.appendChild(iconCanvas('hero', 40, '#fff0c8')); SAVE.equip = keep; b.title = '보리 장비'; }   // 늘 밀짚모자 얼굴
    else if (k === 'etc'){ b.appendChild(iconCanvas('hero', 40)); b.title = '보리'; }
    else { b.appendChild(iconCanvas(UNITS[k].art, 40, CARD_BG[k])); b.title = UNITS[k].name; const m = document.createElement('i'); m.className = 'tcls ci-' + CLS_OF[k]; b.appendChild(m); }
    b.onclick = () => { treeTab = k; renderShop(); };
    tabs.appendChild(b);
  }
  const el = $('shopList'); el.innerHTML = '';
  if (treeTab === 'etc'){ el.className = 'etc'; renderEtc(el); return; }
  if (treeTab === 'eq'){ el.className = 'eq'; renderEquip(el); return; }
  el.className = 'tree';
  const k = treeTab, d = UNITS[k], lv = SAVE.lv[k] || 1, tr = treeOf(k);
  const node = (cls, html) => { const n = document.createElement('div'); n.className = 'tnode ' + cls; n.innerHTML = html; return n; };
  const btn = (label, ok, fn) => { const b2 = document.createElement('button'); b2.className = 'buy'; b2.innerHTML = label; b2.disabled = !ok; b2.onclick = fn; return b2; };
  // 1) 기본 강화
  const u0 = UPGRADES.find(u => u.key === k), cost = upCost(u0), max = lv >= 5;
  const ck = CLS_OF[k];
  const n1 = node('base', `<div class="tn-h">${d.name} · 기본 강화</div><div class="tn-cls">${ci(ck)} ${CLS[ck].name} · ${ci(BEATS[ck])} ${CLS[BEATS[ck]].name}에 강함 · ${ci(WEAK_TO(ck))} ${CLS[WEAK_TO(ck)].name}에 약함</div><div class="tn-d">체력·공격 +15%씩<br>Lv3에서 특성 · Lv5 + 특성 후 각성</div><div class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</div>`);
  n1.prepend(iconCanvas(d.art, 52));
  n1.appendChild(btn(max ? '최대' : `<span class="seedico"></span>${cost}`, !max && SAVE.seeds >= cost, () => ask(
    `${d.name} 강화할까요?`, `Lv.${lv} → Lv.${lv+1}<br>체력·공격 +15%<br><small>씨앗 ${cost}개를 써요 (남은 씨앗 ${SAVE.seeds}개)</small>`, '강화',
    () => { if (SAVE.seeds < cost) return; SAVE.seeds -= cost; SAVE.lv[k] = lv+1; persist(); renderShop(); })));
  el.appendChild(n1);
  el.appendChild(node('link', ''));
  // 2) 특성 A / B
  const row = document.createElement('div'); row.className = 'trow';
  for (const side of ['A','B']){
    const t = TRAITS[k][side], picked = tr.trait === side, other = tr.trait && !picked;
    const n = node('trait' + (picked ? ' picked' : '') + (lv < 3 ? ' locked' : ''), `<div class="tn-h">${picked ? '✔ ' : ''}특성 ${side} · ${t.name}</div><div class="tn-d">${t.desc}</div>`);
    if (lv < 3) n.appendChild(btn('Lv3 필요', false));
    else if (picked) n.appendChild(btn('사용 중', false));
    else if (other) n.appendChild(btn(`바꾸기 (무료)`, true, () => { tr.trait = side; persist(); renderShop(); }));
    else n.appendChild(btn(`선택 <span class="goldico"></span>${TRAIT_GOLD}`, SAVE.gold >= TRAIT_GOLD, () => ask(
      `특성 「${t.name}」${josa(t.name,'을','를')} 배울까요?`, `${t.desc}<br><small>황금 씨앗 ${TRAIT_GOLD}개를 써요 (남은 황금 씨앗 ${SAVE.gold}개)<br>나중에 반대쪽 특성으로 무료로 바꿀 수 있어요</small>`, '배우기',
      () => { if (SAVE.gold < TRAIT_GOLD) return; SAVE.gold -= TRAIT_GOLD; tr.trait = side; persist(); renderShop(); })));
    row.appendChild(n);
  }
  el.appendChild(row);
  el.appendChild(node('link', ''));
  // 3) 각성
  const na = node('awake' + (tr.awake ? ' picked' : '') + (lv < 5 || !tr.trait ? ' locked' : ''), `<div class="tn-h">${tr.awake ? '✔ ' : ''}★ ${AWAKE.name}</div><div class="tn-d">${AWAKE.desc}</div>`);
  if (tr.awake) na.appendChild(btn('각성 완료', false));
  else if (lv < 5) na.appendChild(btn('Lv5 필요', false));
  else if (!tr.trait) na.appendChild(btn('특성 먼저', false));
  else na.appendChild(btn(`각성 <span class="goldico"></span>${AWAKE_GOLD}`, SAVE.gold >= AWAKE_GOLD, () => ask(
    `${d.name} 각성할까요?`, `${AWAKE.desc}<br><small>황금 씨앗 ${AWAKE_GOLD}개를 써요 (남은 황금 씨앗 ${SAVE.gold}개)</small>`, '각성',
    () => { if (SAVE.gold < AWAKE_GOLD) return; SAVE.gold -= AWAKE_GOLD; tr.awake = true; persist(); renderShop(); })));
  el.appendChild(na);
}
function renderEtc(el){
  for (const u of UPGRADES){
    if (u.unit) continue;
    const lv = SAVE.lv[u.key] || 1, max = lv >= 5, cost = upCost(u);
    const card = document.createElement('div'); card.className = 'upg';
    card.appendChild(iconCanvas(u.art || u.icon, 52));
    const info = document.createElement('div'); info.className = 'uinfo';
    info.innerHTML = `<b>${u.name}</b><span>${u.desc}</span><div class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</div>`;
    card.appendChild(info);
    const b2 = document.createElement('button'); b2.className = 'buy';
    b2.innerHTML = max ? '최대' : `<span class="seedico"></span>${cost}`;
    b2.disabled = max || SAVE.seeds < cost;
    b2.onclick = () => { if (SAVE.seeds < cost || max) return; SAVE.seeds -= cost; SAVE.lv[u.key] = lv+1; persist(); renderShop(); };
    card.appendChild(b2); el.appendChild(card);
  }
}
// ---------- 장비 ----------
const EQSPR = {};
function trimCanvas(src){   // 투명한 가장자리를 잘라 내용만 남김
  const d = src.getContext('2d').getImageData(0,0,src.width,src.height).data;
  let x0=src.width, y0=src.height, x1=-1, y1=-1;
  for (let y=0;y<src.height;y++) for (let x=0;x<src.width;x++) if (d[(y*src.width+x)*4+3] > 20){ if (x<x0)x0=x; if (x>x1)x1=x; if (y<y0)y0=y; if (y>y1)y1=y; }
  if (x1 < 0) return src;
  const c = document.createElement('canvas'); c.width = x1-x0+1; c.height = y1-y0+1;
  c.getContext('2d').drawImage(src, -x0, -y0); return c;
}
function eqSprite(s, slot){
  const key = s + slot;
  return EQSPR[key] || (EQSPR[key] = trimCanvas(pixelize(x => { x.scale(0.24,0.24); ART.drawEquip(x, s, slot); }, [-30,-30,30,30], 1)));
}
function fitDraw(x, spr, w, h, fill=0.8){
  const z = Math.max(1, Math.floor(Math.min(w*fill/spr.width, h*fill/spr.height)));
  x.imageSmoothingEnabled = false;
  x.drawImage(spr, Math.round((w - spr.width*z)/2), Math.round((h - spr.height*z)/2), spr.width*z, spr.height*z);
}
function drawEqIcon(cv, s, slot, bg='#ffe6b8'){
  const x = cv.getContext('2d'), w = cv.width, h = cv.height;
  x.clearRect(0,0,w,h); x.fillStyle = bg; x.fillRect(0,0,w,h);
  x.fillStyle = 'rgba(255,255,255,.45)'; x.fillRect(0,0,w,Math.round(h*0.35));
  fitDraw(x, eqSprite(s, slot), w, h);
}
function heroPreview(size){
  const cv = document.createElement('canvas'); cv.width = cv.height = size*2; cv.style.width = cv.style.height = size+'px';
  const x = cv.getContext('2d'); x.fillStyle = '#ffe6b8'; x.fillRect(0,0,size*2,size*2);
  x.fillStyle = '#9ad06a'; x.fillRect(0,size*1.7,size*2,size*0.3);
  fitDraw(x, trimCanvas(sprite('hero','i',0)), size*2, size*1.9, 0.86);
  return cv;
}
function renderEquip(el){
  const top = document.createElement('div'); top.className = 'eqtop';
  top.appendChild(heroPreview(100));
  const tip = document.createElement('div'); tip.className = 'eqnote';
  tip.innerHTML = `<b>보리 장비</b><span>10스테이지 → 호박 세트<br>20스테이지 → 양파 세트<br>30스테이지 → 오이 서리 세트</span><span>보스를 이길 때마다<br>없는 장비 1개가 나와요.<br>끼면 보리 모습이 바뀌어요.</span>`;
  top.appendChild(tip); el.appendChild(top);
  for (const sl of EQ_SLOTS){
    const row = document.createElement('div'); row.className = 'eqrow';
    const cur = SAVE.equip[sl.k];
    const head = document.createElement('div'); head.className = 'eqh';
    head.innerHTML = `<b>${sl.name}</b><span>${cur ? EQ_SETS[cur].items[sl.k] + '<br>' + EQ_DESC[sl.k](EQ_SETS[cur].val[sl.k]) : '착용 안 함'}</span>`;
    row.appendChild(head);
    const opts = document.createElement('div'); opts.className = 'eqopts';
    for (const s of Object.keys(EQ_SETS)){
      const own = SAVE.items.includes(s + '_' + sl.k), on = cur === s;
      const b = document.createElement('button'); b.className = 'eqbtn' + (on ? ' on' : '') + (own ? '' : ' lock');
      const cv = document.createElement('canvas'); cv.width = 96; cv.height = 96; cv.style.width = cv.style.height = '48px';
      if (own) drawEqIcon(cv, s, sl.k, on ? '#ffe680' : '#fff4dc');
      else { const x = cv.getContext('2d'); x.fillStyle = '#d8ccb4'; x.fillRect(0,0,96,96); x.fillStyle = '#8a7a60'; x.font = '44px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 48, 52); }
      b.appendChild(cv);
      const lb = document.createElement('span'); lb.textContent = own ? EQ_SETS[s].name : `${EQ_SETS[s].si+1}스테이지`;
      b.appendChild(lb);
      b.disabled = !own;
      if (own) attachTip(b, () => `<b>${EQ_SETS[s].items[sl.k]}</b><br>${EQ_DESC[sl.k](EQ_SETS[s].val[sl.k])}`);
      b.onclick = () => { if (!own) return; SAVE.equip[sl.k] = on ? undefined : s; if (!SAVE.equip[sl.k]) delete SAVE.equip[sl.k]; persist(); renderShop(); };
      opts.appendChild(b);
    }
    row.appendChild(opts); el.appendChild(row);
  }
}
// ---------- 도감 ----------
const ENEMY_DESC = {
  aphid:'떼로 몰려오는 작은 해충', hopper:'가장 빠른 도적', rat:'빠르고 힘센 도둑', magpie:'멀리서 도토리를 던짐',
  ladybug:'멀리서 보라 구슬 마법', snail:'아주 느리고 단단함', beetle:'단단하고 범위 공격', frog:'앞줄을 폴짝 뛰어넘음',
  mosquito:'피를 빨아 회복', strider:'물 위를 미끄러지며 활을 쏨',
  mole:'땅속으로 숨었다 튀어나옴', crow:'까치 부대를 부름', bwpumpkin:'세뇌된 호박, 내려찍기', bwonion:'세뇌된 양파, 눈물비',
  frogcap:'혀로 친구를 낚아챔', bwcucumber:'세뇌된 오이, 얼음 화살비',
};
let dexTab = 'e';
function silhouette(cv){ const x = cv.getContext('2d'); x.setTransform(1,0,0,1,0,0); x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(70,50,36,.45)'; x.fillRect(0,0,cv.width,cv.height); x.globalCompositeOperation = 'source-over'; }
function toDex(){ hideAll(); mode = 'dex'; renderDex(); show('dex', true); navOn('dex'); }
function renderDex(){
  const el = $('dexList'); el.innerHTML = '';
  const cell = (cv, name, sub, known) => { const c = document.createElement('div'); c.className = 'dexc' + (known ? '' : ' lock'); c.appendChild(cv);
    const t = document.createElement('span'); t.innerHTML = known ? `<b>${name}</b>${sub ? '<br>' + sub : ''}` : '<b>???</b>'; c.appendChild(t); el.appendChild(c); };
  let have = 0, all = 0;
  if (dexTab === 'e'){
    for (const k of Object.keys(ENEMIES)){
      const d = ENEMIES[k], known = !!SAVE.dex.e[k]; all++; if (known) have++;
      const cv = iconCanvas(d.art, 56, known ? (d.boss ? '#ffd8d0' : '#e8eef8') : false, d.tint || null);
      if (!known) silhouette(cv);
      cell(cv, d.name, `${CLS_OF[k] ? ci(CLS_OF[k]) + ' ' : ''}${d.boss ? '보스 · ' : ''}${ENEMY_DESC[k] || ''}`, known);
    }
  } else if (dexTab === 'r'){
    for (const k of UNIT_ORDER) for (const vk of ['shiny','legend']){
      const known = !!SAVE.dex.r[k + '_' + vk]; all++; if (known) have++;
      const cv = iconCanvas(UNITS[k].art, 56, known ? (vk === 'legend' ? '#e8dcff' : '#fff0b0') : false, vk);
      if (!known) silhouette(cv);
      cell(cv, `${VARIANTS[vk].name} ${UNITS[k].name}`, `힘 ×${VARIANTS[vk].mul}`, known);
    }
  } else {
    for (const key of Object.keys(DISHES)){
      const D = DISHES[key], known = !!SAVE.dex.d[key]; all++; if (known) have++;
      const cv = document.createElement('canvas'); cv.width = cv.height = 112; cv.style.width = cv.style.height = '56px';
      const x = cv.getContext('2d'); if (known){ x.fillStyle = '#fff4dc'; x.fillRect(0,0,112,112); } x.translate(56,84); x.scale(0.42,0.42); ART.drawDish(x, key);
      if (!known) silhouette(cv);
      cell(cv, D.name, `${D.round} 요리`, known);
    }
  }
  $('dexCount').textContent = `${have} / ${all}`;
  document.querySelectorAll('#dexTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === dexTab));
}
document.querySelectorAll('#dexTabs button').forEach(b => b.onclick = () => { dexTab = b.dataset.t; renderDex(); });
$('shopReset').onclick = () => ask('강화를 초기화할까요?', '찍은 강화·특성·각성을 모두 되돌려요.<br>쓴 씨앗과 황금 씨앗은 전부 돌려받아요.', '초기화', () => { resetTree(); renderShop(); }, true);

// ---------- 대화 ----------
function startTalk(lines, time, done, title){
  hideAll(); mode = 'talk'; sceneTime = time; SFX.music('field');
  TALK = { lines, i:0, done, typed:0, L:null, R:null, active:null, title, bump:0 };
  $('talkTitle').textContent = title || '';
  $('talkTitle').style.display = title ? '' : 'none';
  show('talkBox', true);
  applyLine();
}
function applyLine(){
  const [who, text, sideO, mood] = TALK.lines[TALK.i];
  if (mood === 'happy') TALK.happy = { ...(TALK.happy||{}), [who]:true };
  const sp = SPEAKERS[who];
  if (sp.art){ const side = sideO || sp.side; const arr = TALK[side] || (TALK[side] = []); const i = arr.indexOf(who); if (i >= 0) arr.splice(i,1); arr.unshift(who); if (arr.length > 2) arr.pop(); TALK.active = who; }
  else TALK.active = null;
  TALK.typed = 0; TALK.bump = 0.25;
  const nm = $('talkName');
  nm.textContent = sp.name; nm.style.display = sp.name ? '' : 'none'; nm.style.background = sp.color || '#fff';
  $('talkText').classList.toggle('narr', !sp.art);
}
function advanceTalk(){
  if (!TALK) return;
  const text = TALK.lines[TALK.i][1];
  if (TALK.typed < text.length){ TALK.typed = text.length; return; }
  TALK.i++;
  if (TALK.i >= TALK.lines.length){ const d = TALK.done; TALK = null; show('talkBox', false); d && d(); return; }
  applyLine();
}
$('talkBox').addEventListener('click', e => { if (e.target.id !== 'talkSkip') advanceTalk(); });
$('talkSkip').onclick = e => { e.stopPropagation(); if (!TALK) return; const d = TALK.done; TALK = null; show('talkBox', false); d && d(); };

function drawTalk(dt){
  const t = TALK; if (!t) return;
  const text = t.lines[t.i][1];
  const pt = Math.floor(t.typed); t.typed = Math.min(text.length, t.typed + dt*38); if (Math.floor(t.typed) > pt && Math.floor(t.typed) % 2 === 0 && text[Math.floor(t.typed)-1] !== ' ') SFX.play('blip', 0.04);
  const shown = text.slice(0, Math.floor(t.typed));
  if (t._shown !== shown){ t._shown = shown; $('talkText').innerHTML = withCi(shown.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))); }
  t.bump = Math.max(0, t.bump - dt);
}
function drawTalkChars(){
  const t = TALK; if (!t) return;
  for (const side of ['L','R']){
    const arr = t[side]; if (!arr) continue;
    for (let j = arr.length-1; j >= 0; j--){
      const who = arr[j], sp = SPEAKERS[who], act = t.active === who;
      const big = !!sp.big;
      const s = (big ? 4 : 6) - (j ? 1 : 0) - (PORTRAIT ? 1 : 0);
      const x = side === 'L' ? (j ? W*0.11 : W*0.27) : (j ? W*0.89 : W*0.73);
      const jump = act && t.bump > 0 ? Math.round(Math.sin((0.25-t.bump)/0.25*Math.PI)*3)*s : 0;
      ctx.save();
      ctx.translate(x, GROUND - 20 - jump);
      ctx.fillStyle = 'rgba(40,20,0,.25)'; ctx.fillRect(-s*12, jump-s, s*24, s*2);
      if (!act) ctx.filter = 'brightness(0.62) saturate(0.7)';
      const happy = !!(t.happy && t.happy[who]);
      blitChar(sp.art, 'i', Math.floor(((T + j) % IDLE_P)/(IDLE_P/NF)) % NF, side === 'R', s, happy, sp.vk);
      ctx.filter = 'none';
      if (who === 'granny' && side === 'R'){ ctx.fillStyle = '#3e6a22'; for (let i=0;i<3;i++) ctx.fillRect(-s*11, -s*(10+i*8), s*22, s*2); }
      ctx.restore();
    }
  }
}

// ---------- 전투 ----------
function unitStats(k){
  const d = UNITS[k], m = lvMul(k) * (SAVE.tree[k] && SAVE.tree[k].awake ? 1.25 : 1);
  return { hp: d.hp*m, atk: d.atk*m };
}
function heroStats(){ const m = lvMul('hero'); return { hp: HERO_BASE.hp*m*(1+eqVal('helm')), atk: HERO_BASE.atk*m*(1+eqVal('weapon')) }; }

function startBattle(si){
  hideAll(); mode = 'battle'; SFX.music('battle'); document.documentElement.classList.add('inbattle');
  const st = STAGES[si]; sceneTime = st.time;
  const hs = heroStats();
  const sunLv = SAVE.lv.sun || 1;
  G = {
    si, st, time:0, sun: 50 + (sunLv-1)*25, sunLv:0, sunBase: sunLv,
    allies:[], enemies:[], projs:[], fx:[], warns:[],
    hero:{ isHero:true, side:1, x:220, y:GROUND+14, hp:hs.hp, maxHp:hs.hp, atk:hs.atk, timer:0, a:0, dead:0, face:1, flash:0, walk:0, moving:false, seed:0, def:HERO_BASE },
    barn:{ isBuilding:true, x:80, y:GROUND-40, hp:1000, maxHp:1000, flash:0 },
    nest:{ isBuilding:true, x:WORLD-90, y:GROUND-40, hp:st.nestHp, maxHp:st.nestHp, flash:0 },
    cds:{}, skill:{ water:0, compost:0 }, spawnT:2.5, rage:false, camX:0, shake:0, kills:0,
    boss:null, bossSpawned:false, bossDead:false, state:'play', lostUnits:0, rare:{ shiny:0, legend:0 }, notices:[], items:[],
  };
  UNIT_ORDER.forEach(k => G.cds[k] = 0);
  const ecls = [...new Set(Object.keys(st.pool).map(k => CLS_OF[k]).filter(Boolean))].map(c => CLS[c].name).join(' · ');
  G.banner = { text: `${si+1}. ${st.title}`, sub: st.goal ? `목표: ${st.goal.desc}` : `${CHAPTERS[st.ch].name}  |  적: ${ecls}`, t:0, dur: st.goal ? 3.2 : 2.6 };
  initGoal();
  buildCards();
  show('hud', true);
}
const sunMax = () => 100 + G.sunLv*60 + (G.sunBase-1)*20;
const sunRegen = () => 3 + G.sunLv*2 + (G.sunBase-1)*1;
const waterCd = () => 13 - (SAVE.lv.water-1)*1;
const waterHeal = () => 0.35 + (SAVE.lv.water-1)*0.07;
const compostCd = () => 15;
// 회복·폭탄도 햇빛을 씀 (소환과 같은 주머니)
const WATER_SUN = 30, COMPOST_SUN = 35;
function paySun(n){ if (G.sun < n){ text(G.hero.x, GROUND - 130, '햇빛 부족!', '#ffb0a0', 20); SFX.play('click'); return false; } G.sun -= n; return true; }
const compostDmg = () => 90 * (1 + 0.3*(SAVE.lv.compost-1));

function buildCards(){
  const el = $('cards'); el.innerHTML = '';
  G.party = partyFor(G.si);
  G.party.forEach((k, i) => {
    if (k === 'ban'){ const b = document.createElement('button'); b.className = 'card locked banned'; b.innerHTML = '<b class="ban">🚫</b><span class="nm">출전 제한</span>'; el.appendChild(b); return; }
    const d = UNITS[k], locked = !unitAvail(k);
    const b = document.createElement('button'); b.className = 'card' + (locked?' locked':'');
    b.dataset.k = k;
    if (!locked){
      b.appendChild(iconCanvas(d.art, PORTRAIT ? 54 : 56, CARD_BG[k]));
      const info = document.createElement('div'); info.className = 'cinfo';
      info.innerHTML = `<span class="cname">${d.name}</span><span class="ccost"><i class="sunico"></i>${unitCost(k)}</span>`;
      b.appendChild(info);
      const ky = document.createElement('span'); ky.className = 'ckey'; ky.textContent = i+1; b.appendChild(ky);
      const cn = document.createElement('span'); cn.className = 'ccnt'; b.appendChild(cn);
      const cc = document.createElement('span'); cc.className = 'ccls ci-' + CLS_OF[k]; b.appendChild(cc);
      const cdv = document.createElement('div'); cdv.className = 'cd'; b.appendChild(cdv);
      b.onclick = () => { if (lpBlock()) return; spawnAlly(k); };
      attachTip(b, () => unitTip(k));
    } else {
      b.innerHTML = '<span class="lock">🔒</span>';
      b.disabled = true;
    }
    el.appendChild(b);
  });
  for (const k of ['water','compost','sun']){
    const holder = $('sk_'+k).querySelector('.sic'); holder.innerHTML = ''; holder.appendChild(iconCanvas(k, 40, false));
  }
}

function newUnit(side, k, def, x){
  const isA = side === 1;
  const st = isA && UNITS[k] ? unitStats(k) : isA ? { hp: def.hp, atk: def.atk } : { hp: def.hp*G.st.mult, atk: def.atk*G.st.mult };
  return { side, kind:k, def, x, y: GROUND + rand(-2,28), hp:st.hp, maxHp:st.hp, atk:st.atk, timer:0.3, a:0, hitDone:false, flash:0, walk:rand(0,6), moving:false, seed:rand(0,10), buff:false, rj: rand(0,16), born:0 };
}
function spawnAlly(k){
  if (!G || G.state !== 'play' || !unitAvail(k)) return;
  const d = UNITS[k], cost = unitCost(k);
  if (G.sun < cost || G.cds[k] > 0) return;
  G.sun -= cost; G.cds[k] = unitCd(k);
  const u = newUnit(1, k, d, G.barn.x + 50);
  const tr = treeOf(k);
  u.tr = tr.trait; u.awake = tr.awake; u.bornT = G.time;
  if (u.tr === 'A' && k === 'potato') u.taunt = true;
  if (u.tr === 'A' && k === 'sprout') for (let i=0;i<4;i++) fx({ type:'puff', x:u.x + rand(-14,14), y:u.y - rand(10,40), dur:0.6, col:'#a8e070' });
  if (u.tr === 'B' && k === 'potato') u.thorns = true;
  if (u.tr === 'B' && k === 'carrot'){ u.dash = 3; u.firstHit = true; }
  // 운 좋으면 특별한 친구! (각성하면 확률 2배)
  const r = Math.random(), lm = u.awake ? 2 : 1;
  const vk = r < VARIANTS.legend.chance*lm ? 'legend' : r < (VARIANTS.legend.chance + VARIANTS.shiny.chance)*lm ? 'shiny' : null;
  if (vk){
    const v = VARIANTS[vk];
    u.var = vk; u.hp *= v.mul; u.maxHp *= v.mul; u.atk *= v.mul;
    G.rare[vk]++;
    if (!SAVE.dex.r[k + '_' + vk]){ SAVE.dex.r[k + '_' + vk] = 1; persist(); }
    G.notices.push({ vk, text:`${v.name} ${d.name} 등장!`, sub:`힘 ×${v.mul}`, t:0, dur: vk === 'legend' ? 2.2 : 1.8 });
    setTimeout(() => tipOnce('rare', { title:'레어 · 유니크', target: () => worldRect(u.x - 40, u.y - 100, 80, 106), body:'가끔 반짝이는 <b>레어 ★</b>나 <b>유니크 ◆</b> 채소가 나와요.<br>보통보다 훨씬 강해요! 만난 친구는 <b>도감</b>에 기록돼요.' }), 1900);
    SFX.play(vk === 'legend' ? 'win' : 'up');
    if (vk === 'legend') G.shake = 6;
  }
  G.allies.push(u);
  fx({ type:'summon', x:u.x, y:u.y, dur:0.5 }); SFX.play('summon', 0.03);
}
function spawnEnemy(k, x){
  const d = ENEMIES[k];
  if (!SAVE.dex.e[k]){ SAVE.dex.e[k] = 1; persist(); }
  const u = newUnit(-1, k, d, x ?? G.nest.x - 50);
  if (!d.boss && CLS_OF && CLS_OF[k] && G.si >= 2 && !tipsSeen().cls) setTimeout(() => { const c = CLS_OF[k]; tipOnce('cls', { title:'병과 상성', target: () => G.enemies.includes(u) ? worldRect(u.x - 36, u.y - 90, 72, 96) : null,
    body:`적과 친구 모두 병과가 있어요. 화살표 쪽에 <b>강해요 (×1.5)</b><br><span style="font-size:20px">${ci('inf')} → ${ci('rng')} → ${ci('mag')} → ${ci('arm')} → ${ci('inf')}</span><br>칼 → 화살 → 마법봉 → 방패 → 칼<br>이 적은 ${ci(c)} — 체력바 옆 마크를 보고 골라 부르세요.` }); }, 400);
  if (d.boss){ u.boss = k; u.bt = 6; u.y = GROUND + 14; G.boss = u; }
  G.enemies.push(u);
  return u;
}
// ---------- 대공세: 일반 스테이지에서 둥지 체력이 절반 아래로 떨어지면 한 번 ----------
function startSurge(){
  const st = G.st, n = 5;
  G.surged = true; G.shake = 6; SFX.play('boom');
  G.banner = { text:'대공세!', sub:'왕관 쓴 정예 적이 몰려와요!', t:0, dur:2.2 };
  setTimeout(() => tipOnce('surge', { title:'대공세!', target: TG.nestHud, body:'둥지가 위험해지면 적이 한꺼번에 몰려와요.<br>왕관을 쓴 <b>정예</b>는 단단하지만,<br>잡으면 햇빛을 아주 많이 줘요. 폭탄을 아껴 두세요!' }), 2300);
  G.surgeQ = [];
  for (let i = 0; i < n; i++) G.surgeQ.push({ t: i*0.35, k: pickWeighted(st.pool) });
  // 정예: 무리 중 가장 단단한 종류 (체력 2.2배, 공격 1.3배, 더 크게, 잡으면 햇빛 듬뿍)
  const cand = Object.keys(st.pool).filter(k => !HEAVY[k]);   // 원래 단단한 달팽이·풍뎅이는 정예에서 뺌
  const ek = (cand.length ? cand : Object.keys(st.pool)).sort((a,b) => ENEMIES[b].hp - ENEMIES[a].hp)[0];
  G.surgeQ.push({ t: n*0.35 + 0.2, k: ek, elite: true, hm: 2.2, am: 1.3 });
}
function stepSurge(dt){
  if (!G.surgeQ || !G.surgeQ.length) return;
  for (const q of G.surgeQ) q.t -= dt;
  while (G.surgeQ.length && G.surgeQ[0].t <= 0){
    const q = G.surgeQ.shift(), e = spawnEnemy(q.k, G.nest.x - 50 + rand(-10, 10));
    if (q.elite){ e.elite = true; e.var = 'shiny'; e.hp = e.maxHp = e.maxHp*q.hm; e.atk *= q.am; }
  }
}
// 단단한 적(달팽이·풍뎅이)은 초반엔 드물게, 시간이 지날수록 원래 비율로
const HEAVY = { snail:1, beetle:1 };
function rampPool(pool, prog){ const o = {}; for (const k in pool) o[k] = HEAVY[k] ? pool[k]*(0.15 + 0.85*prog) : pool[k]; return o; }
function pickWeighted(pool){ const ks = Object.keys(pool); let tot = 0; ks.forEach(k => tot += pool[k]); let r = Math.random()*tot; for (const k of ks){ r -= pool[k]; if (r <= 0) return k; } return ks[0]; }
function fx(o){ o.t = 0; G.fx.push(o); return o; }
function text(x,y,s,color,size=20){ fx({ type:'text', x, y, s, color, size, dur:1.4 }); }

function alliesAndHero(){ return G.hero.dead > 0 ? G.allies : G.allies.concat([G.hero]); }
function foesOf(side){ return side === 1 ? G.enemies.filter(e => !e.hidden) : alliesAndHero(); }
function findTarget(u, range){
  const side = u.side; let best = null, bd = 1e9;
  if (side === -1){ // 도발한 감자를 먼저 노림
    for (const f of G.allies){ if (!f.taunt) continue; const d = (f.x - u.x)*side; if (d >= -12 && d <= range + 60 && d < bd){ bd = d; best = f; } }
    if (best) return best;
  }
  for (const f of foesOf(side)){
    const d = (f.x - u.x)*side;
    const r = 15*((f.def && f.def.scale) || 1) * (f.boss ? 2.2 : 1);
    if (d >= -12 && d <= range + r && d < bd){ bd = d; best = f; }
  }
  const b = side === 1 ? G.nest : G.barn;
  const db = (b.x - u.x)*side;
  if (db <= range + 60 && db < bd) best = b;
  return best;
}
function heroTarget(){
  const h = G.hero; let best = null, bd = 1e9;
  for (const e of G.enemies){ if (e.hidden) continue; const d = Math.abs(e.x - h.x); if (d <= HERO_BASE.range + 14 && d < bd){ bd = d; best = e; } }
  if (!best && G.nest.x - h.x <= HERO_BASE.range + 60) best = G.nest;
  return best;
}
// ---------- 스테이지 목표 변형: 수확·호위·버티기·제한 ----------
const GOAL_NAME = { harvest:'수확', escort:'호위', survive:'버티기', limit:'제한' };
const CART_DEF = { name:'재료 수레', art:'cart', hp:950, atk:0, range:0, speed:24, rate:99, scale:1, ad:0.3 };
const goalShield = () => { const g = G.st.goal; return !!g && g.type !== 'limit'; };
function nestShielded(){ return (G.st.boss && G.bossSpawned && !G.bossDead) || goalShield(); }
function initGoal(){
  const g = G.st.goal; G.goal = g || null; G.goalN = 0; G.items = []; G.itemsMade = 0; G.cart = null;
  if (!g) return;
  if (g.type === 'escort'){
    const u = newUnit(1, 'cart', CART_DEF, G.barn.x + 90);
    u.isCart = true; u.hp = u.maxHp = CART_DEF.hp * (1 + G.si*0.05); u.cartGoods = g.goods || 'potato';
    G.allies.push(u); G.cart = u;
  }
}
function goalProg(){
  const g = G.goal; if (!g) return 0;
  if (g.type === 'harvest') return G.goalN / g.n;
  if (g.type === 'survive') return Math.min(1, G.time / g.t);
  if (g.type === 'escort' && G.cart) return clamp((G.cart.x - G.barn.x - 90) / (G.nest.x - 150 - G.barn.x - 90), 0, 1);
  return 0;
}
function stepGoal(dt){
  const g = G.goal; if (!g || G.state !== 'play') return;
  if (g.type === 'harvest'){
    // 시간차로 하나씩 떨어짐 + 1.2초 동안 붙어 있어야 주움 (그냥 뛰어가서 줍기 방지)
    G.itemsMade = G.itemsMade || 0;
    while (G.items.length < 2 && G.itemsMade < g.n && G.time >= 8 + G.itemsMade*14){   // 앞쪽으로 갈수록 멀리 떨어짐
      const i = G.itemsMade++, span = G.nest.x - 260 - (G.barn.x + 260);
      G.items.push({ x: G.barn.x + 260 + span*(i + 0.3 + Math.random()*0.5)/g.n, t: Math.random()*6, p: 0 });
      text(G.barn.x + 260 + span*(i + 0.55)/g.n, GROUND - 120, `${g.item}!`, '#fff2b0', 18);
    }
    const h = G.hero;
    for (const it of G.items){ it.t += dt; const near = h.dead <= 0 && Math.abs(it.x - h.x) < 34; it.p = near ? it.p + dt : Math.max(0, it.p - dt*0.5); }
    for (const it of G.items.slice()) if (it.p >= 1.2){
      G.items.splice(G.items.indexOf(it), 1); G.goalN++; SFX.play('coin');
      text(it.x, GROUND - 90, `${g.item} ${G.goalN}/${g.n}`, '#c8ff8a', 20);
    }
    if (G.goalN >= g.n) endBattle(true);
  } else if (g.type === 'survive'){
    if (G.time >= g.t) endBattle(true);
  } else if (g.type === 'escort'){
    if (!G.cart || G.cart.hp <= 0){ text(G.barn.x + 200, GROUND - 140, '수레가 부서졌어요…', '#ffb0a0', 22); endBattle(false); }
    else if (G.cart.x >= G.nest.x - 150) endBattle(true);
  }
  if (!G.surged && goalProg() >= 0.5) startSurge();
}
// 수확 재료 위치 알려 주기: 화면 안이면 위에 통통 튀는 화살표, 밖이면 가장자리 화살표 + 거리
function drawItemArrows(camX){
  if (!G.goal || G.goal.type !== 'harvest' || !G.items.length || G.state !== 'play') return;
  const bob = Math.sin(T*7)*6, topY = PORTRAIT ? 290 : 150;
  ctx.save(); ctx.lineJoin = 'round';
  const tri = (x, y, dir) => {   // dir: 0=아래, 1=오른쪽, -1=왼쪽
    ctx.beginPath();
    if (dir === 0){ ctx.moveTo(x - 14, y - 16); ctx.lineTo(x + 14, y - 16); ctx.lineTo(x, y); }
    else { ctx.moveTo(x, y - 14); ctx.lineTo(x, y + 14); ctx.lineTo(x + 18*dir, y); }
    ctx.closePath(); ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#2a1c14'; ctx.lineWidth = 4; ctx.stroke(); ctx.fill();
  };
  for (const it of G.items){
    const x = it.x - camX;
    if (x > 20 && x < W - 20){
      const y = GROUND - 44 - Math.abs(Math.sin(it.t*3))*8 + bob;
      tri(x, y, 0);
      // 바닥 동그라미
      ctx.globalAlpha = 0.45 + Math.sin(T*6)*0.2; ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, GROUND + 6, 30, 8, 0, 0, Math.PI*2); ctx.stroke(); ctx.globalAlpha = 1;
    } else {
      const dir = x < 0 ? -1 : 1, ex = dir > 0 ? W - 30 + bob*0.5 : 30 - bob*0.5, dist = Math.round(Math.abs(it.x - G.hero.x) / 10);
      ctx.fillStyle = 'rgba(42,28,20,.75)'; ctx.beginPath(); ctx.roundRect(dir > 0 ? W - 104 : 8, topY - 22, 96, 44, 10); ctx.fill();
      tri(ex, topY, dir);
      ctx.font = `bold 14px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff6e0';
      ctx.fillText(G.goal.item, dir > 0 ? W - 64 : 64, topY - 3); ctx.fillStyle = '#ffe066'; ctx.fillText(`${dist}m`, dir > 0 ? W - 64 : 64, topY + 14);
    }
  }
  ctx.restore();
}
function drawGoalItems(camX){
  if (!G.goal || G.goal.type !== 'harvest') return;
  for (const it of G.items){
    const x = snap(it.x - camX), y = snap(GROUND - 6 - Math.abs(Math.sin(it.t*3))*8);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x - 12, GROUND - 2, 24, 4);
    ctx.fillStyle = '#2a1c14'; ctx.fillRect(x - 11, y - 20, 22, 20);
    ctx.fillStyle = G.goal.col || '#d8a460'; ctx.fillRect(x - 8, y - 17, 16, 15);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x - 6, y - 15, 4, 4);
    ctx.fillStyle = '#5cb84a'; ctx.fillRect(x - 2, y - 26, 4, 7); ctx.fillRect(x - 7, y - 28, 6, 4); ctx.fillRect(x + 1, y - 28, 6, 4);
    if (Math.sin(it.t*6) > 0.6){ ctx.fillStyle = '#fff6a0'; ctx.fillRect(x + 10, y - 24, 3, 3); }
    if (it.p > 0){ ctx.fillStyle = '#2a1c14'; ctx.fillRect(x - 14, y - 38, 28, 6); ctx.fillStyle = '#c8ff8a'; ctx.fillRect(x - 13, y - 37, Math.round(26*Math.min(1, it.p/1.2)), 4); }
  }
}
function damage(t, d, src){
  if (t.hidden) return;
  if (t === G.nest){
    if (nestShielded()){ if (Math.random() < 0.15) fx({ type:'spark', x:t.x - 60, y:GROUND - 60 - rand(0,60), dur:0.25, col:'#c8a0ff' }); return; }
    if (G.st.boss && !G.bossDead){ t.hp = Math.max(1, t.hp - d); if (!G.bossSpawned && t.hp <= t.maxHp*G.st.bossAt) summonBoss(); t.flash = 0.1; return; }
  }
  if (t.isHero){
    if (Math.random() < eqVal('shield')){ fx({ type:'num', x:t.x, y:t.y - 70, s:'막기!', dur:0.6, col:'#bfe8ff' }); return; }
    d *= 1 - eqVal('armor');
  }
  if (t.dizzy > 0) d *= 1.5;
  const cm = CURSRC && CURSRC.side !== t.side ? clsMul(CURSRC, t) : 1;
  d *= cm;
  if (CURSRC && CURSRC.def && CURSRC.def.drain && CURSRC.hp > 0) CURSRC.hp = Math.min(CURSRC.maxHp, CURSRC.hp + d*CURSRC.def.drain);
  t.hp -= d; t.flash = 0.1;
  if (t.thorns && CURSRC && CURSRC.side !== t.side && !CURSRC.isBuilding){ CURSRC.hp -= d*0.25; CURSRC.flash = 0.1;
    if (!t.spT || G.time - t.spT > 0.4){ t.spT = G.time; fx({ type:'spikes', x:t.x + 16*t.side, y:t.y - 30, dur:0.35, side:t.side }); } }
  if (!t.isBuilding){
    fx({ type:'num', x:t.x + rand(-6,6), y:t.y - 56*(t.def?.scale||1) - (t.boss?70:0), s:Math.round(d) + (cm > 1 ? '!' : ''), dur:0.7, big: cm > 1,
      col: cm > 1 ? '#ffb020' : cm < 1 ? '#b8b8c0' : t.side===1 ? '#ffb0a0' : '#fff' });
  }
}
let CURSRC = null;
function hit(t, dmg, splash, side, kb){
  SFX.play(kb ? 'heavy' : 'hit', kb ? 0.1 : 0.06);
  if (splash > 0){
    for (const f of foesOf(side)) if (Math.abs(f.x - t.x) <= splash){ damage(f, dmg); if (kb && !f.boss && !f.isHero) f.x += side*kb; }
    if (t.isBuilding) damage(t, dmg);
    fx({ type:'ring', x:t.x, y:(t.isBuilding?GROUND:t.y)-6, r:splash, dur:0.35, col: side===1 ? '#d8b0ff' : '#a8d860' });
  } else if (!t.dummy) damage(t, dmg);
  const sy = t.isBuilding ? GROUND - 50 - rand(0,50) : t.y - 32*(t.def?.scale||1) - (t.boss?50:0);
  fx({ type:'spark', x:(t.isBuilding ? t.x - 50*side : t.x) + rand(-6,6), y:sy, dur:0.25, col: side===1 ? '#fff6a0' : '#ffb0a0' });
}

function summonBoss(){
  if (!G || !G.st.boss || G.bossSpawned) return;
  G.bossSpawned = true; SFX.play('boss'); SFX.music('boss');
  G.banner = { text: ENEMIES[G.st.boss].name, sub:'보스 등장!', t:0, dur:2.4, boss:true };
  setTimeout(() => tipOnce('boss', { title:'보스 등장!', target: TG.nestHud, body:'보스가 있는 동안 둥지는 <b>방벽</b>에 막혀요.<br>보스를 먼저 쓰러뜨려요!<br>바닥에 <b>빨간 표시</b>가 뜨면 곧 공격이 떨어질 자리예요.' }), 2500);
  const b = spawnEnemy(G.st.boss, G.nest.x - 70);
  G.shake = 10;
    fx({ type:'dirt', x:b.x, y:GROUND, dur:0.8 });
}

function startAttack(u){ u.a = 0.001; u.hitDone = false; }
function doHit(u){
  const d = u.def;
  const t = u.isHero ? heroTarget() : findTarget(u, d.range + (d.proj ? 0 : (u.rj||0)) + 6);
  if (!t) return;
  let atk = u.atk * (u.buff ? 1.4 : 1);
  const k = u.kind, tr = u.side === 1 ? u.tr : null;
  let splash = d.splash || 0;
  if (tr === 'A' && (k === 'pumpkin' || k === 'onion')) splash *= 1.5;
  if (tr === 'B' && k === 'sprout'){ u.hits = (u.hits||0) + 1; if (u.hits % 3 === 0){ atk *= 2; text(t.x, t.y - 70, '완두 검술!', '#c8f08a', 15); fx({ type:'slash', x:t.x, y:t.y - 34, dur:0.3, col:'#c8f08a', side:u.side }); } }
  if (u.firstHit){ u.firstHit = false; atk *= 2; text(t.x, t.y - 70, '돌진!', '#ffb060', 15); }
  if (k === 'spinach' && u.side === 1){   // 때릴수록 힘 +10%씩
    const mx = tr === 'A' ? 8 : 5, before = u.pw || 0;
    u.pw = Math.min(mx, before + (tr === 'B' ? 2 : 1));
    atk *= 1 + 0.1*u.pw;
    if (u.pw === mx && before < mx) text(u.x, u.y - 80, '힘 최대!', '#8ef07a', 15);
  }
  if (d.proj){
    const sy = u.y - 38*(d.scale||1)*SC - (u.boss?50:0) - (u.kind==='magpie'?30:0);
    SFX.play(d.proj === 'orb' ? 'magic' : 'shoot', 0.08);
    let targets = [t];
    if (tr === 'A' && k === 'corn'){
      targets = foesOf(u.side).filter(f => { const dd = (f.x - u.x)*u.side; return dd >= -12 && dd <= d.range + 20; }).sort((a,b) => Math.abs(a.x-u.x) - Math.abs(b.x-u.x)).slice(0,3);
      if (!targets.length) targets = [t];
      atk *= 0.7;
    }
    for (const tg of targets) G.projs.push({ kind:d.proj, sx:u.x + 14*u.side, sy, target:tg, tx:tg.x, ty:(tg.isBuilding?GROUND-50:tg.y-20), t:0, dur:clamp(Math.abs(tg.x-u.x)/380,0.25,0.7), dmg:atk, splash, side:u.side, src:u,
      slow: (tr === 'B' && k === 'corn') || k === 'cucumber' ? (k === 'cucumber' && tr === 'B' ? 4 : 2) : 0, slowHard: k === 'cucumber' && tr === 'B', butter: tr === 'B' && k === 'corn',
      dot: tr === 'B' && k === 'onion' ? atk*0.3 : 0 });
    if (k === 'cucumber' && tr === 'A' && !t.isBuilding){
      const behind = foesOf(u.side).filter(f => f !== t && !f.isBuilding && (f.x - t.x)*u.side >= 0 && (f.x - t.x)*u.side <= 90).sort((a,b) => Math.abs(a.x-t.x) - Math.abs(b.x-t.x))[0];
      if (behind) G.projs.push({ kind:d.proj, sx:u.x + 14*u.side, sy, target:behind, tx:behind.x, ty:behind.y-20, t:0, dur:clamp(Math.abs(behind.x-u.x)/380,0.25,0.75), dmg:atk*0.7, splash:0, side:u.side, src:u, slow:2 });
    }
  } else {
    CURSRC = u;
    hit(t, atk, splash, u.side, d.shake || u.boss ? 12 : 0);
    CURSRC = null;
    if (tr === 'A' && k === 'pumpkin'){ for (const f of foesOf(u.side)) if (!f.boss && Math.abs(f.x - t.x) <= splash) f.stun = 0.8; fx({ type:'quake', x:t.x, r:splash, dur:0.5 }); G.shake = Math.max(G.shake, 7); }
    if (tr === 'A' && k === 'carrot' && !t.isBuilding){
      const behind = foesOf(u.side).filter(f => f !== t && (f.x - t.x)*u.side >= 0 && (f.x - t.x)*u.side <= 60).sort((a,b) => Math.abs(a.x-t.x) - Math.abs(b.x-t.x))[0];
      if (behind){ damage(behind, atk*0.8); fx({ type:'spark', x:behind.x, y:behind.y - 30, dur:0.25, col:'#ffb060' }); }
    }
    if (d.shake) G.shake = Math.max(G.shake, d.shake);
    if (u.boss) G.shake = Math.max(G.shake, 4);
  }
}

function stepUnit(u, dt){
  const d = u.def;
  u.flash -= dt;
  if (u.isCart){
    // 앞에 적이 있거나, 지켜줄 아군이 앞에 없으면 멈춤 (혼자 돌진 금지)
    // 호위: 보리가 수레 곁(앞뒤 150px 안)에 있어야 움직임
    const guard = G.hero.dead <= 0 && Math.abs(G.hero.x - u.x) <= 150;
    const foe = G.enemies.some(f => f.hp > 0 && !f.hidden && f.x > u.x - 10 && f.x - u.x < 80);
    const block = !guard || foe;
    u.waitMsg = (u.waitMsg || 0) - dt;
    if (!guard && !foe && u.waitMsg <= 0){ u.waitMsg = 4; text(u.x, u.y - 96, '보리가 곁에 있어야 움직여요!', '#fff2b0', 16); }
    u.moving = !block; if (!block) u.x += d.speed * dt; u.w = (u.w||0) + (block ? 0 : dt*6);
    return;
  }
  if (u.dotT > 0){ u.dotT -= dt; u.hp -= u.dotDps*dt; if (Math.random() < dt*4) fx({ type:'puff', x:u.x + rand(-8,8), y:u.y - 30, dur:0.5, col:'#c8a0ff' }); }
  if (u.slowT > 0) u.slowT -= dt;
  if (u.dash > 0){ u.dash -= dt; if (Math.random() < dt*14) fx({ type:'puff', x:u.x - 10*u.side, y:u.y - 4, dur:0.5 }); }
  if (u.taunt){ u.tauntT = (u.tauntT ?? 1) - dt;   // 감자 도발: 6초마다 방패 쾅 + 외침
    if (u.tauntT <= 0 && foesOf(u.side).some(f => !f.isBuilding && Math.abs(f.x - u.x) < 160)){
      u.tauntT = 6; u.a = 0.001; u.hitDone = true;
      fx({ type:'ring', x:u.x, y:u.y - 6, r:150, dur:0.5, col:'#ff5a4a' }); text(u.x, u.y - 80, '덤벼!', '#ff8a7a', 16); SFX.play('heavy', 0.06);
    } }
  if (u.dizzy > 0) u.dizzy -= dt;
  if (u.stun > 0){ u.stun -= dt; u.moving = false; return; }
  if (u.boss && bossAI(u, dt)) return;
  if (u.a > 0){
    u.a += dt / d.ad;
    if (!u.hitDone && u.a >= 0.5){ u.hitDone = true; doHit(u); }
    if (u.a >= 1) u.a = 0;
    u.moving = false; return;
  }
  u.timer -= dt;
  const t = findTarget(u, d.range + (d.proj ? 0 : u.rj));
  if (t && d.hop && !u.hopped && !t.isBuilding && !t.isHero){   // 개구리: 앞줄을 한 번 뛰어넘어 뒷줄로
    u.hopped = true; u.x += u.side * 80; u.hopT = 0.35;
    fx({ type:'dirt', x:u.x, y:GROUND, dur:0.5 }); text(u.x, u.y - 70, '폴짝!', '#9ef07a', 15);
    return;
  }
  if (t){ u.moving = false; if (u.timer <= 0){ u.timer = d.rate; startAttack(u); } }
  else { const sp = d.speed * (u.slowT > 0 ? (u.slowHard ? 0.35 : 0.55) : 1) * (u.dash > 0 ? 2 : 1); u.moving = true; u.x += u.side * sp * dt; u.walk += dt * (6 + sp*0.06); }
}

function bossAI(u, dt){
  u.bt -= dt;
  const m = G.st.mult;
  if (u.boss === 'mole'){
    if (u.digging){
      u.digT += dt; u.x = lerp(u.digFrom, u.digTo, Math.min(1, u.digT/1.4));
      if (Math.random() < 0.5) fx({ type:'puff', x:u.x + rand(-14,14), y:GROUND+6, dur:0.5, col:'#9a7148' });
      if (u.digT >= 1.4){
        u.digging = false; u.hidden = false; G.shake = 9;
        fx({ type:'dirt', x:u.x, y:GROUND, dur:0.8 });
        for (const f of alliesAndHero()) if (Math.abs(f.x - u.x) < 85) damage(f, 50*m);
        text(u.x, GROUND - 150, '땅굴 습격!', '#ffcf6a', 22);
        u.bt = 9;
        // 튀어나온 직후 2초 기절: 받는 피해 +50% — 공략 타이밍
        u.stun = 2; u.dizzy = 2; u.a = 0;
        setTimeout(() => { if (G && u.hp > 0) text(u.x, GROUND - 190, '어질어질! 지금이 기회!', '#fff07a', 20); }, 350);
      }
      return true;
    }
    if (u.bt <= 0 && u.a === 0){
      const front = alliesAndHero().reduce((mx, a) => Math.max(mx, a.x), G.barn.x + 150);
      u.digging = true; u.hidden = true; u.digT = 0; u.digFrom = u.x; u.digTo = clamp(front + 20, G.barn.x + 160, G.nest.x - 80);
      fx({ type:'dirt', x:u.x, y:GROUND, dur:0.6 });
      return true;
    }
  } else if (u.boss === 'crow'){
    if (u.bt <= 0){
      u.bt = 10;
      for (let i=0;i<3;i++) spawnEnemy('magpie', u.x + 20 + i*24);
      text(u.x, GROUND - 160, '얘들아, 덤벼라!', '#d8c8ff', 22);
    }
  } else if (u.boss === 'bwpumpkin'){
    if (u.bt <= 0){
      u.bt = 8;
      const front = alliesAndHero().reduce((mx, a) => Math.max(mx, a.x), G.barn.x + 150);
      const tx = clamp(front, G.barn.x + 120, u.x - 20);
      G.warns.push({ x:tx, r:85, t:0, dur:1.2, dmg:50*m });
      text(u.x, GROUND - 170, '호박 내려찍기!', '#ffb070', 22);
    }
  } else if (u.boss === 'bwonion'){
    if (u.bt <= 0){
      u.bt = 9;
      const tgs = alliesAndHero().slice().sort(() => Math.random() - 0.5).slice(0, 3);
      if (!tgs.length) tgs.push(G.hero);
      for (const tg of tgs) G.warns.push({ x:clamp(tg.x + rand(-20,20), G.barn.x + 100, G.nest.x - 100), r:55, t:-rand(0,0.4), dur:1.2, dmg:38*m });
      text(u.x, GROUND - 170, '눈물 소나기!', '#c8a8ff', 22);
    }
    if (!u.summoned && u.hp < u.maxHp*0.5){
      u.summoned = true;
      for (let i=0;i<3;i++) spawnEnemy('magpie', u.x + 20 + i*20);
      spawnEnemy('beetle', u.x + 40);
      text(u.x, GROUND - 200, '흐흑… 다들 나와라…', '#c8a8ff', 22);
    }
  } else if (u.boss === 'frogcap'){   // 개굴 선장: 혀로 맨 앞 친구를 끌어와 한 방, 체력 절반에 졸병 호출
    if (u.bt <= 0){
      u.bt = 8;
      const tg = G.allies.filter(a => !a.isBuilding && Math.abs(a.x - u.x) < 340).sort((a,b) => b.x - a.x)[0];
      if (tg){
        text(u.x, GROUND - 170, '혀 낚시!', '#ff8aa0', 22);
        fx({ type:'tongue', x:u.x, x2:tg.x, y:u.y - 50, dur:0.4 });
        tg.x = u.x - 40; tg.stun = 0.6; damage(tg, 60*m);
      }
    }
    if (!u.summoned && u.hp < u.maxHp*0.5){
      u.summoned = true;
      for (let i=0;i<3;i++) spawnEnemy('frog', u.x + 20 + i*24);
      text(u.x, GROUND - 200, '얘들아, 뛰어라!', '#9ef07a', 22);
    }
  } else if (u.boss === 'bwcucumber'){   // 세뇌된 쿨이: 얼음 화살비 (맞으면 크게 느려짐), 체력 절반에 소금쟁이 호출
    if (u.bt <= 0){
      u.bt = 8;
      const tgs = alliesAndHero().slice().sort(() => Math.random() - 0.5).slice(0, 4);
      if (!tgs.length) tgs.push(G.hero);
      for (const tg of tgs) G.warns.push({ x:clamp(tg.x + rand(-20,20), G.barn.x + 100, G.nest.x - 100), r:50, t:-rand(0,0.5), dur:1.2, dmg:32*m, slow:3, ice:true });
      text(u.x, GROUND - 170, '얼음 화살비!', '#a8ecff', 22);
    }
    if (!u.summoned && u.hp < u.maxHp*0.5){
      u.summoned = true;
      for (let i=0;i<3;i++) spawnEnemy('strider', u.x + 20 + i*24);
      text(u.x, GROUND - 200, '…차가워… 아무것도… 안 느껴져…', '#a8ecff', 20);
    }
  } else if (u.boss === 'weedking'){
    if (u.bt <= 0){
      u.bt = 8.5;
      const tg = G.hero.dead > 0 ? (G.allies[0] || G.hero) : G.hero;
      const tx = clamp(tg.x, G.barn.x + 120, G.nest.x - 100);
      G.warns.push({ x:tx, r:65, t:0, dur:1.2, dmg:55*m });
      text(u.x, GROUND - 190, '가시뿌리!', '#ff8a7a', 22);
    }
    if (!u.summoned && u.hp < u.maxHp*0.5){
      u.summoned = true;
      for (let i=0;i<4;i++) spawnEnemy('aphid', u.x + 30 + i*14);
      spawnEnemy('beetle', u.x + 40);
      text(u.x, GROUND - 210, '나와라, 내 부하들!', '#ff8a7a', 24);
    }
  }
  return false;
}

function useWater(){
  if (!G || G.state !== 'play' || G.skill.water > 0 || G.hero.dead > 0) return;
  if (!paySun(WATER_SUN)) return;
  G.skill.water = waterCd();
  const h = G.hero;
  for (const a of G.allies) if (Math.abs(a.x - h.x) <= HERO_BASE.aura){ a.hp = Math.min(a.maxHp, a.hp + a.maxHp*waterHeal()); fx({ type:'heal', x:a.x, y:a.y, dur:0.9 }); }
  h.hp = Math.min(h.maxHp, h.hp + h.maxHp*0.2); fx({ type:'heal', x:h.x, y:h.y, dur:0.9 });
  fx({ type:'rain', x:h.x, dur:1.0 }); SFX.play('heal');
  text(h.x, GROUND - 130, '물뿌리개! 회복', '#9ef07a', 22);
}
function useCompost(){
  if (!G || G.state !== 'play' || G.skill.compost > 0 || G.hero.dead > 0) return;
  if (!paySun(COMPOST_SUN)) return;
  G.skill.compost = compostCd();
  const h = G.hero, tx = h.x + 160*h.face;
  text(h.x + 60*h.face, GROUND - 130, '퇴비 폭탄!', '#e8b070', 22);
  G.projs.push({ kind:'bomb', sx:h.x, sy:h.y - 50, tx, ty:GROUND, t:0, dur:0.55, target:{ x:tx, y:GROUND, dummy:true, hp:1 }, fixed:true, dmg:compostDmg(), splash:0, side:1, bomb:true });
}
function upgradeSun(){
  if (!G || G.state !== 'play' || G.sunLv >= SUN_UP_COST.length) return;
  if (G.goal && G.goal.nosun){ text(G.hero.x, GROUND - 130, '여기서는 햇빛+ 금지!', '#ffb0a0', 20); SFX.play('click'); return; }
  const c = SUN_UP_COST[G.sunLv]; if (G.sun < c) return;
  G.sun -= c; G.sunLv++; SFX.play('up');
  text(G.hero.x, GROUND - 130, `햇빛 강화! 충전 +2/초`, '#ffe066', 22);
}

function update(dt){
  G.time += dt;
  G.sun = Math.min(sunMax(), G.sun + sunRegen()*dt);
  for (const k in G.cds) G.cds[k] = Math.max(0, G.cds[k]-dt);
  for (const k in G.skill) G.skill[k] = Math.max(0, G.skill[k]-dt);
  const h = G.hero;
  h.flash -= dt;
  if (h.dead > 0){
    h.dead -= dt;
    if (h.dead <= 0){ h.hp = h.maxHp; h.x = G.barn.x + 100; h.face = 1; fx({ type:'summon', x:h.x, y:h.y, dur:0.6 }); }
  } else {
    const mv = (keys.right?1:0) - (keys.left?1:0);
    h.moving = !!mv && h.a === 0;
    if (mv){ h.x += mv*heroSpeed()*dt*(h.a>0?0.4:1); h.face = mv; h.walk += dt*12; }
    h.x = clamp(h.x, 130, G.nest.x - 110);
    if (h.a > 0){ h.a += dt/HERO_BASE.ad; if (!h.hitDone && h.a >= 0.5){ h.hitDone = true; const t = heroTarget(); if (t){ if (!mv) h.face = Math.sign(t.x - h.x) || 1; hit(t, h.atk, 0, 1); } } if (h.a >= 1) h.a = 0; }
    else { h.timer -= dt; const t = heroTarget(); if (t && h.timer <= 0){ h.timer = HERO_BASE.rate; if (!mv) h.face = Math.sign(t.x - h.x) || 1; startAttack(h); } }
  }
  const auraOn = h.dead <= 0;
  for (const u of G.allies){ u.buff = auraOn && Math.abs(u.x - h.x) <= HERO_BASE.aura; stepUnit(u, dt); }
  for (const u of G.enemies) stepUnit(u, dt);

  // 투사체
  for (const p of G.projs){
    p.t += dt;
    if (!p.fixed && p.target.hp > 0 && !p.target.hidden){ p.tx = p.target.x; p.ty = p.target.isBuilding ? GROUND - 50 : p.target.y - 20; }
    if (p.t >= p.dur){
      p.done = true;
      if (p.bomb){
        G.shake = 7;
        for (const e of G.enemies) if (!e.hidden && Math.abs(e.x - p.tx) <= 120) damage(e, p.dmg);
        if (Math.abs(G.nest.x - p.tx) <= 160) damage(G.nest, p.dmg);
        fx({ type:'boom', x:p.tx, y:GROUND, r:120, dur:0.6 }); SFX.play('boom');
        for (const e of G.enemies) if (!e.hidden && !e.boss && Math.abs(e.x - p.tx) <= 120) e.x += 18;
      } else if (p.target.hp > 0 && !p.target.hidden){
        CURSRC = p.src || null; hit(p.target, p.dmg, p.splash, p.side); CURSRC = null;
        if (p.slow || p.dot){ for (const f of foesOf(p.side)) if (!f.isBuilding && (f === p.target || Math.abs(f.x - p.target.x) <= p.splash)){ if (p.slow){ f.slowT = Math.max(f.slowT||0, p.slow); f.slowHard = !!p.slowHard; f.butter = !!p.butter; } if (p.dot){ f.dotT = 3; f.dotDps = p.dot; } } }
      }
      else if (p.splash > 0) hit({ x:p.tx, y:p.ty+20, dummy:true }, p.dmg, p.splash, p.side);
    }
  }
  G.projs = G.projs.filter(p => !p.done);

  // 가시뿌리 경고
  for (const w of G.warns){
    w.t += dt;
    if (w.t >= w.dur && !w.done){
      w.done = true; G.shake = 8;
      for (const f of alliesAndHero()) if (Math.abs(f.x - w.x) <= w.r){ damage(f, w.dmg); if (w.slow){ f.slowT = w.slow; f.slowHard = true; } }
      fx({ type: w.ice ? 'icefx' : 'thorns', x:w.x, r:w.r, dur:0.7 });
    }
  }
  G.warns = G.warns.filter(w => !w.done);

  if (h.dead <= 0 && h.hp <= 0){ h.hp = 0; h.dead = heroRespawn(); fx({ type:'die', art:'hero', side:1, x:h.x, y:h.y, sc:HERO_BASE.scale*SC, dur:0.8 }); text(h.x, GROUND - 110, '보리가 쓰러졌어요!', '#ffb3a0', 20);
    tipOnce('herodown', { title:'보리가 쓰러졌어요', target: () => worldRect(G.barn.x - 40, GROUND - 130, 160, 140), body:`괜찮아요! <b>${heroRespawn()}초 뒤</b> 헛간에서 다시 나와요.<br>그동안은 노란 응원과 스킬을 못 써요.<br>보리는 너무 앞에 혼자 두지 마세요.` }); }

  const dead = G.allies.filter(a => a.hp <= 0 && a.kind === 'pumpkin' && a.tr === 'B');
  for (const a of dead){
    for (const e of G.enemies) if (!e.hidden && Math.abs(e.x - a.x) <= 90) damage(e, 80*lvMul('pumpkin'));
    fx({ type:'boom', x:a.x, y:GROUND, r:90, dur:0.6 }); SFX.play('boom'); text(a.x, GROUND - 120, '씨앗 폭발!', '#c8f08a', 20);
    for (let i=0;i<2;i++){ const s2 = newUnit(1, 'sprout', UNITS.sprout, a.x - 10 + i*20); s2.tr = traitOf('sprout'); G.allies.push(s2); }
  }
  G.allies = G.allies.filter(a => { if (a.hp > 0) return true; G.lostUnits++; SFX.play('die', 0.08); fx({ type:'die', art:a.def.art, side:1, x:a.x, y:a.y, sc:a.def.scale*SC, dur:0.7 }); return false; });
  G.enemies = G.enemies.filter(e => {
    if (e.hp > 0) return true;
    const kr = killReward(e.def) * (e.elite ? 8 : 1);
    G.sun = Math.min(sunMax(), G.sun + kr); G.kills++; SFX.play('coin', 0.07);
    if (e.elite){ text(e.x, GROUND - 150, '정예 격파!', '#ffe680', 26); G.shake = 6; }
    fx({ type:'die', art:e.def.art, side:-1, x:e.x, y:e.y, sc:e.def.scale*SC, dur:0.7 });
    fx({ type:'text', x:e.x, y:e.y - 50, s:'+'+kr, color:'#ffe066', size:e.elite ? 22 : 15, dur:0.9, sun:true });
    if (e.boss){ G.bossDead = true; G.boss = null; G.shake = 14; SFX.play('boom'); SFX.music('battle'); G.banner = { text: e.def.name + ' 격파!', sub:'이제 둥지를 부수세요!', t:0, dur:2.2 }; text(e.x, GROUND - 170, e.def.name + ' 격파!', '#fff', 30); fx({ type:'boom', x:e.x, y:GROUND, r:140, dur:0.8 }); }
    return false;
  });

  // 적 생성
  const st = G.st;
  // 선발대: 시작 15초쯤 가벼운 적 한 무리 (3스테이지부터) — 소환 없이 햇빛만 모으면 밀림
  if (!G.vanguard && G.si >= 2 && G.time >= 15){
    G.vanguard = true;
    const light = Object.keys(st.pool).filter(k => !HEAVY[k]);
    const n = 3 + Math.floor(G.si/8);
    G.surgeQ = (G.surgeQ || []).concat(Array.from({ length:n }, (_, i) => ({ t: i*0.4, k: light[i % light.length] })));
    G.banner = { text:'선발대!', sub:'적 무리가 먼저 몰려와요', t:0, dur:1.8 };
  }
  G.spawnT -= dt;
  if (G.spawnT <= 0){
    const prog = Math.min(1, G.time / st.ramp);
    G.spawnT = lerp(st.iv[0], st.iv[1], prog) * rand(0.7, 1.3) * (G.boss ? 1.6 : 1) * 1.2 * (st.goal && st.goal.type === 'survive' ? 0.75 : 1);
    spawnEnemy(pickWeighted(rampPool(st.pool, prog)));
  }
  if (!st.boss && !G.surged && G.nest.hp > 0 && G.nest.hp < G.nest.maxHp*0.5) startSurge();
  stepSurge(dt);
  if (!G.rage && G.nest.hp < G.nest.maxHp*0.45 && !nestShielded()){
    G.rage = true;
    for (let i=0;i<4;i++) setTimeout(() => { if (G && G.state === 'play') spawnEnemy(pickWeighted(st.pool)); }, i*350);
    text(G.nest.x - 80, GROUND - 160, '둥지가 화났어요!', '#ff8a6a', 22);
  }
  if (st.boss && !G.bossSpawned && G.time >= st.bossTime) summonBoss();

  for (const f of G.fx) f.t += dt;
  G.fx = G.fx.filter(f => f.t < f.dur);
  G.barn.flash -= dt; G.nest.flash -= dt;
  G.shake = Math.max(0, G.shake - dt*30);
  if (G.banner){ G.banner.t += dt; if (G.banner.t > G.banner.dur) G.banner = null; }
  if (G.notices.length){ const n = G.notices[0]; n.t += dt; if (n.t > n.dur) G.notices.shift(); }

  const target = h.dead > 0 ? 0 : clamp(h.x - W*0.36, 0, WORLD - W);
  G.camX += (target - G.camX) * Math.min(1, dt*5);

  stepGoal(dt);
  if (G.state === 'play'){
  if (G.nest.hp <= 0) endBattle(true);
  else if (G.barn.hp <= 0) endBattle(false);
  }
}

function endBattle(win){
  coachClose(true);
  G.state = 'end'; G.won = win; SFX.play(win ? 'win' : 'lose'); SFX.music(null);
  const si = G.si, r = G.barn.hp / G.barn.maxHp;
  const [t3, t2] = starTimes(si);
  const sv = G.goal && G.goal.type === 'survive', br = G.barn.hp / G.barn.maxHp;
  const stars = !win ? 0 : sv ? (br >= 0.7 ? 3 : br >= 0.4 ? 2 : 1) : (G.time <= t3 ? 3 : G.time <= t2 ? 2 : 1);
  const first = win && si >= SAVE.cleared;
  // 별 3개 처음 달성 → 씨앗 1 (기본 강화 1칸)
  const prevStars = SAVE.stars[si] || 0;
  const seeds = win && stars >= 3 && prevStars < 3 ? 1 : 0;
  SAVE.seeds += seeds;
  // 보스 처음 클리어 → 황금 씨앗 (중간보스 1, 스테이지 보스 2)
  const goldGain = first && BOSS_GOLD[si] ? BOSS_GOLD[si] : 0;
  SAVE.gold += goldGain;
  // 10·20스테이지 보스: 장비 1개 무작위
  let drop = null;
  const eqSet = win ? Object.keys(EQ_SETS).find(k => EQ_SETS[k].si === si) : null;
  if (eqSet) drop = rollEquip(eqSet);
  if (win){ SAVE.stars[si] = Math.max(prevStars, stars); if (first) SAVE.cleared = si + 1; }
  persist();
  setTimeout(() => {
    show('hud', false);
    $('resTitle').textContent = win ? '텃밭을 지켰어요!' : '헛간이 무너졌어요…';
    $('resStars').innerHTML = [0,1,2].map(i => `<i class="${i<stars?'on':''}" style="animation-delay:${0.2+i*0.25}s">★</i>`).join('');
    const t = Math.floor(G.time);
    const rr = G.rare.shiny + G.rare.legend ? `<br>★레어 ${G.rare.shiny} · ◆유니크 ${G.rare.legend}` : '';
    const dropHtml = drop ? `<div class="drop"><canvas id="dropIco" width="72" height="72"></canvas><div><b>장비 획득!</b><br>${EQ_SETS[drop.set].items[drop.slot]}<br><small>${EQ_DESC[drop.slot](EQ_SETS[drop.set].val[drop.slot])}</small></div></div>`
      : eqSet ? `<div class="drop"><div><b>${EQ_SETS[eqSet].name} 세트를 모두 모았어요!</b></div></div>` : '';
    $('resInfo').innerHTML = `걸린 시간 <b>${fmtT(t)}</b> · 물리친 해충 ${G.kills}마리${rr}<br><small>★★★ ${fmtT(t3)} 이내 · ★★ ${fmtT(t2)} 이내</small>${seeds ? `<br><span class="seedico"></span> 씨앗 +1 (★★★ 첫 달성)` : stars ? `<br><small>★★★를 처음 받으면 씨앗 +1</small>` : ''}${goldGain ? `<br><span class="goldico"></span> 황금 씨앗 +${goldGain} (보스 첫 클리어)` : ''}${dropHtml}`;
    if (drop) drawEqIcon($('dropIco'), drop.set, drop.slot);
    $('resNext').style.display = win ? '' : 'none';
    $('resRetry').style.display = win ? 'none' : '';
    const last = si === STAGES.length-1, st2 = STAGES[si];
    const after = last ? () => startTalk(TO_BE_CONTINUED, 'morning', toEnding) : toMap;
    $('resNext').onclick = () => { show('result', false);
      if (first) startTalk(st2.outro, st2.time, st2.dish ? () => startCook(st2.dish, after) : after);
      else toMap(); };
    show('result', true); mode = 'result'; document.documentElement.classList.remove('inbattle');
  }, win ? 900 : 700);
}
$('resRetry').onclick = () => { show('result', false); startBattle(G.si); };
$('resMap').onclick = () => { show('result', false); toMap(); };

// ---------- 픽셀 스프라이트 캐시 ----------
const BOUNDS = { judgeRice:[-40,-96,40,8], judgeTomato:[-40,-70,40,8], judgeEggplant:[-38,-80,38,8], hero:[-44,-102,84,8], granny:[-40,-96,50,8], sprout:[-36,-82,62,8], carrot:[-36,-96,100,8], potato:[-36,-70,62,8], corn:[-36,-84,66,8], onion:[-36,-96,48,8],
  pumpkin:[-56,-80,76,8], aphid:[-26,-52,36,8], hopper:[-30,-80,48,8], snail:[-34,-60,38,8], rat:[-36,-72,48,8], magpie:[-40,-90,40,8], ladybug:[-34,-78,48,8], beetle:[-30,-80,42,8],
  mole:[-48,-80,72,8], crow:[-50,-86,58,8], weedking:[-50,-90,120,8],
  spinach:[-36,-92,78,8], cucumber:[-36,-96,72,8], frog:[-30,-62,48,8], frogcap:[-34,-76,52,8], mosquito:[-40,-90,46,8], strider:[-42,-60,50,8], cart:[-34,-70,46,8] };
const PIXK = { judgeRice:0.42, judgeTomato:0.42, judgeEggplant:0.42, hero:0.4, granny:0.4, sprout:0.42, carrot:0.4, potato:0.42, corn:0.4, onion:0.4, pumpkin:0.44, aphid:0.46, hopper:0.42, snail:0.44, rat:0.42, magpie:0.42, ladybug:0.44, beetle:0.44, mole:0.58, crow:0.58, weedking:0.6, spinach:0.42, cucumber:0.4, frog:0.44, frogcap:0.6, mosquito:0.44, strider:0.5, cart:0.44 };
const HEADTOP = { hero:-76, spinach:-86, cucumber:-90, sprout:-74, carrot:-84, potato:-64, corn:-76, onion:-80, pumpkin:-74 };
const NF = 6, IDLE_P = 2.094;
const SPRC = new Map();
const OUTC = [43,28,26];
function poseOf(mode, f){
  if (mode === 'w') return { t:f*0.35, w:f*(Math.PI*2/NF), moving:true, a:0 };
  if (mode === 'a') return { t:0, w:0, moving:false, a:(f+0.5)/NF };
  return { t:f*(IDLE_P/NF), w:0, moving:false, a:0 };
}
// 벡터 그림 → 픽셀아트 (4배 슈퍼샘플, 블록 다수결, 어두운 선 우선, 1px 외곽선)
function pixelize(drawFn, bnd, K){
  const S = 4;
  const offX = Math.floor(bnd[0]*K), offY = Math.floor(bnd[1]*K);
  const Wp = Math.ceil(bnd[2]*K) - offX + 2, Hp = Math.ceil(bnd[3]*K) - offY + 2;
  const big = document.createElement('canvas'); big.width = Wp*S; big.height = Hp*S;
  const bx = big.getContext('2d'); bx.scale(S,S); bx.translate(-offX+1, -offY+1); bx.scale(K,K);
  drawFn(bx);
  const src = bx.getImageData(0,0,Wp*S,Hp*S).data;
  const c = document.createElement('canvas'); c.width = Wp; c.height = Hp;
  const cx = c.getContext('2d'), img = cx.createImageData(Wp,Hp), d = img.data;
  for (let y=0;y<Hp;y++) for (let x=0;x<Wp;x++){
    let n=0, dark=0; const cols = {};
    for (let j=0;j<S;j++) for (let i=0;i<S;i++){
      const k = ((y*S+j)*Wp*S + (x*S+i))*4;
      if (src[k+3] < 110) continue; n++;
      const r=src[k], g=src[k+1], bl=src[k+2];
      if (0.3*r+0.59*g+0.11*bl < 75){ dark++; continue; }
      const key = ((r>>3)<<10)|((g>>3)<<5)|(bl>>3); cols[key] = (cols[key]||0)+1;
    }
    const o = (y*Wp+x)*4;
    if (n < 7){ d[o+3] = 0; continue; }
    let best = null, bc = -1; for (const kk in cols) if (cols[kk] > bc){ bc = cols[kk]; best = +kk; }
    if (dark >= 5 || best === null){ d[o]=OUTC[0]; d[o+1]=OUTC[1]; d[o+2]=OUTC[2]; d[o+3]=255; continue; }
    d[o]=((best>>10)&31)<<3|4; d[o+1]=((best>>5)&31)<<3|4; d[o+2]=(best&31)<<3|4; d[o+3]=255;
  }
  const A = (x,y) => x>=0&&y>=0&&x<Wp&&y<Hp && d[(y*Wp+x)*4+3] > 0;
  const isO = (x,y) => { const o=(y*Wp+x)*4; return d[o]===OUTC[0]&&d[o+1]===OUTC[1]&&d[o+2]===OUTC[2]; };
  const add = [];
  for (let y=0;y<Hp;y++) for (let x=0;x<Wp;x++){ if (A(x,y)) continue; for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if (A(x+dx,y+dy) && !isO(x+dx,y+dy)){ add.push(x,y); break; } }
  for (let i=0;i<add.length;i+=2){ const o=(add[i+1]*Wp+add[i])*4; d[o]=OUTC[0]; d[o+1]=OUTC[1]; d[o+2]=OUTC[2]; d[o+3]=255; }
  cx.putImageData(img,0,0);
  c.offX = offX - 1; c.offY = offY - 1;
  return c;
}
function rgb2hsl(r,g,b){ r/=255; g/=255; b/=255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b); let h=0,s=0; const l=(mx+mn)/2;
  if (mx!==mn){ const d=mx-mn; s = l>0.5 ? d/(2-mx-mn) : d/(mx+mn); h = mx===r ? (g-b)/d+(g<b?6:0) : mx===g ? (b-r)/d+2 : (r-g)/d+4; h/=6; } return [h,s,l]; }
function hsl2rgb(h,s,l){ if (!s) return [l*255,l*255,l*255]; const q = l<0.5 ? l*(1+s) : l+s-l*s, p = 2*l-q;
  const f = t => { t = (t+1)%1; return t<1/6 ? p+(q-p)*6*t : t<1/2 ? q : t<2/3 ? p+(q-p)*(2/3-t)*6 : p; }; return [f(h+1/3)*255, f(h)*255, f(h-1/3)*255]; }
function recolor(src, vk){
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.offX = src.offX; c.offY = src.offY;
  const x = c.getContext('2d'); x.drawImage(src,0,0);
  const im = x.getImageData(0,0,c.width,c.height), d = im.data;
  for (let i=0;i<d.length;i+=4){
    if (d[i+3] && vk === 'awake' && d[i]===OUTC[0] && d[i+1]===OUTC[1] && d[i+2]===OUTC[2]){ d[i]=200; d[i+1]=140; d[i+2]=20; continue; }
    if (!d[i+3] || (d[i]===OUTC[0] && d[i+1]===OUTC[1] && d[i+2]===OUTC[2])) continue;
    let [h,sat,l] = rgb2hsl(d[i],d[i+1],d[i+2]);
    if (l < 0.25) continue;                 // 눈·입 같은 어두운 부분은 유지
    if (vk === 'shiny'){ h = 0.13; sat = Math.min(1, sat*0.5 + 0.55); l = Math.min(0.9, l*1.08); }
    else if (vk === 'awake'){ sat = Math.min(1, sat + 0.12); l = Math.min(0.92, l*1.06); }
    else if (vk === 'evil'){ h = 0.78 + (h - 0.5)*0.08; sat = Math.min(1, sat*0.6 + 0.35); l = l*0.72; }
    else if (vk === 'frozen'){ h = 0.54; sat = Math.min(1, sat*0.4 + 0.35); l = Math.min(0.92, l*1.12 + 0.05); }
    else { h = (h + 0.55) % 1; sat = Math.min(1, sat + 0.25); }
    const [r,g,b] = hsl2rgb(h,sat,l); d[i]=r; d[i+1]=g; d[i+2]=b;
  }
  x.putImageData(im,0,0);
  return c;
}
function sprite(art, mode, f, happy, vk, K){
  K = K || PIXK[art];
  if (vk){
    const key = art+'|'+mode+f+'|'+vk+'|'+K+(art==='hero'?'|'+eqSig():'');
    let c = SPRC.get(key);
    if (!c){ c = recolor(sprite(art, mode, f, happy, null, K), vk); SPRC.set(key, c); }
    return c;
  }
  const key = art+'|'+mode+f+(happy?'h':'')+'|'+K+(art==='hero'?'|'+eqSig():'');
  let c = SPRC.get(key);
  if (!c){
    const pose = poseOf(mode, f); pose.happy = !!happy; if (art === 'hero') pose.eq = SAVE.equip;
    c = pixelize(x => ART.draw(x, art, pose), BOUNDS[art], K);
    SPRC.set(key, c);
  }
  return c;
}
function frameOf(u){
  if (u.a > 0) return ['a', Math.min(NF-1, Math.floor(u.a*NF))];
  if (u.moving) return ['w', Math.floor((((u.walk % (Math.PI*2)) + Math.PI*2) % (Math.PI*2)) / (Math.PI*2/NF)) % NF];
  return ['i', Math.floor((((T+u.seed) % IDLE_P)) / (IDLE_P/NF)) % NF];
}
// 현재 원점에 스프라이트를 s배(화면 px/픽셀)로 찍음
function blitChar(art, mode, f, flip, s=PS, happy, vk, K){
  const c = sprite(art, mode, f, happy, vk, K);
  if (flip) ctx.scale(-1,1);
  ctx.drawImage(c, c.offX*s, c.offY*s, c.width*s, c.height*s);
  return c;
}
const BSPR = new Map();
function buildingSprite(name, hpR){
  const bucket = hpR > 0.66 ? 2 : hpR > 0.33 ? 1 : 0;
  const key = name + bucket;
  if (!BSPR.has(key)){
    const bnd = name === 'barn' ? [-118,-182,92,10] : [-98,-140,98,10];
    BSPR.set(key, pixelize(x => ART.drawBuilding(x, name, { hp: bucket===2?1:bucket===1?0.5:0.2, t:0 }), bnd, 1/PS));
  }
  return BSPR.get(key);
}

// ---------- 그리기 ----------
function drawRank(x, y, lv){
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = ART.OL; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  if (lv >= 5){
    ctx.fillStyle = '#ffd24a';
    ctx.beginPath(); ctx.moveTo(-8,3); ctx.lineTo(-9,-6); ctx.lineTo(-4,-2); ctx.lineTo(0,-9); ctx.lineTo(4,-2); ctx.lineTo(9,-6); ctx.lineTo(8,3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff6a8a'; ctx.beginPath(); ctx.arc(0,-1,1.8,0,Math.PI*2); ctx.fill();
    if (Math.sin(T*5 + x) > 0.7){ ctx.fillStyle = '#fff8c0'; ctx.beginPath(); ctx.arc(10,-10,1.6,0,Math.PI*2); ctx.fill(); }
  } else {
    ctx.fillStyle = '#ffd24a'; ctx.beginPath();
    for (let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, r=i%2?2.6:6; ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function drawUnit(u, camX){
  const x = snap(u.x - camX), y = snap(u.y); if (x < -150 || x > W+150) return;
  if (u.hidden){
    ctx.fillStyle = '#7a5630'; ctx.fillRect(x-30, GROUND, 60, 9); ctx.fillStyle = '#5a3a20'; ctx.fillRect(x-21, GROUND-6, 42, 6); ctx.fillRect(x-30, GROUND+6, 60, 3);
    return;
  }
  const d = u.def, isH = !!u.isHero, art = isH ? 'hero' : d.art, K = (d.pk || PIXK[art]) * (u.elite ? 1.35 : 1), vk = (u.slowT > 0 && u.slowHard) ? 'frozen' : (u.var || d.tint || (u.awake ? 'awake' : null));
  const spr = sprite(art, 'i', 0, false, null, K);
  const sw = spr.width*PS*0.32;
  ctx.fillStyle = 'rgba(40,20,0,.25)'; ctx.fillRect(x - sw, y - 3, sw*2, 6);
  if (u.buff){ ctx.fillStyle = 'rgba(255,220,90,.55)'; ctx.fillRect(x - sw*0.8, y - 3, sw*1.6, 3); }
  if (u.pw >= 2){ // 시금치: 힘이 쌓일수록 붉게 달아오름 (옅게)
    const mx = u.tr === 'A' ? 8 : 5, a = 0.06 + 0.2*(u.pw/mx)*(0.8 + 0.2*Math.sin(T*10));
    ctx.globalAlpha = a; ctx.fillStyle = '#ff4a2a';
    const bw = spr.width*PS*0.7, bh = spr.height*PS*0.8;
    ctx.fillRect(snap(x - bw*0.4), snap(y - bh*0.85), snap(bw*0.8), snap(bh*0.75));
    ctx.globalAlpha = 1;
    if (u.pw >= mx && Math.random() < 0.15) fx({ type:'puff', x:u.x + rand(-10,10), y:u.y - spr.height*PS*0.9, dur:0.6, col:'#ffd0c0' });
  }
  ctx.save(); ctx.translate(x, y);
  const flip = isH ? u.face < 0 : u.side < 0;
  if (u.flash > 0) ctx.filter = 'brightness(2)';
  const [mode, f] = frameOf(u);
  if (u.born !== undefined && u.born < 0.2){ u.born += 1/60; ctx.translate(0, Math.round((1 - u.born/0.2)*4)*PS); }
  if (u.flash > 0) ctx.translate(0, PS);
  blitChar(art, mode, f, flip, PS, false, vk, K);
  ctx.restore();
  if (u.elite){ // 정예 왕관
    const cy = snap(y + spr.offY*PS - PS*3), cx = x;
    ctx.fillStyle = '#2a1c14'; ctx.fillRect(cx - PS*5, cy - PS, PS*10, PS*6);
    ctx.fillStyle = '#ffd23a'; ctx.fillRect(cx - PS*4, cy + PS*2, PS*8, PS*2);
    for (const dx of [-4, -1, 2]) ctx.fillRect(cx + dx*PS, cy, PS*2, PS*2);
    ctx.fillStyle = '#ff4a6a'; ctx.fillRect(cx - PS, cy + PS*2, PS*2, PS);
  }
  if (d.tint === 'evil'){ // 세뇌 오라
    for (let i=0;i<4;i++){ const a = T*2.4 + i*1.57; const px = snap(x + Math.cos(a)*spr.width*1.3), py = snap(y + spr.offY*PS*0.55 + Math.sin(a)*spr.height*0.9);
      ctx.fillStyle = i%2 ? '#c070ff' : '#ff4a6a'; ctx.fillRect(px, py, PS*2, PS*2); }
  }
  u._top = y + spr.offY*PS;
  if (u.dizzy > 0 || u.stun > 0){ // 기절 별
    for (let i=0;i<3;i++){ const a = T*6 + i*2.09, sx = snap(x + Math.cos(a)*spr.width*0.9), sy = snap(u._top - 6 + Math.sin(a)*8);
      ctx.fillStyle = '#ffe14a'; ctx.fillRect(sx - PS, sy, PS*3, PS); ctx.fillRect(sx, sy - PS, PS, PS*3); }
  }
  if (u.slowT > 0 && u.butter){ // 버터 탄: 노랗게 끈적
    ctx.fillStyle = '#ffd84a';
    for (let i=0;i<3;i++){ const dx = (i-1)*spr.width*PS*0.3, dy = ((T*30 + i*13) % 18); ctx.fillRect(snap(x + dx), snap(u._top + 14 + dy), PS*2, PS*3); }
    ctx.fillRect(snap(x - spr.width*PS*0.35), snap(u._top + 10), snap(spr.width*PS*0.7), PS*2);
  }
  if (u.var){ // 반짝이 파티클
    const v = VARIANTS[u.var], ph = T*4 + u.seed;
    for (let i=0;i<(u.var==='legend'?3:2);i++){ const a = ph + i*2.1; if (Math.sin(a*1.7) < 0.2) continue;
      const sx = snap(x + Math.cos(a)*spr.width*1.2), sy = snap(u._top + 20 + Math.sin(a*1.3)*20);
      ctx.fillStyle = v.col; ctx.fillRect(sx, sy-PS, PS, PS*3); ctx.fillRect(sx-PS, sy, PS*3, PS); }
  }
  if (u.side === 1){ const lv = SAVE.lv[isH ? 'hero' : u.kind] || 1; if (lv >= 3) drawRank(x + 3, snap(y + HEADTOP[art]*K*PS) - 12, lv); }
  if (u.buff && Math.sin(T*6 + u.seed) > 0.85){ ctx.fillStyle = '#fff6a0'; ctx.fillRect(snap(x + rand(-14,14)), snap(u._top + 10), PS, PS); }
}
// 겹쳐 그리는 HP 바 (본 화면 해상도)
function drawTraitBadge(u, camX){   // 특성을 찍은 채소 머리 위 작은 A/B 마크 (소환 직후 2.5초만)
  const age = G.time - (u.bornT ?? -99); if (age > 2.5) return;
  const x = Math.round(u.x - camX) + 14, y = Math.round(u._top) - 4; if (x < -20 || x > W + 20) return;
  ctx.globalAlpha = age > 1.8 ? (2.5 - age)/0.7 : 1;
  ctx.fillStyle = '#2a1c14'; ctx.fillRect(x - 7, y - 7, 14, 14);
  ctx.fillStyle = u.tr === 'A' ? '#8ad0ff' : '#ffb060'; ctx.fillRect(x - 5, y - 5, 10, 10);
  ctx.fillStyle = '#2a1c14'; ctx.font = `11px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(u.tr, x, y + 1); ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1;
}
function drawUnitBar(u, camX){
  if (u.isHero || u.boss || u.hidden || u.hp >= u.maxHp || u._top === undefined) return;
  const x = snap(u.x - camX); if (x < -60 || x > W+60) return;
  const bw = 30;
  pbar(x - bw/2, u._top - 10, bw, 4, u.hp/u.maxHp, u.side === 1 ? '#8ee06a' : '#ff7a5a');
  const c = u.side < 0 && CLS_OF[u.kind];   // 적 병과 마크
  if (c && CLS_IMG[c].complete){ ctx.imageSmoothingEnabled = false; ctx.drawImage(CLS_IMG[c], Math.round(x - bw/2 - 15), Math.round(u._top - 16), 11, 13); }
}
function pbar(x,y,w,h,r,col){
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = '#2a1c14'; ctx.fillRect(x-2,y-2,w+4,h+4);
  ctx.fillStyle = '#5a4030'; ctx.fillRect(x,y,w,h);
  const fw = Math.round(w*clamp(r,0,1));
  if (fw > 0){ ctx.fillStyle = col; ctx.fillRect(x,y,fw,h); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x,y,fw,Math.max(1,Math.floor(h/3))); }
}
function bar(x,y,w,h,r,col){ pbar(x,y,w,h,r,col); }

function drawProj(p, camX){
  const k = p.t/p.dur, x = lerp(p.sx, p.tx, k) - camX, y = lerp(p.sy, p.ty, k) - Math.sin(k*Math.PI)*(p.bomb?90:40);
  ctx.save(); ctx.translate(x,y); ctx.strokeStyle = ART.OL; ctx.lineWidth = 2;
  if (p.kind === 'pop'){ ctx.fillStyle = '#fffaf0'; for (const [dx,dy,r] of [[0,0,5],[4,-3,4],[-3,-3,3.6],[2,3,3.4]]){ ctx.beginPath(); ctx.arc(dx,dy,r,0,Math.PI*2); ctx.fill(); ctx.stroke(); } ctx.fillStyle='#ffd24a'; ctx.beginPath(); ctx.arc(-1,2,1.6,0,Math.PI*2); ctx.fill(); }
  else if (p.kind === 'orb'){ const g = ctx.createRadialGradient(0,0,0,0,0,14); g.addColorStop(0,'rgba(220,255,200,1)'); g.addColorStop(1,'rgba(160,240,120,0)'); ctx.fillStyle=g; ctx.fillRect(-14,-14,28,28); ctx.fillStyle='#a8ecff'; ctx.beginPath(); ctx.moveTo(0,-8); ctx.quadraticCurveTo(6,0,0,5); ctx.quadraticCurveTo(-6,0,0,-8); ctx.fill(); ctx.stroke(); }
  else if (p.kind === 'icearrow' || p.kind === 'arrow'){ const ice = p.kind === 'icearrow'; ctx.rotate(Math.atan2(p.ty - p.sy, p.tx - p.sx)); ctx.fillStyle = ice ? '#a8ecff' : '#e8d8b0'; ctx.fillRect(-12,-2,20,4); ctx.strokeRect(-12,-2,20,4); ctx.fillStyle = ice ? '#ffffff' : '#b8c4d0'; ctx.beginPath(); ctx.moveTo(8,-5); ctx.lineTo(15,0); ctx.lineTo(8,5); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else if (p.kind === 'spell'){ ctx.rotate(p.t*10); ctx.fillStyle='rgba(200,150,255,.45)'; ctx.fillRect(-9,-9,18,18); ctx.fillStyle='#b070f0'; ctx.fillRect(-5,-5,10,10); ctx.strokeRect(-5,-5,10,10); ctx.fillStyle='#f4e0ff'; ctx.fillRect(-3,-3,3,3); }
  else if (p.kind === 'acorn'){ ctx.rotate(p.t*12); ctx.fillStyle='#c88a4a'; ctx.beginPath(); ctx.ellipse(0,2,4.5,5.5,0,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.fillStyle='#7a5030'; ctx.beginPath(); ctx.ellipse(0,-2.5,5.5,3,0,Math.PI,0); ctx.fill(); ctx.stroke(); }
  else if (p.kind === 'coin'){ ctx.scale(Math.abs(Math.cos(p.t*14))+0.2,1); ctx.fillStyle='#ffd84a'; ctx.beginPath(); ctx.arc(0,0,6,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.fillStyle='#fff3b0'; ctx.fillRect(-1,-3,2,6); }
  else if (p.kind === 'bomb'){ ctx.rotate(p.t*8); ctx.fillStyle='#9a6a3a'; ctx.beginPath(); ctx.arc(0,0,9,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.fillStyle='#5cbf48'; ctx.beginPath(); ctx.moveTo(0,-9); ctx.quadraticCurveTo(-8,-16,-10,-10); ctx.quadraticCurveTo(-5,-8,0,-9); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

function drawFx(f, camX, overlay){
  if (!!overlay !== (f.type === 'num' || f.type === 'text')) return;
  const k = f.t / f.dur, x = f.x - camX;
  ctx.save();
  switch (f.type){
    case 'spark': {
      ctx.globalAlpha = 1-k; ctx.strokeStyle = f.col; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i=0;i<6;i++){ const a = i*Math.PI/3 + 0.3, r1 = 4 + k*8, r2 = 10 + k*12; ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*r1, f.y+Math.sin(a)*r1); ctx.lineTo(x+Math.cos(a)*r2, f.y+Math.sin(a)*r2); ctx.stroke(); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, f.y, 5*(1-k), 0, Math.PI*2); ctx.fill(); break; }
    case 'num': {
      ctx.globalAlpha = 1 - Math.max(0,k-0.5)*2; ctx.font = `${f.big ? 22 : 17}px ${FONT}`; ctx.textAlign = 'center';
      const yy = f.y - k*24; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(58,36,22,.9)'; ctx.strokeText(f.s, x, yy); ctx.fillStyle = f.col; ctx.fillText(f.s, x, yy); break; }
    case 'text': {
      const s = k < 0.15 ? 0.6 + k/0.15*0.5 : 1.1 - Math.min(0.1,(k-0.15));
      ctx.globalAlpha = 1 - Math.max(0, k-0.7)/0.3; ctx.translate(x, f.y - k*24); ctx.scale(s,s);
      ctx.font = `${f.size}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(58,36,22,.9)'; ctx.lineJoin='round';
      ctx.strokeText(f.s, 0, 0); ctx.fillStyle = f.color || '#fff'; ctx.fillText(f.s, 0, 0); break; }
    case 'ring': {
      ctx.globalAlpha = 1-k; ctx.strokeStyle = f.col; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(x, f.y, f.r*(0.4+0.6*k), f.r*0.24*(0.4+0.6*k), 0, 0, Math.PI*2); ctx.stroke(); break; }
    case 'summon': {
      ctx.globalAlpha = 1-k;
      for (let i=0;i<8;i++){ const a = i*Math.PI/4 + k*2; const r = 8 + k*28; ctx.fillStyle = i%2 ? '#b8f08a' : '#fff6a0'; ctx.beginPath(); ctx.ellipse(x+Math.cos(a)*r, f.y-20+Math.sin(a)*r*0.6, 4, 2.4, a, 0, Math.PI*2); ctx.fill(); }
      ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, f.y, 26*k+6, 7*k+2, 0, 0, Math.PI*2); ctx.stroke(); break; }
    case 'die': {
      ctx.globalAlpha = 1-k; ctx.translate(snap(x), snap(f.y - k*12));
      ctx.filter = 'grayscale(.6) brightness(1.25)';
      if (Math.floor(k*10) % 2 === 0) blitChar(f.art, 'i', 0, f.side<0);
      ctx.filter = 'none';
      ctx.setTransform(1/PS,0,0,1/PS,0,0);
      ctx.globalAlpha = 1-k;
      for (let i=0;i<6;i++){ const a = i*1.05; ctx.fillStyle = i%2 ? '#ffffff' : (f.side>0 ? '#b8f08a' : '#d8c8a0'); ctx.fillRect(snap(x+Math.cos(a)*k*34), snap(f.y-30+Math.sin(a)*k*22 - k*10), PS*2, PS*2); }
      break; }
    case 'slash': {   // 베기 궤적
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.col; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, f.y, 26, -1.2 + k*0.6, 0.9 + k*0.6); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, f.y, 24, -1.0 + k*0.6, 0.7 + k*0.6); ctx.stroke(); break; }
    case 'spikes': {   // 가시 방패
      ctx.globalAlpha = 1 - k*0.8; ctx.fillStyle = '#c8d0da'; ctx.strokeStyle = ART.OL; ctx.lineWidth = 2;
      for (let i=0;i<5;i++){ const a = -1.1 + i*0.55, r0 = 10, r1 = 18 + k*14, s = f.side || 1;
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a)*r0*s - 3, f.y + Math.sin(a)*r0); ctx.lineTo(x + Math.cos(a)*r1*s, f.y + Math.sin(a)*r1); ctx.lineTo(x + Math.cos(a)*r0*s + 3, f.y + Math.sin(a)*r0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      break; }
    case 'quake': {   // 지진 충격파 + 갈라진 땅
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 4;
      for (const s of [-1, 1]){ ctx.beginPath(); ctx.moveTo(x, GROUND + 2); let px = x; for (let i=1;i<=4;i++){ px = x + s*f.r*(i/4)*(0.5 + k*0.6); ctx.lineTo(px, GROUND + 2 + (i%2 ? 5 : -2)); } ctx.stroke(); }
      ctx.fillStyle = '#c8a070'; for (let i=0;i<6;i++){ const dx = (i-2.5)*f.r*0.35*(0.4 + k), dy = -k*30*(0.5 + (i%3)*0.3); ctx.fillRect(Math.round(x + dx), Math.round(GROUND + dy), 6, 6); }
      break; }
    case 'puff': { ctx.globalAlpha = 0.6*(1-k); ctx.fillStyle = f.col || '#d8c8a8'; ctx.beginPath(); ctx.arc(x, f.y - k*14, 5 + k*8, 0, Math.PI*2); ctx.fill(); break; }
    case 'dirt': {
      ctx.globalAlpha = 1-k;
      for (let i=0;i<12;i++){ const a = Math.PI + (i/11)*Math.PI; const r = k*70; ctx.fillStyle = i%2 ? '#8a6040' : '#a8784a'; ctx.strokeStyle = ART.OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x+Math.cos(a)*r, f.y - 10 + Math.sin(a)*r*0.9 + k*k*60, 6*(1-k)+2, 0, Math.PI*2); ctx.fill(); ctx.stroke(); }
      break; }
    case 'boom': {
      ctx.globalAlpha = 1-k;
      const g = ctx.createRadialGradient(x, f.y-20, 0, x, f.y-20, f.r*k+10); g.addColorStop(0,'rgba(255,240,180,.9)'); g.addColorStop(1,'rgba(180,120,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, f.y-20, f.r*k+10, 0, Math.PI*2); ctx.fill();
      for (let i=0;i<14;i++){ const a = Math.PI + (i/13)*Math.PI; const r = k*f.r; ctx.fillStyle = i%3===0 ? '#5cbf48' : '#8a5a30'; ctx.strokeStyle = ART.OL; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x+Math.cos(a)*r, f.y-10+Math.sin(a)*r*0.8 + k*k*50, 7*(1-k)+2, 0, Math.PI*2); ctx.fill(); ctx.stroke(); }
      ctx.strokeStyle = '#fff3c0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, f.y, f.r*k, f.r*0.22*k, 0, 0, Math.PI*2); ctx.stroke(); break; }
    case 'heal': {
      ctx.globalAlpha = 1-k;
      for (let i=0;i<3;i++){ const yy = f.y - 30 - k*30 - i*10, xx = x + (i-1)*10; ctx.fillStyle = '#8ee06a'; ctx.strokeStyle = ART.OL; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(xx-2.5, yy-7, 5, 14, 2); ctx.roundRect(xx-7, yy-2.5, 14, 5, 2); ctx.fill(); ctx.stroke(); ctx.fillStyle='#8ee06a'; ctx.fillRect(xx-1.5,yy-1.5,3,3); }
      break; }
    case 'rain': {
      ctx.globalAlpha = 1 - Math.max(0,k-0.6)/0.4;
      for (let i=0;i<26;i++){ const xx = x + ((i*53)%(HERO_BASE.aura*2)) - HERO_BASE.aura, yy = 160 + ((i*37 + k*600) % 240); ctx.fillStyle = '#8ad4ff'; ctx.strokeStyle = 'rgba(58,36,22,.6)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(xx, yy-6); ctx.quadraticCurveTo(xx+4, yy, xx, yy+3); ctx.quadraticCurveTo(xx-4, yy, xx, yy-6); ctx.fill(); ctx.stroke(); }
      break; }
    case 'thorns': {
      ctx.globalAlpha = 1 - Math.max(0,k-0.5)*2;
      const hgt = Math.sin(Math.min(1,k*2.5)*Math.PI/2) * 70;
      for (let i=0;i<7;i++){ const xx = x - f.r + i*(f.r*2/6); const hh = hgt*(0.6+((i*7)%5)/10);
        ctx.fillStyle = '#4e8a2e'; ctx.strokeStyle = ART.OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xx-8, GROUND+6); ctx.lineTo(xx, GROUND+6-hh); ctx.lineTo(xx+8, GROUND+6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      break; }
    case 'icefx': {   // 얼음 기둥
      ctx.globalAlpha = 1 - Math.max(0,k-0.5)*2;
      const hgt = Math.sin(Math.min(1,k*2.5)*Math.PI/2) * 60;
      for (let i=0;i<5;i++){ const xx = x - f.r + i*(f.r*2/4); const hh = hgt*(0.6+((i*3)%4)/8);
        ctx.fillStyle = i % 2 ? '#a8ecff' : '#dff8ff'; ctx.strokeStyle = ART.OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xx-9, GROUND+6); ctx.lineTo(xx-3, GROUND+6-hh); ctx.lineTo(xx+3, GROUND+6-hh); ctx.lineTo(xx+9, GROUND+6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      break; }
    case 'tongue': {   // 개굴 선장의 혀
      ctx.strokeStyle = '#ff7a9a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, f.y); ctx.lineTo(Math.round(f.x2 - camX), f.y + 10); ctx.stroke();
      break; }
  }
  ctx.restore();
}

function drawBuildings(camX){
  for (const b of [G.barn, G.nest]){
    const x = b.x - camX; if (x < -220 || x > W + 220) continue;
    ctx.save(); ctx.translate(snap(x), snap(GROUND + 4));
    if (b.flash > 0) ctx.filter = 'brightness(1.4)';
    const bs = buildingSprite(b === G.barn ? 'barn' : 'nest', b.hp/b.maxHp);
    ctx.drawImage(bs, bs.offX*PS, bs.offY*PS, bs.width*PS, bs.height*PS);
    ctx.restore();
    if (b === G.nest && nestShielded()){
      ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(T*4)*0.1;
      const g = ctx.createRadialGradient(x, GROUND-60, 40, x, GROUND-60, 130); g.addColorStop(0,'rgba(200,140,255,0)'); g.addColorStop(1,'rgba(200,140,255,.8)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, GROUND-50, 120, 130, 0, Math.PI, 0); ctx.fill();
      ctx.restore();
    }
  }
}

function drawWarns(camX){
  for (const w of G.warns){
    if (w.t < 0) continue;
    const x = w.x - camX, k = Math.max(0, w.t/w.dur);
    ctx.save(); ctx.globalAlpha = 0.35 + 0.35*Math.abs(Math.sin(w.t*14));
    ctx.fillStyle = '#ff3a2a'; ctx.beginPath(); ctx.ellipse(x, GROUND+8, w.r, w.r*0.22, 0, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = '#ffdad0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, GROUND+8, w.r*k, w.r*0.22*k, 0, 0, Math.PI*2); ctx.stroke();
    ctx.restore();
  }
}

function drawHUD(){
  const h = G.hero;
  const half = PORTRAIT ? (W - 24)/2 : 262;
  const RX = PORTRAIT ? 16 + half : W - 272;
  // 보리 패널
  panel(8, 8, half, 64);
  ctx.save(); ctx.translate(12, 12); drawIcon(ctx, 'hero', 56, '#ffe6b8'); ctx.restore();
  ctx.font = `15px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = '#fff6e0';
  ctx.fillText(`보리 Lv.${SAVE.lv.hero}`, 76, 30);
  bar(76, 38, half - 82, 9, h.hp/h.maxHp, '#ffd24a');
  ctx.font = `12px ${FONT}`; ctx.fillStyle = '#f0dcb8'; ctx.fillText(`${Math.ceil(h.hp)} / ${Math.round(h.maxHp)}`, 76, 64);
  // 햇빛
  panel(8, 76, half, 40);
  ctx.save(); ctx.translate(12, 78); drawSkillIcon(ctx, 'sun', 36); ctx.restore();
  bar(52, 90, half - 100, 12, G.sun/sunMax(), '#ffc93c');
  ctx.font = `15px ${FONT}`; ctx.fillStyle = '#fff6e0'; ctx.textAlign = 'right'; ctx.fillText(`${Math.floor(G.sun)}`, 8 + half - 12, 102);
  // 둥지 + 헛간
  panel(RX, 8, half, 64);
  ctx.textAlign = 'left'; ctx.font = `13px ${FONT}`; ctx.fillStyle = '#fff6e0';
  ctx.fillText(nestShielded() ? '둥지 (방벽!)' : '가시덩굴 둥지', RX + 12, 27);
  bar(RX + 12, 33, half - 24, 8, G.nest.hp/G.nest.maxHp, nestShielded() ? '#c8a0ff' : '#ff7a5a');
  ctx.fillText('할머니 헛간', RX + 12, 59);
  bar(RX + 92, 51, half - 104, 7, G.barn.hp/G.barn.maxHp, '#8ee06a');
  // 미니맵 (+스테이지 이름)
  const mx = PORTRAIT ? RX : W/2 - 150, mw = PORTRAIT ? half : 300, my = PORTRAIT ? 76 : 8;
  if (PORTRAIT){ panel(mx, my, mw, 40); }
  else { panel(mx-12, my, mw+24, 50); ctx.textAlign = 'center'; ctx.font = `15px ${FONT}`; ctx.fillStyle = '#fff6e0'; ctx.fillText(`${G.si+1}. ${G.st.title}`, W/2, 28); }
  const iy = PORTRAIT ? my + 16 : 40, ix = PORTRAIT ? mx + 12 : mx, iw = PORTRAIT ? mw - 24 : mw;
  ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect(ix, iy, iw, 8);
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.5; ctx.strokeRect(ix + G.camX/WORLD*iw, iy-3, W/WORLD*iw, 14);
  ctx.fillStyle = '#8ee06a'; for (const a of G.allies) ctx.fillRect(ix + a.x/WORLD*iw - 1.5, iy+1, 3, 6);
  ctx.fillStyle = '#ff7a5a'; for (const e of G.enemies) ctx.fillRect(ix + e.x/WORLD*iw - 1.5, e.boss?iy-2:iy+1, e.boss?5:3, e.boss?12:6);
  if (h.dead <= 0){ ctx.fillStyle = '#ffd24a'; ctx.fillRect(ix + h.x/WORLD*iw - 3, iy+1, 6, 6); }
  // 보스 바
  const by = PORTRAIT ? 212 : 64;
  if (G.goal){
    const g = G.goal, bw = PORTRAIT ? W - 16 : 400, pr = goalProg(), by = (PORTRAIT ? 212 : 64) + (PORTRAIT ? 16 : 0);
    panel(W/2 - bw/2, by, bw, 40);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff2b0'; ctx.font = `13px ${FONT}`;
    const label = g.type === 'harvest' ? `${g.item} 줍기 ${G.goalN} / ${g.n} (보리가 잠시 머물러 줍기)`
      : g.type === 'survive' ? `헛간 지키기 · ${Math.max(0, Math.ceil(g.t - G.time))}초 남음`
      : g.type === 'escort' ? `${g.what} 수레 호위 · ${Math.round(pr*100)}%`
      : g.nosun ? '햇빛+ 금지 · 둥지를 부수세요' : `출전 ${g.party}명 · 둥지를 부수세요`;
    ctx.fillText(`[${GOAL_NAME[g.type]}] ${label}`, W/2, by + 18);
    if (g.type !== 'limit') bar(W/2 - bw/2 + 14, by + 24, bw - 28, 8, pr, g.type === 'escort' ? '#ffb060' : '#8ee06a');
  }
  if (G.boss){
    const b = G.boss, bw = PORTRAIT ? W - 16 : 400;
    panel(W/2 - bw/2, by, bw, 40);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd0c8'; ctx.font = `14px ${FONT}`; ctx.fillText(b.def.name, W/2, by + 18);
    bar(W/2 - bw/2 + 14, by + 24, bw - 28, 8, b.hp/b.maxHp, '#ff5a4a');
  }
  if (h.dead > 0){
    panel(W/2-120, by + 48, 240, 34);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff6e0'; ctx.font = `14px ${FONT}`; ctx.fillText(`보리 회복 중… ${Math.ceil(h.dead)}초`, W/2, by + 70);
  }
  if (G.banner) drawBanner(G.banner);
  if (G.notices.length) drawNotice(G.notices[0]);
  if (speed > 1){ ctx.textAlign='left'; ctx.font = `13px ${FONT}`; ctx.fillStyle = '#ffe066'; ctx.fillText('▶▶ 2배속', 12, PORTRAIT ? 206 : 136); }
}
function drawTutorial(){
  const t = G.time, bob = Math.sin(T*6)*6;
  let msg = null, ax = 0, ay = 0;
  if (G.allies.length < 2 && t > 2.2) { msg = PORTRAIT ? '아래 카드를 눌러 새싹콩을 불러요!' : '아래 카드를 눌러 새싹콩을 불러요! (숫자키 1)'; ax = PORTRAIT ? W*0.18 : 130; ay = H - 2; }
  else if (t > 2.2 && t < 26 && G.hero.x < 420) { msg = PORTRAIT ? '◀ ▶ 또는 화면을 눌러 보리를 앞으로!' : '◀ ▶ (A D) 로 보리를 앞으로! 보리 곁의 친구들은 힘이 세져요'; ax = G.hero.x - G.camX; ay = GROUND - 74; }
  else if (t >= 26) { msg = PORTRAIT ? '햇빛이 넉넉하면 위쪽 「햇빛+」 버튼!' : '햇빛이 넉넉하면 「햇빛 강화」(E)로 더 빨리 모아요'; ax = PORTRAIT ? W*0.5 : 640; ay = PORTRAIT ? 330 : H - 2; }
  if (!msg) return;
  ctx.save();
  ctx.font = `${PORTRAIT ? 15 : 17}px ${FONT}`; const w = ctx.measureText(msg).width + 36;
  const bx = W/2 - w/2, by = PORTRAIT ? 262 : 150;
  ctx.fillStyle = '#fff8e6'; ctx.strokeStyle = ART.OL; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(bx, by + bob*0.3, w, 38, 19); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ART.OL; ctx.textAlign = 'center'; ctx.fillText(msg, bx + w/2, by + 25 + bob*0.3);
  ctx.fillStyle = '#ffd24a';
  ctx.beginPath(); ctx.moveTo(ax - 12, ay - 46 + bob); ctx.lineTo(ax + 12, ay - 46 + bob); ctx.lineTo(ax, ay - 28 + bob); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
// 레어/유니크 등장 알림: 좌우로 펼쳐졌다가 접히며 사라짐
function drawNotice(n){
  const v = VARIANTS[n.vk], k = n.t / n.dur;
  const OPEN = 0.16, CLOSE = 0.82;
  let sx;
  if (k < OPEN){ const e = k/OPEN; sx = e < 0.75 ? (e/0.75)*1.08 : 1.08 - (e-0.75)/0.25*0.08; }
  else if (k > CLOSE){ const e = (k-CLOSE)/(1-CLOSE); sx = 1 - e*e; }
  else sx = 1;
  if (sx <= 0.01) return;
  const y = PORTRAIT ? 240 : 140, hw = Math.min(210, W/2 - 20), hh = 26;
  ctx.save(); ctx.translate(W/2, y); ctx.scale(sx, 1);
  // 리본 띠
  ctx.fillStyle = '#2a1c14'; ctx.fillRect(-hw-4, -hh-4, hw*2+8, hh*2+8);
  ctx.fillStyle = v.bg; ctx.fillRect(-hw, -hh, hw*2, hh*2);
  ctx.fillStyle = v.col; ctx.fillRect(-hw, -hh, hw*2, 4); ctx.fillRect(-hw, hh-4, hw*2, 4);
  ctx.fillStyle = '#2a1c14'; for (const sgn of [-1,1]){ ctx.fillRect(sgn*(hw+4) - (sgn>0?0:12), -hh+6, 12, 6); ctx.fillRect(sgn*(hw+4) - (sgn>0?0:12), hh-12, 12, 6); }
  // 반짝임
  const tw = Math.floor(T*10) % 2;
  ctx.fillStyle = v.col;
  for (const px of [-hw+16, hw-22]){ ctx.fillRect(px, -6 + tw*2, 6, 12); ctx.fillRect(px-3, -3 + tw*2, 12, 6); }
  if (sx > 0.6){
    ctx.textAlign = 'center';
    ctx.font = `13px ${FONT}`; ctx.fillStyle = v.col; ctx.fillText(`${v.icon} ${n.vk === 'legend' ? 'UNIQUE' : 'RARE'} ${v.icon}`, 0, -6);
    ctx.font = `17px ${FONT}`; ctx.fillStyle = '#fff'; ctx.fillText(`${n.text}  ${n.sub}`, 0, 15);
  }
  ctx.restore();
}
function drawBanner(b){
  const k = b.t / b.dur;
  const a = k < 0.12 ? k/0.12 : k > 0.85 ? (1-k)/0.15 : 1;
  const slide = k < 0.12 ? (1 - k/0.12) * -60 : 0;
  const hw = Math.min(300, W/2 - 16);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W/2 + slide*4, PORTRAIT ? 320 : 210);
  ctx.fillStyle = b.boss ? '#c8432a' : '#4a3020';
  ctx.beginPath(); ctx.moveTo(-hw,-34); ctx.lineTo(hw,-34); ctx.lineTo(hw-30,0); ctx.lineTo(hw,34); ctx.lineTo(-hw,34); ctx.lineTo(-hw+30,0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff3d8'; ctx.lineWidth = 3; ctx.setLineDash([8,6]); ctx.beginPath(); ctx.moveTo(-hw+20,-26); ctx.lineTo(hw-20,-26); ctx.moveTo(-hw+20,26); ctx.lineTo(hw-20,26); ctx.stroke(); ctx.setLineDash([]);
  ctx.textAlign = 'center'; ctx.fillStyle = b.boss ? '#ffe0d0' : '#ffd24a'; ctx.font = `14px ${FONT}`; ctx.fillText(b.sub, 0, -10);
  ctx.font = `28px ${FONT}`; ctx.fillStyle = '#fff'; ctx.fillText(b.text, 0, 19);
  ctx.restore();
}
function panel(x,y,w,h){
  ctx.fillStyle = '#2a1c14'; ctx.fillRect(x+3,y,w-6,h); ctx.fillRect(x,y+3,w,h-6);
  ctx.fillStyle = '#f4dca8'; ctx.fillRect(x+3,y+3,w-6,h-6);
  ctx.fillStyle = 'rgba(58,38,26,.92)'; ctx.fillRect(x+6,y+6,w-12,h-12);
}

// 제목/지도 배경 퍼레이드
const PARADE = ['hero','sprout','carrot','potato','corn','onion','pumpkin'];
function drawParade(){
  const n = PARADE.length;
  for (let i=0;i<n;i++){
    const x = ((T*40 + i*120) % (W + 400)) - 200;
    const art = PARADE[n-1-i];
    ctx.save(); ctx.translate(snap(x), snap(GROUND + 16));
    ctx.fillStyle = 'rgba(40,20,0,.25)'; ctx.fillRect(-21,-3,42,6);
    blitChar(art, 'w', Math.floor((T*7+i)/(Math.PI*2/NF)) % NF, false);
    ctx.restore();
  }
}

function drawEnding(){
  const cast = ['granny','hero','sprout','carrot','potato','pumpkin','corn','onion','mole','crow'];
  const n = cast.length;
  for (let i=0;i<n;i++){
    const x = 60 + i*(W-120)/(n-1), art = cast[i];
    const jump = Math.max(0, Math.sin(T*4 + i*0.7))*12;
    ctx.save(); ctx.translate(snap(x), snap(GROUND + 18 - jump));
    ctx.fillStyle = 'rgba(40,20,0,.25)'; ctx.fillRect(-21, snap(jump)-3, 42, 6);
    blitChar(art, 'i', 0, i >= 8, PS, true);
    if (art === 'weedking'){ for (let j=0;j<4;j++){ const fx = -36 + j*24, fy = -30 - (j%2)*21; ctx.fillStyle = '#e8b0ff'; ctx.fillRect(snap(fx)-3, snap(fy)-6, 9, 3); ctx.fillRect(snap(fx)-6, snap(fy)-3, 15, 6); ctx.fillRect(snap(fx)-3, snap(fy)+3, 9, 3); ctx.fillStyle='#ffe066'; ctx.fillRect(snap(fx), snap(fy)-3, 3, 3); } }
    ctx.restore();
  }
  for (let i=0;i<24;i++){ const x = (i*97 + T*30) % W, y = ((i*53) + T*(40+i%5*10)) % 360; ctx.fillStyle = ['#ffd24a','#ff8a8a','#9be06a','#8ad4ff','#d8a8ff'][i%5]; const fl = Math.sin(T*6+i) > 0; ctx.fillRect(snap(x), snap(y), fl?6:3, fl?3:6); }
}
// ================= 요리 컷신 (열혈 스타일) =================
const DISHES = {
  soup:   { name:'바삭 감자 호박 고로케', round:'예선', result:'예선 통과!', ing:['potato','pumpkin','carrot'], soup:'#f4c040', bg:['#ff6a3a','#ffb84a'] },
  gratin: { name:'지글지글 콘치즈 철판 스테이크', round:'본선', result:'본선 통과!', ing:['corn','onion','potato'],   soup:'#ffd860', bg:['#e8502a','#ffd860'] },
  kimbap: { name:'무지개 김밥 도시락', round:'8강', result:'8강 통과!', ing:['spinach','cucumber','carrot'], soup:'#fbf6ea', bg:['#2e8a5a','#ffe07a'] },
};
let COOK = null;
const DSPR = {};
function dishSprite(key){
  if (!DSPR[key]) DSPR[key] = pixelize(x => ART.drawDish(x, key), [-112,-92,112,14], 0.36);
  return DSPR[key];
}
function startCook(key, done){
  if (!SAVE.dex.d[key]){ SAVE.dex.d[key] = 1; persist(); }
  hideAll(); mode = 'cook'; COOK = { key, t:0, done, sfx:{} };
  SFX.music(null); show('cookSkip', true);
}
function endCook(){ if (!COOK) return; const d = COOK.done; COOK = null; show('cookSkip', false); d && d(); }
$('cookSkip').onclick = e => { e.stopPropagation(); if (COOK && COOK.t > 11.6) endCook(); else if (COOK) COOK.rt = Math.max(COOK.rt || 0, 6.5); };
function once(id, fn){ if (!COOK.sfx[id]){ COOK.sfx[id] = 1; fn(); } }
const ease = k => 1 - Math.pow(1 - clamp(k,0,1), 3);
function px(x,y,w,h,c){ ctx.fillStyle = c; ctx.fillRect(snap(x), snap(y), Math.max(PS, snap(w)), Math.max(PS, snap(h))); }
function rays(cx, cy, t, c1, c2){
  ctx.fillStyle = c1; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = c2;
  for (let i=0;i<16;i++){ const a0 = t*0.6 + i*Math.PI/8, a1 = a0 + Math.PI/16;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(a0)*1400, cy+Math.sin(a0)*1400); ctx.lineTo(cx+Math.cos(a1)*1400, cy+Math.sin(a1)*1400); ctx.closePath(); ctx.fill(); }
}
function speedLines(t, col){
  ctx.fillStyle = col;
  for (let i=0;i<22;i++){ const y = ((i*37 + t*900) % (H+40)) - 20, len = 60 + (i*53)%140, x = (i%2) ? -10 : W - len + 10;
    ctx.fillRect(snap(x), snap(y), snap(len), PS); }
}
function drawPot(cx, cy, d, shakeAmt){
  const sx = snap(cx + rand(-shakeAmt, shakeAmt)), sy = snap(cy);
  // 냄비
  px(sx-114, sy-60, 228, 120, '#2a1c14');
  px(sx-108, sy-54, 216, 108, '#8a94a8');
  px(sx-108, sy-54, 216, 18, '#b8c2d4'); px(sx+54, sy-36, 48, 84, '#6a7486');
  px(sx-138, sy-36, 30, 18, '#2a1c14'); px(sx+108, sy-36, 30, 18, '#2a1c14');
  // 수프 표면
  px(sx-102, sy-66, 204, 18, '#2a1c14'); px(sx-96, sy-63, 192, 12, d.soup);
  const bub = Math.floor(COOK.t*8) % 3;
  for (let i=0;i<5;i++) px(sx-80 + i*40 + bub*6, sy-72 - ((i+bub)%2)*6, 9, 9, '#fff4c8');
}
function drawFire(cx, cy, k){
  const cols = ['#ff3a1a','#ff8a1a','#ffd84a','#fff6b0'];
  for (let i=0;i<11;i++){
    const fx = cx - 162 + i*30, h = (36 + ((i*17 + Math.floor(COOK.t*14)*13) % 48)) * k * (i===0||i===10 ? 1.5 : 1);
    for (let j=0;j<4;j++) px(fx + j*3, cy + 60 - h*(1 - j*0.22), 21 - j*6, h*(1 - j*0.22), cols[j]);
  }
}
function drawCookWorld(){
  const t = COOK.t, d = DISHES[COOK.key], cx = W/2, cy = H*0.58;
  if (t < 5.0){
    // 주방: 바닥 체크무늬 + 벽
    ctx.fillStyle = '#ffe8c0'; ctx.fillRect(0,0,W,H);
    for (let y=0;y<H*0.55;y+=48) for (let x=0;x<W;x+=48) if (((x+y)/48)%2) px(x,y,48,48,'#ffd8a0');
    ctx.fillStyle = '#c8783a'; ctx.fillRect(0, snap(H*0.55), W, H);
    for (let x=0;x<W;x+=60) px(x, H*0.55, 3, H, '#a85e28');
    if (t < 1.0) { rays(cx, cy, t, d.bg[0], d.bg[1]); }
    // 보리 (왼쪽, 젓기)
    const hj = t < 1.0 ? Math.max(0, (1 - t/0.5)) * 160 : 0;
    ctx.save(); ctx.translate(snap(cx - 230), snap(cy + 90 + hj));
    const stir = Math.floor(t*6) % NF;
    blitChar('hero', t > 1.0 ? 'a' : 'i', t > 1.0 ? stir : 0, false, PS*2);
    ctx.restore();
    if (t >= 1.0){
      // 화덕 → 불 → 냄비(살짝 띄움) 순서로 그려서 불이 냄비 아래·옆으로 보이게
      px(cx+30-170, cy+60, 340, 60, '#5a3a22'); px(cx+30-170, cy+60, 340, 9, '#8a5a36'); px(cx+30-170, cy+117, 340, 6, '#2a1c14');
      if (t > 3.0) drawFire(cx + 30, cy, ease((t-3.0)/0.4));
      drawPot(cx + 30, cy - 27, d, t > 3.2 && t < 4.8 ? 6 : 0);
      // 재료가 차례로 뛰어듦
      d.ing.forEach((art, i) => {
        const t0 = 1.2 + i*0.55, k = (t - t0) / 0.6;
        if (k < 0) return;
        if (k < 1){
          const x0 = W + 40, x1 = cx + 30 + (i-1)*40, y0 = cy + 40, y1 = cy - 80;
          const x = lerp(x0, x1, k), y = lerp(y0, y1, k) - Math.sin(k*Math.PI)*220;
          ctx.save(); ctx.translate(snap(x), snap(y)); ctx.rotate(k*Math.PI*4);
          blitChar(art, 'i', 0, true, PS*1.6, true); ctx.restore();
        } else {
          once('in'+i, () => { SFX.play('summon'); for (let j=0;j<8;j++) COOK['sp'+i+'_'+j] = [rand(-1,1), rand(0.6,1.4)]; });
          const sk = (k - 1) / 0.6;
          if (sk < 1) for (let j=0;j<8;j++){ const [vx,vy] = COOK['sp'+i+'_'+j]; px(cx + 30 + (i-1)*40 + vx*80*sk, cy - 70 - vy*90*sk + 160*sk*sk, 9, 9, d.soup); }
        }
      });
      // 김
      if (t > 3.2) for (let i=0;i<6;i++){ const k = ((t*0.8 + i*0.17) % 1); px(cx - 60 + i*30 + Math.sin(t*4+i)*12, cy - 90 - k*200, 18 - k*12, 18 - k*12, `rgba(255,255,255,${0.8*(1-k)})`); }
      if (t > 3.2 && t < 4.8) speedLines(t, 'rgba(255,255,255,.7)');
    }
  } else if (t < 7.0) {
    // 완성! 회전 빛줄기 + 요리 등장
    rays(cx, cy - 20, t, d.bg[1], '#fff3c0');
    const k = ease((t - 5.0) / 0.35), sc = (2.2 - 1.2*k) * PS * 1.6, spr = dishSprite(COOK.key);
    const bounce = t < 5.6 ? Math.abs(Math.sin((t-5.0)*10))*(1-(t-5.0)/0.6)*20 : 0;
    ctx.save(); ctx.translate(snap(cx), snap(cy + 30 - bounce));
    ctx.drawImage(spr, spr.offX*sc, spr.offY*sc, spr.width*sc, spr.height*sc); ctx.restore();
    for (let i=0;i<12;i++){ const a = t*2 + i*0.52, r = 170 + Math.sin(t*5+i)*20; const on = Math.sin(t*9+i*1.3) > 0;
      if (on){ const x = cx + Math.cos(a)*r*1.4, y = cy - 30 + Math.sin(a)*r*0.6; px(x, y-6, 3, 15, '#ffffff'); px(x-6, y-1, 15, 3, '#ffffff'); } }
  } else drawJudging(t, d, cx, cy);
  if (t > 6.8 && t < 7.15){ const f = t < 7.0 ? (t - 6.8)/0.2 : 1 - (t - 7.0)/0.15; ctx.fillStyle = `rgba(255,255,255,${clamp(f,0,1)})`; ctx.fillRect(0,0,W,H); }
  if (t > 4.6 && t < 5.25){ const f = t < 5.0 ? (t - 4.6)/0.4 : 1 - (t - 5.0)/0.25; ctx.fillStyle = `rgba(255,255,255,${clamp(f,0,1)})`; ctx.fillRect(0,0,W,H); }
}
// 심사: 7.0 등장 → 7.8~9.2 차례로 맛보기 → 9.4 감탄(눈 별, 입에서 빛) → 10.4 점수판 → 11.0 통과 도장
const JUDGES = ['judgeTomato','judgeRice','judgeEggplant'];
function drawJudging(t, d, cx, cy){
  const react = t >= 9.4;
  if (react) rays(cx, cy - 40, t*1.6, '#ffb83a', '#fff6c0');
  else {
    ctx.fillStyle = '#8a2a2a'; ctx.fillRect(0,0,W,H);
    for (let x=0;x<W;x+=60) px(x, 0, 30, H, '#a83a32');
    px(0, 0, W, 24, '#5a1a1a');
  }
  const gap = PORTRAIT ? W*0.31 : 230, s = PS*(PORTRAIT ? 1.2 : 1.45);
  const tableY = snap(H*0.62);
  JUDGES.forEach((art, i) => {
    const jx = cx + (i-1)*gap;
    const intro = ease((t - 7.0 - i*0.12) / 0.3);
    const t0 = 7.8 + i*0.45, chew = t > t0 + 0.35 && t < t0 + 0.75 ? Math.abs(Math.sin((t-t0)*30))*6 : 0;
    const hop = react ? Math.abs(Math.sin((t-9.4)*8 + i))*18 : 0;
    const jy = tableY + 12 + (1 - intro)*300 - chew - hop;
    ctx.save(); ctx.translate(snap(jx), snap(jy));
    const spr = blitChar(art, 'i', 0, false, s, react);
    ctx.restore();
    // 입에서 나오는 빛줄기
    if (react && t < 10.6){
      const my = jy + spr.offY*s*0.42, k = (t - 9.4)/1.2;
      ctx.save(); ctx.globalAlpha = 0.85 - k*0.5; ctx.fillStyle = '#fff8c0';
      ctx.beginPath(); ctx.moveTo(jx - 9, my); ctx.lineTo(jx - 60 - k*40, my - 260); ctx.lineTo(jx + 60 + k*40, my - 260); ctx.lineTo(jx + 9, my); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // 숟가락
    if (t > t0 && t < t0 + 0.9){
      const k = clamp((t - t0)/0.35, 0, 1), back = t > t0 + 0.55 ? clamp((t - t0 - 0.55)/0.3,0,1) : 0;
      const sx0 = jx + 40, sy0 = tableY + 40, sx1 = jx + 12, sy1 = jy + spr.offY*s*0.4;
      const sx = lerp(lerp(sx0, sx1, k), sx0, back), sy = lerp(lerp(sy0, sy1, k), sy0, back);
      px(sx, sy - 3, 30, 6, '#d8dee6'); px(sx - 9, sy - 6, 12, 12, '#d8dee6'); px(sx - 6, sy - 3, 6, 6, d.soup);
    }
    // 점수판
    if (t > 10.4 + i*0.18){
      const k = ease((t - 10.4 - i*0.18)/0.2), cy2 = jy + spr.offY*s - 70 + (1-k)*40;
      px(jx - 39, cy2 - 33, 78, 60, '#2a1c14'); px(jx - 33, cy2 - 27, 66, 48, '#ffffff');
      ctx.save(); ctx.font = `bold 34px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#e0402a'; ctx.fillText('10', jx, cy2 + 10); ctx.restore();
    }
  });
  // 심사 테이블
  px(0, tableY, W, H - tableY, '#fff6e8'); px(0, tableY, W, 9, '#ffffff'); px(0, tableY + 9, W, 6, '#e8d8c0');
  for (let x=0;x<W;x+=48) px(x, tableY + 30, 24, 6, '#f0c8c8');
  JUDGES.forEach((art, i) => { const jx = cx + (i-1)*gap, spr = dishSprite(COOK.key), sc = PS*0.7;
    ctx.save(); ctx.translate(snap(jx), snap(tableY + 66)); ctx.drawImage(spr, spr.offX*sc, spr.offY*sc, spr.width*sc, spr.height*sc); ctx.restore(); });
  // 환호하는 보리와 친구들
  if (t > 11.0){
    const cast = ['hero', ...d.ing];
    cast.forEach((art, i) => { const side = i % 2 ? 1 : -1, slot = Math.floor(i/2);
      const x = cx + side*((PORTRAIT ? 90 : 250) + slot*(PORTRAIT ? 80 : 110)), jump = Math.max(0, Math.sin((t - 11.0)*9 + i))*30;
      ctx.save(); ctx.translate(snap(x), snap(H - 12 - jump)); blitChar(art, 'i', 0, side > 0, PS*1.2, true); ctx.restore(); });
  }
}
function slamText(str, x, y, size, t0, col, stroke='#2a1c14', skew=-0.18){
  const t = COOK.t - t0; if (t < 0) return;
  const k = ease(t / 0.22), sc = 3 - 2*k;
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, skew, 1, 0, 0); ctx.scale(sc, sc);
  ctx.globalAlpha = Math.min(1, t/0.1);
  ctx.font = `bold ${size}px ${FONT}`;
  const fitW = ctx.measureText(str).width + size*0.5, maxW = W - 24;   // 긴 요리 이름은 화면에 맞게 줄임
  if (fitW > maxW){ size = Math.floor(size * maxW / fitW); ctx.font = `bold ${size}px ${FONT}`; }
  ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.lineWidth = size*0.28; ctx.strokeStyle = stroke; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = col; ctx.fillText(str, 0, 0);
  ctx.restore();
}
function drawCookOverlay(){
  const t = COOK.t, d = DISHES[COOK.key], P0 = PORTRAIT;
  if (t < 1.1){ slamText('요리 개시!!', W/2, H*0.32, P0 ? 52 : 64, 0.1, '#fff36a'); once('go', () => SFX.play('boss')); }
  if (t > 1.2 && t < 3.2){ d.ing.forEach((a,i) => { if (t > 1.8 + i*0.55 && t < 2.6 + i*0.55) slamText('퐁!', W/2 + 30 + (i-1)*60, H*0.3, 34, 1.8 + i*0.55, '#ffffff', '#c8432a', 0); }); }
  if (t > 3.2 && t < 4.7){ const alt = Math.floor(t*4) % 2; slamText(alt ? '보글보글!!' : '탁탁탁!!', W/2 + (alt?-120:140), H*0.24 + (alt?0:30), P0 ? 34 : 44, 3.2 + Math.floor((t-3.2)*4)/4, alt ? '#ffd84a' : '#ffffff', '#c8432a'); once('boil', () => SFX.play('heavy')); }
  if (t > 5.0 && t < 7.0){
    once('done', () => { SFX.play('boom'); SFX.play('win'); });
    slamText(`${d.name} 완성!!`, W/2, H*(P0 ? 0.17 : 0.2), P0 ? 34 : 50, 5.05, '#ffffff', '#c8432a');
  }
  if (t > 7.0 && t < 7.9) slamText('심사 시작!', W/2, H*0.16, P0 ? 34 : 44, 7.1, '#ffffff', '#5a1a1a');
  if (t > 7.8 && t < 9.4){ JUDGES.forEach((a,i) => { const t0 = 8.15 + i*0.45; if (t > t0 && t < t0 + 0.5) slamText('냠…', W/2 + (i-1)*(P0 ? W*0.31 : 230), H*0.2, 26, t0, '#ffffff', '#5a1a1a', 0); }); }
  if (t >= 9.4){
    once('wow', () => { SFX.play('boss'); SFX.play('win'); });
    if (t < 10.6) slamText('맛있다~!!!', W/2, H*0.17, P0 ? 46 : 64, 9.45, '#fff36a', '#c8432a');
    if (t > 10.4) once('score', () => SFX.play('coin'));
  }
  if (t > 11.0){
    once('stamp', () => SFX.play('up'));
    slamText(d.result, W/2, H*(P0 ? 0.5 : 0.52), P0 ? 40 : 60, 11.0, '#fff36a', '#5a2a8a', -0.1);
    if (t > 11.8){ ctx.save(); ctx.globalAlpha = 0.6 + Math.sin(t*5)*0.4; ctx.font = `16px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#2a1c14'; ctx.fillText('화면을 누르면 계속', W/2, H - 14); ctx.restore(); }
  }
}
// 실제 시간(약 7초) → 연출 타임라인(12.8초) 압축 매핑
const COOK_MAP = [[0,0],[0.6,1.0],[1.9,3.2],[2.8,4.6],[3.05,5.0],[4.0,6.8],[4.15,7.15],[5.0,9.4],[5.75,10.6],[6.2,11.0],[7.0,12.8]];
function cookTime(rt){
  for (let i=1;i<COOK_MAP.length;i++){ const [r0,t0] = COOK_MAP[i-1], [r1,t1] = COOK_MAP[i]; if (rt <= r1) return t0 + (t1-t0)*Math.max(0, rt-r0)/(r1-r0); }
  return 12.8;
}
function renderCook(dt){
  if (!COOK.fixed) COOK.rt = (COOK.rt || 0) + dt;
  COOK.t = cookTime(COOK.rt || 0);
  const sh = COOK.t > 3.2 && COOK.t < 4.8 ? 5 : (COOK.t > 5.0 && COOK.t < 5.3 ? 12 : (COOK.t > 9.4 && COOK.t < 10.0 ? 9 : (COOK.t > 11.0 && COOK.t < 11.25 ? 10 : 0)));
  ctx = WCTX; ctx.setTransform(1/PS,0,0,1/PS,0,0); ctx.imageSmoothingEnabled = false;
  if (sh) ctx.translate(snap(rand(-sh,sh)), snap(rand(-sh,sh)));
  drawCookWorld();
  ctx = MAIN; ctx.setTransform(DPR,0,0,DPR,0,0); ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0,0,W,H); ctx.drawImage(wcv, 0, 0, W, H);
  drawCookOverlay();
}
cv.addEventListener('click', () => { if (mode === 'cook' && COOK && COOK.t > 11.6) endCook(); });

function render(dt){
  if (mode === 'cook' && COOK){ renderCook(dt); return; }
  const b = BG.get(sceneTime, 1/PS);
  let camX = 0;
  if (mode === 'battle' || (mode === 'result' && G)) camX = snap(G.camX);
  else { sceneCam += dt*14; camX = snap(sceneCam % 1000); }
  const sh = (mode==='battle' && G) ? G.shake : 0;
  // 1) 월드: 저해상도 버퍼
  ctx = WCTX;
  ctx.setTransform(1/PS,0,0,1/PS,0,0); ctx.imageSmoothingEnabled = false;
  if (sh > 0) ctx.translate(snap(rand(-sh,sh)*0.7), snap(rand(-sh,sh)*0.7));
  BG.drawSky(ctx, b, camX, T);
  BG.drawGround(ctx, b, camX, GROUND, WORLD + 1200);
  const battleView = (mode === 'battle' || mode === 'result') && G;
  if (battleView){
    drawBuildings(camX);
    drawWarns(camX);
    const h = G.hero;
    if (h.dead <= 0){
      const ax = snap(h.x - camX);
      ctx.fillStyle = 'rgba(255,220,90,.16)'; ctx.fillRect(ax - HERO_BASE.aura, GROUND+3, HERO_BASE.aura*2, 18);
      ctx.fillStyle = 'rgba(255,210,70,.7)';
      for (let i=-HERO_BASE.aura; i<HERO_BASE.aura; i+=18) { ctx.fillRect(ax+i, GROUND+3, 9, 3); ctx.fillRect(ax+i, GROUND+18, 9, 3); }
    }
    const list = G.allies.concat(G.enemies); if (h.dead <= 0) list.push(h);
    list.sort((a,b) => a.y - b.y);
    drawGoalItems(camX);
    for (const u of list) drawUnit(u, camX);
    for (const p of G.projs) drawProj(p, camX);
    for (const f of G.fx) drawFx(f, camX, false);
  } else if (mode === 'title' || mode === 'map' || mode === 'shop'){
    drawParade();
  } else if (mode === 'ending'){
    drawEnding();
  } else if (mode === 'talk'){
    drawTalk(dt);
  }
  if (mode === 'battle' || mode === 'result' || mode === 'title' || mode === 'map') BG.drawForeground(ctx, b, camX, T);
  BG.drawOverlay(ctx, b, camX, T);
  // 2) 본 화면에 확대
  ctx = MAIN;
  ctx.setTransform(DPR,0,0,DPR,0,0); ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0,0,W,H);
  ctx.drawImage(wcv, 0, 0, W, H);
  // 3) 선명한 오버레이: HP 바, 숫자, 말풍선 캐릭터, HUD
  if (battleView){
    for (const u of G.allies.concat(G.enemies)) drawUnitBar(u, camX);
    for (const u of G.allies) if (u.tr && u._top !== undefined) drawTraitBadge(u, camX);
    for (const f of G.fx) drawFx(f, camX, true);
    drawItemArrows(camX);
  }
  if (mode === 'talk') drawTalkChars();
  if (mode === 'battle' && G) drawHUD();
}

function updateUI(){
  if (mode !== 'battle' || !G) return;
  for (const b of $('cards').children){
    const k = b.dataset.k; if (!k || b.classList.contains('locked')) continue;
    const d = UNITS[k];
    b.querySelector('.cd').style.height = (G.cds[k]/unitCd(k)*100) + '%';
    b.classList.toggle('poor', G.sun < unitCost(k));
    b.classList.toggle('ready', G.sun >= unitCost(k) && G.cds[k] <= 0);
    // 지금 살아 있는 마릿수 (우측 하단)
    let n = 0; for (const a of G.allies) if (a.kind === k) n++;
    const cn = b.querySelector('.ccnt'), txt = n ? '×' + n : '';
    if (cn.textContent !== txt){ cn.textContent = txt; cn.classList.remove('bump'); void cn.offsetWidth; if (n) cn.classList.add('bump'); }
  }
  $('sk_water').querySelector('.cd').style.height = (G.skill.water/waterCd()*100)+'%';
  $('sk_compost').querySelector('.cd').style.height = (G.skill.compost/compostCd()*100)+'%';
  const maxed = G.sunLv >= SUN_UP_COST.length;
  $('sunInfo').textContent = maxed ? '최대' : `Lv.${G.sunLv+1}→${G.sunLv+2} · ${SUN_UP_COST[G.sunLv]}`;
  $('sk_sun').classList.toggle('poor', maxed || G.sun < SUN_UP_COST[G.sunLv] || !!(G.goal && G.goal.nosun));
  $('sk_water').classList.toggle('poor', G.hero.dead > 0 || G.sun < WATER_SUN);
  $('sk_compost').classList.toggle('poor', G.hero.dead > 0 || G.sun < COMPOST_SUN);
}

// ---------- 꾹 누르면 설명 (PC는 마우스 올리기) ----------
const tipEl = document.createElement('div'); tipEl.id = 'tip'; document.body.appendChild(tipEl);
let lpUntil = 0;
const lpBlock = () => performance.now() < lpUntil;
function showTip(el, html){
  tipEl.innerHTML = html; tipEl.classList.add('on');
  const r = el.getBoundingClientRect(), tw = tipEl.offsetWidth, th = tipEl.offsetHeight;
  let x = r.left + r.width/2 - tw/2; x = Math.max(6, Math.min(window.innerWidth - tw - 6, x));
  let y = r.top - th - 10; if (y < 6) y = r.bottom + 10;
  tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
}
function hideTip(){ tipEl.classList.remove('on'); }
function attachTip(el, fn){
  el.__tipFn = fn;
  let timer = null;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    timer = setTimeout(() => { showTip(el, fn()); lpUntil = performance.now() + 100000; }, 380);
  });
  const end = () => { clearTimeout(timer); timer = null; if (tipEl.classList.contains('on') && lpUntil > performance.now()){ hideTip(); lpUntil = performance.now() + 350; } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('pointerleave', end);
  el.addEventListener('contextmenu', e => e.preventDefault());
  // PC 마우스만: 0.7초 멈춰 있어야 보이고, 누르면 바로 사라짐 (터치 탭에서는 안 뜸)
  let hov = null;
  el.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(hov); hov = setTimeout(() => showTip(el, fn()), 700); });
  el.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; clearTimeout(hov); hideTip(); });
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; clearTimeout(hov); hideTip(); });
}
// 말풍선은 3초 뒤 저절로 사라짐
let tipAuto = null;
new MutationObserver(() => { clearTimeout(tipAuto); if (tipEl.classList.contains('on') && !lpBlock()) tipAuto = setTimeout(hideTip, 3000); }).observe(tipEl, { attributes:true, attributeFilter:['class'] });
const pct = v => Math.round(v*100);
attachTip($('sk_water'), () => `<b>💧 물뿌리개</b>보리 곁(노란 원) 친구들<br>체력 <em>${pct(waterHeal())}%</em> 회복<br>보리 자신도 20% 회복<small>햇빛 ${WATER_SUN} · 다시 쓰기까지 ${waterCd()}초 · 단축키 Q</small>`);
attachTip($('sk_compost'), () => `<b>🍂 퇴비 폭탄</b>보리 앞쪽으로 던져요<br>범위 안 적에게 <em>${Math.round(compostDmg())}</em> 피해<br>맞은 적은 뒤로 밀려나요<small>햇빛 ${COMPOST_SUN} · 다시 쓰기까지 ${compostCd()}초 · 단축키 W</small>`);
attachTip($('sk_sun'), () => { const lv = G ? G.sunLv : 0, max = lv >= SUN_UP_COST.length; return `<b>☀️ 햇빛 강화</b>${max ? '이미 최대 단계예요' : `햇빛 <em>${SUN_UP_COST[lv]}</em>을 써서 Lv.${lv+1} → Lv.${lv+2}`}<br>햇빛 충전 속도 +2/초<br>햇빛 최대치 +60<small>이번 전투에서만 · 단축키 E</small>`; });
attachTip($('sk_speed'), () => `<b>▶▶ 2배속</b>게임 속도를 두 배로 빠르게<small>한 번 더 누르면 원래대로</small>`);
attachTip($('sk_pause'), () => `<b>Ⅱ 일시정지</b>잠깐 멈추고 메뉴 열기<small>단축키 P</small>`);
function unitTip(k){
  const d = UNITS[k], st = unitStats(k);
  const role = d.proj ? (d.splash ? '원거리 · 범위 공격' : '원거리 공격') : (d.splash ? '근거리 · 범위 공격' : '근거리 공격');
  const ck = CLS_OF[k], strong = CLS[BEATS[ck]], weak = CLS[WEAK_TO(ck)];
  const clsLine = `${ci(ck)} ${CLS[ck].name}<br>${ci(BEATS[ck])} ${strong.name}에 강함 · ${ci(WEAK_TO(ck))} ${weak.name}에 약함`;
  const tr = traitOf(k), tn = tr ? `<br>특성: <em>${TRAITS[k][tr].name}</em> — ${TRAITS[k][tr].desc}` : '', aw = SAVE.tree[k] && SAVE.tree[k].awake ? ' · <em>각성</em>' : '';
  const tn2 = tr ? `<br>특성 <em>${TRAITS[k][tr].name}</em><br>${TRAITS[k][tr].desc}` : '';
  return `<b>${d.name}${aw}</b>${d.desc}<br>${clsLine}<br>${role}<br>체력 <em>${Math.round(st.hp)}</em> · 공격 <em>${Math.round(st.atk)}</em>${tn2}<small>햇빛 ${unitCost(k)} · 다시 부르기 ${Math.round(unitCd(k)*10)/10}초 · Lv.${SAVE.lv[k]}<br>★레어 8% (×1.5)<br>◆유니크 1.5% (×2.2)</small>`;
}

// ---------- 입력 ----------
document.addEventListener('pointerdown', () => { SFX.resume(); if (mode==='battle' && G) SFX.music(G.boss ? 'boss' : 'battle'); else SFX.music('field'); }, { capture:true });
document.addEventListener('keydown', () => SFX.resume(), { capture:true });
document.addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('.card')) SFX.play('click', 0.03); }, { capture:true });
const muteBtn = $('muteBtn');
const syncMute = () => { muteBtn.textContent = SFX.muted ? '🔇' : '🔊'; };
muteBtn.onclick = e => { e.stopPropagation(); SFX.setMuted(!SFX.muted); syncMute(); };
syncMute();
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (mode === 'talk' && (k === ' ' || k === 'enter')){ e.preventDefault(); if (!e.repeat) advanceTalk(); return; }
  if (k === 'arrowleft' || k === 'a'){ keys.left = true; e.preventDefault(); }
  else if (k === 'arrowright' || k === 'd'){ keys.right = true; e.preventDefault(); }
  if (e.repeat || mode !== 'battle') return;
  if (k >= '1' && k <= '6' && G && G.party && G.party[+k-1] !== 'ban') spawnAlly(G.party[+k-1]);
  else if (k === 'q') useWater();
  else if (k === 'w') useCompost();
  else if (k === 'e') upgradeSun();
  else if (k === 'p' || k === 'escape') togglePause();
});
window.addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 'a') keys.left = false; if (k === 'arrowright' || k === 'd') keys.right = false; });
window.addEventListener('blur', () => { keys.left = keys.right = false; });
let tapX = null;
function canvasX(e){ const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; }
cv.addEventListener('pointerdown', e => { if (mode !== 'battle' || !G) return; tapX = canvasX(e); cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (tapX !== null) tapX = canvasX(e); });
['pointerup','pointercancel','pointerleave'].forEach(ev => cv.addEventListener(ev, () => { tapX = null; keys.left = keys.right = false; }));
function tapSteer(){
  if (tapX === null || !G || G.hero.dead > 0) return;
  const tx = G.camX + tapX, dx = tx - G.hero.x;
  keys.right = dx > 12; keys.left = dx < -12;
}
function holdBtn(id, dir){
  const b = $(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); keys[dir] = true; });
  ['pointerup','pointerleave','pointercancel'].forEach(ev => b.addEventListener(ev, () => keys[dir] = false));
}
holdBtn('mvL','left'); holdBtn('mvR','right');
$('sk_water').onclick = () => { if (!lpBlock()) useWater(); }; $('sk_compost').onclick = () => { if (!lpBlock()) useCompost(); }; $('sk_sun').onclick = () => { if (!lpBlock()) upgradeSun(); };
$('sk_speed').onclick = () => { if (lpBlock()) return; speed = speed === 1 ? 2 : 1; $('sk_speed').classList.toggle('on', speed > 1); };
$('sk_pause').onclick = () => { if (!lpBlock()) togglePause(); };
function togglePause(){
  if (!G) return;
  if (G.state === 'play'){ G.state = 'pause'; $('pGoal').innerHTML = G.goal ? `<b>이번 목표: ${G.goal.desc}</b><br>${goalHow(G.goal)}` : ''; $('pGoal').style.display = G.goal ? '' : 'none'; show('pause', true); }
  else if (G.state === 'pause'){ G.state = 'play'; show('pause', false); }
}
$('pResume').onclick = togglePause;
$('pTips').onclick = () => { SAVE.tips = {}; store.set('bori3_tips', {}); persist(); $('pTips').textContent = '설명이 다시 나와요 ✓'; };
$('pRetry').onclick = () => { show('pause', false); startBattle(G.si); };
$('pMap').onclick = () => { show('pause', false); G = null; toMap(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.state === 'play' && mode === 'battle') togglePause(); });

// ---------- 세로 화면: 스킬·이동 버튼을 맵 위에 겹치기 ----------
if (PORTRAIT){
  const stage = $('stage');
  stage.appendChild($('skills')); stage.appendChild($('mvL')); stage.appendChild($('mvR'));
  const pm = document.createElement('button'); pm.id = 'pMute'; pm.textContent = '소리 끄기/켜기';
  pm.onclick = () => { SFX.setMuted(!SFX.muted); syncMute(); };
  $('pause').querySelector('.rbtns').appendChild(pm);
}
// ---------- 세로 화면: 화면 높이에 맞추기 ----------
function fitPortrait(){
  if (!PORTRAIT) return;
  const vh = (window.visualViewport ? window.visualViewport.height : window.innerHeight);
  const vw = window.innerWidth;
  const hud = $('hud'), tb = $('talkBox');
  const below = hud.classList.contains('on') ? hud.offsetHeight + 8 : tb.classList.contains('on') ? tb.offsetHeight + 30 : 0;
  const maxH = vh - below - 24;
  const w = Math.max(220, Math.min(vw - 12, Math.floor(maxH * W / H)));
  const stage = $('stage');
  stage.style.width = w + 'px'; stage.style.margin = '0 auto';
  const ch = w * H / W;
  document.documentElement.style.setProperty('--ch', ch + 'px');
  document.documentElement.style.setProperty('--cs', String(w / W));
}
window.addEventListener('resize', fitPortrait);
if (window.visualViewport) window.visualViewport.addEventListener('resize', fitPortrait);
setInterval(fitPortrait, 400);


// ===================== 처음 하는 사람을 위한 설명 (코치) =====================
// info: 게임을 멈추고 설명 → "알겠어요" / wait: 게임은 흘러가고, 해 보라는 안내만 (조건이 되면 넘어감)
// 본 설명은 별도 칸에도 기록 (다른 탭·예전 화면이 옛 저장으로 덮어써도 다시 안 뜨게 합침)
const tipsSeen = () => { SAVE.tips = Object.assign({}, store.get('bori3_tips') || {}, SAVE.tips || {}); return SAVE.tips; };
const tipsSave = () => { store.set('bori3_tips', Object.assign({}, store.get('bori3_tips') || {}, SAVE.tips || {})); persist(); };
function cvRect(x, y, w, h){ const r = cv.getBoundingClientRect(), k = r.width / W; return { left:r.left + x*k, top:r.top + y*k, width:w*k, height:h*k }; }
function elRect(sel){ const e = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!e || !e.offsetParent) return null; const r = e.getBoundingClientRect(); return { left:r.left, top:r.top, width:r.width, height:r.height }; }
function unionRect(a, b){ if (!a) return b; if (!b) return a; const l = Math.min(a.left,b.left), t = Math.min(a.top,b.top); return { left:l, top:t, width:Math.max(a.left+a.width,b.left+b.width)-l, height:Math.max(a.top+a.height,b.top+b.height)-t }; }
const worldRect = (x, y, w, h) => cvRect(x - G.camX, y, w, h);
const HUD_HALF = () => PORTRAIT ? (W - 24)/2 : 262;
const TG = {
  nestHud: () => cvRect(PORTRAIT ? 16 + HUD_HALF() : W - 272, 8, HUD_HALF(), 64),
  sunHud:  () => cvRect(8, 76, HUD_HALF(), 40),
  card: i => () => elRect(document.querySelectorAll('#cards .card')[i]),
  hero:    () => worldRect(G.hero.x - 40, G.hero.y - 110, 80, 120),
  aura:    () => worldRect(G.hero.x - HERO_BASE.aura, G.hero.y - 110, HERO_BASE.aura*2, 140),
  skills:  () => unionRect(elRect('#sk_water'), elRect('#sk_compost')),
  sunBtn:  () => elRect('#sk_sun'),
  moveBtns:() => PORTRAIT ? unionRect(elRect('#mvL'), elRect('#mvR')) : elRect('#mvR') || TG.hero(),
  nav: k => () => elRect(`#navbar [data-nav=${k}]`),
};
function coachShow(o){
  coachClose(true);
  COACH = o; COACH_HOLD = !o.wait && mode === 'battle';
  const el = $('coach');
  el.className = 'on ' + (o.wait ? 'wait' : 'info');
  $('coachTitle').innerHTML = o.title; $('coachBody').innerHTML = o.body;
  $('coachBtn').style.display = o.wait ? 'none' : '';
  $('coachHint').style.display = o.wait ? '' : 'none';
  $('coachHint').innerHTML = o.hint || '👆 직접 해 보세요';
  SFX.play('click');
  coachPlace();
}
function coachClose(silent){
  if (!COACH) return;
  const done = COACH.done; COACH = null; COACH_HOLD = false; $('coach').className = '';
  if (!silent && done) done();
}
$('coachBtn').onclick = () => coachClose(false);
function coachPlace(){
  if (!COACH) return;
  const ring = $('coachRing'), box = $('coachBox');
  let r = null; try { r = COACH.target ? COACH.target() : null; } catch(e){ r = null; }
  const vw = innerWidth, vh = (window.visualViewport ? visualViewport.height : innerHeight);
  if (r){
    const pad = 6;
    ring.style.display = ''; ring.style.left = (r.left - pad) + 'px'; ring.style.top = (r.top - pad) + 'px';
    ring.style.width = (r.width + pad*2) + 'px'; ring.style.height = (r.height + pad*2) + 'px';
  } else ring.style.display = 'none';
  const bw = Math.min(360, vw - 20); box.style.width = bw + 'px';
  const bh = box.offsetHeight || 140;
  let top;
  if (!r) top = vh*0.32;
  else if (r.top + r.height/2 > vh*0.5) top = Math.max(8, r.top - bh - 16);
  else top = Math.min(vh - bh - 8, r.top + r.height + 16);
  let left = r ? r.left + r.width/2 - bw/2 : vw/2 - bw/2;
  box.style.left = Math.max(10, Math.min(vw - bw - 10, left)) + 'px'; box.style.top = top + 'px';
}
// 한 번만 보여 주는 설명
function tipOnce(key, o){
  const seen = tipsSeen(); if (seen[key] || COACH) return false;
  seen[key] = 1; tipsSave(); coachShow(o); return true;
}
const PC_KEYS = !PORTRAIT;
// ---- 목표 스테이지: 스테이지마다 클리어 방법 ----
function goalHow(g){
  if (g.type === 'harvest') return `<b>${g.item}</b>가 들판에 <b>하나씩</b> 떨어져요. (반짝이는 게 보여요)<br>① 보리를 그 위로 데려가서<br>② <b>잠깐 서 있으면</b> 초록 게이지가 차고 주워져요.<br><b>${g.n}개</b> 모으면 승리! 둥지는 안 부숴도 돼요.<br><small>멀리 떨어진 건 친구들을 먼저 보내 길을 열어 주세요.</small>`;
  if (g.type === 'escort') return `헛간에서 <b>${g.what} 수레</b>가 출발해요.<br>수레는 <b>보리가 곁에 있을 때만</b> 굴러가요.<br>보리가 멀리 가거나 쓰러지면 멈추고, 앞을 적이 막아도 멈춰요.<br>수레가 둥지 앞까지 가면 승리, <b>부서지면 패배!</b><br><small>회복 스킬로 수레도 고칠 수 있어요.</small>`;
  if (g.type === 'survive') return `<b>${Math.round(g.t/60)}분</b> 동안 헛간을 지키면 승리!<br>둥지는 방벽에 막혀 부술 수 없어요.<br>감자 방패병을 앞에 세워 버티세요.<br><small>별: 끝날 때 헛간 체력 70% 이상 ★★★, 40% 이상 ★★</small>`;
  if (g.nosun) return `이번엔 <b>햇빛+를 쓸 수 없어요.</b><br>기본 햇빛만으로 둥지를 부숴야 해요.<br>싼 친구를 아껴 쓰고, 적을 잡아 햇빛을 모으세요.`;
  if (g.party) return `이번엔 <b>${g.party}명만</b> 데리고 가요.<br>나머지 카드 칸은 막혀 있어요.<br>시작 띠의 적 병과를 보고 유리한 친구를 고르세요.`;
  return g.desc;
}
const goalPanelRect = () => cvRect(PORTRAIT ? 8 : W/2 - 200, PORTRAIT ? 228 : 64, PORTRAIT ? W - 16 : 400, 40);

// ---- 1스테이지: 하나씩 차근차근 ----
const S1 = [
  { when: () => G.time >= 2.6, title:'목표', target: TG.nestHud,
    body:'오른쪽 끝 <b>잡초 둥지</b>를 부수면 <b>승리!</b><br>왼쪽 <b>할머니 헛간</b>이 부서지면 패배예요.<br>둘의 체력은 여기서 볼 수 있어요.' },
  { title:'햇빛', target: TG.sunHud,
    body:'이 노란 게이지가 <b>햇빛</b>이에요.<br>저절로 차오르고, 해충을 잡으면 더 들어와요.<br>채소 친구를 부르거나 스킬을 쓸 때 써요.' },
  { title:'채소 친구 부르기', target: TG.card(0), wait: () => G.allies.length >= 1,
    body:`<b>새싹콩 카드</b>를 눌러 불러 보세요!<br>카드의 숫자는 필요한 햇빛이에요.${PC_KEYS ? '<br><small>키보드 숫자 1로도 돼요</small>' : ''}` },
  { title:'보리 움직이기', target: TG.moveBtns, wait: () => G.hero.x >= 520,
    body:`보리를 앞으로 보내 보세요!<br>${PORTRAIT ? '▶ 버튼이나, 가고 싶은 쪽 <b>화면을 누르고 있으면</b> 걸어가요.' : '▶ 버튼, 키보드 <b>A · D</b>, 또는 화면을 누르고 있으면 걸어가요.'}` },
  { title:'보리의 응원', target: TG.aura,
    body:'보리 발밑의 <b>노란 바닥</b> 안에 있는 친구는<br>공격력이 <b>1.4배</b>가 돼요!<br>보리는 친구들 곁에 두는 게 좋아요.' },
  { when: () => G.enemies.some(e => !e.hidden && e.x < G.camX + W - 40), title:'해충 등장!', target: () => { const e = G.enemies.find(e => !e.hidden && e.x < G.camX + W - 40); return e ? worldRect(e.x - 34, e.y - 70, 68, 76) : null; },
    body:'채소 친구들은 알아서 앞으로 가서 싸워요.<br>계속 불러서 줄을 세워 주세요.<br>카드 오른쪽 아래 <b>×숫자</b>는 지금 살아 있는 수예요.' },
  { when: () => G.time - G.coachT >= 5, title:'당근 창병', target: TG.card(1), wait: () => G.allies.some(a => a.kind === 'carrot'),
    body:'<b>당근 창병</b>은 긴 창으로<br>앞 친구 너머의 적을 찔러요.<br>햇빛이 <b>30</b> 모이면 불러 보세요!' },
  { when: () => G.time - G.coachT >= 4, title:'스킬 두 가지', target: TG.skills,
    body:'<b>회복</b>: 보리 주변 친구들의 체력을 채워요.<br><b>폭탄</b>: 보리 앞쪽으로 퇴비 폭탄을 던져 적 무리를 날려요.<br>둘 다 햇빛을 쓰고, 쓰고 나면 잠시 기다려야 해요.' },
  { when: () => G.time - G.coachT >= 5 || G.sun >= 85, title:'햇빛+', target: TG.sunBtn,
    body:'햇빛이 넉넉할 때 <b>햇빛+</b>를 누르면<br>햇빛이 더 빨리 차요.<br>단계가 오를수록 비싸지니 타이밍을 골라요.' },
  { when: () => G.time - G.coachT >= 3, title:'이제 둥지로!', target: TG.nestHud,
    body:'친구들을 계속 불러 잡초 둥지까지 밀고 가요.<br><b>빨리 깰수록 별을 많이</b> 받아요.<br>★★★를 처음 받으면 강화용 <b>씨앗</b>이 생겨요!' },
];
function coachTick(){
  if (COACH){ coachPlace(); if (COACH.wait && G && COACH.wait()){ coachClose(false); } return; }
  if (mode === 'battle' && G && G.state === 'play' && G.si === 0 && !tipsSeen().s1done){
    const i = G.s1 || 0, st = S1[i];
    if (st && (!st.when || st.when())){
      coachShow({ ...st, done: () => { G.s1 = i + 1; G.coachT = G.time; if (G.s1 >= S1.length){ tipsSeen().s1done = 1; tipsSave(); } } });
    }
  }
  if (mode === 'battle' && G && G.state === 'play' && G.goal && G.time >= 1.2){
    const g = G.goal, si = G.si;
    if (tipOnce('gs' + si, { title:`이번 목표: ${GOAL_NAME[g.type]}`, target: goalPanelRect, body: goalHow(g) })) return;
    // 수확: 처음 떨어진 재료를 직접 가리켜 줌
    if (g.type === 'harvest' && G.items.length && G.goalN === 0){
      const it = G.items[0];
      tipOnce('gi' + si, { title:`${g.item} 발견!`, target: () => G.items.includes(it) ? worldRect(it.x - 30, GROUND - 60, 60, 66) : null,
        wait: () => !G.items.includes(it) || G.goalN > 0, hint:'👆 보리를 이 위에 세워 두세요', body:`여기 떨어졌어요! 보리를 위에 세워 두면<br>초록 게이지가 차고 주워져요.` });
    }
    // 호위: 수레 위치를 한 번 보여 줌
    if (g.type === 'escort' && G.cart && G.time >= 1.5) tipOnce('gc' + si, { title:'이게 수레예요', target: () => G.cart && G.cart.hp > 0 ? worldRect(G.cart.x - 40, G.cart.y - 80, 80, 86) : null,
      body:'<b>보리를 수레 곁에</b> 두면 수레가 굴러가요.<br>친구들을 불러 앞길을 열어 주세요.' });
  }
  if (mode === 'map'){
    if (SAVE.seeds > 0) tipOnce('seed', { title:'씨앗이 생겼어요!', target: TG.nav('shop'), body:'★★★를 처음 받으면 <b>씨앗</b>이 1개 생겨요.<br>아래 <b>강화 트리</b>에서 채소를 한 칸씩 강하게 만들 수 있어요.' });
    else if (SAVE.gold > 0) tipOnce('gold', { title:'황금 씨앗!', target: TG.nav('shop'), body:'보스를 처음 이기면 <b>황금 씨앗</b>이 생겨요.<br>강화 트리에서 채소의 <b>특성</b>(특수 능력)을 고르거나,<br>마지막엔 <b>각성</b>에 써요.' });
  }
}

// ---------- 루프 ----------
let last = performance.now();
function loop(now){
  const raw = Math.min(0.05, (now - last)/1000); last = now;
  T += raw;
  if (mode === 'battle' && G && G.state === 'play'){ tapSteer(); const n = speed; if (!COACH_HOLD) for (let i=0;i<n;i++) update(raw); }
  coachTick();
  render(raw); updateUI();
  requestAnimationFrame(loop);
}
// 테스트용 훅
window.__bori = { iconCanvas, startCook: (k) => startCook(k, () => {}), showTipFor: el => { const f = el.__tipFn; if (f) showTip(el, f()); }, hideTip, sprite, toShop, startCook, cookAt:(t)=>{ if (COOK){ COOK.fixed = true; COOK.rt = t; renderCook(0); } }, step:(n,dt=1/30)=>{ for(let i=0;i<n && G && G.state==='play';i++) update(dt); }, get G(){ return G; }, startBattle, spawnAlly, spawnEnemy:(k)=>spawnEnemy(k), toMap, toShop, startTalk, SAVE:()=>SAVE, setSave:(s)=>{ SAVE=s; persist(); }, summonBoss:()=>summonBoss(), goStage, keys };
(document.fonts && document.fonts.load ? document.fonts.load(`20px "Jua"`).catch(()=>{}) : Promise.resolve()).finally(() => {});
toTitle();
requestAnimationFrame(loop);
})();
