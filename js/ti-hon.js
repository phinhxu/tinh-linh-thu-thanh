// Model Tí Hon (id 17): tinh linh tí hon mũ hề vàng. Mũ hai chóp lệch (một dựng, một rũ dài), sợi tóc cuộn trước trán, tóc bob vàng kem đuôi hất, áo choàng vàng ghim ngọc hồng, tay áo loe một lớp mép lượn sóng, quần bí phồng. Thiết kế riêng, theo bảng màu của chủ game. Bậc R, giữ cỡ cũ, bay trên cao.
// Khớp riêng: "non" chóp mũ rũ bên trái, "nonr" chóp mũ dựng bên phải, "toc" sợi tóc cuộn, "choang" áo choàng. Không có bàn tay, hai tay là hai tay áo loe (đầu tay áo cách khớp TAY17).
import { NHIP17 } from './ult.js';
import { NanUnit, V, PI, TAU, em, mix, dau, matPhang, pha } from './nan-unit.js';
export const PIVOT17 = { body: [0, 0, 0], head: [0, 2.02, 0], la: [-.36, 1.76, 0], ra: [.36, 1.76, 0], ll: [-.17, .56, 0], rl: [.17, .56, 0], non: [-.2, .82, -.04, 'head'], nonr: [.2, .82, -.04, 'head'], toc: [.02, .84, .34, 'head'], choang: [0, 1.8, -.16] }, TAY17 = [0, -.66, .05];
const DA = '#fdebdc', VANG = '#ffc62e', VANG2 = '#eda312', VANG3 = '#ffdc6e', KEM = '#fdeebb', KEM2 = '#f0d48a', KEM3 = '#fff8dc', NGOC = '#ec3560', TOC = ['#d2ac52', '#f6df98', '#fff0bf'];
export function tiHon(f) {
  f.joint = PIVOT17; f.scale = .577; const n = new NanUnit(), S = dau([.41, .39, .02, .8]);
  /* ---- thân kem, đai vàng, quần bí phồng xẻ giữa, chân mũi nhọn ---- */
  n.bo('body', 1.26, 1.83, y => [.25 + (y - 1.26) * .12, .2 + (y - 1.26) * .06], KEM, .05, { n: 2.8 }); n.bo('body', 1.82, 2.08, () => [.14, .135], DA, .02, { n: 3 }); n.bo('body', 1.25, 1.33, () => [.285, .235], VANG, .035, { n: 2.6 });
  n.mat('body', 20, 96, (u, v) => { const q = v * TAU, s = Math.sin(q), c = Math.cos(q), y = 1.3 - .82 * u, p = Math.sin(Math.min(1, u * 1.02) * PI * .9 + .2) ** .6, xe = 1 - .16 * Math.exp(-((s / .13) ** 2)) * Math.sin(u * PI) ** .5, nep = 1 - .025 * Math.cos(q * 10) * u, r = (.17 + .36 * p) * xe * nep; return [V(s * r, y, c * r * .86), pha(pha(KEM, KEM3, Math.max(0, 1 - u * 2) * .6), KEM2, (1 - xe) * 3.4 + Math.max(0, u - .72) * 1.6)]; }, 1);
  for (const [l, e] of [['ll', -1], ['rl', 1]]) { n.bo(l, -.1, -.02, () => [.12, .125], VANG, .03, { n: 2.4 }); n.mat(l, 14, 20, (u, v) => { const q = v * TAU, w = mix(.1, .125, Math.sin(Math.min(1, u * 1.6) * PI / 2)) * (1 - Math.max(0, (u - .5) / .5) ** 2) + .002, y = -.06 - .5 * u; return [V(-Math.sin(q) * w + e * .05 * u, y, -Math.cos(q) * w * 1.1 + .16 * u * u), pha(KEM, KEM2, u * .5)]; }, 1); }
  /* ---- áo choàng vàng: cổ gập, vai mở phía trước, sau lưng hai vạt nhọn ---- */
  // một tấm liền phủ từ cổ xuống quá đai: trước mở vạt, hai bên trùm vai, sau xẻ giữa thành hai vạt nhọn
  const vat = q => { const a = Math.abs(q), b = PI - a; return .36 + .2 * em((a - .3) / .7) + .3 * em((a - 1.3) / 1) + .34 * Math.exp(-(((b - .5) / .34) ** 2)) - .16 * Math.exp(-((b / .13) ** 2)); };
  for (const [day, m1, m2] of [[0, VANG, VANG3], [.022, VANG2, VANG2]]) n.mat('choang', 22, 110, (u, v) => { const k = day ? 1 - v : v, q = mix(.24, TAU - .24, k), g = q > PI ? q - TAU : q, s = Math.sin(q), c = Math.cos(q), b = PI - Math.abs(g), H = vat(g), vai = Math.sin(Math.min(1, u * 1.9) * PI / 2), r = .15 + .34 * vai + .22 * u - day, xe = 1 - .1 * Math.exp(-((b / .12) ** 2)) * u; return [V(s * r * (1 + .24 * Math.abs(s) * vai) * xe, .16 - H * (u * .72 + .28 * u * u) * (1.0) - .03 * vai * Math.abs(s), .16 + c * r * .76 * xe), pha(m1, m2, day ? 0 : .3 * u + .35 * Math.max(0, u - .92) * 12)]; });
  for (const e of [-1, 1]) n.phien('body', [[e * .02, 1.97, .13], [e * .15, 1.95, .2], [e * .27, 1.86, .22]], .2, [VANG3, VANG], { ra: V(e * .2, .5, 1), nhon: 2, goc: .7, n: 8 });
  n.cau('body', VANG2, [0, 1.86, .235], .105, .6); n.cau('body', NGOC, [0, 1.86, .26], .092, .7); n.cau('body', '#ffb3c4', [-.03, 1.89, .315], .022, .5);
  /* ---- tay áo: một lớp vải kem loe rộng, chỉ có mép cổ tay lượn sóng, viền vàng mảnh ---- */
  for (const [a, e] of [['la', -1], ['ra', 1]]) for (const trong of [0, 1]) n.mat(a, 20, 84, (u, v) => { const q = (trong ? 1 - v : v) * TAU, s = Math.sin(q), c = Math.cos(q), r = mix(.1, .3, u ** 1.25) - trong * .014, song = Math.cos(q * 6), y = -.03 - .76 * u - .04 * song * em((u - .8) / .2), o = 1 + .035 * song * u * u; return [V(e * .06 * u + s * r * o * .95, y, c * r * o * .8), trong ? KEM2 : u > .97 ? VANG3 : pha(KEM3, KEM, u)]; }, 1);

  n.cau('la', KEM2, [0, -.22, 0], .135, .9); n.cau('ra', KEM2, [0, -.22, 0], .135, .9);
  // phần áo choàng trùm vai: gắn vào khớp tay, giơ tay thì vẫn phủ ngoài tay áo
  for (const [a, e] of [['la', -1], ['ra', 1]]) for (const trong of [0, 1]) n.mat(a, 16, 40, (u, v) => { const q = (trong ? 1 - v : v) * TAU, s = Math.sin(q), c = Math.cos(q), t = Math.min(1, u / .3), k = Math.max(0, (u - .3) / .7), r = (u < .3 ? .15 * Math.sin(t * PI / 2) : .15 + .08 * k) - trong * .012, y = u < .3 ? .1 * Math.cos(t * PI / 2) : -.36 * k; return [V(s * r + e * .03 * k, y - trong * .01, c * r * .92), trong ? VANG2 : pha(VANG, VANG3, .3 * u)]; }, 1);
  /* ---- mặt: mắt to nâu mật ong, cười mỉm ---- */
  n.hop('head', DA, [0, .4, 0], [.82, .78, .76], 0, .13, 4.4); matPhang(n, { nhon: 1, mau: '#ffbf14', day: '#ffcf3e', vien: '#54380c', sang: '#ffffff', mi: '#2c1c0a', mui: '#c9a066', moi: '#c08a2c', moi2: '#7a5218' });
  /* ---- tóc bob: mọc từ đỉnh dưới vành mũ, đuôi hất cong ra ngoài; mái là những cánh tròn xếp giữa trán ---- */
  n.bo('head', .08, .88, y => [.43 - Math.max(0, y - .72) * .5, .35 - Math.max(0, y - .72) * .5, 0, -.06], '#e6c97c', .12, { n: 4.4 });
  const loc = (a0, a1, v1, w, o, sac = 0, hat = 0) => { const D = []; for (let i = 0; i <= 9; i++) { const s = i / 9, k = em((s - .05) / .6), p = S(mix(a0, a1, k), mix(.03, v1, s), .04 + o * Math.sin(Math.min(1, s * 1.4) * PI / 2)), h = Math.max(0, s - .66) / .34, q = a1 * PI / 180; D.push([p[0] + Math.sin(q) * hat * h, p[1] + hat * .62 * h ** 3, p[2] + Math.cos(q) * hat * h]); } n.soi('head', D, w, TOC, { sac, S: 18, tu: .4, dep: .55, goc: .6 }); };
  for (let i = 0; i < 13; i++) { const a = 68 + i / 12 * 224; loc(a, a, 1.16, .13, .085, i % 2 ? .04 : -.03, .1 + .22 * Math.abs(Math.sin(a * PI / 180))); }
  for (const [a, v, w] of [[-38, .5, .085], [-24, .4, .09], [24, .4, .09], [38, .5, .085], [-10, .4, .085], [10, .4, .085], [0, .46, .095]]) loc(a * .5, a, v, w, a ? .07 : .09, Math.abs(a) > 20 ? .06 : .13);
  for (const e of [-1, 1]) { loc(e * 40, e * 50, .98, .085, .07, .08); loc(e * 44, e * 60, 1.42, .08, .075, .0, .02); }
  /* sợi tóc cuộn vươn lên trước mũ */
  n.lon('toc', [[0, -.1, .02], [-.05, .12, .12], [.0, .34, .14], [.16, .46, .13], [.32, .4, .12], [.34, .25, .12], [.24, .19, .12]], .075, '#f6df98', { day: 1, tron: 1, bong: [], nhon: .75, dau: .8, doan: 30, tam: [.15, .3, -4] });
  /* ---- mũ: vành ôm đầu, mép trước là những cánh lá xòe, hai chóp lệch nhau ---- */
  const vm = (v, o, q) => { let a = q * 180 / PI; if (a > 180) a -= 360; return S(a, v, o); };
  n.mat('head', 9, 72, (u, v) => { const q = v * TAU, p = vm(.27 - .23 * u, .1 + .03 * Math.sin(u * PI), q); return [V(p[0], p[1] + .04 * u, p[2]), pha(VANG2, VANG, .4 + u)]; }, 1);
  for (const [a, w, h, x] of [[0, .3, .3, 0], [-32, .34, .28, -.1], [32, .34, .28, .1], [-64, .36, .22, -.2], [64, .36, .22, .2]]) { const p = vm(.29, .11, (a + 360) % 360 * PI / 180), q = a * PI / 180, s = Math.sin(q), c = Math.cos(q); n.phien('head', [[p[0], p[1] - .02, p[2]], [p[0] + s * .07, p[1] + h * .5, p[2] + c * .06], [p[0] + s * .12 + x, p[1] + h, p[2] + c * .08]], w, ['#ffd24e', '#ffe58e', VANG], { ra: V(s, .1, c), nhon: 1.5, goc: .85, vong: .12, n: 9, dinh: .3, day: .03 }); }
  const chop = (j, D, r0, r1, dep) => { const K = D.length - 1, at = u => { const s = Math.min(K - 1e-6, u * K), i = Math.floor(s), g = s - i, P = k => D[Math.max(0, Math.min(K, k))]; return [0, 1, 2].map(c => { const [a, b, d, e] = [P(i - 1)[c], P(i)[c], P(i + 1)[c], P(i + 2)[c]]; return b + .5 * g * (d - a + g * (2 * a - 5 * b + 4 * d - e + g * (3 * (b - d) + e - a))); }); }; n.mat(j, 30, 26, (u, v) => { const p = at(u), t = at(Math.min(1, u + .02)), b = at(Math.max(0, u - .02)), T = V(t[0] - b[0], t[1] - b[1], t[2] - b[2]).normalize(), Z = V(0, 0, 1), X = V(0, 0, 0).crossVectors(T, Z).normalize(), Y = V(0, 0, 0).crossVectors(X, T), q = v * TAU, r = mix(r0, r1, u ** .9) * (u > .9 ? Math.sqrt(Math.max(.0004, 1 - ((u - .9) / .1) ** 2)) : 1); return [V(...p).addScaledVector(X, Math.sin(q) * r).addScaledVector(Y, Math.cos(q) * r * dep), pha(pha(VANG2, VANG, .5 + .5 * Math.cos(q)), VANG3, Math.max(0, Math.cos(q)) * .35)]; }, 1); };
  chop('nonr', [[-.03, -.12, 0], [.08, .16, 0], [.2, .44, -.02], [.4, .68, -.03], [.66, .8, -.02]], .34, .07, .95); chop('non', [[.03, -.12, 0], [-.08, .2, -.02], [-.2, .52, -.05], [-.42, .7, -.06], [-.62, .48, -.05], [-.7, .02, -.04], [-.66, -.5, -.04], [-.52, -1.0, -.06]], .35, .035, .85);
  f.mem = n.xong();
}
/* ---- dáng: bay trên cao, nhún nhẹ, hai tay áo dang như cánh nhỏ, chân đung đưa; đánh thường thì xoay nhẹ, hất tay phải ra trước ---- */
export function dang17(J, t) {
  const n = Math.sin(t * 2.1), m = Math.sin(t * 1.15), h = Math.sin(t * 2.1 - .8), q = J.at ?? 9, a = q < 1.1 ? em(q / .14) * (1 - em((q - .5) / .45)) : 0, day = q < 1.1 ? em((q - .17) / .07) * (1 - em((q - .26) / .25)) : 0, y = 1 - a;
  J.body.position.set(m * .1 * y, 1.42 + n * .13, a * .06 + day * .14); J.body.rotation.set(.08 + a * .16, m * .12 * y - a * .35, m * .07 * y); J.head.rotation.set(-.08 + h * .04 - a * .06, m * .1 * y + a * .3, -.06 * y + m * .04);
  J.la.rotation.set(-.12 + a * .3, 0, -.5 - n * .16 - a * .15); J.ra.rotation.set(-.12 * y - a * 1.4 - day * .2, 0, (.5 + n * .16) * y); J.ll.rotation.set(.12 + h * .16, 0, -.05); J.rl.rotation.set(.3 - h * .16, 0, .05);
  J.non.rotation.set(h * .05, 0, -.04 + h * .06 + day * .16); J.nonr.rotation.set(h * .04, 0, .02 - h * .05 - day * .1); J.toc.rotation.set(h * .06 + day * .2, 0, h * .06); J.choang.rotation.set(.02 + h * .03 + a * .05, 0, m * .02);
}
// Thu Nhỏ Bộc Phá: hai tay áo dang rộng rồi khép dần lại như đang ép con quái, chụm vào là vỗ mạnh ra trước
export function ult17(J, t) {
  const N = NHIP17; if (t > N.het) return false; const w = em(t / .2) * (1 - em((t - 1.4) / (N.het - 1.4))), ep = em((t - .25) / (N.phong - .3)), vo = em((t - N.phong + .06) / .08), nay = Math.sin(Math.max(0, Math.min(1, (t - N.no) / .4)) * PI);
  J.body.position.y += (.2 * ep - .1 * vo + .22 * nay) * w; J.body.position.z += vo * .2 * w; J.body.rotation.set(mix(J.body.rotation.x, -.12 * (1 - vo) + .26 * vo, w), J.body.rotation.y * (1 - w), J.body.rotation.z * (1 - w)); J.head.rotation.y *= 1 - w;
  for (const [k, e] of [['la', -1], ['ra', 1]]) { const r = J[k].rotation; r.set(mix(r.x, -1.35 - vo * .15, w), 0, mix(r.z, e * mix(1.15, -.28, ep), w)); } J.non.rotation.z += (.2 * vo - .1 * ep) * w; J.nonr.rotation.z -= (.16 * vo - .1 * ep) * w; J.toc.rotation.x += vo * .3 * w; return true;
}
