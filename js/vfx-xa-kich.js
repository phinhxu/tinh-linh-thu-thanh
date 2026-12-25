// Chiêu của Xạ Kích (id 28). xaKich: đánh thường Hồng Kim Xạ Kích, mốc giây ở XK. vanVu: tuyệt chiêu Vạn Vũ Liên Xạ, mốc giây ở NHIP28 trong js/ult.js.
// Vật thể là lưỡi lông vũ: phiến vàng hình lá như mào của cô, gốc bọc các tua hồng gai nhọn, kéo thành vệt nhạt dần. Vẽ phẳng kiểu hoạt hình, viền hồng đậm, luôn xoay mặt về người xem quanh trục bay.
// Mô phỏng quyết định lúc phóng, bắn vào ai, trúng hay không (sự kiện "phongMui").
import * as THREE from 'three';
import { NHIP28 } from './ult.js';
import { dan } from './vfx-cung-thu.js';
import { V, PI, TAU, rnd, clamp } from './vfx-dia-chan.js';
export const XK = { hinh: .08, ban: .4, trung: .56 };   // lông vũ bắt đầu hình thành, phóng đi, trúng (bằng wind trong js/data.js)
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, ra = x => 1 - (1 - clamp(x)) ** 3, mix = (a, b, k) => a + (b - a) * k;
const DAM = '#c30f62', HONG = '#ff2e90', HONG2 = '#ff85c6', NHAT = '#ffd0ea', VANG = '#ffe11f', VANG2 = '#ffc400', KEM = '#fffa9e', TRANG = '#ffffff';
/* ---- bút vẽ phẳng: gom tam giác có màu và độ trong ---- */
class But { constructor() { this.P = []; this.C = []; this.z = 0; this.c = new THREE.Color(); }
  d(x, y, m, a = 1) { this.P.push(x, y, this.z); this.c.set(m); this.C.push(this.c.r, this.c.g, this.c.b, a); return this; }
  lop() { this.z += .004; return this; }
  // tua: vệt nhọn hai đầu chạy từ (x0,y0) về (x1,y1), phình ở phần đầu, cong nhẹ, nhạt dần về đuôi
  tua(x0, y0, x1, y1, w, m0, m1, a0 = 1, a1 = 0, cong = 0, dinh = .2) { const n = 12, q = []; for (let i = 0; i <= n; i++) { const s = i / n, r = w * (s < dinh ? (s / dinh) ** .8 : (1 - (s - dinh) / (1 - dinh)) ** 1.15); q.push([mix(x0, x1, s), mix(y0, y1, s) + cong * Math.sin(s * PI), r, new THREE.Color(m0).lerp(new THREE.Color(m1), s), mix(a0, a1, clamp((s - .25) / .75) ** 1.2)]); } for (let i = 0; i < n; i++) { const [a, b] = [q[i], q[i + 1]]; for (const [p, e] of [[a, 1], [b, 1], [a, -1], [b, 1], [b, -1], [a, -1]]) this.d(p[0], p[1] + e * p[2], p[3], p[4]); } return this; }
  // lá: phiến nhọn hai đầu, hai nửa hai màu
  la(x0, x1, w, tren, duoi, dinh = .4, no = 0) { const n = 12, r = s => w * (s < dinh ? Math.sin(s / dinh * PI / 2) ** .8 : 1 - ((s - dinh) / (1 - dinh)) ** 1.55); for (let i = 0; i < n; i++) { const s = i / n, t = (i + 1) / n, a = mix(x0, x1, s), b = mix(x0, x1, t); for (const [e, m] of [[1, tren], [-1, duoi]]) { const p = e * (r(s) + (i ? no : 0)), q = e * (r(t) + (i < n - 1 ? no : 0)); this.d(a, 0, m).d(b, 0, m).d(b, q, m).d(a, 0, m).d(b, q, m).d(a, p, m); } } return this; }
  // sao nổ nhiều cánh dài ngắn không đều
  sao(R, k, m, giua = m, a = 1, a2 = a) { const n = R.length; for (let i = 0; i < n; i++) { const g = i / n * TAU, h = (i + 1) / n * TAU; this.d(0, 0, giua, a).d(Math.sin(h) * R[(i + 1) % n] * k, Math.cos(h) * R[(i + 1) % n] * k, m, a2).d(Math.sin(g) * R[i] * k, Math.cos(g) * R[i] * k, m, a2); } return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 4)); return g; } }
