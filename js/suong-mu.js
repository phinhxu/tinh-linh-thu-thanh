// Model Vụ Ảnh (id 10): linh hồn hình thành từ màn sương. Tóc trắng tuyết bay lơ lửng, váy đen trơn ôm người, liền một mảnh từ cổ xuống; phần dưới tự chuyển dần thành sương, không có mép vải. KHÔNG có chân.
// Khối cứng (mặt, tay) ở đây; tóc, váy và sương tô trong js/vfx-suong-mu.js. Cỡ đầu bằng Cung Thủ, cả người lơ lửng nhẹ.
// Khớp: "la" "ra" bắp tay, "lb" "rb" cẳng tay, "toc" mái tóc.
import { NHIP10 } from './ult.js';
import * as THREE from 'three';
import { Mat, tay } from './mong-du.js';
export const PIVOT10 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.45, 2.02, 0], ra: [.45, 2.02, 0], lb: [0, -.44, 0, 'la'], rb: [0, -.44, 0, 'ra'], ll: [-.2, .8, 0], rl: [.2, .8, 0], toc: [0, 0, 0, 'head'] };
const DEN = '#1a1a22', DA = '#eef0f5', DA2 = '#dde1ea', TOC = '#f3f5f9', TOC2 = '#dfe4ec', PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k;
const thon = (w, d = .55) => t => w * (t < .12 ? .12 + t * 7.3 : t > d ? Math.max(.015, 1 - ((t - d) / (1 - d)) ** 1.5) : 1);

/* ---- tóc: mảng dài sau lưng quá hông, hai bên bay nhẹ theo gió, đuôi hơi xoăn, mái chéo mềm ---- */
const TOCG = (() => { const M = new Mat(); let q = 0; const lon = (p, w, det = .42, ra = V(0, .15, -1)) => M.dai(p, thon(w), { n: 30, m: 8, det, pha: q++ * 1.31, ra });
  for (let i = 0; i < 9; i++) { const k = i / 4 - 1, x = Math.abs(k), e = k < 0 ? -1 : 1, c = i % 3, s = Math.sin(i * 2.3) * .07; lon([[k * .06, 1.04, .02], [k * .36, .93, -.3 + x * .12], [k * .5, .52, -.5 + x * .15], [k * .54, .05, -.52 + x * .14], [k * .6 + s, -.5, -.54 + x * .1], [k * .72 - s, -1.12, -.66 + x * .06], [k * .86 + e * .06 + s, -1.6 - c * .1, -.74], [k * .95 + e * (.1 + c * .05), -1.92 - c * .05, -.74], [k * 1.0 + e * (.2 + c * .05), -2.12 - c * .04, -.68]], .235); }
  for (const e of [-1, 1]) { // hai bên: buông qua vai rồi bay ra
    lon([[e * .06, 1.05, .1], [e * .3, .97, .06], [e * .52, .62, .04], [e * .58, .05, .02], [e * .68, -.52, .02], [e * .86, -1.0, -.02], [e * 1.08, -1.38, -.04], [e * 1.32, -1.62, .0], [e * 1.52, -1.72, .04]], .185);
    lon([[e * .06, 1.05, .0], [e * .3, .97, -.1], [e * .54, .6, -.14], [e * .66, .0, -.24], [e * .86, -.48, -.36], [e * 1.14, -.88, -.44], [e * 1.42, -1.16, -.44], [e * 1.68, -1.26, -.4], [e * 1.88, -1.22, -.36]], .18);
    lon([[e * .06, 1.04, -.08], [e * .32, .94, -.2], [e * .56, .5, -.26], [e * .74, -.02, -.4], [e * 1.0, -.42, -.52], [e * 1.3, -.64, -.53], [e * 1.58, -.7, -.48], [e * 1.8, -.62, -.44]], .145); }
  // mái: rẽ lệch, hai mảng ôm trán
  const R = V(.2, .5, 1); lon([[-.1, 1.0, .16], [.1, .98, .36], [.3, .8, .43], [.44, .52, .4], [.485, .2, .34], [.5, -.1, .3], [.53, -.36, .32]], .15, .4, R); lon([[-.1, 1.0, .16], [-.24, .93, .37], [-.38, .74, .4], [-.46, .46, .37], [-.49, .14, .32], [-.5, -.2, .3], [-.54, -.5, .33]], .135, .4, R); lon([[-.08, .99, .2], [.04, .93, .41], [.17, .76, .455], [.27, .6, .44], [.36, .46, .42]], .105, .34, R); lon([[-.1, 1.0, .2], [-.15, .9, .41], [-.24, .74, .44], [-.33, .56, .425]], .085, .34, R);
  return M.geo(); })();
