// Chiêu của Trấn Nguyên (id 34). danhDiaChan: đánh thường. ultDiaChan: tuyệt chiêu 4 nhịp, xem mốc giây ở dòng NHIP trong js/ult.js.
import { DUOI } from './duoi.js';
import * as THREE from 'three';
import { NHIP } from './ult.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2, rnd = (a, b) => a + Math.random() * (b - a), ease = k => 1 - (1 - k) ** 3, clamp = k => Math.max(0, Math.min(1, k));
const paint = (n, fn) => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = n; fn(c.getContext('2d'), n / 2); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; };
const radial = (x, h, stops) => { const g = x.createRadialGradient(h, h, 0, h, h, h); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); };
const soft = paint(64, (x, h) => radial(x, h, [[0, 'rgba(255,255,255,1)'], [.35, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]));
const smoke = paint(128, (x, h) => { for (let i = 0; i < 16; i++) { const a = i * 2.4, d = h * .42 * Math.sqrt(i / 16), r = h * (.34 + i % 4 * .06), g = x.createRadialGradient(h + Math.cos(a) * d, h + Math.sin(a) * d, 0, h + Math.cos(a) * d, h + Math.sin(a) * d, r); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); } });
// nền cháy sậm, viền xé rách
const scorch = paint(256, (x, h) => { for (const [q, c] of [[.99, 'rgba(70,38,14,.55)'], [.9, 'rgba(58,30,12,.9)']]) { x.fillStyle = c; x.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, r = h * q * (.9 + .1 * Math.sin(i * 2.7) * Math.sin(i * 1.3 + 1)); x.lineTo(h + Math.cos(a) * r, h + Math.sin(a) * r); } x.fill(); } });
// mạng nứt nóng chảy: các ô đá xếp vòng, khe giữa các ô phát sáng
const web = paint(512, (x, h) => {
  let q = 97; const R = () => (q = q * 16807 % 2147483647) / 2147483647, L = [[.2, 6], [.44, 9], [.7, 13], [.93, 17]].map(([r, n], j) => Array.from({ length: n }, (_, i) => { const a = (i + (R() - .5) * .5) / n * TAU + j * .4, d = h * r * (1 + (R() - .5) * .13); return [h + Math.cos(a) * d, h + Math.sin(a) * d]; })), E = [];
  L.forEach((ring, j) => ring.forEach((p, i) => { E.push([p, ring[(i + 1) % ring.length], j]); if (j < 3) { const near = L[j + 1].map(o => [o, Math.hypot(o[0] - p[0], o[1] - p[1])]).sort((a, b) => a[1] - b[1]); E.push([p, near[0][0], j]); if (i % 2) E.push([p, near[1][0], j]); } if (!j) E.push([[h, h], p, 0]); }));
  radial(x, h, [[0, 'rgba(255,190,50,.95)'], [.3, 'rgba(255,150,20,.5)'], [.8, 'rgba(255,130,10,.22)'], [1, 'rgba(255,120,0,0)']]); x.lineCap = 'round';
  for (const [c, w] of [['rgba(255,120,10,.28)', 26], ['rgba(255,160,25,.6)', 14], ['#ffd23c', 7], ['#fffbd6', 3]]) for (const [a, b, j] of E) { const mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * .1, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * .1; x.strokeStyle = c; x.lineWidth = w * (1.25 - j * .18); x.beginPath(); x.moveTo(...a); x.quadraticCurveTo(mx, my, ...b); x.stroke(); }
  const g = x.createRadialGradient(h, h, 0, h, h, h * .36); g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(.35, 'rgba(255,235,120,.85)'); g.addColorStop(1, 'rgba(255,190,40,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2);
});
const basic = o => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: 2, ...o });
const facet = (geo, cols) => { const g = geo.index ? geo.toNonIndexed() : geo, C = [], c = new THREE.Color(); for (let i = 0; i < g.attributes.position.count; i++) { c.set(cols[Math.floor(i / 3) % cols.length]); C.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; };
const ROCK = facet(new THREE.OctahedronGeometry(1), ['#ffb52e', '#fff3c0', '#ffd65c', '#e08a1c', '#8a5a34', '#5d4133', '#c8791f', '#6b4a36']), SLAB = facet(new THREE.DodecahedronGeometry(1), ['#5d4133', '#5d4133', '#5d4133', '#7a5641', '#7a5641', '#7a5641', '#3d2e2a', '#3d2e2a', '#3d2e2a']), GEM = facet(new THREE.ConeGeometry(1, 1, 5).translate(0, .5, 0), ['#6b4a36', '#ffc94a', '#8a5a34', '#fff0b0', '#4a342b', '#e0a03a']);
const FMAT = new THREE.MeshBasicMaterial({ vertexColors: true, side: 2 }), solid = (F, geo, T, f) => { if (F.busy) return; const m = new THREE.Mesh(geo, FMAT); m.raycast = () => {}; f(m, 0); F.scene.add(m); F.list.push({ m, t: 0, T, f: k => f(m, k) }); }; // khối đá dùng chung hình và vật liệu
const FLAT = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2);