/* ---- lưỡi lông vũ: bay về +x, đầu vàng ở x = 1 ---- */
const GAI = [[.4, .165, -.7, .27, .06, .02], [.4, -.165, -.62, -.25, .06, -.02], [.2, .075, -.98, .1, .078, .01], [.17, -.08, -.9, -.09, .078, -.01], [.06, 0, -1.15, 0, .088, 0]];
const VU = (() => { const B = new But(); B.la(-.1, 1.07, .205, DAM, DAM, .36, .012).lop().la(-.08, 1.01, .185, VANG, VANG2, .36).lop().la(.12, .92, .055, KEM, KEM, .4).lop();
  for (const [x0, y0, x1, y1, w, c] of GAI) B.tua(x0 + .05, y0, x1 - .04, y1, w + .022, DAM, DAM, 1, .0, c); B.lop(); for (const [x0, y0, x1, y1, w, c] of GAI) B.tua(x0, y0, x1, y1, w, HONG, HONG2, 1, .1, c); B.lop();
  for (const [x0, y0, x1, y1, w] of GAI) B.tua(x0 - .12, y0 * 1.02, x1 * .8, y1 * .9, w * .36, HONG2, NHAT, .95, 0); return B.geo(); })();
// vệt bay: các tua dài nhạt dần, dài 1 về phía -x
const VET = (() => { const B = new But(); for (const [y, l, w, m] of [[0, 1, .1, HONG2], [.12, .74, .05, HONG], [-.12, .8, .05, HONG], [.055, .9, .035, NHAT], [-.06, .62, .035, KEM], [.2, .5, .022, HONG2], [-.19, .44, .022, HONG2]]) B.tua(.1, y * .7, -l, y, w, m, NHAT, .85, 0, 0, .12).lop(); return B.geo(); })();
// vệt vung cong hình lưỡi liềm
const VUNG = (() => { const B = new But(), n = 22, dai = (w, r0, m0, m1, a0) => { for (let i = 0; i < n; i++) { const q = s => { const g = s * 1.9 - .95, w1 = w * Math.sin(s * PI) ** .8 * (.35 + .65 * s); return [[Math.sin(g) * (r0 + w1), Math.cos(g) * (r0 + w1)], [Math.sin(g) * (r0 - w1), Math.cos(g) * (r0 - w1)], new THREE.Color(m0).lerp(new THREE.Color(m1), s), a0 * s]; }, a = q(i / n), b = q((i + 1) / n); for (const [p, c] of [[a[0], a], [b[0], b], [a[1], a], [b[0], b], [b[1], b], [a[1], a]]) B.d(p[0], p[1], c[2], c[3]); } B.lop(); }; dai(.085, 1, NHAT, HONG, .9); dai(.05, 1.005, NHAT, HONG2, .95); dai(.02, 1.01, KEM, TRANG, 1); return B.geo(); })();
// nổ hình sao: viền hồng đậm, hồng, hồng nhạt, vàng kem, lõi trắng
const NO = [0, 1].map(v => { const B = new But(), dinh = [1, .62, .84, .56, .95, .66, .78, .58, .9, .6, .86, .64], R = Array.from({ length: 24 }, (_, i) => i % 2 ? .36 + .03 * Math.sin(i * 2.7 + v) : dinh[(i / 2 + v * 5) % 12]); B.sao(R.map(r => r * 1.25), 1, HONG2, HONG2, .5, 0).lop(); B.sao(R.map(r => r + .035), 1, DAM).lop(); B.sao(R, .97, HONG).lop(); B.sao(R, .86, HONG2).lop(); B.sao(R, .74, VANG, KEM).lop(); B.sao(R, .6, KEM, TRANG).lop(); B.sao(R, .4, TRANG); return B.geo(); });
// mảnh thoi bay ra
const THOI = (() => { const B = new But(), t = (k, a, b) => B.d(0, k, a).d(-k * .36, 0, a).d(0, 0, a).d(0, 0, b).d(-k * .36, 0, b).d(0, -k, b).d(0, k, b).d(0, 0, b).d(k * .36, 0, b).d(0, 0, a).d(0, -k, a).d(k * .36, 0, a); t(1.2, DAM, DAM); B.lop(); t(1, HONG2, HONG); return B.geo(); })();
const VL = (sau = true) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: sau, side: 2 });
/* ---- đặt hình phẳng ---- */
const _m = new THREE.Matrix4(), _x = V(0, 0, 0), _y = V(0, 0, 0), _n = V(0, 0, 0), _q = new THREE.Quaternion(), UP = V(0, 1, 0);
const veMat = F => _n.set(0, 0, 1).applyQuaternion(F.may?.() || _q.identity());
// trục x theo hướng bay, mặt phẳng hình quay về người xem
const theoHuong = (F, o, h, lac = 0) => { _x.copy(h).normalize(); veMat(F); _n.addScaledVector(_x, -_n.dot(_x)); if (_n.lengthSq() < .001) _n.copy(UP); _n.normalize(); _y.crossVectors(_n, _x); o.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _n)); if (lac) o.rotateX(lac); };
const quayVe = (F, o, g = 0) => { o.quaternion.copy(F.may?.() || _q.identity()); o.rotateZ(g); };
const xep = (F, n) => { F.list[F.list.length - 1].m.renderOrder = n; };
// trúng: sao nổ bung nhanh rồi tắt, mảnh thoi hồng văng ra
function trung(F, p, to = 1) {
  const T = .22 + .07 * to, g = rnd(0, TAU), v = Math.random() < .5 ? 0 : 1; dan(F, NO[v], 1, T, (i, t, o) => { const k = t / T; o.position.copy(p); quayVe(F, o, g + k * .25); o.scale.setScalar(Math.max(.001, .95 * to * (k < .28 ? .35 + .65 * ra(k / .28) : 1 - em((k - .4) / .6)))); }, VL(false)); xep(F, 8);
  const n = Math.round(3 + to * 3), L = Array.from({ length: n }, (_, i) => ({ a: (i + rnd(-.3, .3)) / n * TAU, r: rnd(.95, 1.6) * to, s: rnd(.09, .17) * (.7 + .3 * to) })), T2 = T + .14; dan(F, THOI, n, T2, (i, t, o) => { const l = L[i], k = t / T2; o.position.copy(p); quayVe(F, o, -l.a); o.translateY(l.r * (.25 + .75 * ra(k))); o.rotateZ(k * .8 * (i % 2 ? 1 : -1)); o.scale.setScalar(l.s * Math.min(1, k * 8) * (1 - k * k)); }, VL(false)); xep(F, 9);
}
const dichCua = (F, uid, p) => { const g = F.quai?.(uid)?.g?.position; return g ? V(g.x, g.y + (g.y > 2 ? 1 : 1.1), g.z) : p; };

