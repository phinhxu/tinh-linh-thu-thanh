// Model Huyền Âm Nhạc Sư (id 16): tiểu thư quý tộc Pháp thời Rococo gảy đàn tranh pha lê. Cùng ngôn ngữ mặt cắt phẳng với Song Xà. Bảng màu xanh pastel, xanh băng, trắng ngọc trai, bạc.
// Đàn tranh pha lê: thân trong suốt (PHA_LE, tô bằng shader trong js/vfx-huyen-am.js), lõi sáng bên trong, viền bạc, 16 dây ánh sáng, mỗi dây một con nhạn là tinh thể nhỏ xếp chéo. DAY: ba điểm của từng dây (cầu đàn, con nhạn, đầu dây).
// Khớp: "la" "ra" bắp tay, "lb" "rb" cẳng tay và bàn tay, "dan" cây đàn, "toc" lọn tóc sau, "lt" "lp" hai lọn xoăn trước. Hai tay tự tìm tới dây đàn bằng hàm voi().
import * as THREE from 'three';
export const PIVOT16 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.48, 2.0, .02], ra: [.48, 2.0, .02], lb: [0, -.46, 0, 'la'], rb: [0, -.46, 0, 'ra'], ll: [-.17, .7, 0], rl: [.17, .7, 0], dan: [0, 1.36, .98], toc: [0, .2, -.4, 'head'], lt: [-.47, .2, .16, 'head'], lp: [.47, .2, .16, 'head'] };
const XANH = '#a3c9ef', XANH2 = '#86b3e2', BABY = '#c3dff7', BANG = '#e2f2fd', NGOC = '#fdfcf8', NGOC2 = '#e9eef5', BAC = '#d5dfea', BAC2 = '#a9bacd', LAM = '#6ea6e6', SANG = '#d9f3ff', DA = '#ffe9e0', TOC = '#7f9dc4', TOC2 = '#6482ac', TOC3 = '#a3bddc', PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k;

