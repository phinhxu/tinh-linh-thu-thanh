// Phần mềm mại dùng chung cho Unit nặn (15, 21, 24): cánh hoa, lông vũ, tà váy, lọn tóc. Khối vuông vẫn ghép bằng Fig trong js/models.js.
import * as THREE from 'three';
import { Nan, sang, toi } from './avatar-nan.js';
export { sang, toi };
export const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2, mix = (a, b, k) => a + (b - a) * k, em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const G = PI / 180, c1 = new THREE.Color(), c2 = new THREE.Color();
export const pha = (a, b, k) => `#${c1.set(a).lerp(c2.set(b), k).getHexString()}`;
// điểm trên mặt đầu vuông: a góc quanh đầu (0 trước mặt, 90 bên +x), v từ đỉnh (0) xuống cằm (1), o độ phồng. K: [nửa rộng, nửa dày, y cằm, cao đầu]
export const dau = ([w, d, y0, h]) => (a, v, o = 0) => { const x = Math.sin(a * G), z = Math.cos(a * G), r = 1 / (Math.abs(x / w) ** 4 + Math.abs(z / d) ** 4) ** .25, t = Math.min(1, v / .45) * PI / 2, k = Math.sin(t) ** .7, m = y0 + h * .55; return [x * (r + o) * k, v < .45 ? m + (h * .45 + o) * Math.max(0, Math.cos(t)) ** .7 : m - (v - .45) * h, z * (r + o) * k]; };
export class NanUnit extends Nan {
  // mặt cong tự do: n+1 hàng, m+1 cột, f(u, v) trả về [điểm, màu]
  mat(j, n, m, f, kin = 0) {
    const g = [], C = [], I = [], N = []; for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) { const [p, c] = f(i / n, k / m); g.push(p); c1.set(c); C.push(c1.r, c1.g, c1.b); N.push(V(0, 0, 0)); }
    const e = V(0, 0, 0), h = V(0, 0, 0), W = m + 1; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = i * W + k, q = [a, a + W, a + 1, a + W + 1]; e.subVectors(g[q[3]], g[q[0]]); h.subVectors(g[q[1]], g[q[2]]); e.cross(h); for (const x of q) N[x].add(e); I.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
    if (kin) for (let i = 0; i <= n; i++) { N[i * W].add(N[i * W + m]); N[i * W + m].copy(N[i * W]); } N.forEach(v => v.normalize()); return this.them(j, g.flatMap(p => p.toArray()), N.flatMap(v => v.toArray()), C, I);
  }
  // phiến lá, cánh hoa, lông vũ: chạy theo D, rộng w, hướng mặt ra. mau: [gốc, ngọn, viền]; nhon: độ nhọn ngọn, vong: độ khum
  phien(j, D, w, [a, b, vien], { ra = V(0, 0, 1), nhon = 1.4, goc = .35, vong = .18, n = 14, be = .1, day = .02, dinh = .5 } = {}) {
    const C = new THREE.CatmullRomCurve3(D.map(p => V(...p))), R = u => w / 2 * (u < dinh ? goc + (1 - goc) * Math.sin(u / dinh * PI / 2) : Math.max(.015, 1 - ((u - dinh) / (1 - dinh)) ** nhon)), O = [0, be, .3, .5, .7, 1 - be, 1];
    for (const s of day ? [1, -1] : [1]) this.mat(j, n, vien ? 8 : 6, (u, v) => { const p = C.getPoint(u), t = C.getTangent(u), x = V(0, 0, 0).crossVectors(t, ra).normalize(), z = V(0, 0, 0).crossVectors(x, t).normalize(), L = vien ? [0, be, be + .001, .3, .5, .7, .999 - be, 1 - be, 1] : O, i = Math.round(v * (L.length - 1)), k = L[s > 0 ? i : L.length - 1 - i] * 2 - 1, r = R(u); p.addScaledVector(x, k * r).addScaledVector(z, vong * r * (1 - k * k) + s * day / 2); const mep = vien && (i < 2 || i > L.length - 3 || u > .97); return [p, mep ? vien : pha(a, b, u ** 1.1)]; });
    return this;
  }
  // tà váy: góc hở trước ho (độ), gấu theo hàm gau(góc 0 trước mặt tới 180 sau lưng), nep: số nếp
  vay(j, { y0, r0, d0 = .8, r1, gau, ho = 0, nep = 12, sau = .08, mau: [a, b, vien], n = 14, m = 96, cong = 1.3 }) {
    return this.mat(j, n + (vien ? 2 : 0), m, (u, v) => { const N = n + (vien ? 2 : 0), i = Math.round(u * N), t = vien && i > n - 1 ? [.93, .931, 1][i - n] ?? i / n : i / N, h = ho * G * (.3 + .7 * t), q = mix(h, TAU - h, v), goc = Math.abs((q > PI ? TAU - q : q)) / G, f = Math.cos(q * nep), y = mix(y0, gau(goc) + .05 * f * (1 - 0), t), r = mix(r0, typeof r1 === 'function' ? r1(goc) : r1, t ** cong) * (1 + sau * t * f); return [V(Math.sin(q) * r, y, Math.cos(q) * r * mix(d0, 1, t)), vien && i > n ? vien : pha(pha(a, b, t), '#5d5480', (.5 - .5 * f) * t * .22)]; }, !ho);
  }
}
// mắt mở và mắt nhắm ghép từ khối dẹt, đúng kiểu mặt các Unit khác. Nằm ở hai khớp riêng để đổi qua lại
export function matMo(f, j, { x = .2, y = .4, z = .395, k = 1, mau: [a, b, c], mi }) { for (const e of [-1, 1]) { const B = (m, dx, dy, dz, w, h, r = 0) => f.p(j, 'box', m, [e * x + dx * k, y + dy * k, z + dz], [w * k, h * k, .02], [0, 0, r]); B('#ffffff', 0, 0, 0, .23, .26); B(a, -e * .005, -.01, .008, .18, .23); B(b, -e * .005, -.055, .014, .155, .13); B(c, -e * .005, -.09, .019, .1, .05); B('#241636', -e * .005, .005, .021, .075, .13); B('#ffffff', .045, .065, .028, .06, .06); B(mi, 0, .135, .014, .25, .035); B(mi, e * .135, .115, .012, .06, .03, e * .6); } }
export function matNham(f, j, { x = .2, y = .37, z = .4, k = 1, mi, cuoi = 0 }) { for (const e of [-1, 1]) { const B = (dx, dy, w, r) => f.p(j, 'box', mi, [e * x + dx * k, y + (cuoi ? -dy : dy) * k, z], [w * k, .036 * k, .02], [0, 0, cuoi ? -r : r]); B(0, -.03, .12, 0); B(-.085, -.005, .09, -.55); B(.085, -.005, .09, .55); if (!cuoi) B(e * .15, -.015, .065, -e * .5); } }
// đổi mắt theo k: trên .5 là mở
export const doiMat = (J, k) => { J.mo.visible = k > .5; J.nham.visible = k <= .5; };
// một bên cánh chim: e là bên, gốc ở khớp. hang: [số lông, dài, rộng, góc đầu, góc cuối, lùi z, màu gốc, màu ngọn]
export function canh(f, j, e, hang, { x0 = .1, vai = .55, cao = .3 } = {}) { for (const [n, L, w, g0, g1, z, a, b] of hang) for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, g = mix(g0, g1, t), l = L * (1 - .38 * t * t), s = 1 - t, X = x0 + vai * s ** .8, Y = cao * s, c = Math.cos(g), q = Math.sin(g), h = .1 * l; f.phien(j, [[e * X, Y, z], [e * (X + c * l * .5 + q * h * .3), Y + q * l * .5 - c * h, z - .05 * l], [e * (X + c * l), Y + q * l, z - .03]], w, [a, i % 2 ? b : sang(b, .15)], { ra: V(e * .15, .1, 1), nhon: 2.4, goc: .6, vong: .16, n: 8, dinh: .62, day: .025 }); } }
