// Model Lặng Thinh (id 6): pháp sư câm lặng dáng khối vuông. Mũ trùm đen có trâm mặt trời nạm ngọc lam và dây xích, tóc bạc, mắt đỏ hồng lim dim, khăn đen che nửa mặt;
// tay khối phủ hai lớp vạt viền vàng hồng, cổ tay trắng; áo chùng đen, vạt xám khói, dải khăn dài, áo choàng xòe lót bạc; dây xích ngọc trước ngực và sau lưng.
// Khớp: "mu" mũ trùm, "vat" các vạt trước, "ao" áo choàng sau, "day" dây ngọc trước. Số đo lấy theo bản thiết kế: mặt vai cao 2.32.
import * as THREE from 'three';
import { Mat } from './mong-du.js';
import { lam, mau, DAU, T as GIAY } from './vfx-mong-du.js';
import { muot } from './vfx-co-moc.js';
import { DUOI } from './duoi.js';
import { NHIP6, NHIP6R } from './ult.js';
import { banTay, NHIEU } from './ban-tay-bong.js';
export const PIVOT6 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.8, 2.2, 0], ra: [.8, 2.2, 0], ll: [-.35, .6, 0], rl: [.35, .6, 0], mu: [0, 0, 0, 'head'], vat: [0, 2.2, .37], ao: [0, 2.26, -.38], day: [0, 2.2, .37] };
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2, mix = (a, b, k) => a + (b - a) * k, clamp = x => Math.max(0, Math.min(1, x)), em = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const DEN = '#1a1924', DEN2 = '#13121b', DA = '#cbc3d6', DA2 = '#aaa1ba', BAC = '#b7b4c4', TRANG = '#dcd8e4';
/* ---- vải: mảnh vải căng giữa hai mép. L, R: danh sách điểm từ trên xuống. K.z: 0 đen, 1 xám khói, 2 lót bạc, 3 lòng mũ ---- */
const cong = P => new THREE.CatmullRomCurve3(P.map(p => V(...p)), false, 'catmullrom', .35);
const manh = (M, L, R, loai, { n = 26, m = 10, vong = 0, nep = 0 } = {}) => { const a = cong(L), b = cong(R), o = M.n; for (let i = 0; i <= n; i++) { const p = a.getPoint(i / n), q = b.getPoint(i / n); for (let j = 0; j <= m; j++) { const u = j / m; M.P.push(mix(p.x, q.x, u), mix(p.y, q.y, u), mix(p.z, q.z, u) + vong * Math.sin(u * PI) + nep * Math.sin(u * PI * 3) * i / n); M.K.push(i / n, u, loai); } } M.luoi(o, n, m); return M; };
// viền vàng: nẹp mảnh chạy dọc đường P
const vien = (M, P, w = .016, n = 30) => M.dai(P, () => w * .78, { n, m: 6, det: .7, pha: 5, ra: V(.05, .1, 1) });
/* ---- mũ trùm: lưới theo vành (t từ -1 trái sang 1 phải) và chiều sâu (d từ mép trước ra sau) ---- */
const nua = (L, s) => { const k = Math.abs(s), C = nua.c ||= new Map(); let c = C.get(L); if (!c) C.set(L, c = cong(L.map(([x, y]) => [x, y, 0]))); const p = c.getPoint(1 - k); return [Math.sign(s || 1) * p.x, p.y]; };
const MIENG = [[.45, .03], [.41, .13], [.31, .3], [.18, .5], [.02, .69], [0, .7]], DANG = [[.52, -.01], [.62, .08], [.545, .3], [.465, .54], [.3, .775], [.08, .895], [0, .905]];
const vanh = (t, d) => { const [ox, oy] = nua(MIENG, t), [sx, sy] = nua(DANG, t), g = .012 * Math.sin(t * 9 + d * 7) + .01 * Math.sin(t * 17 - d * 5);
  const Z = [[0, ox * .93, oy * .985, .2], [.1, ox, oy, .47], [.16, ox * 1.05 + .0, oy + .02, .485], [.38, sx * .985, sy * .99, .37], [.55, sx * 1.0, sy, .1], [.72, sx * .98, sy * .99, -.18], [.86, sx * .86, sy * .95, -.4], [.95, sx * .5, sy * .86 + .02, -.53], [1, 0, sy * .84 + .03, -.565]]; let i = 0; while (i < Z.length - 2 && d > Z[i + 1][0]) i++; const a = Z[i], b = Z[i + 1], k = (d - a[0]) / (b[0] - a[0]), e = i > 2 ? k : k, w = d > .4 && d < .95 ? 1 : .2; return V(mix(a[1], b[1], e) * (1 + g * w), mix(a[2], b[2], e) + g * .6 * w, mix(a[3], b[3], e)); };
export const MU = (() => { const M = new Mat(), n = 64, m = 44, o = 0; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const d = i / n, t = j / m * 2 - 1, p = vanh(t, d); M.P.push(p.x, p.y, p.z); M.K.push(d, j / m, d < .1 ? 3 : 0); } M.luoi(o, n, m); return M.geo(); })();
// tóc bạc: rẽ giữa ôm hai bên trán, hai lọn dài rủ xuống ngực
const TOC = (() => { const M = new Mat(); let q = 0; const lon = (p, w, ra = V(0, .2, 1)) => M.dai(p, t => w * (t < .1 ? .3 + t * 7 : t > .7 ? Math.max(.03, 1 - ((t - .7) / .3) ** 1.6) : 1), { n: 34, m: 8, det: .32, pha: 10 + q++, ra });
  for (const e of [-1, 1]) { lon([[e * .01, .7, .36], [e * .06, .63, .39], [e * .13, .52, .4], [e * .22, .4, .405], [e * .285, .26, .42], [e * .305, .1, .45], [e * .312, -.05, .47], [e * .31, -.2, .475], [e * .3, -.34, .47], [e * .27, -.5, .46]], .046); lon([[e * .0, .7, .37], [e * .04, .62, .397], [e * .09, .54, .405], [e * .15, .45, .405]], .022); } return M.geo(); })();
