// Bộ nặn hình cho avatar: khối bo tròn và lọn tóc mềm (khác với bộ ghép khối vuông của Unit). Màu sơn thẳng lên từng đỉnh nên cả avatar chỉ tốn vài lần vẽ.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), _c = new THREE.Color(), kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const toi = (c, k) => `#${_c.set(c).multiplyScalar(k).getHexString()}`, sang = (c, k) => { const h = _c.set(c).getHSL({}); return `#${_c.setHSL(h.h, h.s, Math.min(.97, h.l + k * (.12 + h.l * .7))).getHexString()}`; };
export const ngau = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0) >>> 0) / 4294967296;
// gốc của từng khớp; duoi nằm trong head
export const KHOP = { body: [0, 0, 0], head: [0, 2.36, 0], la: [-.69, 2.1, 0], ra: [.69, 2.1, 0], ll: [-.25, 1.3, 0], rl: [.25, 1.3, 0], duoi: [0, .84, -.1, 'head'], lung: [0, 2.2, -.3], cl: [-.2, 2.08, -.36], cr: [.2, 2.08, -.36], truong: [0, 0, 0] };
// dáng người dùng chung: mặt cắt theo chiều cao [y, nửa rộng, nửa dày, lệch x]
export const DANG = {
  than: [[1.26, .5, .27], [1.5, .46, .25], [1.66, .44, .245], [2.05, .46, .25], [2.33, .47, .25]],
  tay: [[-.94, .225, .25, .05], [-.3, .205, .235, .02], [.22, .19, .22, 0]], chan: [[-1.3, .27, .29, .02], [-.7, .245, .27, .01], [.02, .225, .25, 0]],
};
const cat = (D, y) => { let i = 0; while (i < D.length - 2 && y > D[i + 1][0]) i++; const a = D[i], b = D[i + 1], k = kep((y - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(j => (a[j] || 0) + ((b[j] || 0) - (a[j] || 0)) * k); };
export class Nan {
  constructor() { this.L = {}; }
  them(j, P, N, C, I) { const o = this.L[j] ||= { p: [], n: [], c: [], i: [] }, b = o.p.length / 3; o.p.push(...P); o.n.push(...N); o.c.push(...C); for (const i of I) o.i.push(i + b); return this; }
  // khối tiện: vòng [y, nửa rộng, nửa dày, màu, lệch x, lệch z]; n: độ vuông của mặt cắt, xep: [số nếp, độ sâu]
  tien(j, R, { n = 5, seg = 32, xep, goc } = {}) {
    const g = [], M = goc && new THREE.Matrix4().compose(V(...goc[0]), new THREE.Quaternion().setFromEuler(new THREE.Euler(...goc[1])), V(1, 1, 1));
    R.forEach((r, a) => { for (let s = 0; s <= seg; s++) { const t = s / seg * Math.PI * 2, c = Math.cos(t), S = Math.sin(t), k = xep ? 1 + xep[1] * (1 - a / (R.length - 1) * (xep[2] ?? 1)) * (Math.abs((t * xep[0] / Math.PI / 2) % 1 * 2 - 1) * 2 - 1) : 1, p = V((r[4] || 0) + Math.sign(c) * Math.abs(c) ** (2 / n) * r[1] * k, r[0], (r[5] || 0) + Math.sign(S) * Math.abs(S) ** (2 / n) * r[2] * k); if (M) p.applyMatrix4(M); g.push(p); } });
    const W = seg + 1, N = g.map(() => V(0, 0, 0)), e = V(0, 0, 0), f = V(0, 0, 0), up = R[R.length - 1][0] > R[0][0] ? 1 : -1;
    for (let a = 0; a < R.length - 1; a++) for (let s = 0; s < seg; s++) { const i = a * W + s, q = [i, i + W, i + 1, i + W + 1]; e.subVectors(g[q[3]], g[q[0]]); f.subVectors(g[q[1]], g[q[2]]); e.cross(f).multiplyScalar(-up); for (const x of q) N[x].add(e); }
    for (let a = 0; a < R.length; a++) { N[a * W].add(N[a * W + seg]); N[a * W + seg].copy(N[a * W]); } N.forEach(v => v.normalize());
    const P = [], Q = [], C = [], I = []; for (let a = 0; a < R.length - 1; a++) { _c.set(R[a][3]); const b = P.length / 3; for (const r of [a, a + 1]) for (let s = 0; s < W; s++) { P.push(...g[r * W + s]); Q.push(...N[r * W + s]); C.push(_c.r, _c.g, _c.b); } for (let s = 0; s < seg; s++) { const i = b + s; up > 0 ? I.push(i, i + W, i + 1, i + 1, i + W, i + W + 1) : I.push(i, i + 1, i + W, i + 1, i + W + 1, i + W); } }
    return this.them(j, P, Q, C, I);
  }
  // khối bo tròn hai đầu theo hàm mặt cắt f(y) => [nửa rộng, nửa dày, lệch x, lệch z]
  bo(j, y0, y1, f, mau, r = .07, o = {}) {
    const R = [], h = Math.min(r, (y1 - y0) / 2), v = (y, t) => { const [w, d, x = 0, z = 0] = f(y); R.push([y, Math.max(.001, w - t), Math.max(.001, d - t), mau, x, z]); };
    { const [w, d, x = 0, z = 0] = f(y0); R.push([y0, .001, .001, mau, x, z]); } for (let k = 0; k <= 4; k++) { const a = k / 4 * Math.PI / 2; v(y0 + h * (1 - Math.cos(a)), h * (1 - Math.sin(a))); }
    const m = Math.max(1, Math.round((y1 - y0) / .16)); for (let k = 1; k < m; k++) v(y0 + h + (y1 - y0 - 2 * h) * k / m, 0); for (let k = 4; k >= 0; k--) { const a = k / 4 * Math.PI / 2; v(y1 - h * (1 - Math.cos(a)), h * (1 - Math.sin(a))); } { const [w, d, x = 0, z = 0] = f(y1); R.push([y1, .001, .001, mau, x, z]); } return this.tien(j, R, o);
  }
  hop(j, mau, [x, y, z], [w, h, d], xoay, r = .03, n = 5) { return this.bo(j, -h / 2, h / 2, () => [w / 2, d / 2], mau, Math.min(r, w / 2.2, d / 2.2), { n, seg: 16, goc: [[x, y, z], xoay || [0, 0, 0]] }); }
  cau(j, mau, [x, y, z], r, dz = 1) { const R = []; for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI, c = Math.max(.001, Math.cos(a)) * r; R.push([y + Math.sin(a) * r, c, c * dz, mau, x, z]); } return this.tien(j, R, { n: 2, seg: 16 }); }
  // đĩa tròn úp mặt về phía trước
  dia(j, mau, [x, y, z], r, day = .05) { return this.bo(j, -day / 2, day / 2, () => [r, r], mau, day * .45, { n: 2, seg: 24, goc: [[x, y, z], [Math.PI / 2, 0, 0]] }); }
  // lớp vải bọc theo dáng người từ y0 tới y1, phồng e; xoe: phồng thêm ở mép dưới
  boc(j, y0, y1, e, mau, { xoe = 0, r = .035, xep, z = 0 } = {}) { const D = DANG[j === 'body' ? 'than' : j[1] === 'a' ? 'tay' : 'chan'], k = j[0] === 'l' ? -1 : 1; return this.bo(j, y0, y1, y => { const [w, d, x] = cat(D, y), q = e + xoe * (1 - kep((y - y0) / (y1 - y0))) ** 1.4; return [w + q, d + q, x * k, z]; }, mau, r, { xep, seg: xep ? 72 : 32 }); }
  // mảnh vải phẳng cắt theo hình, áp lên ngực (sau = -1: áp lên lưng). D: các điểm [x, y], e: cách da
  manh(D, e, mau, sau = 1) { const g = new THREE.ShapeGeometry(new THREE.Shape(D.map(q => new THREE.Vector2(...q)))), a = g.attributes.position, P = [], N = [], C = []; _c.set(mau); for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), [w, d] = cat(DANG.than, y); P.push(x, y, sau * (d + e) * (1 - Math.min(.99, Math.abs(x / (w + e))) ** 5) ** .2); N.push(x * .3, .05, sau); C.push(_c.r, _c.g, _c.b); } const I = [...g.index.array]; if (sau < 0) I.reverse(); g.dispose(); return this.them('body', P, N, C, I); }
  // tà áo xòe từ eo y0, mép dưới theo hàm mep(góc lệch khỏi giữa trước hoặc giữa sau, 0 đến 90 độ); vien: [[độ cao tính từ mép, màu]] từ dưới lên
  ta(y0, mep, w0, d0, xoe, mau, vien = []) { const n = 96, P = [], N = [], C = [], I = [], L = [0, ...vien.map(q => q[0])], m = 7, H = Math.PI / 180; const diem = (t, y) => { const k = (y0 - y) * xoe, c = Math.cos(t), s = Math.sin(t); return V(Math.sign(c) * Math.abs(c) ** .55 * (w0 + k), y, Math.sign(s) * Math.abs(s) ** .55 * (d0 + k)); };
    const hang = []; for (let i = 0; i < L.length; i++) hang.push([i, vien[i]?.[1] || mau]); for (let i = 1; i <= m; i++) hang.push([L.length - 1 + i, mau]);
    const yy = (t, h) => { const g = Math.abs(Math.asin(Math.min(1, Math.abs(Math.cos(t)))) / H), e = mep(g); if (h < L.length) return Math.min(y0 - .01, e + L[h] * (1 + .9 * Math.max(0, 1 - g / 40))); const a = Math.min(y0 - .01, e + L[L.length - 1] * (1 + .9 * Math.max(0, 1 - g / 40))); return a + (y0 - a) * (h - L.length + 1) / m; };
    for (let h = 0; h < hang.length - 1; h++) { const b = P.length / 3; _c.set(hang[h][1]); for (const q of [h, h + 1]) for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, p = diem(t, yy(t, q)); P.push(p.x, p.y, p.z); const v = V(p.x * .6, .1, p.z).normalize(); N.push(v.x, v.y, v.z); C.push(_c.r, _c.g, _c.b); } for (let i = 0; i < n; i++) { const a = b + i, d = a + n + 1; I.push(a, d, a + 1, a + 1, d, d + 1); } }
    this.them('body', P, N, C, I); return (g, truoc) => k => diem(Math.PI / 2 * truoc - k * g * H * truoc, mep(g)); }
  hai(f) { f(-1, 'la', 'll'); f(1, 'ra', 'rl'); return this; }
  // lọn tóc: dải mềm chạy theo các điểm, dẹt, nhọn dần về đuôi. tam: tâm để biết phía nào là mặt ngoài, bong: vị trí vệt sáng dọc lọn, vong: độ cao vệt sáng (để các lọn nối thành một vòng sáng quanh đầu)
  lon(j, D, w, mau, { day = .42, tam = [0, .35, 0], bong = [.3], vong = [], dam = .72, dau = .55, nhon = .55, doan = 14, tron = 0 } = {}) {
    doan = Math.max(5, Math.round(doan * .85));
    const cv = new THREE.CatmullRomCurve3(D.map(p => p.isVector3 ? p : V(...p)), false, 'centripetal'), T0 = V(...tam), K = 6, P = [], Q = [], C = [], I = [], c = new THREE.Color(mau), s = new THREE.Color(sang(mau, .5)), off = j === 'duoi' ? V(...KHOP.duoi.slice(0, 3)) : V(0, 0, 0);
    for (let i = 0; i <= doan; i++) {
      const u = tron ? i < doan ? i / (doan - 1) * .99 : 1 : i / doan, p = cv.getPoint(u), t = cv.getTangent(u), n = p.clone().sub(T0); if (p.y < T0.y - .4) n.y = 0; n.addScaledVector(t, -n.dot(t)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1); n.normalize(); const b = V(0, 0, 0).crossVectors(t, n), W = w / 2 * (u < .25 ? dau + (1 - dau) * Math.sin(u / .25 * Math.PI / 2) : u > nhon ? (tron && u < .995 ? 1 - .25 * ((u - nhon) / (1 - nhon)) ** 2 : Math.cos(kep((u - nhon) / (1 - nhon)) * Math.PI / 2) ** .8) : 1), H = Math.max(.012, W * day);
      let g = 0; for (const q of bong) g = Math.max(g, 1 - Math.abs(u - q) / .085);
      for (const q of vong) g = Math.max(g, 1 - Math.abs(p.y - q) / .1);
      for (let k = 0; k < K; k++) { const a = k / K * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), m = p.clone().addScaledVector(b, x * W).addScaledVector(n, y * H).sub(off), N = b.clone().multiplyScalar(x * H).addScaledVector(n, y * W).normalize(), ra = kep(y * .5 + .5), v = (dam + (1.08 - dam) * ra) * (.8 + .2 * Math.min(1, u * 4)); _c.copy(c).lerp(s, kep(g) * kep(y * 1.4 - .25) * .8).multiplyScalar(v); P.push(m.x, m.y, m.z); Q.push(N.x, N.y, N.z); C.push(_c.r, _c.g, _c.b); }
      if (i) for (let k = 0; k < K; k++) { const a = (i - 1) * K + k, b2 = (i - 1) * K + (k + 1) % K; I.push(a, a + K, b2, b2, a + K, b2 + K); }
    } return this.them(j, P, Q, C, I);
  }
  xong() { return Object.entries(this.L).map(([j, o]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); g.setIndex(o.i); return { j, g }; }); }
}
