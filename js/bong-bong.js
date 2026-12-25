// Model Bong Bóng (id 25): tiểu tinh linh nước, thiết kế riêng, nhỏ bằng Tí Hon. Tóc lam nhạt bồng, lọn cong ôm má, chỏm tóc hình giọt nước, cụm bọt xà phòng cài lệch,
// áo liền quần phồng như bong bóng, cổ và gấu viền cánh tròn, ủng mềm. Khối cứng ở đây; tóc, áo, bong bóng, giọt nước ở js/vfx-bong-bong.js.
// Khớp: "lb" "rb" cẳng tay, "lk" "rk" cẳng chân, "toc" mái tóc, "duoi" đuôi tóc bồng bềnh.
import * as THREE from 'three';
import { NHIP25 } from './ult.js';
import { Mat } from './mong-du.js';
export const PIVOT25 = { body: [0, 0, 0], head: [0, 1.76, 0], la: [-.3, 1.54, 0], ra: [.3, 1.54, 0], lb: [0, -.25, 0, 'la'], rb: [0, -.25, 0, 'ra'], ll: [-.15, .84, 0], rl: [.15, .84, 0], lk: [0, -.27, 0, 'll'], rk: [0, -.27, 0, 'rl'], toc: [0, 0, 0, 'head'], duoi: [0, .5, 0, 'head'] };
const DA = '#fde0cf', DA2 = '#f0bfa8', TOC = '#8fd0f2', NGOC = '#35c9b4', PI = Math.PI, TAU = PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const thon = (w, d = .6) => t => w * (t < .14 ? .2 + t * 5.7 : t > d ? Math.max(.05, 1 - ((t - d) / (1 - d)) ** 1.8) : 1);
let q = 0; const lon = (M, p, w, det = .5, ra = V(0, .15, -1), d = .6, n = 24) => M.dai(p, thon(w, d), { n, m: 8, det, pha: q++ * 1.31, ra });
/* ---- mái tóc: chỏm hình giọt nước trên đỉnh, mái cong mềm, hai lọn cuộn tròn ở má ---- */
const TOCG = (() => { const M = new Mat();
  for (const e of [-1, 1]) { const R = V(e * .3, .5, 1);
    lon(M, [[e * .02, 1.08, .06], [e * .24, 1.05, .34], [e * .46, .88, .46], [e * .58, .6, .42], [e * .62, .3, .36], [e * .56, .06, .42], [e * .43, .02, .5], [e * .41, .14, .54], [e * .5, .17, .54]], .15, .5, R, .55, 34);
    lon(M, [[e * .02, 1.1, -.04], [e * .3, 1.06, .16], [e * .54, .82, .2], [e * .62, .46, .14], [e * .62, .12, .1]], .2, .45, V(e, .3, .4)); }
  // mái trước: ba lọn uốn sóng lệch một bên
  lon(M, [[.06, 1.1, .2], [-.04, 1.04, .46], [-.2, .9, .56], [-.36, .8, .55], [-.44, .7, .52], [-.38, .64, .55]], .15, .45, V(0, .4, 1)); lon(M, [[.06, 1.1, .2], [.1, 1.02, .48], [.2, .88, .57], [.34, .8, .55], [.42, .72, .52]], .14, .45, V(0, .4, 1)); lon(M, [[.05, 1.08, .3], [.04, .96, .54], [-.03, .85, .59], [.03, .76, .59], [.1, .77, .59]], .09, .5, V(0, .4, 1));
  // chỏm giọt nước: phồng ở gốc, uốn cong rồi nhọn dần
  M.dai([[0, 1.02, -.04], [-.02, 1.2, -.05], [.0, 1.38, -.04], [.09, 1.52, -.01], [.22, 1.56, .02], [.29, 1.48, .04]], t => .17 * Math.sin(Math.min(1, .22 + t * 1.5) * PI / 2) * (t > .3 ? Math.max(.04, 1 - ((t - .3) / .7) ** 1.15) : 1), { n: 26, m: 12, det: 1, pha: 50, ra: V(0, .1, 1) }); return M.geo(); })();
