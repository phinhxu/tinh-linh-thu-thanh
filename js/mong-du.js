// Model Mộng Yểm (id 29): nữ thần giấc mơ. Tóc đen chuyển tím bay ngược trọng lực, váy bầu trời đêm nhiều lớp, đôi chân tan thành sương.
// Phần khối cứng (mặt, thân áo, trang sức) dựng ở đây; tóc, váy, dải lụa, vân sáng, cổng mộng cảnh là mặt cong có chất liệu riêng, tô trong js/vfx-mong-du.js.
// Khớp: "la" "ra" bắp tay, "lb" "rb" cẳng tay, "toc" mái tóc, "tinh" tinh thể lơ lửng, "q1" "q2" hai quỹ đạo thiên thể.
import * as THREE from 'three';
import { nhip29 } from './ult.js';
export const PIVOT29 = { body: [0, 0, 0], head: [0, 2.32, 0], la: [-.45, 2.02, 0], ra: [.45, 2.02, 0], lb: [0, -.44, 0, 'la'], rb: [0, -.44, 0, 'ra'], ll: [-.16, 1.02, .06], rl: [.16, 1.02, .06], toc: [0, 0, 0, 'head'], tinh: [0, 1.5, 0], q1: [0, .92, -.05], q2: [0, 2.42, -1.08] };
const DEM = '#150d26', DEM2 = '#24163f', THAN_ = '#34205c', VIO = '#5b2fae', TIM = '#8a56e8', LAV = '#b993ff', LILAC = '#dcc6ff', BAC = '#dcd8ee', BAC2 = '#9d97b8', DA = '#f8ecf4', DA2 = '#e9d3e6', PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k;

/* ---- mặt cong có tọa độ riêng. k = (dọc 0..1, ngang 0..1, pha) ---- */
export class Mat { constructor() { this.P = []; this.K = []; this.I = []; } get n() { return this.P.length / 3; }
  // dải: lọn tóc hoặc dải lụa chạy theo đường cong. w(t): nửa bề rộng, det: độ dẹt
  dai(pts, w, { n = 18, m = 6, det = .5, pha = 0, ra = V(0, 0, 1) } = {}) { const C = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), o = this.n; for (let i = 0; i <= n; i++) { const t = i / n, p = C.getPointAt(t), T = C.getTangentAt(t), s = V(0, 0, 0).crossVectors(T, ra); if (s.length() < .1) s.crossVectors(T, V(1, 0, 0)); s.normalize(); const u = V(0, 0, 0).crossVectors(s, T).normalize(), q = w(t); for (let j = 0; j <= m; j++) { const a = j / m * 2 * PI; p.toArray(this.P, this.P.length); const l = this.P.length - 3; for (let c = 0; c < 3; c++) this.P[l + c] += s.getComponent(c) * Math.cos(a) * q + u.getComponent(c) * Math.sin(a) * q * det; this.K.push(t, j / m, pha); } } this.luoi(o, n, m); return this; }
  luoi(o, n, m) { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j, b = a + m + 1; this.I.push(a, b, a + 1, b, b + 1, a + 1); } }
  // chân váy: loe dần, gợn nếp, xẻ vạt trước (ho: nửa góc hở ở gấu), phía sau dài hơn
  vay({ y0, y1, r0, r1, nep, ho = 0, sau = .3, gau = .07, cong = 1.35, pha = 0, n = 14, m = 96 }) { const o = this.n; for (let i = 0; i <= n; i++) { const t = i / n, h = ho * Math.min(1, .25 + t * .9); for (let j = 0; j <= m; j++) { const v = j / m, a = mix(h, 2 * PI - h, v), lui = Math.max(0, -Math.cos(a)), r = mix(r0, r1, t ** cong) * (1 + .085 * t * Math.cos(a * nep) + .03 * t * Math.cos(a * nep * 2.3 + 1)) * (1 + sau * lui * t * t); this.P.push(Math.sin(a) * r, mix(y0, y1 + gau * Math.cos(a * nep), t), Math.cos(a) * r * .92); this.K.push(t, v, pha + a); } } this.luoi(o, n, m); return this; }
  // nét mảnh: gãy khúc, dùng cho vân sáng trên da
  net(pts, w, pha = 0) { let L = 0; const D = [0]; for (let i = 1; i < pts.length; i++) D.push(L += V(...pts[i]).distanceTo(V(...pts[i - 1]))); for (let i = 1; i < pts.length; i++) { const a = V(...pts[i - 1]), b = V(...pts[i]), d = b.clone().sub(a).normalize(), s = V(0, 0, 0).crossVectors(d, V(.31, .2, 1)).normalize(), u = V(0, 0, 0).crossVectors(d, s), o = this.n; for (const [p, k] of [[a, D[i - 1] / L], [b, D[i] / L]]) for (let j = 0; j <= 4; j++) { const g = j / 4 * 2 * PI, c = Math.cos(g) * w, e = Math.sin(g) * w; this.P.push(p.x + s.x * c + u.x * e, p.y + s.y * c + u.y * e, p.z + s.z * c + u.z * e); this.K.push(k, j / 4, pha); } this.luoi(o, 1, 4); } return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(this.K, 3)); g.setIndex(this.I); g.computeVertexNormals(); return g; } }

