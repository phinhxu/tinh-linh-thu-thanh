// Chiêu của Phù Thủy Sấm Chớp (id 28). tiaDien: đánh thường. ultEldon: Xung Điện Lôi, mốc giây ở NHIP28 trong js/ult.js. Mọi tia điện đều nhọn hai đầu, phình ở giữa.
import * as THREE from 'three';
import { NHIP28 } from './ult.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, basic, flat, puff } from './vfx-dia-chan.js';
const CY = '#35e0ff', BL = '#1f6bff', WH = '#ffffff', LOP = [[BL, 2.5, .5], [CY, 1.45, .95], [WH, .6, 1]];
const L3 = LOP.map(([c, w, o]) => [new THREE.Color(c), w, o]);
// tia điện zigzag từ a() tới b(), vẽ lại hình răng cưa liên tục. nhanh: số nhánh con mọc dọc thân
export function tia(F, a, b, w, T, { n = 7, j = .5, nhanh = 0, phong = .35, order = 9 } = {}) {
  if (F.busy) return; const ST = 1 + nhanh, m0 = 4, Q = n * 3 * 6 + nhanh * m0 * 3 * 6, P = new Float32Array(Q * 3), C = new Float32Array(Q * 4), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 4));
  const m = new THREE.Mesh(g, basic({ vertexColors: true })); m.frustumCulled = false; m.renderOrder = order; let paths = [], tick = -1; const side = V(0, 0, 0), up = V(0, 0, 0);
  const ve = (p0, p1, k, jj) => { const d = p1.clone().sub(p0), L = d.length() || 1, eye = (F.eye || V(0, 20, 30)).clone().sub(p0); side.crossVectors(d, eye).normalize(); up.crossVectors(side, d).normalize(); return Array.from({ length: k + 1 }, (_, i) => { const t = i / k, q = p0.clone().lerp(p1, t); if (i && i < k) { const s = (i % 2 ? 1 : -1) * rnd(.45, 1) * jj * Math.min(1, L / 4 + .3); q.addScaledVector(side, s).addScaledVector(up, rnd(-.3, .3) * jj); } return q; }); };
  F.own(m, T, (o, k) => {
    const t = Math.floor(k * T / .045); if (t !== tick) { tick = t; const A = a(), B = b(), main = ve(A, B, n, j); paths = [[main, w]]; for (let i = 0; i < nhanh; i++) { const s = main[1 + (i * 2 + t) % (n - 1)], e = s.clone().addScaledVector(side, rnd(-1.3, 1.3)).add(V(rnd(-.5, .5), rnd(-.4, .7), rnd(-.5, .5))); paths.push([ve(s, e, m0, j * .45), w * .5]); } }
    const head = clamp(k / phong); let v = 0; const fade = k > .6 ? 1 - (k - .6) / .4 : 1, eye = F.eye || V(0, 20, 30), nr = V(0, 0, 0);
    for (const [c, lw, op] of L3) for (const [pts, ww] of paths) { const K = pts.length - 1; const off = pts.map((p, i) => { const d = pts[Math.min(K, i + 1)].clone().sub(pts[Math.max(0, i - 1)]); nr.crossVectors(d, eye.clone().sub(p)).normalize(); return nr.clone().multiplyScalar(ww * lw * .5 * Math.sin(Math.min(1, i / K / Math.max(.01, head)) * PI) ** 1.35); });
      for (let i = 0; i < K; i++) { const show = i / K < head ? op * fade : 0, A = pts[i], B = pts[i + 1], x = off[i], y = off[i + 1]; for (const [q, s, u] of [[A, 1, x], [A, -1, x], [B, 1, y], [A, -1, x], [B, -1, y], [B, 1, y]]) { P[v * 3] = q.x + u.x * s; P[v * 3 + 1] = q.y + u.y * s; P[v * 3 + 2] = q.z + u.z * s; C[v * 4] = c.r; C[v * 4 + 1] = c.g; C[v * 4 + 2] = c.b; C[v * 4 + 3] = show; v++; } } }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
  });
}
/* ---- hình vẽ: chữ phép, vòng ma pháp ---- */
const net = (x, w, f) => { for (const [c, k, b] of [['rgba(31,107,255,.75)', 3.2, 20], ['#35e0ff', 1.7, 9], ['#ffffff', .65, 0]]) { x.strokeStyle = c; x.lineWidth = w * k; x.shadowColor = '#1f8bff'; x.shadowBlur = b; x.beginPath(); f(); x.stroke(); } x.shadowBlur = 0; };
const mam = seed => { let q = seed; return () => (q = q * 16807 % 2147483647) / 2147483647; };
const kyTu = (x, R, put) => { const G = [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1], [0, -.5], [0, .5]]; let p = Math.floor(R() * 8); x.moveTo(...put(...G[p])); for (let k = 0; k < 4; k++) { p = (p + 1 + Math.floor(R() * 6)) % 8; x.lineTo(...put(...G[p])); } };
const SET = [[.1, .5], [-.3, -.06], [-.02, -.06], [-.16, -.5], [.3, .1], [.02, .1], [.26, .5]];
const vong = paint(1024, (x, h) => {
  const R = mam(71), at = (a, r) => [h + Math.cos(a) * h * r, h + Math.sin(a) * h * r], arc = r => { x.moveTo(h + h * r, h); x.arc(h, h, h * r, 0, TAU); };
  radial(x, h, [[0, 'rgba(160,245,255,.6)'], [.3, 'rgba(20,80,190,.42)'], [.9, 'rgba(12,40,120,.55)'], [.95, 'rgba(12,40,120,0)'], [1, 'rgba(0,0,0,0)']]); net(x, 5, () => arc(.94)); net(x, 2.2, () => arc(.89)); net(x, 3.4, () => arc(.7)); net(x, 2, () => arc(.3));
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; if (i % 6 === 0) { const [cx, cy] = at(a, .795), s = h * .15; x.save(); x.translate(cx, cy); x.rotate(a + PI / 2); x.fillStyle = '#d8fbff'; x.shadowColor = CY; x.shadowBlur = 20; x.beginPath(); SET.forEach(p => x.lineTo(p[0] * s, -p[1] * s)); x.fill(); x.restore(); } else net(x, 2.4, () => kyTu(x, R, (u, v) => at(a + u * .055, .795 + v * .05))); }
  net(x, 3, () => { for (let i = 0; i <= 6; i++) { const p = at(i / 6 * TAU, .7); i ? x.lineTo(...p) : x.moveTo(...p); } }); net(x, 2.2, () => { for (let i = 0; i <= 6; i++) { const p = at((i + .5) / 6 * TAU, .56); i ? x.lineTo(...p) : x.moveTo(...p); } });
  for (let i = 0; i < 6; i++) net(x, 2, () => { const a = (i + .5) / 6 * TAU; x.moveTo(...at(a, .3)); x.lineTo(...at(a + .07, .39)); x.lineTo(...at(a - .06, .44)); x.lineTo(...at(a, .56)); });
  const s = h * .42; x.fillStyle = '#ffffff'; x.shadowColor = CY; x.shadowBlur = 34; x.beginPath(); SET.forEach(p => x.lineTo(h + p[0] * s, h - p[1] * s)); x.fill(); x.shadowBlur = 0;
});
const chu = paint(512, (x, h) => { const R = mam(19); for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) if (c !== 3 || r % 2) net(x, 2.6, () => kyTu(x, R, (u, v) => [38 + c * 62 + u * 17, 52 + r * 102 + v * 28])); });

