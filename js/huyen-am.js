// Model Huyền Âm Nhạc Sư (id 16): nữ ca sư áo lông vũ. Tóc hồng gợn sóng dài tới hông, đôi tai hình cánh màu da mọc liền từ mặt, cổ áo xếp bằng lông vũ, hai tay áo là hai cánh lông vũ dài không lộ bàn tay, váy dài loe chấm đất, không đàn, hát bằng giọng. Thiết kế riêng, theo bảng màu của chủ game. Bậc SR.
// Khớp riêng: "dan" chỗ phát ra tiếng hát trước ngực (hiệu ứng bám vào đây), "tl" "tr" hai mảng tóc bên, "ts" tóc sau, "wl" "wr" đôi tai hình cánh, "mieng" miệng hát, "mim" miệng mỉm, "vay" tà váy.
import { NanUnit, V, PI, TAU, em, mix, dau, matMo2, pha } from './nan-unit.js';
export const PIVOT16 = { body: [0, 0, 0], head: [0, 2.34, 0], la: [-.36, 2.06, 0], ra: [.36, 2.06, 0], ll: [-.17, .7, 0], rl: [.17, .7, 0], dan: [0, 1.95, .55, 'body'], vay: [0, 1.5, 0, 'body'], ts: [0, .5, -.3, 'head'], tl: [-.36, .4, -.12, 'head'], tr: [.36, .4, -.12, 'head'], wl: [-.385, .4, .14, 'head'], wr: [.385, .4, .14, 'head'], mieng: [0, 0, 0, 'head'] };
const HONG = '#ffd9e2', HONG2 = '#fff0f2', HONG3 = '#f7b4c8', SEN = '#ee94b4', DA = '#fdeee9', DA2 = '#fbe3de', DA3 = '#f2cdc8', VANG = '#e9b765', VANG2 = '#ffe2a0', NGOC = '#7fe0b4', NGOC2 = '#d8fff0', TOC = ['#c23f96', '#f07cc4', '#ffb0dd'];
const vu = (n, j, D, w, mau, ra, o = {}) => n.phien(j, D, w, mau, { ra, nhon: 2.6, goc: .45, vong: .2, n: 10, dinh: .6, day: .016, ...o });
export function huyenAm(f) {
  f.joint = PIVOT16; const n = new NanUnit(), S = dau([.41, .39, .02, .8]);
  /* ---- thân váy thon, loe dần chấm đất, gấu lượn sóng ---- */
  n.bo('body', 1.36, 2.18, y => { const k = Math.abs(y - 1.56) / .6; return [.24 + .1 * Math.min(1, k) ** 1.3, .18 + .05 * Math.min(1, k)]; }, HONG, .06, { n: 3 }); n.bo('body', 2.12, 2.42, () => [.145, .14], DA, .02, { n: 3 });
  n.vay('vay', { y0: .1, r0: .225, d0: .8, r1: g => .8 + .06 * Math.cos(g * PI / 90), gau: () => -1.46, nep: 11, sau: .1, mau: [HONG2, HONG3, '#ffe9c4'], n: 20, m: 110, cong: 2.5 }); n.vay('vay', { y0: .06, r0: .2, d0: .8, r1: () => .7, gau: () => -1.43, nep: 9, sau: .05, mau: [HONG3, SEN], n: 8, m: 54, cong: 2.4 });
  for (let i = 0; i < 9; i++) { const q = (i + .5) / 9 * TAU, x = Math.sin(q), z = Math.cos(q); vu(n, 'vay', [[x * .24, .06, z * .19], [x * .36, -.26, z * .3], [x * .43, -.62, z * .38]], .24, [HONG2, HONG, HONG3], V(x, .2, z)); }
  /* ---- cổ áo hai lớp lông vũ, ghim ngọc hình nốt nhạc ---- */
  for (const [so, y, r1, dai, w, lech, a, b] of [[13, 2.16, .56, .36, .24, .5, HONG, HONG3], [13, 2.24, .43, .26, .2, 0, HONG2, HONG]]) for (let i = 0; i < so; i++) { const q = (i + lech) / so * TAU, x = Math.sin(q), z = Math.cos(q); vu(n, 'body', [[x * .15, y + .06, z * .14], [x * r1 * .72, y, z * r1 * .56], [x * r1, y - dai, z * r1 * .78]], w, [a, b, pha(b, SEN, .4)], V(x * .7, .8, z * .7)); }
  for (const [x, y, l] of [[-.12, 1.98, .42], [.12, 1.98, .42], [0, 2.0, .56]]) vu(n, 'body', [[x * .6, y + .06, .27], [x, y - l * .45, .31], [x * 1.25, y - l, .27]], .2, [HONG2, HONG, HONG3], V(x, .2, 1));
  n.cau('body', VANG, [0, 2.03, .37], .1, .6); n.cau('body', NGOC, [0, 2.03, .4], .078, .7); n.cau('body', NGOC2, [-.024, 2.056, .448], .02, .5);
  /* ---- hai tay áo chính là hai cánh: vai tròn, ba lớp lông vũ dài buông từ vai, xòe quạt, không có bàn tay ---- */
  f.both((k, a, l) => {
    n.tien(a, [[-.62, .02, .02, HONG3], [-.5, .06, .05, HONG], [-.25, .1, .095, HONG], [.0, .13, .14, HONG2], [.08, .1, .11, HONG2], [.12, .01, .01, HONG2]], { n: 2.4, seg: 20 });
    for (const [so, L0, L1, g0, g1, w, z, m1, m2] of [[6, 1.12, 1.32, 34, 1, .25, -.07, HONG3, SEN], [5, .84, 1.06, 27, 0, .25, .01, HONG, HONG3], [4, .54, .7, 20, 1, .25, .09, HONG2, HONG]]) for (let i = 0; i < so; i++) { const u = i / (so - 1), g = mix(g0, g1, u) * PI / 180, L = mix(L0, L1, Math.sin(u * PI * .75)), x0 = k * mix(.08, -.02, u), y0 = mix(.05, -.06, u), at = (q, cong) => [x0 + k * (Math.sin(g) * L * q + cong), y0 - Math.cos(g) * L * q, z * (1 - q * .5) + .02]; vu(n, a, [at(0, 0), at(.35, .05), at(.7, .055), at(1, .02)], w, [m1, m2, pha(m1, m2, .75)], V(k * .3, .1, 1), { nhon: 2.1, goc: .5, n: 14, dinh: .5 }); }
    n.bo(l, -.7, .0, () => [.12, .13], DA, .04, { n: 3.4 });
  });
  /* ---- mặt: mắt hồng tím hiền, viên ngọc trên trán, má không vẽ ---- */
  n.hop('head', DA, [0, .4, 0], [.8, .78, .76], 0, .14, 4.2); matMo2(n, { tren: '#f08fbe', duoi: '#ffd3e4', vien: '#a8638f', sang: '#fffbe0', mi: '#7c4672', may: '#b0709c', mui: '#a8638f' });
  f.p('head', 'octa', '#ffb0c8', [0, .69, .405], [.1, .17, .06]).g('head', 'octa', '#ffe6ee', [0, .7, .425], [.05, .09, .04]);
  /* ---- đôi tai hình cánh: màu da, gốc tai dày chìm trong má rồi tách dần thành năm phiến như lông vũ chếch lên ---- */
  for (const e of [-1, 1]) { const j = e < 0 ? 'wl' : 'wr'; n.phien(j, [[-e * .07, -.1, .0], [e * .06, -.04, .015], [e * .2, .1, .0], [e * .3, .22, -.03]], .27, [DA, DA], { ra: V(e * .12, .05, 1), nhon: 1.8, goc: .72, vong: .16, n: 12, dinh: .35, day: .075 });
    for (let i = 0; i < 5; i++) { const g = (60 - i * 19) * PI / 180, L = .62 - i * .072, c = Math.cos(g), q = Math.sin(g), y0 = .03 - i * .036; n.phien(j, [[-e * .05, y0 - .03, .012 - i * .004], [e * (c * L * .42), y0 + q * L * .36, .022 - i * .005], [e * c * L, y0 + q * L, -.03 - i * .006]], .165 - i * .011, [DA, DA2, DA3], { ra: V(e * .12, .05, 1), nhon: 2.5, goc: .62, vong: .24, n: 12, dinh: .5, day: .04, be: .05 }); }
    n.phien(j, [[e * .0, -.06, .05], [e * .09, .0, .052], [e * .19, .1, .035]], .085, ['#f6c9c4', '#fadbd5'], { ra: V(e * .12, .05, 1), n: 8, vong: -.2, day: 0 }); }
  /* ---- tóc: mọi lọn mọc từ đỉnh, vuốt ngược ra sau, nửa trên cột gọn, nửa dưới buông gợn sóng tới hông ---- */
  n.bo('head', .16, .86, y => [.4 - Math.max(0, y - .6) * .5, .27 - Math.max(0, y - .6) * .3, 0, -.17], '#cf4fa2', .13, { n: 4 }); n.cau('head', '#cf4fa2', [0, .62, -.14], .34);
  const J0 = { ts: PIVOT16.ts, tl: PIVOT16.tl, tr: PIVOT16.tr }, g = (j, p) => j === 'head' ? p : [p[0] - J0[j][0], p[1] - J0[j][1], p[2] - J0[j][2]];
  // phần vuốt trên đầu: từ đường ngôi giữa trán phồng lên rồi gom về sau gáy
  const C = V(0, .44, -.08), GOM = V(0, .2, -1).normalize(), so = 23; for (let i = 0; i < so; i++) { const a = -118 + i / (so - 1) * 236, t = Math.abs(a) / 118, P0 = V(...S(a, .2 + .34 * t ** 1.5, .0)), d0 = P0.clone().sub(C), r0 = d0.length() - .03; d0.normalize(); const gc = d0.angleTo(GOM), D = []; for (let k = 0; k <= 9; k++) { const u = k / 9, d = d0.clone().multiplyScalar(Math.sin((1 - u) * gc)).addScaledVector(GOM, Math.sin(u * gc)).divideScalar(Math.sin(gc)); D.push(C.clone().addScaledVector(d, mix(r0, .47, em(u)) + (.15 - .05 * t) * Math.sin(Math.min(1, u * 1.35) * PI) + .012 * (i % 2))); } n.soi('head', D, .1 - .02 * t, TOC, { sac: i % 2 ? .1 : -.02, S: 18, tu: .45, goc: .42, day: .22, dep: .6, tam: [0, .44, -.08] }); }
  // vòng tóc cong trên đỉnh
  n.soi('head', [[0, .86, .34], [.0, 1.03, .36], [.05, 1.17, .24], [.08, 1.19, .06], [.04, 1.09, -.08], [0, .95, -.12]], .085, TOC, { sac: .16, S: 18, tu: .6, goc: .6, dep: .5, tam: [.05, .98, .08] });
  // hai lọn mảnh trước trán
  for (const e of [-1, 1]) n.soi('head', [[e * .03, .84, .34], [e * .11, .87, .46], [e * .25, .77, .48], [e * .345, .64, .455], [e * .335, .55, .45], [e * .375, .49, .44], [e * .42, .53, .42]], .05, TOC, { sac: .18, S: 16, tu: .25, goc: .5 });
  // tóc buông: hai lớp sau lưng và mảng hai bên, uốn sóng cùng nhịp, ngọn hất nhẹ
  const buong = (j, x0, y0, z0, x1, y1, z1, w, ph, sac, sat = 0) => { const D = []; for (let i = 0; i <= 15; i++) { const s = i / 15, A = .085 * em((s - .1 - sat) / .35), q = s * 2.6 * TAU + ph, k = em((s - sat) / .5); D.push(g(j, [mix(x0, x1, k) + Math.sin(q) * A, mix(y0, y1, s), mix(z0, z1, k) + Math.cos(q) * A * .45 - Math.sin(s * PI) * .05])); } const [a, b, c] = D[15], e = Math.sign(x1) || 1; D.push([a + e * .06, b - .05, c + .02], [a + e * .13, b - .02, c + .05], [a + e * .14, b + .05, c + .05]); n.soi(j, D, w, TOC, { sac, S: 26, tu: .3, goc: .55, dep: .6, day: .25, tam: g(j, [0, y1, .1]) }); };
  for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; buong('ts', u * .3, .62, -.4, u * .46, -1.12 - .1 * Math.cos(u * 3) + .08 * (i % 2), -.42, .115, u * 1.2, i % 2 ? .05 : -.08); }
  for (let i = 0; i < 8; i++) { const u = i / 7 * 2 - 1; buong('ts', u * .34, .56, -.48, u * .56, -.86 + .16 * Math.abs(u) + .07 * (i % 2), -.56, .11, u * 1.2 + 1.1, i % 2 ? .12 : .02); }
  for (const e of [-1, 1]) for (const [x, z, y, z1, sac, ph, x1] of [[.41, .0, -.5, -.16, .12, -.4, .6], [.425, -.08, -.72, -.24, .06, .2, .64], [.43, -.16, -.88, -.32, 0, .8, .65], [.42, -.25, -1.0, -.4, -.06, 1.4, .6]]) buong(e < 0 ? 'tl' : 'tr', e * x, .66, z, e * x1, y, z1, .1, e * ph + (e < 0 ? PI : 0), sac, .22);
  /* miệng hát: bầu dục mở, hiện lúc cất giọng */
  { const P = [0, .165, .4], N = [0, 0, 1], C = [], I = [], c = '#a0567f', h = [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255].map(v => v ** 2.2); C.push(...h); for (let i = 0; i <= 20; i++) { const q = i / 20 * TAU; P.push(Math.cos(q) * .036, .165 + Math.sin(q) * .046, .4); N.push(0, 0, 1); C.push(...h); if (i) I.push(0, i, i + 1); } n.them('mieng', P, N, C, I); }
  f.mem = n.xong();
}
// ngân nga: người đung đưa theo nhịp, hai tay áo cánh nâng hạ nhẹ, tóc và tà váy trễ nhịp. a: lúc cất cao giọng, dang tay
export function dang16(J, t, a) {
  const n = Math.sin(t * 1.5), m = Math.sin(t * .75), h = Math.sin(t * 1.5 - .9), hat = Math.max(0, Math.sin(t * 3)) * .6 + a;
  J.body.position.y = 0; J.body.rotation.set(0, m * .05, m * .03); J.head.rotation.set(-.02 - a * .16 + n * .02, m * .08, -.06 + m * .05);
  J.la.rotation.set(-.1 - a * .3, 0, -.1 - n * .06 - a * 1.1); J.ra.rotation.set(-.1 - a * .3, 0, .1 + n * .06 + a * 1.1);
  J.ts.rotation.set(-J.head.rotation.x * .8 + h * .03, 0, -m * .07 + h * .02); J.tl.rotation.set(-J.head.rotation.x * .8, 0, -m * .06 - .02 + h * .03); J.tr.rotation.set(-J.head.rotation.x * .8, 0, -m * .06 + .02 + h * .03);
  const v = Math.sin(t * 2.4) * .08 + a * .2; J.wl.rotation.set(0, .15 + v, -v * .6); J.wr.rotation.set(0, -.15 - v, v * .6); J.vay.rotation.set(h * .015, 0, -m * .035); J.mieng.scale.set(1, .42 + Math.min(1, hat) * .8, 1); J.mieng.position.y = .165 * (1 - J.mieng.scale.y);
}