/* ---- thân: áo chùng, vạt trước, dải khăn, áo choàng ---- */
const guong = P => P.map(([x, y, z]) => [-x, y, z]);
const CHUNG = (() => { const M = new Mat(), n = 24, W = [[2.32, .5, .37], [1.6, .53, .375], [1.0, .6, .385], [.5, .66, .4], [.13, .69, .41]], C = cong(W.map(([y, a, b]) => [a, y, b])), Q = [[-1, 1], [0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]]; for (let f = 0; f < 8; f++) { const o = M.n; for (let i = 0; i <= n; i++) { const p = C.getPoint(i / n); for (let j = 0; j <= 4; j++) { const u = j / 4, x = mix(Q[f][0], Q[f + 1][0], u), z = mix(Q[f][1], Q[f + 1][1], u); M.P.push(x * p.x, p.y, z * p.z * (1 + .03 * Math.sin(x * 9) * i / n)); M.K.push(i / n, u, 0); } } M.luoi(o, n, 4); } return M.geo(); })();
const D = 2.2, dd = (P, z = .37) => P.map(([x, y, c]) => [x, y - D, c - z]);
const VAT = (() => { const M = new Mat(); for (const e of [-1, 1]) { const f = P => dd(P.map(([x, y, z]) => [e * x, y, z]));
  // vạt xám khói rộng
  const L = [[.49, 2.12, .38], [.53, 1.6, .44], [.6, 1.15, .5], [.72, .72, .55], [.89, .33, .6]], R = [[.3, 2.12, .39], [.28, 1.75, .43], [.31, 1.35, .47], [.345, 1.0, .5], [.37, .69, .52]]; manh(M, f(L), f(R), 1, { vong: .03 }); vien(M, f([[.89, .33, .605], [.62, .52, .575], [.37, .69, .53]]), .017); vien(M, f(R), .011); vien(M, f(L), .008);
  // dải khăn dài viền vàng
  const A = [[.27, 1.9, .42], [.285, 1.4, .47], [.35, .95, .52], [.43, .5, .55], [.5, .09, .565]], B = [[.2, 1.9, .42], [.19, 1.45, .46], [.215, .95, .5], [.265, .5, .53], [.32, .14, .545]]; manh(M, f(A), f(B), 4, { m: 6 }); vien(M, f(A), .013); vien(M, f(B), .013); vien(M, f([[.5, .09, .57], [.41, .115, .562], [.32, .14, .55]]), .018, 10);
} return M.geo(); })();
const AO = (() => { const M = new Mat(), z0 = -.38, y0 = 2.26, f = P => P.map(([x, y, z]) => [x, y - y0, z - z0]), n = 34, m = 60, o = M.n;
  // áo choàng đen xòe, gấu gợn nhọn
  for (let i = 0; i <= n; i++) { const t = i / n; for (let j = 0; j <= m; j++) { const u = j / m * 2 - 1, w = mix(.52, 1.3, t ** 1.5), nep = Math.sin(u * PI * 4.5 + .6), y = 2.26 - 2.05 * t + (t > .9 ? (t - .9) * 1.6 * Math.abs(nep) : 0) + .22 * t * t * Math.abs(u) ** 2; M.P.push(u * w, y - y0, -.42 - .24 * t + .22 * t * u * u + .035 * nep * t - z0); M.K.push(t, j / m, 0); } } M.luoi(o, n, m);
  for (const e of [-1, 1]) { const g = P => f(P.map(([x, y, z]) => [e * x, y, z]));
    // lót bạc lộ ra bên trong và dưới gấu
    manh(M, g([[.7, 1.75, -.36], [.92, 1.2, -.36], [1.1, .8, -.38], [1.27, .47, -.4]]), g([[.5, 1.75, -.36], [.6, 1.2, -.36], [.7, .7, -.38], [.8, .28, -.4]]), 2, { m: 6 }); manh(M, g([[.8, .7, -.33], [.93, .13, -.35]]), g([[.55, .7, -.33], [.62, .2, -.35]]), 2, { m: 5 });
    // vạt đen bên hông trước, buông dưới tay
    manh(M, g([[.72, 1.5, -.2], [.86, 1.0, -.12], [1.05, .66, -.06], [1.3, .36, -.02]]), g([[.5, 1.5, -.1], [.6, 1.0, 0], [.72, .6, .06], [.95, .2, .1]]), 0, { m: 10, nep: .03 });
    // hai dải xám khói sau lưng
    const L = [[.5, 2.16, -.45], [.55, 1.6, -.53], [.62, 1.1, -.62], [.75, .65, -.68], [.98, .36, -.7]], Rr = [[.27, 2.16, -.45], [.27, 1.6, -.53], [.33, 1.1, -.62], [.42, .8, -.68], [.55, .62, -.71]]; manh(M, g(L), g(Rr), 1, { vong: -.03 }); vien(M, g([[.98, .36, -.71], [.76, .47, -.72], [.55, .62, -.72]]), .017); vien(M, g(Rr), .011); vien(M, g(L), .009);
    const A = [[.27, 1.9, -.5], [.3, 1.3, -.6], [.4, .7, -.7], [.52, .13, -.75]], B = [[.21, 1.9, -.5], [.2, 1.3, -.6], [.25, .7, -.7], [.34, .18, -.75]]; manh(M, g(A), g(B), 4, { m: 6 }); vien(M, g(A), .012); vien(M, g(B), .012); vien(M, g([[.52, .13, -.755], [.34, .18, -.755]]), .018, 8); }
  return M.geo(); })();
