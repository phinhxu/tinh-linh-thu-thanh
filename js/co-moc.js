// Model Thanh Đằng (id 5): nữ thần rừng, tinh linh cổ thụ. Tóc xanh xoăn lọn lớn, hai lọn trước đan nhau phủ kín thân trên, bên dưới là nhiều lớp lá mọc kín; từ hông trở xuống là rễ cây đan thành váy dài.
// Khối cứng (mặt, thân lá, tay, lá điểm) ở đây; tóc xoăn, rễ, dây leo là mặt cong tô trong js/vfx-co-moc.js. Cỡ đầu và chiều cao thân bằng Cung Thủ.
// Khớp: "la" "ra" bắp tay, "lb" "rb" cẳng tay, "toc" tóc theo đầu, "mai" hai lọn trước theo thân.
import * as THREE from 'three';
import { Mat, tay } from './mong-du.js';
import { NHIP5 } from './ult.js';
export const PIVOT5 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.45, 2.0, 0], ra: [.45, 2.0, 0], lb: [0, -.44, 0, 'la'], rb: [0, -.44, 0, 'ra'], ll: [-.2, .6, 0], rl: [.2, .6, 0], toc: [0, 0, 0, 'head'], mai: [0, 0, 0] };
const DA = '#f8ecd6', LA1 = '#2f6b33', LA2 = '#47913c', LA3 = '#7cc04c', LA4 = '#b5dd6d', REU = '#1f4425', GO = '#7a5535', NGOC = '#2fd3a0', TOC = '#1f5a30', TOC2 = '#2d7a3c', THAN = '#b8c78a', PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, C = p => new THREE.CatmullRomCurve3(p.map(q => V(...q)));
let sd = 11; const R = (a, b) => (sd = sd * 16807 % 2147483647, a + (b - a) * sd / 2147483647);
// lọn xoăn lớn: chạy theo đường tâm, cuốn quanh tâm v vòng, thon ở ngọn
// Mặt cắt dẹt quay theo hướng tỏa ra của vòng xoắn nên dải tóc cuộn mượt như lọn xoăn thật
const lon = (M, tam, r, v, w, p0 = 0, n = 64, det = .5) => { const c = C(tam), m = 8, o = M.n, tamP = t => { const p = c.getPointAt(Math.min(1, t)), a = p0 + t * v * 2 * PI, q = r * Math.min(1, t * 5 + .08) * (1 - .4 * t); return [V(p.x + Math.cos(a) * q, p.y, p.z + Math.sin(a) * q), V(Math.cos(a), 0, Math.sin(a))]; };
  for (let i = 0; i <= n; i++) { const t = i / n, [p, d] = tamP(t), [a] = tamP(Math.max(0, t - .01)), [b] = tamP(Math.min(1, t + .01)), T = b.sub(a).normalize(), s = d.addScaledVector(T, -d.dot(T)).normalize(), u = V(0, 0, 0).crossVectors(T, s), q = w * (t < .06 ? .55 + t * 7.5 : t > .66 ? Math.max(.02, 1 - ((t - .66) / .34) ** 1.5) : 1); for (let k = 0; k <= m; k++) { const g = k / m * 2 * PI, x = Math.cos(g) * q * det, y = Math.sin(g) * q; M.P.push(p.x + s.x * x + u.x * y, p.y + s.y * x + u.y * y, p.z + s.z * x + u.z * y); M.K.push(t, k / m, p0 * 1.7 + r * 9); } } M.luoi(o, n, m); };
