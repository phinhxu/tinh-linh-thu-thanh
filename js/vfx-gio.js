// Chiêu của Phong Linh (id 1), chỉ có gió. phongNhan: đánh thường, mốc giây ở NHAN. phongLuan: tuyệt chiêu Phong Luân, mốc giây ở NHIP1 trong js/ult.js.
// dang1, ult1: động tác tay.
import * as THREE from 'three';
import { NHIP1 } from './ult.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, smoke, basic, flat, puff } from './vfx-dia-chan.js';
import { dan } from './vfx-cung-thu.js';
export const NHAN = { vung: .22, bay: .3, tan: .16 };   // gom gió ở cổ tay rồi vung, thời gian lưỡi gió bay hết tầm, tan. vung khớp wind trong js/data.js, bay khớp sim.js
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, TR = '#fffdf4', KEM = '#fff3d0', SAM = '#e6c680';   // trắng kem, vàng ngà, vàng champagne

const dai = (F, T, w, c, life, path, op, n) => F.ribbon(T, w * 1.25, c, life, path, op, n, true);   // dải khí thon cả hai đầu

/* ---- động tác ---- */
export function dang1(J, side) {
  const q = J.at ?? 9; if (q > .85) return; const w = em(q / .09) * (1 - em((q - .5) / .35)), v = em((q - .15) / .12), A = J[side < 0 ? 'la' : 'ra'];
  A.rotation.set(mix(A.rotation.x, mix(-.35, -1.62, v), w), 0, side * mix(.05, mix(1.45, -.3, v), w)); J.body.rotation.y = side * mix(.55, -.5, v) * w; J.body.rotation.x = .16 * v * w;
}
export function ult1(J, t) {
  const N = NHIP1; if (t > N.het) { J.gust.scale.setScalar(1); return false; } const vao = em(t / .7), ve = 1 - em((t - N.het + .55) / .5), k = vao * ve, dang = em((t - N.tach + .3) / .25), day = em((t - N.tach) / .2) * (1 - em((t - N.tach - .55) / .4)), khep = em((t - N.nen) / .25), bung = em((t - N.no + .04) / .12) * (1 - em((t - N.no - .4) / .4));
  const s = clamp(t / N.tach), q = s * s * 26 + Math.max(0, t - N.tach) * 9; J.gust.rotation.y -= q; J.coil.rotation.y -= s * s * 2.2 * ve;   // cơn gió dưới chân quay nhanh dần
  J.gust.scale.setScalar(t < N.tach ? 1 + .5 * em(t / N.tach) : Math.max(.001, em((t - N.ve - .3) / .35)));                                          // tách khỏi chân, cuối chiêu mọc lại
  J.body.position.y += (1.35 * vao - .2 * day) * ve + Math.sin(t * 3) * .05 * k; J.body.rotation.set((-.08 * dang + .24 * day + .1 * khep - .16 * bung) * k, 0, 0);
  for (const [n, e] of [['la', -1], ['ra', 1]]) { let x = mix(-.45, -.15, dang), z = mix(.45, 1.5, dang); x = mix(x, -1.5, day); z = mix(z, .35, day); x = mix(x, -1.5, khep); z = mix(z, -.42, khep); x = mix(x, -.6, bung); z = mix(z, 1.3, bung); J[n].rotation.set(mix(J[n].rotation.x, x, k), 0, mix(J[n].rotation.z, e * z, k)); }
  J.head.rotation.x = -.08 * k; J.ll.rotation.x += .15 * k; J.rl.rotation.x += .22 * k; return true;
}

