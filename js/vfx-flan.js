// Tiệc Ngọt Sức Mạnh của Kẹo Ngọt (id 21), tông kẹo bông hồng và vàng kem: chỉ tăng sức đồng đội, không đánh quái. tiecNgot: lúc tung (đầu mỗi đợt quái).
// MatOng: bụi đường và cụm bông nhỏ lơ lửng quanh đồng đội trong lúc còn buff. vetMat: vệt sáng nhẹ khi đồng đội ra đòn. tiec21: động tác cổ vũ.
import { DUOI } from './duoi.js';
import * as THREE from 'three';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, flat, puff } from './vfx-dia-chan.js';
import { dan, nuong, gop } from './vfx-cung-thu.js';
import { SAO } from './vfx-bui-tien.js';
export const TIEC = { banh: .2, nay: .7, song: .95, het: 2.7, lan: 16 };   // sợi đường bắt đầu quấn, cây kẹo bông bung ra, sóng lan ra, hết động tác, tốc độ sóng (mét mỗi giây), sóng dừng ở mép tầm
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, HONG = '#ff9dbe', NHAT = '#ffdce8', KEM = '#fff4d6', VANG = '#ffd766';

export function tiec21(J, t) {
  const N = TIEC; if (t > N.het) return false; const k = em(t / .3) * (1 - em((t - N.het + .5) / .45)), nhun = Math.abs(Math.sin(t * 7.5)), lac = Math.sin(t * 7.5);
  J.body.position.y += nhun * .28 * k; J.body.rotation.set(0, lac * .16 * k, lac * .07 * k); J.head.rotation.z = -lac * .1 * k; J.head.rotation.x = -.12 * k;
  J.la.rotation.set(mix(J.la.rotation.x, -.2, k), 0, mix(J.la.rotation.z, -2.55 + lac * .22, k)); J.ra.rotation.set(mix(J.ra.rotation.x, -.2, k), 0, mix(J.ra.rotation.z, 2.45 + lac * .22, k)); J.spoon.rotation.set(mix(J.spoon.rotation.x, .2, k), 0, mix(J.spoon.rotation.z, -2.45, k));
  J.bl.rotation.z -= (nhun * .3 + .12) * k; J.br.rotation.z += (nhun * .3 + .12) * k; J.ll.rotation.x = lac * .3 * k; J.rl.rotation.x = -lac * .3 * k; return true;
}

/* ---- hình khối: bông xù mặt gợn mềm, cây kẹo bông que vàng, vòng bông quanh chân ---- */
const n0 = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); }, tr = k => k * k * (3 - 2 * k), nh = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = tr(x - X), v = tr(y - Y), w = tr(z - Z), L = (a, b, k) => a + (b - a) * k; return L(L(L(n0(X, Y, Z), n0(X + 1, Y, Z), u), L(n0(X, Y + 1, Z), n0(X + 1, Y + 1, Z), u), v), L(L(n0(X, Y, Z + 1), n0(X + 1, Y, Z + 1), u), L(n0(X, Y + 1, Z + 1), n0(X + 1, Y + 1, Z + 1), u), v), w); };
// hat: số ô lưới, xoan: dải xoắn vàng kem quấn quanh khối, seed: mỗi cụm một dáng
const bong = (hat, seed = 0, xoan = 1, [sx, sy, sz] = [1, 1, 1]) => { const g = new THREE.SphereGeometry(1, hat, Math.round(hat * .7)), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = .8 + .3 * nh(x * 2.2 + 9 + seed, y * 2.2 + 4, z * 2.2 + 7) + .13 * nh(x * 5 + 3, y * 5 + seed, z * 5 + 1) + .05 * Math.sin(y * 9 + Math.atan2(z, x)); P.setXYZ(i, x * r * sx, y * r * sy, z * r * sz); } return nuong(g, ['#ee86ab', '#ffbdd3', '#fff4f7'], p => ['#fff0bd', xoan * Math.max(0, Math.sin(p.y * 4.2 / sy + Math.atan2(p.z, p.x))) ** 2 * .7]); };
const BONG = [0, 5, 11].map(q => bong(16, q)), LOP = bong(44, 2, 1, [1, .98, 1]);
const CAY = (() => { const L = [LOP.clone().translate(0, 1.05, 0), bong(28, 7).scale(.68, .6, .68).translate(.06, 1.82, 0), bong(20, 3).scale(.34, .4, .34).translate(-.02, 2.42, .04), nuong(new THREE.CylinderGeometry(.075, .05, 1.5, 10).translate(0, -.5, 0), ['#c98a1e', '#ffd45e', '#fff3c0']), nuong(new THREE.SphereGeometry(.11, 12, 9).translate(0, -1.26, 0), ['#c98a1e', '#ffd45e', '#fff3c0'])]; return gop(L.map(g => { if (!g.attributes.color) return g; const a = g.index ? g.toNonIndexed() : g; return a; })); })();
const MIEN = gop([...Array.from({ length: 7 }, (_, i) => BONG[i % 3].clone().scale(.27, .25, .27).translate(Math.cos(i / 7 * TAU) * .46, 0, Math.sin(i / 7 * TAU) * .46)), BONG[1].clone().scale(.42, .36, .42).translate(0, .22, 0), BONG[2].clone().scale(.24, .24, .24).translate(.02, .55, 0)]);
const dac = () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: 2 }), mau = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, side: 2 });