/* ---- tóc: lớp dài sau lưng, lớp bay lên hai bên, hai lọn ôm mặt ---- */
const thon = (w, d = .34) => t => w * (t < .12 ? .55 + t * 3.75 : t > d ? Math.max(.012, 1 - ((t - d) / (1 - d)) ** 1.12) : 1);
const TOC = (() => { const M = new Mat(); let q = 0; const lon = (pts, w, det = .55) => M.dai(pts, thon(w), { n: 20, m: 6, det, pha: q++ * 1.37, ra: V(0, .2, -1) });
  for (let i = 0; i < 13; i++) { const k = i / 6 - 1, s = k * .5, e = k < 0 ? -1 : 1, x = Math.abs(k), c = i % 3; lon([[s * .8, .84, -.2 - (1 - x) * .2], [k * .56, .34, -.5 + x * .16], [k * .74, -.4, -.66 + x * .08], [k * .92 + e * .04 * c, -1.0 - .1 * c, -.82], [k * 1.3 + e * .1, -1.42 + .16 * c, -.98 + .1 * c], [k * 1.62 + e * (.2 + .1 * c), -1.36 + .26 * c, -.92], [k * 1.75 + e * (.36 + .1 * c), -1.02 + .26 * c, -.8]], .185 - .02 * c); }
  // mảng tóc bay như trong nước: các lọn to xòe quạt chồng lên nhau từ ngang vai xuống eo, lượn nhẹ, ngọn thon dài; thêm vài sợi mảnh
  for (const e of [-1, 1]) for (const [g, L, w, z, p] of [[.1, 1.32, .16, -.1, 0], [-.12, 1.6, .2, 0, .8], [-.36, 1.52, .2, .06, 1.9], [-.6, 1.74, .21, -.02, 2.6], [-.86, 1.66, .2, .08, 3.6], [.3, 1.5, .055, -.16, 1.2], [-.24, 1.92, .06, .12, 3], [-.74, 2.02, .06, .14, .4]]) { const P = [[e * .34, .62 - Math.max(0, -g) * .3, -.24]]; for (let i = 1; i <= 7; i++) { const q = i / 7, d = q * L, so = Math.sin(q * 5.2 + p) * .13 * q, a = g + .34 * q * q; P.push([e * (.34 + d * Math.cos(a) - so * Math.sin(a)), .6 - Math.max(0, -g) * .3 + d * Math.sin(a) + so * Math.cos(a) - .16 * Math.sin(q * PI), -.24 - .42 * Math.sin(Math.min(1, q * 1.7) * PI / 2) + z * q + .18 * q * q]); } lon(P, w, .4); }
  for (const e of [-1, 1]) { lon([[e * .4, .72, .2], [e * .47, .3, .3], [e * .5, -.14, .32], [e * .6, -.6, .4], [e * .78, -.98, .46], [e * 1.04, -1.12, .44], [e * 1.2, -.92, .4]], .105); lon([[e * .42, .66, .04], [e * .56, .16, .1], [e * .66, -.4, .1], [e * .9, -.86, .06], [e * 1.26, -.98, 0], [e * 1.46, -.72, 0]], .12); }
  return M.geo(); })();
