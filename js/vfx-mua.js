// Chiêu của Vũ Thuật (id 4), chỉ có mây và nước. muaRoi: đánh thường, mốc giây ở MUA. daiVuChau: tuyệt chiêu Đại Vũ Châu, mốc giây ở NHIP4 trong js/ult.js.
// dang4, ult4: động tác tay (tay là một khối liền nên xoay cả cánh tay theo hướng cần chỉ).
import * as THREE from 'three';
import { NHIP4 } from './ult.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, smoke, basic, flat, puff } from './vfx-dia-chan.js';
import { dan } from './vfx-cung-thu.js';
import { nen4 } from './vu-thuat.js';
export const MUA = { may: .08, bay: .16, toi: .38, het: .92, tan: 1.15 };   // mây hiện trên tay, bay đi, tới nơi và bắt đầu mưa, hết mưa, tan hẳn. Sát thương ở wind trong js/data.js
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, CY = '#7fe6ff', LAM = '#2f9fe0', TR = '#ffffff';

/* ---- động tác ---- */
const RA = V(0, -1, 0), LA = RA, q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const tay = (J, e, x, y, z, w, lan = 0) => { const d = V(x * e, y, z).normalize(); q1.setFromUnitVectors(e > 0 ? RA : LA, d); q2.setFromAxisAngle(d, lan * e); J[e > 0 ? 'ra' : 'la'].quaternion.slerp(q2.multiply(q1), w); };
const BAN = V(0, -1.1, 0);   // lòng bàn tay phải, tính trong khớp ra
export function dang4(J, t) { nen4(J, t); const q = J.at ?? 9; if (q > .9) return; const w = em(q / .1) * (1 - em((q - .5) / .4)), day = em((q - .12) / .14); tay(J, 1, .15, .34 - day * .22, 1, w); J.body.rotation.set(.05 * w * day, -.16 * w * (1 - day), 0); J.head.rotation.x += .06 * w * day; }
export function ult4(J, t) {
  const N = NHIP4; if (t > N.het) return false; const vao = em(t / .25), mo = em((t - N.du) / .35), gio = em((t - N.roi + .28) / .24), ha = em((t - N.roi) / .16), ve = 1 - em((t - N.het + .45) / .42), h = Math.sin(t * 9) * .02;
  for (const e of [1, -1]) { tay(J, e, -.32, -.12 + h + em(t / N.du) * .12, 1, vao * ve, 1.2); tay(J, e, .75, .42 + h, .8, mo * ve, .3); tay(J, e, .4, 1.15, .75, gio * ve); tay(J, e, .28, -.62, 1, ha * ve); }
  J.body.rotation.set((-.07 * vao - .08 * gio * (1 - ha) + .3 * ha) * ve, 0, 0); J.head.rotation.set((-.12 * mo + .14 * ha) * ve, 0, 0); J.body.position.y += (.12 * vao + .22 * gio * (1 - ha) - .25 * ha) * ve; J.ngo.rotation.z += (.3 * gio * (1 - ha) - .5 * ha) * ve; return true;
}

/* ---- khối nước ---- */
const giotGeo = (n, m) => new THREE.LatheGeometry(Array.from({ length: n + 1 }, (_, i) => { const a = PI - i / n * PI; return new THREE.Vector2(Math.max(0, Math.sin(a) * Math.sin(a / 2) ** 1.7 * 1.13), Math.cos(a)); }), m);
const GIOT = giotGeo(40, 44), HAT = giotGeo(7, 6);   // đáy tròn, đỉnh thuôn nhọn
// nước trong: viền sáng, bên trong thấy cảnh lộn ngược như qua thấu kính, có dòng chảy và đốm phản chiếu
const nuoc = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 1 }, s: { value: 0 }, x: { value: 1 } },
  vertexShader: `uniform float t; varying vec3 p, n, v; void main(){ p = position; vec3 q = position; float w = sin(q.y*5. + t*7.)*.022 + sin(atan(q.z,q.x)*3. + t*5.)*.016; q.xz *= 1. + w; n = normalize(mat3(modelMatrix)*normal); vec4 m = modelMatrix*vec4(q,1.); v = normalize(cameraPosition - m.xyz); gl_Position = projectionMatrix*viewMatrix*m; }`,
  fragmentShader: `uniform float t, a, s, x; varying vec3 p, n, v; void main(){ vec3 N = normalize(n), W = normalize(v); float d = clamp(dot(N,W),0.,1.), f = pow(1.-d,2.4); vec3 r = refract(-W,N,.72), L = normalize(vec3(-.45,.8,.55)); float g = atan(p.z,p.x);
    vec3 c = mix(vec3(.02,.3,.72), vec3(.2,.72,.97), smoothstep(-.95,.15,r.y + .16*sin(r.x*6.+t))); c = mix(c, vec3(.45,.88,1.), smoothstep(.1,-.9,p.y)*.4);
    float k = sin(g*2. + p.y*6.*x - t*4.*x + sin(p.y*8.+t*2.)*.7), l = smoothstep(.8,1.,k)*(1.-f), l2 = smoothstep(.9,1.,sin(g*3. - p.y*7. - t*3.*x + 1.7))*.6*(1.-f); c += (l + l2)*vec3(.4,.55,.55); c = mix(c, vec3(.86,.985,1.), f*.9);
    float h = pow(max(dot(reflect(-L,N),W),0.),46.), b = pow(max(dot(N,normalize(vec3(.5,-.35,.7))),0.),7.)*.4; c += h*1.3 + b*vec3(.5,.9,1.) + s*vec3(.05,.12,.14);
    gl_FragColor = vec4(c, a*clamp(.66 + f*.34 + h + l*.3 + l2*.25 + b*.4 + s*.12,0.,1.)); 
    #include <colorspace_fragment>
  }` });
