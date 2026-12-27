// Model Kẹo Ngọt (id 21): cô bé kẹo bông, tóc hồng bồng bềnh như mây, váy ghép từ những cụm bông vàng, tay cầm gậy bông vàng. Nhỏ cỡ Bong Bóng, bay lơ lửng như cô tiên bông gòn.
// Khớp: "spoon" cây gậy bông, "bl" "br" hai mảng tóc xoăn bên tai (đung đưa nhẹ).
import * as THREE from 'three';
import { NanUnit, V, PI, TAU, pha } from './nan-unit.js';
import { ngau } from './avatar-nan.js';
export const PIVOT21 = { body: [0, 0, 0], head: [0, 2.2, 0], la: [-.46, 1.98, 0], ra: [.46, 1.98, 0], ll: [-.19, .86, 0], rl: [.19, .86, 0], spoon: [0, -.84, .12, 'ra'], bl: [-.42, .4, -.05, 'head'], br: [.42, .4, -.05, 'head'] };
const VANG = '#ffdc78', VANG2 = '#ffe9a6', VANG3 = '#f6c654', DA = '#fde6e2', BAC = '#cfc9d6';
export function keoNgot(f) {
  f.joint = PIVOT21; f.scale = .58; const n = new NanUnit(), r = ngau(21), bong = (j, x, y, z, k, c = VANG, dz = 1) => n.cau(j, c, [x, y, z], k, dz), mauV = i => [VANG, VANG2, VANG, VANG3][i % 4];
  /* ---- thân thắt eo, cổ áo là chuỗi bông tròn ---- */
  n.bo('body', 1.26, 2.02, y => [.24 + .12 * Math.abs(y - 1.6) / .4, .19 + .06 * Math.abs(y - 1.6) / .4], VANG, .06, { n: 3.4 }); n.bo('body', 1.94, 2.26, y => [y < 2.06 ? .34 : .15, y < 2.06 ? .22 : .14], DA, .06, { n: 3 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; bong('body', Math.sin(a) * .42, 2.0 - .05 * Math.cos(a), Math.cos(a) * .3, i % 2 ? .125 : .14, i % 3 ? VANG : VANG2); }
  /* ---- váy ba tầng mây ---- */
  for (const [y, R, k, so, p] of [[1.3, .34, .23, 8, 0], [1.1, .58, .29, 10, .3], [.9, .62, .25, 11, 0]]) for (let i = 0; i < so; i++) { const a = (i + p) / so * TAU, q = k * (.86 + r() * .3); bong('body', Math.sin(a) * R, y + (r() - .5) * .07, Math.cos(a) * R * .92, q, i % 3 ? VANG : '#ffe390'); } bong('body', 0, 1.04, 0, .6, VANG, .95);
  f.both((k, a, l) => {
    /* tay áo phồng, cổ tay bông */
    n.tien(a, [[-.52, .1, .11, VANG3], [-.48, .17, .18, VANG], [-.34, .26, .26, VANG], [-.16, .25, .25, VANG2], [.0, .19, .2, VANG], [.1, .1, .1, VANG]], { n: 2.2, seg: 40, xep: [9, .06, .3] }); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; bong(a, Math.sin(q) * .13, -.55, Math.cos(q) * .13, .078, i % 2 ? VANG : VANG2); } n.bo(a, -.74, -.5, () => [.1, .11], DA, .03, { n: 4 }); n.bo(a, -.93, -.7, () => [.115, .13], '#ffffff', .05, { n: 4 });
    /* chân, vòng bông ở cổ chân, giày trắng */
    n.bo(l, -.72, .08, y => [.145, .155], DA, .04, { n: 4 }); n.bo(l, -.86, -.62, () => [.16, .23, 0, .06], '#fdf8fb', .07, { n: 4 }); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; bong(l, Math.sin(q) * .17, -.55, Math.cos(q) * .18, .088, i % 2 ? VANG : VANG2); }
  });
  /* ---- gậy bông ---- */
  n.bo('spoon', -.28, 1.1, () => [.035, .035], BAC, .02, { n: 2, seg: 12 }); n.cau('spoon', '#e9e5ee', [0, -.28, 0], .055); [[0, 0, 0, .17], [.14, .04, .02, .13], [-.14, .02, .04, .13], [.03, .15, .03, .13], [-.03, -.1, .06, .12], [.02, .03, .14, .13], [0, .03, -.14, .13], [.1, -.08, .06, .1], [-.09, .11, -.05, .11]].forEach(([x, y, z, k], i) => bong('spoon', x, 1.26 + y, z, k, mauV(i)));
  // mắt búp bê: tròng trắng tròn, tròng hồng to có viền sẫm và chuyển sáng dần xuống dưới, mi trên dày cong vểnh đuôi, chân mày cong mảnh
  const matTron = () => { const c = new THREE.Color(), tam = (x, y, z, rx, ry, mau, m = 30) => { const P = [x, y, z], C = [], N = [0, 0, 1], I = [], day = (q, k) => c.set(typeof mau === 'function' ? mau(k, q) : mau); day(0, 0); C.push(c.r, c.g, c.b); for (const [v, k] of [[0, .55], [1, 1]]) for (let i = 0; i <= m; i++) { const q = i / m * TAU; P.push(x + Math.cos(q) * rx * k, y + Math.sin(q) * ry * k, z); N.push(0, 0, 1); day(Math.sin(q), k); C.push(c.r, c.g, c.b); const o = 1 + v * (m + 1) + i; if (i < m) v ? I.push(o - m - 1, o, o + 1, o - m - 1, o + 1, o - m) : I.push(0, o, o + 1); } n.them('head', P, N, C, I); },
    dai = (D, z, mau) => { const P = [], N = [], C = [], I = []; c.set(mau); D.forEach(([x, y, dx, dy], i) => { P.push(x, y, z, x + dx, y + dy, z); N.push(0, 0, 1, 0, 0, 1); C.push(c.r, c.g, c.b, c.r, c.g, c.b); if (i) { const a = i * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a, a - 2, a, a - 1, a - 1, a, a + 1); } }); n.them('head', P, N, C, I); };
    for (const e of [-1, 1]) { const x = e * .2, y = .375, z = .394; tam(x, y, z, .134, .152, '#fffafb'); tam(x - e * .008, y - .006, z + .004, .112, .13, '#8f2c55'); tam(x - e * .008, y - .008, z + .008, .1, .118, (k, q) => k ? pha('#d94f82', '#ffb5cd', Math.max(0, Math.min(1, .5 - q * .55))) : '#ee7ba2'); tam(x - e * .008, y + .002, z + .012, .052, .064, '#571a38'); tam(x - .045, y + .055, z + .016, .034, .042, '#ffffff'); tam(x + .042, y - .06, z + .016, .017, .02, '#fff0f5');
      // mi trên: chạy theo nửa trên tròng trắng, dày nhất ở đỉnh, đuôi hất lên phía ngoài
      const D = []; for (let i = 0; i <= 18; i++) { const u = i / 18, q = (168 - 172 * u) * PI / 180, d = .012 + .036 * Math.sin(Math.min(1, u * 1.25) * PI / 2); D.push([x + e * Math.cos(q) * .134, y + Math.sin(q) * .152, e * Math.cos(q) * d, Math.max(.15, Math.sin(q)) * d]); } D.push([x + e * .168, y + .03, e * .006, .02], [x + e * .19, y + .058, e * .001, .003]); dai(D, z + .02, '#4a1a30');
      const M = []; for (let i = 0; i <= 10; i++) { const u = i / 10; M.push([x + e * (-.115 + .2 * u), y + .226 + .03 * Math.sin(u * PI * .75 + 1.0), 0, .005 + .016 * Math.sin(u * PI)]); } dai(M, .39, '#a8486a'); }
    const K = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1; K.push([u * .062, .158 + .022 * u * u, 0, .007 + .013 * (1 - u * u)]); } dai(K, .392, '#c2506e'); };      // miệng cười mỉm
  /* ---- mặt tròn mắt hồng, cười tươi ---- */
  n.hop('head', DA, [0, .4, 0], [.82, .78, .76], 0, .13, 4.4); n.net = true; matTron(); n.net = false;
  /* ---- tóc kẹo bông: một khối bông xù liền, mặt gợn mềm nhiều cỡ, khoét chỗ khuôn mặt; phía trước vài lọn mái mượt ---- */
  const SAU = '#ee7fa3', NONG = '#ff9db8', NGON = '#ffd0dc', RAD = PI / 180;
  // nhiễu mềm trong không gian: n0 giá trị ngẫu nhiên ở nút lưới, nh nội suy trơn
  const n0 = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); }, tr = k => k * k * (3 - 2 * k), nh = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = tr(x - X), v = tr(y - Y), w = tr(z - Z), L = (a, b, k) => a + (b - a) * k; return L(L(L(n0(X, Y, Z), n0(X + 1, Y, Z), u), L(n0(X, Y + 1, Z), n0(X + 1, Y + 1, Z), u), v), L(L(n0(X, Y, Z + 1), n0(X + 1, Y, Z + 1), u), L(n0(X, Y + 1, Z + 1), n0(X + 1, Y + 1, Z + 1), u), v), w); }, kep = k => Math.max(0, Math.min(1, k)), ss = (a, b, x) => tr(kep((x - a) / (b - a)));
  { const M = 92, H = 60, P = [], C = [], I = [], Q = [], c = new THREE.Color();
    for (let i = 0; i <= H; i++) for (let k = 0; k <= M; k++) { const th = i / H * PI, az = (k % M) / M * TAU, d = V(Math.sin(th) * Math.sin(az), Math.cos(th), Math.sin(th) * Math.cos(az)), cuc = nh(d.x * 2.6 + 5, d.y * 2.6 + 9, d.z * 2.6 + 3), vua = nh(d.x * 6.5 + 2, d.y * 6.5, d.z * 6.5 + 7), min = nh(d.x * 15, d.y * 15 + 4, d.z * 15), to = 1 + (cuc - .5) * .15 + (vua - .5) * .12 + (min - .5) * .06;
      const p = V(d.x * .96 * to, .6 + d.y * (d.y > 0 ? .72 : .74) * to, -.16 + d.z * .7 * to); const cua = (1 - ss(.4, .6, Math.abs(p.x))) * (1 - ss(.78, .98, p.y)); if (d.z > 0) p.z = p.z * (1 - cua) + Math.min(p.z, -.06) * cua;
      const sg = kep(.5 + (cuc - .5) * .9 + (vua - .5) * .75 + (min - .5) * .55), cao = kep((p.y + .1) / 1.45); c.set(pha(pha(SAU, NONG, kep(sg * 2)), NGON, kep(sg * 1.7 - .75) * .75 + cao * .18)); Q.push(p); P.push(p.x, p.y, p.z); C.push(c.r, c.g, c.b); if (i < H && k < M) { const f = i * (M + 1) + k; I.push(f, f + M + 1, f + 1, f + 1, f + M + 1, f + M + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal, G = [], v = V(0, 0, 0), u = V(0, 0, 0); for (let i = 0; i < Q.length; i++) { const k = i % (M + 1), doi = k === 0 ? i + M : k === M ? i - M : i; v.fromBufferAttribute(N, i).add(u.fromBufferAttribute(N, doi)).normalize(); u.copy(Q[i]).sub(V(0, .6, -.16)).normalize(); v.lerp(u, .52).normalize(); G.push(v.x, v.y, v.z); } n.them('head', P, G, C, I); }
  // một lọn: thân dẹt có rãnh chạy dọc theo sợi, gờ sáng khe sẫm. D: các điểm, w: nửa bề rộng, sac: độ sáng riêng của lọn
  const lon = (D, w, sac, S = 18, K = 10) => { const cv = new THREE.CatmullRomCurve3(D), P = [], N = [], C = [], I = [], m = new THREE.Color(), x = V(0, 0, 0), z = V(0, 0, 0), tam = V(0, .3, -.13); for (let i = 0; i <= S; i++) { const s = i / S, p = cv.getPoint(s), t = cv.getTangent(s); z.copy(p).sub(tam); z.addScaledVector(t, -z.dot(t)).normalize(); x.crossVectors(t, z); const W = w * (.3 + .7 * Math.sin(Math.min(1, s / .42) * PI / 2)) * (s > .6 ? 1 - .6 * ((s - .6) / .4) ** 1.3 : 1) * (i === S ? .05 : 1), goc = pha(pha(NONG, NGON, s * .75 + sac), SAU, Math.max(0, .4 - s * 1.5)); for (let k = 0; k <= K; k++) { const go = k % 2 === 0, q = k / K * TAU, co = Math.cos(q), si = Math.sin(q), R = W * (go ? 1.05 : .84); P.push(p.x + x.x * co * R + z.x * si * R * .62, p.y + x.y * co * R + z.y * si * R * .62, p.z + x.z * co * R + z.z * si * R * .62); N.push(x.x * co * .7 + z.x * (si + .25), x.y * co * .7 + z.y * (si + .25), x.z * co * .7 + z.z * (si + .25)); m.set(pha(goc, SAU, (go ? .02 : .42) + Math.max(0, -si) * .5)); if (go && si > .3) m.lerp(c0.set('#ffffff'), .16 * si); C.push(m.r, m.g, m.b); if (i < S && k < K) { const f = i * (K + 1) + k; I.push(f, f + K + 1, f + 1, f + 1, f + K + 1, f + K + 2); } } } n.them('head', P, N, C, I); };
  const c0 = new THREE.Color(), em = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  // mái mượt: rẽ ngôi giữa, hai lọn cong nhọn trên trán, một lọn dài ôm má mỗi bên. [các điểm, nửa bề rộng, độ sáng]
  for (const e of [-1, 1]) for (const [D, w, sac] of [[[[.02, 1.0, .34], [.1, .93, .46], [.2, .8, .49], [.25, .67, .475], [.23, .57, .46]], .1, .05], [[[.06, 1.02, .3], [.22, .94, .43], [.35, .79, .46], [.4, .64, .44], [.36, .52, .44]], .11, -.05], [[[.12, 1.0, .24], [.34, .92, .34], [.47, .72, .37], [.49, .48, .38], [.47, .26, .4], [.4, .1, .42]], .105, -.12], [[[.2, .98, .16], [.44, .86, .24], [.55, .62, .27], [.56, .36, .3], [.51, .14, .33]], .1, -.18]]) lon(D.map(([x, y, z]) => V(e * x, y, z)), w * (e < 0 ? 1.06 : 1), sac, 16, 12);
  // cụm bông cài ngay ngôi giữa, nằm trước tóc
  for (const [x, y, z, k] of [[0, .9, .56, .095], [-.115, .885, .53, .075], [.115, .885, .53, .075], [.03, .985, .53, .07]]) bong('head', x, y, z, k, VANG);
  f.mem = n.xong();
}
// bay lơ lửng: người nhấp nhô, đung đưa như cục bông, chân thả lỏng. a: lúc mở tiệc
export function dang21(J, t, a = 0) {
  const n = Math.sin(t * 1.5), h = Math.sin(t * 1.5 - .9), m = Math.sin(t * .75);
  J.body.position.set(m * .07, .95 + n * .13 + a * .22, 0); J.body.rotation.set(.1 + h * .045 - a * .12, m * .1, .07 * m + .05); J.head.rotation.set(-.07 + h * .04, -m * .07, -.09 - m * .05);
  J.ll.rotation.set(.3 + h * .16, 0, -.1); J.rl.rotation.set(.62 - h * .18, 0, .07);
}