/* ---- váy bốn lớp và các dải lụa bay ---- */
const cong = w => t => w * (.35 + .65 * Math.sin(Math.min(1, t * 1.6) * PI / 2)) * (t > .7 ? Math.max(.03, 1 - ((t - .7) / .3) ** 1.6) : 1);
const LUA_BAY = (() => { const M = new Mat(), D = (p, w, k) => M.dai(p, cong(w), { n: 24, m: 4, det: .07, pha: k * 2.1, ra: V(.25, .55, -1) }); let k = 0;
  for (const e of [-1, 1]) { D([[e * .3, 1.36, -.26], [e * .8, 1.0, -.62], [e * 1.25, .52, -.8], [e * 1.72, .34, -.66], [e * 2.02, .66, -.5], [e * 2.2, 1.06, -.46]], .22, k++); D([[e * .2, 1.38, -.3], [e * .52, .86, -.84], [e * .8, .36, -1.2], [e * 1.2, .16, -1.4], [e * 1.6, .3, -1.36]], .25, k++); D([[e * .34, 2.08, -.2], [e * .74, 1.86, -.56], [e * 1.16, 1.7, -.76], [e * 1.6, 1.92, -.76], [e * 1.92, 1.62, -.66], [e * 2.16, 1.84, -.6]], .13, k++); }
  return M.geo(); })();