/* ---- bám theo quyển sách ---- */
const vi = (J, y, z = 0) => { J.book.updateWorldMatrix(true, false); return J.book.localToWorld(V(0, y, z)); };
const bam = (F, J, geo, mat, T, order, f) => { const m = new THREE.Mesh(geo, mat), q = new THREE.Quaternion(); m.renderOrder = order; F.own(m, T, (o, k) => { const [y, s, spin, op] = f(k); o.position.copy(vi(J, y)); J.book.getWorldQuaternion(q); o.quaternion.copy(q); o.rotateY(spin); o.scale.setScalar(Math.max(.001, s)); o.material.opacity = op; }); };
const MAT = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), TRANG = new THREE.PlaneGeometry(1.45, .95).rotateX(-PI / 2);
function sachSang(F, J, T, r, y, manh) {   // trang phát sáng, chữ phép trôi trên giấy, vòng ma pháp hiện phía trên
  const den = k => Math.min(1, k * T / .12) * Math.min(1, (1 - k) * 5);
  puff(F, vi(J, .2), soft, CY, T, 5, (o, k) => { o.position.copy(vi(J, .2)); return [2.1 * manh, .75 * den(k)]; });
  for (const [e, sp] of [[0, 1], [.12, -1]]) bam(F, J, TRANG.clone(), basic({ map: chu() }), T, 6, k => [.2 + e + (k * T * .5 % .22), 1, 0, den(k) * (.95 - (k * T * .5 % .22) * 2.5) * (sp > 0 ? 1 : .7)]);
  bam(F, J, MAT.clone(), basic({ map: vong() }), T, 7, k => [y, r * ease(clamp(k * T / .16)), k * T * 5, den(k)]); bam(F, J, MAT.clone(), basic({ map: vong(), blending: THREE.AdditiveBlending }), T, 8, k => [y + .01, r * .99 * ease(clamp(k * T / .16)), k * T * 5, .6 * den(k)]);
}
const cham = (F, p, s) => { puff(F, p, soft, CY, .24, 10, (o, k) => [s * (1.3 + k), .85 * (1 - k)]); puff(F, p, soft, WH, .15, 11, (o, k) => [s * .8, 1 - k]); };
const hat = (F, p, n, r) => { for (let i = 0; i < n; i++) { const d = V(rnd(-1, 1), rnd(-.2, 1), rnd(-1, 1)).normalize(), L = rnd(.4, 1) * r; F.add('octa', i % 2 ? CY : WH, rnd(.22, .4), o => { o.renderOrder = 10; o.quaternion.setFromUnitVectors(V(0, 1, 0), d); }, (o, k) => { o.position.copy(p).addScaledVector(d, L * ease(k)); o.scale.set(.04 * (1 - k), .16 * (1 - k * .5), .04 * (1 - k)); }, 1); } };

