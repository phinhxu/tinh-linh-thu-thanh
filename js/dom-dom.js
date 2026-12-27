// Model Đom Đóm (id 13): tinh linh bồ công anh. Tóc bob vàng chanh búi hai nụ hoa, tai nhọn, mắt nhắm lim dim, gậy hoa hai nhánh, áo lá xanh, sau lưng là quả bông xù phát sáng như bụng đom đóm. Thiết kế riêng, theo bảng màu của chủ game. Bậc SR. Nhỏ cỡ Kẹo Ngọt, bay lơ lửng.
// Khớp riêng: "den" gậy hoa ở tay phải (luôn dựng đứng, tâm bông hoa cách khớp HOA13), "duoi" quả bông sau lưng, "la1" "la2" hai phiến lá sau lưng.
import { NanUnit, V, PI, TAU, em, mix, dau, matNgu, pha } from './nan-unit.js';
export const PIVOT13 = { body: [0, 0, 0], head: [0, 2.3, 0], la: [-.46, 2.04, 0], ra: [.46, 2.04, 0], ll: [-.15, 1, 0], rl: [.15, 1, 0], den: [0, -.86, .1, 'ra'], duoi: [0, 1.2, -.24, 'body'], la1: [-.05, 1.56, -.2, 'body'], la2: [.05, 1.56, -.2, 'body'] };
export const HOA13 = [.2, 1.36, .05];
const CHANH = '#e6e88e', CHANH2 = '#f5f5bd', CHANH3 = '#c3c65c', REU = '#6f8a2c', REU2 = '#4f6a20', REU3 = '#9ab544', DA = '#fdf0e6', VANG = '#ffcf33', VANG2 = '#ffe982', CAM = '#f0a21c', TOC = ['#b9b84c', '#e9e78c', '#f8f6c0'];
// bông bồ công anh: nhiều lớp cánh mọc từ đài hoa, ôm cong theo quả cầu rồi loe nhẹ ở ngọn, lớp trong cao hơn lớp ngoài
const bong = (n, j, [x, y, z], r, nghieng = 0) => { const c = Math.cos(nghieng), s = Math.sin(nghieng), P = (a, b, e) => [x + a * c + b * s, y - a * s + b * c, z + e]; n.cau(j, REU, P(0, -r * .8, 0), r * .36); n.cau(j, CAM, P(0, 0, 0), r * .74, .98);
  for (const [so, R, dau, loe, a, b, lech] of [[15, .97, 30, .1, '#ffb91f', '#ffdb45', 0], [14, .97, 52, .07, '#ffc42a', '#ffe25c', .5], [11, .95, 70, .05, '#ffcf38', '#ffe97a', .25], [7, .93, 88, .03, '#ffd94a', '#fff3a8', .5]]) for (let i = 0; i < so; i++) { const q = (i + lech) / so * TAU, D = []; for (let k = 0; k <= 4; k++) { const g = mix(-68, dau, k / 4) * PI / 180, l = r * (R + loe * (k / 4) ** 3); D.push(P(Math.cos(q) * Math.cos(g) * l, Math.sin(g) * l * .92, Math.sin(q) * Math.cos(g) * l)); } n.phien(j, D, r * (TAU / so) * 1.16 * R, [a, b, k13(a)], { ra: V(Math.cos(q) * c, .15 - Math.cos(q) * s, Math.sin(q)), nhon: 4.5, goc: .3, vong: .12, n: 9, be: .07, dinh: .7, day: .012 }); }
  for (let i = 0; i < 7; i++) { const q = i / 7 * TAU; n.phien(j, [P(0, -r * .98, 0), P(Math.cos(q) * r * .6, -r * .84, Math.sin(q) * r * .6), P(Math.cos(q) * r * .98, -r * .38, Math.sin(q) * r * .98)], r * .42, [REU2, REU3], { ra: V(Math.cos(q), -.3, Math.sin(q)), n: 6, day: 0 }); } };