const TOCSAU = (() => { const M = new Mat(); // tóc sau dày và hai bên
  for (let i = 0; i < 9; i++) { const k = i / 4 - 1, x = Math.abs(k), c = i % 2; lon(M, [[k * .22, 1.02, -.08], [k * .44, .74, -.36 + x * .14], [k * .5, .3, -.44 + x * .12], [k * .62, -.4, -.52 + x * .14], [k * .7, -1.0, -.56 + x * .16], [k * .82, -1.55 + x * .16 + c * .1, -.6 + x * .14]], .1, 2.7, .2, i * 1.1); }
  for (let i = 0; i < 5; i++) { const k = i / 2 - 1; lon(M, [[k * .3, .7, -.36], [k * .42, .0, -.56], [k * .5, -.7, -.66], [k * .6, -1.25, -.7]], .09, 2.2, .19, i * 1.9 + .6); }
  for (const e of [-1, 1]) { lon(M, [[e * .3, .96, .06], [e * .53, .6, .04], [e * .6, .1, .02], [e * .68, -.4, .0], [e * .8, -.85, -.02], [e * .88, -1.15, .02]], .09, 2.3, .18, e + 2); lon(M, [[e * .28, .98, -.1], [e * .54, .56, -.14], [e * .66, .0, -.18], [e * .8, -.6, -.22], [e * .92, -1.08, -.24]], .1, 2.2, .18, e * 2);
    // mái: rẽ ngôi giữa, uốn ôm qua trán sang thái dương, chừa ấn ký
    for (const [P, w] of [[[[e * .0, .97, .2], [e * .16, .93, .37], [e * .34, .78, .42], [e * .46, .52, .37], [e * .5, .2, .3]], .17], [[[e * .02, 1.03, .06], [e * .24, 1.0, .24], [e * .44, .82, .28], [e * .53, .5, .22], [e * .56, .12, .16]], .19]]) M.dai(P, t => w * (t < .15 ? .45 + t * 3.6 : t > .7 ? Math.max(.1, 1 - (t - .7) * 2.4) : 1), { n: 26, m: 8, det: .42, pha: w * 20, ra: V(e * .5, .5, 1) }); }
  return M.geo(); })();
// hai lọn trước: mỗi bên ba lọn xoắn vào nhau, ôm mặt, phủ thân trên, giao nhau ở giữa rồi buông tới eo
const TOCTRUOC = (() => { const M = new Mat(); for (const e of [-1, 1]) { const z = e > 0 ? .03 : 0; for (let j = 0; j < 3; j++) lon(M, [[e * .47, 2.86, .24], [e * .515, 2.58, .27], [e * .46, 2.27, .32], [e * .25, 2.02, .4 + z], [e * .2, 1.8, .42 + z], [e * .2, 1.58, .42 + z], [e * .24, 1.36, .4], [e * .3, 1.12, .44], [e * .36, .92, .5]], .062, 2.4, .13, j * 2.09 + (e > 0 ? 0 : 1), 72, .55);
    lon(M, [[e * .3, 2.2, .34], [e * .08, 2.02, .42 + z], [-e * .07, 1.84, .455 + z], [-e * .1, 1.66, .45 + z], [-e * .02, 1.46, .43], [e * .08, 1.24, .42], [e * .1, 1.06, .46]], .05, 1.7, .125, e * 1.3, 60, .55); lon(M, [[e * .44, 2.2, .3], [e * .4, 1.95, .34], [e * .37, 1.7, .33], [e * .38, 1.45, .3], [e * .46, 1.2, .32]], .06, 1.9, .125, e + .5, 56, .55); } return M.geo(); })();
// rễ: hai họ cuốn ngược chiều nhau quanh hông, tầng ngắn cong ngọn, tầng dài bám đất
const re = (M, a0, xo, y1, r1, w, bam, l = 0) => { const P = []; for (let i = 0; i <= 9; i++) { const t = i / 9, a = a0 + xo * t + .12 * Math.sin(t * 7 + a0 * 3), r = mix(.3, r1, t ** 1.25) + l + .035 * Math.sin(t * 9 + a0 * 5), y = mix(1.3, y1, t); P.push([Math.sin(a) * r, y, Math.cos(a) * r * .92]); } const a = a0 + xo; for (const [d, r, y] of bam ? [[.1, r1 + .14, .035], [.24, r1 + .28, .03]] : [[.12, r1 + .1, y1 + .02], [.26, r1 + .16, y1 + .12]]) P.push([Math.sin(a + d * Math.sign(xo)) * r, y, Math.cos(a + d * Math.sign(xo)) * r * .92]); M.dai(P, t => w * (t < .08 ? .7 + t * 3.7 : mix(1.05, .5, t)) * (t > .86 ? Math.max(.06, 1 - ((t - .86) / .14) ** 1.5) : 1), { n: 30, m: 7, det: .85, pha: a0 * 3 + r1, ra: V(.1, 1, .2) }); };
const RE = (() => { const M = new Mat(); for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * PI; re(M, a, .95 + R(-.12, .12), .07, .82 + R(-.05, .06), .088 + R(-.015, .02), true); re(M, a + .24, -.95 + R(-.12, .12), .07, .8 + R(-.05, .06), .08 + R(-.015, .02), true, .035); } for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI + .15; re(M, a, i % 2 ? .62 : -.62, .62 + R(-.08, .08), .68 + R(-.04, .05), .075, false, .085); }
  // đai rễ bện quanh hông
  for (let j = 0; j < 3; j++) { const P = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * 2 * PI, q = a * 5 + j * 2.09; P.push([Math.sin(a) * (.4 + .035 * Math.cos(q)), 1.27 + .045 * Math.sin(q), Math.cos(a) * (.34 + .035 * Math.cos(q))]); } M.dai(P, () => .042, { n: 72, m: 6, det: 1, pha: j, ra: V(0, 1, 0) }); } return M.geo(); })();
