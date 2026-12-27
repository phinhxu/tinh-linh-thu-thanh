// Chiêu của Khổng Lồ (id 22), tông pha lê xanh ngọc. damDat: Tinh Thể Trồi (đánh thường), pha lê mọc lên lúc CHAM giây. cotDa: Cự Tinh Trụ, mốc giây ở NHIP22 trong js/ult.js.
// haoQuang22, song22: mấy mảnh pha lê nhỏ lượn quanh người và ánh sáng đầu gậy.
import * as THREE from 'three';
import { NHIP22 } from './ult.js';
import { CHAM, GAY22 } from './khong-lo.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, smoke, basic, flat, puff } from './vfx-dia-chan.js';
import { dan, nuong, gop } from './vfx-cung-thu.js';
const NG = '#4fe0e8', SA = '#e2fdff', NHAT = '#b4f3f6', em = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const dac = () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: 2 });
/* ---- pha lê: lăng trụ sáu cạnh thon, đỉnh vát lệch, màu nướng theo mặt (cao 1, gốc ở 0) ---- */
const MAU = ['#0a6f8c', '#2fbccc', '#b9f8fa'];
const tinh = (r, vai = .7, lech = .06, xo = 0) => { const P = [], R = (k, y, b) => { const a = k / 6 * TAU + xo; return [Math.cos(a) * r * b, y, Math.sin(a) * r * b]; }, D = [lech, 1, lech * .6]; for (let k = 0; k < 6; k++) { const a = R(k, 0, .72), b = R(k + 1, 0, .72), c = R(k, vai - (k % 3) * .05, 1), d = R(k + 1, vai - ((k + 1) % 6 % 3) * .05, 1); P.push(...a, ...c, ...b, ...b, ...c, ...d, ...c, ...D, ...d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return nuong(g, MAU, p => ['#f4ffff', Math.max(0, p.y - .6) * .8]); };
const nghieng = (g, k, x, z, rx, rz) => g.scale(k, k, k).rotateX(rx).rotateZ(rz).translate(x, 0, z);
// ba kiểu cụm trụ: một trụ lớn, bốn năm trụ con chĩa ra quanh gốc
const COT = [0, 1, 2].map(v => { const l = [tinh(.3, .74, .05, v)]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + v * 1.1, k = .34 + .16 * ((i * 7 + v * 3) % 4) / 3; l.push(nghieng(tinh(.3, .66, .07, i), k, Math.cos(a) * .3, Math.sin(a) * .3, Math.sin(a) * .5, -Math.cos(a) * .5)); } return gop(l); });
const MANH = nuong(new THREE.OctahedronGeometry(1).scale(.42, 1, .42), MAU);
/* ---- hoa văn mặt đất ---- */
const nut = paint(512, (x, h) => { let q = 83; const R = () => (q = q * 16807 % 2147483647) / 2147483647; radial(x, h, [[0, 'rgba(16,86,104,.8)'], [.45, 'rgba(34,122,138,.45)'], [1, 'rgba(60,160,170,0)']]); const E = []; for (let i = 0; i < 12; i++) { let a = i / 12 * TAU + R() * .3, r = h * .08; const p = [[h + Math.cos(a) * r, h + Math.sin(a) * r]], end = h * (.6 + R() * .34); while (r < end) { r += h * (.08 + R() * .07); a += (R() - .5) * .5; p.push([h + Math.cos(a) * r, h + Math.sin(a) * r]); } E.push(p); }
  for (const [c, w] of [['#0c4353', 18], ['#3fd6e2', 9], ['#efffff', 3.4]]) for (const p of E) for (let i = 1; i < p.length; i++) { x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = Math.max(.6, w * (1 - i / p.length)); x.beginPath(); x.moveTo(...p[i - 1]); x.lineTo(...p[i]); x.stroke(); } });
const song = paint(256, (x, h) => { const g = x.createRadialGradient(h, h, h * .55, h, h, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.72, 'rgba(80,220,232,.55)'); g.addColorStop(.88, 'rgba(240,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); });
// vòng phép dưới chân lúc cắm gậy: hai vòng mảnh, sáu thoi, lục giác
const VP = paint(512, (x, h) => { x.strokeStyle = 'rgba(224,255,255,.95)'; for (const [r, w] of [[.94, 7], [.86, 2.5], [.5, 3.5]]) { x.lineWidth = w; x.beginPath(); x.arc(h, h, h * r, 0, TAU); x.stroke(); } x.lineWidth = 3; x.strokeStyle = 'rgba(110,232,240,.95)'; for (const o of [0, PI / 6]) { x.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * TAU + o; x.lineTo(h + Math.cos(a) * h * .86, h + Math.sin(a) * h * .86); } x.stroke(); } x.fillStyle = '#eaffff'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, X = h + Math.cos(a) * h * .68, Y = h + Math.sin(a) * h * .68; x.save(); x.translate(X, Y); x.rotate(a + PI / 2); x.beginPath(); x.moveTo(0, -30); x.lineTo(11, 0); x.lineTo(0, 30); x.lineTo(-11, 0); x.fill(); x.restore(); } });
const manh = (F, p, n, r, len, s, T = .8) => { const L = Array.from({ length: n }, (_, i) => ({ q: (i + rnd(-.4, .4)) / n * TAU, v: rnd(.5, 1) * r, u: rnd(.7, 1.15) * len, z: s * rnd(.55, 1.3), w: rnd(3, 9) })); dan(F, MANH, n, T, (i, t, o) => { const l = L[i], k = t / T; o.position.set(p.x + Math.cos(l.q) * l.v * (.35 + k), Math.max(-l.z * k, (p.y || 0) + l.u * t * 2 - 15 * t * t + .1), p.z + Math.sin(l.q) * l.v * (.35 + k)); o.rotation.set(t * l.w, l.q, t * l.w * .6); o.scale.setScalar(l.z * Math.min(1, (1 - k) * 3)); }, dac()); };
const suong = (F, p, n, r, T = .8) => { for (let i = 0; i < n; i++) { const q = i / n * TAU + rnd(-.3, .3); puff(F, V(p.x, .5, p.z), smoke, i % 2 ? '#e6fbff' : '#a9dfe8', T * rnd(.85, 1.15), 0, (o, k) => { const d = r * (.5 + .7 * ease(k)); o.position.set(p.x + Math.cos(q) * d, .4 + k * .8, p.z + Math.sin(q) * d); return [r * (.45 + .5 * ease(k)), .5 * Math.min(1, k * 7) * (1 - k)]; }); } };
const dauGay = (F, u, y = 3.6) => { const J = F.noi?.(u.uid), p = V(u.x, y, u.z); return () => { if (J?.gay) { J.gay.updateWorldMatrix(true, false); J.gay.localToWorld(p.set(...GAY22)); } return p; }; };
// một cụm pha lê: vọt lên quá tay rồi lắng lại, đứng yên, cuối cùng rút sáng đi. cao, rong: cỡ thật
const moc = (F, e, kieu, cao, rong, T, xoay, tat = .16) => dan(F, COT[kieu], 1, T, (i, t, o) => { const up = t < .13 ? ease(t / .13) * 1.12 : 1 + .12 * Math.exp(-(t - .13) * 14) * Math.cos((t - .13) * 30), h = clamp((T - t) / tat); o.position.set(e.x, -.08, e.z); o.rotation.set(Math.sin(xoay * 2.1) * .07, xoay, Math.cos(xoay * 1.7) * .07); o.scale.set(rong * (.4 + .6 * h) * Math.min(1, t * 14), Math.max(.01, cao * up * h), rong * (.4 + .6 * h) * Math.min(1, t * 14)); }, dac());

/* ---- phần sống trên người: sáu mảnh pha lê lượn chậm, ánh sáng ở đầu gậy ---- */
export function haoQuang22(J) {
  J.sang22 = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: '#7ff0f6', transparent: true, depthWrite: false, opacity: .4 })); J.sang22.position.set(...GAY22); J.sang22.raycast = () => {}; J.gay.add(J.sang22);
  // sương lạnh mờ quanh gấu váy, vài đốm sáng nhỏ bay lên
  const sp = (c, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: c, transparent: true, depthWrite: false, opacity: o })); m.raycast = () => {}; J.body.add(m); return m; }; J.su22 = Array.from({ length: 5 }, () => sp('#9fe9f2', .3)); J.dom22 = Array.from({ length: 7 }, () => sp('#c9fbff', .9));
  const M = new THREE.MeshBasicMaterial({ vertexColors: true }); J.pl22 = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(MANH, M); m.raycast = () => {}; J.body.add(m); return m; });
}
export function song22(J, t) {
  if (!J.pl22) return; J.sang22.scale.setScalar(.95 + .1 * Math.sin(t * 2.2)); J.sang22.material.opacity = .4 + .1 * Math.sin(t * 2.2);
  J.su22.forEach((m, i) => { const q = i / 5 * TAU + t * .25, r = .55; m.position.set(Math.cos(q) * r, .5 + .06 * Math.sin(t + i * 2), Math.sin(q) * r); m.scale.set(1.25, .62, 1); m.material.opacity = .24 + .08 * Math.sin(t * 1.3 + i * 1.9); });
  J.dom22.forEach((m, i) => { const k = (t * .22 + i * .618) % 1, q = i * 2.4 + k * 1.2; m.position.set(Math.cos(q) * (.95 - .2 * k), .3 + k * 2.6, Math.sin(q) * (.95 - .2 * k)); m.scale.setScalar(.13 * Math.sin(k * PI) + .001); });
  J.pl22.forEach((m, i) => { const q = i / 7 * TAU + t * .35, r = 1.15 + .12 * Math.sin(t * .7 + i * 2); m.position.set(Math.cos(q) * r, .5 + (i * .618 % 1) * 1.5 + .12 * Math.sin(t * 1.2 + i * 1.7), Math.sin(q) * r); m.rotation.set(.3 * Math.sin(t + i), t * .8 + i, .25); m.scale.setScalar(.085 + .035 * (i % 3)); });
}

