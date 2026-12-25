// Chiêu của Cung Thủ (id 24). banCungThu: tên lá xanh. ultCungThu: Mưa Tên, mốc giây ở NHIP24 trong js/ult.js.
import * as THREE from 'three';
import { NHIP24 } from './ult.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, facet, solid, flat, puff } from './vfx-dia-chan.js';
const tint = facet;
const merge = l => { const P = [], C = []; for (const g of l) { P.push(...g.attributes.position.array); C.push(...g.attributes.color.array); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o; };
const tris = (P, cols) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(2), 3)); return facet(g, cols); };
// chiếc lá gấp nếp: gốc ở 0, chót ở +y
const leafAt = (l, w, d, cols) => { const a = [0, 0, 0], b = [0, l, 0], m1 = [-w, l * .45, d], m2 = [w, l * .45, d], v = [0, l * .45, 0]; return tris([[a, v, m1], [m1, v, b], [a, m2, v], [v, m2, b]], cols); };
const LA = leafAt(1, .3, .14, ['#2f8a3a', '#4fae3e', '#b8ec5f', '#eaffa0']);
// mũi tên hướng theo +z, đầu tên sáng, đuôi lá
const TEN = merge([tint(new THREE.BoxGeometry(.05, .05, 1.5).translate(0, 0, -.55), ['#8a5a34', '#a8733f']), tint(new THREE.ConeGeometry(.15, .5, 4).rotateX(PI / 2).translate(0, 0, .42), ['#f4ffd0', '#c9ff7a', '#ffffff', '#9be84a']), ...[0, 1, 2, 3].map(i => leafAt(.5, .13, .02, ['#7ccb4c', '#b6ec6a', '#e9ffc0', '#8fd650']).rotateX(-PI / 2 - .35).translate(0, .02, -.95).rotateZ(i * PI / 2))]);
// vệt sáng kéo sau mũi tên
const VET = (() => { const P = [], C = [], q = (x, y) => { P.push(-x, -y, 0, x, y, 0, 0, 0, -5.5); C.push(.85, 1, .5, .85, .85, 1, .5, .85, .5, 1, .3, 0); }; q(.12, 0); q(0, .12); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); return g; })();
// vòng lá phép
const vongLa = paint(1024, (x, h) => {
  const at = (a, r) => [h + Math.cos(a) * h * r, h + Math.sin(a) * h * r], neon = (w, f) => { for (const [c, k, b] of [['rgba(110,220,60,.7)', 3.2, 22], ['#c9ff7a', 1.6, 10], ['#ffffff', .6, 0]]) { x.strokeStyle = c; x.lineWidth = w * k; x.shadowColor = '#7be03a'; x.shadowBlur = b; x.beginPath(); f(); x.stroke(); } x.shadowBlur = 0; }, arc = r => { x.moveTo(h + h * r, h); x.arc(h, h, h * r, 0, TAU); };
  radial(x, h, [[0, 'rgba(210,255,130,.55)'], [.35, 'rgba(48,120,50,.55)'], [.9, 'rgba(24,84,40,.62)'], [.95, 'rgba(24,84,40,0)'], [1, 'rgba(0,0,0,0)']]); neon(5, () => arc(.94)); neon(2, () => arc(.9)); neon(3, () => arc(.6)); neon(2, () => arc(.3));
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, w = i % 2 ? .1 : .16, r0 = .62, r1 = i % 2 ? .82 : .89; x.fillStyle = i % 2 ? 'rgba(150,225,85,.6)' : 'rgba(205,250,130,.75)'; const leaf = () => { x.moveTo(...at(a, r0)); x.quadraticCurveTo(...at(a - w * 1.5, (r0 + r1) / 2), ...at(a, r1)); x.quadraticCurveTo(...at(a + w * 1.5, (r0 + r1) / 2), ...at(a, r0)); }; x.beginPath(); leaf(); x.fill(); neon(1.6, () => { leaf(); x.moveTo(...at(a, r0)); x.lineTo(...at(a, r1 - .03)); }); }
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; neon(2, () => { x.moveTo(...at(a, .3)); x.quadraticCurveTo(...at(a + .3, .42), ...at(a, .58)); x.moveTo(...at(a, .3)); x.quadraticCurveTo(...at(a - .3, .42), ...at(a, .58)); }); }
});
const chum = (F, p, n, pw, s = .55, T = .6) => { for (let i = 0; i < n; i++) { const q = rnd(0, TAU), u = rnd(.3, 1) * pw, w = rnd(1.5, 4.5), z = s * rnd(.7, 1.3), r = rnd(0, 6); solid(F, LA, T, (m, k) => { const t = k * T; m.position.set(p.x + Math.cos(q) * u * ease(k), Math.max(.12, p.y + w * t - 6 * t * t), p.z + Math.sin(q) * u * ease(k)); m.rotation.set(r + t * 8, q, r + t * 5); m.scale.setScalar(z * Math.min(1, (1 - k) * 4) + .001); }); } };