/* ---- dựng hình: nối các mặt cắt thành khối kín ---- */
function noi(rings) {
  const P = [], n = rings[0].length, tri = (a, b, c) => P.push(...a, ...b, ...c); for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const a = rings[i][j], b = rings[i][(j + 1) % n], c = rings[i + 1][j], d = rings[i + 1][(j + 1) % n]; tri(a, b, c); tri(b, d, c); }
  for (const [r, s] of [[rings[0], 1], [rings.at(-1), -1]]) { const m = [0, 1, 2].map(k => r.reduce((q, p) => q + p[k], 0) / n); for (let j = 0; j < n; j++) s > 0 ? tri(m, r[(j + 1) % n], r[j]) : tri(m, r[j], r[(j + 1) % n]); }
  let v = 0; for (let i = 0; i < P.length; i += 9) v += P[i] * (P[i + 4] * P[i + 8] - P[i + 5] * P[i + 7]) - P[i + 1] * (P[i + 3] * P[i + 8] - P[i + 5] * P[i + 6]) + P[i + 2] * (P[i + 3] * P[i + 7] - P[i + 4] * P[i + 6]); if (v < 0) for (let i = 0; i < P.length; i += 9) for (let k = 0; k < 3; k++) [P[i + 3 + k], P[i + 6 + k]] = [P[i + 6 + k], P[i + 3 + k]]; return P;
}
const geo = (...l) => { const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l.flat(), 3)); g.computeVertexNormals(); return g; };
// nét thêu: dải dẹt chạy theo đường cong phẳng. may: áng mây cuộn, nuoc: sóng nước
const net = (pts, w, d = .5, thon = 1) => noi(pts.map(([x, y], i) => { const [a, b] = pts[Math.max(0, i - 1)], [c, e] = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c - a, e - b) || 1, q = w * (thon ? .35 + .65 * Math.sin(i / (pts.length - 1) * PI) : 1), nx = -(e - b) / l * q, ny = (c - a) / l * q; return [[x + nx, y + ny, d], [x - nx, y - ny, d], [x - nx, y - ny, -d], [x + nx, y + ny, -d]]; }));
const cuon = (cx, cy, r, k, v = 1.35, a0 = 0) => Array.from({ length: 17 }, (_, i) => { const t = i / 16, a = a0 + t * v * 2 * PI; return [cx + k * Math.cos(a) * r * (.2 + .8 * t), cy + Math.sin(a) * r * (.2 + .8 * t)]; }), cung = (cx, cy, r, a, b) => Array.from({ length: 9 }, (_, i) => { const t = mix(a, b, i / 8); return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });
// váy: từng tấm vải thon dài xếp quanh, tấm chẵn và tấm lẻ hai màu. bo(góc): trả về true thì bỏ tấm đó (để hở vạt trước)
const vay = (y0, y1, r0, r1, n, le, nhon = 0, cong = 1.1, bo = () => false, sx = 1) => Array.from({ length: n }, (_, i) => i).filter(i => i % 2 === le && !bo(Math.cos((i + .5) / n * 2 * PI))).flatMap(i => { const a0 = i / n * 2 * PI, a1 = (i + 1) / n * 2 * PI, R = []; for (let k = 0; k <= 6; k++) { const t = k / 6, r = mix(r0, r1, Math.sin(t * PI / 2) ** cong) + (le ? .012 : 0), y = mix(y0, y1, t), g = 1 - nhon * Math.max(0, t - .75) * 3.2, m = (a0 + a1) / 2, b0 = m + (a0 - m) * g, b1 = m + (a1 - m) * g, x = mix(1, sx, Math.min(1, t * 2)); R.push([[Math.sin(b0) * r * x, y, Math.cos(b0) * r], [Math.sin(b1) * r * x, y, Math.cos(b1) * r], [Math.sin(b1) * (r - .05) * x, y, Math.cos(b1) * (r - .05)], [Math.sin(b0) * (r - .05) * x, y, Math.cos(b0) * (r - .05)]]); } return noi(R); });
const hai = (...a) => [...vay(...a.slice(0, 5), 0, ...a.slice(5)), ...vay(...a.slice(0, 5), 1, ...a.slice(5))], ho = c => c > .8;
// lọn tóc xoăn: cột tóc vặn xoắn, rãnh chạy vòng, thon dần về đuôi
const xoan = (dai, w, v) => { const R = [], N = Math.round(v * 7); for (let i = 0; i <= N; i++) { const t = i / N, q = w * (t < .1 ? .55 + t * 4.5 : t > .72 ? Math.max(.06, 1 - ((t - .72) / .28) ** 1.6) : 1); R.push(Array.from({ length: 9 }, (_, j) => { const a = j / 9 * 2 * PI + t * v * 2 * PI, k = 1 + .3 * Math.cos(j / 9 * 2 * PI); return [Math.sin(a) * q * k, -t * dai, Math.cos(a) * q * k]; })); } return noi(R); };
/* ---- đàn tranh ---- */
const D = 1.42, rongD = x => mix(.33, .21, (x + D) / (2 * D)), cao = (x, z) => .05 + .085 * (1 - (z / rongD(x)) ** 2);
const khoi = (x0, x1, d0, d1, no = 0, n = 10) => { const R = []; for (let i = 0; i <= n; i++) { const x = mix(x0, x1, i / n), w = rongD(x) + no, L = []; for (let j = 0; j <= 10; j++) { const z = mix(-w, w, j / 10); L.push([x, cao(x, z / w * rongD(x)) + d1, z]); } if (d0 === null) L.push([x, -.11, w], [x, -.11, -w]); else for (let j = 10; j >= 0; j--) { const z = mix(-w, w, j / 10); L.push([x, cao(x, z / w * rongD(x)) + d0, z]); } R.push(L); } return noi(R); };
// thân pha lê: mặt trên cong, hai bên và đáy cắt cạnh như đá quý
const thanPL = () => { const R = []; for (let i = 0; i <= 14; i++) { const x = mix(-D + .1, D - .08, i / 14), w = rongD(x), c = i % 2 ? .9 : 1, L = []; for (let j = 0; j <= 6; j++) { const z = mix(-w, w, j / 6); L.push([x, cao(x, z) + .012, z]); } L.push([x, -.01, w * 1.03], [x, -.12 * c, w * .7 * c], [x, -.2 * c, 0], [x, -.12 * c, -w * .7 * c], [x, -.01, -w * 1.03]); R.push(L); } return noi(R); };
const mep = e => { const R = []; for (let i = 0; i <= 20; i++) { const x = mix(-D + .06, D - .04, i / 20), w = rongD(x) * 1.03 * e; R.push([[x, .068, w - .02], [x, .068, w + .022], [x, .02, w + .03], [x, .02, w - .02]]); } return noi(R); };
const luon = (z, a, p) => { const R = []; for (let i = 0; i <= 24; i++) { const t = i / 24, x = mix(-1.25, 1.2, t), y = -.3 - Math.sin(t * PI) * a + Math.sin(t * 9 + p) * .05, q = .055 * Math.sin(t * PI) ** .6 + .002, k = z + Math.sin(t * 6 + p) * .1; R.push([[x, y + q, k], [x, y - q, k], [x, y - q, k - .012], [x, y + q, k - .012]]); } return noi(R); };
const mat = (x, u) => [x, cao(x, u * rongD(x)) + .02, u * rongD(x)], len = (p, h) => [p[0], p[1] + h, p[2]];
export const DAY = Array.from({ length: 16 }, (_, i) => { const k = i / 15, u = mix(-.82, .82, k); return [len(mat(-1.12, u), .075), len(mat(mix(-.5, .72, k), u), .15), len(mat(mix(.96, 1.16, k), u), .075)]; });
export const PHA_LE = { than: geo(thanPL()), luon: geo(luon(.1, .16, 0), luon(-.06, .26, 2), luon(.02, .36, 4)) };
const tamhinh = () => { const s = new THREE.Shape(); [[-.34, 0], [.34, 0], [.4, -.6], [0, -1], [-.4, -.6]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).toNonIndexed(); };
export const LUA = {
  tam: tamhinh(), may: geo(net(cuon(-.3, 0, .19, 1, 1.3, .3), .032), net(cuon(.3, 0, .19, -1, 1.3, .3), .032), net(cung(0, .09, .25, PI * .92, PI * .08), .036)), cuonC: geo(net(cuon(0, .16, .17, 1, 1.2, .2), .034), net(cuon(.02, -.2, .13, 1, 1.2, 3.4), .03), net(cung(.12, 0, .3, PI * .62, PI * 1.38), .036)),
  // váy lót trắng ngọc trai ba tầng ren, váy ngoài xanh mở vạt trước, viền bạc
  lot1: geo(hai(1.3, .34, .34, .84, 20, 0, .8)), ren1: geo(hai(.56, .3, .79, .9, 24, .7, 1)), ren2: geo(hai(.8, .56, .72, .84, 24, .7, 1)), ngoaiA: geo(vay(1.36, .36, .36, .94, 20, 0, 0, .75, ho, 1.1)), ngoaiB: geo(vay(1.36, .36, .36, .94, 20, 1, 0, .75, ho, 1.1)), gau: geo(hai(.44, .34, .928, .952, 20, 0, 1, ho, 1.1)),
  bongeo: geo(hai(1.4, 1.02, .37, .66, 14, .9, .8, c => c > .55, 1.12)), renT: geo(hai(.0, -.2, .17, .3, 12, .8, 1)), renD: geo(hai(.0, -.3, .16, .37, 12, .8, 1)), renC: geo(hai(.05, -.1, .3, .42, 16, .8, 1)),
  xoanA: geo(xoan(1.0, .105, 3.2)), xoanB: geo(xoan(1.22, .13, 3.4)), mepdan: geo(mep(1), mep(-1)),
};