/* ========== ĐÁNH THƯỜNG: TINH THỂ TRỒI ========== */
export function damDat(F, a, b, r, u) {
  const e = V(b.x, 0, b.z), dau = dauGay(F, u);
  /* đầu gậy gom sáng, dưới chân quái hiện vòng báo */
  puff(F, dau().clone(), soft, NG, CHAM, 7, (o, k) => { o.position.copy(dau()); return [.8 + 1.1 * em(k), .8 * Math.min(1, k * 4)]; }); flat(F, e, VP, r * .8, CHAM + .25, .19, 2, k => [.5 + .5 * ease(clamp(k * 2.4)), Math.min(1, k * 5) * Math.min(1, (1 - k) * 4)]);
  F.wait(CHAM - .12, () => { const s = dau().clone(); F.ribbon(.12, .3, NG, .16, k => s.clone().lerp(V(e.x, .3, e.z), k), .75, 12, true); });
  /* pha lê khổng lồ đâm lên, nứt đất, bắn mảnh */
  F.wait(CHAM, () => { F.quake?.(.3); moc(F, e, u.uid % 3, 4.4, r * .66, .72, rnd(0, TAU)); flat(F, e, nut, r * 1.1, .95, .17, 1, k => [.35 + .65 * ease(clamp(k * 8)), Math.min(1, (1 - k) * 2)]);
    puff(F, V(e.x, 1.1, e.z), soft, NHAT, .28, 7, (o, k) => [r * (1.2 + .7 * k), .8 * (1 - k)]); flat(F, e, song, r * 1.3, .45, .22, 3, k => [.2 + .8 * ease(k), .9 * (1 - k)]); manh(F, e, 10, r * .8, 3.2, .2); suong(F, e, 5, r * .8); F.wait(.58, () => manh(F, V(e.x, 1.2, e.z), 7, 1.2, 1.4, .16, .5)); });
}