/* ---- tay: khối vuông, hai lớp vạt chéo viền vàng, cổ tay trắng. e: bên ---- */
const TAY = e => { const M = new Mat(), X0 = -.31, X1 = .3, Z = .34, y = v => v - D, duong = r => [[X0 - r, Z + r], [X1 + r, Z + r], [X1 + r, -Z - r], [X0 - r, -Z - r]].map(([a, b]) => [e * a, b]); // X0: phía thân, X1: phía ngoài
  const lop = (r, tren, H, loai, w) => { const Q = duong(r), o = M.n, n = 8, pts = []; const m = 36, vt = s => { const k = Math.min(2.9999, s * 3), i = Math.floor(k), f = k - i, a = Q[i], b = Q[i + 1]; return [mix(a[0], b[0], f), mix(a[1], b[1], f), i, f]; }, ha = s => { const [, , i, f] = vt(s); return i === 0 ? mix(H[0], H[1], f ** .8) : i === 1 ? H[1] + H[2] * Math.sin(f * PI) : mix(H[1], H[0], f ** 1.25); };
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const s = j / m, [x, z] = vt(s), t = i / n, p = 1 + .035 * t * Math.sin(s * 40); M.P.push(x * p, y(mix(tren(s), ha(s), t)), z * (1 + .04 * t)); M.K.push(t, s, loai); } M.luoi(o, n, m); for (let j = 0; j <= 48; j++) { const s = j / 48, [x, z] = vt(s); pts.push([x * 1.02, y(ha(s)), z * 1.05]); } M.dai(pts, () => w, { n: 90, m: 6, det: .8, pha: 5, ra: V(0, 1, .05) }); return ha; };
  const h1 = lop(.05, () => 1.95, [1.74, 1.49, .1], 1, .015); lop(.075, () => 2.3, [2.06, 1.84, .1], 0, .018);
  // nắp vai
  { const o = M.n, r = .076; for (const [a, b] of [[X0 - r, -Z - r], [X1 + r, -Z - r], [X0 - r, Z + r], [X1 + r, Z + r]]) { M.P.push(e * a, y(2.3), b); M.K.push(0, .5, 0); } M.I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
  vien(M, [[e * -.3, y(2.305), .3], [e * .02, y(2.31), .405], [e * .28, y(2.3), .42]], .014, 12);
  // mép vàng cổ tay và chữ V mặt ngoài
  const q = duong(.035); M.dai([...q, q[0]].flatMap((p, i, a) => i < 4 ? [[p[0], y(1.305), p[1]], [mix(p[0], a[i + 1][0], .5), y(1.305), mix(p[1], a[i + 1][1], .5)]] : [[p[0], y(1.305), p[1]]]), () => .013, { n: 70, m: 6, det: .8, pha: 5, ra: V(0, 1, .05) }); M.dai([[e * (X1 + .055), y(1.47), .3], [e * (X1 + .058), y(1.36), 0], [e * (X1 + .055), y(1.47), -.3]], () => .012, { n: 16, m: 6, det: .8, pha: 5, ra: V(1, .1, 0) }); return M.geo(); };
/* ---- trang sức: ngọc lam hình thoi trong khung vàng, dây xích ---- */
const NG = () => { const M = new Mat(); const tam = (ps, loai) => { const o = M.n; ps.forEach((p, i) => { M.P.push(p.x, p.y, p.z); M.K.push(i / ps.length, 0, loai); }); return o; };
  // khung n cánh: R danh sách bán kính luân phiên (dài, ngắn), up: hướng đứng
  const khung = (c, N, up, R, day = .035) => { const C = V(...c), n = V(...N).normalize(), y = V(...up).addScaledVector(n, -V(...up).dot(n)).normalize(), x = V(0, 0, 0).crossVectors(y, n), k = R.length, P = R.map((r, i) => { const a = i / k * TAU; return C.clone().addScaledVector(y, Math.cos(a) * r).addScaledVector(x, Math.sin(a) * r); }), T = C.clone().addScaledVector(n, day), S = C.clone().addScaledVector(n, -day * .5); for (let i = 0; i < k; i++) { const a = P[i], b = P[(i + 1) % k]; for (const t of [T, S]) { const o = tam([t, a, b], 5); M.I.push(o, o + 1, o + 2); } } return { C, n, y, x }; };
  const thoi = (h, w, c, { n, y, x }, day, loai = 6) => { const T = c.clone().addScaledVector(n, day), P = [c.clone().addScaledVector(y, h), c.clone().addScaledVector(x, w), c.clone().addScaledVector(y, -h), c.clone().addScaledVector(x, -w)]; for (let i = 0; i < 4; i++) { const o = tam([T, P[i], P[(i + 1) % 4]], loai + i * .1); M.I.push(o, o + 1, o + 2); } };
  const ngoc = (c, h, w, N = [0, 0, 1], up = [0, 1, 0], duoi = 1) => { const q = khung(c, N, up, [h, w * .55, w, w * .55, h * duoi, w * .55, w, w * .55], .018); thoi(h * .56, w * .56, q.C.clone().addScaledVector(q.n, .006), q, .034); };
  const day = (P, w = .009) => { const L = P.reduce((s, p, i) => i ? s + V(...p).distanceTo(V(...P[i - 1])) : 0, 0), k = Math.max(6, Math.round(L / .034)); M.dai(P, t => w * (.55 + .75 * Math.abs(Math.sin(t * k * PI))), { n: k * 4, m: 5, det: .8, pha: 5, ra: V(.05, .1, 1) }); };
  return { M, khung, thoi, ngoc, day }; };
