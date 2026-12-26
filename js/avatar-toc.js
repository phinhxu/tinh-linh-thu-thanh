// Các kiểu tóc của avatar, nặn từ nhiều lọn mềm theo ảnh mẫu của chủ game. Tọa độ tính trong khớp head: cằm y 0.03, đỉnh đầu y 0.81, mặt hướng +z, +x là bên phải ảnh.
import { sang, toi, ngau } from './avatar-nan.js';
const G = Math.PI / 180, HW = .4, HD = .385;
// điểm trên mặt đầu: a góc quanh đầu (0 trước mặt, 90 bên +x, 180 sau gáy), v từ đỉnh (0) xuống cằm (1), o độ phồng
const S = (a, v, o = 0) => { const x = Math.sin(a * G), z = Math.cos(a * G), r = 1 / (Math.abs(x / HW) ** 3.4 + Math.abs(z / HD) ** 3.4) ** (1 / 3.4), t = Math.min(1, v / .5) * Math.PI / 2, k = Math.sin(t) ** .84; return [x * (r + o) * k, v < .5 ? .46 + (.44 + o) * Math.max(0, Math.cos(t)) ** .8 : .46 - (v - .5) * .86, z * (r + o) * k]; };
const tron = (a, b, k) => a + (b - a) * k;
// lớp tóc lót sát da đầu, chừa khuôn mặt
function lot(f, c, duoi = .95, o = .025, dam = .8) { const m = toi(c, dam), R = []; const n = 16; for (let i = 0; i < 40; i++) { const a = i * 9, A = Math.abs(a > 180 ? a - 360 : a), h = A < 52 ? .3 : A < 78 ? tron(.3, duoi, (A - 52) / 26) : duoi; R.push([a, h]); } const P = [], N = [], C = [], I = [], q = parseInt(m.slice(1), 16), l = x => (x / 255) ** 2.2, K = [l(q >> 16), l(q >> 8 & 255), l(q & 255)];
  R.forEach(([a, h]) => { for (let j = 0; j <= n; j++) { const p = S(a, h * j / n, o), v = S(a, h * j / n, o + .1); P.push(...p); const d = [v[0] - p[0], v[1] - p[1] + (j < 3 ? .1 : 0), v[2] - p[2]], L = Math.hypot(...d) || 1; N.push(...d.map(x => x / L)); C.push(...K); } }); for (let i = 0; i < 40; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = (i + 1) % 40 * (n + 1) + j; I.push(a, a + 1, b, b, a + 1, b + 1); } f.them('head', P, N, C, I); }
