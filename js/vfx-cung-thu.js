// Chiêu của Cung Thủ (id 24), tông trắng vàng: mũi tên ánh sáng, lông vũ, sao bốn cánh. banCungThu: đánh thường. ultCungThu: Mưa Tên, mốc giây ở NHIP24 trong js/ult.js.
import * as THREE from 'three';
import { NHIP24 } from './ult.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, basic, solid, flat, puff } from './vfx-dia-chan.js';
const TRANG = '#ffffff', KEM = '#fff6dc', NHAT = '#ffe7a3', VANG = '#ffc94d', DAM = '#e79a24', NAU = '#b56a1c';
const c1 = new THREE.Color(), c2 = new THREE.Color(), tron = (a, b, k) => c1.set(a).lerp(c2.set(b), clamp(k));
/* ---- hình khối: màu nướng sẵn theo hướng mặt nên nhìn ra khối dù không cần đèn ---- */
const SANG = V(-.35, .85, .4).normalize();
const nuong = (geo, [toi, giua, sang], doc) => { const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, C = [], n = V(0, 0, 0), p = V(0, 0, 0); for (let i = 0; i < P.count; i++) { n.fromBufferAttribute(N, i); p.fromBufferAttribute(P, i); const s = n.dot(SANG) * .5 + .5; s < .5 ? tron(toi, giua, s * 2) : tron(giua, sang, s * 2 - 1); if (doc) { const [mau, k] = doc(p); c1.lerp(c2.set(mau), clamp(k)); } C.push(c1.r, c1.g, c1.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; };
const gop = l => { const P = [], C = []; for (const g of l) { P.push(...g.attributes.position.array); C.push(...g.attributes.color.array); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o; };
const BA = [DAM, VANG, KEM], BAC = [NHAT, KEM, TRANG];
// lông vũ cong: gốc ở 0, ngọn ở +y, có sống giữa, hai mép khum, ngọn ngả vàng
const long = (L, w, cong = .22, n = 8, bang = BAC, ngon = VANG) => { const P = [], at = (u, s) => { const r = w * Math.sin(Math.min(1, u * 1.9 + .12) * PI / 2) * (1 - Math.max(0, (u - .45) / .55) ** 2.2); return [s * r + cong * .35 * u * u * L, u * L, cong * L * u * u - Math.abs(s) * r * .45]; }; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const [s, t] of [[-1, 0], [0, 1]]) P.push(...at(a, s), ...at(a, t), ...at(b, t), ...at(a, s), ...at(b, t), ...at(b, s)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return nuong(g, bang, p => [ngon, (p.y / L - .5) * 1.5]); };
// sao bốn cánh có khối: mỗi cánh là một mũi nhọn bốn mặt, cánh dọc dài hơn cánh ngang
const sao = (a = 1, b = .62, t = .17, day = .16) => { const P = [], R = [[0, a], [t, t], [b, 0], [t, -t], [0, -a], [-t, -t], [-b, 0], [-t, t]]; for (const z of [day, -day]) for (let i = 0; i < 8; i++) { const p = R[i], q = R[(i + 1) % 8]; z > 0 ? P.push(0, 0, z, ...q, 0, ...p, 0) : P.push(0, 0, z, ...p, 0, ...q, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return nuong(g, BA); };
const thoi = (l, w, d = w) => new THREE.OctahedronGeometry(1).scale(w, d, l); // mũi thoi dài theo z
const SAO = sao(), LONG = long(1, .2), MANH = nuong(thoi(1, .13), [VANG, NHAT, TRANG]);
// mũi tên hướng +z: đầu thoi dài, hai ngạnh cong, thân thuôn, đuôi ba lông vũ
const TEN = gop([
  nuong(thoi(.4, .17, .11).translate(0, 0, .55), [DAM, NHAT, TRANG]),
  ...[0, 1, 2, 3].map(i => nuong(thoi(.26, .035, .07).rotateX(-.6).translate(0, .15, .16).rotateZ(i * PI / 2), BA)),
  nuong(new THREE.CylinderGeometry(.032, .04, 1.5, 6).rotateX(PI / 2).translate(0, 0, -.48), [NAU, DAM, NHAT]),
  nuong(new THREE.OctahedronGeometry(.075).translate(0, 0, -.72), BA), nuong(new THREE.OctahedronGeometry(.07).scale(1, 1, 1.6).translate(0, 0, -1.3), BA),
  ...[0, 1, 2].map(i => long(.66, .14, .1, 6).rotateX(-PI / 2 - .24).translate(0, .03, -.72).rotateZ(i * TAU / 3))]);
// vỏ sáng ôm mũi tên, thuôn dài về sau như đuôi sao chổi. Hai lớp: lõi trắng, ngoài vàng
const vo = (lop, m = 8) => { const P = [], C = [], I = []; for (const [mau, R] of lop) { const o = P.length / 3; c1.set(mau); R.forEach(([z, r, al], i) => { for (let k = 0; k <= m; k++) { const a = k / m * TAU; P.push(Math.cos(a) * r, Math.sin(a) * r, z); C.push(c1.r, c1.g, c1.b, al); if (i && k < m) { const q = o + i * (m + 1) + k, p = q - m - 1; I.push(p, q, p + 1, q, q + 1, p + 1); } } }); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); return g; };
const VO = vo([[VANG, [[.1, .02, 0], [-.35, .1, .3], [-1.2, .13, .5], [-2.2, .08, .32], [-4.4, .01, 0]]], [TRANG, [[-.3, .015, 0], [-.9, .05, .75], [-1.8, .045, .7], [-3.6, .005, 0]]]]);
/* ---- hình vẽ phẳng ---- */
const LOE = paint(128, (x, h) => { x.translate(h, h); for (const [r, w, al] of [[.98, .1, .35], [.92, .055, 1]]) { x.fillStyle = `rgba(255,255,255,${al})`; for (let i = 0; i < 4; i++) { const l = h * r * (i % 2 ? .58 : 1); x.beginPath(); x.moveTo(-h * w, 0); x.quadraticCurveTo(-h * .025, -h * .06, 0, -l); x.quadraticCurveTo(h * .025, -h * .06, h * w, 0); x.fill(); x.rotate(PI / 2); } } const g = x.createRadialGradient(0, 0, 0, 0, 0, h * .4); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-h, -h, h * 2, h * 2); });
// vòng sao trên mặt đất và nền mờ của vòng trời: nét mảnh, sao tám cánh, vành lông vũ
const VONG = paint(1024, (x, h) => {
  const at = (a, r) => [h + Math.cos(a) * h * r, h + Math.sin(a) * h * r], net = (w, f, to) => { for (const [c, k, b] of [['rgba(244,170,40,.55)', 3, 16], [VANG, 1.7, 6], ['#fffdf2', .8, 0]]) { x.strokeStyle = c; x.lineWidth = w * k; x.shadowColor = '#ffb62e'; x.shadowBlur = b; x.beginPath(); f(); x.stroke(); } x.shadowBlur = 0; if (to) { x.fillStyle = to; x.beginPath(); f(); x.fill(); } }, tr = r => () => { x.moveTo(h + h * r, h); x.arc(h, h, h * r, 0, TAU); };
  radial(x, h, [[0, 'rgba(255,250,225,.6)'], [.3, 'rgba(255,226,140,.26)'], [.86, 'rgba(255,205,90,.2)'], [.95, 'rgba(255,190,60,.3)'], [.97, 'rgba(255,190,60,0)'], [1, 'rgba(0,0,0,0)']]);
  net(4, tr(.95)); net(1.6, tr(.905)); net(2.4, tr(.56)); net(1.4, tr(.2));
  const nhon = (a, r0, r1, w) => () => { x.moveTo(...at(a, r1)); x.lineTo(...at(a - w, r0)); x.lineTo(...at(a, r0 * .82)); x.lineTo(...at(a + w, r0)); x.closePath(); };
  for (let i = 0; i < 8; i++) { const a = i * PI / 4; net(2, nhon(a, .2, i % 2 ? .54 : .88, i % 2 ? .24 : .3), i % 2 ? 'rgba(255,214,110,.4)' : 'rgba(255,248,215,.55)'); }
  for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * TAU, la = () => { x.moveTo(...at(a, .62)); x.quadraticCurveTo(...at(a - .09, .76), ...at(a + .05, .88)); x.quadraticCurveTo(...at(a + .1, .74), ...at(a, .62)); }; net(1.1, la, 'rgba(255,246,214,.42)'); }
  for (let i = 0; i < 16; i++) { x.fillStyle = '#fffdf2'; x.beginPath(); x.arc(...at((i + .5) * PI / 8, .93), h * .009, 0, TAU); x.fill(); }
});
/* ---- công cụ ---- */
// khối trong suốt một lần dùng, tự dọn khi xong. f(m, k) trả về độ đậm
const khoi = (F, geo, T, order, f, mat) => { const m = new THREE.Mesh(geo, mat || basic({ vertexColors: true })); m.renderOrder = order; m.raycast = () => {}; const g = k => { m.material.opacity = f(m, k); }; g(0); F.scene.add(m); F.list.push({ m, own: true, t: 0, T, f: g }); };
const RING = {}, vanh = (r = .02) => RING[r] ||= nuong(new THREE.TorusGeometry(1, r, 6, 56), BA);
const loe = (F, p, s, T, mau = TRANG, order = 9) => puff(F, p, LOE, mau, T, order, (o, k) => { o.material.rotation = .35 * k; return [s * (.35 + .65 * ease(clamp(k * 4))) * (1 - .35 * k), Math.min(1, (1 - k) * 1.8)]; });
// lông vũ rơi chao qua lại, chậm và nhẹ
const roi = (F, p, n, pw, s, T) => { for (let i = 0; i < n; i++) { const q = rnd(0, TAU), u = pw * rnd(.45, 1), h = rnd(.5, 1.3), f = rnd(0, TAU), z = s * rnd(.75, 1.2), TT = T * rnd(.85, 1.15); solid(F, LONG, TT, (m, k) => { const t = k * TT, e = ease(clamp(k * 2.2)); m.position.set(p.x + Math.cos(q) * u * e + Math.sin(t * 3.4 + f) * .28 * k, Math.max(.1, p.y + h * Math.sin(Math.min(1, k * 2.2) * PI / 2) - 1.7 * t * k), p.z + Math.sin(q) * u * e); m.rotation.set(1.15 + .5 * Math.sin(t * 3.4 + f), q + t * 1.3, .75 * Math.cos(t * 3.4 + f)); m.scale.setScalar(z * Math.min(1, k * 8, (1 - k) * 3.5) + .001); }); } };

export function banCungThu(F, a, b) {
  const s = a.clone(), d = b.clone().sub(a), L = d.length(), T = Math.min(.26, .11 + L * .013), h = d.clone().normalize(), side = V(-h.z, 0, h.x).normalize(), up = V(0, 0, 0).crossVectors(side, h), P = k => s.clone().addScaledVector(d, k);
  /* rời cung: một vành sáng mở ra quanh dây, chớp sao nhỏ */
  loe(F, s, 1.5, .2); khoi(F, vanh(.03), .26, 7, (m, k) => { m.position.copy(s).addScaledVector(h, .35 + .5 * k); m.lookAt(b); m.scale.setScalar(.2 + .62 * ease(k)); return 1 - k * k; });
  /* mũi tên và vỏ sáng */
  solid(F, TEN, T, (m, k) => { m.position.copy(P(k)); m.lookAt(b.clone().add(h)); m.rotateZ(k * 5); m.scale.setScalar(1.45); });
  khoi(F, VO, T, 7, (m, k) => { m.position.copy(P(k)); m.lookAt(b.clone().add(h)); const z = 1.45; m.scale.set(z, z, z * Math.min(1, k * L / 5 + .08)); return .9; });
  F.ribbon(T, .16, VANG, .24, P, .75, 12);
  for (const e of [0, PI]) F.ribbon(T, .1, e ? VANG : TRANG, .24, k => P(k).addScaledVector(side, Math.cos(k * 6.5 + e) * .34 * Math.sin(k * PI) ** .6).addScaledVector(up, Math.sin(k * 6.5 + e) * .34 * Math.sin(k * PI) ** .6), .95, 26);
  /* trúng đích: sao khối nở, vành nghiêng, mảnh sáng bắn theo hướng tên, lông vũ rơi */
  F.wait(T, () => {
    // điểm nổ nằm ở mặt trước con quái, phía người xem, để không bị thân nó che
    const eye = (F.eyeN?.() || F.eye || V(0, 30, 30)).clone(), z0 = eye.clone().sub(b).normalize(), o = b.clone().addScaledVector(z0, 1.7).addScaledVector(h, -.35), px = V(0, 1, 0).cross(z0).normalize(), py = V(0, 0, 0).crossVectors(z0, px);
    puff(F, o, soft, NHAT, .3, 6, (m, k) => [2.8 * (.6 + .5 * k), .8 * (1 - k)]); loe(F, o, 3.2, .32);
    khoi(F, SAO, .36, 9, (m, k) => { m.position.copy(o); m.lookAt(eye); m.rotateZ(.6 * ease(k)); m.rotateY(.5 - .5 * k); m.scale.setScalar(1.15 * ease(clamp(k * 3.5)) * (1 - k * k * .8) + .01); return Math.min(1, (1 - k) * 2.8); });
    for (const [r, g, tt] of [[1.5, .85, .38], [1.1, -.75, .32]]) khoi(F, vanh(.026), tt, 8, (m, k) => { m.position.copy(o); m.lookAt(eye); m.rotateX(g); m.rotateY(g * .5); m.scale.setScalar(r * (.15 + .85 * ease(k))); return 1 - k * k; });
    for (let i = 0; i < 9; i++) { const q = (i + rnd(-.25, .25)) / 9 * TAU, v = z0.clone().multiplyScalar(rnd(.05, .5)).addScaledVector(px, Math.cos(q)).addScaledVector(py, Math.sin(q)).normalize(), l = rnd(1.2, 1.9), z = rnd(.34, .55); solid(F, MANH, .34, (m, k) => { m.position.copy(o).addScaledVector(v, .3 + l * ease(k)); m.lookAt(m.position.clone().add(v)); m.scale.set(z * 1.4 * (1 - k) + .001, z * 1.4 * (1 - k) + .001, z * (1.3 - k)); }); }
    roi(F, o, 3, 1.2, .6, 1);
    if (b.y < 3) flat(F, V(b.x, 0, b.z), VONG, 1.5, .5, .16, 1, k => [.45 + .55 * ease(clamp(k * 5)), Math.min(1, (1 - k) * 2)]);
  });
}

// nhiều vật giống nhau vẽ trong một lượt. each(i, t, đặt): đặt(vị trí, xoay, tỉ lệ)
function dan(F, geo, n, T, each, mat) {
  const m = new THREE.InstancedMesh(geo.clone(), mat || new THREE.MeshBasicMaterial({ vertexColors: true, side: 2 }), n), o = new THREE.Object3D(); m.frustumCulled = false; m.raycast = () => {}; F.scene.add(m);
  const f = k => { for (let i = 0; i < n; i++) { o.scale.setScalar(0); each(i, k * T, o); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }; f(0); F.list.push({ m, own: true, t: 0, T, f, end: () => { m.geometry.dispose(); m.dispose(); } });
}
export { dan, long, nuong, gop };
/* vòng trời có khối: hai vành vàng, mười hai mũi thoi quanh vành, sao lớn ở giữa, lông vũ xòe */
const nam = g => g.rotateX(-PI / 2);
let NGOAI, TRONG; const vongTroi = () => { if (NGOAI) return; const quanh = (n, f) => Array.from({ length: n }, (_, i) => f(i).rotateY(i / n * TAU));
  NGOAI = gop([nuong(nam(new THREE.TorusGeometry(1, .016, 6, 96)), BA), nuong(nam(new THREE.TorusGeometry(.9, .007, 5, 96)), BAC), ...quanh(12, i => nuong(thoi(i % 3 ? .07 : .15, i % 3 ? .018 : .032, i % 3 ? .018 : .032).translate(0, 0, 1.0), i % 3 ? BA : [VANG, KEM, TRANG])), ...quanh(12, () => long(.2, .042, .25, 5).rotateX(PI / 2 - .25).translate(0, .01, .69).rotateY(PI / 12))]);
  TRONG = gop([nuong(nam(new THREE.TorusGeometry(.6, .011, 6, 72)), BA), ...quanh(4, () => nuong(thoi(.27, .05, .035).translate(0, 0, .29), [VANG, KEM, TRANG])), ...quanh(4, () => nuong(thoi(.17, .036, .028).translate(0, 0, .19).rotateY(PI / 4), BA)), nuong(new THREE.OctahedronGeometry(.07), [VANG, KEM, TRANG])]); };
// cột sáng nhạt đổ từ vòng trời xuống đất
const COT = (() => { const P = [], C = [], I = [], m = 40; c1.set('#ffeebb'); for (const [y, r, al] of [[0, 1, 0], [.25, .93, .12], [1, .62, .34]]) for (let k = 0; k <= m; k++) { const a = k / m * TAU; P.push(Math.cos(a) * r, y, Math.sin(a) * r); C.push(c1.r, c1.g, c1.b, al * (.7 + .3 * Math.cos(a * 10))); } for (let i = 0; i < 2; i++) for (let k = 0; k < m; k++) { const q = i * (m + 1) + k; I.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); return g; })();

export function ultCungThu(F, { a, c: at, foes }) {
  const N = NHIP24, c = V(at.x, 0, at.z), R = N.r, H = 12.5, sky = V(c.x, H, c.z), bow = V(a.x, a.y + .9, a.z), LAND = N.mua; vongTroi();
  /* 1. sao nhỏ xoáy về cung rồi một mũi tên lớn bay lên trời */
  dan(F, SAO, 14, N.ban + .06, (i, t, o) => { const k = clamp((t - i * .006) / N.ban), q = i * 2.4 + k * 4, r = 2.3 * (1 - k) ** 1.4; o.position.set(bow.x + Math.cos(q) * r, bow.y + Math.sin(i * 1.7) * 1.5 * (1 - k), bow.z + Math.sin(q) * r); o.rotation.set(0, q, k * 5); o.scale.setScalar(.2 * Math.sin(clamp(k * .95 + .05) * PI) + .001); });
  puff(F, bow, soft, NHAT, N.ban, 6, (o, k) => [.5 + 1.8 * k, .7 * k]);
  F.wait(N.ban, () => { const T = N.vong - N.ban, mid = bow.clone().lerp(sky, .4).setY(H * .95), P = k => { const u = 1 - k; return V(u * u * bow.x + 2 * u * k * mid.x + k * k * sky.x, u * u * bow.y + 2 * u * k * mid.y + k * k * sky.y, u * u * bow.z + 2 * u * k * mid.z + k * k * sky.z); }, dat = (m, k, z) => { m.position.copy(P(k)); m.lookAt(P(Math.min(1, k + .05)).add(V(0, .001, 0))); m.scale.setScalar(z); };
    loe(F, bow, 3, .3); solid(F, TEN, T, (m, k) => dat(m, k, 2.1)); khoi(F, VO, T, 7, (m, k) => { dat(m, k, 2.1); return .9; }); F.ribbon(T, .5, VANG, .4, P, .85, 22); F.ribbon(T, .2, TRANG, .45, P, 1, 22); khoi(F, vanh(.03), .35, 7, (m, k) => { m.position.copy(bow).lerp(sky, .06 + .06 * k); m.lookAt(sky); m.scale.setScalar(.3 + 1.1 * ease(k)); return 1 - k * k; }); roi(F, bow, 4, 1.4, .6, 1); });
  /* 2. vòng sao có khối mở trên trời, hai lớp xoay ngược chiều, cột sáng nhạt rọi xuống */
  F.wait(N.vong, () => { const T = N.no - N.vong + .25, mo = (k, tre = 0) => { const t = k * T - tre, q = clamp(t / .38); return Math.max(.01, 1 - (1 - q) ** 3 * (1 - 1.9 * q)); }, tat = k => clamp((1 - k) * T / .3);
    loe(F, sky, 9, .5, KEM, 12); khoi(F, NGOAI, T, 10, (m, k) => { m.position.copy(sky); m.scale.setScalar(7 * mo(k) * (1 + .12 * (1 - tat(k)))); m.rotation.y = .55 * k * T; return tat(k); }); khoi(F, TRONG, T, 11, (m, k) => { m.position.set(sky.x, H + .35, sky.z); m.scale.setScalar(7 * mo(k, .1)); m.rotation.y = -1.1 * k * T; return tat(k); });
    flat(F, c, VONG, 6.7, T, H - .15, 9, k => [mo(k, .05), .5 * tat(k)]); khoi(F, COT, T, 5, (m, k) => { m.position.set(c.x, .1, c.z); m.scale.set(R * .92, H, R * .92); return clamp((k * T - .25) / .4) * tat(k); });
    F.ring(c, R, NHAT, .5); });
  /* 3. mưa tên ánh sáng: rơi từ vòng trời, cắm xuống, chớp sao, rồi tan thành sáng bay lên */
  const n = 170, A = Array.from({ length: n }, (_, i) => { const q = i * 2.39996, d = R * .95 * Math.sqrt((i * .7548 + .13) % 1), x = c.x + Math.cos(q) * d, z = c.z + Math.sin(q) * d, w = Math.floor(i / 17); return { x, z, sx: c.x + (x - c.x) * .45, sz: c.z + (z - c.z) * .45, t: LAND + w * N.gian + rnd(-.09, .05), s: rnd(.9, 1.2), r: rnd(0, TAU) }; }), FALL = .26, CAM = .5, from = V(0, 0, 0), to = V(0, 0, 0), Zt = V(0, 0, 1), nga = V(0, 0, 0);
  const dat = (o, p, t) => { const k = (t - p.t + FALL) / FALL; if (k <= 0) return -1; from.set(p.sx, H, p.sz); to.set(p.x, .5, p.z); o.position.copy(to); nga.copy(to).sub(from).normalize(); o.quaternion.setFromUnitVectors(Zt, nga); if (k < 1) o.position.lerpVectors(from, to, k); p.di = Math.min(1, k) * from.distanceTo(to); return k; }; // di: quãng đã bay, để đuôi tên và vệt sáng không thò lên trên vòng phép
  dan(F, TEN, n, N.no + .35, (i, t, o) => { const p = A[i], k = dat(o, p, t); if (k < 0) return; const tan = clamp((t - p.t - CAM) / .22), z = p.s * 1.25; o.rotateZ(p.r); o.position.addScaledVector(nga, -.5 * tan); o.scale.set(z * (1 - tan), z * (1 - tan), Math.min(z, p.di / 1.4 + .01) * (1 + .5 * tan) * (tan < 1 ? 1 : 0)); });
  dan(F, VO, n, N.no, (i, t, o) => { const p = A[i], k = dat(o, p, t); if (k < 0 || t > p.t + .12) return; const g = k < 1 ? 1 : 1 - (t - p.t) / .12; o.scale.set(1.25 * g, 1.25 * g, Math.min(1.25, p.di / 4.4 + .01)); }, basic({ vertexColors: true }));
  dan(F, SAO, n, N.no + .35, (i, t, o) => { const p = A[i], k = (t - p.t) / .3; if (k <= 0 || k >= 1) return; o.position.set(p.x, .55 + .5 * k, p.z); o.rotation.set(0, p.r + k * 2, 0); o.scale.setScalar(p.s * .75 * Math.sin(Math.sqrt(k) * PI)); });
  dan(F, MANH, n, N.no + .35, (i, t, o) => { const p = A[i], k = (t - p.t - CAM) / .55; if (k <= 0 || k >= 1) return; o.position.set(p.x + .3 * Math.sin(p.r + k * 5), .8 + 2.4 * k, p.z + .3 * Math.cos(p.r + k * 5)); o.rotation.set(PI / 2, 0, 0); o.scale.setScalar(.3 * (1 - k)); });
  dan(F, LONG, 30, N.no + .35 - LAND * .7, (i, t, o) => { const q = i * 2.39996, d = R * .8 * Math.sqrt((i + .5) / 30), k = clamp((t - i * .025) / 1.4); if (k <= 0 || k >= 1) return; const f = t * 3 + i; o.position.set(c.x + Math.cos(q) * d + Math.sin(f) * .5, 9 - 7.5 * k, c.z + Math.sin(q) * d); o.rotation.set(1.1 + .5 * Math.sin(f), q + t, .8 * Math.cos(f)); o.scale.setScalar(.95 * Math.min(1, k * 6, (1 - k) * 4)); });
  for (let w = 0; w < 10; w++) F.wait(LAND + w * N.gian, () => { if (w % 2 === 0) F.quake?.(.1); for (let j = 0; j < 3; j++) { const p = A[w * 17 + j * 5]; F.ring(p, 1.4, KEM, .32); puff(F, V(p.x, .6, p.z), soft, NHAT, .25, 6, (o, k) => [1.7, .7 * (1 - k)]); } foes.slice(w * 2 % 8, w * 2 % 8 + 2).forEach(f => { if (Math.hypot(f.x - c.x, f.z - c.z) < R) loe(F, V(f.x, f.fly ? 4.6 : 1.6, f.z), 2.2, .28); }); });
  /* 4. loạt cuối: vòng sao in xuống đất rồi mờ đi */
  F.wait(LAND + 9 * N.gian, () => { flat(F, c, VONG, R * .9, .75, .18, 2, k => [.5 + .5 * ease(clamp(k * 3)), Math.min(.9, (1 - k) * 1.5)]); F.ring(c, R, VANG, .5); });
}
