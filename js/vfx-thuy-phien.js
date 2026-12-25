// Chiêu của Bong Bóng (id 25). thuyPhien: đánh thường Thủy Phiến, mốc giây ở PHIEN. vanBot: tuyệt chiêu Vạn Bọt Thủy Tinh, mốc giây ở NHIP25 trong js/ult.js.
// Bong bóng nào cũng là vỏ xà phòng trong suốt; vỡ thì bật một vòng màng mỏng, bong bóng li ti và giọt nước. Mỗi đám chỉ một lần vẽ.
import * as THREE from 'three';
import { NHIP25 } from './ult.js';
import { V, PI, TAU, rnd, ease, clamp, paint, soft, puff } from './vfx-dia-chan.js';
import { dan } from './vfx-cung-thu.js';
import { bongXaPhong, CAU, GIOT } from './vfx-bong-bong.js';
export const PHIEN = { hien: .02, bay: .2, trung: .4 };   // bong bóng hiện giữa hai lòng bàn tay, rời tay, trúng đích (bằng wind trong js/data.js)
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, LAM = '#9fe6ff', giot = () => new THREE.MeshBasicMaterial({ color: '#dff7ff', transparent: true, opacity: .85 });
// màng vỡ: vòng tròn mảnh màu ngọc trai, đứt quãng
const MANG = paint(256, (x, h) => { x.lineCap = 'round'; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, l = .16 + .2 * ((i * 7) % 5) / 5; x.strokeStyle = ['rgba(255,255,255,.95)', 'rgba(170,232,255,.9)', 'rgba(226,212,255,.85)', 'rgba(206,255,240,.85)'][i % 4]; x.lineWidth = 5 + (i % 3) * 3; x.beginPath(); x.arc(h, h, h * .86, a, a + l); x.stroke(); } });
const huong = (i, n) => { const y = 1 - (i + .5) / n * 2, a = i * 2.4, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q, y, Math.sin(a) * q]; };
// vỡ ở nhiều điểm cùng lúc. P: [{p, s, tre}] tâm, cỡ bong bóng mẹ, giây trễ; n: số bong bóng con mỗi điểm
const vo = (F, P, n, r, T) => {
  const con = P.flatMap((o, j) => Array.from({ length: n }, (_, i) => ({ o, d: huong(i, n), v: rnd(.55, 1.1), s: o.s * rnd(.2, .42), t: rnd(.5, 1), w: rnd(0, 6) }))), nuoc = P.flatMap(o => Array.from({ length: 4 }, (_, i) => ({ o, a: rnd(0, TAU), v: rnd(.5, 1), h: rnd(.6, 1.5), s: rnd(.05, .085) })));
  dan(F, CAU, con.length, T, (i, t, m) => { const l = con[i], k = (t - l.o.tre) / ((T - .2) * l.t); if (k <= 0 || k >= 1) { m.scale.setScalar(0); return; } const d = l.o.s * .6 + r * l.v * ease(k); m.position.set(l.o.p.x + l.d[0] * d + Math.sin(l.w + t * 7) * .06, Math.max(.15, l.o.p.y + l.d[1] * d * .7 + k * .55), l.o.p.z + l.d[2] * d); m.rotation.set(0, 0, 0); m.scale.setScalar(l.s * Math.min(1, k * 7) * (k > .88 ? 1 + (k - .88) * 3 : 1)); }, bongXaPhong(1));
  dan(F, GIOT, nuoc.length, T, (i, t, m) => { const l = nuoc[i], k = clamp((t - l.o.tre) / .45); m.position.set(l.o.p.x + Math.cos(l.a) * r * .7 * l.v * k, Math.max(.05, l.o.p.y + l.h * k * 1.3 - 2.6 * k * k), l.o.p.z + Math.sin(l.a) * r * .7 * l.v * k); m.rotation.set(0, 0, 0); m.scale.setScalar(t < l.o.tre || k >= 1 ? 0 : l.s * (1 - k * k)); }, giot());
  for (const o of P) F.wait(o.tre, () => puff(F, o.p, MANG, '#ffffff', .2, 7, (m, k) => [o.s * (2.2 + 1.3 * ease(k)), 1 - k]));
};

/* ========== ĐÁNH THƯỜNG: THỦY PHIẾN ========== */
export function thuyPhien(F, a, b, u, to) {
  const J = F.noi?.(u.uid), Q = PHIEN, S = a.clone(), D = b.clone(), P = V(0, 0, 0), T = Q.trung - Q.hien, nguc = () => J?.body ? (J.body.updateWorldMatrix(true, false), J.body.localToWorld(S.set(0, 1.36, .72))) : S, dich = () => { const e = to.uid != null && F.quai?.(to.uid); return e ? D.set(e.g.position.x, e.g.position.y + .6 * e.g.scale.x, e.g.position.z) : D; };
  const cho = t => t < Q.bay ? P.copy(nguc()) : P.lerpVectors(S, dich(), ((t - Q.bay) / (Q.trung - Q.bay)) ** 1.15), lon = t => .56 * em((t - Q.hien) / .17);
  F.wait(Q.hien, () => { dan(F, CAU, 1, T, (i, t, m) => { const s = Q.hien + t, r = lon(s), w = Math.sin(t * 26) * .07; m.position.copy(cho(s)); m.rotation.set(0, 0, 0); m.scale.set(r * (1 + w), r * (1 - w), r * (1 + w)); }, bongXaPhong(1)); puff(F, S, soft, LAM, T, 4, (o, k) => { const s = Q.hien + k * T; o.position.copy(cho(s)); return [lon(s) * 2.6, .5]; }); });
  // vài bong bóng li ti rơi lại dọc đường bay
  F.wait(Q.bay, () => { const s = nguc().clone(), L = Q.trung - Q.bay; dan(F, CAU, 6, .55, (i, t, m) => { const k = (i + .7) / 7, g = (t - k * L) / .34; m.position.copy(s).lerp(D, k); m.position.x += Math.sin(i * 5) * .16; m.position.y += Math.cos(i * 3) * .16 + Math.max(0, g) * .3; m.scale.setScalar(g <= 0 || g >= 1 ? 0 : .12 * (1 + i % 3 * .3)); }, bongXaPhong(1)); });
  F.wait(Q.trung, () => vo(F, [{ p: dich().clone(), s: .7, tre: 0 }], 16, 2.1, .85));
}

