// Chiêu của Mộng Linh (id 15). mongQuang: đánh thường Mộng Quang, mốc giây ở MONGQ. mienCa: tuyệt chiêu Vĩnh Dạ Miên Ca, mốc giây ở NHIP15 trong js/ult.js.
// nguGat: trăng và sao lơ lửng trên đầu từng con quái đang ngủ (sự kiện "ngu" từ mô phỏng gửi danh sách quái và số giây).
import * as THREE from 'three';
import { NHIP15 } from './ult.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, flat, puff } from './vfx-dia-chan.js';
import { dan, long, nuong, gop } from './vfx-cung-thu.js';
import { song, khoi, CS, mau } from './vfx-ac-mong.js';
import { SAO } from './vfx-bui-tien.js';
export const MONGQ = { hien: .05, bay: .22, trung: .4 };   // cầu hiện trước lòng bàn tay, rời tay, trúng đích (bằng wind trong js/data.js)
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, LAV = '#8cc4f6', NHAT = '#d2ebff', XANH = '#5f9fe8', NGA = '#ffffff', VANG = '#ffdf6b', TRANG = '#fff7da', mat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .96, side: 2 });
// trăng lưỡi liềm dày, mở về bên phải
const LIEM = (() => { const s = new THREE.Shape(); s.absarc(0, 0, 1, .75, TAU - .75, false); s.absarc(.46, 0, .74, TAU - 1.16, 1.16, true); return new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -.08); })();
/* ---- hình khối: sao giấc mơ năm cánh gồ giữa, cụm mây bông, lông vũ trắng xanh ---- */
const SAO5 = (() => { const P = [], D = Array.from({ length: 10 }, (_, i) => [Math.sin(i / 10 * TAU) * (i % 2 ? .52 : 1), Math.cos(i / 10 * TAU) * (i % 2 ? .52 : 1)]); for (const z of [.4, -.4]) for (let i = 0; i < 10; i++) { const p = D[i], q = D[(i + 1) % 10]; z > 0 ? P.push(0, 0, z, ...q, 0, ...p, 0) : P.push(0, 0, z, ...p, 0, ...q, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return nuong(g, ['#6fb4f4', '#c9e8ff', '#ffffff']); })();
const LONGX = long(1, .2, .24, 7, ['#8fbdf0', '#d9ebff', '#ffffff'], '#9fd4ff');
const MAY = gop([[0, .05, 0, .5], [.46, -.06, .06, .36], [-.48, -.05, .02, .38], [.2, .24, -.05, .34], [-.2, .2, .1, .32], [.78, -.14, 0, .22], [-.8, -.14, .02, .23]].map(([x, y, z, r]) => nuong(new THREE.SphereGeometry(r, 12, 9).scale(1, .82, 1).translate(x, y, z), ['#8db8ec', '#dcebff', '#ffffff'])));
const dac = () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: 2 });
const longRoi = (F, p, n, r, T, s) => { const L = Array.from({ length: n }, (_, i) => ({ q: i * 2.4, v: rnd(.5, 1), h: rnd(.4, 1.1), f: rnd(0, TAU), s: s * rnd(.75, 1.2) })); dan(F, LONGX, n, T, (i, t, o) => { const l = L[i], k = t / T, e = ease(clamp(k * 2)); o.position.set(p.x + Math.cos(l.q) * r * l.v * e + Math.sin(t * 3 + l.f) * .2 * k, Math.max(.1, p.y + l.h * Math.sin(Math.min(1, k * 2) * PI / 2) - 1.9 * k * k), p.z + Math.sin(l.q) * r * l.v * e); o.rotation.set(1.1 + .5 * Math.sin(t * 3 + l.f), l.q + t, .8 * Math.cos(t * 3 + l.f)); o.scale.setScalar(l.s * Math.min(1, k * 8) * Math.min(1, (1 - k) * 3)); }, dac()); };
/* ---- vỏ sáng trong quanh ngôi sao, sương xoáy nhẹ ---- */
const cau = () => khoi(new THREE.SphereGeometry(1, 22, 16), `varying vec3 n, p; void main(){ float d = abs(n.z), f = pow(1. - d, 2.), m = nhieu(vec2(atan(p.z,p.x)*1.6 + t*2., p.y*2.4 - t*1.4)); vec3 c = mix(${mau(XANH)}, ${mau(NHAT)}, m); c = mix(c, ${mau(NGA)}, f*.75 + smoothstep(.93,1.,dot(n, normalize(vec3(-.4,.6,.7))))); gl_FragColor = vec4(c, a*(.1 + .12*m + .6*f));${CS}}`, 'varying vec3 n, p; void main(){ n = normalize(normalMatrix*normal); p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', {}, { side: 0 });
// sao nhỏ bung nhẹ rồi trôi lên, hai màu
const saoRoi = (F, p, r, n, T, s) => { for (const [c, k] of [[LAV, 0], [NGA, 1]]) { const L = Array.from({ length: n }, (_, i) => { const y = 1 - (i + .5) / n * 2, a = i * 2.4 + k * 1.2, q = Math.sqrt(1 - y * y); return { x: Math.cos(a) * q, y, z: Math.sin(a) * q, v: rnd(.6, 1.05), s: s * rnd(.7, 1.2), w: rnd(-4, 4) }; }); dan(F, SAO, n, T, (i, t, o) => { const l = L[i], g = t / T, d = r * l.v * ease(g); o.position.set(p.x + l.x * d, Math.max(.15, p.y + l.y * d + g * .45), p.z + l.z * d); o.rotation.set(.2, l.w * t, l.w * t * .6); o.scale.setScalar(l.s * Math.min(1, (1 - g) * 1.8)); }, mat(c)); } };