export function banCungThu(F, a, b) {
  const s = a.clone(), d = b.clone().sub(a), L = d.length(), T = Math.min(.24, .1 + L * .012), side = V(-d.z, 0, d.x).normalize(), up = V(0, 1, 0);
  puff(F, s, soft, '#c9ff7a', .2, 6, (o, k) => [1.5 * (1 + k), .8 * (1 - k)]);
  solid(F, TEN, T, (m, k) => { m.position.lerpVectors(s, b, k); m.lookAt(b); m.rotateZ(k * 6); m.scale.setScalar(1.7); }); puff(F, s, soft, '#b8ff5e', T, 6, (o, k) => { o.position.lerpVectors(s, b, k); return [1.5, .85]; });
  F.ribbon(T, .95, '#ffe45c', .24, k => s.clone().lerp(b, k), .75, 14); F.ribbon(T, .42, '#ffffff', .2, k => s.clone().lerp(b, k), 1, 10); for (const e of [1, -1]) F.ribbon(T, .36, e > 0 ? '#1f7a35' : '#f4ffb0', .32, k => s.clone().lerp(b, k).addScaledVector(side, Math.cos(k * 13) * .55 * e).addScaledVector(up, Math.sin(k * 13) * .55 * e), .95, 18);
  for (let i = 0; i < 4; i++) F.wait(T * (i + 1) / 5, () => chum(F, s.clone().lerp(b, (i + 1) / 5), 1, .5, .36, .45));
  F.wait(T, () => { puff(F, b, soft, '#ffe45c', .32, 7, (o, k) => [3.4 * (1 + k * .4), .9 * (1 - k)]); puff(F, b, soft, '#ffffff', .16, 8, (o, k) => [1.9, 1 - k]); chum(F, b, 11, 2.2, .75, .7);
    for (let i = 0; i < 6; i++) { const q = i / 6 * TAU, e = V(Math.cos(q), .35, Math.sin(q)); F.ribbon(.18, .3, i % 2 ? '#ffffff' : '#ffe45c', .16, k => b.clone().addScaledVector(e, 2.2 * ease(k)), 1, 6); } if (b.y < 3) { flat(F, V(b.x, 0, b.z), vongLa, 1.7, .5, .16, 1, k => [.4 + .6 * ease(clamp(k * 5)), Math.min(1, (1 - k) * 2)]); F.ring(V(b.x, 0, b.z), 1.9, '#ffffff', .3); } });
}