/* ---- váy: một mặt liền từ cổ tới đất, ôm vai, eo, hông rồi loe nhẹ và hóa thành sương. Mỗi vòng: [cao, nửa ngang, nửa dày] ---- */
const VAY = (() => { const L = [[2.34, .135, .135], [2.24, .14, .14], [2.17, .2, .165], [2.11, .335, .2], [2.02, .385, .22], [1.86, .37, .235], [1.7, .325, .215], [1.52, .275, .19], [1.36, .3, .205], [1.18, .35, .24], [1.0, .355, .25], [.8, .335, .245], [.6, .33, .255], [.42, .345, .28], [.27, .38, .325], [.14, .44, .39], [.04, .52, .47], [-.06, .6, .55]], C = new THREE.CatmullRomCurve3(L.map(([y, a, b]) => V(a, y, b))), P = [], I = [], n = 64, m = 40, e = .82, se = v => Math.sign(v) * Math.abs(v) ** e; for (let i = 0; i <= n; i++) { const p = C.getPoint(i / n); for (let j = 0; j <= m; j++) { const a = j / m * 2 * PI; P.push(se(Math.sin(a)) * p.x, p.y, se(Math.cos(a)) * p.z); } } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * (m + 1), b = a + m, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const k of [a, b]) N.setXYZ(k, x / l, y / l, z / l); } return g; })();
/* ---- sương cuốn quanh nửa dưới, mờ dần lên tới hông nên không thấy ranh giới với váy ---- */
const xoay = (L, n = 48) => new THREE.LatheGeometry(new THREE.CatmullRomCurve3(L.map(([r, y]) => V(r, y, 0))).getPoints(22).map(p => new THREE.Vector2(p.x, p.y)), n);
export const SUONG_G = { toc: TOCG, vay: VAY, loi: xoay([[1.5, -.08], [1.08, .0], [.78, .16], [.6, .4], [.53, .7], [.52, 1.05]]), vo: xoay([[1.85, -.09], [1.42, -.01], [.98, .14], [.74, .4], [.64, .8]]), vo2: xoay([[2.15, -.1], [1.75, -.04], [1.25, .06], [.92, .24], [.8, .5]]) };
export function suongMu(f) {
  f.joint = PIVOT10; const B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r);
  /* ---- tay áo dài trơn, ôm sát tới cổ tay; bàn tay nhợt thon ---- */
  for (const [a, b, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) { f.p(a, 'ball2', DEN, [0, -.03, 0], [.3, .3, .3]); B(a, DEN, 0, -.25, 0, .205, .4, .22); f.p(b, 'ball2', DEN, [0, 0, 0], [.225, .225, .235]); B(b, DEN, 0, -.23, 0, .18, .4, .19); B(b, DA, 0, -.45, 0, .135, .1, .135); B(b, DA, 0, -.54, .01, .15, .14, .145); for (let i = 0; i < 4; i++) B(b, i % 2 ? DA2 : DA, -.056 + i * .037, -.6 - [.075, .095, .09, .07][i], 0, .031, [.16, .2, .19, .15][i], .042); B(b, DA2, -e * .095, -.57, .03, .04, .13, .045, [0, 0, -e * .5]); }

  /* ---- mặt nhợt, thanh; mắt xám băng khép hờ, bình thản ---- */
  B('head', DA, 0, .42, 0, .82, .8, .78);
  for (const e of [-1, 1]) { B('head', '#ffffff', e * .2, .36, .395, .215, .18, .02); B('head', '#8fa3bd', e * .19, .355, .405, .16, .17, .02); B('head', '#cfe0f0', e * .19, .31, .412, .13, .075, .02); B('head', '#46546a', e * .19, .368, .418, .068, .1, .02); B('head', '#ffffff', e * .19 + .04, .412, .425, .045, .045, .02); B('head', '#eef7ff', e * .19 - .04, .305, .425, .028, .028, .02); B('head', DA2, e * .2, .463, .404, .22, .05, .022); B('head', '#353845', e * .2, .437, .412, .23, .024, .022); B('head', '#353845', e * .322, .424, .404, .035, .024, .02, [0, 0, -e * .25]); B('head', '#b9c2d0', e * .2, .555, .396, .16, .02, .015, [0, 0, -e * .05]); B('head', '#d9d6e6', e * .3, .215, .393, .13, .05, .015); }
  B('head', '#ccd2de', 0, .265, .395, .032, .024, .02); B('head', '#a88f9f', 0, .148, .396, .095, .026, .02);
  /* ---- chân tóc ---- */
  f.p('head', 'ball2', TOC, [0, .8, -.06], [.86, .42, .82]); B('head', TOC2, 0, .42, -.35, .8, .76, .16); for (const e of [-1, 1]) B('head', TOC2, e * .405, .48, -.12, .08, .56, .5); B('head', TOC, 0, .8, .33, .62, .1, .12);
}

