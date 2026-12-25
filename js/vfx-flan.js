// Tiệc Ngọt Sức Mạnh của Tiểu Flan (id 21): chỉ tăng sức đồng đội, không đánh quái. tiecNgot: lúc tung (đầu mỗi đợt quái).
// MatOng: ánh mật ong và hạt caramel lơ lửng quanh đồng đội trong lúc còn buff. vetMat: vệt sáng nhẹ khi đồng đội ra đòn. tiec21: động tác cổ vũ.
import { DUOI } from './duoi.js';
import * as THREE from 'three';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, flat, puff } from './vfx-dia-chan.js';
import { dan } from './vfx-cung-thu.js';
export const TIEC = { banh: .2, nay: .7, song: .95, het: 2.7, lan: 16 };   // bánh hiện, bánh nảy lên, sóng lan ra, hết động tác, tốc độ sóng (mét mỗi giây), sóng dừng ở mép tầm
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, MAT = '#ffc23d', HONG = '#ffb3cc', KEM = '#fff6e2', CARA = '#c9772a';

export function tiec21(J, t) {
  const N = TIEC; if (t > N.het) return false; const k = em(t / .3) * (1 - em((t - N.het + .5) / .45)), nhun = Math.abs(Math.sin(t * 7.5)), lac = Math.sin(t * 7.5);
  J.body.position.y += nhun * .28 * k; J.body.rotation.set(0, lac * .16 * k, lac * .07 * k); J.head.rotation.z = -lac * .1 * k; J.head.rotation.x = -.12 * k;
  J.la.rotation.set(mix(J.la.rotation.x, -.2, k), 0, mix(J.la.rotation.z, -2.55 + lac * .22, k)); J.ra.rotation.set(mix(J.ra.rotation.x, -.2, k), 0, mix(J.ra.rotation.z, 2.45 + lac * .22, k)); J.spoon.rotation.set(mix(J.spoon.rotation.x, .2, k), 0, mix(J.spoon.rotation.z, -2.45, k));
  J.bl.rotation.z -= (nhun * .3 + .12) * k; J.br.rotation.z += (nhun * .3 + .12) * k; J.ll.rotation.x = lac * .3 * k; J.rl.rotation.x = -lac * .3 * k; return true;
}

/* ---- hình khối: pudding và vương miện pudding ---- */
const gop = l => { const P = [], C = [], c = new THREE.Color(), t = new THREE.Color(); for (const [g0, mau, toi] of l) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); c.set(toi).lerp(t.set(mau), clamp(.5 + n.getY(i) * .45 + n.getX(i) * -.18 + n.getZ(i) * .22)); C.push(c.r, c.g, c.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; };
const BANH = (() => {
  const than = new THREE.LatheGeometry([[0, 0], [.86, 0], [.93, .07], [.9, .22], [.7, .92], [.6, 1.02], [0, 1.04]].map(p => new THREE.Vector2(...p)), 48), p = than.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .035 * Math.cos(a * 12); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } than.computeVertexNormals();
  // lớp caramel chảy xuống thành giọt
  const c = new THREE.CylinderGeometry(1, 1, 1, 72, 8, true), q = c.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), v = .5 - q.getY(i), h = .16 + .3 * Math.max(0, Math.sin(a * 7 + 1)) ** 1.4 * (.7 + .3 * Math.sin(a * 3)), y = 1.05 - v * h, r = mix(.635, .945, clamp((1.0 - y) / .8)) + .045 * Math.sin(Math.min(1, v * 1.02 + .02) * PI) ** .5; q.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r); } c.computeVertexNormals();
  const cau = (r, x, y, z, s = .8) => new THREE.SphereGeometry(r, 14, 10).scale(1, s, 1).translate(x, y, z), kem = [0, 1, 2, 3, 4].map(i => cau(.17, Math.cos(i * 1.257) * .2, 1.15, Math.sin(i * 1.257) * .2));
  return gop([[new THREE.CylinderGeometry(1.2, 1.02, .08, 40).translate(0, -.04, 0), '#fffaf0', '#f3c6d3'], [than, '#ffe18a', '#eda93c'], [c, '#b8601f', '#7a3812'], [new THREE.CircleGeometry(.64, 40).rotateX(-PI / 2).translate(0, 1.055, 0), '#b8601f', '#7a3812'], ...kem.map(g => [g, '#fffaf0', '#f5d3c8']), [cau(.17, 0, 1.33, 0, 1), '#ff8fb4', '#e0507f']]);
})();
const MIEN = (() => { const l = [[new THREE.CylinderGeometry(.62, .56, .24, 30, 1, true), '#ffe08a', '#e09a24'], [new THREE.TorusGeometry(.6, .06, 6, 30).rotateX(PI / 2).translate(0, -.1, 0), '#fff8e8', '#f0c8c0'], [new THREE.SphereGeometry(.5, 18, 10, 0, TAU, 0, PI / 2).scale(1, .75, 1).translate(0, -.02, 0), '#ffe9a6', '#e9a83e'], [new THREE.SphereGeometry(.3, 14, 8, 0, TAU, 0, PI / 2).scale(1, .5, 1).translate(0, .25, 0), '#c0692a', '#8a4217']]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + PI / 2; l.push([new THREE.ConeGeometry(.2, .46, 4).translate(Math.cos(a) * .6, .32, Math.sin(a) * .6), '#ffdc78', '#e09a24'], [new THREE.SphereGeometry(.09, 10, 8).translate(Math.cos(a) * .6, .58, Math.sin(a) * .6), '#ffb3cc', '#f0739c']); } return gop(l); })();
// vụn đường: khối nhỏ nhiều màu, mỗi hình một màu
const VUN = [MAT, HONG, KEM, CARA].map((m, i) => gop([[i === 1 ? new THREE.SphereGeometry(1, 8, 6) : i === 3 ? new THREE.BoxGeometry(1.5, 1.5, 1.5) : new THREE.OctahedronGeometry(1.25), m, new THREE.Color(m).multiplyScalar(.78)]])), dac = () => new THREE.MeshBasicMaterial({ vertexColors: true, side: 2 });