/* ---- vật liệu khí lưu: dải trong suốt có vệt trắng chạy dọc ---- */
const VAO = 'gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);', RA = '\n#include <colorspace_fragment>\n';
const khi = (vert, frag, u) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: Object.fromEntries(Object.entries({ t: 0, a: 1, ...u }).map(([k, v]) => [k, { value: v }])), vertexShader: vert, fragmentShader: frag });
const MAU = 'const vec3 KEM = vec3(1.,.87,.56), NGA = vec3(1.,.985,.88), SAM = vec3(.74,.48,.18);';
// đĩa gió: nhiều lớp khí lưu đồng tâm, lớp trong quay nhanh hơn lớp ngoài
const DIA = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), matDia = () => khi(`varying vec2 w; void main(){ w = position.xz; vec3 p = position; ${VAO} }`, `uniform float t,a; varying vec2 w; ${MAU} void main(){ float r = length(w), g = atan(w.y,w.x); if (r > 1.) discard; float R = r*7., b = floor(R), f = R - b, h = fract(sin(b*41.7)*91.3);
    float x = g*(2. + mod(b,3.)) + r*5. + t*(1.6 - r*.8) + h*6.; float v = pow(.5 + .5*sin(x),1.6), m = smoothstep(0.,.3,f)*smoothstep(1.,.62,f), s = smoothstep(.5,.92,f)*smoothstep(1.,.9,f); vec3 k = mix(KEM, SAM, s*.85); k = mix(k, NGA, v*m*.8); float vien = smoothstep(.86,.9,r)*smoothstep(1.,.97,r);
    k = mix(k, mix(SAM, NGA, smoothstep(.0,.5,sin(g*5. + t*2.6))*.75), vien); gl_FragColor = vec4(k, a*clamp(m*v*.7 + s*(.12 + v*.6) + .06 + vien*.95,0.,1.)*smoothstep(.06,.22,r)); ${RA} }`);
// thân bánh xe: ống khí nằm ngang, các dải xoắn ốc chạy quanh
const ONG = new THREE.CylinderGeometry(1, 1, 2, 56, 1, true), matOng = xoan => khi(`varying vec2 w; void main(){ w = uv; vec3 p = position; p.xz *= 1. + .13*(uv.y-.5)*(uv.y-.5)*4.; ${VAO} }`, `uniform float t,a; varying vec2 w; ${MAU} void main(){ float x = w.x*6.2832, v = w.y, q = x*3. + v*${xoan.toFixed(1)} + t, s = sin(q), n = sin(x*5. - v*9. + t*1.6), l = smoothstep(.15,.95,s), e = smoothstep(.1,.32,s)*smoothstep(.55,.3,s), m = smoothstep(0.,.1,v)*smoothstep(1.,.9,v);
    vec3 k = mix(KEM, NGA, l); k = mix(k, SAM, e*.9); float vien = 1. - smoothstep(0.,.05,min(v,1.-v)); k = mix(k, SAM, vien*.6); gl_FragColor = vec4(k, a*clamp((l*.72 + e*.6 + smoothstep(.6,1.,n)*.35 + .07)*m + vien*.6,0.,1.)); ${RA} }`);
