// Model Sa Thần (id 30): nữ thần sa mạc nhỏ nhắn, thiết kế riêng. Tóc đen dài ngang lưng chẻ mái giữa, viên ngọc đỏ tròn giữa trán, mắt xếch lạnh;
// trang phục Ấn Độ vàng trơn: áo ngắn, quần phồng túm cổ chân; chồng kiềng ôm cổ và vòng tay đồng đỏ, đai và chuông cổ chân vàng đồng; một vòng cát xoay quanh cổ tay phải.
// Khớp: "lb" "rb" cẳng tay, "toc" mái tóc, "khan" dải vải sau lưng.
import * as THREE from 'three';
import { NHIP30 } from './ult.js';
import { Mat, tay } from './mong-du.js';
export const PIVOT30 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.4, 2.02, 0], ra: [.4, 2.02, 0], lb: [0, -.44, 0, 'la'], rb: [0, -.44, 0, 'ra'], ll: [-.18, 1.04, 0], rl: [.18, 1.04, 0], toc: [0, 0, 0, 'head'], khan: [0, 1.98, -.2] };
const DA = '#e6b78c', DA2 = '#cc976c', TOC = '#241d20', VANG = '#e8b84a', VANG2 = '#ffe59a', NAU = '#8a5a30', NGA = '#fbf1da', PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const thon = (w, d = .55) => t => w * (t < .12 ? .12 + t * 7.3 : t > d ? Math.max(.02, 1 - ((t - d) / (1 - d)) ** 1.7) : 1);
/* ---- tóc đen dài ngang lưng, hai mái chẻ giữa vuốt sang hai bên ---- */
const TOCG = (() => { const M = new Mat(); let q = 0; const lon = (p, w, det = .5, ra = V(0, .15, -1), d = .6) => M.dai(p, thon(w, d), { n: 32, m: 8, det, pha: q++ * 1.31, ra });
  for (const [n, w, lui, c0] of [[13, .165, 0, 0], [10, .115, -.05, .05]]) for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1, x = Math.abs(k), e = k < 0 ? -1 : 1, c = (i * 7 % 5) * .035 - c0, s = Math.sin(i * 2.7 + n) * .035; lon([[k * .05, 1.09, .02], [k * .33, 1.0, -.28 + x * .14 + lui], [k * .52, .57, -.49 + x * .2 + lui], [k * .56 + s * .4, .08, -.52 + x * .18 + lui], [k * .6 - s, -.36, -.54 + x * .12 + lui], [k * .64 + s + e * .02, -.74 - c, -.58 + x * .06 + lui], [k * .66 + e * .1, -.98 - c, -.56 + x * .04 + lui], [k * .66 + e * .2, -1.06 - c, -.48 + lui]], w); }
  // da đầu trước: tóc chải từ đường ngôi (chạy từ đỉnh xuống sát trán) sang hai bên, phủ kín tới chân tóc
  for (const e of [-1, 1]) { const o = M.n, n = 16, m = 40; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const t = i / n, v = j / m, y0 = 1.1 - .03 * v - .235 * v ** 3, z0 = .425 * Math.sin(v * PI / 2), y3 = .84 - .16 * v, z3 = .2 + .225 * v, L = (k, a, b) => a + (b - a) * k, C = new THREE.CatmullRomCurve3([V(e * .002, y0, z0), V(e * .15, L(.2, y0, y3) + .035, L(.2, z0, z3) + .025), V(e * .32, L(.55, y0, y3) + .045, L(.55, z0, z3) + .025), V(e * .46, y3, z3)]), p = C.getPoint(t), g = Math.abs(Math.cos(v * PI * 6)) * Math.min(1, t * 5); M.P.push(p.x, p.y + .01 * g, p.z + .014 * g); M.K.push(t * .5, v * 1.6 + .125, 7 + e); } M.luoi(o, n, m); }
  for (const e of [-1, 1]) { for (let a = 0; a < 3; a++) { const d = a * .06; lon([[e * .04, 1.08, .1 - d], [e * .32, 1.0, .22 - d], [e * (.52 + d * .3), .72, .2 - d], [e * (.58 + d * .4), .3, .1 - d], [e * (.6 + d * .6), -.12, .04 - d], [e * (.62 + d * .8), -.5 - d, .04 - d], [e * (.7 + d), -.8 - d, .06 - d], [e * (.82 + d), -.9 - d, .1 - d]], .1, .5, V(e, .3, .3), .55); }
    // mái chẻ
    lon([[e * .025, 1.12, .14], [e * .17, 1.1, .42], [e * .35, .94, .55], [e * .48, .7, .555], [e * .55, .42, .52], [e * .58, .14, .46], [e * .6, -.12, .4]], .115, .45, V(e * .3, .5, 1), .42); lon([[e * .02, 1.11, .2], [e * .11, 1.07, .47], [e * .26, .93, .575], [e * .39, .74, .585], [e * .475, .53, .555], [e * .51, .34, .53]], .065, .45, V(e * .25, .5, 1), .4); }
  return M.geo(); })();