const flat = (F, p, map, r, T, y, order, f, blending = THREE.NormalBlending) => { const m = new THREE.Mesh(FLAT.clone(), basic({ map: map(), blending, polygonOffset: true, polygonOffsetFactor: -4, ...(y < .6 && DUOI) })); m.position.set(p.x, y, p.z); m.rotation.y = rnd(0, TAU); m.renderOrder = order; F.own(m, T, (o, k) => { const [s, op] = f(k); o.scale.setScalar(Math.max(.01, r * s)); o.material.opacity = op; }); };
const puff = (F, p, map, color, T, order, f, blending = THREE.NormalBlending) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: map(), color, transparent: true, depthWrite: false, blending, rotation: rnd(0, TAU) })); m.renderOrder = order; m.position.copy(p); const g = (k, dt) => { const [s, op] = f(m, k, dt); m.scale.setScalar(Math.max(.01, s)); m.material.opacity = op; }; g(0, 0); F.gan(m); F.list.push({ m, own: true, t: 0, T, f: g }); };
export { scorch, web, outer, SLAB, ROCK, FMAT, cracks, wall, V, PI, TAU, rnd, ease, clamp, paint, radial, soft, smoke, basic, facet, solid, flat, puff };
// vòng lửa: từng lưỡi lửa thon nhọn mọc quanh viền, uốn cong và ngả ra ngoài
function crown(F, p, r, T, H, cols, seed, order, lean, K = 17) {
  const S = 6, P = new Float32Array(K * (S + 1) * 6), C = [], I = [], cc = cols.map(c => new THREE.Color(c)), L = Array.from({ length: K }, (_, i) => ({ a: (i + rnd(-.3, .3)) / K * TAU, h: rnd(.35, 1) ** 1.3 + (i % 4 === 0 ? .35 : 0), w: rnd(.75, 1.35), b: rnd(-1, 1), f: rnd(5, 9) }));
  for (let i = 0; i < K; i++) for (let v = 0; v <= S; v++) { const q = v / S, c = cc[0].clone().lerp(cc[1], q), al = q < .5 ? 1 : 1 - ((q - .5) * 2) ** 2 * .75; for (let e = 0; e < 2; e++) C.push(c.r, c.g, c.b, al); if (v < S) { const o = (i * (S + 1) + v) * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); const m = new THREE.Mesh(g, basic({ vertexColors: true })); m.frustumCulled = false; m.renderOrder = order; m.position.set(p.x, .08, p.z);
  F.own(m, T, (o, k) => {
    const R = r * (.35 + .65 * ease(clamp(k * 2.6))), up = H * ease(clamp(k * 5)) * (1 - k * k); let n = 0;
    for (const t of L) for (let v = 0; v <= S; v++) { const q = v / S, h = up * t.h * q, d = R + h * lean + q * q * up * .12, a = t.a + (t.b * q * q * .22 + Math.sin(k * t.f + q * 4 + seed) * .05 * q), w = TAU / K * .72 * t.w * (1 - q) ** .75 * (1 + .35 * Math.sin(q * PI)); for (const e of [-1, 1]) { P[n++] = Math.cos(a + e * w / 2) * d; P[n++] = h; P[n++] = Math.sin(a + e * w / 2) * d; } }
    g.attributes.position.needsUpdate = true; o.material.opacity = Math.min(1, (1 - k) * 2.2);
  });
}

// vụ nổ vàng trên mặt đất, dùng chung cho đánh thường và tuyệt chiêu
function no(F, e, R, T = 1) {
  const big = R > 6, hi = big ? R * .42 : 2.5;
  flat(F, e, scorch, R * 1.12, 1.25 * T, .16, 1, k => [.4 + .6 * ease(clamp(k * 7)), Math.min(1, (1 - k) * 2.4)]);
  flat(F, e, web, R, 1.05 * T, .2, 2, k => [.25 + .75 * ease(clamp(k * 6)), Math.min(1, (1 - k) * 2)]);
  flat(F, e, web, R * .98, .5 * T, .23, 3, k => [.25 + .75 * ease(clamp(k * 3)), .8 * (1 - k)], THREE.AdditiveBlending);
  F.ring(e, R * 1.45, '#ffe27a', .45 * T); F.ring(e, R * 1.2, '#fff8d8', .3 * T);
  if (!big && F.list.length > 170) return; // sân đông thì giữ phần chính cho nhẹ máy
  const sd = rnd(0, 6), N = big ? 1.7 : 1; crown(F, e, R, .75 * T, hi, ['#ff9a14', '#ff7208'], sd, 4, .5, Math.round(17 * N)); crown(F, e, R * .88, .66 * T, hi * .78, ['#fff3a0', '#ffc021'], sd + 1.7, 5, .38, Math.round(14 * N));
  for (let i = big ? 1 : 0; i < 7; i++) { const q = i / 6 * TAU + sd, d = i ? R * rnd(.17, .36) * (big ? 1.7 : 1) : 0, z = R / 3, H = (i ? rnd(1.3, 2) : 2.9) * (big ? z * .62 : z), w = (i ? .3 : .46) * (big ? z * .62 : z); solid(F, GEM, 1 * T, (o, k) => { const h = k < .12 ? ease(k / .12) : k < .6 ? 1 : 1 - ((k - .6) / .4) ** 2; o.position.set(e.x + Math.cos(q) * d, 0, e.z + Math.sin(q) * d); o.rotation.set(i ? Math.sin(q) * .28 : 0, i, i ? -Math.cos(q) * .28 : 0); o.scale.set(w, Math.max(.01, H * h), w); }); }
  const M = big ? 0 : 11; for (let i = 0; i < M; i++) { const q = (i + rnd(-.3, .3)) / M * TAU, w = rnd(.22, .4) * (big ? 2.2 : 1), v = rnd(1, 3.2) * (big ? 4 : 1), u = rnd(4.5, 8) * (big ? 1.7 : 1), t0 = .75 * T; solid(F, SLAB, t0, (o, k) => { const t = k * t0, d = R * .85 + v * t; o.position.set(e.x + Math.cos(q) * d, Math.max(.05, u * t - 13 * t * t), e.z + Math.sin(q) * d); o.rotation.set(t * 9 + i, q, t * 6); o.scale.set(w * 1.3, w * .6, w).multiplyScalar(Math.min(1, (1 - k) * 4) + .001); }); }
  puff(F, V(e.x, .9, e.z), soft, '#ffd65a', .4 * T, 7, (o, k) => [R * (1.2 + 1.3 * ease(k)), .9 * (1 - k)]); puff(F, V(e.x, .8, e.z), soft, '#ffffff', .22 * T, 8, (o, k) => [R * 1.1, 1 - k]);
  for (let i = 0; i < 9 * N; i++) { const q = i / 9 / N * TAU + rnd(-.25, .25), el = rnd(.12, .75), d = V(Math.cos(q) * Math.cos(el), Math.sin(el), Math.sin(q) * Math.cos(el)), L = R * rnd(1.1, 2), w = big ? .16 : .055; F.add('octa', i % 3 ? '#ffd84a' : '#fffbe0', rnd(.3, .5) * T, o => { o.renderOrder = 8; o.quaternion.setFromUnitVectors(V(0, 1, 0), d); }, (o, k) => { o.position.set(e.x, .3, e.z).addScaledVector(d, L * (.35 + .75 * ease(k))); o.scale.set(w * (1 - k), L * .5 * (1 - k * .6), w * (1 - k)); }, 1); }
  for (let i = 0; i < 9 * N; i++) { const q = i / 9 / N * TAU + rnd(-.3, .3), S = R * rnd(.8, 1.15) / (big ? 1.5 : 1); puff(F, V(e.x, .5, e.z), smoke, i % 2 ? '#d9b36a' : '#b98f55', rnd(.9, 1.25) * T, 0, (o, k) => { const d = R * (.7 + .65 * ease(k)); o.position.set(e.x + Math.cos(q) * d, .5 + k * .9, e.z + Math.sin(q) * d); return [S * (.6 + .7 * ease(k)), .6 * Math.min(1, k * 6) * (1 - k)]; }); }
  F.rise(e, R * .8, '#ffe07a', { n: big ? 24 : 9, s: big ? .22 : .09, h: big ? 8 : 3, T: .8 * T });
}

export function danhDiaChan(F, a, b, r) {
  const e = V(b.x, 0, b.z), t = V(b.x, .25, b.z), s = V(a.x, a.y + 1.7, a.z), top = s.clone().lerp(t, .3).setY(s.y + 2.1), at = k => { const u = 1 - k; return V(u * u * s.x + 2 * u * k * top.x + k * k * t.x, u * u * s.y + 2 * u * k * top.y + k * k * t.y, u * u * s.z + 2 * u * k * top.z + k * k * t.z); }, FLY = .26, from = F.list.length, huy = () => F.dcUlt && Math.hypot(F.dcUlt.x - a.x, F.dcUlt.z - a.z) < .1; // vừa ném mà tung ulti thì viên đá biến mất
  /* viên đá đang bay quanh người lao xuống, kéo theo vệt vàng */
  const m = new THREE.Mesh(ROCK, basic({ vertexColors: true, transparent: false, depthWrite: true })); F.scene.add(m); const fly = k => { const q = k ** 1.6; m.position.copy(at(q)); m.scale.set(.42, .72, .42); m.rotation.set(k * 9, k * 7, 0); }; fly(0); F.list.push({ m, own: true, t: 0, T: FLY, f: fly });
  puff(F, s, soft, '#ffc23c', FLY, 6, (o, k) => { o.position.copy(at(k ** 1.6)); return [2.4, .8]; }); F.ribbon(FLY, .75, '#ffb42a', .22, k => at(k ** 1.6), .9, 14); F.ribbon(FLY, .3, '#fff6cc', .16, k => at(k ** 1.6), 1, 12);
  const bay = F.list.slice(from); for (const o of bay) { const f0 = o.f; o.f = (k, dt) => { f0(k, dt); if (huy()) o.m.visible = false; }; }
  F.wait(FLY, () => {
    if (huy()) return;
    F.quake?.(.3); no(F, e, r * .74); // độ lan của hình ảnh, không đổi vùng sát thương
  });
}

/* ================= TUYỆT CHIÊU: Long Mạch Thức Tỉnh ================= */
// vòng ma pháp vàng: vòng ngoài khắc chữ đá và thoi tinh thể, vòng trong là dãy núi
const gold = (x, w, a, draw) => { for (const [c, k, b] of [['rgba(255,140,10,.55)', 3.2, 18], ['#ffc22e', 1.6, 8], ['#fff6c8', .7, 0]]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = w * k; x.shadowColor = '#ff9a10'; x.shadowBlur = b; x.beginPath(); draw(); x.stroke(); } x.shadowBlur = 0; };
const outer = paint(1024, (x, h) => {
  const arc = (r, a = 0, b = TAU) => { x.moveTo(h + Math.cos(a) * h * r, h + Math.sin(a) * h * r); x.arc(h, h, h * r, a, b); }, at = (a, r) => [h + Math.cos(a) * h * r, h + Math.sin(a) * h * r];
  radial(x, h, [[0, 'rgba(90,50,10,0)'], [.5, 'rgba(90,50,10,.28)'], [.94, 'rgba(110,60,10,.5)'], [.97, 'rgba(110,60,10,0)'], [1, 'rgba(0,0,0,0)']]);
  gold(x, 5, 1, () => arc(.94)); gold(x, 2.5, 1, () => arc(.9)); gold(x, 4, 1, () => arc(.74)); gold(x, 2, 1, () => arc(.71));
  let q = 31; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) { if (i % 5 === 0) continue; const a = i / 40 * TAU, G = [[-.5, -.8], [.5, -.8], [-.5, 0], [.5, 0], [-.5, .8], [.5, .8], [0, -.4], [0, .4]].map(([u, v]) => at(a + u * .07, .82 + v * .05)); gold(x, 2.6, 1, () => { let p = Math.floor(R() * 8); x.moveTo(...G[p]); for (let k = 0; k < 4; k++) { p = (p + 1 + Math.floor(R() * 6)) % 8; x.lineTo(...G[p]); } }); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; for (const z of [1, .5]) gold(x, z === 1 ? 4 : 2, 1, () => { x.moveTo(...at(a, .82 + .11 * z)); x.lineTo(...at(a + .06 * z, .82)); x.lineTo(...at(a, .82 - .11 * z)); x.lineTo(...at(a - .06 * z, .82)); x.closePath(); }); }
});
const inner = paint(1024, (x, h) => {
  const at = (a, r) => [h + Math.cos(a) * h * r, h + Math.sin(a) * h * r], arc = r => { x.moveTo(h + h * r, h); x.arc(h, h, h * r, 0, TAU); };
  radial(x, h, [[0, 'rgba(255,200,70,.5)'], [.6, 'rgba(255,170,40,.18)'], [1, 'rgba(255,160,20,0)']]); gold(x, 5, 1, () => arc(.95)); gold(x, 3, 1, () => arc(.5)); gold(x, 2, 1, () => arc(.46));
  gold(x, 3.5, 1, () => { for (let i = 0; i <= 48; i++) { const p = at(i / 48 * TAU, i % 2 ? .62 : i % 8 === 0 ? .92 : i % 4 === 0 ? .8 : .72); i ? x.lineTo(...p) : x.moveTo(...p); } });
  for (let i = 0; i < 12; i++) gold(x, 2.5, 1, () => { const a = (i + .5) / 12 * TAU; x.moveTo(...at(a, .5)); x.lineTo(...at(a, .6)); }); for (let i = 0; i < 4; i++) gold(x, 3, 1, () => { const a = i / 4 * TAU; x.moveTo(...at(a, .42)); x.lineTo(...at(a + .3, .27)); x.lineTo(...at(a, .1)); x.lineTo(...at(a - .3, .27)); x.closePath(); });
});
const merge = l => { const P = [], C = []; for (const g of l) { P.push(...g.attributes.position.array); C.push(...g.attributes.color.array); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o; };
// cột đá: lăng trụ sáu cạnh chụm lại, đỉnh vát nhọn, mạch vàng chạy dọc thân (cao 1, đáy rộng 1)
const PILLARS = [0, 1, 2].map(v => {
  const shade = ['#8a6248', '#6b4a36', '#4a342b', '#5d4133', '#7a5641', '#9a7052'], col = (x, z, r, h, tilt) => { const b = new THREE.CylinderGeometry(r * .8, r, h, 6, 1, true).translate(0, h / 2, 0).toNonIndexed(), t = new THREE.ConeGeometry(r * .8, h * .22, 6, 1, true).translate(0, h * 1.11, 0).toNonIndexed(), C = g => { const a = [], c = new THREE.Color(), n = g.attributes.position.count / 3; for (let i = 0; i < n; i++) { c.set(shade[Math.floor(i / (n / 6)) % 6]); if (g === t) c.lerp(new THREE.Color('#ffd27a'), .45); for (let k = 0; k < 3; k++) a.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); return g.rotateZ(tilt).translate(x, 0, z); }; return [C(b), C(t)]; };
  const vein = (a, r, y0, y1) => { const l = []; let p = [a, y0]; for (let i = 0; i < 4; i++) { const q = [a + (i % 2 ? -.22 : .22), y0 + (y1 - y0) * (i + 1) / 4], f = ([t, y], d) => [Math.sin(t) * r * (1.03 - y * .2), y + d, Math.cos(t) * r * (1.03 - y * .2)], g = new THREE.BufferGeometry(), w = .022, A = f(p, -w), B = f(p, w), D = f(q, -w), E = f(q, w); g.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...D, ...B, ...B, ...D, ...E], 3)); l.push(facet(g, ['#ffd65c', '#fff0b0'])); p = q; } return l; };
  return merge([...col(0, 0, .5, .82, 0), ...col(.42, .18, .34, .5 + v * .06, -.1), ...col(-.4, .22, .32, .38 + v * .08, .12), ...col(.05, -.4, .34, .58, 0), ...vein(.3 + v, .5, .1, .74), ...vein(2.4 + v, .5, .2, .8), ...vein(4.4 + v, .5, .05, .66)]);
});
// tường sáng: ống dựng đứng, sáng ở chân và tan dần lên trên
const WALL = (() => { const g = new THREE.CylinderGeometry(1, 1, 1, 72, 1, true).translate(0, .5, 0), C = []; for (let i = 0; i < g.attributes.position.count; i++) { const t = g.attributes.position.getY(i) > .5; C.push(1, t ? .75 : .85, t ? .2 : .4, t ? 0 : .85); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); return g; })();
const wall = (F, p, T, f) => { const m = new THREE.Mesh(WALL.clone(), basic({ vertexColors: true })); m.position.set(p.x, .1, p.z); m.renderOrder = 6; F.own(m, T, (o, k) => { const [r, h, op] = f(k); o.scale.set(r + .01, h + .01, r + .01); o.material.opacity = op; }); };
// khe nứt toác từ tâm ra xa, mở dần theo thời gian
function cracks(F, c, len, T, open) {
  const B = []; for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + rnd(-.2, .2), r = 1.5, x = Math.cos(a) * r, z = Math.sin(a) * r; const p = [[x, z, 1]]; const L = len * rnd(.65, 1); while (r < L) { const d = rnd(1.6, 3); r += d; a += rnd(-.24, .24); x += Math.cos(a) * d; z += Math.sin(a) * d; p.push([x, z, 1 - r / L * .85]); if (Math.random() < .28) { const t = a + (Math.random() < .5 ? -1 : 1) * rnd(.6, 1), q = [[x, z, .5 * (1 - r / L * .7)]]; let u = x, w = z; for (let k = 0; k < 3; k++) { u += Math.cos(t + rnd(-.3, .3)) * 1.7; w += Math.sin(t + rnd(-.3, .3)) * 1.7; q.push([u, w, .4 * (1 - k / 3)]); } B.push([q, r / L]); } } B.push([p, 0]); }
  [['#3a2110', .95, .24], ['#ff9a14', .56, .27], ['#fff0a0', .24, .3]].forEach(([color, w, y], o) => { const S = []; for (const [p, t0] of B) for (let i = 1; i < p.length; i++) { const [x0, z0, a] = p[i - 1], [x1, z1, b] = p[i], l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l * w, nz = (x1 - x0) / l * w; S.push([Math.hypot(x1, z1), [x0 + nx * a, 0, z0 + nz * a, x0 - nx * a, 0, z0 - nz * a, x1 + nx * b, 0, z1 + nz * b, x0 - nx * a, 0, z0 - nz * a, x1 - nx * b, 0, z1 - nz * b, x1 + nx * b, 0, z1 + nz * b]]); }
    S.sort((a, b) => a[0] - b[0]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(S.flatMap(q => q[1]), 3)); const m = new THREE.Mesh(g, basic({ color })); m.position.set(c.x, y, c.z); m.renderOrder = 2 + o; m.frustumCulled = false; F.own(m, T, (q, k) => { g.setDrawRange(0, Math.floor(S.length * clamp(k * T / open)) * 6); q.material.opacity = Math.min(1, (1 - k) * 4); }); });
}