const TAY = (() => { const M = new Mat(); M.dai([[0, .06, 0], [0, -.12, 0], [0, -.3, 0]], t => .2 + .06 * Math.sin(t * PI), { n: 6, m: 12, det: 1, pha: 1 }); return M.geo(); })();   // bao tay voan
const RU = e => { const M = new Mat(); for (const [x, z, l, p] of [[0, -.1, 1, 0], [.09, .04, .74, 2.4]]) M.dai([[e * x, -.02, z], [e * (x + .12), -.42 * l, z - .1], [e * (x + .1), -.86 * l, z - .22], [e * (x + .34), -1.2 * l, z - .3]], cong(.13), { n: 14, m: 4, det: .08, pha: p + e, ra: V(e, .2, .5) }); return M.geo(); };
// dải năng lượng quấn quanh: vòng xoắn dẹt
const quan = (r, y0, y1, v, w, a0 = 0, zz = 1) => { const M = new Mat(), P = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = a0 + t * v * 2 * PI, q = typeof r === 'function' ? r(t) : r; P.push([Math.sin(a) * q, mix(y0, y1, t), Math.cos(a) * q * zz]); } M.dai(P, t => w * Math.sin(t * PI) ** .6 + .002, { n: 70, m: 4, det: .12, pha: a0, ra: V(0, 1, 0) }); return M.geo(); };
const CHAN = (() => { const M = new Mat(); M.dai([[0, -.34, 0], [0, -.6, -.01], [0, -.84, 0], [0, -.93, .06], [0, -.98, .22]], t => t < .55 ? mix(.115, .07, t / .55) : t < .8 ? .075 : mix(.075, .02, (t - .8) / .2), { n: 16, m: 4, det: 1, ra: V(0, .1, 1) }); return M.geo(); })();
export const MAT_CONG = {
  toc: TOC, lua: LUA_BAY, bao: TAY, ruT: RU(-1), ruP: RU(1), chan: CHAN,
  vay1: new Mat().vay({ y0: 1.34, y1: .12, r0: .3, r1: .78, nep: 7, ho: .3, sau: .5, pha: 0 }).geo(), vay2: new Mat().vay({ y0: 1.36, y1: .22, r0: .32, r1: .98, nep: 8, ho: .56, sau: .42, pha: 2 }).geo(), vay3: new Mat().vay({ y0: 1.38, y1: .36, r0: .34, r1: 1.16, nep: 9, ho: .84, sau: .34, pha: 4, gau: .09 }).geo(), ren: new Mat().vay({ y0: 1.42, y1: 1.02, r0: .33, r1: .66, nep: 10, ho: .55, sau: .1, gau: .05, cong: .9, pha: 1, n: 5 }).geo(),
  qTay: quan(.19, -.42, -.02, 1.6, .035), qBap: quan(.2, -.36, .02, 1.2, .03, 2), qEo: quan(t => .44 + t * .16, 1.62, 1.12, 1.35, .05, 2.6, .84), qChan: quan(.17, -.62, -.12, 1.3, .03, 1),
  // vân sáng: từ cổ tỏa xuống ngực, vai, chạy dọc tay và đùi
  vanCo: (() => { const M = new Mat(); for (const e of [-1, 1]) { M.net([[e * .05, 2.3, .128], [e * .07, 2.16, .128], [e * .13, 2.1, .222], [e * .24, 2.07, .222], [e * .33, 2.09, .2], [e * .4, 2.12, .13]], .009, e); M.net([[e * .13, 2.1, .222], [e * .1, 2.03, .222], [e * .16, 1.97, .224]], .008, e + 2); } M.net([[0, 2.3, .128], [0, 2.13, .13], [0, 2.1, .222], [0, 1.99, .224]], .009, .5); return M.geo(); })(),
  vanTay: (() => { const M = new Mat(); M.net([[0, .08, .118], [.045, -.06, .118], [-.035, -.18, .118], [.03, -.3, .118], [0, -.44, .118]], .01); M.net([[.045, -.06, .118], [.118, -.12, .06], [.118, -.26, -.02], [.118, -.4, .03]], .008, 1); M.net([[-.035, -.18, .118], [-.118, -.25, .05], [-.118, -.38, 0]], .008, 2); return M.geo(); })(),
  vanCang: (() => { const M = new Mat(); M.net([[0, 0, .108], [-.04, -.14, .108], [.035, -.27, .104], [0, -.42, .1], [0, -.54, .11]], .01); M.net([[-.04, -.14, .108], [-.106, -.22, .04], [-.104, -.38, .02]], .008, 1); M.net([[.035, -.27, .104], [.104, -.34, .04], [.1, -.46, .02]], .008, 2); return M.geo(); })(),
  vanDui: (() => { const M = new Mat(); M.net([[.03, 0, .125], [-.04, -.14, .125], [.03, -.26, .122], [-.01, -.4, .112], [0, -.6, .1]], .011); M.net([[-.04, -.14, .125], [-.125, -.2, .05], [-.12, -.34, .02]], .009, 1); M.net([[.03, -.26, .122], [.122, -.32, .05], [.11, -.44, 0]], .009, 2); return M.geo(); })(),
};
// điểm rải trên tóc và váy cho bụi sao
export const DIEM = (() => { const r = []; for (const [g, n] of [[TOC, 34], [MAT_CONG.vay3, 26], [LUA_BAY, 12]]) { const p = g.attributes.position; for (let i = 0; i < n; i++) { const j = Math.floor((i + .5) / n * p.count * .999 + i * 37) % p.count; r.push([p.getX(j), p.getY(j) + (g === TOC ? 2.32 : 0), p.getZ(j)]); } } return r; })();
const hinh = p => { const s = new THREE.Shape(); p.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).toNonIndexed(); };
export const MO = {
  sao4: hinh(Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4, r = i % 2 ? .17 : 1; return [Math.sin(a) * r, Math.cos(a) * r]; })),
  trang: hinh([...Array.from({ length: 25 }, (_, i) => { const a = -PI * .98 + i / 24 * PI * .96; return [Math.cos(a), Math.sin(a) + .3]; }), ...Array.from({ length: 23 }, (_, i) => { const a = -PI * .05 - i / 22 * PI * .9; return [Math.cos(a) * .93, Math.sin(a) * .62 + .3]; })]),
  vongm: new THREE.TorusGeometry(1, .009, 4, 96).rotateX(PI / 2).toNonIndexed(),
};