const LOT = (() => { const M = new Mat(); M.vay({ y0: 1.3, y1: .06, r0: .3, r1: .8, nep: 9, sau: 0, gau: .02, cong: 1.2, n: 10, m: 60 }); return M.geo(); })();
// dây leo rủ quanh váy, eo và cẳng tay
export const DAY_LA = []; const DAY = (() => { const M = new Mat(); for (const [a, l, r] of [[.5, .72, .42], [-.75, .9, .44], [1.5, .8, .46], [-1.6, .66, .46], [2.4, .86, .44], [-2.5, .78, .44]]) { const P = []; for (let i = 0; i <= 6; i++) { const t = i / 6, g = a + .14 * Math.sin(t * 6 + a), q = r + .48 * t ** 1.1; P.push([Math.sin(g) * q, 1.28 - l * t, Math.cos(g) * q * .94]); if (i > 1) DAY_LA.push([Math.sin(g) * (q + .03), 1.28 - l * t, Math.cos(g) * (q + .03) * .94, g, i]); } M.dai(P, () => .02, { n: 24, m: 5, det: 1, pha: a, ra: V(.2, .1, 1) }); } const E = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = -.6 + t * 2.2 * 2 * PI; E.push([Math.sin(a) * .335, mix(1.32, 1.62, t), Math.cos(a) * .28]); if (i % 5 === 2 && Math.cos(a) < .4) DAY_LA.push([Math.sin(a) * .35, mix(1.32, 1.62, t), Math.cos(a) * .3, a, 9]); } M.dai(E, () => .022, { n: 70, m: 5, det: 1, ra: V(0, 1, 0) }); return M.geo(); })();
const TAYDAY = (() => { const M = new Mat(); for (const p of [0, PI]) { const P = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = p + t * 1.7 * 2 * PI; P.push([Math.sin(a) * mix(.135, .115, t), mix(.12, -.46, t), Math.cos(a) * mix(.135, .115, t)]); } M.dai(P, () => p ? .017 : .026, { n: 50, m: 5, det: 1, pha: p, ra: V(0, 1, 0) }); } return M.geo(); })();
export const CONG5 = { tocsau: TOCSAU, toctruoc: TOCTRUOC, re: RE, lot: LOT, day: DAY, tayday: TAYDAY };
const hinh = (p, o = {}) => new THREE.ExtrudeGeometry(p, { depth: 1, bevelEnabled: false, curveSegments: 6, ...o }).translate(0, 0, -.5).toNonIndexed();
const canh = (a, b) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(a, .08, b, .62, 0, 1); s.bezierCurveTo(-b, .62, -a, .08, 0, 0); return hinh(s); };
export const MOC = { an: canh(.62, .4), nep: canh(.5, .62) };   // an: cánh ấn ký, nep: lá bản lớn mọc hướng lên
for (const k in MOC) MOC[k].computeVertexNormals();
MOC.leaf = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.5, -.12, .56, -.62, 0, -1); s.bezierCurveTo(-.56, -.62, -.5, -.12, 0, 0); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -.5).toNonIndexed(); })();      // phiến lá dày, gốc ở 0, chót ở -y