const TRUOC = (() => { const { M, khung, thoi, ngoc, day } = NG(), f = (x, y, z = .42) => [x, y - D, z - .37];
  // trâm giữa cổ bốn cánh, trâm vai
  { const q = khung(f(0, 2.14, .43), [0, 0, 1], [0, 1, 0], [.135, .055, .13, .055, .15, .055, .13, .055], .03); thoi(.082, .06, q.C.clone().addScaledVector(q.n, .014), q, .05); } ngoc(f(0, 1.9, .43), .095, .04, [0, 0, 1], [0, 1, 0], 1.25); day([f(0, 2.0, .43), f(0, 1.97, .43)]);
  for (const e of [-1, 1]) { const q = khung(f(e * .37, 2.25, .42), [e * .25, .1, 1], [e * -.25, 1, 0], [.1, .03, .075, .03, .1, .03, .085, .03], .025); thoi(.045, .036, q.C.clone().addScaledVector(q.n, .01), q, .035);
    day([f(e * .34, 2.27), f(e * .22, 2.235, .425), f(e * .1, 2.18, .43)]); day([f(e * .35, 2.2), f(e * .22, 2.14, .425), f(e * .07, 2.06, .43)]);
    // chuỗi vòng xuống ngực
    ngoc(f(e * .37, 1.885, .455), .055, .035); ngoc(f(e * .345, 1.665, .47), .07, .036, [0, 0, 1], [0, 1, 0], 1.15); day([f(e * .38, 2.17, .43), f(e * .385, 2.03, .445), f(e * .37, 1.93, .455)]); day([f(e * .365, 1.835, .457), f(e * .35, 1.735, .468)]); day([f(e * .345, 1.83, .46), f(e * .25, 1.7, .475), f(e * .13, 1.61, .475), f(e * .03, 1.57, .465)]); day([f(e * .33, 1.61, .475), f(e * .22, 1.555, .48), f(e * .1, 1.53, .475), f(e * .03, 1.54, .465)]);
    // dây nối sang vạt tay và mặt ngọc nhỏ
    day([f(e * .43, 2.22), f(e * .5, 2.12, .445), f(e * .565, 2.05, .455)]); ngoc(f(e * .565, 2.05, .465), .035, .03); ngoc(f(e * .565, 1.92, .465), .06, .032, [0, 0, 1], [0, 1, 0], 1.1); day([f(e * .565, 2.01, .46), f(e * .565, 1.97, .46)]); }
  // chuỗi dài chính giữa
  ngoc(f(0, 1.55, .475), .09, .062); ngoc(f(0, 1.405, .475), .05, .036); day([f(0, 1.35, .475), f(0, 1.17, .475)], .011); ngoc(f(0, 1.11, .478), .05, .03); day([f(0, 1.06, .478), f(0, .87, .48)], .011); ngoc(f(0, .776, .485), .09, .06); day([f(0, .68, .485), f(0, .6, .487)], .011); ngoc(f(0, .49, .49), .105, .055, [0, 0, 1], [0, 1, 0], 1.55); return M.geo(); })();
const SAU = (() => { const { M, khung, thoi, ngoc, day } = NG(), f = (x, y, z) => [x, y - 2.26, z + .38], N = [0, 0, -1]; { const q = khung(f(0, 2.13, -.5), N, [0, 1, 0], [.14, .06, .12, .06, .15, .06, .12, .06], .03); thoi(.085, .06, q.C.clone().addScaledVector(q.n, .014), q, .05); }
  for (const e of [-1, 1]) { ngoc(f(e * .4, 2.22, -.47), .07, .05, N); day([f(e * .36, 2.22, -.47), f(e * .2, 2.17, -.49), f(e * .09, 2.13, -.5)]); day([f(e * .37, 2.17, -.47), f(e * .2, 2.04, -.51), f(0, 1.95, -.52)]); day([f(e * .44, 2.2, -.47), f(e * .52, 2.02, -.48), f(e * .6, 1.93, -.46)]); }
  day([f(0, 1.99, -.52), f(0, 1.9, -.53)], .011); ngoc(f(0, 1.74, -.56), .14, .085, N); day([f(0, 1.6, -.58), f(0, 1.1, -.67)], .011); ngoc(f(0, 1.0, -.695), .085, .05, N); day([f(0, .91, -.7), f(0, .75, -.72)], .011); ngoc(f(0, .62, -.74), .1, .055, N, [0, 1, 0], 1.45); return M.geo(); })();
export const MUTS = (() => { const { M, khung, thoi, ngoc, day } = NG(), tr = (t, d, k = .02) => { const p = vanh(t, d), a = vanh(t + .02, d).sub(vanh(t - .02, d)), b = vanh(t, Math.min(.99, d + .02)).sub(vanh(t, d - .02)), n = V(0, 0, 0).crossVectors(a, b).normalize(); if (n.dot(p.clone().sub(V(0, .4, -.05))) < 0) n.negate(); return p.addScaledVector(n, k).toArray(); };
  // trâm mặt trời tám cánh, cánh trên dài nhất
  const c = tr(-.36, .31, .03), q = khung(c, [-.42, .3, 1], [.22, 1, 0], [.25, .06, .12, .055, .18, .055, .11, .055, .15, .055, .1, .055, .16, .055, .12, .06], .035); thoi(.07, .055, q.C.clone().addScaledVector(q.n, .018), q, .05); { const o = khung(c.map((v, i) => v + q.n.toArray()[i] * .012), q.n.toArray(), q.y.toArray(), Array.from({ length: 16 }, () => .066), .02); }
  // dây rủ trước mép mũ
  const g = [c[0] - .035, c[1] - .13, c[2] + .06]; day([[c[0] - .015, c[1] - .07, c[2] + .03], g]); ngoc([g[0] - .012, g[1] - .06, g[2] + .015], .05, .028, [-.3, 0, 1]); day([[g[0] - .02, g[1] - .11, g[2] + .02], [g[0] - .035, g[1] - .21, g[2] + .03]]); ngoc([g[0] - .045, g[1] - .29, g[2] + .035], .07, .038, [-.3, 0, 1], [0, 1, 0], 1.2);
  // hai dây vắt theo thân mũ ra sau
  for (const L of [[[-.42, .33], [-.55, .46], [-.63, .6], [-.62, .74], [-.52, .86], [-.3, .95]], [[-.4, .34], [-.62, .44], [-.76, .58], [-.78, .72], [-.66, .86], [-.4, .95]]]) day(L.map(([t, d]) => tr(t, d, .022)), .012); return M.geo(); })();