// đường địa mạch chạy trên mặt đất theo dãy điểm P, mở dần trong mo giây
function mach(F, P, T, mo) {
  const N = P.length, lech = P.map((_, i) => (i % 2 ? 1 : -1) * rnd(.08, .3)); [['#0f6a80', 1.5, .2, 1], [NG, .85, .24, 2], [SA, .3, .27, 3]].forEach(([color, w, y, o]) => { const A = []; for (let i = 1; i < N; i++) { const p = P[i - 1], q = P[i], l = Math.hypot(q.x - p.x, q.z - p.z) || 1, nx = -(q.z - p.z) / l, nz = (q.x - p.x) / l, W = j => w * (.35 + .65 * Math.sin(clamp(j / (N - 1) * 1.02 + .04) * PI) ** .5) * .5, a = W(i - 1), b = W(i), u = lech[i - 1], v = lech[i]; const p0 = [p.x + nx * (u + a), y, p.z + nz * (u + a)], p1 = [p.x + nx * (u - a), y, p.z + nz * (u - a)], q0 = [q.x + nx * (v + b), y, q.z + nz * (v + b)], q1 = [q.x + nx * (v - b), y, q.z + nz * (v - b)]; A.push(...p0, ...p1, ...q0, ...p1, ...q1, ...q0); if (i % 3 === 0 && w < 1) for (const e of [-1, 1]) { const L2 = rnd(1.6, 3), dx = nx * e, dz = nz * e, tx = (q.x - p.x) / l, tz = (q.z - p.z) / l, m = [p.x + dx * L2 + tx * rnd(-.6, .9), y, p.z + dz * L2 + tz * rnd(-.6, .9)], k = w * .32; A.push(p.x + tx * k, y, p.z + tz * k, p.x - tx * k, y, p.z - tz * k, ...m); while (A.length % 18) A.push(...m); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); const m = new THREE.Mesh(g, basic({ color })); m.frustumCulled = false; m.renderOrder = o; const n = A.length / 18; F.own(m, T, (q, k) => { g.setDrawRange(0, Math.floor(n * clamp(k * T / mo)) * 6); q.material.opacity = Math.min(1, (1 - k) * 5) * (o > 1 ? .85 + .15 * Math.sin(k * 40) : .8); }); });
}
/* ========== TUYỆT CHIÊU: CỰ TINH TRỤ ========== */
export function cotDa(F, { u, pts, dai }) {   // pts: chân từng trụ, dai: điểm dày dọc đường quái đi
  const N = NHIP22, n = pts.length, TAN = N.cot + (n - 1) * N.gian + N.cuoi + .5, P = dai.map(p => V(p.x, 0, p.z)), g = V(u.x, 0, u.z), dau = dauGay(F, u);
  /* 1. giơ gậy gom sáng, cắm xuống đất: vòng phép mở dưới chân */
  puff(F, dau().clone(), soft, NG, TAN, 7, (o, k) => { const t = k * TAN; o.position.copy(dau()); return [1 + 1.4 * em(t / N.dap) + .25 * Math.sin(t * 14), .75 * Math.min(1, t * 5) * Math.min(1, (1 - k) * 6)]; }); { const L = Array.from({ length: 12 }, (_, i) => i * 2.4); dan(F, MANH, 12, N.dap, (i, t, o) => { const k = clamp(t / N.dap * 1.4 - i * .03), q = L[i] + t * 4, r = 1.8 * (1 - em(k)); o.position.copy(dau()).add(V(Math.cos(q) * r, Math.sin(i * 1.7) * r * .7, Math.sin(q) * r)); o.rotation.set(0, q, .4); o.scale.setScalar(.11 * Math.min(1, k * 6) * (1 - em((k - .85) / .15)) + .001); }, dac()); }
  F.wait(N.dap, () => { F.quake?.(.6); const T = TAN - N.dap + .2; flat(F, g, VP, 3, T, .19, 2, k => [ease(clamp(k * T / .3)), Math.min(1, (1 - k) * 5)]); { const l = F.list[F.list.length - 1], f = l.f, r0 = l.m.rotation.y; l.f = (k, dt) => { f(k, dt); l.m.rotation.y = r0 + k * 1.8; }; } flat(F, g, song, 4, .5, .22, 3, k => [.2 + .8 * ease(k), .9 * (1 - k)]); suong(F, g, 5, 1.6); manh(F, g, 8, 1.7, 2.6, .16); });
  /* 2. mạch sáng chạy từ chỗ cắm gậy tới đường rồi men theo hướng quái đi */
  F.wait(N.mach, () => { const e = P[0], K = Math.max(3, Math.round(g.distanceTo(e) / .7)); mach(F, Array.from({ length: K + 1 }, (_, i) => g.clone().lerp(e, i / K)), TAN - N.mach, .22); F.wait(.16, () => mach(F, P, TAN - N.mach + .1, N.cot - N.mach - .16 + n * N.gian * .8)); });
  /* 3. chín trụ pha lê mọc dọc đường, trụ sau lớn hơn trụ trước, trụ cuối khổng lồ */
  pts.forEach((p, i) => { const last = i === n - 1, t0 = N.cot + i * N.gian + (last ? N.cuoi : 0), h = last ? 11 : 2.6 + i * .52, w = last ? 5.6 : 1.6 + i * .17, r = last ? N.rCuoi : N.r, e = V(p.x, 0, p.z), vo = TAN + i * .035;
    F.wait(t0, () => { F.quake?.(last ? 1.2 : .26); moc(F, e, i % 3, h, w, vo - t0 + .1, i * 1.7, .1); flat(F, e, nut, r * (last ? 1.1 : .95), vo - t0 + .3, .18, 1, k => [.4 + .6 * ease(clamp(k * 9)), Math.min(1, (1 - k) * 4)]); manh(F, e, last ? 22 : 6, r * .75, last ? 5.6 : 3.4, last ? .42 : .22, last ? 1.1 : .7); suong(F, e, last ? 9 : 3, r * .8, last ? 1.1 : .7); puff(F, V(e.x, h * .45, e.z), soft, NHAT, .32, 6, (o, k) => [w * (1.2 + k), .6 * (1 - k)]);
      if (last) { puff(F, V(e.x, 2, e.z), soft, SA, .4, 9, (o, k) => [r * (1.6 + k), .85 * (1 - k)]); [[0, 2.2, .75], [.12, 1.8, .7], [.26, 1.4, .6]].forEach(([d, s, q]) => F.wait(d, () => flat(F, e, song, r * s, q, .25, 4, k => [.12 + .88 * ease(k), .95 * (1 - k)]))); for (let j = 0; j < 10; j++) { const q = j / 10 * TAU; F.ribbon(.45, .55, j % 2 ? SA : NG, .3, k => V(e.x + Math.cos(q) * r * 1.2 * ease(k), .5 + Math.sin(k * PI) * 2.8, e.z + Math.sin(q) * r * 1.2 * ease(k)), .85, 14, true); } } });
    /* 4. trụ vỡ thành mảnh pha lê lấp lánh */
    F.wait(vo, () => { const c = last ? 26 : 9, L = Array.from({ length: c }, (_, j) => ({ y: h * (j + .4) / c * .9, q: rnd(0, TAU), v: rnd(.6, 2.4), z: (last ? .42 : .24) * rnd(.6, 1.3), w: rnd(2, 7) })), T = last ? 1.3 : .8; dan(F, MANH, c, T, (j, t, o) => { const l = L[j], k = t / T; o.position.set(e.x + Math.cos(l.q) * (w * .16 + l.v * t), Math.max(.05, l.y + 1.6 * t - 7 * t * t), e.z + Math.sin(l.q) * (w * .16 + l.v * t)); o.rotation.set(t * l.w, l.q, t * l.w); o.scale.setScalar(l.z * Math.min(1, (1 - k) * 2.4)); }, dac()); puff(F, V(e.x, h * .4, e.z), soft, NHAT, .3, 6, (o, k) => [w * (1 + .6 * k), .5 * (1 - k)]); });
  });
}