export function huyenAm(f) {
  f.joint = PIVOT16; const B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r), O = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'octa', c, [x, y, z], [w, h, d], r), Q = () => new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), arr = q => [q.x, q.y, q.z, q.w];
  const que = (j, c, p, q, w, sang) => { const d = V(...q).sub(V(...p)), l = d.length(); f.p(j, 'box', c, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [w, l, w], arr(Q().setFromUnitVectors(Y, d.normalize())), sang); }, spike = (j, c, p, d, l, w, t = .7) => { const v = V(...d).normalize(); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * t], arr(Q().setFromUnitVectors(Y, v))); };
  const da = (j, x, y, z, s) => { O(j, BAC, x, y, z, s * 1.5, s * 1.7, s * .7); f.g(j, 'octa', LAM, [x, y, z + s * .2], [s, s * 1.2, s * .6]); }, trai = (j, x, y, z, s = .06) => f.p(j, 'ball2', NGOC, [x, y, z], s);
  const chuoi = (j, p, q, vong, n, s) => { for (let i = 0; i <= n; i++) { const t = i / n; trai(j, mix(p[0], q[0], t), mix(p[1], q[1], t) - Math.sin(t * PI) * vong, mix(p[2], q[2], t) + Math.sin(t * PI) * vong * .15, s); } };
  const no = (j, x, y, z, s, c1, c2, duoi = 1) => { for (const k of [-1, 1]) { spike(j, c1, [x + k * .5 * s, y + .06 * s, z], [-k, -.1, .12], .52 * s, .46 * s, .5); spike(j, c2, [x + k * .4 * s, y + .05 * s, z + .05 * s], [-k, -.1, .1], .36 * s, .24 * s, .5); if (duoi) f.p(j, 'tam', c1, [x + k * .1 * s, y, z - .02], [.26 * s, .62 * s * duoi, .03], [-.1, 0, k * .38]); } O(j, c2, x, y, z + .06 * s, .2 * s, .22 * s, .18 * s); };

  /* ---- chân váy: lót ren trắng ngọc trai, váy ngoài xanh pastel mở vạt trước ---- */
  f.p('body', 'lot1', NGOC, [0, 0, 0], 1).p('body', 'ren1', BANG, [0, 0, 0], 1).p('body', 'ren2', '#ffffff', [0, 0, 0], 1).p('body', 'ngoaiA', XANH, [0, 0, 0], 1).p('body', 'ngoaiB', BABY, [0, 0, 0], 1).p('body', 'gau', BAC, [0, 0, 0], 1).p('body', 'bongeo', XANH2, [0, 0, 0], 1);
  for (const k of [-1, 1]) { for (const [y, z, x] of [[1.12, .5, .36], [.86, .66, .47], [.6, .77, .54]]) no('body', k * x, y, z + .02, .17, BABY, LAM, 0); chuoi('body', [k * .42, 1.0, .55], [k * .88, .92, .2], .12, 7, .05); }
  for (const a of [.95, 1.75, 2.6, 3.68, 4.53, 5.33]) f.p('body', 'may', BAC, [Math.sin(a) * .99, .56, Math.cos(a) * .9], [.36, .28, .03], arr(Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -.16))));
  /* ---- thân áo ôm eo, yếm ngực thắt nơ nhỏ dần, cổ vuông viền ren ---- */
  B('body', XANH, 0, 1.78, 0, .76, .56, .48); B('body', XANH2, 0, 1.5, 0, .64, .2, .42); B('body', XANH, 0, 1.38, 0, .68, .1, .46); f.p('body', 'tam', NGOC, [0, 1.99, .235], [.52, .78, .05], [.04, 0, 0]); for (const k of [-1, 1]) { que('body', BAC, [k * .2, 2.0, .27], [k * .2, 1.54, .25], .022); f.p('body', 'cuonC', BAC, [k * .3, 1.76, .245], [k * .28, .38, .03]); } for (const [y, s] of [[1.86, .24], [1.7, .19], [1.56, .15]]) no('body', 0, y, .285, s, BABY, LAM, 0);
  B('body', DA, 0, 2.05, .01, .56, .1, .43); B('body', DA, 0, 2.18, .01, .24, .24, .24); f.p('body', 'renC', '#ffffff', [0, 2.03, 0], [1, 1, .84]); B('body', XANH2, 0, 2.225, .01, .26, .055, .26); da('body', 0, 2.2, .15, .06); chuoi('body', [-.17, 2.13, .17], [.17, 2.13, .17], .07, 8, .042);
  // hai nếp váy dài buông từ vai sau
  for (const k of [-1, 1]) f.p('body', 'tam', k < 0 ? BABY : XANH, [k * .17, 2.02, -.25], [.4, 1.5, .05], [.34, 0, k * .05]); no('body', 0, 1.4, -.44, .52, BABY, XANH2, 1.5);

  /* ---- giày cao gót cài khóa ngọc ---- */
  for (const l of ['ll', 'rl']) { B(l, '#ffffff', 0, -.3, 0, .19, .56, .2); B(l, BABY, 0, -.59, .12, .25, .15, .46); B(l, XANH2, 0, -.61, -.1, .17, .17, .13); spike(l, BABY, [0, -.61, .32], [0, .1, 1], .2, .24, .7); B(l, BAC, 0, -.505, .17, .2, .035, .12); f.g(l, 'octa', LAM, [0, -.48, .22], [.09, .08, .07]); }

  /* ---- tay áo phồng nhẹ, hai tầng ren ở khuỷu, găng dài ---- */
  for (const [a, b, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) {
    O(a, XANH, 0, -.08, 0, .58, .58, .6); B(a, XANH, 0, -.1, 0, .33, .3, .36); B(a, BABY, 0, -.14, .185, .1, .26, .03); B(a, BABY, e * .17, -.14, 0, .03, .26, .1); B(a, BAC, 0, -.27, 0, .3, .03, .33); B(a, XANH, 0, -.34, 0, .27, .14, .3); f.p(a, 'renT', '#ffffff', [0, -.34, 0], 1).p(a, 'renD', BANG, [0, -.32, 0], 1); no(a, 0, -.36, .2, .15, BABY, LAM, 0);
    B(a, NGOC, 0, -.46, 0, .22, .18, .24); B(b, NGOC, 0, -.2, 0, .21, .46, .23); B(b, NGOC2, 0, -.44, .005, .19, .16, .21); B(b, BAC, 0, -.5, .01, .2, .025, .22); trai(b, 0, -.42, .115, .045); trai(b, 0, -.33, .12, .045);
    B(b, NGOC, 0, -.56, .02, .16, .12, .18); B(b, NGOC, 0, -.645, .02, .18, .13, .19); for (let i = 0; i < 4; i++) B(b, i % 2 ? NGOC2 : NGOC, -.063 + i * .042, -.725, -.005, .038, .11, .05, [.35, 0, 0]); B(b, NGOC2, -e * .105, -.66, -.02, .05, .1, .06, [.3, 0, -e * .5]);
  }

  /* ---- đàn tranh pha lê: thân trong suốt vẽ riêng, ở đây là lõi sáng, viền bạc, tinh thể và dây ---- */
  f.g('dan', 'octa', '#f2fcff', [0, -.05, 0], [2.2, .05, .1]).p('dan', 'mepdan', BAC, [0, 0, 0], 1); for (const e of [-1, 1]) for (const [x, s] of [[-1.05, .07], [-.35, .055], [.35, .055], [1.02, .06]]) { const z = e * (rongD(x) * 1.03 + .03); O('dan', BAC, x, .045, z, s * 1.6, s * 1.5, s * .8); f.g('dan', 'octa', LAM, [x, .05, z + e * .012], [s, s, s * .8]); }
  for (const [x, k] of [[-D + .02, -1], [D - .02, 1]]) { const w = rongD(x); B('dan', BAC, x, .035, 0, .09, .17, w * 2.1); B('dan', NGOC, x + k * .045, .035, 0, .03, .12, w * 1.8); for (const e of [-1, 1]) { f.p('dan', 'cuonC', BAC, [x + k * .1, .1, e * w * .95], [k * .42, .42, .05]); O('dan', BABY, x, .15, e * w, .1, .16, .1); } O('dan', BAC, x + k * .06, .12, 0, .1, .26, .2); f.g('dan', 'octa', LAM, [x + k * .1, .12, 0], [.09, .19, .13]); f.g('dan', 'octa', SANG, [x, .27, 0], [.09, .2, .09]); }
  DAY.forEach(([a, n, t], i) => { que('dan', '#f4fcff', a, n, .0095, true); que('dan', '#f4fcff', n, t, .0095, true); f.g('dan', 'octa', LAM, [n[0], n[1] - .07, n[2]], [.075, .17, .06]); f.g('dan', 'octa', '#ffffff', [n[0] - .006, n[1] - .045, n[2] + .008], [.045, .1, .058]); trai('dan', a[0], a[1], a[2], .034); f.g('dan', 'octa', LAM, [t[0], t[1], t[2]], [.04, .06, .04]); });
  for (const z of [.2, -.14]) spike('dan', BAC, [-1.0, -.13, z], [0, -1, 0], .16, .06); for (const [x, l] of [[-.55, .2], [0, .3], [.55, .2]]) { O('dan', BAC, x, -.21, 0, .12, .07, .1); f.g('dan', 'octa', '#bfe4ff', [x, -.22 - l * .5, 0], [.075, l, .075]); }

  /* ---- mặt: mắt xanh trời hiền, một nốt ruồi duyên ---- */
  B('head', DA, 0, .42, 0, .82, .8, .78); for (const e of [-1, 1]) { B('head', '#ffffff', e * .2, .38, .395, .215, .22, .02); B('head', '#5b9be0', e * .19, .375, .405, .165, .2, .02); B('head', '#b5e0ff', e * .19, .32, .412, .125, .07, .02); B('head', '#2c4a78', e * .19, .388, .418, .075, .125, .02); B('head', '#ffffff', e * .19 + .042, .44, .425, .055, .055, .02); B('head', '#ffffff', e * .19 - .04, .32, .425, .03, .03, .02); B('head', '#3d5a88', e * .2, .5, .41, .235, .034, .02); B('head', '#3d5a88', e * .325, .482, .402, .05, .032, .03, [0, 0, -e * .6]); B('head', TOC2, e * .205, .61, .4, .16, .022, .02, [0, 0, -e * .16]); B('head', '#ffc4c6', e * .31, .21, .393, .15, .07, .02); que('head', BAC, [e * .425, .28, .05], [e * .43, .2, .05], .02); trai('head', e * .43, .16, .05, .075); }
  B('head', '#e8b5a6', 0, .28, .395, .035, .025, .02); B('head', '#d9687a', 0, .16, .396, .09, .03, .02); for (const e of [-1, 1]) B('head', '#d9687a', e * .057, .176, .396, .034, .026, .02); B('head', '#5a4a5a', .17, .235, .396, .022, .022, .02);
  /* ---- tóc xanh khói búi bồng cao, cuộn ngang hai bên, lọn xoăn buông ---- */
  B('head', TOC, 0, .8, -.03, .9, .22, .86); B('head', TOC, 0, .46, -.36, .88, .82, .2); for (const e of [-1, 1]) { B('head', TOC, e * .42, .6, -.1, .1, .5, .56); spike('head', TOC3, [e * .12, .88, .36], [e, -.42, .1], .4, .2, .5); spike('head', TOC, [e * .3, .84, .37], [e * .42, -1, .08], .4, .16, .6); }
  f.p('head', 'ball', TOC, [0, 1.04, -.06], [1.0, .72, .94]).p('head', 'ball', TOC3, [0, 1.12, .06], [.74, .66, .8]).p('head', 'ball', TOC, [0, 1.34, -.14], [.72, .56, .68]).p('head', 'ball', TOC3, [.02, 1.5, -.16], [.46, .34, .44]);
  for (const e of [-1, 1]) for (const [y, z, s] of [[.86, -.02, .27], [.62, -.1, .25], [.4, -.18, .22]]) { f.p('head', 'cyl', TOC3, [e * .5, y, z], [s, .5, s], [PI / 2 - .25, 0, 0]); f.p('head', 'cyl', TOC2, [e * .5, y + .064, z + .245], [s * .5, .02, s * .5], [PI / 2 - .25, 0, 0]); }
  f.p('lt', 'xoanA', TOC, [0, 0, 0], 1).p('lp', 'xoanA', TOC, [0, 0, 0], 1); for (const [x, c, s] of [[-.32, TOC, .95], [-.11, TOC3, 1.08], [.11, TOC, 1.02], [.32, TOC3, .92]]) f.p('toc', 'xoanB', c, [x, 0, -.06], [1.15, s, 1.15]);
  // ngọc trai vắt qua búi tóc, trâm bạc sapphire, nơ lụa và lông vũ nhỏ một bên
  for (let i = 0; i <= 18; i++) { const a = -1.5 + i / 18 * 3; trai('head', Math.sin(a) * .515, 1.22 - .07 * Math.cos(a), Math.cos(a) * .47 - .06, .06); trai('head', Math.sin(a) * .35, 1.41, Math.cos(a) * .335 - .14, .048); } da('head', 0, 1.02, .46, .1); for (const e of [-1, 1]) f.p('head', 'cuonC', BAC, [e * .15, 1.04, .44], [e * .26, .28, .04], [-.1, 0, e * 1.35]);
  no('head', -.43, 1.12, .28, .36, BABY, LAM, .8); trai('head', -.43, 1.12, .37, .08); for (const [r, l, c] of [[.5, .5, '#ffffff'], [.95, .42, BANG], [.1, .4, BABY]]) f.p('head', 'tam', c, [-.42 - Math.sin(r) * l, 1.16 + Math.cos(r) * l, .2], [.17, l, .04], [.05, 0, r]);
}