/* ========== ĐÁNH THƯỜNG: MỘNG QUANG ========== */
export function mongQuang(F, a, b, u, to) {
  const J = F.noi?.(u.uid), Q = MONGQ, S = a.clone(), D = b.clone(), P = V(0, 0, 0), T = Q.trung - Q.hien, tay = () => J?.rb ? (J.rb.updateWorldMatrix(true, false), J.rb.localToWorld(S.set(0, -.55, .06))) : S, dich = () => { const e = to.uid != null && F.quai?.(to.uid); return e ? D.set(e.g.position.x, e.g.position.y + .6 * e.g.scale.x, e.g.position.z) : D; }, cho = t => t < Q.bay ? P.copy(tay()) : P.lerpVectors(S, dich(), (t - Q.bay) / (Q.trung - Q.bay)), lon = t => .34 * em((t - Q.hien) / .13);
  F.wait(Q.hien, () => { song(F, cau(), T, 7, (m, k) => { const t = Q.hien + k * T; m.position.copy(cho(t)); m.scale.setScalar(lon(t) * 1.3 + .001); }); dan(F, SAO5, 1, T, (i, t, o) => { const s = Q.hien + t; o.position.copy(cho(s)); o.rotation.set(.15, s * 7, .3 + s * 2.4); o.scale.setScalar(lon(s) * 1.15 + .001); }, dac()); dan(F, SAO, 4, T, (i, t, o) => { const s = Q.hien + t, r = lon(s) * .5, g = i / 4 * TAU + s * 9; o.position.copy(cho(s)).add(V(Math.cos(g) * r, Math.sin(g * 1.4 + i) * r * .8, Math.sin(g) * r)); o.rotation.set(0, g, .3); o.scale.setScalar(lon(s) * .24); }, mat(VANG)); puff(F, S, soft, LAV, T, 5, (o, k) => { const t = Q.hien + k * T; o.position.copy(cho(t)); return [lon(t) * 4.6, .5]; }); });
  F.wait(Q.bay, () => { const s = tay().clone(), L = Q.trung - Q.bay; F.ribbon(L, .44, XANH, .18, k => s.clone().lerp(dich(), k), .45, 10); F.ribbon(L, .17, NHAT, .14, k => s.clone().lerp(dich(), k), .9, 10); });
  F.wait(Q.trung, () => { const p = dich().clone(); puff(F, p, soft, NHAT, .3, 6, (o, k) => [1.7 + k, .65 * (1 - k)]); saoRoi(F, p, 1.15, 6, .7, .15); longRoi(F, p, 6, 1.3, .95, .55); });
}