export function coMoc(f) {
  f.joint = PIVOT5; const Q = () => new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), arr = q => [q.x, q.y, q.z, q.w], B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r);
  const spike = (j, c, p, d, l, w, t = .7) => { const v = V(...d).normalize(); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * t], arr(Q().setFromUnitVectors(Y, v))); };
  // lá mọc quanh trục đứng: gốc trên, ngọn chúc xuống, gân giữa sáng
  const la = (j, c, a, rx, rz, y, w, l, xoe, tw = 0, gan = LA3) => { const q = Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -xoe)).multiply(Q().setFromAxisAngle(Z, tw)), p = V(Math.sin(a) * rx, y, Math.cos(a) * rz), g = V(0, -l * .46, .022).applyQuaternion(q).add(p); f.p(j, 'leaf', c, p.toArray(), [w, l, .035], arr(q)); f.p(j, 'box', gan, g.toArray(), [w * .05, l * .8, .02], arr(q)); };

  /* ---- thân trên: chất thực vật, lá bản lớn mọc kín nhiều lớp từ cổ tới trên eo ---- */
  B('body', DA, 0, 2.2, 0, .23, .28, .24); B('body', DA, 0, 2.07, 0, .72, .15, .38); B('body', REU, 0, 1.84, 0, .7, .42, .44); B('body', THAN, 0, 1.52, 0, .54, .3, .38); B('body', THAN, 0, 1.36, 0, .6, .16, .42);
  for (const [y, n, rx, rz, w, l, x, o] of [[1.74, 11, .34, .22, .3, .3, .12, 0], [1.9, 11, .365, .235, .32, .32, .16, .28], [2.04, 10, .37, .22, .32, .32, .24, .1]]) for (let i = 0; i < n; i++) la('body', [LA1, LA2, LA1, '#3b7f38'][i % 4], i / n * 2 * PI + o, rx, rz, y, w, l, x, 0, i % 3 ? LA3 : LA4);
  for (const e of [-1, 1]) for (let i = 0; i < 3; i++) la('body', [LA2, LA3, LA1][i], e * (1.2 + i * .42), .34, .16, 2.13, .22, .26, .9, 0, LA4);   // lá vai

  /* ---- hông: lá mọc quanh đai rễ, lá trên dây leo ---- */
  for (let i = 0; i < 12; i++) la('body', i % 3 ? LA1 : LA2, i / 12 * 2 * PI + .13, .41, .36, 1.25, .28, i % 2 ? .46 : .36, .5, 0, i % 2 ? LA3 : LA4);
  DAY_LA.forEach(([x, y, z, a, i], n) => { const q = Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -.4)).multiply(Q().setFromAxisAngle(Z, i % 2 ? .9 : -.9)); f.p('body', 'leaf', n % 3 ? LA3 : LA2, [x, y, z], [.13, .2, .03], arr(q)); });

  /* ---- tay thon màu trắng ngà, cẳng tay có dây leo và lá non ---- */
  for (const [a, b, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) {
    B(a, DA, 0, -.17, 0, .21, .5, .21); B(a, DA, 0, .02, 0, .23, .13, .24); B(b, DA, 0, -.02, 0, .2, .15, .2); B(b, DA, 0, -.24, 0, .185, .34, .185); B(b, DA, 0, -.52, .01, .155, .16, .15); for (let i = 0; i < 4; i++) B(b, DA, -.058 + i * .039, -.6 - [.065, .085, .08, .06][i], 0, .034, [.14, .18, .17, .13][i], .045); B(b, '#efdcc0', -e * .098, -.56, .03, .045, .13, .05, [0, 0, -e * .5]);
    for (let i = 0; i < 5; i++) { const g = i / 5 * 2 * PI + .3; la(b, i % 2 ? LA2 : LA3, g, .1, .1, -.42, .13, -.2, -.5, 0, LA4); } for (let i = 0; i < 4; i++) la(a, i % 2 ? LA1 : LA2, i / 4 * 2 * PI + .5, .09, .09, .06, .2, .24, .55, 0, LA3);
  }

  /* ---- mặt hiền: mắt xanh lá nhạt, mày cong mềm, môi mỉm ---- */
  B('head', DA, 0, .42, 0, .82, .8, .78);
  for (const e of [-1, 1]) { B('head', '#ffffff', e * .2, .345, .395, .215, .2, .02); B('head', '#6fae4c', e * .19, .34, .405, .165, .18, .02); B('head', '#c9ec94', e * .19, .29, .412, .13, .075, .02); B('head', '#2c5a2c', e * .19, .352, .418, .072, .11, .02); B('head', '#ffffff', e * .19 + .042, .4, .425, .055, .055, .02); B('head', '#f2ffd9', e * .19 - .042, .287, .425, .032, .032, .02); B('head', '#2a4a2c', e * .2, .448, .41, .22, .026, .02); B('head', '#2a4a2c', e * .318, .43, .404, .026, .04, .02, [0, 0, -e * .4]); B('head', '#3f7a3e', e * .2, .53, .396, .16, .022, .015, [0, 0, -e * .16]); B('head', '#f6bfa4', e * .31, .19, .393, .14, .06, .02); }
  B('head', '#e6bf9c', 0, .25, .395, .035, .024, .02); B('head', '#cf6f62', 0, .14, .396, .085, .028, .02); for (const e of [-1, 1]) B('head', '#cf6f62', e * .055, .157, .396, .032, .024, .02);
  /* ---- ấn ký xanh ngọc giữa trán: mầm lá năm cánh cổ đại ---- */
  for (const [r, w, h] of [[0, .085, .15], [.72, .06, .105], [-.72, .06, .105], [1.45, .045, .075], [-1.45, .045, .075]]) f.g('head', 'an', NGOC, [0, .565, .402], [w, h, .02], [0, 0, r]); f.g('head', 'octa', NGOC, [0, .535, .402], [.035, .07, .02]); f.g('head', 'an', '#d8fff0', [0, .585, .414], [.028, .1, .012]);
  /* ---- chân tóc: rẽ ngôi giữa, mái lượn sang hai bên để hở ấn ký ---- */
  B('head', TOC, 0, .82, -.05, .76, .16, .7); B('head', TOC, 0, .42, -.35, .8, .74, .18); for (const e of [-1, 1]) { B('head', TOC, e * .4, .5, -.12, .09, .5, .5); B('head', TOC, e * .25, .775, .345, .24, .1, .1, [0, 0, -e * .35]); }
  f.p('head', 'ball2', TOC, [0, .8, -.06], [.9, .42, .86]);
  // vài chiếc lá non mọc lẫn trong tóc
  for (const [x, y, z, r, s, c] of [[-.44, .9, .2, .9, .2, LA3], [-.5, .8, .16, 1.7, .16, LA4], [.47, .86, .18, -1.0, .2, LA3], [.4, .98, .16, -.4, .15, LA4], [.56, .74, .1, -1.8, .15, LA2]]) f.p('head', 'nep', c, [x, y, z], [s * .9, s * 1.3, .03], [-.3, x * .8, r]);
}