/* ---- lưỡi gió hình lưỡi liềm: cong về phía +z, hai mũi nhọn, trong suốt, có dòng khí bên trong ---- */
const liem = (A, day) => { const P = [], U = [], I = [], M = 48, S = 4; for (let i = 0; i <= M; i++) { const q = i / M * 2 - 1, a = q * A, th = day * Math.cos(q * PI / 2) ** .85; for (let j = 0; j <= S; j++) { const r = 1 - th * (1 - j / S); P.push(Math.sin(a) * r, 0, Math.cos(a) * r - .75); U.push(i / M, j / S); if (i < M && j < S) { const o = i * (S + 1) + j; I.push(o, o + 1, o + S + 1, o + 1, o + S + 2, o + S + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
const LIEM = liem(1.5, .6);
const matLiem = () => khi(`varying vec2 w; void main(){ w = uv; vec3 p = position; ${VAO} }`, `uniform float t,a; varying vec2 w; void main(){ float v = w.y, x = w.x, mu = smoothstep(0.,.1,x)*smoothstep(1.,.9,x), ed = smoothstep(.7,.84,v), rim = smoothstep(.95,.985,v), l = smoothstep(.55,1.,sin(v*21. + sin(x*8. - t*18.)*.9))*(.6 + .4*sin(x*14. - t*26.)); vec3 k = mix(vec3(.9,.7,.32), vec3(1.,.88,.55), v); k = mix(k, vec3(1.,.985,.88), clamp(ed + l*.8,0.,1.)); k = mix(k, vec3(.55,.3,.07), rim); gl_FragColor = vec4(k, a*clamp(smoothstep(0.,.35,v)*.62 + ed*.5 + l*.4*smoothstep(0.,.25,v),0.,1.)*mix(.75,1.,mu)); ${RA} }`);
const luoi = (F, geo, T, f, order = 7) => { const m = new THREE.Mesh(geo.clone(), matLiem()); m.renderOrder = order; m.frustumCulled = false; m.rotation.order = 'YXZ'; const t0 = rnd(0, 5); F.own(m, T, (o, k) => { o.material.uniforms.t.value = t0 + k * T; o.material.uniforms.a.value = f(o, k); }); };
const bui = () => new THREE.MeshBasicMaterial({ color: '#ffedb0', transparent: true, opacity: .95, depthWrite: false });
const SAO = new THREE.OctahedronGeometry(1), LA = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -1, .42, .12, 0, 0, 0, 1, 0, 0, -1, 0, 0, 1, -.42, .12, 0], 3)); return g; })(), laMat = () => new THREE.MeshBasicMaterial({ color: '#d9b25a', side: 2, transparent: true });