/* ---- hoa văn: sợi đường kéo mảnh cuộn vòng ---- */
const soi = (x, h, r, n, bien, lap, c, w) => { x.strokeStyle = c; x.lineWidth = w; for (let j = 0; j < n; j++) { x.beginPath(); for (let i = 0; i <= 260; i++) { const a = i / 260 * TAU, q = h * (r + bien * Math.sin(a * lap + j * TAU / n) + bien * .4 * Math.sin(a * (lap * 2 + 1) + j)); x.lineTo(h + Math.cos(a) * q, h + Math.sin(a) * q); } x.closePath(); x.stroke(); } };
const vong = paint(512, (x, h) => {
  radial(x, h, [[0, 'rgba(255,232,240,.95)'], [.5, 'rgba(255,196,216,.85)'], [.84, 'rgba(255,158,194,.85)'], [.93, 'rgba(255,190,212,.4)'], [1, 'rgba(255,190,212,0)']]); x.lineCap = 'round';
  soi(x, h, .8, 5, .05, 9, 'rgba(255,255,255,.9)', 3.4); soi(x, h, .6, 3, .035, 7, 'rgba(255,236,176,.95)', 3); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 9; x.beginPath(); for (let i = 0; i <= 220; i++) { const u = i / 220, a = u * TAU * 2.6, q = h * .42 * u; x.lineTo(h + Math.cos(a) * q, h + Math.sin(a) * q); } x.stroke(); x.strokeStyle = 'rgba(255,140,178,.8)'; x.lineWidth = 3; x.stroke();
});
const song = paint(1024, (x, h) => { radial(x, h, [[0, 'rgba(255,190,212,0)'], [.76, 'rgba(255,190,212,0)'], [.92, 'rgba(255,160,195,.45)'], [.965, 'rgba(255,214,228,.8)'], [.985, 'rgba(255,190,212,0)'], [1, 'rgba(255,190,212,0)']]); soi(x, h, .93, 5, .018, 17, 'rgba(255,255,255,.95)', 4.5); soi(x, h, .87, 3, .016, 13, 'rgba(255,236,176,.9)', 3.5); });
const DOM = paint(64, (x, h) => radial(x, h, [[0, '#ffffff'], [.2, '#fff6fa'], [.42, 'rgba(255,190,214,.85)'], [.7, 'rgba(255,160,196,.25)'], [1, 'rgba(255,160,196,0)']]));