/* ========== ĐÁNH THƯỜNG: HỒNG KIM XẠ KÍCH ========== */
export function xaKich(F, a, b, u) {
  const D = F.huy28 ||= new Map(), so = D.get(u.uid) || 0, con = () => (D.get(u.uid) || 0) === so, J = F.noi?.(u.uid), tay = V(a.x, a.y, a.z), h = V(0, 0, 0), dau = V(0, 0, 0), s0 = V(0, 0, 0), T = XK.trung - XK.hinh, bay = XK.trung - XK.ban, S = .95; let phong = 0, k = 0;
  // trước lòng bàn tay trái
  const lay = e => { if (J?.rb) { J.rb.updateWorldMatrix(true, false); J.rb.localToWorld(tay.set(0, -.98, 0)); } return tay.addScaledVector(h.copy(e).sub(tay).normalize(), .5); };
  const dat = t0 => { const t = XK.hinh + t0, e = dichCua(F, b.uid, b); if (t < XK.ban) { dau.copy(lay(e)); k = 0; } else { if (!phong++) s0.copy(lay(e)); k = clamp((t - XK.ban) / bay); dau.lerpVectors(s0, e, k); h.copy(e).sub(s0); } h.normalize(); };
  F.wait(XK.hinh, () => { if (!con()) return;
    dan(F, VET, 1, T, (i, t, o) => { dat(t); if (!con() || !k) return; o.position.copy(dau); theoHuong(F, o, h); o.scale.set(Math.max(.01, Math.min(2.9, dau.distanceTo(s0) + .4)), S * 1.15, S); }, VL()); xep(F, 5);
    dan(F, VU, 1, T, (i, t, o) => { if (!con() || k >= 1) return; const m = em(t / (XK.ban - XK.hinh - .08)); o.position.copy(dau); theoHuong(F, o, h, (1 - m) * 5); o.scale.set(S * (.25 + .75 * m) * (1 + .25 * Math.min(1, k * 5)), S * m, S); }, VL()); xep(F, 6); });
  // vệt vung theo cánh tay lúc phóng
  F.wait(XK.ban - .05, () => { if (!con()) return; const p = lay(dichCua(F, b.uid, b)).clone(); dan(F, VUNG, 1, .2, (i, t, o) => { const q = t / .2; o.position.copy(p).addScaledVector(h, -1.0); quayVe(F, o, .9 - 1.3 * q); o.scale.setScalar(1.05 + .15 * q); if (q > .85) o.scale.setScalar(.001); }, VL()); xep(F, 5); });
  F.wait(XK.trung, () => con() && trung(F, dichCua(F, b.uid, b), 1.15));
}