/* ---- khối bầu dục nhiều vòng [cao, nửa ngang, nửa dày]. k = (dọc, ngang, 0) ---- */
const bau = (M, L, n, m, ly = 0, so = 0) => { const C = new THREE.CatmullRomCurve3(L.map(([y, a, b]) => V(a, y, b))), o = M.n; for (let i = 0; i <= n; i++) { const t = i / n, p = C.getPoint(t); for (let j = 0; j <= m; j++) { const a = j / m * TAU, r = 1 + ly * Math.sin(t * PI) * Math.cos(a * so + t * 1.4); M.P.push(Math.sin(a) * p.x * r, p.y, Math.cos(a) * p.z * r); M.K.push(t, j / m, p.y); } } M.luoi(o, n, m); return M; };
const VONGAO = [[2.2, .17, .15], [2.12, .28, .19], [2.03, .345, .225], [1.86, .335, .24], [1.66, .28, .21], [1.47, .25, .19], [1.3, .285, .215], [1.1, .335, .25], [1.0, .33, .25]];
const AO = bau(new Mat(), VONGAO, 40, 64).geo(), CHOLI = bau(new Mat(), [[2.17, .235, .182], [2.12, .295, .205], [2.03, .36, .243], [1.86, .352, .258], [1.7, .312, .235], [1.6, .284, .216], [1.575, .28, .212], [1.572, .262, .2]], 30, 72).geo();
const QUAN = bau(new Mat(), [[.1, .15, .19], [.02, .21, .25], [-.2, .275, .3], [-.44, .295, .315], [-.6, .25, .27], [-.7, .14, .155], [-.74, .12, .135], [-.78, .13, .145]], 30, 80, .05, 11).geo(), // ống tay phồng rời: chun ở giữa bắp tay và trên khuỷu, để hở vai
  TAYAO = bau(new Mat(), [[-.1, .096, .1], [-.115, .108, .112], [-.145, .108, .112], [-.17, .15, .155], [-.25, .205, .21], [-.33, .195, .2], [-.4, .125, .13], [-.425, .105, .11], [-.455, .105, .11], [-.465, .095, .1]], 34, 56, .05, 9).geo();