/* ---- hoa văn ---- */
const veBanh = (x, s) => { x.fillStyle = '#ffdf86'; x.beginPath(); x.moveTo(-s * .62, -s * .6); x.lineTo(s * .62, -s * .6); x.lineTo(s * .92, s * .62); x.quadraticCurveTo(0, s * .82, -s * .92, s * .62); x.fill(); x.fillStyle = '#b0601f'; x.beginPath(); x.moveTo(-s * .64, -s * .62); x.lineTo(s * .64, -s * .62); x.lineTo(s * .74, -s * .1); x.quadraticCurveTo(s * .5, s * .28, s * .32, -s * .12); x.quadraticCurveTo(s * .1, s * .34, -s * .12, -s * .1); x.quadraticCurveTo(-s * .4, s * .22, -s * .72, -s * .12); x.fill(); x.fillStyle = '#ff94b6'; x.beginPath(); x.arc(0, -s * .82, s * .24, 0, TAU); x.fill(); };
const vong = paint(512, (x, h) => {
  radial(x, h, [[0, 'rgba(255,214,120,.55)'], [.6, 'rgba(255,190,80,.35)'], [.86, 'rgba(255,196,90,.5)'], [.88, 'rgba(255,196,90,0)'], [1, 'rgba(255,196,90,0)']]);
  for (const [r, n, d, c] of [[.86, 22, .085, '#fff6e2'], [.8, 22, .07, '#ffb3cc']]) { x.fillStyle = c; for (let i = 0; i < n; i++) { const a = (i + (d < .08 ? .5 : 0)) / n * TAU; x.beginPath(); x.arc(h + Math.cos(a) * h * r, h + Math.sin(a) * h * r, h * d, 0, TAU); x.fill(); } } x.fillStyle = '#ffd37a'; x.beginPath(); x.arc(h, h, h * .78, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,243,206,.8)'; x.beginPath(); x.arc(h, h, h * .7, 0, TAU); x.fill();
  // caramel chảy viền trong
  x.fillStyle = '#c4732b'; x.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU, r = h * (.44 + .1 * Math.max(0, Math.sin(a * 9)) ** 1.3); x.lineTo(h + Math.cos(a) * r, h + Math.sin(a) * r); } x.fill(); x.fillStyle = '#ffdf86'; x.beginPath(); x.arc(h, h, h * .36, 0, TAU); x.fill(); x.save(); x.translate(h, h * 1.03); veBanh(x, h * .2); x.restore();
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .175; x.fillStyle = i % 2 ? '#ff8fb4' : '#fff'; x.beginPath(); x.arc(h + Math.cos(a) * h * .61, h + Math.sin(a) * h * .61, h * .035, 0, TAU); x.fill(); }
});
const song = paint(1024, (x, h) => { radial(x, h, [[0, 'rgba(255,200,90,0)'], [.78, 'rgba(255,200,90,0)'], [.93, 'rgba(255,190,70,.5)'], [.965, 'rgba(255,180,50,.75)'], [.975, 'rgba(255,180,50,0)'], [1, 'rgba(255,180,50,0)']]); for (const [r, w, c] of [[.965, 13, '#fff6e2'], [.945, 8, '#ffb3cc'], [.9, 4, 'rgba(255,246,226,.8)']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 360; i++) { const a = i / 360 * TAU, q = h * (r + .006 * Math.sin(a * 40)); x.lineTo(h + Math.cos(a) * q, h + Math.sin(a) * q); } x.stroke(); } });
const DOM = paint(64, (x, h) => radial(x, h, [[0, '#ffffff'], [.2, '#fff4c4'], [.4, 'rgba(255,200,80,.85)'], [.7, 'rgba(255,176,60,.25)'], [1, 'rgba(255,170,60,0)']]));

