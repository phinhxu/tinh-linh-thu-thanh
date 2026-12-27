// Model Kẹo Ngọt (id 21): cô bé kẹo bông, tóc hồng bồng bềnh như mây, váy ghép từ những cụm bông vàng, tay cầm gậy bông vàng. Nhỏ như con nít.
// Khớp: "spoon" cây gậy bông, "bl" "br" hai mảng tóc xoăn bên tai (đung đưa nhẹ).
import * as THREE from 'three';
import { NanUnit, V, PI, TAU, matMo, pha } from './nan-unit.js';
import { ngau } from './avatar-nan.js';
export const PIVOT21 = { body: [0, 0, 0], head: [0, 2.2, 0], la: [-.46, 1.98, 0], ra: [.46, 1.98, 0], ll: [-.19, .86, 0], rl: [.19, .86, 0], spoon: [0, -.84, .12, 'ra'], bl: [-.42, .4, -.05, 'head'], br: [.42, .4, -.05, 'head'] };
const VANG = '#ffdc78', VANG2 = '#ffe9a6', VANG3 = '#f6c654', DA = '#fde6e2', BAC = '#cfc9d6';
export function keoNgot(f) {
  f.joint = PIVOT21; f.scale = .7; const n = new NanUnit(), r = ngau(21), bong = (j, x, y, z, k, c = VANG, dz = 1) => n.cau(j, c, [x, y, z], k, dz), mauV = i => [VANG, VANG2, VANG, VANG3][i % 4];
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
  /* ---- mặt tròn mắt hồng, cười tươi ---- */
  n.hop('head', DA, [0, .4, 0], [.82, .78, .76], 0, .13, 4.4); matMo(f, 'head', { x: .195, y: .37, z: .375, k: 1, mau: ['#d9486f', '#ff86a4', '#ffd0da'], mi: '#8a3350' });
  for (const k of [-1, 1]) f.p('head', 'box', '#ffa9b8', [k * .3, .2, .365], [.15, .08, .02]).p('head', 'box', '#e58aa2', [k * .2, .575, .37], [.13, .028, .02], [0, 0, -k * .2]); f.p('head', 'box', '#c9445f', [0, .14, .38], [.13, .045, .02]); for (const k of [-1, 1]) f.p('head', 'box', '#c9445f', [k * .08, .165, .38], [.05, .035, .02], [0, 0, k * .6]);
  /* ---- tóc kẹo bông: những cụm mây tròn mịn, trên nhạt dưới đậm dần ---- */
  const T = [0, .56, -.16], mau = (y, i) => pha(pha('#ff8fae', '#ffc4d4', Math.max(0, Math.min(1, (y + .1) / 1.35))), '#ffffff', i % 3 ? 0 : .1), cum = (j, x, y, z, k, i) => { const g = j === 'head' ? [0, 0, 0] : PIVOT21[j]; n.cau(j, mau(y, i), [x - g[0], y - g[1], z - g[2]], k); };
  n.cau('head', '#f58aa8', [0, .56, -.3], .62); n.cau('head', '#fb9db6', [0, .86, -.1], .46);
  const so = 30; for (let i = 0; i < so; i++) { const h = 1 - (i + .5) / so * 1.66, a = i * 2.39996 + 1.2, q = Math.sqrt(1 - h * h), x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > .22 && h < .62) continue; cum(Math.abs(x) > .7 && h < .4 ? x < 0 ? 'bl' : 'br' : 'head', x * .62 + T[0], h * .56 + T[1], z * .54 + T[2], .27 + r() * .06, i); }
  // vành mây ôm khuôn mặt
  for (const e of [-1, 1]) [[.13, .93, .34, .16], [.35, .87, .31, .175], [.52, .68, .23, .19], [.58, .44, .19, .19], [.56, .2, .17, .175], [.5, .02, .17, .14]].forEach(([x, y, z, k], i) => cum('head', e * x, y, z, k, i + (e > 0)));
  // lọn xoăn ngẫu nhiên: mỗi lọn một cỡ, một hướng, một độ cuộn; mập ở giữa, thon hai đầu, chìm một phần vào nền mây
  const lon = (D, w, c) => { const cv = new THREE.CatmullRomCurve3(D), S = 20, K = 8, P = [], N = [], C = [], I = [], m = new THREE.Color(), a0 = new THREE.Color(pha(c, '#e8668c', .5)), a1 = new THREE.Color(c), a2 = new THREE.Color(pha(c, '#ffffff', .4)), G = V(...T); for (let i = 0; i <= S; i++) { const s = i / S, p = cv.getPoint(s), t = cv.getTangent(s), z = p.clone().sub(G); z.addScaledVector(t, -z.dot(t)).normalize(); const x = V(0, 0, 0).crossVectors(t, z), W = w * (s < .3 ? .3 + .7 * Math.sin(s / .3 * PI / 2) : 1 - .5 * (s - .3) / .7) * (s > .9 ? Math.sqrt(Math.max(0, 1 - ((s - .9) / .1) ** 2)) : 1); for (let k = 0; k <= K; k++) { const q = k / K * TAU, co = Math.cos(q), si = Math.sin(q), d = V(0, 0, 0).addScaledVector(x, co).addScaledVector(z, si); P.push(p.x + d.x * W, p.y + d.y * W, p.z + d.z * W); N.push(d.x, d.y, d.z); m.copy(a0).lerp(a1, Math.max(0, Math.min(1, .35 + si))).lerp(a2, Math.max(0, si - .5) * .7); C.push(m.r, m.g, m.b); if (i < S && k < K) { const f = i * (K + 1) + k; I.push(f, f + K + 1, f + 1, f + 1, f + K + 1, f + K + 2); } } } n.them('head', P, N, C, I); };
  const sl = 36, B = (lo, hi) => lo + r() * (hi - lo); for (let i = 0; i < sl; i++) {
    const h = 1 - (i + B(.1, .9)) / sl * 1.62, a = i * 2.39996 + B(-.45, .45), q = Math.sqrt(Math.max(0, 1 - h * h)), d = V(Math.sin(a) * q, h, Math.cos(a) * q), mat = d.z > .2; if (mat && h < .52 && Math.abs(d.x) < .8) continue;
    const to = r() < .4 ? B(.38, .46) : B(.26, .35), u = V(0, 1, 0).cross(d).normalize(), v = V(0, 0, 0).crossVectors(d, u), g0 = -PI / 2 + B(-.95, .95), e = r() < .5 ? 1 : -1, vong = B(.75, 1.15) * TAU, dai = B(.85, 1.35), D = [];
    // thân lượn chữ S rồi cuộn vào ngọn
    let x = 0, y = 0, hg = g0; const L = []; for (let k = 0; k <= 16; k++) { const s = k / 16; L.push([x, y]); hg += e * (s < .42 ? -.12 : vong / 11 * (.55 + 1.1 * s)); const b = to * dai * (s < .42 ? .27 : .25 - .15 * s); x += Math.cos(hg) * b; y += Math.sin(hg) * b; }
    const cx = L.reduce((s, p) => s + p[0], 0) / 17, cy = L.reduce((s, p) => s + p[1], 0) / 17; L.forEach(([x, y], k) => { const s = k / 16, o = d.clone().addScaledVector(u, x - cx).addScaledVector(v, y - cy).normalize(), ho = .1 * Math.sin(s * PI) + .08 * s - .03; D.push(V(o.x * (.8 + ho) + T[0], o.y * (.75 + ho) + T[1], o.z * (.74 + ho) + T[2])); });
    if (D.some(p => p.z > .2 && Math.abs(p.x) < .44 && p.y < .84)) continue; lon(D, Math.min(.17, to * B(.36, .42)), pha(mau(d.y * .56 + .56, 1), r() < .5 ? '#ff9ab8' : '#ffd2de', B(.1, .5))); }
  // lọn quanh mặt đặt tay, hai bên cố ý lệch nhau
  for (const [D, w] of [[[[-.02, .98, .42], [.14, 1.0, .5], [.3, .92, .54], [.38, .78, .54], [.28, .72, .56], [.23, .8, .58]], .105], [[[-.05, 1.0, .4], [-.2, .95, .5], [-.36, .84, .5], [-.5, .7, .46], [-.6, .74, .42], [-.56, .84, .44]], .12], [[[.5, .7, .34], [.6, .52, .42], [.53, .34, .44], [.6, .2, .42], [.72, .26, .36], [.68, .36, .38]], .115], [[[-.5, .56, .34], [-.56, .36, .42], [-.66, .2, .4], [-.62, .05, .42], [-.5, .08, .44], [-.52, .18, .46]], .11], [[[.52, .2, .28], [.56, .06, .37], [.48, -.06, .41], [.38, -.01, .45], [.43, .07, .46]], .095], [[[-.6, .08, .2], [-.68, -.1, .28], [-.6, -.24, .32], [-.48, -.2, .34], [-.5, -.1, .36]], .09]]) lon(D.map(p => V(...p)), w, mau(D[2][1], 1));
  for (const [x, y, z, k] of [[0, .78, .5, .09], [-.1, .77, .47, .07], [.1, .77, .47, .07], [.03, .85, .47, .065]]) bong('head', x, y, z, k, VANG);
  f.mem = n.xong();
}
