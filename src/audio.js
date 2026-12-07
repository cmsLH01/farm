// ================= 사운드: WebAudio 합성 (파일 없음) =================
const SFX = (() => {
let ac = null, master = null, musicGain = null, sfxGain = null, muted = false;
try { muted = localStorage.getItem('bori2_mute') === '1'; } catch(e){}
const last = {};
function init(){
  if (ac) return true;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ac.destination);
    sfxGain = ac.createGain(); sfxGain.gain.value = 0.55; sfxGain.connect(master);
    musicGain = ac.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
    return true;
  } catch(e){ ac = null; return false; }
}
function resume(){ if (init() && ac.state === 'suspended') ac.resume(); }
function tone(freq, dur, type='square', vol=0.3, slide=0, when=0, dest){
  if (!ac) return;
  const t = ac.currentTime + when;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq*slide), t+dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t+0.01); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  o.connect(g); g.connect(dest || sfxGain); o.start(t); o.stop(t+dur+0.02);
}
let noiseBuf = null;
function noise(dur, vol=0.3, hp=800, when=0){
  if (!ac) return;
  if (!noiseBuf){ noiseBuf = ac.createBuffer(1, ac.sampleRate*0.6, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1; }
  const t = ac.currentTime + when;
  const s = ac.createBufferSource(); s.buffer = noiseBuf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hp; f.Q.value = 0.8;
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t); s.stop(t+dur+0.02);
}
const LIB = {
  click:  () => tone(660, 0.07, 'triangle', 0.25, 1.3),
  summon: () => { tone(520, 0.08, 'square', 0.12, 1.5); tone(780, 0.1, 'triangle', 0.18, 1.3, 0.06); },
  hit:    () => { noise(0.07, 0.25, 1400); tone(180, 0.06, 'square', 0.08, 0.6); },
  heavy:  () => { noise(0.18, 0.4, 400); tone(110, 0.18, 'sawtooth', 0.15, 0.5); },
  shoot:  () => tone(900, 0.07, 'square', 0.08, 0.5),
  magic:  () => { tone(1200, 0.18, 'sine', 0.15, 0.5); tone(1800, 0.12, 'sine', 0.08, 0.7, 0.03); },
  coin:   () => { tone(1320, 0.05, 'square', 0.07); tone(1760, 0.08, 'square', 0.07, 1, 0.05); },
  boom:   () => { noise(0.4, 0.5, 300); tone(90, 0.35, 'sine', 0.35, 0.4); },
  heal:   () => { [660,880,1100].forEach((f,i)=>tone(f, 0.14, 'sine', 0.15, 1, i*0.07)); },
  boss:   () => { tone(110, 0.6, 'sawtooth', 0.2, 0.9); tone(165, 0.6, 'sawtooth', 0.15, 0.9, 0.1); noise(0.5, 0.25, 200); },
  die:    () => tone(420, 0.16, 'triangle', 0.12, 0.4),
  win:    () => { [523,659,784,1046].forEach((f,i)=>tone(f, 0.22, 'square', 0.12, 1, i*0.12)); tone(1046, 0.5, 'triangle', 0.15, 1, 0.5); },
  lose:   () => { [392,330,262,196].forEach((f,i)=>tone(f, 0.25, 'triangle', 0.15, 1, i*0.16)); },
  blip:   () => tone(820 + Math.random()*120, 0.03, 'square', 0.035),
  up:     () => { [523,784,1046].forEach((f,i)=>tone(f, 0.12, 'square', 0.1, 1, i*0.06)); },
};
function play(name, gap=0.05){
  if (!ac || muted) return;
  const now = ac.currentTime;
  if (last[name] && now - last[name] < gap) return;
  last[name] = now; LIB[name] && LIB[name]();
}

// ---- 배경음악: 간단한 시퀀서 ----
const N = (n) => 440 * Math.pow(2, (n-69)/12);
const SONGS = {
  field: { bpm:118, lead:[72,74,76,79, 76,74,72,0, 74,76,79,81, 79,76,74,0, 72,74,76,79, 81,79,76,74, 72,0,67,69, 72,0,0,0],
           bass:[48,0,55,0, 48,0,55,0, 50,0,57,0, 50,0,57,0, 53,0,60,0, 53,0,60,0, 48,0,55,0, 48,0,55,0] },
  battle:{ bpm:140, lead:[76,0,79,76, 74,0,72,74, 76,79,81,0, 79,0,76,0, 72,0,74,76, 79,0,76,74, 72,74,72,69, 67,0,0,0],
           bass:[45,45,52,45, 43,43,50,43, 41,41,48,41, 43,43,50,43, 45,45,52,45, 43,43,50,43, 41,41,48,41, 43,0,43,0] },
  boss:  { bpm:150, lead:[69,0,72,0, 71,69,68,0, 69,0,76,0, 75,0,72,0, 69,0,72,0, 71,69,68,0, 64,65,68,71, 69,0,0,0],
           bass:[33,33,45,33, 33,33,45,33, 29,29,41,29, 32,32,44,32, 33,33,45,33, 33,33,45,33, 29,29,41,29, 28,28,40,28] },
};
let song = null, step = 0, nextT = 0, timer = null;
function music(name){
  if (song === name) return;
  song = name; step = 0;
  if (!ac) return;
  nextT = ac.currentTime + 0.05;
  if (!timer) timer = setInterval(tick, 40);
}
function tick(){
  if (!ac || !song) return;
  const s = SONGS[song], dt = 60 / s.bpm / 2;
  while (nextT < ac.currentTime + 0.15){
    const i = step % s.lead.length;
    if (!muted){
      if (s.lead[i]) tone(N(s.lead[i]), dt*0.9, 'square', 0.09, 1, nextT - ac.currentTime, musicGain);
      if (s.bass[i]) tone(N(s.bass[i]), dt*0.95, 'triangle', 0.22, 1, nextT - ac.currentTime, musicGain);
      if (song !== 'field' && i % 4 === 0) { /* 킥 */ tone(70, 0.08, 'sine', 0.25, 0.5, nextT - ac.currentTime, musicGain); }
    }
    nextT += dt; step++;
  }
}
function setMuted(m){
  muted = m; try { localStorage.setItem('bori2_mute', m ? '1' : '0'); } catch(e){}
  if (master) master.gain.value = m ? 0 : 0.8;
}
return { resume, play, music, setMuted, get muted(){ return muted; } };
})();