// ban: [{ x, z, h }] vị trí và chiều cao từng đồng đội
export function tiecNgot(F, u, ban) {
  const N = TIEC, g = V(u.x, 0, u.z), J = F.noi?.(u.uid), D = V(u.x, 5, u.z), dau = () => { if (J?.head) { J.head.updateWorldMatrix(true, false); J.head.localToWorld(D.set(0, 1.95, 0)); } return D; };
  /* 1. vòng bánh dưới chân, chiếc pudding hiện trên đầu, rung rồi nảy tung vụn đường */
  flat(F, g, vong, 2.1, 2.3, .17, 2, k => [ease(clamp(k * 6)) * (1 + .06 * Math.sin(k * 40) * (1 - k)), Math.min(1, (1 - k) * 5)]); { const L = F.list[F.list.length - 1], f = L.f, r0 = L.m.rotation.y; L.f = (k, dt) => { f(k, dt); L.m.rotation.y = r0 + k * 1.6; }; }
  F.wait(N.banh, () => { const T = 2.2, y = t => (t < .5 ? 0 : t < .95 ? Math.sin((t - .5) / .45 * PI) * 1.15 : Math.abs(Math.sin((t - .95) * 7)) * .18 * Math.exp(-(t - .95) * 2)), m = new THREE.Mesh(BANH.clone(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true }));
    m.renderOrder = 6; F.own(m, T, (o, k) => { const t = k * T, rung = t < .5 ? Math.sin(t * 46) * .09 * em(t / .25) : t > .95 ? Math.sin((t - .95) * 20) * .22 * Math.exp(-(t - .95) * 5) : -.16 * Math.cos((t - .5) / .45 * TAU), z = .62 * (t < .22 ? 1.2 * em(t / .16) - .2 * em((t - .1) / .12) : 1) * (1 - em((t - T + .22) / .2)) + .001; o.position.copy(dau()); o.position.y += y(t); o.rotation.set(.12, t * 1.1, t < .5 ? Math.sin(t * 34) * .07 : 0); o.scale.set(z * (1 + rung), z * (1 - rung), z * (1 + rung)); });
    puff(F, D, soft, MAT, T, 4, (o, k) => { const t = k * T; o.position.copy(dau()); o.position.y += .35 + y(t); return [3.2 + (t > .5 && t < 1 ? 1.2 : 0), .75 * Math.min(1, k * 8) * Math.min(1, (1 - k) * 6)]; }); });
  F.wait(N.nay, () => { const p = dau().clone(), n = 13; puff(F, p, soft, KEM, .35, 8, (o, k) => [4 * (.5 + k * .6), .9 * (1 - k)]); VUN.forEach((geo, c) => { const A = Array.from({ length: n }, (_, i) => ({ q: (i + c / 4) / n * TAU, v: rnd(1.6, 4.2), u: rnd(3.5, 7), s: rnd(.07, .13), w: rnd(4, 10) })); dan(F, geo, n, 1.35, (i, t, o) => { const e = A[i]; o.position.set(p.x + Math.cos(e.q) * e.v * t, Math.max(.15, p.y + e.u * t - 8 * t * t), p.z + Math.sin(e.q) * e.v * t); o.rotation.set(t * e.w, e.q, t * e.w * .7); o.scale.setScalar(e.s * Math.min(1, (1.35 - t) * 4)); }, dac()); }); });
  /* 2. sóng caramel lan tới mép tầm */
  const xa = u.s?.range || u.d.range, TS = xa / N.lan; F.wait(N.song, () => { F.quake?.(.12); flat(F, g, song, xa / .96, TS + .15, .19, 2, k => [Math.max(.03, Math.min(1, k * (TS + .15) / TS)), Math.min(1, (1 - k) * 3.5)]); F.wait(.13, () => flat(F, g, song, xa * .8, TS, .18, 1, k => [Math.max(.03, k), .6 * Math.min(1, (1 - k) * 3)]));
    const n = 22; VUN.slice(0, 2).forEach((geo, c) => dan(F, geo, n, TS, (i, t, o) => { const q = (i + c / 2) / n * TAU, d = Math.min(xa, t * N.lan); o.position.set(g.x + Math.cos(q) * d, .3 + Math.abs(Math.sin(t * 9 + i)) * .8, g.z + Math.sin(q) * d); o.rotation.set(t * 8, q, t * 6); o.scale.setScalar(.15 * Math.min(1, (TS - t) * 5)); }, dac())); });
  /* 3. sóng chạm từng đồng đội: vòng bánh dưới chân, vụn đường bay quanh rồi tụ lên, vương miện pudding bật ra */
  const n = ban.length; if (!n) return; const B = ban.map(b => ({ ...b, t: N.song + Math.hypot(b.x - u.x, b.z - u.z) / N.lan })), T = Math.max(...B.map(b => b.t)) + 1.9;
  dan(F, new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), n, T, (i, t, o) => { const b = B[i], k = t - b.t; if (k <= 0 || k > 1.7) return; o.position.set(b.x, .18, b.z); o.rotation.y = k * 1.4; o.scale.setScalar(1.25 * (1.12 * em(k / .16) - .12 * em((k - .1) / .14)) * (1 - em((k - 1.4) / .28)) + .001); }, new THREE.MeshBasicMaterial({ map: vong(), transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -4, ...DUOI })); F.list[F.list.length - 1].m.renderOrder = 2;
  dan(F, MIEN, n, T, (i, t, o) => { const b = B[i], k = t - b.t - .55; if (k <= 0 || k > 1.15) return; o.position.set(b.x, b.h + .55 + .35 * ease(clamp(k / .3)) + Math.sin(k * 6) * .06, b.z); o.rotation.set(.1, k * 3.4, 0); o.scale.setScalar(.8 * (1.3 * em(k / .16) - .3 * em((k - .12) / .14)) * (1 - em((k - .9) / .22)) + .001); }, dac());
  VUN.forEach((geo, c) => dan(F, geo, n * 3, T, (j, t, o) => { const b = B[Math.floor(j / 3)], k = (t - b.t) / .75; if (k <= 0 || k >= 1) return; const q = (j % 3) * 2.094 + c * .6 + k * 9, tu = em((k - .5) / .5), r = 1.35 * em(k / .2) * (1 - tu * .9); o.position.set(b.x + Math.cos(q) * r, mix(.4 + (c + j % 3) * .3, b.h + .5, em(k)), b.z + Math.sin(q) * r); o.rotation.set(k * 9, q, k * 7); o.scale.setScalar(.1 * (1 - tu * .4)); }, dac()));
  for (const b of B) F.wait(b.t + .5, () => { if (F.list.length > 260) return; puff(F, V(b.x, b.h + .5, b.z), soft, KEM, .35, 8, (o, k) => [2.4 * (.5 + k * .6), .9 * (1 - k)]); });
}