export function mongDu(f) {
  f.joint = PIVOT29; const Q = () => new THREE.Quaternion(), Y = V(0, 1, 0), arr = q => [q.x, q.y, q.z, q.w], B = (j, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.p(j, 'box', c, [x, y, z], [w, h, d], r), G = (j, s, c, x, y, z, w, h, d, r = [0, 0, 0]) => f.g(j, s, c, [x, y, z], [w, h, d], r);
  const spike = (j, c, p, d, l, w, t = .7) => { const v = V(...d).normalize(); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * t], arr(Q().setFromUnitVectors(Y, v))); }, trai = (j, c, x, y, z, s) => f.p(j, 'ball2', c, [x, y, z], s);
  const da = (j, x, y, z, s, rz = 0) => { f.p(j, 'octa', BAC, [x, y, z], [s * 1.35, s * 1.9, s * .6], [0, 0, rz]).g(j, 'octa', TIM, [x, y, z + s * .1], [s * .92, s * 1.4, s * .56], [0, 0, rz]).g(j, 'octa', LILAC, [x - s * .08, y + s * .14, z + s * .2], [s * .34, s * .6, s * .42], [0, 0, rz]); };
  const chuoi = (j, p, q, vong, n, s) => { for (let i = 0; i <= n; i++) { const t = i / n; trai(j, i % 3 === 1 ? BAC : '#1b1428', mix(p[0], q[0], t), mix(p[1], q[1], t) - Math.sin(t * PI) * vong, mix(p[2], q[2], t) + Math.sin(t * PI) * vong * .2, s); } };

  /* ---- thân: áo corset đen viền bạc, ngực trái tim, vai trần ---- */
  B('body', DA, 0, 2.06, 0, .72, .15, .4); B('body', DA, 0, 1.97, .01, .66, .1, .42); B('body', DA, 0, 2.2, 0, .23, .26, .24);
  B('body', DEM, 0, 1.75, 0, .7, .38, .46); B('body', DEM2, 0, 1.52, 0, .56, .2, .4); B('body', DEM, 0, 1.39, 0, .62, .12, .46); for (const e of [-1, 1]) { B('body', THAN_, e * .17, 1.86, .19, .3, .24, .16, [0, 0, e * .22]); B('body', BAC, e * .17, 1.975, .235, .31, .024, .1, [0, 0, e * .22]); B('body', THAN_, e * .2, 1.62, .215, .13, .36, .05, [0, 0, -e * .16]); B('body', BAC, e * .125, 1.62, .24, .018, .36, .03, [0, 0, -e * .16]); B('body', BAC2, e * .27, 1.62, .222, .014, .36, .03, [0, 0, -e * .2]); f.p('body', 'sao4', BAC, [e * .2, 1.68, .245], [.05, .07, .02]); f.p('body', 'sao4', BAC, [e * .215, 1.52, .24], [.035, .05, .02]); }
  for (let i = 0; i < 4; i++) for (const e of [-1, 1]) B('body', LAV, 0, 1.78 - i * .09, .236, .13, .014, .02, [0, 0, e * .6]); da('body', 0, 1.88, .29, .075); B('body', BAC, 0, 1.44, 0, .63, .026, .47); f.p('body', 'trang', BAC, [0, 1.4, .265], [.17, .17, .05]); da('body', 0, 1.43, .275, .06);
  for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.3; B('body', DEM, Math.sin(a) * .345, 1.99 + Math.abs(a) * .012, Math.cos(a) * .2, .085, .07, .05, [0, a, 0]); }   // viền ren
  // vòng cổ ngọc trai đen, mặt trăng, chuỗi ngực và dây lưng ngọc
  B('body', DEM, 0, 2.24, 0, .25, .075, .26); B('body', BAC, 0, 2.285, 0, .255, .016, .265); B('body', BAC, 0, 2.198, 0, .255, .016, .265); da('body', 0, 2.24, .14, .045); chuoi('body', [-.24, 2.14, .2], [.24, 2.14, .2], .1, 12, .036); f.p('body', 'trang', BAC, [0, 2.015, .235], [.07, .07, .03]);
  chuoi('body', [-.33, 1.4, .24], [.1, 1.3, .34], .14, 11, .036); chuoi('body', [-.08, 1.3, .34], [.34, 1.4, .24], .17, 11, .036);
  /* ---- tay trần, băng tay bạc, vòng cổ tay, bàn tay thon ---- */
  for (const [a, b, e] of [['la', 'lb', -1], ['ra', 'rb', 1]]) {
    B(a, DA, 0, -.17, 0, .22, .5, .22); B(a, DA, 0, .02, 0, .24, .14, .25); B(a, BAC, 0, -.06, 0, .25, .03, .25); B(a, DEM, 0, -.1, 0, .245, .05, .245); B(a, BAC, 0, -.14, 0, .25, .02, .25); da(a, 0, -.1, .14, .05);
    B(b, DA, 0, -.02, 0, .21, .16, .21); B(b, DA, 0, -.24, 0, .195, .34, .195); B(b, DEM, 0, -.4, 0, .21, .09, .21); B(b, BAC, 0, -.35, 0, .22, .02, .22); B(b, BAC, 0, -.45, 0, .22, .02, .22); da(b, 0, -.4, .12, .042); trai(b, '#1b1428', e * .11, -.4, .06, .045);
    B(b, DA, 0, -.53, .01, .16, .15, .15); for (let i = 0; i < 4; i++) { const x = -.06 + i * .04, l = [.15, .18, .17, .13][i]; B(b, DA, x, -.6 - l / 2, .0, .034, l, .045); G(b, 'pyr', LAV, x, -.6 - l - .012, .0, .026, .05, .026, [PI, 0, 0]); } B(b, DA2, -e * .1, -.57, .03, .045, .13, .05, [0, 0, -e * .5]);
  }
  /* ---- đùi trần, đai đùi bạc; từ gối xuống là sương (vẽ riêng) ---- */
  for (const l of ['ll', 'rl']) { B(l, DA, 0, -.1, 0, .24, .36, .24); B(l, DA, 0, -.3, 0, .215, .1, .22); B(l, DEM, 0, -.12, 0, .25, .06, .25); B(l, BAC, 0, -.085, 0, .255, .016, .255); B(l, BAC, 0, -.155, 0, .255, .016, .255); da(l, 0, -.12, .135, .04); }

  /* ---- mặt: mắt lavender phát sáng, đồng tử ngôi sao, mí hơi khép ---- */
  B('head', DA, 0, .42, 0, .82, .8, .78);
  for (const e of [-1, 1]) { B('head', '#fffaff', e * .2, .375, .394, .22, .2, .02); G('head', 'box', '#7a3fe0', e * .19, .37, .404, .17, .2, .02); G('head', 'box', '#b48bff', e * .19, .325, .41, .15, .1, .02); f.g('head', 'sao4', '#fff6ff', [e * .19, .37, .42], [.062, .088, .02]); G('head', 'box', '#ffffff', e * .19 + .05, .43, .424, .042, .042, .02); B('head', '#1c1030', e * .205, .468, .41, .25, .05, .03, [0, 0, -e * .06]); B('head', '#1c1030', e * .33, .452, .402, .07, .032, .03, [0, 0, e * .45]); B('head', '#1c1030', e * .325, .42, .4, .05, .024, .03, [0, 0, -e * .3]); B('head', '#a678d8', e * .2, .515, .396, .22, .035, .015, [0, 0, -e * .06]); B('head', '#3a2560', e * .205, .605, .398, .17, .024, .02, [0, 0, -e * .13]); B('head', '#f3bcd9', e * .31, .215, .393, .14, .06, .02); G('head', 'sao4', LAV, e * .335, .285, .398, .02, .028, .015); G('head', 'octa', LAV, e * .29, .262, .398, .018, .03, .015); }
  B('head', '#e2b9cd', 0, .28, .395, .035, .025, .02); B('head', '#a8437f', 0, .16, .396, .1, .03, .02); B('head', '#c9629a', 0, .142, .396, .06, .02, .02); for (const e of [-1, 1]) B('head', '#a8437f', e * .06, .173, .396, .032, .022, .02);
  /* ---- chân tóc, mái rẽ giữa ---- */
  B('head', DEM, 0, .82, -.04, .92, .22, .86); B('head', DEM, 0, .5, -.36, .9, .74, .2); for (const e of [-1, 1]) { B('head', DEM, e * .425, .6, -.08, .1, .54, .62); spike('head', DEM, [e * .05, .9, .37], [e * .72, -1, .1], .62, .24, .55); spike('head', DEM2, [e * .1, .9, .39], [e * 1.25, -1, .05], .52, .2, .5); spike('head', DEM, [e * .33, .8, .36], [e * .2, -1, .06], .62, .2, .6); spike('head', VIO, [e * .37, .74, .38], [e * .16, -1, .05], .46, .07, .5); }
  f.p('head', 'ball', DEM, [0, .84, -.08], [.96, .42, .88]); B('head', DEM, 0, .79, .365, .6, .15, .11); spike('head', DEM2, [0, .87, .4], [.05, -1, .03], .22, .14, .5);
  /* ---- vương miện mảnh: vành bạc, trăng khuyết nâng viên thạch anh, chuỗi ngọc rủ ---- */
  for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * 2.7; B('head', BAC, Math.sin(a) * .485, .93 - Math.abs(a) * .05, Math.cos(a) * .44 - .03, .11, .028, .025, [0, a, 0]); if (i % 3 === 0 && i !== 6) f.p('head', 'sao4', BAC, [Math.sin(a) * .5, 1.01 - Math.abs(a) * .05, Math.cos(a) * .455 - .03], [.05, .1, .02], [0, a, 0]); }
  f.p('head', 'trang', BAC, [0, 1.09, .42], [.21, .21, .05]); da('head', 0, 1.13, .43, .085); f.g('head', 'sao4', '#ffffff', [0, 1.3, .42], [.055, .095, .03]); da('head', 0, .83, .455, .05); for (const e of [-1, 1]) { chuoi('head', [e * .05, .92, .455], [e * .4, .84, .38], .07, 7, .03); B('head', BAC, e * .43, .2, .06, .02, .1, .02); f.p('head', 'trang', BAC, [e * .435, .1, .06], [.075, .075, .03], [0, e * .5, 0]); da('head', e * .435, .02, .07, .04); }

  /* ---- tinh thể lơ lửng gần vai, hông, sau lưng ---- */
  for (const [x, y, z, s, r] of [[-1.02, .86, -.28, .2, .35], [1.06, .98, -.3, .23, -.3], [-1.12, -.3, .3, .16, -.3], [1.2, -.36, .24, .18, .3], [-.62, 1.15, -.85, .15, .2], [.72, .1, -1.05, .2, -.2], [-.8, .06, -1.0, .17, .3]]) f.p('tinh', 'octa', DEM2, [x, y, z], [s * .9, s * 2.5, s * .9], [0, .4, r]).g('tinh', 'octa', TIM, [x, y, z + .02], [s * .74, s * 2.25, s * .98], [0, .4, r]).g('tinh', 'octa', LILAC, [x - s * .06, y + s * .2, z + s * .16], [s * .28, s * 1.3, s * .8], [0, .4, r]);
  /* ---- hai quỹ đạo thiên thể: vành mảnh, ngôi sao, trăng khuyết, tinh thể ---- */
  f.g('q1', 'vongm', '#a77cf2', [0, 0, 0], [1.5, .8, 1.5]).g('q2', 'vongm', '#9a72e6', [0, 0, 0], [2.04, 1, 2.04]);
  for (const [a, m, c, w] of [[0, 'sao4', '#f4eaff', .13], [2.2, 'trang', BAC, .14], [4.2, 'octa', LAV, .12]]) f.g('q1', m, c, [Math.sin(a) * 1.5, 0, Math.cos(a) * 1.5], m === 'octa' ? [w, w * 2, w] : [w, w * (m === 'sao4' ? 1.4 : 1), .04], [0, a, 0]);
  // quỹ đạo sau lưng nằm cùng mặt phẳng với cổng: các pha trăng xen sao
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, x = Math.sin(a) * 2.04, z = Math.cos(a) * 2.04; if (i % 3 === 0) f.g('q2', 'trang', '#efe6ff', [x, 0, z], [.15, .15, .05], [PI / 2, 0, -a]); else f.g('q2', 'sao4', i % 3 === 1 ? '#d9c2ff' : '#b58cff', [x, 0, z], i % 3 === 1 ? [.06, .12, .04] : [.045, .07, .04], [PI / 2, 0, -a]); }
}