/* ---- dáng: lơ lửng, hai tay lướt trên màn sương; đánh thường thì tay phải đẩy sương về phía quái ---- */
const em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export function dang10(J, t, a) {
  const n = Math.sin(t * 1.1), m = Math.sin(t * .8 + 1), q = J.at ?? 9, w = q < 1.5 ? em(q / .2) * (1 - em((q - .8) / .6)) : 0, d = q < 1.5 ? em((q - .2) / .14) * (1 - em((q - .5) / .4)) : 0; J.gio = w * .35; J.tan10 = 0; J.body.position.y = .12 + n * .045; J.body.rotation.set(w * .04, m * .04 - w * .1, n * .012); J.head.rotation.set(.06 + n * .02 - w * .03, m * .07 * (1 - w) + w * .07, .03 + n * .02); J.toc.rotation.set(-J.head.rotation.x * .6, -J.head.rotation.y * .5, -J.head.rotation.z * .7);
  J.ra.rotation.set(-.5 - n * .05, 0, .42 + m * .04); J.rb.rotation.set(-.55 - n * .06, 0, .22); J.la.rotation.set(-.2 + m * .05, 0, -.5 - n * .04); J.lb.rotation.set(-.4 - m * .06, 0, -.2); if (w) tay(J, 1, V(.26, 1.86 + d * .08, .84 + d * .2), w);
}
// Vạn Vật Tiêu Tán: từ từ nâng hai tay sang hai bên, thân dưới tan thành sương, cuối chiêu nhẹ nhàng hạ tay
export function ult10(J, t) {
  const N = NHIP10; if (t > N.het + .3) return false; const nang = em(t / .75), ve = 1 - em((t - N.co - .1) / (N.het + .2 - N.co)), h = Math.sin(t * 2.6) * .03; J.gio = nang * ve * 1.1; J.tan10 = em((t - .2) / .55) * ve;
  for (const e of [1, -1]) tay(J, e, V(e * (1.2 + h), 2.18 + h, .22), nang * ve); J.head.rotation.set(-.1 * nang * ve, 0, 0); J.body.rotation.set(-.03 * nang * ve, 0, 0); J.toc.rotation.set(.05 * nang * ve, 0, 0); return true;
}