export const vetMat = (F, a, b) => { if (F.list.length < 170) F.ribbon(.16, .5, '#ffcf62', .18, k => a.clone().lerp(b, k), .42, 10, true); };

/* ---- ánh mật ong quanh đồng đội: một lượt vẽ cho mọi người ---- */
export class MatOng {
  constructor(scene) {
    const mk = (n, map, size, op, order) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-999), 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map, size, transparent: true, depthWrite: false, opacity: op })); m.frustumCulled = false; m.renderOrder = order; m.raycast = () => {}; m.visible = false; scene.add(m); return m; };
    this.quang = mk(96, soft(), 6.4, .5, 0); this.quang.material.color.set('#ffbe38'); this.hat = mk(384, DOM(), .55, 1, 5); this.t = 0; this.k = 0;
  }
  // ban: đồng đội đang được buff, mat: vị trí camera. Quầng sáng đặt lùi ra sau lưng nên không che nhân vật
  update(ban, mat, dt) {
    this.t += dt; this.k += ((ban.length ? 1 : 0) - this.k) * Math.min(1, dt * 4); if (ban.length) this.ban = ban; const L = this.ban || [], on = this.k > .02 && L.length; this.quang.visible = this.hat.visible = !!on; if (!on) return;
    const Q = this.quang.geometry.attributes.position, H = this.hat.geometry.attributes.position; Q.array.fill(-999); H.array.fill(-999); this.quang.material.opacity = this.k * (.8 + .08 * Math.sin(this.t * 2.4)); this.hat.material.opacity = this.k;
    L.slice(0, 96).forEach((b, i) => { const dx = b.x - mat.x, dz = b.z - mat.z, l = Math.hypot(dx, dz) || 1; Q.setXYZ(i, b.x + dx / l * 1.3, b.h * .5 + (b.y || 0), b.z + dz / l * 1.3); for (let j = 0; j < 4; j++) { const q = this.t * (.7 + j * .13) + j * 1.571 + i, v = (this.t * .22 + j * .25 + i * .13) % 1; H.setXYZ(i * 4 + j, b.x + Math.cos(q) * 1.15, .3 + (b.y || 0) + v * (b.h + .2), b.z + Math.sin(q) * 1.15); } }); Q.needsUpdate = H.needsUpdate = true;
  }
}