const hatMat = () => new THREE.MeshBasicMaterial({ color: '#a5ecff', transparent: true, opacity: .85, depthWrite: false });
/* ---- mây xanh xám: các khối tròn gộp lại, trên sáng dưới sẫm ---- */
const MAY = (() => { const P = [], C = [], c1 = new THREE.Color('#6488a4'), c2 = new THREE.Color('#d6e8f2'), c = new THREE.Color(); for (const [x, y, z, r] of [[0, .12, 0, .62], [-.58, -.04, .06, .44], [.6, -.02, 0, .47], [.27, .36, -.08, .42], [-.28, .3, .04, .38], [-.98, -.14, 0, .27], [1.0, -.14, .04, .28], [.12, -.08, .38, .42], [-.1, -.06, -.36, .42]]) { const g = new THREE.SphereGeometry(r, 16, 12).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const Y = Math.max(-.3, p.getY(i) + y); P.push(p.getX(i) + x, Y, p.getZ(i) + z); c.copy(c1).lerp(c2, em(.42 + n.getY(i) * .4 + n.getX(i) * -.1 + Y * .28)); C.push(c.r, c.g, c.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; })();
const may = (F, T, f) => F.own(new THREE.Mesh(MAY.clone(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true })), T, (m, k) => { const [p, s, o] = f(k * T); m.position.copy(p); m.scale.setScalar(Math.max(.01, s)); m.material.opacity = o; });

/* ---- hoa văn mặt đất ---- */
const vongPhep = paint(256, (x, h) => { x.strokeStyle = '#d9f8ff'; x.shadowColor = '#39b6f0'; x.shadowBlur = 14; for (const [r, w] of [[.88, 7], [.74, 3], [.36, 4]]) { x.lineWidth = w; x.beginPath(); x.arc(h, h, h * r, 0, TAU); x.stroke(); } x.fillStyle = '#c9f4ff'; for (let i = 0; i < 6; i++) { x.save(); x.translate(h, h); x.rotate(i / 6 * TAU); x.beginPath(); x.moveTo(0, -h * .7); x.quadraticCurveTo(h * .15, -h * .46, 0, -h * .43); x.quadraticCurveTo(-h * .15, -h * .46, 0, -h * .7); x.fill(); x.restore(); } });
const gon = paint(256, (x, h) => radial(x, h, [[0, 'rgba(255,255,255,0)'], [.66, 'rgba(120,220,255,0)'], [.82, 'rgba(120,215,250,.55)'], [.91, 'rgba(255,255,255,1)'], [.96, 'rgba(160,232,255,.5)'], [1, 'rgba(255,255,255,0)']]));
// sóng tròn có bọt trắng gợn lăn tăn ở mép
const song = paint(512, (x, h) => { radial(x, h, [[0, 'rgba(60,170,230,0)'], [.5, 'rgba(60,170,230,.12)'], [.78, 'rgba(70,185,240,.55)'], [.9, 'rgba(150,232,255,.85)'], [.93, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); for (const [r, w, o, n] of [[.89, .05, 1, 17], [.8, .018, .7, 11], [.7, .012, .5, 8]]) { x.strokeStyle = `rgba(255,255,255,${o})`; x.lineWidth = h * w; x.beginPath(); for (let i = 0; i <= 240; i++) { const a = i / 240 * TAU, q = h * (r + .018 * Math.sin(a * n) + .01 * Math.sin(a * (n * 2 + 3) + 1)); x.lineTo(h + Math.cos(a) * q, h + Math.sin(a) * q); } x.stroke(); } });
const vung = paint(512, (x, h) => { const duong = s => { x.beginPath(); for (let i = 0; i <= 200; i++) { const a = i / 200 * TAU, q = h * s * (.86 + .06 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 8) + .02 * Math.sin(a * 13)); x.lineTo(h + Math.cos(a) * q, h + Math.sin(a) * q); } x.closePath(); }; for (const [s, c] of [[1, 'rgba(225,250,255,.85)'], [.975, 'rgba(66,170,226,.78)'], [.8, 'rgba(44,146,212,.5)']]) { x.save(); duong(s); x.clip(); x.clearRect(0, 0, s < .9 ? 0 : h * 2, h * 2); x.fillStyle = c; x.fillRect(0, 0, h * 2, h * 2); x.restore(); } x.lineCap = 'round'; for (const [r, a, l, w, o] of [[.62, 3.6, .9, 9, .8], [.5, 3.8, .5, 6, .65], [.6, .5, .7, 6, .5], [.32, 5, .8, 5, .45], [.7, 2, .4, 5, .5]]) { x.strokeStyle = `rgba(255,255,255,${o})`; x.lineWidth = w; x.beginPath(); x.arc(h, h, h * r, a, a + l); x.stroke(); } });
const bay = (F, p, n, T, r, up, s, y0 = .3) => { const A = Array.from({ length: n }, (_, i) => ({ q: (i + rnd(-.4, .4)) / n * TAU, v: r * rnd(.35, 1.1), u: up * rnd(.6, 1.15), s: s * rnd(.5, 1.25) })); dan(F, HAT, n, T, (i, t, o) => { const a = A[i], y = y0 + a.u * t - 15 * t * t; if (y < 0) return; const c = Math.cos(a.q), z = Math.sin(a.q), d = a.v * t; o.position.set(p.x + c * d, p.y + y, p.z + z * d); o.quaternion.setFromUnitVectors(V(0, -1, 0), V(c * a.v, a.u - 30 * t, z * a.v).normalize()); o.scale.set(a.s, a.s * 1.6, a.s); }, hatMat()); };
// vành nước bắn lên quanh chỗ chạm: tường nước mỏng, mép trên lượn từng ngọn tròn
function vanh(F, p, r0, r1, H, T, seed) {
  const K = 120, S = 9, P = new Float32Array((K + 1) * (S + 1) * 3), C = [], I = [], a1 = new THREE.Color('#2b9be0'), a2 = new THREE.Color('#d6f7ff'), c = new THREE.Color(); for (let i = 0; i <= K; i++) for (let j = 0; j <= S; j++) { const q = j / S; c.copy(a1).lerp(a2, q ** 1.5); C.push(c.r, c.g, c.b, q > .99 ? .95 : .5 - .3 * q + .5 * q ** 7); if (i < K && j < S) { const o = i * (S + 1) + j; I.push(o, o + 1, o + S + 1, o + 1, o + S + 2, o + S + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); const m = new THREE.Mesh(g, basic({ vertexColors: true })); m.frustumCulled = false; m.renderOrder = 6; m.position.set(p.x, .1, p.z);
  F.own(m, T, (o, k) => { const R = r0 + (r1 - r0) * ease(k), up = H * Math.sin(Math.min(1, k * 1.05 + .06) * PI) ** .8; for (let i = 0, n = 0; i <= K; i++) { const a = i / K * TAU, z = .56 + (.5 + .5 * Math.sin(a * 11 + seed + k)) ** 1.6 * (.34 + .12 * Math.sin(a * 3 + seed)) + .06 * Math.sin(a * 7 + seed * 2); for (let j = 0; j <= S; j++) { const q = j / S, h = up * z * q, d = R + h * .5 * q * q; P[n++] = Math.cos(a) * d; P[n++] = h; P[n++] = Math.sin(a) * d; } } g.attributes.position.needsUpdate = true; o.material.opacity = Math.min(1, (1 - k) * 2.2); });
}

export function muaRoi(F, a, b, r, u) {
  const M = MUA, J = F.noi?.(u.uid), w = Math.atan2(b.x - a.x, b.z - a.z), P = V(a.x + Math.sin(w) * 1.2, a.y + .1, a.z + Math.cos(w) * 1.2), tim = () => { if (J?.ra) { J.ra.updateWorldMatrix(true, false); J.ra.localToWorld(P.copy(BAN)); } return P; }, H = Math.max(4.7, b.y + 2.6), dich = V(b.x, H, b.z), fly = b.y > 3, dat = V(b.x, fly ? b.y : 0, b.z);
  /* lòng bàn tay sáng, vòng phép nhỏ */
  puff(F, P, soft, '#4cc4f5', .36, 7, (o, k) => { o.position.copy(tim()); return [1.5, .75 * Math.sin(k * PI)]; });
  flat(F, P, vongPhep, .72, .4, a.y, 8, k => [ease(clamp(k * 4)), Math.min(1, (1 - k) * 4)]); { const L = F.list[F.list.length - 1], g = L.f; L.f = (k, dt) => { g(k, dt); L.m.position.copy(tim()).y += .12; L.m.rotation.y = k * 3; }; }
  /* mây hiện trên tay rồi lướt tới đầu quái */
  let S = null; const len = V(0, .75, 0), o = V(0, 0, 0);
  may(F, M.tan, t => { const k = em((t - M.bay) / (M.toi - M.bay)); if (t < M.bay || !S) S = tim().clone().add(len); o.copy(S).lerp(dich, k); o.y += Math.sin(k * PI) * .8 + Math.sin(t * 6) * .05; const tan = em((t - M.het) / (M.tan - M.het)); return [o, (.36 + .5 * k) * em((t - .03) / .12) * (1 - tan * .35), 1 - tan]; });
  F.wait(M.bay, () => F.ribbon(M.toi - M.bay, .5, '#c9efff', .16, k => (S || P).clone().lerp(dich, em(k)).add(V(0, Math.sin(k * PI) * .8 - .1, 0)), .5, 10));
  /* mưa rơi thẳng, mỗi giọt chạm là bắn nước */
  F.wait(M.toi, () => {
    const T = M.het - M.toi, n = 26, D = .2, R = Math.min(1.15, r * .7), y0 = H - .35, y1 = dat.y + (fly ? .5 : .1), A = Array.from({ length: n }, (_, i) => { const q = i * 2.4, d = R * Math.sqrt((i * .618 + .1) % 1); return { x: b.x + Math.cos(q) * d, z: b.z + Math.sin(q) * d, t: i / n * (T - D), s: rnd(.08, .13) }; });
    dan(F, HAT, n, T, (i, t, m) => { const k = (t - A[i].t) / D; if (k <= 0 || k >= 1) return; m.position.set(A[i].x, y0 + (y1 - y0) * k ** 1.35, A[i].z); m.scale.set(A[i].s, A[i].s * 3.2, A[i].s); }, hatMat());
    if (!fly) flat(F, dat, vung, R * 1.35, T + .3, .15, 1, k => [.4 + .6 * ease(clamp(k * 2)), .5 * Math.min(1, k * 5) * Math.min(1, (1 - k) * 3)]);
    for (let i = 0; i < n; i += 3) F.wait(A[i].t + D, () => { const p = V(A[i].x, y1, A[i].z); if (!fly) flat(F, p, gon, .62, .32, .2, 2, k => [.2 + .8 * ease(k), .9 * (1 - k)]); if (F.list.length < 260) bay(F, p, 4, .28, 2.2, 3.4, .055, .1); });
  });
  F.wait(M.het, () => { dan(F, HAT, 9, .4, (i, t, m) => { const q = i / 9 * TAU, k = t / .4; m.position.set(b.x + Math.cos(q) * (.7 + k * .7), H - .1 - k * k * 1.6, b.z + Math.sin(q) * (.6 + k * .6)); m.scale.setScalar(.1 * (1 - k)); }, hatMat()); puff(F, dich, soft, '#8fe4ff', .32, 5, (m, k) => [2.4, .5 * (1 - k)]); });
}

export function daiVuChau(F, { a, c: at }) {
  const N = NHIP4, w = Math.atan2(at.x - a.x, at.z - a.z), c = V(at.x, 0, at.z), R = N.r, H = 9.4, S1 = .85, S2 = 2.7, G = V(a.x + Math.sin(w) * 1.35, 0, a.z + Math.cos(w) * 1.35), y0 = 3.95;
  // tâm và cỡ giọt nước ở giây t
  const co = t => t < N.du ? S1 * em((t - N.tu) / (N.du - N.tu)) ** .8 : S1 + (S2 - S1) * em((t - N.du) / (N.toi - N.du)), P = V(0, 0, 0), vi = t => { const s = co(t), g = y0 + s * .85; if (t < N.du) return P.set(G.x, g, G.z); const k = em((t - N.du) / (N.toi - N.du)); P.set(G.x + (c.x - G.x) * k, y0 + S1 * .85 + (H - y0 - S1 * .85) * ease(k), G.z + (c.z - G.z) * k); if (t > N.toi) P.y += Math.sin((t - N.toi) * 8) * .08; const f = clamp((t - N.roi) / (N.dap - N.roi)); P.y += f > 0 ? Math.sin(Math.min(1, f * 4) * PI) * .25 : 0; P.y += (S2 * .75 - P.y) * f ** 2.1; return P; };
  /* mây nhỏ giữa hai tay, nước quanh người tụ về */
  may(F, N.du * .75, t => { const k = t / (N.du * .75); return [V(G.x, y0 - .1 + k * .25, G.z), .55 * em(k * 5) * (1 - em((k - .45) / .55) * .7), 1 - em((k - .5) / .5)]; });
  const n = 46, A = Array.from({ length: n }, (_, i) => ({ q: i * 2.4, d: rnd(2.4, 4.4), y: rnd(-1.6, 2.4), t: i / n * (N.du - .32), s: rnd(.08, .17) })), tr = V(0, 0, 0);
  dan(F, HAT, n, N.du + .1, (i, t, o) => { const p = A[i], k = (t - p.t) / .42; if (k <= 0 || k >= 1) return; vi(t); const d = p.d * (1 - k * k), q = p.q + k * 2.2; tr.copy(P); o.position.set(P.x + Math.cos(q) * d, Math.max(.2, P.y + p.y * (1 - k)), P.z + Math.sin(q) * d); o.quaternion.setFromUnitVectors(V(0, -1, 0), tr.sub(o.position).normalize()); o.scale.setScalar(p.s * Math.min(1, k * 5)); o.scale.y *= 1.7; }, hatMat());
  for (let i = 0; i < 3; i++) F.wait(.1 + i * .22, () => { const t0 = .1 + i * .22; F.ribbon(.55, .26, i === 1 ? TR : CY, .28, k => { const q = i * 2.1 + k * 7, d = 2.7 * (1 - k); vi(t0 + k * .55); return V(P.x + Math.cos(q) * d, P.y - 1.1 * (1 - k), P.z + Math.sin(q) * d); }, .85, 18); });
  /* giọt nước khổng lồ */
  const m = new THREE.Mesh(GIOT.clone(), nuoc()), U = m.material.uniforms; m.renderOrder = 7; F.own(m, N.dap, (o, k) => { const t = k * N.dap, s = co(t), f = clamp((t - N.roi) / (N.dap - N.roi)), treo = em((t - N.toi) / .3); o.position.copy(vi(t)); o.rotation.set(0, t * .6, 0); const day = t > N.du && t < N.toi ? Math.sin((t - N.du) / (N.toi - N.du) * PI) * .24 : 0; o.rotation.x = Math.cos(w) * day; o.rotation.z = -Math.sin(w) * day; o.scale.set(s * (1 - f * .12), s * (1 + f * .22), s * (1 - f * .12)).addScalar(.001); U.t.value = t; U.s.value = treo; U.x.value = 1 + treo * .7; U.a.value = Math.min(1, k * 8); });
  puff(F, P, soft, '#49c3f5', N.dap, 4, (o, k) => { const t = k * N.dap; o.position.copy(vi(t)); const h = em((t - N.toi) / .3); return [co(t) * (3 + h * .7), .28 + h * .22]; });
  /* bong bóng nhỏ xoáy bên trong, vòng nước mỏng bên ngoài */
  F.wait(N.toi - .15, () => { const T = N.dap - N.toi + .15; dan(F, HAT, 14, T, (i, t, o) => { vi(t + N.toi - .15); const y = ((i * .37 + t * .5) % 1) * 1.7 - 1.2, d = (.28 + .3 * (1 - Math.abs(y + .35))) * S2, q = i * 2.4 + t * 6; o.position.set(P.x + Math.cos(q) * d * .8, P.y + y * S2 * .6, P.z + Math.sin(q) * d * .8); o.scale.setScalar(.1); }, new THREE.MeshBasicMaterial({ color: '#e9fbff', transparent: true, opacity: .8, depthWrite: false }));
    for (const [e, z] of [[.16, 1.22]]) { const g = new THREE.Mesh(new THREE.TorusGeometry(1, .017, 6, 64), basic({ color: e > 0 ? '#d8f7ff' : CY })); g.renderOrder = 8; F.own(g, T, (o, k) => { o.position.copy(vi(N.toi - .15 + k * T)); o.position.y -= S2 * .3; o.rotation.set(PI / 2 + e, e + k * e * 3, 0); o.scale.setScalar(S2 * z * ease(clamp(k * 3)) + .01); o.material.opacity = .9 * Math.min(1, (1 - k) * 6); }); } });
  F.wait(N.toi, () => flat(F, c, gon, R * .62, N.dap - N.toi, .17, 1, k => [1 - .35 * k, .35 + .35 * k]));
  F.wait(N.roi, () => { for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; F.ribbon(N.dap - N.roi, .28, i % 2 ? TR : CY, .16, k => V(c.x + Math.cos(q) * 1.6, H + 1.6 - (H - .8) * k ** 2.1, c.z + Math.sin(q) * 1.6), .8, 10); } });
  /* vỡ tung */
  F.wait(N.dap, () => {
    F.quake?.(.75); const p = V(c.x, 1, c.z); puff(F, p, soft, '#6fdcff', .34, 9, (o, k) => [8 * (1 + k * .4), .75 * (1 - k)]); puff(F, p, soft, TR, .16, 10, (o, k) => [5.2, .95 * (1 - k)]);
    flat(F, c, vung, R * .86, 1.9, .15, 1, k => [.35 + .65 * ease(clamp(k * 5)), Math.min(1, (1 - k) * 2.6)]);
    flat(F, c, song, R / .9, .62, .24, 4, k => [.18 + .82 * ease(k), Math.min(1, (1 - k) * 2.6)]); F.wait(.12, () => flat(F, c, song, R * .8, .6, .22, 3, k => [.15 + .85 * ease(k), .75 * Math.min(1, (1 - k) * 2.4)])); for (let i = 0; i < 3; i++) F.wait(.35 + i * .2, () => flat(F, c, gon, R * .72, .7, .2, 3, k => [.1 + .9 * ease(k), .6 * (1 - k)]));
    vanh(F, c, 1.3, R * .74, 3.3, .72, 1); vanh(F, c, .8, R * .4, 4.6, .62, 2.6);
    const g = new THREE.Mesh(GIOT.clone(), nuoc()); g.renderOrder = 7; F.own(g, .75, (o, k) => { const h = Math.sin(clamp((k - .08) / .92) * PI) ** .8; o.position.set(c.x, h * 2.4, c.z); o.scale.set(.75 * (1 - k * .5), 3 * h + .01, .75 * (1 - k * .5)); o.material.uniforms.t.value = k * 3; o.material.uniforms.a.value = Math.min(1, (1 - k) * 3); });
    bay(F, c, 48, 1.05, 7.5, 15, .27, 1.2); bay(F, c, 26, .95, 3.6, 18, .22, 1); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + .3, l = R * rnd(.55, .85), h = rnd(3, 4.6); F.ribbon(.5, .5, i % 2 ? TR : CY, .2, k => V(c.x + Math.cos(q) * l * k, .3 + Math.sin(k * PI) * h, c.z + Math.sin(q) * l * k), .85, 14); }
    for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; puff(F, V(c.x, .6, c.z), smoke, i % 2 ? '#e2f7ff' : '#b9e8fa', rnd(.7, .95), 2, (o, k) => { const d = R * (.25 + .6 * ease(k)); o.position.set(c.x + Math.cos(q) * d, .6 + k * .9, c.z + Math.sin(q) * d); return [2.6 * (.6 + .6 * k), .5 * (1 - k)]; }); }
    /* vũng nước tan thành hạt nhỏ bay lên */
    F.wait(1.15, () => { const B = Array.from({ length: 26 }, (_, i) => ({ q: i * 2.4, d: R * .72 * Math.sqrt((i + .5) / 26), s: rnd(.06, .12), h: rnd(.9, 2) })); dan(F, HAT, 26, .85, (i, t, o) => { const k = t / .85, e = B[i]; o.position.set(c.x + Math.cos(e.q) * e.d, .2 + e.h * k, c.z + Math.sin(e.q) * e.d); o.scale.setScalar(e.s * Math.sin(k * PI)); }, hatMat()); });
  });
}
