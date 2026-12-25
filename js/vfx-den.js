// Chiêu của Đom Đóm (id 13): Lồng Đèn Phú Quý, mốc giây ở NHIP13 trong js/ult.js. denPhuQuy: mở đèn, phát tài lộc. niuChan: ánh sáng níu chân quái.
// treo13: giữ đèn treo thẳng. ult13: động tác.
import { DUOI } from './duoi.js';
import * as THREE from 'three';
import { NHIP13 } from './ult.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, flat, puff } from './vfx-dia-chan.js';
import { dan } from './vfx-cung-thu.js';
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, KEM = '#fff6c8', VA = '#ffd23e', CAM = '#ffb11e', dai = (F, T, w, c, life, path, op, n) => F.ribbon(T, w * 1.25, c, life, path, op, n, true);

const qa = new THREE.Quaternion();
export function treo13(J, lac = 0) { J.den.quaternion.copy(J.body.quaternion).multiply(J.ra.quaternion).invert(); if (lac) J.den.quaternion.multiply(qa.setFromAxisAngle(V(0, 0, 1), lac)); J.nap.rotation.z = 0; }
export function ult13(J, t) {
  const N = NHIP13; if (t > N.het) { J.ra.position.y = 3.42 * .92; return false; } const ve = 1 - em((t - N.het + .5) / .45), nang = em((t - N.nang) / .5) * ve, soi = em((t - N.soi) / .28) * ve, mo = em((t - N.mo) / .22) * (1 - em((t - N.het + .6) / .3)), vui = Math.sin(clamp((t - N.xu) / (N.nhan - N.xu)) * PI);
  J.body.position.y += .05 * nang + Math.abs(Math.sin(t * 9)) * .14 * vui; J.body.rotation.set((-.05 * nang + .16 * soi), 0, Math.sin(t * 9) * .06 * vui);
  J.ra.rotation.set(mix(mix(J.ra.rotation.x, -2.75, nang), -1.5, soi), 0, mix(mix(J.ra.rotation.z, .62, nang), .1, soi)); J.ra.position.y = 3.42 * .92 + .45 * nang * (1 - soi); J.la.rotation.set(mix(J.la.rotation.x, -.5 - .5 * vui, nang), 0, mix(J.la.rotation.z, -1.15 - .35 * vui, nang)); J.head.rotation.set(-.16 * nang * (1 - soi), J.head.rotation.y * (1 - nang), Math.sin(t * 9) * .07 * vui);
  treo13(J, Math.sin(t * 7) * .1 * nang); J.nap.rotation.z = 2.0 * mo; return true;
}