const k13 = b => pha(b, '#f0a010', .3);
export function domDom(f) {
  f.joint = PIVOT13; f.scale = .58; const n = new NanUnit(), S = dau([.41, .39, .02, .8]);
  /* ---- thân: áo lá xanh rêu ôm người, cổ lá vàng chanh, chân váy bằng lá nhọn ---- */
  n.bo('body', 1.3, 2.18, y => { const k = Math.abs(y - 1.58) / .58; return [.27 + .1 * Math.min(1, k) ** 1.3, .19 + .05 * Math.min(1, k)]; }, REU, .06, { n: 3.4 }); n.bo('body', 2.12, 2.36, () => [.15, .145], DA, .02, { n: 3 }); n.bo('body', .92, 1.36, () => [.33, .25], CHANH, .07, { n: 3.4 });
  for (const e of [-1, 1]) { n.phien('body', [[e * .02, 2.25, .15], [e * .16, 2.2, .235], [e * .27, 2.05, .25]], .2, [CHANH2, CHANH, REU3], { ra: V(e * .2, .5, 1), nhon: 2, goc: .7, n: 8 }); n.phien('body', [[e * .1, 2.27, -.1], [e * .28, 2.22, -.02], [e * .4, 2.14, .1]], .17, [CHANH2, CHANH, REU3], { ra: V(e * .5, 1, 0), nhon: 2, goc: .7, n: 7 }); }
  n.cau('body', VANG, [0, 2.06, .26], .055); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; n.cau('body', VANG2, [Math.sin(q) * .06, 2.06 + Math.cos(q) * .06, .25], .032); }
  for (const [so, y, r1, d, w, lech, a, b] of [[7, 1.37, .5, .5, .3, .5, REU2, REU], [7, 1.4, .43, .4, .28, 0, REU, REU3]]) for (let i = 0; i < so; i++) { const q = (i + lech) / so * TAU, sx = Math.sin(q), cz = Math.cos(q); n.phien('body', [[sx * .29, y, cz * .215], [sx * r1 * .9, y - d * .45, cz * r1 * .78], [sx * r1, y - d, cz * r1 * .9]], w, [a, b, REU2], { ra: V(sx, .25, cz), nhon: 1.5, goc: .55, vong: .22, n: 9, dinh: .4 }); }
  f.both((k, a, l) => {
    /* tay áo vàng chanh, găng lá xanh, bàn tay nhỏ */
    n.tien(a, [[-.5, .115, .12, CHANH3], [-.3, .135, .14, CHANH], [-.06, .15, .155, CHANH], [.06, .12, .13, CHANH2], [.1, .09, .1, CHANH2], [.135, .01, .01, CHANH2]], { n: 2.6, seg: 20 }); n.bo(a, -.8, -.44, y => [.115 + .035 * (y + .8) / .36, .125 + .035 * (y + .8) / .36], REU, .03, { n: 3.2 }); n.bo(a, -.94, -.76, () => [.105, .12], DA, .045, { n: 3.4 }); for (const e of [-1, 1]) n.phien(a, [[0, -.56, e * .13], [0, -.44, e * .165], [0, -.32, e * .16]], .2, [REU, REU3], { ra: V(0, 0, e), n: 6 });
    /* quần bó vàng chanh, ủng lá có mũi nhọn ở cổ ủng */
    n.bo(l, -.56, .1, () => [.155, .165], CHANH, .04, { n: 3.4 }); n.bo(l, -1, -.44, y => [.165, .185 + (y < -.82 ? .05 : 0), 0, y < -.82 ? .05 : 0], REU, .06, { n: 3.4 }); for (const e of [-1, 1]) n.phien(l, [[0, -.6, e * .165], [0, -.42, e * .195], [0, -.24, e * .172]], .3, [REU, REU3], { ra: V(0, 0, e), nhon: 1.6, goc: .8, n: 8 });
  });
  /* ---- quả bông xù sau lưng: lõi sáng, hai lớp tơ ---- */
  n.cau('duoi', '#fff3a0', [0, -.12, -.44], .41); n.xu('duoi', [0, -.12, -.44], .42, 760, .045, .042, ['#e2da62', '#faf6ae']); n.xu('duoi', [0, -.12, -.44], .42, 320, .07, .034, ['#efe888', '#fffde0']);
  for (const [j, e, g] of [['la1', -1, .1], ['la2', 1, 0]]) n.phien(j, [[0, 0, 0], [e * .26, .2 + g, -.16], [e * .62, .26 + g, -.22], [e * .92, .04 + g, -.2]], .32, [REU2, REU3, '#c6d86a'], { ra: V(e * .1, .75, .9), nhon: 1.7, goc: .3, vong: .26, n: 14, dinh: .42 });
  /* ---- mặt ---- */
  n.hop('head', DA, [0, .4, 0], [.82, .78, .76], 0, .13, 4.4); matNgu(n, { mi: '#4a4a16', may: '#a7a544', moi: '#c9745f' });
  for (const e of [-1, 1]) { n.phien('head', [[e * .38, .34, -.02], [e * .58, .42, -.06], [e * .84, .56, -.12]], .24, [DA, '#fbe3cf'], { ra: V(e * .15, .1, 1), nhon: 1.5, goc: .8, vong: .3, n: 9, dinh: .3, day: .05 }); n.phien('head', [[e * .43, .35, .02], [e * .58, .43, -.025], [e * .72, .5, -.07]], .12, ['#f3c3a8', '#f7d3bb'], { ra: V(e * .15, .1, 1), n: 7, day: 0 }); }
  /* ---- tóc: mọi lọn mọc từ đỉnh đầu đổ xuống theo khối đầu, chừa mặt; mái tròn ngang mày, một lọn cong giữa trán ---- */
  n.bo('head', .3, .88, y => [.425 - Math.max(0, y - .72) * .5, .36 - Math.max(0, y - .72) * .5, 0, -.05], '#cfcd66', .12, { n: 4.4 });
  const loc = (a0, a1, v1, w, o, sac = 0, cong = 0) => { const D = []; for (let i = 0; i <= 8; i++) { const s = i / 8, k = em((s - .15) / .6); D.push(S(mix(a0, a1, k), .02 + (v1 - .02) * s, .035 + o * Math.sin(Math.min(1, s * 1.35) * PI / 2) - (s > .85 ? cong * (s - .85) : 0))); } n.soi('head', D, w, TOC, { sac, S: 14, tu: .55, dep: .5, goc: .5 }); };
  for (let i = 0; i < 13; i++) { const a = 58 + (i + .5) / 13 * 244; loc(a, a, .98 + .05 * Math.sin(i * 2.4), .115, .075, i % 2 ? .06 : -.06, .25); }
  for (let i = 0; i < 9; i++) { const a = -46 + i / 8 * 92; loc(a * .75, a, .415 + .07 * (Math.abs(a) / 46) ** 2 + .02 * (i % 2), .085, .07, .1 + (i % 2) * .08, .3); }
  for (const e of [-1, 1]) { loc(e * 40, e * 55, .88, .085, .06, .02, .2); loc(e * 46, e * 66, 1.06, .075, .07, -.05, .2); }
  n.soi('head', [[.02, .84, .3], [.0, .8, .45], [-.05, .72, .5], [-.075, .61, .505], [-.03, .53, .51], [.035, .53, .515], [.045, .58, .51]], .06, TOC, { sac: .22, S: 18, tu: .4, dep: .6, goc: .6 });
  /* hai búi nụ hoa: khối khía múi, dưới có đài lá */
  for (const e of [-1, 1]) { n.mui('head', [e * .46, .98, -.08], .25, 9, TOC, { cao: .94, nghieng: -e * .5 }); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU, c = Math.cos(e * .5), s = Math.sin(e * .5), P = (a, b, z) => [e * .46 + a * c + b * s, .98 - a * s + b * c, -.08 + z]; n.phien('head', [P(0, -.25, 0), P(Math.cos(q) * .19, -.17, Math.sin(q) * .19), P(Math.cos(q) * .262, .0, Math.sin(q) * .262)], .13, [REU2, REU3], { ra: V(Math.cos(q), .2, Math.sin(q)), n: 6, day: 0 }); } }
  /* ---- gậy hoa hai nhánh: nhánh thẳng ngang vai đầu, nhánh thứ hai tách từ tay cầm, dài và vươn cao quá đầu, có lá cuộn ---- */
  const cuong = { day: 1, tron: 1, bong: [], nhon: .97, tam: [0, 0, -9] }; n.lon('den', [[.03, -1.0, -.02], [0, -.5, 0], [0, 0, 0], [.05, .5, .02], [.13, .98, .04], [HOA13[0] - .02, HOA13[1] - .27, HOA13[2]]], .085, REU, { ...cuong, dau: .8, doan: 22 }); bong(n, 'den', HOA13, .26, .16);
  n.lon('den', [[0, -.02, -.03], [-.03, .5, -.12], [.02, 1.0, -.2], [.07, 1.5, -.22], [0, 1.95, -.2], [-.16, 2.24, -.16]], .08, REU, { ...cuong, dau: .9, doan: 26 }); bong(n, 'den', [-.27, 2.45, -.14], .3, -.42);
  n.phien('den', [[.05, 1.6, -.2], [.26, 1.92, -.18], [.5, 1.98, -.16], [.6, 1.78, -.15], [.48, 1.68, -.15]], .16, [REU2, REU3], { ra: V(.1, .5, 1), n: 16, vong: .3 }); n.phien('den', [[.04, 1.72, -.2], [-.2, 1.76, -.16], [-.4, 1.6, -.14]], .14, [REU2, REU3], { ra: V(-.1, .7, 1), n: 9, vong: .3 }); for (const [y, x, e] of [[.36, .03, 1], [.62, .06, -1]]) n.phien('den', [[x, y, .01], [x + e * .15, y + .12, .04], [x + e * .32, y + .08, .06]], .13, [REU2, REU3], { ra: V(0, .6, 1), n: 8, vong: .28 });
  f.mem = n.xong();
}
// bay lơ lửng, hai chân chụm thả lỏng, hông đẩy nhẹ ra sau cho cân với quả bông, hai tay chắp trước ngực giữ gậy hoa tựa vào vai, lim dim đung đưa. a: lúc gom vàng
const XUONG = V(0, -1, 0), huong = V(0, 0, 0), chi = (o, x, y, z) => o.quaternion.setFromUnitVectors(XUONG, huong.set(x, y, z).normalize());
export function dang13(J, t, a = 0) {
  const n = Math.sin(t * 1.3), m = Math.sin(t * .65), nga = .2; J.body.position.set(m * .06, .92 + n * .12 + a * .12, -.16); J.body.rotation.set(nga + n * .012, m * .04, m * .02); J.head.rotation.set(-.12 + n * .025 - a * .1, m * .05, -.1 + m * .03);
  J.ll.rotation.set(.1 + n * .05, 0, .012); J.rl.rotation.set(.3 - n * .06, 0, -.012);
  const nho = n * .02 + a * .16; chi(J.ra, -.45, -.62 + nho, .43 + a * .1); chi(J.la, .46, -.72 + nho, .4 + a * .1); J.duoi.scale.setScalar(1 + n * .03 + a * .14); J.duoi.rotation.set(n * .05, m * .1, m * .06); J.la1.rotation.set(0, 0, n * .05); J.la2.rotation.set(0, 0, -n * .05);
}