// tóc sau ngang gáy, đuôi hất cong ra như gợn nước
const DUOI = (() => { const M = new Mat();
  for (let i = 0; i < 13; i++) { const k = i / 6 - 1, a = k * PI * .62 + PI, x = Math.sin(a), z = Math.cos(a), c = i % 2 * .12; lon(M, [[x * .08, .64, z * .08 - .04], [x * .4, .54, z * .38 - .05], [x * .59, .24, z * .56 - .05], [x * .61, -.12, z * .58 - .05], [x * .61, -.4 - c, z * .58 - .05], [x * .67, -.6 - c, z * .65 - .05], [x * .8, -.76 - c, z * .78 - .05]], .19, .6, V(x, .1, z), .66, 28); }
  return M.geo(); })();
/* ---- áo liền quần phồng: tám múi mềm, túm lại ở gấu. k = (dọc, ngang, 0) ---- */
const tron = (M, L, n, m, mui, muc) => { const C = new THREE.CatmullRomCurve3(L.map(([y, r]) => V(r, y, 0))), o = M.n; for (let i = 0; i <= n; i++) { const t = i / n, p = C.getPoint(t); for (let j = 0; j <= m; j++) { const a = j / m * TAU, r = p.x * (1 + muc * Math.sin(t * PI) * (Math.abs(Math.cos(a * mui / 2)) - .5)); M.P.push(Math.sin(a) * r, p.y, Math.cos(a) * r * .88); M.K.push(t, j / m, 0); } } M.luoi(o, n, m); };
const AO = (() => { const M = new Mat(); tron(M, [[1.68, .14], [1.64, .23], [1.5, .29], [1.3, .35], [1.1, .44], [.92, .475], [.77, .4], [.7, .27], [.69, .02]], 30, 96, 8, .1); return M.geo(); })();
export const BB = { toc: TOCG, duoi: DUOI, ao: AO };
export function bongBong(f) {
  f.joint = PIVOT25; f.scale = .69; const B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r), O = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'ball2', c, [x, y, z], [w, h, d], r), D = (c, x, y, z, w, h) => f.p('head', 'cyl', c, [x, y, z], [w, .02, h], [PI / 2, 0, 0]);
  B('body', DA2, 0, 1.72, 0, .16, .16, .16);
  /* ---- cổ áo và gấu: cánh tròn trắng như viền bọt, cúc ngọc ---- */
  for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU, x = Math.sin(a), z = Math.cos(a); O('body', i % 2 ? '#ffffff' : '#eaf8ff', x * .235, 1.62, z * .21, .19, .1, .17, [.45 * z, 0, -.45 * x]); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = Math.sin(a), z = Math.cos(a); O('body', i % 2 ? '#ffffff' : '#eaf8ff', x * .33, .73, z * .29, .2, .15, .18); }
  O('body', NGOC, 0, 1.575, .29, .1, .1, .06); O('body', '#a8f2e4', -.018, 1.595, .318, .035, .035, .02); for (const [y, z] of [[1.36, .33], [1.17, .385]]) O('body', NGOC, 0, y, z, .07, .07, .05);
  /* ---- tay áo phồng, viền tròn ở cổ tay ---- */
  for (const [a, b, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) { O(a, '#d5effc', 0, -.07, 0, .31, .32, .31); O(a, '#ffffff', 0, -.2, 0, .24, .09, .24); B(a, DA, 0, -.2, 0, .13, .14, .13); B(b, DA, 0, -.09, 0, .125, .22, .125); O(b, '#ffffff', 0, -.16, 0, .19, .08, .19); O(b, NGOC, 0, -.16, .09, .05, .05, .04); B(b, DA, 0, -.245, .01, .13, .13, .1); B(b, DA2, -e * .072, -.225, .03, .035, .09, .04, [0, 0, -e * .5]); }
  /* ---- chân ngắn, tất trắng, ủng mềm bo tròn ---- */
  for (const [a, b] of [['ll', 'lk'], ['rl', 'rk']]) { B(a, DA, 0, -.13, 0, .16, .3, .16); B(b, '#ffffff', 0, -.05, 0, .15, .14, .15); O(b, '#ffffff', 0, -.13, 0, .24, .1, .24); B(b, '#8fd8f0', 0, -.2, 0, .175, .16, .175); O(b, '#8fd8f0', 0, -.275, .05, .22, .16, .32); O(b, '#ffffff', 0, -.265, .165, .1, .08, .1); }
  /* ---- mặt: mắt tròn to màu nước, cười tinh nghịch lè lưỡi ---- */
  B('head', DA, 0, .48, 0, 1.0, .86, .92);
  for (const e of [-1, 1]) { const x = e * .225, z = .462; O('head', '#ffa9b4', e * .375, .25, .455, .17, .09, .03); D('#1d4a80', x, .435, z, .25, .32); D('#2f8fd8', x, .41, z + .008, .21, .25); D('#6fd6f7', x, .365, z + .016, .17, .15); D('#173a68', x, .455, z + .02, .1, .14); D('#ffffff', x - .045, .525, z + .03, .09, .1); D('#ffffff', x + .05, .37, z + .03, .045, .05); B('head', '#2a5f94', x + e * .125, .55, z + .006, .08, .03, .02, [0, 0, e * .65]); B('head', '#5fa9d6', x, .685, z, .13, .03, .02, [0, 0, e * .1]); }
  O('head', DA2, 0, .315, .462, .05, .035, .02);
  /* ---- lõi tóc và cụm bọt xà phòng cài lệch ---- */
  B('toc', TOC, 0, .5, -.42, 1.04, .8, .18); for (const e of [-1, 1]) { B('toc', TOC, e * .455, .84, .34, .12, .24, .2); B('toc', TOC, e * .495, .56, -.16, .07, .72, .56); } O('toc', TOC, 0, .9, -.08, 1.08, .54, 1.0);
  for (const [x, y, z, s] of [[-.4, 1.08, .3, .25], [-.54, .98, .2, .2], [-.3, 1.16, .16, .2], [-.48, 1.12, .1, .22], [-.27, 1.09, .38, .15], [-.55, .9, .33, .14]]) O('toc', s > .19 ? '#ffffff' : '#e3f6ff', x, y, z, s, s, s); O('toc', NGOC, -.41, 1.04, .435, .09, .09, .06);
}
/* ---- dáng: trôi nghiêng như trong nước, hai tay đưa nhẹ hai bên, chân đạp chậm; đánh thường thì chụm tay trước ngực nâng bong bóng rồi đẩy đi ---- */
const em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export function dang25(J, t) {
  const n = Math.sin(t * 1.7), h = Math.sin(t * 1.7 - .9), m = Math.sin(t * .85), q = J.at ?? 9, a = q < 1.2 ? em(q / .1) * (1 - em((q - .5) / .5)) : 0, d = em((q - .15) / .08), L = 1 - a;
  J.body.position.set(m * .05, .6 + n * .1, a * (d * .16 - .03)); J.body.rotation.set(.1 + h * .04 + a * (d * .16 - .08), m * .1 * L, (.13 + m * .06) * L); J.head.rotation.set(-.08 + h * .04 + a * (.08 - d * .1), m * .06, (-.2 + n * .04) * L); J.toc.rotation.set(0, 0, 0); J.duoi.rotation.set(-h * .09 + a * d * .2, 0, -m * .08);
  for (const [A, B, e, z, x] of [['la', 'lb', -1, -1.0 - n * .16, -.35 + h * .22], ['ra', 'rb', 1, .85 + n * .16, .5 - h * .22]]) { J[A].rotation.set(-.15 * L - a * (.75 + d * .65), 0, z * L + a * e * (.3 - d * .28)); J[B].rotation.set(-.2 * L - a * .75 * (1 - d), 0, x * L - a * e * .55 * (1 - d)); }
  J.ll.rotation.set(-.12 + h * .24, 0, -.14); J.lk.rotation.set(.4 - h * .22, 0, 0); J.rl.rotation.set(.12 - h * .24, 0, .1); J.rk.rotation.set(.62 + h * .22, 0, 0);
}
// Vạn Bọt Thủy Tinh: dang hai tay gọi bong bóng, nâng cao, khẽ hạ tay ra trước thả bong bóng đi rồi trôi về dáng cũ
export function ult25(J, t) {
  const N = NHIP25; if (t > N.het) return false; const w = em(t / .3) * (1 - em((t - N.het + .5) / .5)), nang = em((t - N.nang) / .22), tha = em((t - N.bay) / .25); J.body.rotation.z *= 1 - w; J.body.rotation.y *= 1 - w; J.body.position.y += (.12 + .22 * nang) * w; J.head.rotation.z *= 1 - w; J.head.rotation.x += (-.14 * nang * (1 - tha) + .08 * tha) * w; J.duoi.rotation.x -= .14 * nang * (1 - tha) * w;
  for (const [A, B, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) { const D = (k, x, z) => { const r = J[k].rotation; r.x += (x - r.x) * w; r.z += (z - r.z) * w; }; D(A, -.1 - 1.25 * tha, e * ((1.35 + 1.25 * nang) * (1 - tha) + .45 * tha)); D(B, -.1, e * .12); } return true;
}
