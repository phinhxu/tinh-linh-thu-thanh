// Model Tuyết Sơn (id 26): nữ thần tuyết kiểu Nhật cổ điển, trắng toàn thân, cỡ người lớn bằng Cung Thủ. Tóc trắng tuyết dài quá hông, mái ngố cắt bằng, hai bên lọn hime phồng, viên ngọc xanh dương trên mái, mắt xanh băng dài xếch,
// kimono trắng trơn cổ xếp lớp, obi trắng, tay áo rộng rủ dài. Không phụ kiện, không giáp.
// Khớp: "lb" "rb" cẳng tay, "tl" "tr" thân tay áo rủ (luôn rủ xuống theo trọng lực dù tay xoay hướng nào), "toc" mái tóc.
import * as THREE from 'three';
import { NHIP26 } from './ult.js';
import { Mat, tay } from './mong-du.js';
export const PIVOT26 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.38, 2.0, 0], ra: [.38, 2.0, 0], lb: [0, -.44, 0, 'la'], rb: [0, -.44, 0, 'ra'], tl: [0, 0, 0, 'lb'], tr: [0, 0, 0, 'rb'], ll: [-.12, .6, 0], rl: [.12, .6, 0], toc: [0, 0, 0, 'head'] };
const DA = '#fcf8f7', DA2 = '#e7e2e4', TOC = '#f7f8f9', TOC2 = '#e3e6e9', PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k;
const thon = (w, d = .55) => t => w * (t < .12 ? .12 + t * 7.3 : t > d ? Math.max(.02, 1 - ((t - d) / (1 - d)) ** 1.7) : 1);
/* ---- tóc dài buông tự nhiên: sau lưng quá hông, hai mảng trước vai, đuôi uốn cong mềm ---- */
const TOCG = (() => { const M = new Mat(); let q = 0; const lon = (p, w, det = .44, ra = V(0, .15, -1), d = .55) => M.dai(p, thon(w, d), { n: 36, m: 8, det, pha: q++ * 1.31, ra });
  // sau lưng hai lớp: lớp trong đều sợi, lớp ngoài lọn mảnh so le
  for (const [n, w, lui, dai_] of [[13, .165, 0, 0], [12, .12, -.055, .06]]) for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1, x = Math.abs(k), e = k < 0 ? -1 : 1, c = (i * 7 % 5) * .055 - dai_, s = Math.sin(i * 2.7 + n) * .035; lon([[k * .05, 1.08, .02], [k * .33, .99, -.28 + x * .14 + lui], [k * .52, .55, -.49 + x * .2 + lui], [k * .54 + s * .4, .02, -.52 + x * .17 + lui], [k * .52 - s, -.5, -.52 + x * .06 + lui], [k * .56 + s, -1.02, -.55 + x * .04 + lui], [k * .62 + e * .03 - s, -1.45 - c, -.6 + lui], [k * .68 + e * .12, -1.7 - c, -.58 + lui], [k * .7 + e * .24 + s, -1.78 - c * .9, -.5 + lui]], w, .5); }
  // trước vai và hai bên: mỗi bên năm lọn mảnh nối nhau
  for (const e of [-1, 1]) { for (let a = 0; a < 3; a++) { const d = a * .055, h = a * .07; lon([[e * .03, 1.07, .12 - d], [e * (.27 + d * .3), .99, .29 - d], [e * (.46 + d * .5), .72, .33 - d * 1.4], [e * (.48 + d * .8), .32, .27 - d * 1.4], [e * (.43 + d), -.08, .27 - d], [e * (.385 + d), -.42, .34 - d], [e * (.38 + d), -.82 + h * .4, .35 - d], [e * (.42 + d), -1.18 + h, .33 - d], [e * (.52 + d), -1.38 + h, .31 - d], [e * (.64 + d), -1.4 + h, .31 - d]], .085, .55, V(e * .4, .4, 1), .5); }
    for (let a = 0; a < 3; a++) { const d = a * .07; lon([[e * .04, 1.06, .02], [e * .34, .97, .06 - d], [e * .53, .62, -d], [e * .57, .15, -.14 - d], [e * (.58 + d * .3), -.35, -.3 - d], [e * (.66 + d * .4), -.8 - d, -.36 - d], [e * (.8 + d * .3), -1.16 - d, -.36 - d], [e * (.98 - d * .3), -1.32 - d, -.3 - d], [e * (1.12 - d * .6), -1.28 - d, -.26 - d]], .1, .5, V(e, .3, .3), .5); } }
  // mái ngố: tám lọn thẳng cắt bằng ngang mày. hai bên: lọn hime cắt ngang má, phồng ra
  const cat = w => t => w * (t < .1 ? .3 + t * 7 : t > .982 ? Math.max(.02, (1 - t) / .018) : 1), ngang = (p, w, det, ra) => M.dai(p, cat(w), { n: 44, m: 10, det, pha: q++ * 1.31, ra });
  { const o = M.n, n = 22, m = 90; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const t = i / n, v = j / m, x = (v - .5) * .92, C = new THREE.CatmullRomCurve3([V(x * .1, 1.12, .02), V(x * .55, 1.1, .3), V(x * .9, .97, .475 - x * x * .2), V(x, .78, .525 - x * x * .25), V(x, .565, .515 - x * x * .25), V(x, .555, .44 - x * x * .2)]), p = C.getPoint(t), g = Math.abs(Math.cos(v * PI * 11)); M.P.push(p.x, p.y + (t > .75 && t < .99 ? .014 * (1 - g) : 0), p.z + .024 * g * Math.min(1, t * 2) * (t > .97 ? 0 : 1)); M.K.push(t * .9, v * 2.75 + .125, 3); } M.luoi(o, n, m); }
  for (const e of [-1, 1]) { // mảng trước nằm sát mép mặt, che kín tóc trong; hai mảng sau tạo độ phồng
    M.dai([[e * .24, 1.0, .2], [e * .36, .96, .34], [e * .475, .82, .45], [e * .53, .56, .49], [e * .535, .28, .495], [e * .51, .02, .49], [e * .495, -.09, .485]], t => .185 * (t < .4 ? .35 + t * 1.625 : t > .982 ? Math.max(.02, (1 - t) / .018) : 1), { n: 44, m: 12, det: .4, pha: q++ * 1.31, ra: V(e * .3, .1, 1) }); for (const [z, w, x] of [[.27, .14, .05], [.1, .14, .04]]) ngang([[e * .05, 1.12, z * .4], [e * .32, 1.07, z * .85], [e * (.53 + x), .86, z], [e * (.625 + x), .56, z + .015], [e * (.655 + x), .28, z + .02], [e * (.6 + x), .0, z + .02], [e * (.575 + x), -.09, z + .02]], w, .6, V(e, .12, .1)); } return M.geo(); })();