/* ========== TUYỆT CHIÊU: VĨNH DẠ MIÊN CA ========== */
// một làn sóng duy nhất nằm sát đất: gợn xanh trời mềm, mép sáng
const GON = paint(512, (x, h) => radial(x, h, [[0, 'rgba(140,196,246,0)'], [.52, 'rgba(140,196,246,0)'], [.74, 'rgba(96,164,236,.3)'], [.88, 'rgba(120,186,246,.66)'], [.935, 'rgba(236,248,255,.9)'], [.96, 'rgba(176,216,252,.45)'], [1, 'rgba(140,196,246,0)']]));
const LAN = new THREE.CylinderGeometry(1, 1, 1, 72, 1, true).translate(0, .5, 0);
export function mienCa(F, { u, R }) {
  const N = NHIP15, S = V(u.x, u.y0 || 0, u.z), J = F.noi?.(u.uid), dau = V(S.x, S.y + 3.9, S.z), H = () => J?.head ? (J.head.updateWorldMatrix(true, false), J.head.localToWorld(dau.set(0, 2.6, 0))) : dau;
  // vòng trăng lưỡi liềm trên đầu, hai ngôi sao nhỏ nằm trong lòng trăng
  F.wait(N.trang, () => { const T = N.het - N.trang, hien = t => ease(clamp(t / .35)) * (1 - em((t - T + .3) / .3)); dan(F, LIEM, 1, T, (i, t, o) => { o.position.copy(H()); o.rotation.set(0, Math.sin(t * 2) * .35, .5 + Math.sin(t * 1.7) * .08); o.scale.setScalar(.62 * hien(t)); }, mat(TRANG)); dan(F, SAO, 2, T, (i, t, o) => { o.position.copy(H()).add(V((i ? .42 : .16), i ? .26 : -.06 + Math.sin(t * 5) * .04, 0)); o.rotation.set(0, t * 2.4, 0); o.scale.setScalar((i ? .13 : .19) * hien(t)); }, mat(VANG)); puff(F, dau, soft, TRANG, T, 4, (o, k) => { o.position.copy(H()); return [2.6, .42 * hien(k * T)]; }); });
  // tầng mây đỡ dưới chân
  F.wait(N.sao, () => { const T = N.het - N.sao; dan(F, MAY, 7, T, (i, t, o) => { const a = i / 7 * TAU + t * .5, q = em(t / .35) * (1 - em((t - T + .4) / .4)); o.position.set(S.x + Math.cos(a) * 1.05, S.y + .28 + .06 * Math.sin(t * 3 + i), S.z + Math.sin(a) * 1.05); o.rotation.set(0, PI / 2 - a, 0); o.scale.setScalar((.62 + .1 * (i % 2)) * q + .001); }, dac()); });
  // sao xanh xoay chậm quanh người
  F.wait(N.sao, () => { const T = N.het - N.sao; dan(F, SAO, 7, T, (i, t, o) => { const a = i / 7 * TAU + t * 1.5, q = Math.min(1, t * 4) * Math.min(1, (T - t) * 4); o.position.set(S.x + Math.cos(a) * 1.35, S.y + 1.3 + Math.sin(i * 2.1 + t * 2) * .75, S.z + Math.sin(a) * 1.35); o.rotation.set(0, a, .2); o.scale.setScalar(.16 * q); }, mat(LAV)); });
  F.wait(N.song, () => { const T = N.lan + .4, r = k => Math.max(.03, 1 - (1 - clamp(k * T / N.lan)) ** 1.6), mo = k => 1 - em((k * T - N.lan * .75) / (T - N.lan * .75)); flat(F, V(S.x, 0, S.z), GON, R / .935, T, .17, 2, k => [r(k), Math.min(1, k * 10) * mo(k)]);
    song(F, khoi(LAN.clone(), `varying vec2 q; void main(){ float n = nhieu(vec2(q.x*46., q.y*2. - t*1.6)); vec3 c = mix(${mau(LAV)}, ${mau(NGA)}, n*.6); gl_FragColor = vec4(c, a*pow(1. - q.y, 1.6)*(.25 + .5*n));${CS}}`, 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }'), T, 4, (m, k, w) => { const z = R * r(k); m.position.set(S.x, .1, S.z); m.scale.set(z, 1.1, z); w.a.value = .6 * mo(k); });
    // mây bông cuộn theo đầu sóng, lông vũ bay lên từ chỗ đứng
    dan(F, MAY, 18, T, (i, t, o) => { const k = t / T, a = i / 18 * TAU + (i % 2) * .06, z = R * r(k) * (.93 - .05 * (i % 2)); o.position.set(S.x + Math.cos(a) * z, .34 + .12 * Math.sin(i * 2 + t * 7), S.z + Math.sin(a) * z); o.rotation.set(0, PI / 2 - a, 0); o.scale.setScalar((.55 + .3 * (i % 3) / 2) * Math.min(1, k * 6) * (1 - em((k - .62) / .38)) + .001); }, dac()); longRoi(F, V(S.x, S.y + 1.6, S.z), 12, 2.6, 1.5, .8);
    dan(F, SAO, 16, T, (i, t, o) => { const k = t / T, a = i / 16 * TAU + .2, z = R * r(k) * .97; o.position.set(S.x + Math.cos(a) * z, .55 + Math.sin(i * 1.7 + t * 6) * .25, S.z + Math.sin(a) * z); o.rotation.set(0, t * 5 + i, 0); o.scale.setScalar(.2 * mo(k) * Math.min(1, k * 8)); }, mat(NHAT)); });
}

/* ========== KÝ HIỆU NGỦ TRÊN ĐẦU QUÁI ========== */
// ai: [[uid, số giây]]
export function nguGat(F, { ai }) {
  if (!ai.length) return; const T = Math.max(...ai.map(q => q[1])), P = ai.map(([, l]) => ({ p: V(0, 0, 0), s: 1, l, co: false })), xem = t => ai.forEach(([uid], i) => { const e = F.quai?.(uid), o = P[i]; o.co = !!e && t < o.l && e.ngu !== 0; if (o.co) { o.s = Math.min(2.4, e.g.scale.x); o.p.set(e.g.position.x, e.g.position.y + 1.5 * e.g.scale.x + .35, e.g.position.z); } }), q = (o, t) => o.co ? ease(clamp(t / .3)) * (1 - em((t - o.l + .3) / .3)) : 0;
  dan(F, LIEM, ai.length, T, (i, t, o) => { if (!i) xem(t); const e = P[i]; o.position.copy(e.p); o.position.y += Math.sin(t * 2 + i) * .1; o.rotation.set(0, Math.sin(t * 1.2 + i) * .5, .5); o.scale.setScalar(.3 * e.s * q(e, t)); }, mat(TRANG));
  dan(F, MAY, ai.length, T, (i, t, o) => { const e = P[i]; o.position.copy(e.p); o.position.y += Math.sin(t * 2 + i) * .1 - .3 * e.s; o.rotation.set(0, 0, 0); o.scale.setScalar(.36 * e.s * q(e, t) + .001); }, dac());
  dan(F, SAO, ai.length * 3, T, (i, t, o) => { const e = P[Math.floor(i / 3)], a = i % 3 / 3 * TAU + t * 1.6; o.position.copy(e.p).add(V(Math.cos(a) * .56 * e.s, .05 + Math.sin(t * 3 + i) * .08, Math.sin(a) * .56 * e.s)); o.rotation.set(0, t * 2 + i, 0); o.scale.setScalar(.13 * e.s * q(e, t)); }, mat(VANG));
}