// nhiều vật giống nhau vẽ trong một lượt. each(i, t, đặt): đặt(vị trí, xoay, tỉ lệ)
function dan(F, geo, n, T, each, mat) {
  const m = new THREE.InstancedMesh(geo.clone(), mat || new THREE.MeshBasicMaterial({ vertexColors: true, side: 2 }), n), o = new THREE.Object3D(); m.frustumCulled = false; m.raycast = () => {}; F.scene.add(m);
  const f = k => { for (let i = 0; i < n; i++) { o.scale.setScalar(0); each(i, k * T, o); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }; f(0); F.list.push({ m, own: true, t: 0, T, f, end: () => { m.geometry.dispose(); m.dispose(); } });
}
export { dan };
export function ultCungThu(F, { a, c: at, foes }) {
  const N = NHIP24, c = V(at.x, 0, at.z), R = N.r, H = 12.5, sky = V(c.x, H, c.z), bow = V(a.x, a.y + .9, a.z), LAND = N.mua;
  /* 1. gom sáng rồi bắn một mũi lên trời */
  F.suck(V(a.x, 0, a.z), 2.4, '#c9ff7a', 10, N.ban); puff(F, bow, soft, '#c9ff7a', N.ban, 6, (o, k) => [.6 + 2.2 * k, .8 * k]);
  F.wait(N.ban, () => { const T = N.vong - N.ban, mid = bow.clone().lerp(sky, .4).setY(H * .95), P = k => { const u = 1 - k; return V(u * u * bow.x + 2 * u * k * mid.x + k * k * sky.x, u * u * bow.y + 2 * u * k * mid.y + k * k * sky.y, u * u * bow.z + 2 * u * k * mid.z + k * k * sky.z); }; solid(F, TEN, T, (m, k) => { m.position.copy(P(k)); m.lookAt(P(Math.min(1, k + .05)).add(V(0, .001, 0))); m.scale.setScalar(2); }); F.ribbon(T, .9, '#8fe04a', .35, P, .95, 20); F.ribbon(T, .35, '#ffffff', .3, P, 1, 20); chum(F, bow, 8, 2); });
  /* 2. vòng lá phép mở ra trên trời, bóng của nó in xuống đất */
  F.wait(N.vong, () => { const T = N.no - N.vong; for (const [y, r, sp, o] of [[H, 7, .8, 9], [H, 4.2, -1.4, 10]]) { flat(F, V(c.x, 0, c.z), vongLa, r, T, y, o, k => [ease(clamp(k * T / .3)), Math.min(1, (1 - k) * 6) * .95]); const w = F.list[F.list.length - 1], g = w.f; w.f = (k, dt) => { g(k, dt); w.m.rotation.y = sp * k * T; }; } puff(F, sky, soft, '#e6ffb0', .4, 11, (o, k) => [7 + 6 * k, .9 * (1 - k)]);
    F.ring(c, R, '#d9ff9a', .5); });
  /* 3. mưa tên: mỗi mũi rơi từ vòng phép, cắm nghiêng xuống đất, hết chiêu thì lặn đi */
  const n = 170, A = Array.from({ length: n }, (_, i) => { const q = i * 2.39996, d = R * .95 * Math.sqrt((i * .7548 + .13) % 1), x = c.x + Math.cos(q) * d, z = c.z + Math.sin(q) * d, w = Math.floor(i / 17); return { x, z, sx: c.x + (x - c.x) * .45, sz: c.z + (z - c.z) * .45, t: LAND + w * N.gian + rnd(-.09, .05), s: rnd(.9, 1.25), r: rnd(0, TAU), h: i % 3 }; }), FALL = .26, from = V(0, 0, 0), to = V(0, 0, 0);
  const dat = (o, p, t) => { const k = (t - p.t + FALL) / FALL; if (k <= 0) return -1; from.set(p.sx, H, p.sz); to.set(p.x, .45, p.z); o.position.copy(to); o.up.set(0, 0, 1); const dir = to.clone().sub(from).normalize(); o.quaternion.setFromUnitVectors(V(0, 0, 1), dir); if (k < 1) o.position.lerpVectors(from, to, k); p.di = Math.min(1, k) * from.distanceTo(to); return k; }; // di: quãng đã bay, để đuôi tên và vệt sáng không thò lên trên vòng phép
  dan(F, TEN, n, N.no + .35, (i, t, o) => { const p = A[i], k = dat(o, p, t); if (k < 0) return; const out = clamp((t - N.no) / .3); o.position.y -= out * 1.8; const z = p.s * 1.25; o.scale.set(z, z, Math.min(z, p.di / 1.4 + .01)); });
  dan(F, VET, n, N.no, (i, t, o) => { const p = A[i], k = dat(o, p, t); if (k < 0 || t > p.t + .1) return; o.scale.set(1.6, 1.6, Math.min(1, p.di / 5.5 + .01) * (k < 1 ? 1 : Math.max(.01, 1 - (t - p.t) * 10))); }, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: 2, depthWrite: false }));
  for (let w = 0; w < 10; w++) F.wait(LAND + w * N.gian, () => { if (w % 2 === 0) F.quake?.(.12); for (let j = 0; j < 3; j++) { const p = A[w * 17 + j * 5]; F.ring(p, 1.5, '#e6ffb0', .3); puff(F, V(p.x, .5, p.z), soft, '#c9ff7a', .25, 6, (o, k) => [1.9, .8 * (1 - k)]); } chum(F, V(A[w * 17].x, .4, A[w * 17].z), 3, 1.4, .45, .5); foes.slice(w * 2 % 8, w * 2 % 8 + 2).forEach(f => { if (Math.hypot(f.x - c.x, f.z - c.z) < R) chum(F, V(f.x, f.fly ? 4.6 : 1.4, f.z), 3, 1.3, .45, .5); }); });
}