/* ---- thân kimono và obi. mỗi vòng [cao, nửa ngang, nửa dày]. k = (dọc, ngang, 0) ---- */
const bau = (L, n, m) => { const M = new Mat(), C = new THREE.CatmullRomCurve3(L.map(([y, a, b]) => V(a, y, b))); for (let i = 0; i <= n; i++) { const t = i / n, p = C.getPoint(t); for (let j = 0; j <= m; j++) { const a = j / m * TAU; M.P.push(Math.sin(a) * p.x, p.y, Math.cos(a) * p.z); M.K.push(t, j / m, p.y); } } M.luoi(0, n, m); return M.geo(); };
const AO = bau([[2.24, .15, .14], [2.15, .27, .18], [2.05, .35, .22], [1.88, .34, .235], [1.68, .305, .22], [1.45, .29, .21], [1.2, .32, .235], [.95, .335, .25], [.65, .315, .245], [.35, .33, .27], [.12, .375, .32], [.03, .4, .345]], 60, 72), OBI = bau([[1.63, .3, .215], [1.625, .325, .24], [1.45, .325, .245], [1.27, .34, .255], [1.265, .31, .23]], 16, 56);
// cổ áo xếp lớp: vạt trái đè vạt phải, ba lớp mỏng
const CO = (() => { const M = new Mat(), R = [[2.3, .13, .13], [2.24, .15, .14], [2.15, .27, .18], [2.05, .35, .22], [1.88, .34, .235], [1.68, .305, .22], [1.6, .3, .215]], mat = (g, y, o) => { let k = 0; while (k < R.length - 2 && y < R[k + 1][0]) k++; const [y0, a0, b0] = R[k], [y1, a1, b1] = R[k + 1], f = (y0 - y) / (y0 - y1), a = g / 180 * PI; return [Math.sin(a) * (mix(a0, a1, f) + o), y, Math.cos(a) * (mix(b0, b1, f) + o)]; };
  for (const [e, k, o] of [[-1, 2, .0], [-1, 1, .008], [-1, 0, .016], [1, 1, .024], [1, 0, .034]]) M.dai([[176, 2.27], [140, 2.265], [105, 2.25], [78, 2.215], [56, 2.13], [38, 2.02], [21, 1.89], [4, 1.76], [-14, 1.62]].map(([g, y]) => mat(e * (g - k * 6 * (g < 100 ? 1 : .2)), y + k * .022, o + .012)), () => .05, { n: 52, m: 4, det: .24, pha: k, ra: V(e * .35, .45, 1) }); return M.geo(); })();