/* ---- đom đóm: đốm sáng lõi trắng vàng, quầng cam. Cả bầy vẽ trong một lượt ---- */
const DOM = paint(64, (x, h) => radial(x, h, [[0, '#ffffff'], [.16, '#fffbd8'], [.3, 'rgba(255,214,70,.95)'], [.55, 'rgba(255,168,24,.38)'], [1, 'rgba(255,150,10,0)']]));
const bay = (F, n, T, co, each) => { const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), p = V(0, 0, 0); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: DOM(), size: co, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 9; F.own(m, T, (o, k) => { for (let i = 0; i < n; i++) { p.set(0, -999, 0); each(i, k * T, p); P.set([p.x, p.y, p.z], i * 3); } g.attributes.position.needsUpdate = true; o.material.opacity = Math.min(1, (1 - k) * T / .25); }); };
/* ---- đồng xu: viền nổi, giữa có hình thoi ---- */
const XU = (() => { const P = [], C = [], c = new THREE.Color(), dat = (g, a, b) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); c.set(Math.abs(n.getZ(i)) > .5 ? a : b).multiplyScalar(.9 + .1 * n.getY(i)); C.push(c.r, c.g, c.b); } }; dat(new THREE.CylinderGeometry(1, 1, .2, 26).rotateX(PI / 2), '#ffc933', '#d98a12'); dat(new THREE.TorusGeometry(.9, .13, 6, 26), '#ffe680', '#f0ac22'); dat(new THREE.CylinderGeometry(.42, .42, .3, 4).rotateX(PI / 2), '#fff3b0', '#e09a18'); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; })();
const SAO = new THREE.OctahedronGeometry(1), hatVang = () => new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: .95, depthWrite: false });
/* ---- hoa văn ---- */
const vong = paint(512, (x, h) => { radial(x, h, [[0, 'rgba(255,214,90,0)'], [.62, 'rgba(255,206,70,.08)'], [.88, 'rgba(255,196,40,.42)'], [.97, 'rgba(255,190,30,0)'], [1, 'rgba(255,190,30,0)']]); x.strokeStyle = '#fff4bf'; x.shadowColor = '#ff9d0a'; x.shadowBlur = 14; for (const [r, w] of [[.93, 9], [.86, 3], [.7, 3]]) { x.lineWidth = w; x.beginPath(); x.arc(h, h, h * r, 0, TAU); x.stroke(); } x.fillStyle = '#ffe58a'; for (let i = 0; i < 16; i++) { x.save(); x.translate(h, h); x.rotate(i / 16 * TAU); x.translate(h * .78, 0); if (i % 2) { x.lineWidth = 4; x.beginPath(); x.arc(0, 0, h * .042, 0, TAU); x.stroke(); x.rotate(PI / 4); x.fillRect(-6, -6, 12, 12); } else { x.beginPath(); x.moveTo(-h * .06, 0); x.lineTo(0, h * .025); x.lineTo(h * .06, 0); x.lineTo(0, -h * .025); x.fill(); } x.restore(); } });
const chan = paint(256, (x, h) => { x.lineCap = 'round'; x.shadowColor = '#ff9d0a'; x.shadowBlur = 10; radial(x, h, [[0, 'rgba(255,220,110,.55)'], [.6, 'rgba(255,200,60,.35)'], [1, 'rgba(255,190,40,0)']]); for (let i = 0; i < 3; i++) for (let j = 0; j < 30; j++) { const q = j / 30, a = i * 2.094 + q * 2.9, r = h * (.5 + .36 * q); x.strokeStyle = `rgba(255,${246 - i * 14},${190 - i * 40},${Math.sin(q * PI)})`; x.lineWidth = 3 + 9 * Math.sin(q * PI); x.beginPath(); x.moveTo(h + Math.cos(a) * r, h + Math.sin(a) * r); x.lineTo(h + Math.cos(a + .11) * (r + h * .013), h + Math.sin(a + .11) * (r + h * .013)); x.stroke(); } });