/* ---- hoa văn ---- */
const xoay = paint(512, (x, h) => { x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a0 = i * 2.4, c = i % 3 ? '255,250,232' : '214,176,104', w = 3 + i % 4 * 4; for (let j = 0; j < 40; j++) { const q = j / 40, r = h * mix(.96 - i % 5 * .06, .06, q), a = a0 + q * 5; x.strokeStyle = `rgba(${c},${Math.sin(q * PI) * .75})`; x.lineWidth = w * (1 - q * .6); const q2 = (j + 1.3) / 40, r2 = h * mix(.96 - i % 5 * .06, .06, q2), b = a0 + q2 * 5; x.beginPath(); x.moveTo(h + Math.cos(a) * r, h + Math.sin(a) * r); x.lineTo(h + Math.cos(b) * r2, h + Math.sin(b) * r2); x.stroke(); } } });
const ap = paint(256, (x, h) => radial(x, h, [[0, 'rgba(255,255,255,0)'], [.6, 'rgba(240,214,150,0)'], [.8, 'rgba(240,214,150,.5)'], [.9, 'rgba(255,252,238,1)'], [.95, 'rgba(208,166,92,.7)'], [1, 'rgba(255,255,255,0)']]));
const quay = (F, sp) => { const L = F.list[F.list.length - 1], g = L.f; L.f = (k, dt) => { g(k, dt); L.m.rotation.y = sp * k; }; return L; };
const cat = (F, p, s = 1) => { puff(F, p, soft, '#ffe9b0', .2, 8, (o, k) => [1.9 * s, .7 * (1 - k)]); for (const z of [.5, -.75]) F.add('octa', TR, .17, o => { o.position.copy(p); o.lookAt(F.eye); o.rotateZ(z); o.renderOrder = 11; }, (o, k) => o.scale.set(1.7 * s * (.5 + .5 * k) * (1 - k * .6), .05 * (1 - k), .02), 1); const A = Array.from({ length: 6 }, () => V(rnd(-1, 1), rnd(-.3, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(.8, 1.7) * s)); dan(F, SAO, 6, .3, (i, t, o) => { const k = t / .3; o.position.copy(p).addScaledVector(A[i], ease(k)); o.scale.setScalar(.08 * (1 - k)); }, bui()); };

export function phongNhan(F, a, b, u) {
  const N = NHAN, J = F.noi?.(u.uid), ben = u.ben > 0 ? 1 : -1, w = Math.atan2(b.x - a.x, b.z - a.z), d = V(Math.sin(w), 0, Math.cos(w)), P = V(a.x + d.x, a.y - .8, a.z + d.z), tim = () => { const A = J?.[ben < 0 ? 'la' : 'ra']; if (A) { A.updateWorldMatrix(true, false); A.localToWorld(P.set(0, -.95, 0)); } return P; };
  /* gió xoáy quanh cổ tay, gom thành vòng nhỏ */
  for (let i = 0; i < 2; i++) dai(F, N.vung, .16, i ? TR : SAM, .12, k => { const q = i * PI + k * 11, r = .75 * (1 - k * .5); tim(); return V(P.x + Math.cos(q) * r, P.y + (k - .5) * .4, P.z + Math.sin(q) * r); }, .95, 14);
  puff(F, P, xoay, KEM, N.vung + .05, 8, (o, k) => { o.position.copy(tim()); o.material.rotation -= .5; return [1.5 * ease(k), .95 * Math.min(1, (1 - k) * 5)]; });
  /* lưỡi gió bay thẳng, xuyên qua hàng quái, hết tầm thì tan thành sợi khí */
  F.wait(N.vung, () => {
    const s = V(a.x + d.x * .7, a.y - .9, a.z + d.z * .7), e = V(b.x, 1.35, b.z), T = N.bay + N.tan, at = t => s.clone().lerp(e, Math.min(1, t / N.bay)).addScaledVector(d, Math.max(0, t - N.bay) * 5), side = V(d.z, 0, -d.x);
    luoi(F, LIEM, T, (m, k) => { const t = k * T, z = 1.9 * (.65 + .35 * ease(clamp(t / .1))), x = clamp((t - N.bay) / N.tan); m.position.copy(at(t)); m.rotation.set(.16, w, ben * (.34 - .4 * k)); m.scale.set(z * (1 + x * .25), z, z * (1 - x * .4)); return 1 - x; });
    for (const [x, c, W] of [[-1.05, TR, .2], [1.05, TR, .2], [-.5, KEM, .36], [.45, '#f6dfa8', .36], [0, TR, .2]]) dai(F, N.bay, W, c, .17, k => at(k * N.bay).addScaledVector(side, x).addScaledVector(d, -Math.abs(x) * .6).add(V(0, -x * ben * .3 + Math.sin(k * 12 + x) * .08, 0)), .8, 12);
    for (const q of u.trung || []) F.wait(q.t, () => cat(F, V(q.x, q.fly ? 4.6 : 1.3, q.z), .9));
    F.wait(N.bay, () => { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .8; dai(F, .22, .15, i % 2 ? KEM : TR, .18, k => e.clone().addScaledVector(side, x * (1 + k * .5)).addScaledVector(d, k * 1.5).add(V(0, Math.sin(k * 4 + i) * .4, 0)), .8, 10); } });
  });
}