export function tiaDien(F, a, b, r, to, u) {
  const J = F.noi?.(u.uid), GOM = .17; if (!J?.book) { tia(F, () => a, () => b, .3, .25, { nhanh: 2 }); return; }
  const tam = () => vi(J, .62); sachSang(F, J, .56, .62, .62, 1);
  for (let i = 0; i < 4; i++) { const q = i * 1.571 + rnd(0, 1), d = V(Math.cos(q) * .85, rnd(-.25, .5), Math.sin(q) * .85); tia(F, () => tam().add(d), tam, .16, GOM, { n: 4, j: .22, phong: .5 }); } puff(F, tam(), soft, WH, GOM + .08, 9, (o, k) => { o.position.copy(tam()); return [.3 + .8 * k, k]; });
  F.wait(GOM, () => { tia(F, tam, () => b, .62, .28, { n: 9, j: .42, nhanh: 2, phong: .2 }); puff(F, tam(), soft, CY, .2, 9, (o, k) => [1.5, 1 - k]); });
  F.wait(GOM + .05, () => { cham(F, b, 1.5); hat(F, b, 7, 1.6); const q0 = rnd(0, TAU), n = 3 + (Math.random() < .5); for (let i = 0; i < n; i++) { const o = to[i + 1], q = q0 + i / n * TAU, e = o ? o.clone() : b.clone().add(V(Math.cos(q) * r * .85, rnd(-.7, .7), Math.sin(q) * r * .85)); tia(F, () => b, () => e, .36, .26, { n: 5, j: .3, phong: .3 }); if (o) cham(F, o, .9); } });
}

