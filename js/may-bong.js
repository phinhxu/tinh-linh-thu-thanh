// Model Phù Thủy Sấm Chớp (id 28): phù thủy sấm chớp. Mũ mây giông gãy khúc hình tia sét, tóc vàng ngắn xoăn lọn đuôi xanh dương, váy đen xanh gấu răng cưa, sách phép điện bay trên tay.
// Khớp riêng: "book" sách phép, "pl" "pr" hai trang đang lật, "arc" tia điện phóng lên từ trang sách, "spark" tia điện ở tay phải, "cape" áo choàng ngắn.
import * as THREE from 'three';
import { NHIP28 } from './ult.js';
export const PIVOT28 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.7, 2.06, 0], ra: [.7, 2.06, 0], ll: [-.25, 1, 0], rl: [.25, 1, 0], book: [-.98, 1.72, 1.02], pl: [0, .06, 0, 'book'], pr: [0, .06, 0, 'book'], arc: [0, .12, 0, 'book'], spark: [0, -1.05, .02, 'ra'], cape: [0, 2.16, -.3] };
const INK = '#23264a', INK2 = '#2f3566', IND = '#454f94', MIST = '#7f8dc9', G1 = '#8b95b8', G2 = '#6b7599', G3 = '#525b80', SUN = '#ffd23a', SUN2 = '#f2a51f', LIT = '#fff6b0', ICE = '#bfe6ff', SKIN = '#f9d9c4', H1 = '#ffe27a', H2 = '#ffd04a', H3 = '#f0b02e', METAL = '#c7cfe6', PI = Math.PI;
const flat = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).toNonIndexed(); };
// lọn tóc xoắn lò xo, gốc ở 0, buông xuống -1; lấy đoạn t0..t1 để tô hai màu
const lonXoan = (t0, t1, turns = 3) => { const n = Math.round(40 * (t1 - t0) * turns / 3), S = 8, P = [], at = i => { const t = t0 + (t1 - t0) * i / n, a = t * turns * 2 * PI, k = Math.min(1, t * 5 + .5) * (t > .85 ? 1 - (t - .85) * 4 : 1); return Array.from({ length: S }, (_, j) => { const q = j / S * 2 * PI, r = .27 * k + .2 * k * Math.cos(q); return [Math.cos(a) * r, -t * .86 - .06 + .43 / turns * k * Math.sin(q), Math.sin(a) * r]; }); }; for (let i = 0; i < n; i++) { const A = at(i), B = at(i + 1); for (let j = 0; j < S; j++) { const m = (j + 1) % S; P.push(...A[j], ...A[m], ...B[j], ...A[m], ...B[m], ...B[j]); } } for (const [E, d] of [[at(0), 1], [at(n), 0]]) for (let j = 1; j < S - 1; j++) P.push(...E[0], ...E[d ? j + 1 : j], ...E[d ? j : j + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
export const CLOUDS = {
  curlA: lonXoan(0, .68), curlB: lonXoan(.68, 1), biA: lonXoan(0, .7, 2), biB: lonXoan(.7, 1, 2),
  bolt: flat([[.1, .5], [-.3, -.06], [-.02, -.06], [-.16, -.5], [.3, .1], [.02, .1], [.26, .5]]),
  // tia điện nhọn hai đầu, phình ở giữa, cao 1
  zic: flat([[0, 0], [.2, .27], [-.02, .4], [.17, .7], [0, 1], [.03, .68], [-.2, .46], [.04, .3]]),
  saw: flat([[-.34, 0], [.34, 0], [.5, -.7], [.26, -.82], [.3, -1], [0, -.78], [-.04, -.94], [-.3, -.74], [-.5, -.86]]),   // vạt váy gấu răng cưa
  cone8: new THREE.CylinderGeometry(.36, .5, 1, 12),
};
export function mayBong(f) {
  f.joint = PIVOT28; f.scale = .92; const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), arr = q => [q.x, q.y, q.z, q.w];
  const puffs = (j, l) => l.forEach(([x, y, z, s, c = G1], i) => f.p(j, 'ball2', c, [x, y, z], [s, s * .8, s], [0, i, 0]));
  const bar = (j, c, a, b, w, g) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(); (g ? f.g : f.p).call(f, j, 'box', c, A.add(B).multiplyScalar(.5).toArray(), [w, l * 1.1, w], arr(Q().setFromUnitVectors(Y, d.normalize()))); };
  const zig = (j, c, pts, w, g = 1) => { for (let i = 1; i < pts.length; i++) bar(j, c, pts[i - 1], pts[i], w, g); };
  const spike = (j, c, p, d, l, w, t = .7) => { const v = V(...d).normalize(); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * t], arr(Q().setFromUnitVectors(Y, v))); };
  const hang = (j, shape, c, a, r, y, w, l, fl) => f.p(j, shape, c, [Math.sin(a) * r, y, Math.cos(a) * r * .82], [w, l, .05], arr(Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -fl))));

  /* ---- thân: áo bó xanh đêm, tia sét chạy chéo ngực, đai vàng ---- */
  f.p('body', 'box', INK2, [0, 1.76, 0], [1.0, .84, .54]).p('body', 'box', SKIN, [0, 2.2, .1], [.36, .2, .26]).p('body', 'box', INK, [0, 2.24, -.06], [.54, .22, .42]).p('body', 'box', SUN, [0, 2.35, -.06], [.56, .035, .44]);
  zig('body', SUN, [[-.4, 2.12, .3], [-.06, 1.86, .3], [-.2, 1.76, .3], [.34, 1.48, .3]], .07, 0); for (const k of [-1, 1]) f.p('body', 'box', IND, [k * .42, 1.76, .01], [.18, .84, .56]);
  f.p('body', 'box', INK, [0, 1.34, 0], [1.04, .2, .6]).p('body', 'box', SUN2, [0, 1.44, 0], [1.05, .035, .61]).p('body', 'cyl', SUN2, [0, 1.34, .32], [.32, .06, .32], [PI / 2, 0, 0]).p('body', 'cyl', INK, [0, 1.34, .35], [.24, .05, .24], [PI / 2, 0, 0]).g('body', 'bolt', SUN, [0, 1.34, .39], [.2, .22, .04]);
  /* ---- váy ba lớp gấu răng cưa ---- */
  for (let i = 0; i < 9; i++) hang('body', 'saw', i % 2 ? SUN : SUN2, i / 9 * 2 * PI + .2, .4, 1.3, .7, .8, .5); for (let i = 0; i < 9; i++) hang('body', 'saw', i % 2 ? IND : MIST, i / 9 * 2 * PI + .5, .43, 1.3, .7, .7, .56); for (let i = 0; i < 9; i++) hang('body', 'saw', i % 2 ? INK : INK2, i / 9 * 2 * PI, .46, 1.31, .7, .58, .62);

  /* ---- áo choàng ngắn ---- */
  for (let i = 0; i < 5; i++) { const a = PI + (i - 2) * .44; f.p('cape', 'saw', i % 2 ? INK2 : INK, [Math.sin(a) * .42, 0, Math.cos(a) * .14], [.68, 1.25, .05], arr(Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -.34)))); f.p('cape', 'saw', SUN2, [Math.sin(a) * .39, 0, Math.cos(a) * .1], [.7, 1.32, .04], arr(Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -.33)))); }
  f.p('body', 'box', INK, [0, 2.12, -.22], [1.16, .14, .34]); for (const k of [-1, 1]) f.p('body', 'cyl', SUN2, [k * .46, 2.1, .22], [.2, .06, .2], [PI / 2, 0, 0]).g('body', 'ball', LIT, [k * .46, 2.1, .26], .11);

  /* ---- tay chân: tay áo mây giông, găng dài, tất sọc, ủng nhọn ---- */
  f.both((k, a, l) => {
    puffs(a, [[0, -.08, 0, .58, G2], [k * .14, -.02, .1, .42], [k * .1, -.06, -.14, .42, G3], [-k * .1, -.18, .12, .36], [k * .05, -.24, -.02, .46, G3]]);
    f.p(a, 'box', SKIN, [0, -.42, 0], [.28, .2, .32]).p(a, 'box', INK, [0, -.7, 0], [.32, .44, .36]).p(a, 'box', SUN, [0, -.49, 0], [.35, .05, .39]).p(a, 'box', INK, [0, -.94, .01], [.27, .14, .3]).p(a, 'bolt', SUN, [0, -.72, .19], [.18, .28, .03]);
    f.p(l, 'box', INK, [0, -.34, 0], [.32, .6, .36]); for (const y of [-.24, -.4, -.56]) f.p(l, 'box', SUN, [0, y, 0], [.335, .075, .375]); f.p(l, 'box', INK2, [0, -.78, .02], [.38, .34, .44]).p(l, 'box', SUN2, [0, -.63, .02], [.41, .06, .47]).p(l, 'box', INK2, [0, -.91, .12], [.36, .16, .54]).p(l, 'bolt', SUN, [k * .195, -.78, .02], [.16, .24, .03], [0, PI / 2, 0]); spike(l, INK2, [0, -.92, .36], [0, .22, 1], .3, .24);
  });

  /* ---- sách phép điện: bìa xanh đêm bọc góc vàng, trang sáng khắc tia sét ---- */
  const B1 = '#3aa0ff', B2 = '#1f6fe0', PG = '#eaf4ff', PG2 = '#cfe2ff';
  for (const k of [-1, 1]) { const tl = [0, 0, k * .2], at = (x, y, z) => { const v = V(x, y, z).applyAxisAngle(V(0, 0, 1), k * .2); return v.toArray(); };
    f.p('book', 'box', INK2, at(k * .37, -.03, 0), [.76, .06, .98], tl).p('book', 'box', PG2, at(k * .35, .04, 0), [.66, .1, .88], tl).p('book', 'box', PG, at(k * .35, .095, 0), [.64, .02, .86], tl); for (const z of [-.43, .43]) f.p('book', 'box', SUN2, at(k * .68, -.03, z), [.18, .08, .16], tl); f.p('book', 'bolt', SUN, at(k * .37, -.066, 0), [.42, .02, .42], tl);
    f.g('book', 'cyl', B1, at(k * .34, .108, .02), [.44, .008, .44], tl).g('book', 'cyl', PG, at(k * .34, .111, .02), [.38, .008, .38], tl); const q = Q().setFromAxisAngle(V(0, 0, 1), k * .2).multiply(Q().setFromAxisAngle(X, -PI / 2)); f.g('book', 'bolt', k > 0 ? SUN2 : B2, at(k * .34, .118, .02), [.24, .3, .01], arr(q)); for (const z of [-.33, .33, .38]) f.g('book', 'box', B1, at(k * .34, .108, z), [.42 - Math.abs(z) * .3, .008, .022], tl); }
  f.p('book', 'box', SUN2, [0, -.05, 0], [.09, .07, 1.0]).p('book', 'box', B2, [.03, -.16, .5], [.07, .3, .02], [.35, 0, 0]);
  for (const [j, k] of [['pl', -1], ['pr', 1]]) f.p(j, 'box', PG, [k * .3, .02, 0], [.6, .012, .84]).g(j, 'box', '#9fd4ff', [k * .3, .03, .02], [.34, .008, .03]).g(j, 'box', '#9fd4ff', [k * .3, .03, .14], [.4, .008, .03]).g(j, 'box', '#9fd4ff', [k * .3, .03, -.1], [.28, .008, .03]);
  [[-.44, .12, .62, 1, .1], [-.2, -.22, .9, 0, 0], [.03, .16, .72, 2, -.1], [.25, -.16, .96, 1, .12], [.46, .14, .58, 0, -.12]].forEach(([x, z, h, c, r], i) => f.g('arc', 'zic', [B1, SUN, LIT][c], [x, 0, z], [h * (i % 2 ? .62 : -.62), h, .035], [0, 0, r]));
  for (let i = 0; i < 5; i++) { const q = i * 1.257, d = V(Math.cos(q), -.35 + i % 2 * .5, Math.sin(q)).normalize(); f.g('spark', 'zic', i % 2 ? SUN : B1, d.clone().multiplyScalar(.04).toArray(), [.24, .4, .03], arr(Q().setFromUnitVectors(Y, d))); }

  /* ---- đầu: mắt vàng điện, răng khểnh, tóc vàng dựng tĩnh điện ---- */
  f.p('head', 'box', SKIN, [0, .42, 0], [.82, .8, .78]);
  for (const k of [-1, 1]) f.p('head', 'box', '#ffffff', [k * .2, .4, .395], [.22, .19, .02]).p('head', 'box', '#5a4fd0', [k * .19, .4, .405], [.15, .18, .02]).p('head', 'box', '#a7b2ff', [k * .19, .34, .412], [.11, .05, .02]).p('head', 'bolt', SUN, [k * .19, .4, .418], [.1, .14, .02]).p('head', 'box', '#ffffff', [k * .19 + .04, .455, .43], [.04, .04, .02]).p('head', 'box', INK, [k * .205, .51, .41], [.24, .04, .02], [0, 0, 0]).p('head', 'box', INK, [k * .335, .53, .405], [.06, .035, .02], [0, 0, k * .6]).p('head', 'box', H3, [k * .21, .61, .4], [.17, .035, .03], [0, 0, -k * .1]).p('head', 'box', '#ff9d9d', [k * .3, .25, .392], [.13, .05, .01]);
  f.p('head', 'box', '#b8434f', [0, .175, .395], [.18, .04, .02]).p('head', 'box', '#b8434f', [0, .145, .395], [.12, .04, .02]); for (const k of [-1, 1]) f.p('head', 'box', '#b8434f', [k * .1, .2, .395], [.04, .035, .02]); f.p('head', 'box', '#ffffff', [.06, .168, .402], [.04, .045, .02]).p('head', 'box', '#ecbda5', [0, .29, .395], [.04, .03, .02]);
  // tóc ngắn xoăn lọn: mỗi lọn là một vòng xoắn lò xo phồng ở giữa, gốc vàng, đuôi xanh dương
  f.p('head', 'box', H3, [0, .56, -.34], [.9, .66, .22]).p('head', 'box', H3, [0, .8, -.04], [.9, .18, .84]); for (const k of [-1, 1]) f.p('head', 'box', H3, [k * .425, .6, -.14], [.08, .5, .56]);
  const lon = (x, z, y, len, w, nga, xoay, c = H2, ngan) => { const q = Q().setFromAxisAngle(V(Math.cos(Math.atan2(x, z)), 0, -Math.sin(Math.atan2(x, z))), -nga).multiply(Q().setFromAxisAngle(Y, xoay)), S = [w, len, w], [a, b] = ngan ? ['biA', 'biB'] : ['curlA', 'curlB']; f.p('head', a, c, [x, y, z], S, arr(q)).p('head', b, c === H3 ? '#1f7de8' : '#3aa0ff', [x, y, z], S, arr(q)); };
  for (let i = 0; i < 11; i++) { const a = .98 + i / 10 * (2 * PI - 1.96), b = Math.abs(i - 5), len = [.86, .76, .84, .74, .82, .66][b]; lon(Math.sin(a) * .56, Math.cos(a) * .52, .92, len, .42, .13, i * 1.9, [H2, H1, H3][i % 3]); }
  // mái xoăn ngắn, để hở mắt
  for (const [x, l, r, c] of [[-.32, .36, 0, H1], [-.11, .3, 2, H2], [.11, .33, 4, H1], [.32, .37, 1, H2]]) lon(x, .45, .92, l, .27, .1, r, c, 1);
  for (const k of [-1, 1]) f.g('head', 'bolt', SUN, [k * .47, .06, .3], [.13, .22, .04]);

  /* ---- mũ: vành là mây giông, chóp gãy khúc như tia sét ---- */
  f.p('head', 'cyl', G3, [0, .92, -.02], [1.5, .12, 1.4]); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, s = .4 + i % 3 * .07; f.p('head', 'ball2', [G1, G2, G1, G3][i % 4], [Math.sin(a) * .74, .94 + (i % 2) * .03, Math.cos(a) * .68 - .02], [s, s * .66, s], [0, i, 0]); }
  f.p('head', 'cyl', INK2, [0, 1.08, -.02], [.92, .3, .88]).p('head', 'cyl', SUN, [0, 1.06, -.02], [.95, .09, .91]); const seg = (c, a, b, w0, sx) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(); f.p('head', 'cone8', c, A.add(B).multiplyScalar(.5).toArray(), [w0, l * 1.12, w0 * sx], arr(Q().setFromUnitVectors(Y, d.normalize()))); };
  seg(INK2, [0, 1.16, -.02], [-.12, 1.5, -.06], .86, .95); seg(IND, [-.16, 1.46, -.06], [.22, 1.72, -.1], .58, .95); seg(INK2, [.2, 1.66, -.1], [.04, 1.98, -.14], .4, .95); seg(IND, [.02, 1.94, -.14], [.32, 2.14, -.18], .26, .95);
  for (const [a, b, w] of [[[0, 1.16, -.02], [-.12, 1.5, -.06], .74], [[-.16, 1.46, -.06], [.22, 1.72, -.1], .5], [[.2, 1.66, -.1], [.04, 1.98, -.14], .35]]) { const A = V(...a), B = V(...b), d = B.clone().sub(A).normalize(); f.p('head', 'cyl', SUN2, A.lerp(B, .78).toArray(), [w, .06, w * .97], arr(Q().setFromUnitVectors(Y, d))); } f.g('head', 'bolt', SUN, [.42, 1.98, -.18], [.26, .42, .07], [0, 0, -.25]).g('head', 'bolt', SUN, [.0, 1.2, .43], [.26, .34, .05], [-.12, 0, 0]);
}
// dáng tuyệt chiêu: đưa sách ra trước mặt, trang tự lật nhanh, chạm tay vào trang rồi thu sách về. t: giây từ lúc bấm
export function ult28(J, t) {
  const e = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, N = NHIP28; if (t > N.het + .3) return false; const w = e(t / .25) * (1 - e((t - N.het) / .3)), c = e((t - N.cham + .15) / .15) * (1 - e((t - N.lan - .35) / .3)), m = (a, b) => a + (b - a) * w, lat = (t * 4.5) % 1;
  J.book.position.set(m(J.book.position.x, 0), m(J.book.position.y, 1.62), m(J.book.position.z, 1.4)); J.book.rotation.set(m(J.book.rotation.x, .42), m(J.book.rotation.y, 0), m(J.book.rotation.z, 0)); if (w > .9 && t < N.lan + .5) { J.pl.rotation.z = -.2 - lat * 2.74; J.pr.rotation.z = .2 + ((lat + .5) % 1) * 2.74 - 0; }
  J.la.rotation.set(m(J.la.rotation.x, -1.05), 0, m(J.la.rotation.z, .3)); J.ra.rotation.set(m(J.ra.rotation.x, -1.75 + c * .75), 0, m(J.ra.rotation.z, -.12 - c * .22)); J.body.rotation.x = .1 * c; J.head.rotation.x = .16 * w; return true;
}