// duong: điểm trên đường quái, bánh xe gió lăn ngược từ đầu đàn ra sau rồi vòng lại giữa. c: tâm nổ
export function phongLuan(F, { u, duong, c: at }) {
  const N = NHIP1, J = F.noi?.(u.uid), c = V(at.x, 0, at.z), R = N.r, L = V(u.x, 1.5, u.z), chan = () => { if (J?.body) { J.body.updateWorldMatrix(true, false); J.body.localToWorld(L.set(0, .05, 0)); } return L; }, MAUS = [TR, KEM, SAM, '#fff8e2'];
  /* 1. cơn gió dưới chân quay nhanh dần, mở thành đĩa gió */
  for (let i = 0; i < 9; i++) F.wait(i * .1, () => { const t0 = i * .1; dai(F, .5, .24 + i * .02, MAUS[i % 4], .26, k => { const p = chan(), t = t0 + k * .5, r = .7 + t * 1.5 + Math.sin(k * PI) * .25, q = i * 1.7 - t * t * 9 - k * 5; return V(p.x + Math.cos(q) * r, p.y + (i % 3 - 1) * .18 + Math.sin(k * 6 + i) * .08, p.z + Math.sin(q) * r); }, .92, 18); });
  dan(F, SAO, 26, N.tach, (i, t, o) => { const p = L, k = (i * .37 + t * 1.3) % 1, r = (1 - k) * (2 + t * 1.6) + .4, q = i * 2.4 - t * t * 6 - k * 4; o.position.set(p.x + Math.cos(q) * r, p.y - .6 + k * .7, p.z + Math.sin(q) * r); o.scale.setScalar(.07 * Math.sin(k * PI) * Math.min(1, t * 4)); }, bui());
  /* 2. đĩa gió tách ra, dựng đứng thành bánh xe rồi lăn dọc đường quái */
  const n = duong.length - 1, vi = k => { const q = clamp(k) * n, i = Math.min(n - 1, Math.floor(q)), a = duong[i], b = duong[i + 1]; return [mix(a.x, b.x, q - i), mix(a.z, b.z, q - i), Math.atan2(b.x - a.x, b.z - a.z)]; };
  const g = new THREE.Group(), G = new THREE.Group(); g.add(G); g.rotation.order = 'YXZ'; const phan = [], gan = (geo, mat, y, sx, sy, sp, op, kieu) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = 6 + phan.length % 3; m.frustumCulled = false; m.raycast = () => {}; G.add(m); phan.push({ m, y, sx, sy, sp, op, kieu }); };
  gan(DIA, matDia(), 0, 1, 1, 7, 1, 'dia'); gan(DIA, matDia(), .3, .72, 1, -10, .7, 'dia'); gan(DIA, matDia(), 1, 1, 1, 9, 1, 'mat'); gan(DIA, matDia(), -1, 1, 1, 9, .45, 'mat'); gan(ONG, matOng(7), 0, 1, 1, 9, .8, 'ong'); gan(ONG, matOng(-9), 0, .66, .9, 14, .5, 'ong'); gan(ONG, matOng(12), 0, .32, .8, 20, .7, 'ong');
  const lan0 = N.tach + N.di, TT = N.no, P = V(0, 0, 0), S = V(0, 0, 0); let hg = Math.atan2(duong[0].x - u.x, duong[0].z - u.z), quay2 = 0, tr = 0, coS = false; F.scene.add(g);
  const f = k => {
    const t = k * TT, dt = Math.max(0, t - tr); tr = t; const dung = em((t - N.tach - .02) / (N.di + .12)), lan = clamp((t - lan0) / N.quet), nen = em((t - N.nen) / (N.no - N.nen - .06)), no = t < N.tach ? .5 + 1.7 * em(t / N.tach) : 2.2;
    if (t < N.tach) P.copy(chan()); else { if (!coS) { S.copy(chan()); coS = true; } const [x, z, r] = vi(lan), b = em((t - N.tach) / N.di); let e = r - hg; e = Math.atan2(Math.sin(2 * e), Math.cos(2 * e)) / 2; hg += e * Math.min(1, dt * 14) * (b > .5 ? 1 : 0); P.set(mix(S.x, x, b), mix(S.y, 2.25, b) + Math.sin(b * PI) * .5, mix(S.z, z, b)); if (t > N.nen) P.lerp(V(c.x, 2.25, c.z), nen); }
    quay2 += dt * (3 + 12 * clamp(t / N.tach)); g.position.copy(P); g.rotation.set(0, hg + PI / 2, 0); G.rotation.set(dung * PI / 2, 0, 0); const z = no * (1 - nen * .72); G.scale.set(z, 1, z); g.visible = t > .12;
    for (const o of phan) { const day = mix(.12, 1.7 * (1 - nen * .6), dung), M = o.m, U = M.material.uniforms; U.t.value = quay2 * o.sp * .16; M.position.y = o.y * day; M.scale.set(o.sx, o.kieu === 'ong' ? day * o.sy : 1, o.sx); U.a.value = o.op * Math.min(1, t * 3) * (o.kieu === 'dia' ? 1 - dung : dung); M.visible = U.a.value > .02; }
  }; f(0); F.list.push({ m: g, t: 0, T: TT, f, end: () => phan.forEach(o => o.m.material.dispose()) });
  F.wait(N.tach, () => { F.quake?.(.2); const p = chan().clone(); flat(F, V(p.x, 0, p.z), ap, 3.2, .4, .2, 2, k => [.2 + .8 * ease(k), .8 * (1 - k)]); for (let i = 0; i < 5; i++) { const e = (i - 2) * .7; dai(F, N.di, .34, MAUS[i % 4], .24, k => { const d = duong[0], a = Math.atan2(d.x - p.x, d.z - p.z); return V(mix(p.x, d.x, k) + Math.cos(a) * e, mix(p.y, 2.2, k) + Math.sin(k * PI) * .5 + (i % 2) * .4, mix(p.z, d.z, k) - Math.sin(a) * e); }, .85, 14); } });
  F.wait(lan0, () => {
    const Q = N.quet, C = N.nen - lan0;
    for (let i = 0; i < 4; i++) { const e = (i / 3 - .5) * 2; dai(F, Q, .3 + i % 2 * .12, MAUS[i % 4], .26, k => { const [x, z, r] = vi(k), q = i * 1.6 - k * 34, o = e * 1.7; return V(x + Math.cos(r) * o + Math.sin(r) * Math.cos(q) * 2.5, 2.3 + Math.sin(q) * 2.2, z - Math.sin(r) * o + Math.cos(r) * Math.cos(q) * 2.5); }, .8, 22); }
    for (let i = 0; i < 12; i++) F.wait(i / 12 * Q, () => { const [x, z, r] = vi(i / 12), e = i % 2 ? 1 : -1; for (let j = 0; j < 2; j++) { const q = rnd(0, TAU); puff(F, V(x, .5, z), smoke, j ? '#f7ecd2' : '#e3cfa2', .7, 0, (o, k) => { o.position.set(x + Math.cos(q) * (1 + 1.8 * k), .5 + k * 1.2, z + Math.sin(q) * (1 + 1.8 * k)); return [1.6 + 1.5 * k, .55 * (1 - k)]; }); }
      luoi(F, LIEM, .34, (o, k) => { o.position.set(x + Math.cos(r) * e * (1 + k * 2.2), 1.3 + i % 3 * .5, z - Math.sin(r) * e * (1 + k * 2.2)); o.rotation.set(.1, r + e * (PI / 2 - k * 1.6), e * .3); o.scale.setScalar(1.15 * Math.min(1, .5 + k * 5)); return Math.min(1, (1 - k) * 3) * .9; }); });
    for (const [geo, num, s, mat] of [[LA, 24, .24, laMat()], [SAO, 30, .085, bui()]]) { const A = Array.from({ length: num }, (_, i) => ({ k: i / num * .8, q: rnd(0, TAU), r: rnd(1.6, 3), y: rnd(-1, 1), s: s * rnd(.7, 1.3) })); dan(F, geo, num, C + .2, (i, t, o) => { const e = A[i], t0 = e.k * Q, k = (t - t0) / (C + .2 - t0); if (k <= 0 || k >= 1) return; const [x, z, r] = vi(t / Q), q = e.q - t * 10, d = e.r * Math.min(1, k * 4) * (1 - em((t - C + .1) / .3)); o.position.set(x + Math.cos(r) * e.y * 1.6 + Math.sin(r) * Math.cos(q) * d, Math.max(.2, 2.2 + Math.sin(q) * d), z - Math.sin(r) * e.y * 1.6 + Math.cos(r) * Math.cos(q) * d); o.rotation.set(q, q * 1.3, t * 6); o.scale.setScalar(e.s * Math.min(1, k * 6)); }, mat); }
  });
  /* 3. thu nhỏ, nén thành khối khí trắng ngà rồi bung ra */
  F.wait(N.nen, () => { const W = N.no - N.nen, p = V(c.x, 2.25, c.z); for (let i = 0; i < 10; i++) dai(F, W, .36, MAUS[i % 4], .16, k => { const r = 3.8 * (1 - em(k)) + .2, q = i * .628 - k * 7; return V(c.x + Math.cos(q) * r, mix(.5 + i % 5 * .9, 2.25, em(k)), c.z + Math.sin(q) * r); }, .92, 18); puff(F, p, soft, '#ffe6a6', W, 9, (o, k) => [1.5 + 4 * k * k + Math.sin(k * 50) * .12, .9 * Math.min(1, k * 2)]); puff(F, p, soft, TR, W, 12, (o, k) => [.8 + 3.4 * k * k, Math.min(1, k * 2)]); });
  F.wait(N.no, () => {
    F.quake?.(.75); const p = V(c.x, 1.6, c.z); puff(F, p, soft, '#ffe3a0', .32, 9, (o, k) => [9 * (1 + k * .4), .7 * (1 - k)]); puff(F, p, soft, TR, .15, 12, (o, k) => [5.2, 1 - k]);
    flat(F, c, ap, R / .9, .55, .24, 4, k => [.15 + .85 * ease(k), Math.min(1, (1 - k) * 2.4)]); F.wait(.1, () => flat(F, c, ap, R * .85, .5, .22, 3, k => [.15 + .85 * ease(k), .75 * (1 - k)])); flat(F, c, xoay, R * .95, .65, .19, 1, k => [.3 + .7 * ease(k), .9 * (1 - k)]); quay(F, 2.5);
    for (let i = 0; i < 16; i++) { const q = i / 16 * TAU, y = .5 + i % 3 * .7; dai(F, .32, .46, MAUS[i % 4], .28, k => { const r = .8 + (R - .8) * ease(k), a = q + k * .8; return V(c.x + Math.cos(a) * r, y + Math.sin(k * PI) * (i % 3) * 1.1, c.z + Math.sin(a) * r); }, .92, 14); }
    for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; puff(F, p, smoke, i % 2 ? '#fbf1da' : '#e6d2a4', rnd(.6, .85), 0, (o, k) => { const r = R * (.3 + .6 * ease(k)); o.position.set(c.x + Math.cos(q) * r, .5 + k, c.z + Math.sin(q) * r); return [2.4 * (.6 + .7 * k), .5 * (1 - k)]; }); }
    const D = Array.from({ length: 34 }, () => V(rnd(-1, 1), rnd(0, .8), rnd(-1, 1)).normalize().multiplyScalar(rnd(3, R))); dan(F, SAO, 34, .8, (i, t, o) => { const k = t / .8; o.position.set(c.x, 1.2, c.z).addScaledVector(D[i], ease(k)); o.scale.setScalar(.1 * (1 - k)); }, bui());
  });
  /* 4. gió còn sót quay về dưới chân, tạo lại cơn gió nhỏ */
  F.wait(N.ve, () => { for (let i = 0; i < 7; i++) F.wait(i * .035, () => dai(F, .5, .3, MAUS[i % 4], .26, k => { const p = chan(), a = i / 7 * TAU, b = em(k * 1.25), q = a - k * 9, r = mix(0, 1.1, Math.min(1, k * 1.6)); return V(mix(c.x + Math.cos(a) * 3, p.x, b) + Math.cos(q) * r * b, mix(.8 + i % 3 * .6, p.y, b) + Math.sin(k * PI) * 1.2 * (1 - b), mix(c.z + Math.sin(a) * 3, p.z, b) + Math.sin(q) * r * b); }, .9, 18)); });
}
