// Chiêu của Lực Sĩ (id 9), thuần vật lý: vệt tạ, bụi, tia lửa kim loại, sóng xung kích. vungTa: đánh thường. nenTa: Tạ Nện Địa Chấn, mốc giây ở NHIP9 trong js/ult.js.
import * as THREE from 'three';
import { NHIP9 } from './ult.js';
import { DAP9 } from './luc-si.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, smoke, basic, solid, flat, puff } from './vfx-dia-chan.js';
import { to } from './vfx-khong-lo.js';
import { STONES } from './nguoi-da.js';
const DAT = [to(STONES.da1, '#7d5a3a'), to(STONES.da3, '#5f432b'), to(STONES.da2, '#94704a')], CAM = '#ffb45a', TR = '#fff6e4';
const huong = (F, w) => { F.list[F.list.length - 1].m.rotation.y = w; };
const song = paint(256, (x, h) => { const g = x.createRadialGradient(h, h, h * .55, h, h, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.72, 'rgba(214,158,96,.5)'); g.addColorStop(.88, 'rgba(255,246,228,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); });
// sóng nửa vòng quét về phía trước (+z), hai đầu mờ dần
const songNua = paint(512, (x, h) => { for (let i = 0; i < 60; i++) { const a0 = i / 60 * PI, m = Math.sin((i + .5) / 60 * PI) ** .55; for (const [r, w, c, o] of [[.74, .3, '205,146,84', .42], [.84, .14, '255,205,140', .7], [.9, .055, '255,250,238', 1]]) { x.strokeStyle = `rgba(${c},${o * m})`; x.lineWidth = h * w; x.beginPath(); x.arc(h, h, h * r, a0 - .004, a0 + PI / 60 + .004); x.stroke(); } } });
// mặt đất lún và nứt, không phát sáng
const lun = paint(512, (x, h) => { let q = 29; const R = () => (q = q * 16807 % 2147483647) / 2147483647; radial(x, h, [[0, 'rgba(62,42,26,.85)'], [.45, 'rgba(92,64,40,.55)'], [1, 'rgba(110,80,50,0)']]); for (let i = 0; i < 13; i++) { let a = i / 13 * TAU + R() * .3, r = h * .06, px = h + Math.cos(a) * r, py = h + Math.sin(a) * r; const end = h * (.45 + R() * .42); while (r < end) { r += h * (.06 + R() * .07); a += (R() - .5) * .5; const nx = h + Math.cos(a) * r, ny = h + Math.sin(a) * r; for (const [c, w] of [['rgba(30,19,11,.95)', 13], ['rgba(170,126,80,.5)', 3]]) { x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = Math.max(1, w * (1 - r / end)); x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); } px = nx; py = ny; } } });
const bui = (F, p, n, r, T, g0 = 0, g1 = TAU, xa = .7) => { for (let i = 0; i < n; i++) { const q = g0 + (i + .5 + rnd(-.35, .35)) / n * (g1 - g0); puff(F, V(p.x, .5, p.z), smoke, ['#c9a982', '#a98660', '#dcc6a4'][i % 3], T * rnd(.8, 1.15), 0, (o, k) => { const d = r * (.35 + xa * ease(k)); o.position.set(p.x + Math.sin(q) * d, .4 + k * r * .28, p.z + Math.cos(q) * d); return [r * (.45 + .55 * ease(k)), .7 * Math.min(1, k * 8) * (1 - k)]; }); } };
const manh = (F, p, n, r, len, s, T, g0 = 0, g1 = TAU) => { for (let i = 0; i < n; i++) { const q = g0 + (i + rnd(.1, .9)) / n * (g1 - g0), v = rnd(.5, 1.1) * r, u = rnd(.7, 1.2) * len, z = s * rnd(.5, 1.3), w = rnd(5, 13); solid(F, DAT[i % 3], T, (m, k) => { const t = k * T; m.position.set(p.x + Math.sin(q) * v * (.3 + k), Math.max(-z * k * 2, u * 2 * t - 14 * t * t + .1), p.z + Math.cos(q) * v * (.3 + k)); m.rotation.set(t * w, q, t * w * .7); m.scale.setScalar(z); }); } };
const lua = (F, p, n, r) => { for (let i = 0; i < n; i++) { const d = V(rnd(-1, 1), rnd(-.1, 1), rnd(-1, 1)).normalize(), L = rnd(.5, 1) * r; F.add('octa', i % 2 ? CAM : TR, rnd(.18, .32), o => { o.renderOrder = 10; o.quaternion.setFromUnitVectors(V(0, 1, 0), d); }, (o, k) => { o.position.copy(p).addScaledVector(d, L * ease(k)); o.scale.set(.045 * (1 - k), .3 * (1 - k * .6), .045 * (1 - k)); }, 1); } };
// vệt chuyển động bám theo đúng đầu tạ thật: ghi lại đường đi của hai điểm trên thanh tạ rồi nối thành dải
function vetTa(F, u, x0, x1, T, song = .2, op = .8) {
  const J = F.noi?.(u.uid); if (!J?.ta) return; const M = 44, P = new Float32Array(M * 9), C = new Float32Array(M * 12), I = [], S = []; for (let i = 0; i < M - 1; i++) { const a = i * 3; I.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 4)); g.setIndex(I); const m = new THREE.Mesh(g, basic({ vertexColors: true })); m.frustumCulled = false; m.renderOrder = 5; const TT = T + song;
  F.own(m, TT, (o, k) => { const t = k * TT; if (t <= T) { J.ta.updateWorldMatrix(true, false); S.push([t, J.ta.localToWorld(V(x0, 0, 0)), J.ta.localToWorld(V((x0 + x1) / 2, 0, 0)), J.ta.localToWorld(V(x1, 0, 0))]); if (S.length > M) S.shift(); } const n = S.length; for (let i = 0; i < M; i++) { const s = S[Math.min(i, n - 1)]; if (!s) continue; const a = i < n ? clamp(1 - (t - s[0]) / song) ** 1.4 * op : 0; for (let j = 0; j < 3; j++) { P.set([s[j + 1].x, s[j + 1].y, s[j + 1].z], (i * 3 + j) * 3); C.set(j === 0 ? [.62, .5, .38, 0] : j === 1 ? [.86, .74, .58, a * .55] : [1, .97, .9, a], (i * 3 + j) * 4); } } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.setDrawRange(0, Math.max(0, n - 1) * 12); });
}

export function vungTa(F, a, b, r, u) {
  const e = V(b.x, 0, b.z), w = Math.atan2(b.x - a.x, b.z - a.z), p = V(b.x, 1.3, b.z);
  bui(F, V(a.x, 0, a.z), 4, 1.1, .5, w + PI - .9, w + PI + .9); F.wait(.17, () => vetTa(F, u, .55, 1.4, .36, .2));
  F.wait(DAP9, () => { F.quake?.(.24); puff(F, p, soft, CAM, .22, 9, (o, k) => [1.9 * (1 + k * .5), .8 * (1 - k)]); puff(F, p, soft, '#ffffff', .13, 10, (o, k) => [1.4, 1 - k]);
    for (const [rz, l] of [[.4, 2.3], [1.97, 1.5], [-.5, 1.3]]) F.add('octa', TR, .16, o => { o.position.copy(p); o.lookAt(F.eye); o.rotateZ(rz); o.renderOrder = 11; }, (o, k) => o.scale.set(.07 * (1 - k), l * (.6 + .4 * k) * (1 - k * .7), .02), 1);
    flat(F, e, song, r * 1.35, .38, .2, 2, k => [.25 + .75 * ease(k), .85 * (1 - k)]); lua(F, p, 9, 1.9); bui(F, e, 6, r * .95, .6); manh(F, e, 6, r * .8, 2.4, .15, .55); });
}

export function nenTa(F, { a, c: at, u }) {
  const N = NHIP9, w = Math.atan2(at.x - a.x, at.z - a.z), d = V(Math.sin(w), 0, Math.cos(w)), g = V(a.x, 0, a.z), e = g.clone().addScaledVector(d, N.xa), R = N.r;
  /* gồng sức: bụi cuộn quanh chân, vệt gió quanh tạ */
  bui(F, g, 5, 1.3, .6); F.wait(.35, () => bui(F, g, 6, 1.5, .7)); for (let i = 0; i < 4; i++) F.wait(.15 + i * .15, () => F.ribbon(.4, .16, '#efe2cb', .22, k => { const q = i * 1.7 + k * 4.5; return V(a.x + Math.cos(q) * (1.7 - k * .4), .3 + k * 3 + i * .1, a.z + Math.sin(q) * (1.7 - k * .4)); }, .6, 14));
  F.wait(N.dap - .16, () => { vetTa(F, u, .6, 1.4, .2, .24, .85); vetTa(F, u, -.6, -1.4, .2, .24, .85); });
  /* tạ chạm đất: chớp, bụi lớn, đất lún, mảnh đất bắn sang hai bên */
  F.wait(N.dap, () => {
    F.quake?.(1.0); const p = V(e.x, .8, e.z); puff(F, p, soft, CAM, .28, 9, (o, k) => [4.2 * (1 + k * .5), .8 * (1 - k)]); puff(F, p, soft, '#ffffff', .15, 10, (o, k) => [3, 1 - k]); flat(F, e, lun, 3.6, 1.5, .17, 1, k => [.5 + .5 * ease(clamp(k * 10)), Math.min(1, (1 - k) * 2.5)]);
    flat(F, e, song, 3.6, .35, .2, 2, k => [.2 + .8 * ease(k), .9 * (1 - k)]); bui(F, e, 11, 2.6, 1.15); lua(F, p, 14, 3); for (const s of [-1, 1]) manh(F, e, 8, 3.2, 4, .24, .9, w + s * .75, w + s * 2.1); manh(F, e, 5, 3, 3.2, .2, .8, w - .6, w + .6);
    /* sóng nửa vòng lan sát đất về phía trước, bụi cuộn theo đầu sóng */
    [[0, 1, .95], [.1, .86, .65], [.2, .7, .45]].forEach(([t, s, op]) => F.wait(t, () => { flat(F, g, songNua, R * s / .9, N.lan + .18, .21, 3, k => [Math.max(.14, N.xa / R) + (1 - N.xa / R) * Math.min(1, k * (N.lan + .18) / N.lan), op * Math.min(1, (1 - k) * 3.2)]); huong(F, w); }));
    for (let i = 0; i < 13; i++) { const q = w + (i / 12 - .5) * 2.5, z = rnd(.9, 1.2); puff(F, e.clone(), smoke, ['#c9a982', '#a98660', '#dcc6a4'][i % 3], N.lan + .45, 0, (o, k) => { const t = k * (N.lan + .45), l = N.xa + (R - N.xa) * Math.min(1, t / N.lan); o.position.set(g.x + Math.sin(q) * l, .5 + k * .7, g.z + Math.cos(q) * l); return [2.1 * z * (.6 + .6 * k), .7 * Math.min(1, k * 8) * (1 - k)]; }); }
    for (let j = 1; j < 5; j++) F.wait(j / 5 * N.lan, () => { const l = N.xa + (R - N.xa) * j / 5; for (const s of [-1, 1]) { const q = w + s * rnd(.35, .95), z = V(g.x + Math.sin(q) * l, 0, g.z + Math.cos(q) * l); manh(F, z, 3, 1, 2.2, .16, .5); } F.quake?.(.25); });
  });
}