// ban: [{ x, z, h }] vị trí và chiều cao từng đồng đội
export function tiecNgot(F, u, ban) {
  const N = TIEC, g = V(u.x, 0, u.z), J = F.noi?.(u.uid), D = V(u.x, 5, u.z), dau = () => { if (J?.head) { J.head.updateWorldMatrix(true, false); J.head.localToWorld(D.set(0, 2.1, 0)); } return D; };
  /* 1. sợi đường kéo từ dưới chân xoắn lên, quấn dần thành cây kẹo bông khổng lồ trên đầu, rồi bung ra */
  flat(F, g, vong, 2.1, 2.3, .17, 2, k => [ease(clamp(k * 6)) * (1 + .04 * Math.sin(k * 40) * (1 - k)), Math.min(1, (1 - k) * 5)]); { const L = F.list[F.list.length - 1], f = L.f, r0 = L.m.rotation.y; L.f = (k, dt) => { f(k, dt); L.m.rotation.y = r0 + k * 2.6; }; }
  for (let i = 0; i < 6; i++) F.wait(.05 + i * .06, () => F.ribbon(.55, .13 + .05 * (i % 2), [HONG, '#ffffff', KEM][i % 3], .3, k => { const p = dau(), q = i * 1.05 + k * 7, r = 1.7 * (1 - k) ** .8 + .28; return V(mix(u.x, p.x, k) + Math.cos(q) * r, .3 + (p.y + .6 - .3) * k, mix(u.z, p.z, k) + Math.sin(q) * r); }, .9, 20, true));
  F.wait(N.banh, () => { const T = 2.2, no = N.nay - N.banh; dan(F, CAY, 1, T, (i, t, o) => { const lon = em(t / .42), giat = t > no ? Math.exp(-(t - no) * 5) * Math.sin((t - no) * 20) * .16 : .05 * Math.sin(t * 30) * lon, z = .6 * (t < .5 ? lon : 1) * (1 - em((t - T + .25) / .23)) + .001; o.position.copy(dau()); o.position.y += .55 + (t > no ? .25 * Math.exp(-(t - no) * 2) * Math.abs(Math.sin((t - no) * 7)) : 0); o.rotation.set(.1, t * 2.4, .16); o.scale.set(z * (1 + giat), z * (1 - giat), z * (1 + giat)); }, dac());
    puff(F, D, soft, HONG, T, 4, (o, k) => { const t = k * T; o.position.copy(dau()); o.position.y += 1.2; return [3.4 + (t > no && t < no + .4 ? 1 : 0), .5 * Math.min(1, k * 8) * Math.min(1, (1 - k) * 6)]; }); });
  F.wait(N.nay, () => { const p = dau().clone(); p.y += 1.1; puff(F, p, soft, NHAT, .4, 8, (o, k) => [4.4 * (.5 + k * .6), .85 * (1 - k)]);
    BONG.forEach((geo, c) => { const n = 6, A = Array.from({ length: n }, (_, i) => ({ q: (i + c / 3) / n * TAU, v: rnd(1.6, 3.4), h: rnd(.2, 1.3), s: rnd(.16, .3), w: rnd(1, 2.4) })); dan(F, geo, n, 1.7, (i, t, o) => { const e = A[i], k = t / 1.7, d = e.v * ease(clamp(k * 1.4)); o.position.set(p.x + Math.cos(e.q + k * .7) * d, Math.max(.2, p.y + e.h * Math.sin(Math.min(1, k * 2) * PI / 2) - 3.4 * k * k), p.z + Math.sin(e.q + k * .7) * d); o.rotation.set(t * e.w, e.q, t * .7); o.scale.setScalar(e.s * Math.min(1, k * 9) * (1 - em((k - .6) / .4)) + .001); }, dac()); });
    const A = Array.from({ length: 16 }, (_, i) => ({ q: i / 16 * TAU, v: rnd(1.8, 3.8), u: rnd(2.4, 5), s: rnd(.1, .18), w: rnd(4, 8) })); dan(F, SAO, 16, 1.3, (i, t, o) => { const e = A[i]; o.position.set(p.x + Math.cos(e.q) * e.v * t, Math.max(.15, p.y + e.u * t - 6 * t * t), p.z + Math.sin(e.q) * e.v * t); o.rotation.set(t * e.w, e.q, t * e.w * .6); o.scale.setScalar(e.s * Math.min(1, (1.3 - t) * 4)); }, mau(VANG)); });
  /* 2. sóng kẹo bông cuộn sát đất ra tới mép tầm */
  const xa = u.s?.range || u.d.range, TS = xa / N.lan; F.wait(N.song, () => { F.quake?.(.1); flat(F, g, song, xa / .96, TS + .25, .19, 2, k => [Math.max(.03, Math.min(1, k * (TS + .25) / TS)), Math.min(1, (1 - k) * 3)]);
    BONG.forEach((geo, c) => dan(F, geo, 8, TS + .4, (i, t, o) => { const q = (i + c / 3) / 8 * TAU, k = t / (TS + .4), d = Math.min(xa * .95, t * N.lan) - .25 * (c % 2); o.position.set(g.x + Math.cos(q) * d, .3 + .1 * Math.sin(t * 9 + i * 2), g.z + Math.sin(q) * d); o.rotation.set(0, -q, -t * 5); o.scale.setScalar((.34 + .1 * ((i * 7 + c) % 3)) * Math.min(1, k * 6) * (1 - em((k - .62) / .38)) + .001); }, dac()));
    dan(F, SAO, 14, TS + .2, (i, t, o) => { const q = (i + .5) / 14 * TAU, d = Math.min(xa, t * N.lan); o.position.set(g.x + Math.cos(q) * d, .7 + Math.abs(Math.sin(t * 8 + i)) * .5, g.z + Math.sin(q) * d); o.rotation.set(t * 5, q, t * 4); o.scale.setScalar(.14 * Math.min(1, (TS + .2 - t) * 5)); }, mau(VANG)); });
  /* 3. sóng chạm từng đồng đội: vòng sợi đường dưới chân, sợi quấn quanh người đi lên, vương miện kẹo bông bật ra */
  const n = ban.length; if (!n) return; const B = ban.map(b => ({ ...b, t: N.song + Math.hypot(b.x - u.x, b.z - u.z) / N.lan })), T = Math.max(...B.map(b => b.t)) + 1.9;
  dan(F, new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), n, T, (i, t, o) => { const b = B[i], k = t - b.t; if (k <= 0 || k > 1.7) return; o.position.set(b.x, .18, b.z); o.rotation.y = k * 2; o.scale.setScalar(1.3 * (1.12 * em(k / .16) - .12 * em((k - .1) / .14)) * (1 - em((k - 1.4) / .28)) + .001); }, new THREE.MeshBasicMaterial({ map: vong(), transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -4, ...DUOI })); F.list[F.list.length - 1].m.renderOrder = 2;
  dan(F, MIEN, n, T, (i, t, o) => { const b = B[i], k = t - b.t - .55; if (k <= 0 || k > 1.15) return; o.position.set(b.x, b.h + .55 + .35 * ease(clamp(k / .3)) + Math.sin(k * 6) * .06, b.z); o.rotation.set(.1, k * 2.6, 0); o.scale.setScalar(.82 * (1.3 * em(k / .16) - .3 * em((k - .12) / .14)) * (1 - em((k - .9) / .22)) + .001); }, dac());
  dan(F, SAO, n * 5, T, (j, t, o) => { const b = B[Math.floor(j / 5)], k = t - b.t - .6; if (k <= 0 || k > 1.05) return; const q = j % 5 / 5 * TAU + k * 2.6; o.position.set(b.x + Math.cos(q) * .78, b.h + 1.0 + Math.sin(k * 6 + j) * .08, b.z + Math.sin(q) * .78); o.rotation.set(0, PI / 2 - q, 0); o.scale.setScalar(.15 * em(k / .15) * (1 - em((k - .8) / .22)) + .001); }, mau(VANG));
  BONG.forEach((geo, c) => dan(F, geo, n * 2, T, (j, t, o) => { const b = B[Math.floor(j / 2)], k = (t - b.t) / .8; if (k <= 0 || k >= 1) return; const q = (j % 2) * PI + c * 1.05 + k * 8, tu = em((k - .5) / .5), r = 1.3 * em(k / .2) * (1 - tu * .9); o.position.set(b.x + Math.cos(q) * r, mix(.4 + c * .3, b.h + .5, em(k)), b.z + Math.sin(q) * r); o.rotation.set(k * 4, q, k * 3); o.scale.setScalar(.17 * em(k / .12) * (1 - tu * .4)); }, dac()));
  for (const b of B) { if (n <= 8) for (let i = 0; i < 2; i++) F.wait(b.t + i * .1, () => { if (F.list.length < 220) F.ribbon(.5, .12, i ? KEM : HONG, .24, k => { const q = i * PI + k * 7.5, r = 1.05 - .3 * k; return V(b.x + Math.cos(q) * r, (b.y || 0) + .3 + k * b.h, b.z + Math.sin(q) * r); }, .9, 16, true); }); F.wait(b.t + .5, () => { if (F.list.length > 260) return; puff(F, V(b.x, b.h + .5, b.z), soft, NHAT, .35, 8, (o, k) => [2.4 * (.5 + k * .6), .85 * (1 - k)]); }); }
}