export function langThinh(f) {
  f.joint = PIVOT6; f.scale = 1; const B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r);
  // giày khối dưới gấu áo, cổ áo
  for (const e of [-1, 1]) B('body', DEN2, e * .345, .085, .0, .665, .17, .76); B('body', DEN, 0, 2.3, 0, 1.02, .05, .74); B('body', DEN2, 0, 2.35, 0, .72, .1, .6);
  for (const [a, e] of [['la', -1], ['ra', 1]]) { B(a, DEN, -e * .005, -.46, 0, .61, 1.17, .68); B(a, TRANG, -e * .005, -.95, 0, .665, .085, .735); B(a, DEN2, -e * .005, -1.03, 0, .64, .07, .71); B(a, TRANG, e * .315, -.83, 0, .05, .17, .62); }
  /* ---- mặt: da tái, mắt lim dim, khăn che từ sống mũi xuống cổ ---- */
  B('head', DA, 0, .3, .0, .7, .5, .76); B('head', DA, 0, .6, .0, .38, .16, .74); B('head', DEN2, 0, .1, .012, .74, .34, .78); B('head', DEN2, 0, .275, .39, .54, .024, .03); B('head', DEN2, 0, .02, -.05, .84, .16, .66); B('head', DA2, 0, .6, .376, .36, .22, .006);
  for (const e of [-1, 1]) { const x = e * .15, r = e * .04; B('head', '#cfc8d6', x, .332, .382, .158, .058, .012, [0, 0, r]); B('head', '#8e4258', e * .146, .334, .388, .076, .06, .012); B('head', '#c97a8e', e * .146, .32, .393, .056, .026, .012); B('head', '#3a1822', e * .146, .338, .395, .024, .04, .012); B('head', '#f4eef4', e * .146 + .02, .348, .4, .014, .012, .01);
    B('head', '#2a2433', x, .364, .394, .18, .02, .016, [0, 0, r]); B('head', '#2a2433', e * .242, .357, .39, .036, .012, .014, [0, 0, -e * .5]); B('head', '#7d738a', x, .386, .386, .15, .008, .01, [0, 0, r]); B('head', '#8d8398', x, .298, .386, .1, .006, .01, [0, 0, r]); B('head', '#77708a', e * .155, .455, .386, .12, .012, .01, [0, 0, -e * .12]); }
}
/* ---- chất liệu ---- */
const S = 'vec3 N = normalize(nn), W = normalize(cameraPosition - w); if (dot(N,W) < 0.) N = -N; float s = .62 + .5*max(dot(N, normalize(vec3(.35,.75,.55))), 0.) + .08*N.y, bg = pow(max(0.,dot(reflect(-normalize(vec3(.35,.75,.55)),N),W)),14.), vi = pow(1. - abs(dot(N,W)),2.6);';
let CL; const chatLieu = () => CL ||= {
  vai: lac => muot(lam(`${S} float u = K.x; vec3 c; if (K.z > 4.5) { if (K.z > 9.5) { float so = .5 + .5*sin(K.y*60. + K.z*3.); c = mix(${mau('#8f8c9e')}, ${mau('#d2cfdc')}, so)*s*1.08 + bg*.15; } else { c = mix(${mau('#7a6258')}, ${mau('#d3b9a4')}, clamp(s - .35,0.,1.)); c = c*s*1.15 + bg*${mau('#fff0e0')}*.6; } }
    else { c = K.z < .5 ? mix(${mau('#1c1926')}, ${mau('#24212f')}, smoothstep(.3,1.,u)) : K.z < 1.5 ? mix(${mau('#2a2735')}, ${mau('#565369')}, smoothstep(.15,1.,u)) : K.z < 2.5 ? mix(${mau('#8a8898')}, ${mau('#b4b1c0')}, u) : K.z < 3.5 ? ${mau('#0c0a11')} : mix(${mau('#2b2836')}, ${mau('#454254')}, u); c = c*s*1.12 + ${mau('#8a88b0')}*vi*.16; } gl_FragColor = vec4(c, 1.);`, DAU, lac)),
  // trang sức: vàng hồng và ngọc lam cắt mặt
  ngoc: muot(lam(`vec3 N = normalize(cross(dFdx(w), dFdy(w))), W = normalize(cameraPosition - w); if (dot(N,W) < 0.) N = -N; float s = .55 + .6*max(dot(N, normalize(vec3(.35,.75,.55))),0.), bg = pow(max(0.,dot(reflect(-normalize(vec3(.2,.6,.75)),N),W)),10.); vec3 c; if (K.z < 5.5) { c = mix(${mau('#8a7063')}, ${mau('#dcc4ae')}, clamp(s - .3,0.,1.))*s*1.15 + bg*.5; } else { float mat = fract(K.z)*10.; c = mix(${mau('#26357c')}, ${mau('#7f95e6')}, mat < .5 ? .75 : mat < 1.5 ? .35 : mat < 2.5 ? .1 : .5)*(.75 + .4*s) + bg*.7 + ${mau('#5c78ff')}*(.1 + .08*sin(t*2.)); } gl_FragColor = vec4(c,1.);`, DAU, 0)),
  // vực đen dưới chân: hố sâu có xoáy chìm, hai vành khắc quay ngược chiều, mười hai mặt ngọc, hai kim bạc, mép ngoài là lửa đen viền bạc. Không có ngôi sao
  ho: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, ...DUOI, uniforms: { t: GIAY }, vertexShader: 'varying vec2 p; varying vec3 nh; void main(){ p = uv*2. - 1.; vec4 w = modelMatrix*vec4(position,1.); nh = inverse(mat3(modelMatrix))*(w.xyz - cameraPosition); gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: `uniform float t; varying vec2 p; varying vec3 nh; ${NHIEU} float vg(float d, float w){ return smoothstep(w, w*.35, abs(d)); } float khac(float g, float n, float r, float w){ return smoothstep(w, w*.4, abs(fract(g*n + .5) - .5)/n*6.28318*r); }
    float kim(vec2 q, float a, float l, float w){ vec2 d = vec2(sin(a), cos(a)); float x = dot(q, d), y = abs(dot(q, vec2(d.y,-d.x))), be = w*(x < l*.7 ? .3 + .7*x/(l*.7) : (l - x)/(l*.3)); return smoothstep(be, be*.5, y)*step(.0,x)*step(x,l); }
    float xoay(vec2 q, float s, float v){ float r = length(q), g = atan(q.y,q.x) - log(r + .12)*2.2 + t*v; return nhieu(vec3(cos(g)*s, sin(g)*s, r*3. - t*.25)); }
    void main(){ float r = length(p), g = atan(p.x,p.y), a = g/6.28318, lua = nhieu(vec3(cos(g)*3.2, sin(g)*3.2, t*1.1))*.6 + nhieu(vec3(cos(g)*8., sin(g)*8., t*1.9))*.4, mep = .84 + .16*lua, d = mep - r; if (d < 0.) discard; vec2 n = normalize(nh).xz/max(.35,abs(normalize(nh).y));
      vec2 q1 = p + vec2(n.x,-n.y)*.1, q2 = p + vec2(n.x,-n.y)*.24; float x1 = xoay(q1, 2.4, .5), x2 = xoay(q2, 4.2, .28), trong_ = smoothstep(.62,.5,r); vec3 c = mix(${mau('#040308')}, ${mau('#130e26')}, smoothstep(.0,.9,r)); c += ${mau('#6a4fd0')}*smoothstep(.52,.86,x1)*trong_*.75 + ${mau('#5b7cf0')}*pow(smoothstep(.55,.95,x2),2.)*trong_*.8; vec2 o = floor(q2*26.), oc = fract(q2*26.) - .5; float sao = step(.965,bam(vec3(o,3.)))*smoothstep(.22,.0,length(oc))*(.5 + .5*sin(t*2. + bam(vec3(o,7.))*40.)); c += ${mau('#dccfff')}*sao*trong_;
      float a1 = a + t*.02, a2 = a - t*.035, v = vg(r - .8,.02) + vg(r - .755,.008) + vg(r - .62,.014) + vg(r - .58,.006); v += khac(a1,60.,r,.008)*step(.755,r)*step(r,.8) + khac(a2,48.,r,.007)*step(.58,r)*step(r,.62) + vg(r - .688,.008)*step(.42,fract(a2*12. + .21)); v += kim(p, t*.5, .54, .035) + kim(p, t*.06 + 2., .37, .05); c = mix(c, ${mau('#d3c6f6')}, clamp(v,0.,1.)*(.8 + .2*sin(g*3. - t*2.)));
      float u = (fract(a1*12. + .5) - .5)/12.*6.28318*.688, y = r - .688, th = abs(u)/.034 + abs(y)/.052; c = mix(c, mix(${mau('#26357c')}, ${mau('#9db0ff')}, step(0.,u*y)*.6 + .3 + .1*sin(t*2. + a*30.)), step(th,1.)); c = mix(c, ${mau('#f3edff')}, smoothstep(.3,.1,abs(th - 1.)));
      float vien = smoothstep(.035,.0,d); c = mix(c, ${mau('#a996e0')}, vien*.85); gl_FragColor = vec4(c, mix(.96, .9, smoothstep(.6,.9,r)));
#include <colorspace_fragment>
    }` }),
  // màn hắc quang thấp quanh mép vực
  man: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { t: GIAY }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float t; varying vec2 q; ${NHIEU} void main(){ float g = q.x*6.28318, h = nhieu(vec3(cos(g)*3.4, sin(g)*3.4, t*.8)), s = nhieu(vec3(cos(g)*13., sin(g)*13., t*1.2)), d = .15 + .85*h - q.y; if (d < 0.) discard; vec3 c = mix(${mau('#07050d')}, ${mau('#a18be6')}, smoothstep(.72,.92,s)*.8); gl_FragColor = vec4(c, smoothstep(0.,.55,d)*(.12 + .7*s));
#include <colorspace_fragment>
}` }),
  // hắc quang tỏa quanh bàn tay: quầng tối có tia, luôn quay mặt về người xem
  quang: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: GIAY, luc: { value: .6 } }, vertexShader: 'uniform float luc; varying vec2 q; void main(){ q = position.xy; vec4 c = modelViewMatrix*vec4(0.,0.,0.,1.); c.xy += position.xy*length(modelMatrix[0].xyz)*(1.12 + .3*luc); gl_Position = projectionMatrix*c; }', fragmentShader: `uniform float t, luc; varying vec2 q; ${NHIEU} void main(){ float r = length(q), g = atan(q.y,q.x); if (r > 1.) discard; float a = nhieu(vec3(cos(g)*2.6, sin(g)*2.6, t*.7))*.55 + nhieu(vec3(cos(g)*7., sin(g)*7., t*1.3 + 9.))*.45, dai = .5 + .5*a, tia = smoothstep(dai, dai*.35, r); float bac = pow(smoothstep(.55,.85,a),2.)*smoothstep(.95,.4,r)*smoothstep(.25,.5,r); vec3 c = mix(${mau('#050309')}, ${mau('#1d1440')}, smoothstep(.8,.3,r)); c = mix(c, ${mau('#a78fee')}, bac*.8); gl_FragColor = vec4(c, clamp(tia*(.55 + .4*luc), 0., .95));
#include <colorspace_fragment>
}` }),
  // lửa đen mảnh bốc lên từ bàn tay: nhiều lưỡi thon, viền bạc như sợi chỉ, luôn hướng lên trời
  lua: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: GIAY, luc: { value: .6 } }, vertexShader: 'uniform float luc; varying vec2 q; varying float h0; void main(){ q = vec2(position.x*.95, position.y*1.05 + .55); vec4 w = modelMatrix*vec4(0.,0.,0.,1.); h0 = w.x*3. + w.z*5.; vec4 c = viewMatrix*w; float s = length(modelMatrix[0].xyz); c.xy += vec2(q.x, q.y*(.72 + .45*luc))*s; c.z += .3*s; gl_Position = projectionMatrix*c; }', fragmentShader: `uniform float t, luc; varying vec2 q; varying float h0; ${NHIEU} void main(){ float y = q.y + .42, k = clamp(y/1.95,0.,1.), n = nhieu(vec3(q.x*1.8, q.y*1.5 - t*1.7, h0)), n2 = nhieu(vec3(q.x*4.6, q.y*2.1 - t*2.6, h0 + 5.)), x = q.x + (n - .5)*.75*k + (n2 - .5)*.22*k, luoi = .5 + .5*cos(x*13.), w = .74*sqrt(clamp(y/.35,0.,1.))*(1. - k)*(1. - .25*k), d = min(w - abs(x), (luoi*.7 + n2*.75 - k*1.02)*.34); if (d < 0.) discard; float mep = smoothstep(.022,.004,d)*smoothstep(.12,.35,k + .1*n); vec3 c = mix(${mau('#040308')}, ${mau('#2a1d5a')}, smoothstep(.5,.85,n2)*(1. - k)*.7); c = mix(c, ${mau('#c9b9f7')}, mep*.85); gl_FragColor = vec4(c, max(smoothstep(0.,.1,d)*(.62 + .3*luc), mep*.8)*smoothstep(1.,.7,k));
#include <colorspace_fragment>
}` }),
  // điểm sáng trắng tím giữa lòng bàn tay
  long: new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { t: GIAY, luc: { value: .6 } }, vertexShader: 'varying vec2 q; void main(){ q = uv*2. - 1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float t, luc; varying vec2 q; float vg(float d, float w){ return smoothstep(w, w*.35, abs(d)); } void main(){ float r = length(q), g = atan(q.y,q.x); if (r > 1.) discard; float x = .5 + .5*sin(g*3. - log(r + .05)*5. - t*6.), l = exp(-r*r*mix(26.,9.,clamp(luc,0.,1.))), v = vg(r - .9,.05) + vg(r - .74,.025); vec3 c = mix(${mau('#040308')}, ${mau('#6a52c0')}, smoothstep(.45,.9,x)*smoothstep(.9,.2,r)*.9); c = mix(c, ${mau('#cbbdf4')}, clamp(v,0.,1.)*.9); c = mix(c, ${mau('#fbf7ff')}, smoothstep(.25,.85,l)); gl_FragColor = vec4(c, .96);