export function ultDiaChan(F, { a, foes, dome }) {
  F.dcUlt = a; F.wait(1, () => { if (F.dcUlt === a) F.dcUlt = null; });
  const c = V(a.x, 0, a.z), R = 13, SLAM = NHIP.giang, END = SLAM + 1.1, live = foes.filter(f => !f.fly).slice(0, 16), out = p => Math.hypot(p.x - c.x, p.z - c.z);
  /* 1. giơ tay: đất rung, đá tảng bứt khỏi mặt đất và lơ lửng */
  for (let i = 0; i < 9; i++) F.wait(i * .22, () => F.quake?.(.1 + i * .035)); F.puff(c, 5, '#d8b983', 7, 1, .4);
  for (let i = 0; i < 26; i++) { const q = i * 2.4, d = 3.2 + (i * .618 % 1) * 11, x = c.x + Math.cos(q) * d, z = c.z + Math.sin(q) * d; if (z > c.z - 1 && Math.abs(x - c.x) < 4.5) continue; const D = .1 + i * .028, H = 2 + i % 5 * 1.1, s = .4 + i % 4 * .2, T = SLAM - D + .5;
    F.wait(D, () => { F.puff(V(x, 0, z), 1, '#d8b983', 2, .5, .4); solid(F, i % 3 ? SLAB : ROCK, T, (m, k) => { const t = k * T, up = ease(clamp(t / 1.1)), f = clamp((t - (SLAM - D)) / .16); m.position.set(x, (-1.4 + (H + 1.4) * up + Math.sin(t * 3 + i) * .18) * (1 - f * f) - 1.6 * f * f, z); m.rotation.set(t * .8 + i, t * 1.1, i); m.scale.set(s, s * (i % 3 ? .9 : 1.5), s); }); }); }
  /* 2. vòng ma pháp vàng kim khổng lồ dưới chân */
  F.wait(NHIP.vong, () => {
    const T = SLAM - NHIP.vong + .25, disc = (map, r, y, spin, o, sang) => { const m = new THREE.Mesh(FLAT.clone(), basic({ map: map(), polygonOffset: true, polygonOffsetFactor: -6, ...(y < .6 && DUOI), blending: sang ? THREE.AdditiveBlending : THREE.NormalBlending })); m.position.set(c.x, y, c.z); m.renderOrder = o; F.own(m, T, (q, k) => { const t = k * T; q.scale.setScalar(r * ease(clamp(t / .5)) + .01); q.rotation.y = spin * t + (1 - ease(clamp(t / .5))) * spin * 3; q.material.opacity = Math.min(1, (1 - k) * 7) * (.88 + .12 * Math.sin(t * 14)); }); };
    disc(outer, R, .33, .45, 5, true); disc(inner, R * .7, .36, -.7, 6, true); disc(outer, R, .34, .45, 5); disc(inner, R * .7, .37, -.7, 6); wall(F, c, T, k => [R * .94 * ease(clamp(k * T / .5)), 2.6 + Math.sin(k * 20) * .3, .75 * Math.min(1, (1 - k) * 6)]); wall(F, c, T, k => [R * .66 * ease(clamp(k * T / .5)), 1.2, .6 * Math.min(1, (1 - k) * 6)]);
    F.ring(c, R * 1.1, '#fff3b8', .5); for (let i = 0; i < 4; i++) F.wait(i * .3, () => F.rise(c, R * .9, '#ffe07a', { n: 9, s: .22, h: 7, T: 1.1 }));
  });
  /* 3. đất nứt toác, cột đá khổng lồ trồi lên từng lớp từ trong ra ngoài, và ngay dưới chân quái */
  F.wait(NHIP.cot - .15, () => cracks(F, c, 30, END - NHIP.cot + .4, .6));
  const spots = []; for (const [n, d, h, w] of [[5, 6.2, 5, 1.5], [8, 10.4, 7, 1.9], [10, 15.6, 9, 2.3]]) for (let i = 0; i < n; i++) { const q = (i + rnd(-.22, .22)) / n * TAU + d, z = Math.sin(q) * d; spots.push([c.x + Math.cos(q) * d, c.z + z, h * rnd(.75, 1.15) * (z > 4 ? .6 : 1), w * rnd(.85, 1.15), NHIP.cot + d * .032]); } // cột phía trước thấp hơn để không che nhân vật
  live.forEach((f, i) => spots.push([f.x, f.z, 3.4, 1.15, NHIP.cot + .1 + Math.min(.5, out(f) * .02) + i * .01]));
  spots.forEach(([x, z, h, w, D], i) => F.wait(D, () => { const T = END - D - .35 + i % 4 * .06, lean = V(x - c.x, 0, z - c.z).normalize(), y0 = i * 1.9, hold = SLAM - D;
    solid(F, PILLARS[i % 3], T, (m, k) => { const t = k * T, up = t < .2 ? ease(t / .2) * 1.12 : 1 + .12 * Math.max(0, 1 - (t - .2) / .12), sink = clamp((t - hold - .12) / (T - hold - .12)); m.position.set(x, -h * 1.05 * sink * sink, z); m.rotation.set(lean.z * .16, y0, -lean.x * .16); m.scale.set(w, Math.max(.01, h * up), w); });
    if (i % 2 === 0) F.burst(V(x, .5, z), '#6b4a36', 3, 5); puff(F, V(x, .6, z), smoke, '#cfa66b', .8, 0, (o, k) => { o.position.y = .6 + k; return [w * (2 + 2 * ease(k)), .65 * (1 - k)]; }); F.ring(V(x, 0, z), w * 1.9, '#ffd65a', .4); if (i % 6 === 0) F.quake?.(.35); }));
  /* 4. giáng tay: vụ nổ địa chấn, ba lớp sóng xung kích quét cả khu vực */
  F.wait(SLAM, () => {
    F.quake?.(1.5); no(F, c, R, 1.35);
    [[0, 1.15, 5.5, 1], [.13, 1.2, 3.6, .8], [.28, 1.25, 2.2, .6]].forEach(([d, T, h, op]) => F.wait(d, () => { wall(F, c, T, k => [2 + dome * ease(k), h * (1 - k * .6), op * (1 - k) ** .8]); F.ring(c, dome, '#ffe27a', T, 'ring', .9 * op); }));
    for (let i = 0; i < 20; i++) { const q = i / 20 * TAU; puff(F, V(c.x, 1, c.z), smoke, i % 2 ? '#d9b36a' : '#c49a5e', 1.3, 0, (o, k) => { const d = R * .8 + dome * .75 * ease(k); o.position.set(c.x + Math.cos(q) * d, 1 + k, c.z + Math.sin(q) * d); return [5 + 6 * k, .6 * (1 - k)]; }); }
    for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + .2, L = 26 + i % 3 * 5, s2 = i % 2 ? 1 : -1, path = k => { const d = 1.5 + L * k, w = Math.sin(k * 15 + i) * 1.7 * s2 * k ** .4; return V(c.x + Math.cos(q) * d - Math.sin(q) * w, .7 + Math.abs(Math.sin(k * 11 + i)) * 3.2 * (1 - k * .5), c.z + Math.sin(q) * d + Math.cos(q) * w); }; F.ribbon(1, 2.1, '#ffab1e', .55, path, .9, 34); F.ribbon(1, .8, '#fff4b8', .45, path, 1, 34); } // long mạch: luồng vàng uốn lượn tuôn ra khắp nơi
    F.spray(V(c.x, .5, c.z), 90, '#ffd65a'); for (const f of live) F.wait(Math.min(.35, out(f) * .012), () => { F.burst(V(f.x, 1.4, f.z), '#ffc23c', 6, 7); F.ring(f, 3.2, '#fff3b8', .45); flat(F, V(f.x, 0, f.z), web, 2.6, .9, .25, 3, k => [ease(clamp(k * 5)), 1 - k]); });
  });
}