const dai = (P, w, o = {}) => { const M = new Mat(); P.forEach((p, i) => M.dai(p, typeof w === 'function' ? w : () => w, { n: 40, m: 6, det: .06, pha: i * 2, ra: V(0, .1, 1), ...o })); return M.geo(); };
const matAo = (g, y, o) => { let k = 0; while (k < VONGAO.length - 2 && y < VONGAO[k + 1][0]) k++; const [y0, a0, b0] = VONGAO[k], [y1, a1, b1] = VONGAO[k + 1], f = Math.max(0, (y0 - y) / (y0 - y1)), a = g / 180 * PI; return [Math.sin(a) * (a0 + (a1 - a0) * f + o), y, Math.cos(a) * (b0 + (b1 - b0) * f + o)]; };
// hai dây áo vắt qua vai
const DAY = (() => { const M = new Mat(); for (const e of [-1, 1]) M.dai([[47, 1.88], [50, 1.96], [56, 2.04], [68, 2.1], [92, 2.13], [118, 2.09], [132, 1.99], [138, 1.87]].map(([g, y]) => matAo(e * g, y, .022)), () => .044, { n: 40, m: 6, det: .3, pha: e, ra: V(e * .5, .6, .6) }); return M.geo(); })();
// bảy chiếc kiềng xếp khít thành một chồng ôm kín cổ, loe nhẹ ở chân cổ
const KIENG = (() => { const M = new Mat(); for (let i = 0; i < 7; i++) { const k = i / 6, a = .128 + .07 * k ** 2.2, y = 2.352 - i * .0305; M.dai(Array.from({ length: 25 }, (_, n) => { const v = n / 24 * TAU + PI; return [Math.sin(v) * a, y - Math.cos(v) * .012 * k, Math.cos(v) * a * .97]; }), () => .0168, { n: 56, m: 10, det: 1, pha: i, ra: V(0, 1, 0) }); } return M.geo(); })();
const vai = (t, w) => w * (.55 + .45 * Math.sin(Math.min(1, t * 1.6) * PI / 2)) * (t > .84 ? 1 - ((t - .84) / .16) ** 2 * .7 : 1);
// các dải vải dài bay phía sau: hai từ vai, hai từ lưng
const KHAN = dai([[[-.26, .1, .02], [-.5, .0, -.2], [-.92, -.3, -.4], [-1.3, -.24, -.6], [-1.66, -.62, -.72], [-2.06, -.56, -.9], [-2.3, -.82, -1.0]], [[.26, .1, .02], [.52, .02, -.2], [.9, -.2, -.42], [1.32, -.46, -.56], [1.68, -.32, -.76], [2.04, -.66, -.86], [2.36, -.58, -1.0]], [[-.1, -.68, -.02], [-.32, -.9, -.32], [-.7, -1.28, -.5], [-1.08, -1.3, -.74], [-1.42, -1.6, -.84]], [[.1, -.68, -.02], [.36, -.94, -.34], [.72, -1.16, -.56], [1.1, -1.44, -.7], [1.5, -1.4, -.88]]], t => vai(t, .15), { n: 52, ra: V(0, 1, .3) });
// hai dải cát mỏng xoay quanh chân
const CATCHAN = dai([0, 1].map(k => Array.from({ length: 15 }, (_, i) => { const t = i / 14, a = k * PI + t * TAU * 1.15, r = .5 + .26 * t; return [Math.sin(a) * r, .1 + t * .62, Math.cos(a) * r]; })), t => .05 * Math.sin(t * PI) ** .6 + .004, { n: 70, ra: V(0, 1, 0) });
export const BC = { toc: TOCG, ao: AO, quan: QUAN, tayao: TAYAO, choli: CHOLI, day: DAY, kieng: KIENG, khan: KHAN, chan: CATCHAN };
export function baoCat(f) {
  f.joint = PIVOT30; f.scale = .9; const B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r), O = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'ball2', c, [x, y, z], [w, h, d], r);
  const DONG = '#c98a3c', DAM = '#8f5a24';
  /* ---- tay thon: bao bắp tay vàng đồng, chồng vòng ở cổ tay trái; cổ tay phải để trống cho vòng cát ---- */
  for (const [a, b, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) { f.p(a, 'ball2', DA, [0, -.02, 0], [.185, .2, .19]); B(a, DA, 0, -.23, 0, .155, .44, .165); O(b, DA, 0, 0, 0, .165, .165, .17); B(b, DA, 0, -.21, 0, .14, .4, .15);
    if (e > 0) for (let i = 0; i < 5; i++) f.p(b, 'cyl', ['#c4603a', '#9c4226', '#e08d62', '#9c4226', '#c4603a'][i], [0, -.25 - i * .036, 0], [.205, .022, .215]); B(b, DA, 0, -.47, .005, .145, .13, .135); for (let i = 0; i < 4; i++) B(b, i % 2 ? DA2 : DA, -.054 + i * .036, -.53 - [.07, .09, .085, .065][i], 0, .03, [.15, .19, .18, .14][i], .04); B(b, DA2, -e * .09, -.5, .03, .04, .12, .045, [0, 0, -e * .5]); }
  /* ---- vòng cổ mảnh hai tầng; đai vàng đồng nhiều mắt, chuỗi rủ và chuông nhỏ ---- */
  for (const [y, w, d, c] of [[1.285, .66, .505, DONG], [1.33, .635, .485, VANG], [1.24, .69, .525, VANG]]) f.p('body', 'cyl', c, [0, y, 0], [w, c === DONG ? .08 : .022, d]); for (let i = -4; i <= 4; i++) { const p = matAo(i * 17, 1.285, .035); f.p('body', 'octa', i ? VANG2 : '#fff0bd', p, i ? [.07, .075, .04] : [.13, .13, .07], [0, i * 17 / 180 * PI, 0]); }
  for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const p = matAo(e * (30 + i * 19), 1.2, .05), L = .1 + .05 * Math.sin((i + .5) / 4 * PI); B('body', VANG, p[0], 1.2 - L / 2, p[2], .012, L, .012); f.p('body', 'cone2', DONG, [p[0], 1.17 - L, p[2]], [.05, .055, .05]); O('body', VANG2, p[0], 1.14 - L, p[2], .024, .024, .024); }
  /* ---- chân trần, hai hàng chuông múa ở cổ chân ---- */
  for (const a of ['ll', 'rl']) { B(a, DA, 0, -.86, 0, .135, .18, .14); f.p(a, 'cyl', VANG, [0, -.765, 0], [.275, .045, .3]); for (const [y, k] of [[-.835, 0], [-.885, .5]]) { f.p(a, 'cyl', DONG, [0, y + .018, 0], [.185, .016, .19]); for (let i = 0; i < 9; i++) { const g = (i + k) / 9 * TAU; O(a, i % 2 ? VANG : DONG, Math.sin(g) * .098, y, Math.cos(g) * .1, .046, .046, .046); } } B(a, DA, 0, -.975, .06, .15, .1, .3); for (let i = 0; i < 4; i++) B(a, DA2, -.045 + i * .03, -1.0, .213, .006, .03, .006); }
  /* ---- mặt: mắt dài hẹp xếch, kẻ đậm, lạnh lùng; mày sắc; môi khép ---- */
  B('head', DA, 0, .42, .04, .82, .8, .7); B('body', DA2, 0, 2.24, 0, .17, .3, .17);
  for (const e of [-1, 1]) { const g = e * .17; B('head', '#fff8ea', e * .205, .375, .394, .25, .105, .02, [0, 0, g]); B('head', '#c07a1c', e * .192, .375, .404, .125, .115, .02); B('head', '#f7bf45', e * .192, .346, .411, .1, .05, .02); B('head', '#3a1c0a', e * .192, .378, .417, .04, .092, .02); B('head', '#ffffff', e * .192 + .032, .404, .424, .026, .026, .02);
    B('head', '#33190c', e * .207, .435, .414, .275, .036, .022, [0, 0, g]); B('head', '#33190c', e * .355, .474, .405, .085, .028, .02, [0, 0, e * .5]); B('head', '#33190c', e * .215, .318, .412, .22, .016, .02, [0, 0, g]); B('head', VANG, e * .27, .505, .4, .12, .014, .012, [0, 0, e * .3]); B('head', '#2a1a14', e * .145, .56, .397, .13, .028, .016, [0, 0, e * .32]); B('head', '#2a1a14', e * .275, .59, .397, .15, .024, .016, [0, 0, e * .1]); }
  B('head', DA2, 0, .25, .396, .03, .04, .02); B('head', '#9a4434', 0, .148, .397, .12, .022, .02); B('head', '#b85c48', 0, .128, .396, .08, .02, .02);
  /* ---- chân tóc; lõi thu nhỏ để không lồi ra ngoài tóc ---- */
  O('head', TOC, 0, .78, -.05, .84, .44, .8); B('head', TOC, 0, .3, -.35, .74, .56, .12); for (const e of [-1, 1]) B('head', TOC, e * .4, .42, -.12, .06, .5, .46);
  /* ---- viên ngọc tròn đỏ giữa trán ---- */
  f.p('head', 'cyl', VANG, [0, .715, .392], [.135, .03, .135], [PI / 2, 0, 0]); O('head', '#c8141f', 0, .715, .408, .108, .108, .07); O('head', '#ff5a55', .012, .7, .432, .055, .055, .03); O('head', '#ffffff', -.022, .738, .436, .024, .024, .014);
}
/* ---- dáng: lơ lửng thấp, hai tay mở nhẹ, lòng bàn tay úp xuống như giữ cát bên dưới ---- */
const em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export function dang30(J, t) {
  const n = Math.sin(t * 1.2), m = Math.sin(t * .8 + 1), h = Math.sin(t * 1.2 - .8), q = J.at ?? 9, w = q < 1.4 ? em(q / .22) * (1 - em((q - .8) / .55)) : 0, d = q < 1.4 ? em((q - .36) / .1) * (1 - em((q - .7) / .4)) : 0; J.gio = w * .3; J.cat30 = 1 + w * .7;
  J.body.position.set(0, .2 + n * .05, 0); J.body.rotation.set(w * .02 + d * .06, m * .03 + w * .24 - d * .42, 0); J.head.rotation.set(.03 + n * .015, m * .05 - w * .2 + d * .38, 0); J.toc.rotation.set(-h * .02, 0, -m * .02); J.khan.rotation.set(h * .05, m * .05, 0);
  tay(J, 1, V(.86, 1.46 + h * .03, .42), 1); tay(J, -1, V(-.86, 1.46 + h * .03, .42), 1); if (w) tay(J, -1, V(-.74 + d * .5, 2.28 - d * .2, .08 + d * .86), w); J.lb.rotation.y += 0;
  J.ll.rotation.set(.05 + h * .03, 0, -.04); J.rl.rotation.set(.16 - h * .03, 0, .04);
}
// Thiên Sa Giáng Thế: bay lên, dang hai tay úp xuống, nâng cao gọi cột cát, khép hai bàn tay, bung ra rồi từ từ hạ xuống
export function ult30(J, t) {
  const N = NHIP30; if (t > N.het) return false; const w = em(t / .4) * (1 - em((t - N.het + .55) / .55)), nang = em((t - .55) / .7), kh = em((t - N.khep) / (N.no - N.khep - .06)), bung = em((t - N.no) / .16), h = Math.sin(t * 2.4) * .03; J.gio = w * (.5 + .5 * nang); J.cat30 = 1 + w * 1.4;
  J.body.position.y += (.55 + .35 * nang) * w; J.body.rotation.x += (-.05 * nang + .12 * kh * (1 - bung)) * w; J.body.rotation.y *= 1 - w; J.head.rotation.x += (-.14 * nang * (1 - kh) + .12 * kh * (1 - bung)) * w; J.head.rotation.y *= 1 - w; J.ll.rotation.x += .12 * w; J.rl.rotation.x += .22 * w; J.khan.rotation.x += .22 * w;
  for (const e of [-1, 1]) { const T = V(e * (1.16 + h), 1.72, .25).lerp(V(e * 1.02, 2.62 + h, .3), nang).lerp(V(e * .1, 2.0, .78), kh).lerp(V(e * 1.12, 2.1 + h, .4), bung); tay(J, e, T, w); } return true;
}
