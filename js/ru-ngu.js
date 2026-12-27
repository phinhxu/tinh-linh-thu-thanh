// Model Mộng Linh (id 15): tinh linh giấc mơ. Tóc xù trắng ngả xanh trời cài sao vàng, tai nhọn, áo liền thân ôm sát màu xanh trời gắn sao trắng, tai phải là cánh lông dài, đôi cánh nhỏ sau lưng, giày mũi nhọn, gậy trăng lưỡi liềm bạc. Thiết kế riêng, theo bảng màu của chủ game. Bậc R, bay lơ lửng.
// Khớp: "lb" "rb" cẳng tay, "lk" "rk" cẳng chân, "toc" mái tóc, "gay" cây gậy (cầm tay trái, giữ góc nghiêng riêng), "cl" "cr" đôi cánh lưng, "tai" tai cánh bên phải, "mo" "nham" mắt.
import * as THREE from 'three';
import { NHIP15 } from './ult.js';
import { NanUnit, V, PI, TAU, em, mix, dau, matMo2, matNgu, doiMat, canh, pha } from './nan-unit.js';
export const PIVOT15 = { body: [0, 0, 0], head: [0, 2.3, 0], la: [-.41, 2.05, 0], ra: [.41, 2.05, 0], lb: [0, -.44, 0, 'la'], rb: [0, -.44, 0, 'ra'], ll: [-.17, 1.04, 0], rl: [.17, 1.04, 0], lk: [0, -.5, 0, 'll'], rk: [0, -.5, 0, 'rl'], toc: [0, 0, 0, 'head'], gay: [0, -.42, .08, 'lb'], cl: [-.08, 1.92, -.2], cr: [.08, 1.92, -.2], tai: [.42, .38, .04, 'head'], mo: [0, 0, 0, 'head'], nham: [0, 0, 0, 'head'] };
const DA = '#fdeeea', XANH = '#86c8f2', XANH3 = '#b7e0fa', TRANG = '#ffffff', TRANG2 = '#d5e2fa', BAC = '#dfe5f0', BAC2 = '#aab4cb', VANG = '#ffd43c', VANG2 = '#f3b21c', TOC = ['#c3d8f6', '#fbfdff', '#a5d6fa'];
export function ruNgu(f) {
  f.joint = PIVOT15; f.scale = .7; const n = new NanUnit(), S = dau([.41, .39, .02, .8]);
  /* ---- thân: áo xanh trời liền một mảnh ôm sát, sao trắng trước ngực ---- */
  n.bo('body', 1.96, 2.18, () => [.34, .22], DA, .1, { n: 3.2 }); n.bo('body', 2.1, 2.36, () => [.14, .135], DA, .02, { n: 3 });
  n.bo('body', .9, 2.08, y => { const k = y - 1.52, t = Math.min(1, Math.abs(k) / .55); return [(k > 0 ? .255 + .112 * t ** 1.5 : .255 + .082 * em(-k / .38) - .035 * em((-k - .4) / .2)), (k > 0 ? .185 + .062 * t ** 1.4 : .185 + .06 * em(-k / .38) - .03 * em((-k - .4) / .2))]; }, XANH, .1, { n: 2.8, seg: 40 }); n.bo('body', 2.035, 2.085, () => [.37, .25], XANH3, .025, { n: 3.2 });
  n.ngoiSao('body', [0, 1.88, .262], .145, [TRANG, '#dbe9fb'], { day: .35 });
  /* ---- tay trần, vòng tay xanh; chân trần, giày xanh mũi cong gắn sao ---- */
  for (const [a, b, l, k, e] of [['la', 'lb', 'll', 'lk', -1], ['ra', 'rb', 'rl', 'rk', 1]]) {
    n.bo(a, -.46, .1, () => [.1, .108], DA, .07, { n: 3 }); n.bo(b, -.36, .04, () => [.088, .096], DA, .04, { n: 3 }); n.bo(b, e < 0 ? -.54 : -.46, -.3, () => [.1, e < 0 ? .118 : .1], DA, .05, { n: 3.4 }); if (e > 0) for (let i = 0; i < 4; i++) n.hop(b, DA, [-.084 + i * .056, -.5 + (i === 0 || i === 3 ? .02 : 0), .02 + .012 * i], [.05, .19, .062], [-.12 - i * .1, 0, (i - 1.5) * .16], .024, 3); n.hop(b, DA, [-e * .1, -.39, .05], [.06, .15, .08], [0, 0, -e * .3], .03, 3); if (e > 0) n.bo(b, -.3, -.2, () => [.122, .13], XANH, .035, { n: 3 });
    n.bo(l, -.2, .1, () => [.152, .172], XANH, .02, { n: 3 }); n.bo(l, -.215, -.18, () => [.157, .177], XANH3, .015, { n: 3 }); n.bo(l, -.52, 0, () => [.128, .138], DA, .03, { n: 3 }); n.bo(k, -.42, .05, y => [.105 + (y + .42) * .05, .115 + (y + .42) * .05], DA, .04, { n: 3 });
    n.bo(k, -.56, -.34, y => [.142, .2, 0, .05], XANH, .07, { n: 3 }); n.bo(k, -.375, -.325, () => [.15, .16, 0, 0], XANH3, .02, { n: 3 }); n.mat(k, 20, 16, (u, v) => { const q = v * TAU, w = .148 * Math.max(0, 1 - u ** 1.25) ** .9 + .001, z = .1 + .6 * u, y = -.46 - .015 * Math.sin(u * PI) + .17 * u ** 2.6; return [V(-Math.cos(q) * w, y + Math.sin(q) * w * .72, z - Math.sin(q) * w * .3 * u), XANH]; }, 1); n.ngoiSao(k, [0, -.36, .19], .095, [TRANG, '#dbe9fb'], { day: .4, xoay: [-.9, 0, 0] });
  }
  /* ---- đôi cánh nhỏ sau lưng ---- */
  for (const [c, e] of [['cl', -1], ['cr', 1]]) canh(n, c, e, [[5, .72, .2, .98, -.12, -.04, TRANG2, TRANG], [3, .4, .16, .8, .1, .03, '#e6eefc', TRANG]], { x0: .05, vai: .2, cao: .18 });
  /* ---- mặt: mắt mở màu xanh nhạt, chỉ nhắm lúc tung chiêu ru ngủ ---- */
  n.hop('head', DA, [0, .4, 0], [.82, .78, .76], 0, .13, 4.4); matNgu(n, { khop: 'nham', mi: '#3f6c9e', may: '#8db4dc', moi: '#d98a94' }); matMo2(n, { khop: 'mo', tren: '#7fb2e2', duoi: '#cdeafa', vien: '#6276ad', sang: TRANG, mi: '#3a4270', may: '#5b6694', moi: '#a9596c', xech: 1 });
  // tai trái nhọn, tai phải là một chiếc cánh lông dài vươn cao, gốc liền da mặt
  n.phien('head', [[-.38, .32, -.02], [-.58, .4, -.05], [-.86, .6, -.12]], .28, [DA, '#fbe0da'], { ra: V(-.15, .1, 1), nhon: 1.5, goc: .8, vong: .3, n: 9, dinh: .3, day: .05 }); n.phien('head', [[-.43, .33, .02], [-.58, .42, -.02], [-.75, .54, -.07]], .14, ['#f4c6c2', '#f9d9d4'], { ra: V(-.15, .1, 1), n: 7, day: 0 });
  [[1.36, 1.0, .25], [1.14, .74, .23], [.86, .48, .21], [.62, .2, .19], [.42, -.1, .17]].forEach(([L, g, w], i) => { const c = Math.cos(g), q = Math.sin(g), y = .1 - i * .05, z = i * .024; n.phien('tai', [[-.04, y - .06, z], [c * L * .3, y + q * L * .24, z], [c * L * .68, y + q * L * .64, z - .02], [c * L * .9, y + q * L * 1.02, z - .06]], w, [DA, i % 2 ? '#eef3fe' : TRANG], { ra: V(.1, .1, 1), nhon: 2.2, goc: .5, vong: .2, n: 12, dinh: .5, day: .035 }); });
  /* ---- tóc xù ngắn: mọi lọn mọc từ xoáy trên đỉnh, đổ theo khối đầu rồi hất ngọn ra ngoài, ba tầng so le ---- */
  n.bo('head', .2, .9, y => [.43 - Math.max(0, y - .72) * .5, .36 - Math.max(0, y - .72) * .5, 0, -.05], '#e6effd', .12, { n: 4.4 }); n.cau('toc', '#f3f8ff', [0, .77, -.05], .24, 1);
  const loc = (a0, a1, v0, v1, w, o, hat, sac = 0) => { const D = []; for (let i = 0; i <= 8; i++) { const s = i / 8, k = em(s / .55), p = S(mix(a0, a1, k), mix(v0, v1, s), .04 + o * Math.sin(Math.min(1, s * 1.5) * PI / 2)), h = Math.max(0, s - .62) / .38, q = a1 * PI / 180; D.push([p[0] + Math.sin(q) * hat * h * h, p[1] + hat * .55 * h * h, p[2] + Math.cos(q) * hat * h * h]); } n.soi('toc', D, w, TOC, { sac, S: 14, tu: .25, dep: .55, goc: .55, day: .35 }); };
  for (let i = 0; i < 13; i++) { const a = 62 + i / 12 * 236; loc(a * .9 + 18, a, .02, 1.02 + .07 * (i % 2), .13, .1, .16 + .05 * (i % 3), i % 2 ? .1 : 0); }
  for (let i = 0; i < 11; i++) { const a = 74 + i / 10 * 212; loc(a * .9 + 18, a + (i % 2 ? 6 : -4), .015, .72 + .06 * (i % 2), .125, .16, .2 + .04 * (i % 3), i % 2 ? -.04 : .06); }
  for (let i = 0; i < 9; i++) { const a = 86 + i / 8 * 188; loc(a, a + (i % 2 ? 8 : -6), .01, .4 + .05 * (i % 2), .115, .2, .18, i % 2 ? .06 : -.05); }
  // mái rẽ lệch về bên trái người, lọn dài vuốt sang phải
  [[-10, -20, .42, .1], [-22, -38, .5, .1], [-36, -56, .66, .105], [-50, -72, .92, .11], [0, 8, .4, .1], [8, 26, .43, .105], [16, 44, .52, .105], [30, 60, .7, .105], [48, 76, .94, .11]].forEach(([a, b, v, w], i) => loc(a * .6 - 6, b, .02, v, w, .1, .07, i % 2 ? .12 : .03));
  for (let i = 0; i < 10; i++) { const a = i * 36 + 8, q = a * PI / 180, p = S(a, .3, .19); n.soi('toc', [[-Math.sin(q) * .03, 1.0, -Math.cos(q) * .03 - .02], [Math.sin(q) * .13, 1.0, Math.cos(q) * .13 - .02], [p[0] * .8, .93, p[2] * .8], [p[0] * 1.02, .78, p[2] * 1.02], [p[0] * 1.2, .74 - .03 * (i % 2), p[2] * 1.2]], .13, [TOC[1], TOC[1], TOC[2]], { sac: i % 2 ? .05 : -.05, S: 12, tu: .2, dep: .5, goc: .7 }); }
  for (const [a, h] of [[-40, .2], [15, .26], [75, .2], [130, .16], [185, .2], [250, .18]]) { const q = a * PI / 180; n.soi('toc', [[-Math.sin(q) * .06, .9, -Math.cos(q) * .06], [Math.sin(q) * .06, .98, Math.cos(q) * .06], [Math.sin(q) * .24, .98 + h * .35, Math.cos(q) * .24], [Math.sin(q) * .4, .92 + h * .5, Math.cos(q) * .36]], .1, TOC, { sac: .1, S: 10, tu: .2, dep: .6, goc: .8 }); }
  n.phien('toc', [[.02, .74, .57], [-.08, .78, .59], [-.17, .84, .56]], .11, ['#8fd6a4', '#c5f0c8'], { ra: V(-.2, 0, 1), n: 6 }); n.phien('toc', [[.08, .74, .57], [.18, .78, .59], [.27, .84, .55]], .11, ['#8fd6a4', '#c5f0c8'], { ra: V(.2, 0, 1), n: 6 }); n.ngoiSao('toc', [.05, .77, .63], .14, [VANG, VANG2], { day: .42, xoay: [-.12, .08, -.1] });
  /* ---- gậy bạc, đầu gậy là trăng lưỡi liềm ---- */
  n.bo('gay', -.78, .72, () => [.026, .026], BAC, .02, { n: 2, seg: 12 }); n.cau('gay', BAC2, [0, -.79, 0], .042); n.cau('gay', BAC2, [0, .74, 0], .05);
  n.mat('gay', 34, 14, (u, v) => { const a = -PI / 2 + (u - .5) * 4.5, q = v * TAU, w = .105 * Math.max(.02, Math.sin(u * PI)) ** .8, r = .27 + Math.cos(q) * w - .03 * Math.sin(u * PI); return [V(Math.cos(a) * r, 1.03 + Math.sin(a) * r, Math.sin(q) * w * .6), pha(BAC, '#ffffff', .5 + .5 * Math.cos(q))]; }, 1);
  f.mem = n.xong();
}
/* ---- dáng: bay nhẹ nghiêng người, một chân duỗi một chân co, tay trái đưa gậy chếch ra ngoài, tay phải vươn trước điều khiển phép, cánh xòe vỗ chậm ---- */
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), eu = new THREE.Euler();
const dungGay = (J, x, z) => { qa.copy(J.la.quaternion).multiply(J.lb.quaternion).invert(); J.gay.quaternion.copy(qa).multiply(qb.setFromEuler(eu.set(x, 0, z))); };
export function dang15(J, t) {
  const n = Math.sin(t * 1.7), h = Math.sin(t * 1.7 - .8), m = Math.sin(t * .9), q = J.at ?? 9, a = q < 1.2 ? em(q / .15) * (1 - em((q - .5) / .55)) : 0, day = q < 1.2 ? em((q - .18) / .07) * (1 - em((q - .28) / .3)) : 0, y = 1 - a;
  J.body.position.set(m * .05 * y, .66 + n * .11, a * .05 + day * .1); J.body.rotation.set(.16 + h * .03 + a * .04, (.12 + m * .08) * y - a * .2, (.13 + m * .05) * y); J.head.rotation.set(-.1 + h * .03 - a * .05, (-.12 + m * .05) * y + a * .15, (-.14 + n * .03) * y); J.toc.rotation.set(0, 0, 0);
  // tay trái đưa gậy chếch ra ngoài; tay phải vươn tới trước, lượn chậm một vòng nhỏ như đang điều khiển phép
  J.la.rotation.set(-.2 + h * .03, 0, -1.12 + n * .04); J.lb.rotation.set(-.28, 0, -.1); dungGay(J, .2, .74 + m * .04);
  const q1 = Math.sin(t * 1.3) * y, q2 = Math.cos(t * 1.3) * y; J.ra.rotation.set(-1.22 - q1 * .09 - a * .42 - day * .12, 0, (.42 + q2 * .09) * y); J.rb.rotation.set((-.42 + q1 * .08) * y, 0, (.1 + q2 * .06) * y);
  // chân trái duỗi thẳng xuống, chân phải co gối lên
  J.ll.rotation.set(.2 - h * .05, 0, -.03); J.lk.rotation.set(.1 + h * .05, 0, 0); J.rl.rotation.set(-1.32 + h * .06, 0, .14); J.rk.rotation.set(1.95 - h * .1, 0, 0);
  // cánh mở rộng, vỗ chậm, đầu cánh trễ nhịp
  const v = Math.sin(t * 3.4), w = Math.sin(t * 3.4 - .6); J.cl.scale.setScalar(1.22); J.cr.scale.setScalar(1.22); J.cl.rotation.set(0, .02 - v * .26 - a * .15, .2 - w * .12); J.cr.rotation.set(0, -.02 + v * .26 + a * .15, -.2 + w * .12); J.tai.rotation.set(0, 0, n * .03 + w * .02); doiMat(J, 1);
}
// Vĩnh Dạ Miên Ca: nhắm mắt, nâng gậy trước ngực, nhẹ nhàng mở rộng tay phóng sóng rồi về dáng cũ
export function ult15(J, t) {
  const N = NHIP15; if (t > N.het) return false; const w = em(t / .25) * (1 - em((t - 1.2) / (N.het - 1.2))), mo = em((t - N.song + .12) / .22); doiMat(J, 0); J.body.rotation.x *= 1 - w; J.body.rotation.y *= 1 - w; J.body.rotation.z *= 1 - w; J.body.position.y += .2 * mo * w; J.head.rotation.x += (.16 * (1 - mo) - .18 * mo) * w; J.head.rotation.z *= 1 - w; for (const [k, e] of [['cl', -1], ['cr', 1]]) J[k].rotation.y += e * .35 * mo * w;
  for (const [A, B, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) { const L = (k, x, y, z) => { const r = J[k].rotation; r.set(mix(r.x, x, w), mix(r.y, y, w), mix(r.z, z, w)); }; L(A, -.85 * (1 - mo) - .4 * mo, 0, e * (.15 + mo * 1.2)); L(B, -.8 * (1 - mo) - .1 * mo, 0, -e * .7 * (1 - mo) + e * .2 * mo); } dungGay(J, .16 * (1 - w) + .06 * w, .62 * (1 - w) + .25 * w * mo); return true;
}