/* ---- tay tự tìm tới điểm T (tính trong khớp thân), pha vào dáng đang có theo w ---- */
const XUONG = V(0, -1, 0), DAI = .44, CANG = .62, _q = new THREE.Quaternion(), _p = new THREE.Quaternion();
export const tay = (J, e, T, w, xoe = 1) => { if (w <= 0) return; const A = J[e > 0 ? 'ra' : 'la'], B = J[e > 0 ? 'rb' : 'lb'], d = T.clone().sub(A.position), L = Math.max(.25, Math.min(DAI + CANG - .02, d.length())); d.normalize(); const h = V(e * .8 * xoe, -.8, -.5); h.addScaledVector(d, -h.dot(d)).normalize(); const c = Math.max(-1, Math.min(1, (DAI * DAI + L * L - CANG * CANG) / (2 * DAI * L))), k = V(0, 0, 0).addScaledVector(d, DAI * c).addScaledVector(h, DAI * Math.sqrt(1 - c * c)); _q.setFromUnitVectors(XUONG, k.clone().normalize()); const g = d.multiplyScalar(L).sub(k).normalize().applyQuaternion(_q.clone().invert()); _p.setFromUnitVectors(XUONG, g); A.quaternion.slerp(_q, w); B.quaternion.slerp(_p, w); };
const em = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/* ---- dáng: lơ đãng như đang mơ, tay phải ngửa nâng quầng mộng, tay trái buông ra sau ---- */
export function dang29(J, t, a) {
  const n = Math.sin(t * 1.1), m = Math.sin(t * .8 + 1); J.body.position.y = 0; J.body.rotation.set(-a * .04, m * .05, n * .015); J.head.rotation.set(.05 + n * .03 - a * .1, m * .1 - .06, .07 + n * .035);
  J.ra.rotation.set(-.34 - n * .04 - a * .8, 0, .5 + m * .04 - a * .1); J.rb.rotation.set(-.5 - a * .2, 0, 1.2 + n * .06 - a * .8); J.la.rotation.set(.16 + m * .05 - a * .7, 0, -.62 - n * .05 + a * .1); J.lb.rotation.set(-.55 - m * .08, 0, -.3 + n * .04);
  J.ll.rotation.set(-.06 + n * .02, 0, .01); J.rl.rotation.set(.1 - n * .02, 0, -.01); J.tinh.position.y = 1.5 + Math.sin(t * 1.3) * .06; J.tinh.rotation.y = Math.sin(t * .4) * .16; J.toc.rotation.set(-J.head.rotation.x * .6, -J.head.rotation.y * .5, -J.head.rotation.z * .7);
  J.q1.rotation.set(.1, 0, .13); J.q1.rotateY(t * .55 + a * .4); J.q2.rotation.set(PI / 2, 0, 0); J.q2.rotateY(-t * .16 - a * .3);
  // Mộng Ảnh: tay phải nâng lên, ngón tay khều nhẹ như dệt mộng, rồi đẩy quả cầu đi
  J.gio = Math.max(0, (J.gio || 0) - .06); const q = J.at ?? 9; if (q < 1.3) { const w = em(q / .16) * (1 - em((q - .85) / .4)), day = em((q - .36) / .12) * (1 - em((q - .7) / .4)); tay(J, 1, V(.42 + Math.sin(q * 17) * .035 * (1 - day) - day * .2, 1.98 + Math.cos(q * 14) * .04 * (1 - day), .62 + day * .3), w); J.body.rotation.y += w * (.1 - day * .28); J.head.rotation.x -= day * .06; }
}
// Ác Mộng Tập Thể: từ từ nâng hai tay, giữ, kéo năng lượng về trước ngực, xòe ra lúc nổ, về dáng cũ. J.gio: độ bay của tóc, váy và độ sáng của vân
export function ult29(J, t, c5) {
  const N = nhip29(!!c5); if (t > N.het) return false; const nang = em((t - .05) / .95), keo = em((t - N.tu) / .34), xoe = em((t - N.no) / .14), ve = 1 - em((t - N.dong) / (N.het - N.dong)), n = Math.sin(t * 3) * .03; J.gio = nang * ve;
  for (const e of [1, -1]) { tay(J, e, V(e * (.72 + n), 1.7 + 1.22 * nang + n, .3), em(t / .3) * ve); tay(J, e, V(e * .2, 2.02, .72), keo * ve); tay(J, e, V(e * 1.0, 2.36, .42), xoe * ve); }
  J.head.rotation.set((-.2 * nang + .24 * keo * (1 - xoe)) * ve, 0, 0); J.toc.rotation.set(0, 0, 0); J.body.rotation.set((-.06 * nang + .12 * keo * (1 - xoe)) * ve, 0, 0); return true;
}