#include <colorspace_fragment>
}` }),
};
const PHANG = new THREE.PlaneGeometry(5, 5).rotateX(-PI / 2), MANG = new THREE.CylinderGeometry(2.12, 2.12, .62, 64, 1, true).translate(0, .31, 0), QUANG = new THREE.PlaneGeometry(2, 2), LONG6 = new THREE.PlaneGeometry(.6, .6).rotateX(PI / 2), TAYL = TAY(-1), TAYR = TAY(1), MANH6 = (() => { const { M, thoi } = NG(), q = { n: V(0, 0, 1), y: V(0, 1, 0), x: V(1, 0, 0) }; thoi(1, .5, V(0, 0, 0), q, .35); thoi(1, .5, V(0, 0, 0), { ...q, n: V(0, 0, -1) }, .35); return M.geo(); })();
export function haoQuang6(J) {
  const C = chatLieu(), v0 = C.v0 ||= C.vai(0), v1 = C.v1 ||= C.vai(.035), gan = (k, g, m, bong = true) => { const q = new THREE.Mesh(g, m); q.raycast = () => {}; q.castShadow = bong; J[k].add(q); return q; };
  gan('mu', MU, v0); gan('head', TOC, v0); gan('body', CHUNG, v0); gan('vat', VAT, v1); gan('ao', AO, v1); gan('la', TAYL, v0); gan('ra', TAYR, v0); gan('day', TRUOC, C.ngoc); gan('ao', SAU, C.ngoc); gan('mu', MUTS, C.ngoc);
  J.ho6 = gan('body', PHANG, C.ho, false); J.ho6.position.y = .05; J.ho6.renderOrder = 1; { const m = gan('body', MANG, C.man, false); m.position.y = .05; m.renderOrder = 2; }
  // hắc quang ở hai bàn tay; J.luc6 là độ mạnh: đứng yên nhẹ, ra chiêu thì bùng lên
  J.luc6 = .75; for (const k of ['la', 'ra']) for (const [g, m, y, o] of [[QUANG, C.quang, -.98, 3], [QUANG, C.lua, -.98, 4], [LONG6, C.long, -1.125, 5]]) { const q = gan(k, g, m, false); q.position.set(k === 'la' ? .005 : -.005, y, 0); q.renderOrder = o; q.frustumCulled = false; q.onBeforeRender = () => { m.uniforms.luc.value = J.luc6; m.uniformsNeedUpdate = true; }; }
  // sáu bàn tay bóng nhỏ vươn lên từ mép vực, chừa phía trước để không che chân
  J.vuc6 = Array.from({ length: 6 }, (_, i) => { const m = banTay(), a = [.95, 1.75, 2.6, -2.6, -1.75, -.95][i]; m.userData = { a, s: [.36, .5, .42, .46, .38, .48][i], p: i * 1.9 }; J.body.add(m); return m; }); J.manh6 = Array.from({ length: 6 }, () => gan('body', MANH6, C.ngoc, false));
}
export function song6(J, t) { GIAY.value = t;
  J.vuc6?.forEach(m => { const { a, s, p } = m.userData, n = Math.sin(t * .9 + p), r = 1.86, U = m.material.uniforms, cao = .5 + .5 * Math.sin(t * .55 + p * 1.7); m.position.set(Math.sin(a) * r, s * (.35 + .75 * cao + .35 * Math.max(0, J.luc6 - .75)), Math.cos(a) * r); m.rotation.set(-.12, a + PI + n * .25, n * .1, 'YXZ'); m.scale.setScalar(s); U.t.value = t + p; U.co.value = .22 + .2 * Math.sin(t * 1.1 + p); U.sang.value = 0; });
  J.manh6?.forEach((m, i) => { const a = i / 6 * TAU - t * .35, r = 1.62 + .08 * Math.sin(t + i * 2); m.position.set(Math.sin(a) * r, 1.0 + (i % 3) * .55 + .1 * Math.sin(t * 1.1 + i * 1.7), Math.cos(a) * r); m.rotation.set(0, a + t * .8, .15); m.scale.setScalar(.12 + .035 * (i % 2)); }); }
/* ---- dáng: đứng im gần như bất động; ra đòn thì chậm rãi đưa tay phải lên ngang ngực rồi khẽ đẩy lòng bàn tay tới ---- */
export function dang6(J, t) {
  const n = Math.sin(t * .9), h = Math.sin(t * .9 - .9), q = J.at ?? 9, w = q < 1.5 ? em(q / .38) * (1 - em((q - .92) / .45)) : 0, d = q < 1.5 ? em((q - .46) / .12) * (1 - em((q - .85) / .4)) : 0;
  J.body.position.set(0, 0, 0); J.body.rotation.set(d * .03, w * .05 + d * .14, 0); J.head.rotation.set(.03 + n * .012, Math.sin(t * .4) * .04 * (1 - w) - J.body.rotation.y * .8, 0); J.mu.rotation.set(0, 0, 0); J.vat.rotation.set(-.01 + h * .012 - w * .04, 0, n * .006); J.day.rotation.set(J.vat.rotation.x, 0, J.vat.rotation.z); J.ao.rotation.set(.03 + h * .02 + d * .07, 0, n * .01);
  J.luc6 = .75 + .5 * w; J.la.rotation.set(-(1.28 + .24 * d) * w + n * .012, 0, -.02 + .12 * w); J.ra.rotation.set(-n * .012, 0, .02); J.ll.rotation.set(0, 0, 0); J.rl.rotation.set(0, 0, 0);
}
// tuyệt chiêu: bảng khung hình, mỗi mốc trùng đúng một nhịp của hiệu ứng trong NHIP6.
// [giây, tay phải x, z, tay trái x, z, thân x, y, đầu x, áo choàng x, kiểu]. kiểu 1: tăng tốc dần rồi dừng gắt, khớp với cú bóp của bàn tay khổng lồ
const KHUNG = (N => [
  [0, 0, 0, 0, 0, 0, 0, 0, 0],
  [N.cau, -1.02, .16, -1.02, -.16, 0, 0, .06, .04],               // hai tay nâng trước ngực, cầu đen bắt đầu tụ
  [N.cong - .28, -1.1, .13, -1.1, -.13, .01, 0, .08, .04],        // giữ, cầu lớn dần
  [N.cong - .12, -.95, .3, -.95, -.3, .07, 0, .13, 0],            // lấy đà: khép tay nén cầu
  [N.cong + .16, -.3, -1.62, -.3, 1.62, -.07, 0, -.17, .24, 1],   // bung rộng hai tay đúng lúc cổng mở
  [N.cong + .42, -.32, -1.36, -.32, 1.36, -.04, 0, -.12, .15],
  [N.toi - .02, -.36, -1.46, -.36, 1.46, -.05, 0, -.13, .13],     // giữ dáng trong lúc các bàn tay bay ra
  [N.ban - .14, -2.3, -.16, -.34, .95, -.05, -.1, -.12, .12],     // tay phải giơ cao
  [N.ban, -1.4, .1, -.22, .5, .06, .09, .06, .2, 1],              // chỉ xuống: tia bắn ra
  [N.thoi, -1.5, .1, -.22, .46, .05, .08, .05, .15],
  [N.khep, -2.15, .02, -.34, .6, -.04, -.05, -.1, .1],            // nâng tay, bàn tay khổng lồ treo trên cao
  [N.no, -.92, .16, -.24, .4, .11, .07, .14, .05, 1],             // ép xuống: bàn tay khổng lồ bóp lại và nổ
  [N.no + .12, -1.12, .12, -.24, .42, .02, .05, .04, .28],        // dội lại, áo choàng tung theo sóng nổ
  [N.dong + .12, -1.04, .12, -.22, .36, .03, .04, .06, .12],
  [N.het, 0, 0, 0, 0, 0, 0, 0, 0],                                // hạ tay
])(NHIP6);
// cấp 5: bóng khổng lồ sau lưng làm theo đúng từng mốc này
const KHUNG5 = (N => [
  ...KHUNG.slice(0, 5),
  [N.keo, -.34, -1.3, -.34, 1.3, -.03, 0, -.1, .14],              // hai tay dang, các bàn tay bám mép cổng
  [N.rong, -.2, -1.72, -.2, 1.72, -.08, 0, -.18, .2],             // giật rộng hai tay: cổng bị kéo to ra
  [N.gio - .5, -.4, -1.35, -.4, 1.35, -.04, 0, -.12, .14],
  [N.gio, -2.35, -.24, -2.35, .24, -.08, 0, -.16, .14],           // giơ hai tay, bóng giơ theo
  [N.vuon, -1.45, .06, -1.45, -.06, .06, 0, .06, .18],            // vươn tới trên đầu quái
  [N.thoi, -1.5, .06, -1.5, -.06, .05, 0, .06, .14],
  [N.khep, -1.85, .04, -1.85, -.04, -.03, 0, -.02, .12],          // nhấc lên lấy đà
  [N.no, -.85, .2, -.85, -.2, .13, 0, .16, .04, 1],               // ép xuống, nổ
  [N.no + .12, -1.08, .14, -1.08, -.14, .02, 0, .06, .3],
  [N.dong, -.9, .16, -.9, -.16, .06, 0, .16, .12],                // cúi đầu cùng bóng
  [N.het, 0, 0, 0, 0, 0, 0, 0, 0],
])(NHIP6R);
export function ult6(J, t, c5) {
  const N = c5 ? NHIP6R : NHIP6, K = c5 ? KHUNG5 : KHUNG; if (t > N.het) return false; let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const A = K[i - 1], B = K[i], q = clamp((t - A[0]) / (B[0] - A[0])), k = B[9] ? q * q : em(q), v = n => mix(A[n], B[n], k), h = Math.sin(t * 2.2) * .015;
  J.la.rotation.set(v(1) + h, 0, v(2)); J.ra.rotation.set(v(3) + h, 0, v(4)); J.body.rotation.set(v(5), v(6), 0); J.head.rotation.set(v(7), -v(6) * .7, 0); J.ao.rotation.x = .03 + v(8) + .02 * Math.sin(t * 5); J.vat.rotation.x = -.01 - v(8) * .25; J.day.rotation.x = J.vat.rotation.x;
  J.luc6 = .75 + .45 * em(t / .5) * (1 - em((t - N.dong) / .7)) + .35 * Math.max(0, 1 - Math.abs(t - N.ban) / .2) + .45 * Math.max(0, 1 - Math.abs(t - N.no) / .2); return true;
}