/* ========== TUYỆT CHIÊU: VẠN BỌT THỦY TINH ========== */
export function vanBot(F, { u, c: at, R }) {
  const N = NHIP25, n = 36, S = V(u.x, (u.y0 || 0) + 1.6, u.z), P = V(0, 0, 0), T = N.no[2] + .02;
  // tám điểm rơi gần nhau nhất với quái trong tầm, bám theo quái đang đi
  let ai = []; const nham = () => { ai = (F.ds?.() || []).filter(e => Math.hypot(e.x - u.x, e.z - u.z) <= R).sort((p, q) => Math.hypot(p.x - at.x, p.z - at.z) - Math.hypot(q.x - at.x, q.z - at.z)).slice(0, 12).map(e => ({ uid: e.uid, p: V(e.x, e.fly ? 3.6 : 1, e.z) })); if (!ai.length) ai = [{ p: V(at.x, 1, at.z) }]; }, xem = () => ai.forEach(o => { const e = o.uid != null && F.quai?.(o.uid); if (e) o.p.set(e.g.position.x, e.g.position.y + .7 * e.g.scale.x, e.g.position.z); });
  const L = Array.from({ length: n }, (_, i) => { const h = huong(i * 5 % n, n), g = rnd(0, TAU), d = rnd(.7, 1.5); return { dot: i % 3, g: Math.atan2(h[2], h[0]), r: 1.5 + 1.3 * rnd(0, 1), y: h[1] * 1.5, v: rnd(.8, 1.5), s: rnd(.3, .58), ra: i / n * .5, lech: [Math.cos(g) * d, rnd(-.2, 1.1), Math.sin(g) * d], cong: rnd(-1.4, 1.4), D: V(0, 0, 0) }; });
  const quanh = (l, t, o) => { const g = l.g + t * l.v, k = em((t - l.ra) / .35), len = em((t - N.nang) / .3) * .9; return o.set(S.x + Math.cos(g) * l.r * k, Math.max(.3, S.y + l.y * k + len + Math.sin(t * 2 + l.g) * .12), S.z + Math.sin(g) * l.r * k); }, dich = i => { const l = L[i], o = ai[Math.floor(i / 3) % ai.length].p; return l.D.set(o.x + l.lech[0], o.y + l.lech[1], o.z + l.lech[2]); };
  dan(F, CAU, n, T, (i, t, m) => { const l = L[i], di = N.bay + l.dot * (N.no[1] - N.no[0]), no = N.no[l.dot] - .02 * (Math.floor(i / 3) % 3), k = clamp((t - di) / (no - di)); if (!i && t >= N.bay - .06) { if (!ai.length) nham(); xem(); } quanh(l, Math.min(t, di), m.position); if (k > 0 && ai.length) { const e = k * k * (2.2 - 1.2 * k); m.position.lerp(dich(i), e); m.position.y += Math.sin(k * PI) * 1.7; m.position.x += Math.sin(k * PI) * l.cong; } const w = Math.sin(t * 8 + l.g) * .06, s = t >= no ? 0 : l.s * em((t - l.ra) / .22) * (1 + .6 * em((k - .78) / .22)); m.rotation.set(0, 0, 0); m.scale.set(s * (1 + w), s * (1 - w), s * (1 + w)); }, bongXaPhong(1));
  puff(F, S, soft, LAM, N.bay + .2, 3, (o, k) => [4.4, .3 * Math.sin(k * PI)]);
  N.no.forEach((g, d) => F.wait(g - .04, () => { if (!ai.length) nham(); xem(); const Q = []; for (let i = d; i < n; i += 3) Q.push({ p: dich(i).clone(), s: L[i].s * 1.6, tre: .02 * (Q.length % 3) }); vo(F, Q, 6, 1.35, .85); }));
  // đợt bong bóng cuối tỏa nhẹ ra quanh khu vực rồi tan
  F.wait(N.no[2], () => { const c = V(0, 0, 0); ai.forEach(o => c.add(o.p)); c.multiplyScalar(1 / ai.length); const r0 = Math.min(6, Math.max(0, ...ai.map(o => Math.hypot(o.p.x - c.x, o.p.z - c.z)))), M = Array.from({ length: 28 }, (_, i) => ({ a: i / 28 * TAU + rnd(-.08, .08), v: rnd(.85, 1.1), s: rnd(.2, .4), y: rnd(.4, 1.3), t: rnd(.75, 1) })); dan(F, CAU, 28, .95, (i, t, m) => { const l = M[i], k = t / .95 / l.t, z = r0 * .5 + (r0 * .5 + 3.4) * ease(clamp(k)) * l.v; m.position.set(c.x + Math.cos(l.a) * z, l.y + Math.sin(t * 5 + i) * .15 + clamp(k) * .8, c.z + Math.sin(l.a) * z); m.rotation.set(0, 0, 0); m.scale.setScalar(k >= 1 ? 0 : l.s * Math.min(1, k * 6)); }, bongXaPhong(1)); });
}