export const vetMat = (F, a, b) => { if (F.list.length < 170) F.ribbon(.16, .5, '#ffa9c8', .18, k => a.clone().lerp(b, k), .42, 10, true); };

/* ---- bụi đường hồng quanh đồng đội: một lượt vẽ cho mọi người ---- */
export class MatOng {
  constructor(scene) {
    const mk = (n, map, size, op, order) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-999), 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map, size, transparent: true, depthWrite: false, opacity: op })); m.frustumCulled = false; m.renderOrder = order; m.raycast = () => {}; m.visible = false; scene.add(m); return m; };
    this.quang = mk(96, soft(), 6.0, .5, 0); this.quang.material.color.set('#ff9dc0'); this.hat = mk(384, DOM(), .55, 1, 5); this.t = 0; this.k = 0;
  }
  // ban: đồng đội đang được buff, mat: vị trí camera. Quầng sáng đặt lùi ra sau lưng nên không che nhân vật
  update(ban, mat, dt) {
    this.t += dt; this.k += ((ban.length ? 1 : 0) - this.k) * Math.min(1, dt * 4); if (ban.length) this.ban = ban; const L = this.ban || [], on = this.k > .02 && L.length; this.quang.visible = this.hat.visible = !!on; if (!on) return;
    const Q = this.quang.geometry.attributes.position, H = this.hat.geometry.attributes.position; Q.array.fill(-999); H.array.fill(-999); this.quang.material.opacity = this.k * (.62 + .08 * Math.sin(this.t * 2.4)); this.hat.material.opacity = this.k;
    L.slice(0, 96).forEach((b, i) => { const dx = b.x - mat.x, dz = b.z - mat.z, l = Math.hypot(dx, dz) || 1; Q.setXYZ(i, b.x + dx / l * 1.3, b.h * .5 + (b.y || 0), b.z + dz / l * 1.3); for (let j = 0; j < 4; j++) { const q = this.t * (.7 + j * .13) + j * 1.571 + i, v = (this.t * .22 + j * .25 + i * .13) % 1; H.setXYZ(i * 4 + j, b.x + Math.cos(q) * 1.15, .3 + (b.y || 0) + v * (b.h + .2), b.z + Math.sin(q) * 1.15); } }); Q.needsUpdate = H.needsUpdate = true;
  }
}
