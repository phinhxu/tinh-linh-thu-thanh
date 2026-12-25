// Tuyệt chiêu cấp 5 của Trấn Nguyên: Địa Tích Xuất Thế, mốc giây ở NHIP34R trong js/ult.js.
// Đất nứt, thằn lằn đá phá đất chui lên bên cạnh, dựng thân gầm một tiếng, bổ xuống cùng lúc cánh tay giáng: đất bật thành một đợt sóng đá, rồi nó tan thành đá vụn và bụi vàng.
import * as THREE from 'three';
import { NHIP34R } from './ult.js';
import { kheNut, daThat } from './vfx-khe-nut.js';
import { diaTich, HONG, MANH } from './dia-tich.js';
import { dan } from './vfx-cung-thu.js';
import { V, TAU, rnd, ease, clamp, soft, smoke, flat, puff, solid, basic, outer, wall } from './vfx-dia-chan.js';
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, nay = x => { x = clamp(x); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };
export function ultDiaTich(F, { u, c: at, a, foes, dome }) {
  const N = NHIP34R, C = V(u.x, 0, u.z); F.dcUlt = a; F.wait(1, () => { if (F.dcUlt === a) F.dcUlt = null; });
  // hướng về bầy quái; thằn lằn đứng lệch sang bên xa máy quay để không che Trấn Nguyên
  let dx = at.x - u.x, dz = at.z - u.z; const l = Math.hypot(dx, dz); if (l < .5) { dx = 0; dz = 1; } else { dx /= l; dz /= l; } const mat = F.eye || V(0, 30, 30), ben = (dz * (mat.x - u.x) - dx * (mat.z - u.z)) > 0 ? -1 : 1, TO = 1.75, B = V(u.x + dz * 7.6 * ben - dx * 8.5, 0, u.z - dx * 7.6 * ben - dz * 8.5), dau = k => V(B.x + dx * k, 0, B.z + dz * k), M = dau(8.2 * TO), goc = Math.atan2(dx, dz);
  /* 1. đất rung, vòng trấn địa lan ra dưới chân */
  for (let i = 0; i < 9; i++) F.wait(i * .26, () => F.quake?.(.1 + i * .035));
  F.wait(N.vong, () => { const T = N.giang - N.vong; flat(F, C, outer, 13, T, .2, 1, k => [Math.max(.02, ease(clamp(k * T / .6))), .9 * Math.min(1, k * 10) * (1 - em((k - .82) / .18))]); });
  /* 2. mặt đất nứt toác ở chỗ sắp trồi lên */
  F.wait(N.nut, () => { kheNut(F, dau(2), { R: 12, rong: .75, mo: .55, T: N.giang + .1 - N.nut, giu: .6 }); puff(F, V(B.x, .6, B.z), soft, '#ffae3a', .7, 3, (o, k) => [9 + 6 * k, .7 * Math.sin(k * 3.14)]); });
  /* 3. thằn lằn đá phá đất chui lên, dựng nửa thân, gầm, bổ xuống, tan rã */
  F.wait(N.chui, () => {
    if (F.busy) return; const D = diaTich(), J = D.J, T = N.het - N.chui; D.goc.position.copy(B); D.goc.rotation.order = 'YXZ'; D.goc.scale.setScalar(TO); F.scene.add(D.goc);
    const f = k => { const t = N.chui + k * T, len = clamp((t - N.chui) / (N.dung - N.chui)), L = nay(len), dung = em((t - N.chui - .25) / .5), lay = em((t - N.gam) / .28), bo = clamp((t - N.giang + .2) / .2), b = bo * bo, sau = Math.max(0, t - N.giang), ru = Math.exp(-sau * 5) * Math.sin(sau * 22) * (sau > 0 ? 1 : 0), gam = em((t - N.gam) / .12) * (1 - em((t - N.giang + .22) / .1)), rung = gam * Math.sin(t * 60) * .03, len2 = dung * (1 - b), tan3 = em((t - N.tan) / (N.het - N.tan - .05));
      D.goc.rotation.set(-.85 * (1 - em(len)) + .02 * ru, goc, 0); D.goc.position.set(B.x + dx * (1.4 * b - 1.6 * lay * (1 - b)), HONG * TO - 16.5 * (1 - L) - .6 * tan3 + .2 * ru, B.z + dz * (1.4 * b - 1.6 * lay * (1 - b)));
      J.sau.rotation.set(-(.42 + .1 * lay) * len2 + .03 * ru, 0, 0); J.truoc.rotation.set(-(.5 + .16 * lay) * len2 + rung, 0, .05 * Math.sin(t * 5) * len2); J.co.rotation.set((.3 - .35 * lay) * len2 + .12 * b, .1 * Math.sin(t * 3) * len2, 0); J.dau.rotation.set((.42 - .5 * lay) * len2 + .1 * b + rung * 2, 0, .06 * Math.sin(t * 7) * gam); J.ham.rotation.x = .16 + .62 * gam * (1 - b) + .3 * bo * (1 - em(sau / .35)) + .05 * Math.sin(t * 3);
      for (const [n, e] of [['tl', 1], ['tr', -1]]) { J[n].rotation.set((-.5 - .55 * lay) * len2, -e * .5 * len2, e * (.32 + .25 * lay) * len2 - e * .04 * ru); J[n + '2'].rotation.set((-.55 + .25 * lay) * len2, 0, -e * .25 * len2); }
      // hai chân sau và đuôi luôn bám đất khi thân dựng lên
      for (const [n, e] of [['sl', 1], ['sr', -1]]) { J[n].rotation.set((.42 + .1 * lay) * len2, 0, 0); J[n + '2'].rotation.set(0, 0, 0); } J.d0.rotation.set((.3 + .08 * lay) * len2 - .12, 0, 0); const qu = Math.sin((t - N.dung) * 4.2) * (.1 + .1 * lay) + .26 * b * Math.exp(-sau * 2.2) * Math.sin(sau * 9 + .8); for (let i = 1; i < 8; i++) J['d' + i].rotation.set(i < 3 ? -.1 + .05 * len2 : .07 + .04 * len2, qu * (1 + i * .1), 0);
      D.U.t.value = t; D.U.sang.value = .25 + .75 * Math.max(gam, b * Math.exp(-sau * 1.6)); D.U.tan3.value = tan3; };
    f(0); F.list.push({ m: D.goc, t: 0, T, f, end: () => D.m.dispose() });
    // đất đá văng lên theo lúc chui ra
    F.quake?.(1); puff(F, V(B.x, 1, B.z), soft, '#ffd079', .35, 7, (o, k) => [13 + 8 * k, .85 * (1 - k)]); const n = 46, A = Array.from({ length: n }, (_, i) => ({ a: rnd(0, TAU), r: rnd(1.5, 5.5), v: rnd(3, 9), h: rnd(10, 20), s: rnd(.25, .95), d: rnd(0, .35), q: rnd(4, 11) }));
    dan(F, MANH, n, 1.6, (i, t, o) => { const l = A[i], q = t - l.d; if (q <= 0) return; const y = l.h * q - 15 * q * q; if (y < -.6) return; const R = l.r + l.v * q; o.position.set(B.x + Math.cos(l.a) * R + dx * 2, y, B.z + Math.sin(l.a) * R + dz * 2); o.rotation.set(l.q * q, i, l.q * q * .7); o.scale.setScalar(l.s); }, daThat());
    for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; puff(F, V(B.x, 1, B.z), smoke, i % 2 ? '#c9a064' : '#a67d49', 1.2, 0, (o, k) => { const r = 4.5 + 5 * ease(k); o.position.set(B.x + Math.cos(q) * r, .8 + 2 * k, B.z + Math.sin(q) * r); return [4.5 + 5 * k, .65 * (1 - k)]; }); }
  });
  // tiếng gầm: bụi vàng bật ra từ miệng, chưa có sóng nào để khỏi chồng cú giáng
  F.wait(N.gam + .08, () => { F.quake?.(.7); const m = dau(3.4 * TO); m.y = 8.2 * TO; const n = 26, A = Array.from({ length: n }, () => ({ a: rnd(-.5, .5), b: rnd(-.15, .5), v: rnd(10, 22), s: rnd(.12, .32) })); dan(F, MANH, n, .5, (i, t, o) => { const l = A[i], k = t / .5, g = goc + l.a; o.position.set(m.x + Math.sin(g) * l.v * t, m.y + l.b * l.v * t - 3 * t * t, m.z + Math.cos(g) * l.v * t); o.rotation.set(t * 9, i, t * 7); o.scale.setScalar(l.s * (1 - k)); }, daThat()); });
  /* 4. bổ xuống: đất bật thành một đợt sóng đá lan ra khắp nơi */
  F.wait(N.giang, () => {
    F.quake?.(2.4); puff(F, V(M.x, 1.2, M.z), soft, '#ffd65a', .4, 7, (o, k) => [20 + 18 * ease(k), .9 * (1 - k)]); puff(F, V(M.x, 1, M.z), soft, '#ffffff', .2, 8, (o, k) => [12, 1 - k]);
kheNut(F, M, { R: 27, rong: 1.0, mo: .5, T: 2.7, giu: .3 });
    // sóng đá: từng mảng đất bật nghiêng lên khi sóng đi qua rồi sập lại
    const W = Math.max(28, Math.min(46, dome)), TT = 1.0, L = []; for (let r = 4; r < W; r += 2.3) { const n = Math.min(44, Math.round(r * 2.3)), le = rnd(0, 6); for (let i = 0; i < n; i++) { const a = le + (i + rnd(-.25, .25)) / n * TAU, x = M.x + Math.cos(a) * r, z = M.z + Math.sin(a) * r; if (Math.hypot(x - C.x, z - C.z) < 2.4) continue; L.push({ a, x, z, d: TT * (r / W) ** .8, h: rnd(1.0, 2.0) * (1.25 - .6 * r / W), s: rnd(1.25, 1.95) * (1.1 - .3 * r / W), q: rnd(-.4, .4) }); } }
    dan(F, MANH, L.length, TT + .75, (i, t, o) => { const l = L[i], q = (t - l.d) / .62; if (q <= 0 || q >= 1) return; const y = Math.sin(Math.min(1, q * 1.25) * 3.1416) * (q < .8 ? 1 : 0); o.position.set(l.x, -.9 + l.h * y, l.z); o.rotation.set(Math.sin(l.a) * -.75 * y, l.a + l.q, Math.cos(l.a) * .75 * y); o.scale.set(l.s * 1.2, l.s * .5, l.s * .85); }, daThat());
    wall(F, M, TT + .1, k => [2 + (W - 2) * k ** .8, 2.6 * (1 - k * .5), .85 * (1 - k) ** .7]);
    for (let i = 0; i < 18; i++) { const q = i / 18 * TAU; puff(F, V(M.x, 1, M.z), smoke, i % 2 ? '#d9b36a' : '#b98f55', 1.3, 0, (o, k) => { const d = 5 + W * .7 * ease(k); o.position.set(M.x + Math.cos(q) * d, .9 + k, M.z + Math.sin(q) * d); return [4.5 + 5 * k, .55 * (1 - k)]; }); }
    F.spray(V(M.x, .6, M.z), 90, '#ffd65a'); for (const f of foes.filter(f => !f.fly).slice(0, 16)) F.burst(V(f.x, 1.2, f.z), '#ffc23c', 5, 7);
  });
  /* 5. thân đá rã ra, bụi vàng bay lên */
  F.wait(N.tan, () => { const T = N.het - N.tan + .3, n = 70, A = Array.from({ length: n }, (_, i) => { const k = rnd(-14, 14), e = rnd(-3, 3); return { x: B.x + dx * k + dz * e, z: B.z + dz * k - dx * e, y: rnd(1, 5), d: rnd(0, .6), len: i % 3 === 0, s: rnd(.15, .7), q: rnd(2, 7) }; }); dan(F, MANH, n, T, (i, t, o) => { const l = A[i], q = t - l.d; if (l.len || q <= 0) return; const y = l.y - 9 * q * q; if (y < -.4) return; o.position.set(l.x, y, l.z); o.rotation.set(l.q * q, i, l.q * q); o.scale.setScalar(l.s); }, daThat()); dan(F, new THREE.OctahedronGeometry(1), n, T, (i, t, o) => { const l = A[i], k = (t - l.d) / .65; if (k <= 0 || k >= 1) return; o.position.set(l.x + Math.sin(t * 3 + i) * .3, l.y + 3.4 * k, l.z); o.scale.setScalar(.2 * Math.sin(k * 3.14)); }, basic({ color: '#ffd65a' })); });
}