export function denPhuQuy(F, { u, a, c: at }) {
  const N = NHIP13, J = F.noi?.(u.uid), g = V(u.x, 0, u.z), w0 = Math.atan2(at.x - u.x, at.z - u.z), L = V(u.x, 3.4, u.z), den = () => { if (J?.den) { J.den.updateWorldMatrix(true, false); J.den.localToWorld(L.set(0, -.57, 0)); } return L; };
  /* 1. đèn sáng dần, tia sáng lọt qua các khe, nắp mở, đom đóm bay ra */
  const T1 = N.het - .3; puff(F, L, soft, CAM, T1, 4, (o, k) => { const t = k * T1; o.position.copy(den()); return [(1 + 2.6 * em(t / N.mo) + Math.sin(t * 11) * .15) * (t > N.soi ? 1.25 : 1), .75 * Math.min(1, t * 3) * Math.min(1, (1 - k) * 5)]; }); puff(F, L, soft, '#fffbe0', T1, 10, (o, k) => { const t = k * T1; o.position.copy(den()); return [.5 + .9 * em(t / N.mo), Math.min(1, t * 2) * Math.min(1, (1 - k) * 5)]; });
  F.wait(.3, () => { for (let i = 0; i < 9; i++) F.add('octa', i % 2 ? KEM : VA, N.mo + .35, o => { o.renderOrder = 5; }, (o, k) => { const q = i / 9 * PI * 2 + k * 1.2, l = (.9 + i % 3 * .35) * Math.sin(k * PI); o.position.copy(den()); o.lookAt(F.eye); o.rotateZ(q); o.translateY(.45 + l * .5); o.scale.set(.05 + .03 * (i % 2), l * .62 + .01, .02); }, .9); });
  F.wait(N.mo, () => { const p = den().clone(); puff(F, p, soft, KEM, .4, 11, (o, k) => [3.4 * (.5 + k), 1 - k]); flat(F, g, vong, 3.1, N.soi - N.mo + .3, .17, 1, k => [ease(clamp(k * 5)), Math.min(1, (1 - k) * 5) * .95]); });
  const n = 44, A = Array.from({ length: n }, (_, i) => ({ t: N.mo + i / n * .55, r: 1.5 + i % 5 * .36, h: .5 + (i * .618 % 1) * 4.6, q: i * 2.4, v: rnd(3.6, 5.4) }));
  bay(F, n, N.vong + .2, .62, (i, t, p) => { const e = A[i], k = (t - e.t) / .6; if (k <= 0) return; const o = den(), b = em(k), q = e.q + (t - e.t) * e.v, r = e.r * (1 + Math.sin(t * 3 + i) * .12), het = em((t - N.soi) / (N.vong - N.soi)); p.set(mix(o.x, g.x + Math.cos(q) * r, b), mix(o.y + Math.sin(Math.min(1, k) * PI) * 1.4, e.h + Math.sin(t * 4 + i) * .25, b), mix(o.z, g.z + Math.sin(q) * r, b)); if (het > 0) p.lerp(o, het); });
  /* 2. dải sáng quanh người, xu hiện giữa trời rồi bay về phía người chơi */
  for (let i = 0; i < 8; i++) F.wait(N.mo + .2 + i * .17, () => dai(F, .75, .2 + i % 3 * .07, [VA, KEM, CAM][i % 3], .4, k => { const q = i * 2.1 + k * 8, r = 1.7 + i % 3 * .35; return V(g.x + Math.cos(q) * r, .5 + i % 4 * .9 + k * 1.5, g.z + Math.sin(q) * r); }, .92, 24));
  const m = 22, B = Array.from({ length: m }, (_, i) => ({ q: i * 2.4, r: 1.3 + (i * .618 % 1) * 2, h: 3.1 + (i * .382 % 1) * 2.4, t: N.xu + i / m * .35, di: N.nhan - .55 + i / m * .42, s: rnd(.24, .33), v: rnd(5, 9), u: rnd(1.5, 3.4) })), den2 = V(0, 0, 0), ng = () => { const p = F.nguoi?.(u.o); return p ? den2.set(p.x, (p.y || 0) + 1.7, p.z) : den2.set(g.x + 1.5, 3, g.z + 11); }, BAY = .5, tai = (e, t, o) => { const q = e.q + t * .9; o.set(g.x + Math.cos(q) * e.r, e.h + Math.sin(t * 3 + e.q) * .15, g.z + Math.sin(q) * e.r); const k = clamp((t - e.di) / BAY); if (k > 0) { const s = k * k * (2 - k); o.lerp(ng(), s); o.y += Math.sin(s * PI) * e.u; } return k; };
  dan(F, XU, m, N.nhan + .6, (i, t, o) => { const e = B[i]; if (t < e.t) return; const k = tai(e, t, o.position); if (k >= 1) return; const z = e.s * (t - e.t < .22 ? 1.25 * em((t - e.t) / .16) - .25 * em((t - e.t - .1) / .12) : 1); o.rotation.set(0, t * e.v + i, 0); o.scale.setScalar(z * (1 - k * .25) + .001); });
  { const p = V(0, 0, 0); bay(F, m, N.nhan + .5, 1.05, (i, t, o) => { const e = B[i]; if (t < e.t || tai(e, t, p) >= 1) return; o.copy(p); }); }
  for (let i = 0; i < m; i += 2) { const e = B[i]; F.wait(e.t, () => { const p = V(0, 0, 0); tai(e, e.t, p); puff(F, p, soft, KEM, .25, 8, (o, k) => [1.5 * (1 + k * .5), .9 * (1 - k)]); }); F.wait(e.di, () => dai(F, BAY, .22, i % 4 ? VA : KEM, .22, k => { const p = V(0, 0, 0); tai(e, e.di + k * BAY, p); return p; }, .85, 14)); }
  // xu chạm người chơi thì tan thành hạt vàng
  for (let i = 0; i < m; i += 2) F.wait(B[i].di + BAY, () => { const p = ng().clone(), D = Array.from({ length: 5 }, () => V(rnd(-1, 1), rnd(-.2, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(.7, 1.6))); dan(F, SAO, 5, .5, (j, t, o) => { const k = t / .5; o.position.copy(p).addScaledVector(D[j], ease(k)); o.position.y += k * .5; o.rotation.y = t * 9; o.scale.setScalar(.12 * (1 - k)); }, hatVang()); if (i % 6 === 0) puff(F, p, soft, VA, .28, 6, (o, k) => [2.2 * (.6 + k * .6), .7 * (1 - k)]); });
  F.wait(N.nhan, () => { const p = ng(); F.ring(V(p.x, 0, p.z), 1.7, VA, .5); });
  /* 3. chĩa đèn ra đường: gom sáng */
  F.wait(N.soi, () => { for (let i = 0; i < 6; i++) dai(F, N.vong - N.soi, .2, i % 2 ? KEM : VA, .14, k => { const p = den(), q = i * 1.05 + k * 5, r = 1.5 * (1 - k); return V(p.x + Math.cos(q) * r, p.y + Math.sin(q) * r, p.z + Math.sin(q + 1) * r * .5); }, .9, 12); });
}

// ai: uid những con quái bị níu, T: số giây làm chậm
export function niuChan(F, { u, ai, T }) {
  const J = F.noi?.(u.uid), g = V(u.x, 0, u.z), den = V(u.x, 2.4, u.z); if (J?.den) { J.den.updateWorldMatrix(true, false); J.den.localToWorld(den.set(0, -.57, 0)); }
  F.quake?.(.15); puff(F, den, soft, KEM, .35, 11, (o, k) => [4 * (.6 + k * .6), 1 - k]); flat(F, g, vong, 15, 1.7, .2, 2, k => [.08 + .92 * ease(clamp(k * 2.2)), Math.min(1, (1 - k) * 2)]); F.list[F.list.length - 1].m.renderOrder = 2; F.wait(.14, () => flat(F, g, vong, 11, 1.2, .18, 1, k => [.08 + .92 * ease(clamp(k * 2)), .6 * (1 - k)]));
  F.rise(g, 7, '#ffd95a', { n: 16, geo: 'octa', s: .12, h: 3, T: 1.3 });
  const E = ai.slice(0, 26), n = E.length; if (!n) return; const P = E.map(() => V(0, -999, 0)), tim = i => { const o = F.quai?.(E[i]); return o ? P[i].set(o.g.position.x, o.e.k.fly ? o.g.position.y - .7 : .2, o.g.position.z) : null; }, BAY = i => .3 + i % 6 * .05;
  // ba con đom đóm bay từ đèn tới rồi lượn quanh mỗi con quái
  bay(F, n * 3, T, .55, (j, t, p) => { const i = Math.floor(j / 3), b = tim(i); if (!b) return; const k = em(t / BAY(i)), q = j * 2.094 + t * (3.2 + j % 3 * .5), r = 1.15 + .2 * Math.sin(t * 2 + j); p.set(mix(den.x, b.x + Math.cos(q) * r, k), mix(den.y, b.y + .7 + Math.sin(t * 2.6 + j * 1.7) * .55, k) + Math.sin(k * PI) * 1.5, mix(den.z, b.z + Math.sin(q) * r, k)); });
  // dải sáng quấn dưới chân, xoay chậm, tan dần khi hết giờ
  const hien = (i, t) => em((t - BAY(i)) / .3) * em((T - t) / .5), vat = (geo, mat, f, order) => { dan(F, geo, n, T, f, mat); const L = F.list[F.list.length - 1]; L.m.renderOrder = order; };
  vat(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: chan(), transparent: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -4, ...DUOI }), (i, t, o) => { const b = tim(i); if (!b) return; o.position.copy(b); o.rotation.y = -t * 2.4 + i; o.scale.setScalar(1.55 * hien(i, t) + .001); }, 3);
  for (const [r, y, s, c] of [[.95, .28, 1, KEM], [1.08, .5, -1, VA]]) vat(new THREE.TorusGeometry(1, .035, 5, 36, PI * 1.35).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .95, depthWrite: false }), (i, t, o) => { const b = tim(i); if (!b) return; o.position.set(b.x, b.y + y + Math.sin(t * 3 + i) * .06, b.z); o.rotation.set(.14 * s, s * t * 3.4 + i, 0); o.scale.setScalar(r * hien(i, t) + .001); }, 7);
}