/* ---- hai tay tự tìm tới dây đàn ---- */
const L1 = .46, L2 = .7, q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
function voi(J, e, T, xoay) { const A = J[e < 0 ? 'la' : 'ra'], d = T.sub(A.position), D2 = Math.max(.3, Math.min(L1 + L2 - .01, d.length())), b = PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - D2 * D2) / (2 * L1 * L2)))), h = V(0, -L1 - L2 * Math.cos(b), L2 * Math.sin(b)).normalize(); d.normalize(); q1.setFromUnitVectors(h, d); q2.setFromAxisAngle(d, xoay); A.quaternion.copy(q2).multiply(q1); J[e < 0 ? 'lb' : 'rb'].rotation.set(-b, 0, 0); }
// luôn gảy nhẹ nhàng, đàn bập bềnh. a: nhịp truyền buff, tay phải vuốt dài qua các dây rồi nhấc lên
export function dang16(J, t, a) {
  const n = Math.sin(t * 1.5), gay = Math.max(0, Math.sin(t * 4.2)) ** 3, luot = Math.sin(t * .8), y = Math.sin(t * 1.3) * .035; J.body.position.y = 0; J.body.rotation.set(0, 0, 0); J.dan.position.y = 1.36 + y; J.dan.rotation.set(.14, 0, Math.sin(t * .9) * .015);
  J.head.rotation.set(.08 + n * .03 - a * .14, Math.sin(t * .75) * .1 - .05, Math.sin(t * .75 + .6) * .04); const x = -J.head.rotation.x * .8; J.toc.rotation.set(x + .04 + n * .02, 0, Math.sin(t * 1.1) * .03); J.lt.rotation.set(x + .03, 0, Math.sin(t * 1.4) * .06 - .05); J.lp.rotation.set(x + .03, 0, Math.sin(t * 1.4 + .8) * .06 + .05);
  voi(J, -1, V(-.72 + luot * .07 + a * .1, 1.57 + y + gay * .05 + a * .26, .84 + Math.sin(t * 2.1) * .09 - a * .08), -.32 - a * .1); voi(J, 1, V(.5 + Math.sin(t * .8 + 1.2) * .16, 1.575 + y + Math.max(0, Math.sin(t * 2.1 + 2)) * .04 + a * .06, .82 + Math.cos(t * 1.4) * .05), .32 + a * .05);
}
