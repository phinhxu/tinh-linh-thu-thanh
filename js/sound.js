// Âm thanh tổng hợp bằng WebAudio, không cần file nhạc.
let ac, muted = false; const last = {};
const S = { // [dạng sóng, tần số đầu, tần số cuối, giây, âm lượng]
  single: ['square', 620, 260, .06, .025], splash: ['triangle', 260, 80, .16, .07], chain: ['sawtooth', 900, 200, .1, .022], line: ['sine', 880, 330, .14, .045],
  kill: ['square', 220, 70, .1, .03], place: ['triangle', 300, 620, .14, .1], up: ['triangle', 440, 1100, .25, .1], coin: ['sine', 900, 1350, .14, .08], no: ['square', 160, 120, .14, .05],
  ult: ['sawtooth', 90, 900, .9, .1],
  jump: ['sine', 300, 620, .13, .06],
  wave: ['sawtooth', 220, 440, .35, .06], boss: ['sawtooth', 110, 55, .8, .13], gam: ['sawtooth', 95, 38, 1.3, .16], dap: ['triangle', 120, 34, .4, .16], leak: ['square', 180, 60, .3, .08], win: ['triangle', 520, 1040, .7, .12], lose: ['triangle', 330, 110, .9, .12], pull: ['sine', 380, 1200, .5, .1],
};
export function setMuted(m) { muted = m; }
export function sfx(n) {
  if (muted || !S[n]) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime; if (t - (last[n] || -1) < .07) return; last[n] = t;
    const [w, a, b, d, v] = S[n], o = ac.createOscillator(), g = ac.createGain(); o.type = w; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
  } catch { /* trình duyệt chặn âm thanh thì bỏ qua */ }
}