/* ---- dáng: đứng thong thả, hai tay mở nhẹ như đón nắng; đánh thường thì hạ tay phải gọi rễ ---- */
const em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export function dang5(J, t) {
  // đánh thường: đưa tay phải về phía quái, lòng bàn tay sáng, hất nhẹ lên lúc dây leo mọc rồi ấn xuống khi gai phóng. J.sangAn: độ sáng ấn ký
  const n = Math.sin(t * 1.3), m = Math.sin(t * .9 + 1), q = J.at ?? 9, w = q < 1.1 ? em(q / .12) * (1 - em((q - .5) / .5)) : 0, len = q < 1.1 ? em((q - .06) / .14) * (1 - em((q - .27) / .12)) : 0; J.sangAn = w * .8; J.gio = Math.max(0, (J.gio || 0) - .05); J.body.position.y = 0; J.body.rotation.set(w * .05, m * .03 - w * .14, 0); J.head.rotation.set(.05 + n * .025 - w * .02, m * .07 * (1 - w) + w * .1, .03 + n * .025);
  J.ra.rotation.set(-.42 - n * .04, 0, .36 + m * .03); J.rb.rotation.set(-.75 - n * .05, 0, .2); J.la.rotation.set(-.14 + m * .04, 0, -.42 - n * .03); J.lb.rotation.set(-.5 - m * .05, 0, -.12); if (w) tay(J, 1, V(.3, 1.72 + len * .32, .98), w); J.toc.rotation.set(-J.head.rotation.x * .7, -J.head.rotation.y * .5, -J.head.rotation.z * .8);
}
// Vạn Mộc Giáng Lâm: khép tay trước ngực, từ từ dang rộng theo tán cây, hất cao lúc rễ trồi lên, hạ về dáng cũ
export function ult5(J, t) {
  const N = NHIP5; if (t > N.het) return false; const khep = em(t / .3), dang = em((t - N.cay - .1) / .6), nen = em((t - N.troi + .32) / .24), hat = em((t - N.troi + .06) / .12), ve = 1 - em((t - N.tan) / (N.het - N.tan)), h = Math.sin(t * 3) * .02; J.sangAn = khep * ve; J.gio = khep * ve * .9;
  for (const e of [1, -1]) { tay(J, e, V(e * .1, 1.86, .78), khep * ve); tay(J, e, V(e * (.95 + h), 2.2 + h, .4), dang * ve); tay(J, e, V(e * .6, 1.35, .72), nen * ve); tay(J, e, V(e * .72, 2.92, .42), hat * ve); }
  J.head.rotation.set((.16 * khep * (1 - dang) - .1 * dang + .16 * nen * (1 - hat) - .08 * hat) * ve, 0, 0); J.body.rotation.set((.06 * nen * (1 - hat) - .05 * hat) * ve, 0, 0); J.toc.rotation.set(0, 0, 0); return true;
}