/* ========== TUYỆT CHIÊU: VẠN VŨ LIÊN XẠ ========== */
export function vanVu(F, { u, c }) {
  (F.huy28 ||= new Map()).set(u.uid, (F.huy28.get(u.uid) || 0) + 1);
  const N = NHIP28, n = N.n + 1, y0 = u.y0 || 0, g = V(c.x - u.x, 0, c.z - u.z); if (g.lengthSq() < .01) g.set(0, 0, 1); g.normalize(); const S = V(u.x, y0, u.z), T = N.phong + N.n * N.gian + N.lon + N.bay + .5;
  // quạt xòe sau và trên đầu, mở về phía người xem để luôn thấy trọn. lông vũ lớn ở chính giữa, còn lại phóng xen kẽ trái phải từ ngoài vào
  const m0 = veMat(F).clone().setY(0).normalize(), ngang = V(m0.z, 0, -m0.x);
  const O = Array.from({ length: n }, (_, i) => { const cuoi = i === N.n, b = Math.floor(i / 2), e = i % 2 ? 1 : -1, a = cuoi ? 0 : e * (.26 + (1 - b / (N.n / 2 - 1)) * 1.12), r = cuoi ? 3.05 : 2.75, d = ngang.clone().multiplyScalar(Math.sin(a)).add(V(0, Math.cos(a), 0)); return { cuoi, d, a, p: S.clone().add(V(0, 1.75, 0)).addScaledVector(d, r).addScaledVector(m0, -.25), g0: i / n * TAU * 2, cao: i % 2 ? 1.0 : 2.0, hien: N.hinh + i / N.n * .4, to: cuoi ? 1.5 : .88, t0: -1, s: rnd(0, 6) }; });
  const bang = { O, t: 0 }; (F.mui28 ||= new Map()).set(u.uid, bang); const at = V(0, 0, 0), hg = V(0, 0, 0), v1 = V(0, 0, 0), v2 = V(0, 0, 0), dich0 = V(c.x, 1.2, c.z);
  // vị trí và hướng bay của từng lông vũ ở giây t; trả về phần đường bay đã đi (âm: chưa phóng)
  const viTri = (l, t) => {
    if (l.t0 >= 0) { const k = clamp((t - l.t0) / N.bay), e = l.uid != null ? dichCua(F, l.uid, l.d2) : l.d2, j = 1 - k; v1.copy(l.p).add(e).multiplyScalar(.5).addScaledVector(l.d, l.cuoi ? .3 : 1.0); at.set(0, 0, 0).addScaledVector(l.p, j * j).addScaledVector(v1, 2 * j * k).addScaledVector(e, k * k); hg.copy(v1).sub(l.p).multiplyScalar(j).addScaledVector(v2.copy(e).sub(v1), k); return (t - l.t0) / N.bay; }
    // tích tụ: bay vòng quanh người. triệu hồi: vút lên xếp thành quạt
    const w = em((t - N.du + .38) / .38), q = l.g0 + t * 5.2, r = 2.15 * ra((t - l.hien) / .3); at.set(S.x + Math.sin(q) * r, S.y + l.cao + .28 * Math.sin(q + 1), S.z + Math.cos(q) * r); hg.set(Math.cos(q), .13 * Math.cos(q + 1), -Math.sin(q)); at.lerp(l.p, w); hg.multiplyScalar(1 - w).addScaledVector(l.d, w);
    const ng = em((t - N.huong) / .2); at.addScaledVector(l.d, -.28 * ng + .03 * Math.sin(t * 75 + l.s) * ng + .05 * Math.sin(t * 3 + l.s) * w); if (ng) { v2.copy(bang.nham ? dichCua(F, bang.nham, dich0) : dich0).sub(at).normalize(); hg.normalize().lerp(v2, .28 * ng); } return -1; };
  dan(F, VET, n, T, (i, t, o) => { bang.t = t; const l = O[i]; if (t < l.hien || bang.xong && l.t0 < 0) return; const k = viTri(l, t); if (k >= 1) return; const vong = k < 0 ? em((t - l.hien) / .2) * (1 - em((t - N.du + .25) / .25)) : 0, L = k < 0 ? 1.25 * vong : Math.min(3.1 * l.to, at.distanceTo(l.p) + .5); if (L < .05) return; o.position.copy(at); theoHuong(F, o, hg); o.scale.set(L, l.to * (k < 0 ? .8 : 1.2), 1); }, VL()); xep(F, 5);
  dan(F, VU, n, T, (i, t, o) => { const l = O[i]; if (t < l.hien || bang.xong && l.t0 < 0) return; const k = viTri(l, t); if (k >= 1) return; const m = em((t - l.hien) / .25), z = l.to * m * (k < 0 ? mix(.72, 1, em((t - N.du + .3) / .3)) : 1); o.position.copy(at); theoHuong(F, o, hg); o.scale.set(z * (k > 0 ? 1.25 : 1), z, 1); }, VL()); xep(F, 6);
  // hai dải vung uốn quanh người lúc tích tụ
  F.wait(N.hinh, () => { const T1 = N.du - N.hinh - .1; dan(F, VUNG, 4, T1, (i, t, o) => { const k = t / T1, d = i / 4 * TAU; o.position.set(S.x, S.y + (i % 2 ? 1.1 : 2.1), S.z); o.rotation.set(-PI / 2 + (i % 2 ? .14 : -.14), 0, 0); o.rotateZ(d + t * 5.2); o.scale.setScalar(2.15 * ra(k * 3) * (k > .8 ? 1 - em((k - .8) / .2) : 1) + .001); }, VL()); xep(F, 4); });
}
// mô phỏng báo một lông vũ vừa rời đi: i thứ tự, m mục tiêu, bay tới mất NHIP28.bay giây. Sao nổ lớn dần theo thứ tự, cú cuối lớn nhất
export function phongMui(F, v) {
  const b = F.mui28?.get(v.uid), l = b?.O[v.i]; if (!l) return; if (v.het) { b.xong = 1; return; }
  l.t0 = b.t; l.uid = v.m; l.d2 = V(v.x, v.fly ? 4.6 : 1.2, v.z); b.nham = v.m; F.wait(NHIP28.bay, () => { const p = dichCua(F, v.m, l.d2).clone(); if (!l.cuoi) p.add(V(rnd(-.35, .35), rnd(-.3, .35), rnd(-.2, .2))); trung(F, p, l.cuoi ? 1.95 : .6 + .5 * v.i / NHIP28.n); if (l.cuoi) F.quake?.(.15); });
}