/* ---- tay áo: ống trên ôm vai, thân tay áo là túi vải dẹt chạy dọc cẳng tay rồi rủ sâu xuống ---- */
const ONG = bau([[.1, .02, .02], [.09, .12, .13], [-.04, .165, .17], [-.26, .17, .175], [-.46, .165, .17]], 18, 32);
const em0 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const TAY = (() => { const M = new Mat(), n = 22, m = 40, o = 0; for (let i = 0; i <= n; i++) { const t = i / n, H = .33 + .72 * Math.min(1, t * 1.5) ** 1.3, x = -.1 + t * .5; for (let j = 0; j <= m; j++) { const a = j / m * TAU, c = Math.cos(a), s = Math.sin(a), sau = (1 - c) / 2, y = .13 - H * sau, kin = em0((sau - .3) / .12) * em0((t - .78) / .2), z = s * mix(.145, .06, sau) * (1 + .18 * Math.sin(t * 7) * sau) * (1 - .94 * kin); M.P.push(x + sau * (.03 + .1 * t), y, z); M.K.push(t, j / m, 1); } } M.luoi(o, n, m); return M.geo(); })();
// nơ obi sau lưng: hộp vải gấp (taiko) và đuôi ngắn
export const TS = { toc: TOCG, ao: AO, obi: OBI, co: CO, ong: ONG, tay: TAY };
export function tuyetSon(f) {
  f.joint = PIVOT26; const B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r);
  B('body', DA, 0, 2.24, 0, .165, .3, .165); f.p('body', 'cyl', '#dfe4e8', [0, 1.445, 0], [.67, .035, .505]); B('body', '#ffffff', 0, 1.445, .262, .09, .055, .03);
  f.p('body', 'cylx', '#ffffff', [0, 1.47, -.31], [.44, .34, .2]); f.p('body', 'cylx', '#eef1f3', [0, 1.36, -.32], [.36, .2, .2]); B('body', '#f7f9fa', 0, 1.12, -.3, .3, .24, .05, [.08, 0, 0]); f.p('body', 'cylx', '#dfe4e8', [0, 1.46, -.32], [.445, .04, .22]);
  for (const [b, e] of [['lb', -1], ['rb', 1]]) { B(b, DA, 0, -.3, 0, .115, .3, .12); B(b, DA, 0, -.48, .005, .135, .13, .125); for (let i = 0; i < 4; i++) B(b, i % 2 ? DA2 : DA, -.051 + i * .034, -.54 - [.075, .095, .09, .07][i], 0, .028, [.16, .2, .19, .15][i], .038); B(b, DA2, -e * .086, -.51, .03, .036, .13, .042, [0, 0, -e * .45]); }
  for (const a of ['ll', 'rl']) { B(a, '#ffffff', 0, -.56, .1, .15, .09, .3); B(a, '#e4e8ec', 0, -.61, .1, .17, .03, .34); }
  /* ---- mặt: mắt dài hẹp, đuôi xếch, đồng tử sắc; mày mảnh cong; môi nhạt khép ---- */
  B('head', DA, 0, .42, 0, .82, .8, .78);
  for (const e of [-1, 1]) { const r = e * .13; B('head', '#ffffff', e * .205, .375, .394, .25, .105, .02, [0, 0, r]); B('head', '#7fb4d2', e * .195, .374, .404, .125, .115, .02); B('head', '#bfe3f4', e * .195, .345, .411, .1, .05, .02); B('head', '#1f3a4e', e * .195, .378, .417, .042, .088, .02); B('head', '#ffffff', e * .195 + .032, .402, .424, .028, .028, .02);
    B('head', '#4b5662', e * .205, .432, .414, .27, .028, .022, [0, 0, r]); B('head', '#4b5662', e * .348, .462, .405, .07, .022, .02, [0, 0, e * .42]); B('head', '#9aa5b0', e * .215, .322, .416, .2, .01, .02, [0, 0, r * .8]); B('head', '#b4bcc4', e * .15, .512, .397, .12, .02, .015, [0, 0, e * .2]); B('head', '#b4bcc4', e * .27, .528, .397, .13, .018, .015, [0, 0, e * .04]); }
  B('head', DA2, 0, .25, .396, .03, .035, .02); B('head', '#b79aa2', 0, .148, .397, .1, .018, .02); B('head', '#d3bcc1', 0, .13, .396, .066, .018, .02);
  /* ---- viên ngọc xanh dương hình thoi đính trên mái ---- */
  const ngoc = (j, x, y, z, k, vien, dam, sang) => { f.p(j, 'octa', vien, [x, y, z], [.21 * k, .27 * k, .09 * k]); f.p(j, 'octa', dam, [x, y, z + .014 * k], [.165 * k, .215 * k, .11 * k]); f.p(j, 'octa', sang, [x, y - .012 * k, z + .036 * k], [.085 * k, .11 * k, .085 * k]); };
  ngoc('head', 0, .8, .585, 1, '#dfe7ee', '#1f6fe0', '#6cc0ff');
  // ba viên ngọc ở cổ, viên giữa to hơn, xanh nhạt hơn viên trên mái
  // áp sát da: nghiêng theo mặt ngực, gần như phẳng
  const dinh = (x, y, z, g, k) => { const u = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.36, g, 0, 'YXZ')), n = V(0, 0, 1).applyQuaternion(u); [['#e9eff4', .21, .27, 0], ['#8fcdf0', .165, .215, .004], ['#d6f0ff', .085, .11, .011]].forEach(([c, w, h, o]) => f.p('body', 'octa', c, [x + n.x * o, y + n.y * o, z + n.z * o], [w * k, h * k, .034], u.toArray())); };
  dinh(0, 2.03, .224, 0, .72); for (const e of [-1, 1]) dinh(e * .086, 2.12, .185, e * .32, .46);
  B('head', TOC, 0, .76, .4, .84, .32, .06); f.p('head', 'ball2', TOC, [0, .8, -.06], [.86, .43, .83]); B('head', TOC2, 0, .3, -.35, .74, .56, .12); for (const e of [-1, 1]) B('head', TOC2, e * .4, .4, -.12, .06, .5, .46);
}
/* ---- tay áo luôn rủ xuống: trục x dọc cẳng tay, trục y gần thẳng đứng ---- */
const _a = new THREE.Quaternion(), _m = new THREE.Matrix4(), X = V(0, 0, 0), Y = V(0, 0, 0), Z = V(0, 0, 0);
function ru(J, lac) { for (const [A, B, T, e] of [['la', 'lb', 'tl', -1], ['ra', 'rb', 'tr', 1]]) { _a.copy(J[A].quaternion).multiply(J[B].quaternion); X.set(0, -1, 0).applyQuaternion(_a); Y.set(e * .12, 1, .32 + lac); Y.addScaledVector(X, -Y.dot(X)).normalize(); Z.crossVectors(X, Y); J[T].quaternion.copy(_a).invert().multiply(new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(X, Y, Z))); } }
/* ---- dáng: đứng thẳng, lơ lửng rất thấp, hai bàn tay đặt nhẹ trước thân; đánh thường chỉ một tay nâng lên rồi khẽ đẩy ---- */
const em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export function dang26(J, t) {
  const n = Math.sin(t * .95), m = Math.sin(t * .6 + 1), q = J.at ?? 9, w = q < 1.6 ? em(q / .28) * (1 - em((q - .95) / .6)) : 0, d = q < 1.6 ? em((q - .42) / .12) * (1 - em((q - .8) / .5)) : 0; J.gio = w * .22;
  J.body.position.set(0, .09 + n * .03, 0); J.body.rotation.set(0, m * .02 - d * .1, 0); J.head.rotation.set(.03 + n * .01 - w * .02, m * .04 * (1 - w) + d * .09, 0); J.toc.rotation.set(-J.head.rotation.x * .6, -J.head.rotation.y * .5, 0);
  tay(J, 1, V(.09, 1.36 + n * .01, .47), 1); tay(J, -1, V(-.09, 1.4 + n * .01, .5), 1); if (w) tay(J, -1, V(-.2 - d * .06, 1.86 + d * .06, .62 + d * .36), w);
  J.ll.rotation.set(.04, 0, 0); J.rl.rotation.set(.04, 0, 0); ru(J, n * .05 - d * .25);
}
// Tuyết Vũ: nâng một tay ngang ngực, mở lòng bàn tay về phía đàn quái, giữ yên tới khi tinh thể cuối rơi rồi hạ tay
export function ult26(J, t) {
  const N = NHIP26; if (t > N.het) return false; const w = em(t / .35) * (1 - em((t - N.het + .55) / .55)), mo = em((t - N.vong + .1) / .3), h = Math.sin(t * 2) * .012; J.gio = w * .45; J.body.position.y += .1 * w; J.body.rotation.y *= 1 - w; J.head.rotation.x += (-.05 * mo) * w; J.head.rotation.y *= 1 - w;
  tay(J, -1, V(-.18, 1.84, .56).lerp(V(-.46, 2.06 + h, .98), mo), w); ru(J, -.2 * mo * w); return true;
}