// uốn lượn một đường: thêm sóng ngang và sóng ra ngoài, mạnh dần về đuôi
const uon = (D, bien, nhip, pha, tu = .15) => { const n = 22, L = D.length - 1, R = []; for (let i = 0; i <= n; i++) { const u = i / n, s = Math.min(L - 1e-6, u * L), k = Math.floor(s), g = s - k, a = D[k], b = D[k + 1], p = [0, 1, 2].map(j => tron(a[j], b[j], g)), A = bien * Math.max(0, (u - tu) / (1 - tu)) ** .7, t = Math.atan2(p[0], p[2]), w = Math.sin(u * nhip + pha) * A, r = Math.cos(u * nhip + pha) * A * .55; R.push([p[0] + Math.cos(t) * w + Math.sin(t) * r, p[1], p[2] - Math.sin(t) * w + Math.cos(t) * r]); } return R; };
const lac = (r, c, k = .1) => { const x = r() * 2 - 1; return x > 0 ? sang(c, x * k) : toi(c, 1 + x * k * 1.4); };
const no = (f, j, c, [x, y, z], k, s = 1, dai = .34) => { for (const m of [-1, 1]) { f.lon(j, [[x, y, z], [x + m * .1 * s, y + .055 * s, z + .015 * k], [x + m * .2 * s, y + .03 * s, z]], .17 * s, m > 0 ? c : toi(c, .93), { day: .5, nhon: .7, tron: 1, dau: .35, doan: 9, bong: [.6], tam: [x, y, z - 1] }); if (dai) f.lon(j, [[x, y, z], [x + m * .06 * s, y - dai * .5, z + .01], [x + m * (.1 + .02 * k) * s, y - dai, z]], .12 * s, toi(c, .92), { day: .22, nhon: .8, tron: 1, dau: .45, doan: 8, bong: [.55], tam: [x, y, z - 1] }); } f.hop(j, toi(c, .86), [x, y, z + .02], [.075 * s, .085 * s, .085 * s], [0, 0, 0], .03, 3); };
// suối tóc dài: mỗi lọn chạy liền từ xoáy tóc, ôm đầu, qua vai rồi xuống lưng. n: số lọn, y: đuôi, x: nửa rộng ở đuôi, o: độ phồng, song: biên độ sóng
const suoi = (f, c, r, { n = 17, y = -1.3, x = .56, o = .1, w = .2, song = 0, nhip = 7, mo = 104, pt = 0 }) => {
  for (const [lop, so, thu] of [[0, n - 3, .035], [1, n, 0]]) for (let i = 0; i < so; i++) { const t = tron(-1, 1, i / (so - 1)), k = Math.sign(t), d = Math.abs(t), a = 180 - t * mo, O = o - thu, X = t * x, Y = y - .16 * Math.cos(t * 1.5) + r() * .1 + (lop ? 0 : .12), h = S(a, .84, O), D = [S(pt, .02, .045 + O * .3), S(tron(pt > 0 ? 0 : 180, a, d > .1 ? 1 : .6), .16, O * .9), S(a, .36, O), S(a, .6, O), h, [tron(h[0], X, .45), -.1, tron(h[2], -.46, .8) - .02], [X * .97, -.42, -.475 + d * .02 + (lop ? 0 : .05)], [X, tron(-.42, Y, .55), -.49 + (lop ? 0 : .055)], [X * .97, Y, -.46 + (lop ? 0 : .04)]];
    f.lon('duoi', song ? uon(D, song, nhip, k > 0 ? .8 : -2.3, .5) : D, w, lop ? lac(r, c, .06) : toi(c, .86), { bong: [], vong: [.62, y * .5], doan: 25, nhon: .8, dam: .66, dau: .4 }); }
};
// tóc hai bên thái dương dài tới vai, che kín khoảng giữa mái và suối tóc
const thaiduong = (f, c, r, o = .09, v = 1.04) => { for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const a = k * (60 + i * 11); f.lon('head', [S(k * 40, .05, .045), S(a, .2, o), S(a, .42, o + .005), S(a, .72, o), S(a, v + r() * .06, o - .03)], .19, lac(r, c, .07), { bong: [], vong: [.62], doan: 15, nhon: .72, dam: .66 }); } };
// lọn dài buông trước vai: k bên, d lệch ra ngoài, y đuôi
const truocvai = (f, c, k, d, w, y, song = 0, nhip = 7, pha = 0) => { const D = [S(k * 24, .07, .05), S(k * (48 + d * 60), .24, .12), S(k * (57 + d * 80), .5, .12), [k * (.45 + d), .06, .31 - d * .5], [k * (.42 + d), -.32, .42 - d * .25], [k * (.42 + d), tron(-.32, y, .55), .44 - d * .25], [k * (.36 + d), y, .43 - d * .25]]; f.lon('head', song ? uon(D, song, nhip, k * 1.4 + pha, .42) : D, w, d ? toi(c, .9) : c, { bong: [], vong: [.62, y * .5], doan: 24, nhon: .72, dau: .4 }); };
export const TOC_NU = [
  { ma: 'xoan', ten: 'Xoăn bồng', m: 0, nhom: 'nu', ve(f, c) {
    lot(f, c); const r = ngau(7), pt = 14;
    // sau và hai bên: ba tầng, tầng trong dài hơn
    for (const [T, n, yy, o] of [[0, 19, -.74, .2], [1, 18, -.5, .3], [2, 17, -.22, .37]]) for (let i = 0; i < n; i++) { const a = tron(74, 286, (i + (T % 2) * .5) / (n - .5)) + r() * 6, sau = Math.abs(a - 180) < 62, x = Math.sin(a * G), z = Math.cos(a * G), ra = o + r() * .07, y = sau ? yy - .12 + r() * .14 : Math.max(yy, .06) + r() * .06, R = .42 + ra; f.lon('head', uon([S(tron(pt, a, .6), .06, .05), S(a, .26, .1 + T * .03), S(a, .55, ra * .8), [x * R * 1.08, .12, z * R - .02], [x * R * 1.02, tron(.1, y, .55), z * (R - .02) - (sau ? 0 : .06)], [x * R * 1.12, y, z * R - (sau ? 0 : .08)]], .105, 17 + r() * 4, r() * 6, .24), .19, lac(r, c, .14), { bong: [.3, .5, .72], doan: 25, dam: .55, nhon: .72 }); }
    // mảng phủ trước vai
    for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const x = k * (.3 + i * .065), y = -.62 + i * .035 + r() * .08; f.lon('head', uon([S(pt + k * 20, .08, .05), S(k * (52 + i * 6), .3, .12), S(k * (62 + i * 6), .6, .12 + i * .02), [k * (.46 + i * .03), .05, .28 - i * .02], [x + k * .1, -.28, .42 - i * .02], [x, y, .43 - i * .02]], .095, 17 + r() * 3, i * 1.7, .3), .17, lac(r, c, .14), { bong: [.28, .5, .74], doan: 25, dam: .55, nhon: .72 }); }
    // phủ đỉnh
    for (let i = 0; i < 15; i++) { const a = 60 + i * 17; f.lon('head', uon([S(pt, .02, .05), S(tron(pt, a, .7), .16, .1), S(a, .36, .15), S(a + 5, .56, .2), S(a + 9, .72, .28)], .075, 11, i * 1.3, .4), .2, lac(r, c, .14), { bong: [.42, .75], doan: 18, dam: .6 }); }
    // mái cong, rẽ lệch
    for (const [a, v, w, l] of [[-62, .8, .2, -14], [-46, .7, .19, -12], [-30, .5, .18, 12], [-15, .53, .16, 12], [-4, .44, .13, 10], [26, .4, .14, -12], [40, .52, .17, 12], [56, .74, .18, 14], [66, .84, .18, 14]]) f.lon('head', uon([S(pt, .03, .05), S(tron(pt, a, .5), .14, .14), S(a, .3, .13), S(a, tron(.3, v, .55), .1), S(a + l, v, .09)], .045, 10, a, .45), w, lac(r, c, .14), { bong: [.38], dam: .64, doan: 16 });
  } },
  { ma: 'bong', ten: 'Hai chùm bồng', m: 9, nhom: 'nu', ve(f, c) {
    lot(f, c, .95, .05); lot(f, c, .97, .062, .9); const r = ngau(11);
    for (const k of [-1, 1]) {
      const X = k * .52, Y = .74;
      // sau gáy chải lên hai chùm
      for (let i = 0; i < 11; i++) { const d = i / 10, v = .07 + d * .86, D = []; for (let q = 0; q <= 6; q++) { const u = q / 6, a = tron(1, 96, u); D.push(S(180 - k * a, tron(v, .2 + d * .3, u ** 1.5) + Math.sin(u * 3.14) * .03, .082)); } D.push([X * .97, Y - .03 - d * .08, -.08]); f.lon('head', D, .16, lac(r, c, .03), { bong: [.3], nhon: .8, tron: 1, day: .11, dam: .82, dau: .85, doan: 17 }); }
      // vòng tóc phồng: đi lên, vòng ra ngoài rồi thắt lại
      for (let i = 0; i < 9; i++) { const t = i / 9 * 360, u = Math.cos(t * G), w = Math.sin(t * G); f.lon('head', [[X * .8, Y - .02 + u * .03, -.1 + w * .06], [X + k * .02 + u * k * .07, Y + .16 + u * .05, -.1 + w * .13], [X + k * .17 + u * k * .13, Y + .02, -.1 + w * .2], [X + k * .16 + u * k * .14, Y - .24, -.1 + w * .18], [X + k * .1 + u * k * .035, Y - .44, -.1 + w * .04]], .19, lac(r, c, .08), { bong: [.42, .5], tam: [X + k * .13, Y - .1, -.1], nhon: .7, tron: 1, doan: 16 }); }
      const D = [X + k * .1, Y - .44, -.1]; f.hop('head', toi(c, .8), D, [.15, .075, .15], [0, 0, 0], .03, 2.4);
      for (let i = 0; i < 7; i++) { const t = i / 7 * 360, u = Math.cos(t * G), w = Math.sin(t * G), y = -.68 - r() * .24; f.lon('head', uon([[D[0], D[1], D[2]], [D[0] + k * .06 + u * .1, D[1] - .16, D[2] + w * .1], [D[0] + k * .1 + u * .13, .1, D[2] + w * .13 + .14], [D[0] + k * .08 + u * .11, -.22, .4 + w * .09], [D[0] + k * .02 + u * .1, y, .43 + w * .07]], .055, 7, i * .5 + (k > 0 ? 0 : 3), .45), .17, lac(r, c, .08), { bong: [.3, .64], tam: [D[0] + k * .06, 0, D[2]], doan: 18 }); }
      // tóc mai dài trước vai
      f.lon('head', [S(k * 14, .08, .04), S(k * 40, .24, .1), S(k * 58, .5, .1), [k * .45, .1, .32], [k * .42, -.3, .39], [k * .36, -.68, .4]], .15, c, { bong: [.35, .68], doan: 18 }); f.lon('head', [S(k * 16, .1, .05), S(k * 50, .28, .08), S(k * 66, .56, .09), [k * .49, .02, .24], [k * .47, -.24, .33], [k * .44, -.48, .4]], .13, toi(c, .9), { bong: [.4], doan: 16 });
    }
    // mái rẽ: bên phải vuốt dài qua trán
    for (const [a, v, w, g] of [[-22, .44, .16, 0], [-38, .62, .18, 0], [-52, .84, .17, 0], [-64, .95, .15, 0], [16, .3, .19, 1], [30, .42, .21, 1], [44, .56, .21, 1], [56, .72, .19, 1]]) f.lon('head', [S(-6, .05, .04), S(tron(-6, a, .45), .13, .13), S(a, .27, .12), S(a + (g ? 6 : 0), tron(.27, v, .6), .085), S(a + (g ? 12 : 5), v, .06)], w, lac(r, c, .1), { bong: [.42], doan: 14 });
    for (let i = 0; i < 6; i++) { const k = i % 2 ? 1 : -1, q = i >> 1; f.lon('head', [S(180, .04 + q * .02, .04), S(k * (110 - q * 18), .12, .06), S(k * (86 - q * 14), .26, .07), [k * .43, .7, -.06]], .2, lac(r, c, .06), { bong: [.5], nhon: .8, tron: 1, day: .3 }); }
  } },
  { ma: 'daino', ten: 'Dài thẳng thắt nơ', m: 2, nhom: 'nu', ve(f, c) {
    lot(f, c); const r = ngau(5);
    suoi(f, c, r, { y: -1.28, x: .56 }); thaiduong(f, c, r);
    [[-60, .7, .17], [-46, .54, .15], [-33, .48, .15], [-20, .52, .14], [-8, .47, .14], [4, .53, .14], [15, .46, .13], [27, .49, .14], [40, .52, .15], [54, .66, .16]].forEach(([a, v, w]) => f.lon('head', [S(a * .3, .03, .04), S(a * .8, .16, .1), S(a, .32, .1), S(a, tron(.32, v, .6), .08), S(a + 3, v, .055)], w, lac(r, c, .07), { bong: [], vong: [.62], doan: 14, nhon: .62 }));
    for (const k of [-1, 1]) { truocvai(f, c, k, 0, .14, -1.2); truocvai(f, c, k, .07, .11, -1.05); no(f, 'head', '#ef7fa3', [k * .56, .3, .0], k, 1.05, .42); }
    f.lon('head', [S(-60, .2, .09), S(-78, .3, .16), [-.62, .5, .1], [-.74, .42, .1]], .1, c, { bong: [.4], doan: 10 });
  } },
  { ma: 'hime', ten: 'Mái bằng cài bờm', m: 1, nhom: 'nu', ve(f, c) {
    lot(f, c); const r = ngau(9);
    suoi(f, c, r, { y: -1.2, x: .62, song: .045, o: .105 }); thaiduong(f, c, r, .1);
    // mái bằng: lọn sát nhau, đuôi cắt ngang
    for (let i = 0; i < 9; i++) { const a = -50 + i * 12.5; f.lon('head', [S(a * .8, .08, .06), S(a, .2, .11), S(a, .36, .115), S(a, .44, .1), S(a, .51 + (i % 3 === 1 ? .015 : 0), .08)], .155, lac(r, c, .05), { bong: [], vong: [.62], doan: 14, nhon: .82, tron: 1, day: .5 }); }
    for (const k of [-1, 1]) { truocvai(f, c, k, .07, .17, -1.02, .035); truocvai(f, c, k, 0, .19, -1.16, .035); }
    // bờm
    const B = []; for (let i = 0; i <= 12; i++) { const t = (i / 12 * 2 - 1) * 82 * G; B.push([Math.sign(t) * Math.abs(Math.sin(t)) ** .84 * .54, .46 + Math.max(0, Math.cos(t)) ** .8 * .575, .1]); } f.lon('head', B, .13, '#f2a9bf', { day: .3, tam: [0, .3, .1], dau: .7, nhon: .8, tron: 1, bong: [.5], doan: 26, dam: .85 });
  } },
  { ma: 'buinho', ten: 'Ngắn tỉa búi đôi', m: 4, nhom: 'nu', ve(f, c) {
    lot(f, c); const r = ngau(3);
    for (let i = 0; i < 17; i++) { const a = 62 + i * 14.8, m = Math.abs(a - 180), y = 1.02 + (m < 40 ? .14 - m * .003 : 0); f.lon('head', [S(180, .03, .04), S(a, .18, .09), S(a, .42, .12), S(a, .72, .11), S(a + (a > 180 ? -6 : 6), y, .05)], .23, lac(r, c, .06), { bong: [], vong: [.62], doan: 14, nhon: .6, dam: .7 }); }
    for (let i = 0; i < 10; i++) { const a = 72 + i * 24, q = a > 180 ? 1 : -1; f.lon('head', [S(a, .3, .09), S(a, .55, .16), S(a, .78, .16), S(a + q * -4, .93, .19)], .17, lac(r, c, .06), { bong: [], doan: 11 }); }
    [[-58, .86, .17], [-46, .74, .15], [-34, .53, .15], [-22, .48, .14], [-10, .52, .14], [2, .47, .13], [13, .52, .14], [25, .48, .14], [37, .54, .15], [48, .7, .15], [60, .86, .17]].forEach(([a, v, w]) => f.lon('head', [S(a * .25, .03, .05), S(a * .8, .16, .12), S(a, .32, .12), S(a, tron(.32, v, .6), .09), S(a + (a < 0 ? 4 : -4), v, .06)], w, lac(r, c, .07), { bong: [], vong: [.62], doan: 14, nhon: .6 }));
    for (const k of [-1, 1]) {
      for (let i = 0; i < 8; i++) { const t = i / 8 * 360, u = Math.cos(t * G), w = Math.sin(t * G); f.lon('head', [[k * .46, .7, -.02 + w * .05], [k * (.58 + u * .07), .64 + u * .02, -.02 + w * .15], [k * (.62 + u * .1), .46, -.02 + w * .18], [k * (.56 + u * .06), .3, -.02 + w * .11], [k * (.54 + u * .09), .2, -.02 + w * .14]], .17, lac(r, c, .1), { bong: [.36], tam: [k * .56, .45, -.02], doan: 12, nhon: .6 }); }
      no(f, 'head', '#e8557c', [k * .5, .78, .06], k, .95, .14);
      f.lon('head', [S(k * 56, .4, .08), S(k * 66, .7, .08), [k * .43, -.05, .33], [k * .41, -.45, .41], [k * .42, -.8, .42], [k * .33, -1.12, .42]], .12, c, { bong: [.42, .7], doan: 20, nhon: .72 });
    }
    f.lon('head', [[.02, .92, .02], [.05, 1.12, .06], [.2, 1.2, .1], [.28, 1.08, .12]], .07, c, { bong: [.5], doan: 14, day: .7, tam: [.12, .85, .08] });
  } },
];
/* ---------- tóc nam ---------- */
// tóc ngắn nhiều lớp quanh đầu, tỏa từ xoáy ở góc x. T: từng lớp [số lọn, góc đầu, góc cuối, v cuối, độ phồng, độ vểnh đuôi, rộng]
const lop = (f, c, r, x, T, o = {}) => { for (const [n, a0, a1, v, ph, ve, w] of T) for (let i = 0; i < n; i++) { const a = tron(a0, a1, n > 1 ? i / (n - 1) : 0) + (r() - .5) * 8, m = Math.min(1, Math.abs(a - 180) / 90), V = v * (1 + (1 - m) * (o.gay ?? .12)) + (r() - .5) * .07, q = a > 180 ? 1 : -1, l = (r() - .3) * (o.xoay ?? 10) * q; f.lon('head', [S(x, .03, .05), S(tron(x, a, Math.abs(a - 180) < 100 ? 1 : .8), .15, .07 + ph * .4), S(a, tron(.15, V, .42), .08 + ph * 1.35), S(a + l * .5, tron(.15, V, .8), .06 + ph * (V > .9 ? .3 : 1.3)), S(a + l, V, .05 + (V > .9 ? 0 : ph * 1.1) + ve * .3), ...(ve > .05 ? [S(a + l * 1.6, V + .11, .055 + ph + ve * .6)] : [])], w, lac(r, c, .08), { bong: [], vong: [.62], doan: 13, nhon: .55, dam: .66 }); } };
// mái: [góc, v cuối, rộng, lệch, vểnh]
const mai = (f, c, r, x, L, ph = .11) => L.forEach(([a, v, w, l = 0, ve = 0]) => f.lon('head', [S(x, .03, .05), S(tron(x, a, .5), .13, .07 + ph * .5), S(a, .28, ph), S(a + l * .5, tron(.28, v, .6), ph * .85), S(a + l, v, .055 + ve)], w, lac(r, c, .08), { bong: [], vong: [.62], doan: 14, nhon: .55, dam: .68 }));
// lọn con dựng trên đỉnh
const dung = (f, c, L) => L.forEach(([x, z, dx, dz, h, w]) => f.lon('head', [[x, .88, z], [x + dx * .15, .98 + h * .55, z + dz * .15], [x + dx * .6, 1 + h, z + dz * .6], [x + dx, .96 + h * .5, z + dz]], w, c, { bong: [.5], doan: 11, day: .45, tam: [x + dx * .5, .8, z + dz * .5], nhon: .4 }));
export const TOC_NAM = [
  { ma: 'mairu', ten: 'Mái rũ rẽ đôi', m: 3, nhom: 'nam', ve(f, c) { lot(f, c, .95, .04); const r = ngau(21), x = 12;
    lop(f, c, r, x, [[19, 64, 296, .98, .05, .02, .2], [15, 66, 294, .7, .1, .15, .2], [12, 60, 300, .46, .14, .2, .2], [7, 80, 280, .28, .14, .2, .16]]);
    mai(f, c, r, x, [[-24, .52, .15, -10], [-38, .66, .18, -10, .02], [-54, .8, .19, -12, .04], [-68, .7, .2, -14, .14], [32, .5, .14, 10], [44, .64, .17, 10, .02], [58, .8, .18, 12, .04], [70, .68, .19, 14, .14]], .13);
    dung(f, c, [[.06, 0, -.26, .08, .1, .1], [.08, 0, .28, .06, .05, .09], [.05, -.05, .05, -.3, .06, .09]]); } },
  { ma: 'muot', ten: 'Rẽ giữa mượt', m: 1, nhom: 'nam', ve(f, c) { lot(f, c, .95, .035); const r = ngau(22), x = 4;
    lop(f, c, r, x, [[22, 66, 294, 1.0, .05, .01, .2], [20, 60, 300, .94, .07, .01, .22], [21, 56, 304, .82, .095, .01, .22]], { xoay: 3 });
    for (const k of [-1, 1]) for (const [a, v, w, o] of [[26, .62, .14, .09], [38, .78, .17, .1], [50, .92, .17, .11], [62, 1.02, .17, .11]]) f.lon('head', [S(x + k * 2, .04, .06), S(k * a * .7, .15, .13), S(k * a, .34, o + .03), S(k * (a + 4), tron(.34, v, .6), o), S(k * (a + 2), v, .06)], w, lac(r, c, .06), { bong: [], vong: [.62], doan: 16, nhon: .6 }); } },
  { ma: 'gainhon', ten: 'Tua nhọn bồng', m: 7, nhom: 'nam', ve(f, c) { lot(f, c, .95, .04); const r = ngau(23), x = 24;
    lop(f, c, r, x, [[19, 64, 296, 1.0, .03, .0, .17], [15, 66, 294, .74, .09, .15, .2], [14, 60, 300, .52, .14, .24, .23], [12, 50, 310, .32, .16, .28, .23], [8, 70, 290, .17, .15, .26, .2]], { xoay: 14 });
    mai(f, c, r, x, [[-58, .84, .13, -4], [-46, .66, .17, 8], [-34, .54, .17, 14], [-20, .5, .17, 16], [-4, .56, .17, 16], [12, .5, .17, 14], [28, .46, .16, 14], [44, .52, .16, 12, .03], [60, .82, .13, 4]], .14);
    dung(f, c, [[0, 0, -.34, .1, .08, .16], [-.05, -.05, -.2, -.24, .12, .15], [.08, 0, .32, .02, .05, .15], [.06, -.05, .22, -.26, .07, .15], [.04, 0, -.1, .1, .2, .1]]); } },
  { ma: 'roi', ten: 'Rối tự nhiên', m: 1, nhom: 'nam', ve(f, c) { lot(f, c, .95, .04); const r = ngau(24), x = 20;
    lop(f, c, r, x, [[24, 60, 300, 1.0, .045, .02, .16], [19, 66, 294, .78, .09, .1, .16], [17, 60, 300, .56, .12, .15, .17], [13, 56, 304, .36, .14, .2, .17], [8, 70, 290, .22, .14, .2, .15]], { xoay: 16 });
    mai(f, c, r, x, [[-66, .74, .15, -6, .06], [-54, .62, .15, 5], [-43, .54, .14, 6], [-32, .5, .14, 7], [-21, .53, .13, 7], [-11, .49, .13, 7], [-1, .52, .12, 6], [7, .46, .1, 4], [38, .46, .12, 8], [48, .58, .14, 8], [60, .7, .15, 8, .05]], .135);
    dung(f, c, [[.06, 0, -.32, .02, .1, .1], [.05, 0, .26, .04, .05, .1], [.05, -.05, -.12, -.26, .06, .1]]); } },
  { ma: 'daisong', ten: 'Dài sóng nửa buộc', m: 8, nhom: 'nam', ve(f, c) { lot(f, c, .95, .04); const r = ngau(25), x = 0;
    suoi(f, c, r, { y: -1.42, x: .52, o: .075, song: .035, nhip: 8, w: .19 }); thaiduong(f, c, r, .085, 1.0);
    // nửa trên chải về một nút sau gáy
    for (let i = 0; i < 12; i++) { const t = tron(-1, 1, i / 11), a = 180 - t * 92; f.lon('head', [S(180, .03, .05), S(180 - t * 70, .17, .1), S(a, .34, .12), S(180 - t * 44, .52, .13), [t * .05, .28, -.53]], .2, lac(r, c, .08), { bong: [.35], doan: 14, nhon: .7, tron: 1, day: .4 }); } f.hop('head', toi(c, .8), [0, .27, -.54], [.16, .09, .1], [0, 0, 0], .03, 2.6);
    mai(f, c, r, x, [[-60, .72, .17], [-46, .56, .16, 2], [-32, .5, .15, 2], [-18, .46, .15, 8], [-4, .55, .15, 10], [10, .5, .14, 10], [26, .46, .15, 4], [42, .54, .16, 2], [58, .72, .17]], .1);
    for (const k of [-1, 1]) { truocvai(f, c, k, 0, .15, -1.12, .05, 8); truocvai(f, c, k, .07, .1, -.95, .05, 8, 1.2); }
    dung(f, c, [[0, 0, .2, .04, .1, .08], [0, -.02, -.16, .02, .05, .08]]); } },
  { ma: 'xeo', ten: 'Mái xéo mềm', m: 5, nhom: 'nam', ve(f, c) { lot(f, c, .95, .04); const r = ngau(26), x = 38;
    lop(f, c, r, x, [[20, 64, 296, 1.0, .05, .01, .19], [16, 66, 294, .8, .1, .04, .2], [12, 60, 300, .54, .13, .1, .22]], { xoay: 7 });
    mai(f, c, r, x, [[-72, .64, .19, -8, .16], [-58, .8, .17, -2], [-46, .66, .17, 4], [-33, .54, .17, 7], [-19, .5, .17, 9], [-5, .56, .16, 10], [9, .5, .15, 10], [22, .45, .14, 8], [46, .5, .15, 6], [57, .66, .17, 8], [68, .78, .17, 8, .05]], .14);
    dung(f, c, [[.16, 0, -.24, .06, .14, .12], [.18, 0, .2, .04, .08, .1], [.16, -.05, .08, -.24, .05, .1]]); } },
];
/* ---------- tóc mặc định, có sẵn cho mọi tài khoản ---------- */
export const TOC_GOC = [
  { ma: 'gocnu', ten: 'Cơ bản dài', m: 2, nhom: 'nu', goc: 1, ve(f, c) { lot(f, c); const r = ngau(31); lop(f, c, r, 0, [[21, 54, 306, 1.14, .07, .02, .2], [17, 54, 306, .8, .09, .05, .21]], { gay: .02, xoay: 2 }); mai(f, c, r, 0, [[-58, .84, .17], [-45, .56, .16], [-31, .5, .16], [-17, .48, .16], [-3, .5, .16], [11, .48, .16], [25, .49, .16], [39, .54, .16], [54, .8, .17]], .1); } },
  { ma: 'gocnam', ten: 'Cơ bản ngắn', m: 0, nhom: 'nam', goc: 1, ve(f, c) { lot(f, c, .85, .035); const r = ngau(32); lop(f, c, r, 14, [[21, 52, 308, .86, .04, .01, .19], [18, 52, 308, .58, .07, .03, .2]], { xoay: 4 }); mai(f, c, r, 14, [[-60, .56, .17], [-46, .46, .17, 4], [-32, .43, .17, 5], [-18, .42, .17, 6], [-4, .4, .16, 6], [12, .4, .16, 6], [28, .42, .16, 6], [44, .46, .16, 4], [58, .56, .16]], .09); } },
];
