// Chiêu của Lôi Quyền (id 11). loiKich: đánh thường Lôi Kích Quyền. bachLoi: tuyệt chiêu Bách Lôi Liên Quyền, mốc giây ở NHIP11 trong js/ult.js.
import * as THREE from 'three';
import { NHIP11 } from './ult.js';
import { PHONG, TRUNG } from './loi-quyen.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, basic, flat, puff } from './vfx-dia-chan.js';
import { tia } from './vfx-eldon.js';
const CY = '#2fdcff', DI = '#1f74ff', TR = '#ffffff';
// nắm đấm điện: mu bàn tay, bốn ngón gập, ngón cái, cổ tay. Hướng đấm là +z, rộng khoảng 1. Màu: khớp ngón trắng, thân cyan, cổ tay xanh điện
const QUYEN = (() => { const P = [], C = [], c0 = new THREE.Color('#1557e0'), c1 = new THREE.Color('#22c4ff'), c2 = new THREE.Color('#ffffff'), k = new THREE.Color(), hop = (w, h, d, x, y, z, rx = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d, 1, 1, 1).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); p.setXYZ(i, X * (Math.abs(Z) > 0 ? .93 : 1), Y * (Z > 0 ? .9 : 1), Z); } g.rotateX(rx).rotateZ(rz).translate(x, y, z); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); const t = clamp((p.getZ(i) + .95) / 1.5); k.copy(c0).lerp(c1, Math.min(1, t * 1.35)); if (t > .62) k.lerp(c2, Math.min(1, (t - .62) / .3) * .8); k.multiplyScalar(.6 + .5 * Math.max(0, n.getY(i)) + .3 * Math.max(0, n.getZ(i)) + .08 * Math.abs(n.getX(i))); C.push(Math.min(1, k.r), Math.min(1, k.g), Math.min(1, k.b)); } };
  hop(.96, .8, .74, 0, .0, -.16); hop(.8, .2, .5, 0, .4, -.18); for (let i = 0; i < 4; i++) { const x = -.36 + i * .24, y = [-.02, .04, .03, -.05][i]; hop(.225, .3, .3, x, .24 + y, .3); hop(.215, .34, .2, x, .2 + y, .5); hop(.215, .36, .26, x, -.16 + y, .42); }
  hop(.62, .24, .26, .14, -.36, .5, 0, .16); hop(.26, .3, .5, .5, -.2, .14, 0, -.2); hop(.7, .62, .26, 0, -.02, -.62); hop(1.0, .86, .2, 0, 0, -.86); hop(1.06, .92, .08, 0, 0, -1.0);
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o; })();
// viền đậm: đẩy từng khối của nắm đấm phình ra một chút theo pháp tuyến góc
const VIEN = (() => { const g = QUYEN.clone(), p = g.attributes.position; for (let b = 0; b < p.count; b += 36) { const c = V(0, 0, 0); for (let i = 0; i < 36; i++) c.add(V(p.getX(b + i), p.getY(b + i), p.getZ(b + i))); c.multiplyScalar(1 / 36); for (let i = 0; i < 36; i++) { const v = V(p.getX(b + i), p.getY(b + i), p.getZ(b + i)), d = v.clone().sub(c); p.setXYZ(b + i, v.x + Math.sign(d.x) * .035, v.y + Math.sign(d.y) * .035, v.z + Math.sign(d.z) * .035); } } return g; })();
const themVao = (F, m, T, f) => { m.raycast = () => {}; m.frustumCulled = false; F.scene.add(m); f(0); F.list.push({ m, own: true, t: 0, T, f }); };
// phóng một nắm đấm điện từ a tới b, có bóng quyền nối đuôi và vỏ sáng
function phongQuyen(F, a, b, s, T, { bong = 2, xoay = 0, vet = 1 } = {}) {
  const d = b.clone().sub(a).normalize(), at = k => a.clone().lerp(b, clamp(k)), goc = b.clone().add(d);
  for (let i = 0; i <= bong; i++) { const tre = i * .2, m = new THREE.Mesh(QUYEN, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: i > 0, opacity: i ? .34 - i * .08 : 1, depthWrite: !i })); m.renderOrder = 8 - i; themVao(F, m, T * (1 + tre), k => { const q = k * (1 + tre) - tre; m.visible = q >= 0; m.position.copy(at(q)); m.lookAt(goc); m.rotateZ(xoay); m.scale.setScalar(s * (1 - i * .07) * Math.min(1, .55 + Math.max(0, q) * 2.4)); }); }
  { const m = new THREE.Mesh(VIEN, new THREE.MeshBasicMaterial({ color: '#0b2f96', side: THREE.BackSide })); themVao(F, m, T, k => { m.position.copy(at(k)); m.lookAt(goc); m.rotateZ(xoay); m.scale.setScalar(s * Math.min(1, .55 + k * 2.4)); }); }
  { const m = new THREE.Mesh(QUYEN, new THREE.MeshBasicMaterial({ color: CY, transparent: true, opacity: .3, depthWrite: false, side: THREE.BackSide })); m.renderOrder = 7; themVao(F, m, T, k => { m.position.copy(at(k)); m.lookAt(goc); m.rotateZ(xoay); m.scale.setScalar(s * 1.24 * Math.min(1, .55 + k * 2.4)); }); }
  puff(F, a, soft, CY, T, 6, (o, k) => { o.position.copy(at(k)); return [s * 2.6, .6]; });
  const sau = k => at(k).addScaledVector(d, -s * .95); F.ribbon(T, s * 1.05, DI, .16 * vet, sau, .7, 12); F.ribbon(T, s * .55, CY, .14 * vet, sau, .9, 12); F.ribbon(T, s * .18, TR, .12 * vet, sau, 1, 12);
  const n = V(0, 0, 0).crossVectors(d, V(0, 1, 0)).normalize(); for (const [x, y] of [[-.75, .35], [.8, -.1], [.1, .8]]) F.ribbon(T, s * .07, TR, .12, k => at(k).addScaledVector(n, x * s).add(V(0, y * s, 0)), .85, 8);
  tia(F, () => at(0), () => at(1), .2 * s + .06, T + .06, { n: 8, j: .45 * s, nhanh: 1, phong: .75 });
  vongDam(F, a, d, s * 1.15, .2);
}
// vòng hơi nén dựng đứng, vuông góc hướng đấm
const vongDam = (F, p, d, r, T, c = '#d8f8ff') => F.add('hoop', c, T, m => { m.position.copy(p); m.lookAt(p.clone().add(d)); m.renderOrder = 9; }, (m, k) => { const s = r * (.45 + .9 * ease(k)); m.scale.set(s, s, r * .6); m.material.opacity = .9 * (1 - k); }, .9);
const song = paint(256, (x, h) => { const g = x.createRadialGradient(h, h, h * .5, h, h, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.7, 'rgba(40,170,255,.5)'); g.addColorStop(.88, 'rgba(240,253,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); });
// mặt đất nhiễm điện: các nhánh sét tỏa từ tâm
const datDien = paint(1024, (x, h) => { let q = 61; const R = () => (q = q * 16807 % 2147483647) / 2147483647; radial(x, h, [[0, 'rgba(190,245,255,.95)'], [.22, 'rgba(30,110,240,.7)'], [.7, 'rgba(12,34,90,.6)'], [.93, 'rgba(12,34,90,.35)'], [1, 'rgba(12,34,90,0)']]); const E = [], nhanh = (px, py, a, len, w, cap) => { const p = [[px, py, w]]; let r = 0; while (r < len) { const s = h * (.05 + R() * .06); a += (R() - .5) * 1.1; px += Math.cos(a) * s; py += Math.sin(a) * s; r += s; p.push([px, py, w * (1 - r / len)]); if (cap && R() < .4) nhanh(px, py, a + (R() < .5 ? -1 : 1) * (.5 + R() * .5), len * .35, w * .5 * (1 - r / len) + 1, cap - 1); } E.push(p); }; for (let i = 0; i < 13; i++) nhanh(h, h, i / 13 * TAU + R() * .3, h * (.68 + R() * .24), 13, 2);
  x.lineCap = 'round'; for (const [c, k, b] of [['rgba(31,116,255,.7)', 2.6, 24], ['#35e0ff', 1.3, 10], ['#ffffff', .5, 0]]) { x.strokeStyle = c; x.shadowColor = '#2f9bff'; x.shadowBlur = b; for (const p of E) for (let i = 1; i < p.length; i++) { x.lineWidth = Math.max(.7, p[i - 1][2] * k); x.beginPath(); x.moveTo(p[i - 1][0], p[i - 1][1]); x.lineTo(p[i][0], p[i][1]); x.stroke(); } } x.shadowBlur = 0; });
const hat = (F, p, n, r, T = .4, s = 1) => { for (let i = 0; i < n; i++) { const d = V(rnd(-1, 1), rnd(-.2, 1), rnd(-1, 1)).normalize(), L = rnd(.45, 1) * r, t = T * rnd(.7, 1.2); F.add('octa', [CY, TR, DI][i % 3], t, o => { o.renderOrder = 10; o.quaternion.setFromUnitVectors(V(0, 1, 0), d); }, (o, k) => { o.position.copy(p).addScaledVector(d, L * ease(k)); o.position.y -= k * k * .8; o.scale.set(.05 * s * (1 - k), .2 * s * (1 - k * .5), .05 * s * (1 - k)); }, 1); } };
const cham = (F, p, d, s) => { puff(F, p, soft, CY, .26, 10, (o, k) => [s * (1.7 + 1.1 * k), .9 * (1 - k)]); puff(F, p, soft, TR, .15, 11, (o, k) => [s * 1.15, 1 - k]); vongDam(F, p, d, s * 1.25, .26); const g = rnd(0, TAU); for (let i = 0; i < 4; i++) { const q = g + i * 1.571 + rnd(-.3, .3), n = V(0, 0, 0).crossVectors(d, V(0, 1, 0)).normalize(), e = p.clone().addScaledVector(n, Math.cos(q) * s * 1.7).add(V(0, Math.sin(q) * s * 1.4, 0)).addScaledVector(d, rnd(.2, 1) * s); tia(F, () => p, () => e, .3 * s, .24, { n: 5, j: .32 * s, phong: .3 }); } hat(F, p, 7, 1.7 * s); };
const tay = (F, u, k, a) => { const J = F.noi?.(u.uid), b = J?.[k < 0 ? 'lb' : 'rb']; if (!b) return a.clone(); b.updateWorldMatrix(true, false); return b.localToWorld(V(0, -.66, 0)); };

export function loiKich(F, a, b, to, u) {
  const k = u.ben < 0 ? -1 : 1, nam = () => tay(F, u, k, a);
  /* 2, 3. điện chạy dọc cẳng tay rồi tụ vào nắm đấm */
  puff(F, nam(), soft, CY, PHONG + .05, 9, (o, q) => { o.position.copy(nam()); return [.6 + 1.3 * q, .9 * q]; }); puff(F, nam(), soft, TR, PHONG + .05, 10, (o, q) => { o.position.copy(nam()); return [.2 + .7 * q, q]; });
  for (let i = 0; i < 3; i++) { const q = i * 2.1 + rnd(0, 1), d = V(Math.cos(q) * .7, rnd(.1, .8), Math.sin(q) * .7); tia(F, () => nam().add(d), nam, .13, PHONG, { n: 4, j: .2, phong: .5 }); }
  /* 4, 5. xoay hông tung quyền, luồng xung kích hình nắm đấm lao đi */
  F.wait(PHONG, () => { const s = nam(), d = b.clone().sub(s).normalize(); F.quake?.(.1); phongQuyen(F, s.addScaledVector(d, .3), b, .92, TRUNG - PHONG, { bong: 2, xoay: k * -.25 });
    /* 6, 7. chạm: lóe trắng xanh, tia phân nhánh, vòng sóng nhỏ, điện nhảy sang quái gần đó */
    F.wait(TRUNG - PHONG, () => { F.quake?.(.2); cham(F, b, d, 1.05); if (b.y < 3) flat(F, V(b.x, 0, b.z), song, 1.9, .34, .2, 2, q => [.25 + .75 * ease(q), .85 * (1 - q)]);
      let p = b; to.slice(1).forEach((t, i) => { const p0 = p; F.wait(.035 + i * .045, () => { tia(F, () => p0, () => t, .32 - i * .04, .24, { n: 6, j: .4, nhanh: 1, phong: .25 }); puff(F, t, soft, CY, .22, 9, (o, q) => [1.3, .8 * (1 - q)]); hat(F, t, 3, 1); }); p = t; }); }); });
}

export function bachLoi(F, { a, c: at, u, foes }) {
  const N = NHIP11, d0 = V(at.x - a.x, 0, at.z - a.z), L = Math.max(4, d0.length()), d = d0.normalize(), n = V(d.z, 0, -d.x), c = V(at.x, 0, at.z), hai = [-1, 1].map(k => () => tay(F, u, k, a)), giua = () => hai[0]().add(hai[1]()).multiplyScalar(.5), xa = L + N.r * .55;
  /* GIAI ĐOẠN 1: tích tụ điện năng */
  flat(F, V(a.x, 0, a.z), song, 2.6, .45, .18, 2, k => [1 - .75 * k, .7 * k]);
  for (const h of hai) { puff(F, h(), soft, CY, N.dam, 8, (o, k) => { o.position.copy(h()); return [.7 + 1.7 * k + Math.sin(k * 40) * .1, .9 * Math.min(1, k * 3)]; }); puff(F, h(), soft, TR, N.dam, 9, (o, k) => { o.position.copy(h()); return [.3 + .9 * k, Math.min(1, k * 3)]; }); }
  for (let i = 0; i < 9; i++) F.wait(i * .05, () => { const q = i * 2.4, h = hai[i % 2]; if (i % 3) { const e = V(Math.cos(q) * 1.1, rnd(-.2, 1), Math.sin(q) * 1.1); tia(F, () => h().add(e), h, .17, .16, { n: 5, j: .25, phong: .5 }); } else { const p = V(a.x + Math.cos(q) * .6, rnd(.8, 2.6), a.z + Math.sin(q) * .6), e = V(a.x + Math.cos(q) * 2.3, rnd(.1, 2.6), a.z + Math.sin(q) * 2.3); tia(F, () => p, () => e, .2, .2, { n: 5, j: .3, nhanh: 1, phong: .4 }); } });
  /* GIAI ĐOẠN 2: bảy cú đấm liên hoàn, bóng quyền nối tiếp nhau */
  for (let i = 0; i < N.n; i++) F.wait(N.dam + i * N.gian, () => { const k = i % 2 ? 1 : -1, s = hai[i % 2 ? 1 : 0](), e = V(a.x + d.x * xa, 1.1 + i % 3 * .55, a.z + d.z * xa).addScaledVector(n, ((i * 3) % 7 - 3) * .34); F.quake?.(.16); phongQuyen(F, s.addScaledVector(d, .3), e, 1.12, N.bay, { bong: 3, xoay: k * -.3, vet: 1.3 }); F.wait(N.bay * .8, () => { cham(F, e, d, .85); });
    // chạm lần lượt những con đứng trên đường đấm
    const tren = foes.filter(f => { const x = f.x - a.x, z = f.z - a.z, l = x * d.x + z * d.z; return l > 0 && l < xa + 1 && Math.abs(x * n.x + z * n.z) < N.rong; }); for (const f of [tren[i % (tren.length || 1)], tren[(i * 3 + 1) % (tren.length || 1)]]) if (f) { const l = (f.x - a.x) * d.x + (f.z - a.z) * d.z, p = V(f.x, f.fly ? 4.6 : 1.3, f.z); F.wait(N.bay * clamp(l / xa), () => { puff(F, p, soft, CY, .2, 9, (o, q) => [1.7, .85 * (1 - q)]); const q = rnd(0, TAU), g = p.clone().add(V(Math.cos(q) * 1.4, rnd(-.4, .9), Math.sin(q) * 1.4)); tia(F, () => p, () => g, .3, .22, { n: 5, j: .32, nhanh: 1, phong: .3 }); }); } });
  /* GIAI ĐOẠN 3: thu hai nắm đấm, gom điện thành khối lớn */
  F.wait(N.thu, () => { const T = N.ket - N.thu; puff(F, giua(), soft, DI, T, 7, (o, k) => { o.position.copy(giua()); return [1 + 4 * ease(k), .75 * k]; }); puff(F, giua(), soft, CY, T, 8, (o, k) => { o.position.copy(giua()); return [.8 + 2.7 * ease(k) + Math.sin(k * 50) * .15, .95]; }); puff(F, giua(), soft, TR, T, 9, (o, k) => { o.position.copy(giua()); return [.3 + 1.6 * k, 1]; }); flat(F, V(a.x, 0, a.z), song, 4.2, T, .18, 2, k => [1 - .8 * k, .85 * k]);
    for (let i = 0; i < 12; i++) F.wait(i * T / 13, () => { const q = i * 2.4, e = V(Math.cos(q) * 2.4, rnd(-1, 1.6), Math.sin(q) * 2.4); tia(F, () => giua().add(e), giua, .26, .17, { n: 6, j: .4, phong: .5 }); }); });
  /* cú đấm kết liễu: nắm đấm điện khổng lồ lao vào giữa bầy quái */
  F.wait(N.ket, () => { const s = hai[1]().addScaledVector(d, 1), e = V(c.x, 2.1, c.z); F.quake?.(.5); phongQuyen(F, s, e, 3.6, N.no - N.ket, { bong: 3, xoay: 0, vet: 1.6 }); vongDam(F, s, d, 3, .3); F.wait(.05, () => vongDam(F, s.clone().addScaledVector(d, 1.8), d, 2.3, .3)); });
  F.wait(N.no, () => { const R = N.r, p = V(c.x, 1.7, c.z); F.quake?.(1); puff(F, p, soft, DI, .5, 8, (o, k) => [R * (1.5 + 1.1 * k), .8 * (1 - k)]); puff(F, p, soft, CY, .4, 9, (o, k) => [R * (1.2 + k), .95 * (1 - k)]); puff(F, p, soft, TR, .22, 12, (o, k) => [R * 1.1, 1 - k]); vongDam(F, p, d, R * .6, .35);
    flat(F, c, datDien, R * 1.1, .95, .18, 1, k => [.3 + .7 * ease(clamp(k * 7)), Math.min(1, (1 - k) * 2)]); [[0, 1.4, .5], [.1, 1.15, .5], [.2, .9, .45]].forEach(([w, r, T]) => F.wait(w, () => flat(F, c, song, R * r, T, .23, 3, k => [.15 + .85 * ease(k), .95 * (1 - k)])));
    for (let i = 0; i < 14; i++) F.wait(i % 3 * .05, () => { const q = i / 14 * TAU + rnd(-.15, .15), hi = i % 2 ? rnd(2.2, 4.4) : .3, r = R * (i % 2 ? .62 : .95), e = V(c.x + Math.cos(q) * r, hi, c.z + Math.sin(q) * r); tia(F, () => p, () => e, .62, .4, { n: 8, j: .6, nhanh: 2, phong: .25 }); });
    hat(F, p, 26, R * .95, .7, 1.7); F.wait(.3, () => F.rise(c, R * .8, '#c8f6ff', { n: 18, s: .1, h: 3.4, T: .7 })); });
}