export function ultEldon(F, { a, u, R }) {
  const N = NHIP28, J = F.noi?.(u.uid), c = V(a.x, 0, a.z), tam = () => J?.book ? vi(J, .85) : V(a.x, 3, a.z);
  /* 1-4. sách mở, chữ phép sáng, vòng ma pháp phía trên và tia điện gom thành lõi */
  if (J?.book) { F.wait(.12, () => sachSang(F, J, N.het - .35, .8, .85, 1.3)); for (let i = 0; i < 9; i++) F.wait(N.vong + i * .07, () => { const q = i * 2.4, d = V(Math.cos(q) * 1.6, rnd(-.3, .9), Math.sin(q) * 1.6); tia(F, () => tam().add(d), tam, .24, .2, { n: 5, j: .35, phong: .5 }); }); }
  F.wait(N.vong, () => { const T = N.lan - N.vong + .1; puff(F, tam(), soft, CY, T, 9, (o, k) => { o.position.copy(tam()); return [.6 + 1.9 * k + Math.sin(k * 40) * .12, .9]; }); puff(F, tam(), soft, WH, T, 10, (o, k) => { o.position.copy(tam()); return [.3 + 1.0 * k, 1]; }); });
  /* 5-6. chạm tay vào trang: điện chạy từ sách xuống đất, vòng ma pháp lớn hiện dưới chân */
  F.wait(N.cham, () => { F.quake?.(.15); for (let i = 0; i < 4; i++) { const q = i * 1.571 + .6, e = c.clone().add(V(Math.cos(q) * 2.2, .1, Math.sin(q) * 2.2)); tia(F, tam, () => e, .38, .3, { n: 6, j: .36, phong: .4 }); }
    const T = N.het - N.cham; for (const [bl, y, o] of [[THREE.NormalBlending, .18, 1], [THREE.AdditiveBlending, .2, 2]]) { flat(F, c, vong, 4.6, T, y, o, k => [ease(clamp(k * T / .22)), Math.min(1, (1 - k) * 3.5) * (o > 1 ? .55 : 1)], bl); const w = F.list[F.list.length - 1], f = w.f, r0 = 0; w.f = (k, dt) => { f(k, dt); w.m.rotation.y = r0 + k * T * 1.3; }; } });
  /* 7. vòng xung điện lan sát đất */
  F.wait(N.lan, () => {
    F.quake?.(.3); cham(F, tam(), 2.2); const T = N.toi + .22, S = 72, P = new Float32Array(S * 3 * 6 * 3), C = new Float32Array(S * 3 * 6 * 4), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 4)); const m = new THREE.Mesh(g, basic({ vertexColors: true })); m.frustumCulled = false; m.renderOrder = 4; m.position.set(c.x, .3, c.z); let J0 = [], tk = -1;
    F.own(m, T, (o, k) => { const t = k * T, r = R * Math.min(1, t / N.toi), fade = t > N.toi ? 1 - (t - N.toi) / .22 : 1, n = Math.floor(t / .04); if (n !== tk) { tk = n; J0 = Array.from({ length: S }, (_, i) => (i % 2 ? 1 : -1) * rnd(.1, .42)); } let v = 0; for (const [cc, lw, op] of L3) for (let i = 0; i < S; i++) { const i1 = (i + 1) % S, q0 = i / S * TAU, q1 = (i + 1) / S * TAU, w = .3 * lw, A = r + J0[i], B = r + J0[i1]; for (const [q, d] of [[q0, A + w], [q0, A - w], [q1, B + w], [q0, A - w], [q1, B - w], [q1, B + w]]) { const e = Math.max(0, d); P.set([Math.cos(q) * e, 0, Math.sin(q) * e], v * 3); C.set([cc.r, cc.g, cc.b, op * fade], v * 4); v++; } } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; });
    /* 9. tia nhỏ chạy dọc mặt đất rồi tắt dần */
    for (let i = 0; i < 16; i++) F.wait(.05 + i * .045, () => { const q = i * 2.4, d = R * rnd(.25, .8), p = V(c.x + Math.cos(q) * d, .28, c.z + Math.sin(q) * d), e = V(c.x + Math.cos(q + rnd(-.25, .25)) * (d + 2.2), .28, c.z + Math.sin(q + rnd(-.25, .25)) * (d + 2.2)); tia(F, () => p, () => e, .32, .34, { n: 6, j: .3, phong: .4, order: 5 }); });
  });
}
// 8. vòng xung chạm quái: sét phân nhánh đánh từ mặt đất lên. Gọi đúng lúc trúng đòn
export function xungLen(F, p) {
  const h = p.fly ? 5.2 : 3.4, g = V(p.x, .15, p.z), t = V(p.x, h, p.z); tia(F, () => g, () => t, .8, .42, { n: 7, j: .4, nhanh: 2, phong: .25 }); for (const s of [0, 1, 2]) { const q = s * 2.094 + rnd(0, 1), e = V(p.x + Math.cos(q) * 1.5, h * rnd(.5, .85), p.z + Math.sin(q) * 1.5); tia(F, () => g, () => e, .4, .36, { n: 5, j: .28, phong: .35 }); }
  F.ring(g, 1.5, CY, .3); cham(F, V(p.x, h * .6, p.z), 1.3); hat(F, V(p.x, h * .6, p.z), 5, 1.5);
}
