// Chiêu của Phong Linh (id 1), chỉ có gió. phongNhan: đánh thường, mốc giây ở NHAN. phongLuan: tuyệt chiêu Phong Luân, mốc giây ở NHIP1 trong js/ult.js.
// dang1, ult1: động tác tay.
import * as THREE from 'three';
import { NHIP1 } from './ult.js';
import { V, PI, TAU, rnd, ease, clamp, paint, soft, puff } from './vfx-dia-chan.js';
import { dan } from './vfx-cung-thu.js';
import { DUOI } from './duoi.js';
export const NHAN = { vung: .22, bay: .3, tan: .16 };   // gom gió ở cổ tay rồi vung, thời gian lưỡi gió bay hết tầm, tan. vung khớp wind trong js/data.js, bay khớp sim.js
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, TR = '#ffffff', KEM = '#cfeaff', SAM = '#4da6f2';   // trắng, xanh băng, xanh dương

const dai = (F, T, w, c, life, path, op, n) => F.ribbon(T, w * 1.25, c, life, path, op, n, true);   // dải khí thon cả hai đầu

/* ---- động tác ---- */
export function dang1(J, side) {
  const q = J.at ?? 9; if (q > .85) return; const w = em(q / .09) * (1 - em((q - .5) / .35)), v = em((q - .15) / .12), A = J[side < 0 ? 'la' : 'ra'];
  A.rotation.set(mix(A.rotation.x, mix(-.35, -1.62, v), w), 0, side * mix(.05, mix(1.45, -.3, v), w)); { const E = J[side < 0 ? 'el' : 'er']; E.rotation.x *= 1 - .92 * w; E.rotation.z *= 1 - w; } J.body.rotation.y = side * mix(.55, -.5, v) * w; J.body.rotation.x = .16 * v * w;
}
export function ult1(J, t) {
  const N = NHIP1; if (t > N.het) { J.gust.scale.setScalar(1); return false; } const vao = em(t / .7), ve = 1 - em((t - N.het + .55) / .5), k = vao * ve, dang = em((t - N.tach + .3) / .25), day = em((t - N.tach) / .2) * (1 - em((t - N.tach - .55) / .4)), khep = em((t - N.nen) / .25), bung = em((t - N.no + .04) / .12) * (1 - em((t - N.no - .4) / .4));
  const s = clamp(t / N.tach), q = s * s * 26 + Math.max(0, t - N.tach) * 9; J.gust.rotation.y -= q; J.coil.rotation.y -= s * s * 2.2 * ve;   // cơn gió dưới chân quay nhanh dần
  J.gust.scale.setScalar(t < N.tach ? 1 + .5 * em(t / N.tach) : Math.max(.001, em((t - N.ve - .3) / .35)));                                          // tách khỏi chân, cuối chiêu mọc lại
  J.body.position.y += (1.35 * vao - .2 * day) * ve + Math.sin(t * 3) * .05 * k; J.body.rotation.set((-.08 * dang + .24 * day + .1 * khep - .16 * bung) * k, 0, 0);
  for (const [n, e] of [['la', -1], ['ra', 1]]) { let x = mix(-.45, -.15, dang), z = mix(.45, 1.5, dang); x = mix(x, -1.5, day); z = mix(z, .35, day); x = mix(x, -1.5, khep); z = mix(z, -.42, khep); x = mix(x, -.6, bung); z = mix(z, 1.3, bung); J[n].rotation.set(mix(J[n].rotation.x, x, k), 0, mix(J[n].rotation.z, e * z, k)); }
  J.el.rotation.x *= 1 - .85 * k; J.er.rotation.x *= 1 - .85 * k; J.head.rotation.x = -.08 * k; J.ll.rotation.x += .15 * k; J.rl.rotation.x += .22 * k; return true;
}

/* ---- vật liệu khí lưu: dải trong suốt có vệt trắng chạy dọc ---- */
const VAO = 'gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);', RA = '\n#include <colorspace_fragment>\n';
const khi = (vert, frag, u) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: Object.fromEntries(Object.entries({ t: 0, a: 1, ...u }).map(([k, v]) => [k, { value: v }])), vertexShader: vert, fragmentShader: frag });
const DIA = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2);
/* ---- lưỡi gió hình lưỡi liềm: cong về phía +z, hai mũi nhọn, trong suốt, có dòng khí bên trong ---- */
const liem = (A, day) => { const P = [], U = [], I = [], M = 48, S = 4; for (let i = 0; i <= M; i++) { const q = i / M * 2 - 1, a = q * A, th = day * Math.cos(q * PI / 2) ** .85; for (let j = 0; j <= S; j++) { const r = 1 - th * (1 - j / S); P.push(Math.sin(a) * r, 0, Math.cos(a) * r - .75); U.push(i / M, j / S); if (i < M && j < S) { const o = i * (S + 1) + j; I.push(o, o + 1, o + S + 1, o + 1, o + S + 2, o + S + 1); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
const LIEM = liem(1.5, .6);
const matLiem = () => khi(`varying vec2 w; void main(){ w = uv; vec3 p = position; ${VAO} }`, `uniform float t,a; varying vec2 w; void main(){ float v = w.y, x = w.x, mu = smoothstep(0.,.1,x)*smoothstep(1.,.9,x), ed = smoothstep(.7,.84,v), rim = smoothstep(.95,.985,v), l = smoothstep(.55,1.,sin(v*21. + sin(x*8. - t*18.)*.9))*(.6 + .4*sin(x*14. - t*26.)); vec3 k = mix(vec3(.08,.36,.92), vec3(.4,.76,1.), v); k = mix(k, vec3(.96,.99,1.), clamp(ed + l*.8,0.,1.)); k = mix(k, vec3(.1,.42,.92), rim); gl_FragColor = vec4(k, a*clamp(smoothstep(0.,.35,v)*.62 + ed*.5 + l*.4*smoothstep(0.,.25,v),0.,1.)*mix(.75,1.,mu)); ${RA} }`);
const luoi = (F, geo, T, f, order = 7) => { const m = new THREE.Mesh(geo.clone(), matLiem()); m.renderOrder = order; m.frustumCulled = false; m.rotation.order = 'YXZ'; const t0 = rnd(0, 5); F.own(m, T, (o, k) => { o.material.uniforms.t.value = t0 + k * T; o.material.uniforms.a.value = f(o, k); }); };
const bui = () => new THREE.MeshBasicMaterial({ color: '#d4eeff', transparent: true, opacity: .95, depthWrite: false });
const SAO = new THREE.OctahedronGeometry(1);

/* ---- hoa văn ---- */
const xoay = paint(512, (x, h) => { x.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a0 = i * 2.4, c = i % 3 ? '255,255,255' : '84,166,242', w = 3 + i % 4 * 4; for (let j = 0; j < 40; j++) { const q = j / 40, r = h * mix(.96 - i % 5 * .06, .06, q), a = a0 + q * 5; x.strokeStyle = `rgba(${c},${Math.sin(q * PI) * .75})`; x.lineWidth = w * (1 - q * .6); const q2 = (j + 1.3) / 40, r2 = h * mix(.96 - i % 5 * .06, .06, q2), b = a0 + q2 * 5; x.beginPath(); x.moveTo(h + Math.cos(a) * r, h + Math.sin(a) * r); x.lineTo(h + Math.cos(b) * r2, h + Math.sin(b) * r2); x.stroke(); } } });
const cat = (F, p, s = 1) => { puff(F, p, soft, '#b4deff', .2, 8, (o, k) => [1.9 * s, .7 * (1 - k)]); for (const z of [.5, -.75]) F.add('octa', TR, .17, o => { o.position.copy(p); o.lookAt(F.eye); o.rotateZ(z); o.renderOrder = 11; }, (o, k) => o.scale.set(1.7 * s * (.5 + .5 * k) * (1 - k * .6), .05 * (1 - k), .02), 1); const A = Array.from({ length: 6 }, () => V(rnd(-1, 1), rnd(-.3, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(.8, 1.7) * s)); dan(F, SAO, 6, .3, (i, t, o) => { const k = t / .3; o.position.copy(p).addScaledVector(A[i], ease(k)); o.scale.setScalar(.08 * (1 - k)); }, bui()); };

export function phongNhan(F, a, b, u) {
  const N = NHAN, J = F.noi?.(u.uid), ben = u.ben > 0 ? 1 : -1, w = Math.atan2(b.x - a.x, b.z - a.z), d = V(Math.sin(w), 0, Math.cos(w)), P = V(a.x + d.x, a.y - .8, a.z + d.z), tim = () => { const A = J?.[ben < 0 ? 'el' : 'er']; if (A) { A.updateWorldMatrix(true, false); A.localToWorld(P.set(0, -.6, 0)); } return P; };
  /* gió xoáy quanh cổ tay, gom thành vòng nhỏ */
  for (let i = 0; i < 2; i++) dai(F, N.vung, .16, i ? TR : SAM, .12, k => { const q = i * PI + k * 11, r = .75 * (1 - k * .5); tim(); return V(P.x + Math.cos(q) * r, P.y + (k - .5) * .4, P.z + Math.sin(q) * r); }, .95, 14);
  puff(F, P, xoay, KEM, N.vung + .05, 8, (o, k) => { o.position.copy(tim()); o.material.rotation -= .5; return [1.5 * ease(k), .95 * Math.min(1, (1 - k) * 5)]; });
  /* lưỡi gió bay thẳng, xuyên qua hàng quái, hết tầm thì tan thành sợi khí */
  F.wait(N.vung, () => {
    const s = V(a.x + d.x * .7, a.y - .9, a.z + d.z * .7), e = V(b.x, 1.35, b.z), T = N.bay + N.tan, at = t => s.clone().lerp(e, Math.min(1, t / N.bay)).addScaledVector(d, Math.max(0, t - N.bay) * 5), side = V(d.z, 0, -d.x);
    luoi(F, LIEM, T, (m, k) => { const t = k * T, z = 1.9 * (.65 + .35 * ease(clamp(t / .1))), x = clamp((t - N.bay) / N.tan); m.position.copy(at(t)); m.rotation.set(.16, w, ben * (.34 - .4 * k)); m.scale.set(z * (1 + x * .25), z, z * (1 - x * .4)); return 1 - x; });
    for (const [x, c, W] of [[-1.05, TR, .13], [1.05, TR, .13], [-.5, '#8ccaff', .22], [.45, '#6bb8fb', .22], [0, TR, .11]]) dai(F, N.bay, W, c, .17, k => at(k * N.bay).addScaledVector(side, x).addScaledVector(d, -Math.abs(x) * .6).add(V(0, -x * ben * .3 + Math.sin(k * 12 + x) * .08, 0)), .8, 12);
    for (const q of u.trung || []) F.wait(q.t, () => cat(F, V(q.x, q.fly ? 4.6 : 1.3, q.z), .9));
    F.wait(N.bay, () => { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .8; dai(F, .22, .15, i % 2 ? KEM : TR, .18, k => e.clone().addScaledVector(side, x * (1 + k * .5)).addScaledVector(d, k * 1.5).add(V(0, Math.sin(k * 4 + i) * .4, 0)), .8, 10); } });
  });
}

/* ========== TUYỆT CHIÊU: PHONG LUÂN ========== */
// mọi luồng gió dệt từ sợi mảnh: mỗi sợi là một vệt sao chổi chạy theo cung, đầu sáng đuôi mờ, nền chỉ ửng xanh rất nhẹ
const SOI = `float ba(float n){ return fract(sin(n*127.1 + 11.7)*43758.55); } float soi(float R, float g, float t, float hang, float day){ float b = floor(R), f = R - b, i = mod(b, hang), h = ba(i), k = ba(i + 31.), n = 1. + floor(h*2.), u = fract(g*n - t*(.5 + .6*k) + h*7.), w = max(day*(.55 + .9*k), fwidth(R)*.75); return exp(-pow((f - .5)/w, 2.))*smoothstep(.12,.9,u)*smoothstep(1.,.965,u)*min(1., day*1.6/w + .25); }
const vec3 XANH = vec3(.07,.36,.92), LAM = vec3(.36,.74,1.), TRANG = vec3(.96,.99,1.);`;
const soiMat = (vert, frag, u, them) => Object.assign(khi(vert, `uniform float t, a, no; varying vec2 w; ${SOI} void main(){ ${frag} ${RA} }`, { no: 0, ...u }), them);
// mặt bánh xe: sợi xoáy hai lớp ngược nhịp, lòng rỗng, vành ngoài là một nét sáng mảnh
const matMat = () => soiMat(`varying vec2 w; void main(){ w = position.xz; vec3 p = position; ${VAO} }`, `float r = length(w), g = atan(w.y,w.x)/6.28318; if (r > 1.) discard; float bao = smoothstep(.2,.62,r)*smoothstep(1.,.93,r), q1 = soi(r*13. + g*3., g, t, 3., .36), s = soi(r*13. + g*3., g, t, 3., .13) + soi(r*21. - g*5., g + .3, t*1.35, 5., .12)*.8, v = exp(-pow((r - .95)/.016,2.))*(.35 + .65*pow(.5 + .5*sin(g*12.566 - t*5.),2.)); s = s*bao + v; gl_FragColor = vec4(mix(mix(XANH, LAM, smoothstep(.95,.3,r)*.8 + q1*.2), TRANG, clamp(s*1.3,0.,1.)), a*clamp(s + bao*(.26 + .4*q1) + smoothstep(.12,.0,abs(r - .93))*.25, 0., 1.));`);
// lưng bánh xe: sợi chạy vòng quanh thân, tan dần về hai mép
const matLung = () => soiMat(`varying vec2 w; void main(){ w = uv; vec3 p = position; p.xz *= 1. - .1*(uv.y-.5)*(uv.y-.5)*4.; ${VAO} }`, `float m = smoothstep(0.,.35,w.y)*smoothstep(1.,.65,w.y), s = soi(w.y*9. + w.x*2., w.x, t, 2., .14) + soi(w.y*15. - w.x*3., w.x + .4, t*1.4, 3., .12)*.8, q1 = soi(w.y*9. + w.x*2., w.x, t, 2., .4); gl_FragColor = vec4(mix(mix(XANH, LAM, .65), TRANG, clamp(s*1.3,0.,1.)), a*m*clamp(s*.95 + .12 + q1*.35, 0., 1.));`);
// hoa gió trên mặt đất lúc nổ: các cánh xoắn mở ra theo no (0..1), chỉ một viền mảnh ngoài cùng
const matHoa = () => soiMat(`varying vec2 w; void main(){ w = position.xz; vec3 p = position; ${VAO} }`, `float r = length(w), g = atan(w.y,w.x)/6.28318; if (r > 1.) discard; float q = r/max(no,.001), x = g*7. + pow(r,.7)*4.2 - t*.5, f = abs(fract(x) - .5)*2., canh = smoothstep(.15,1.,f), song = pow(smoothstep(.86,1.,f), 2.), bao = smoothstep(.1,.35,r)*smoothstep(1.,.8,q), s = soi(r*16. - g*4., g, t*1.2, 4., .1)*bao*.8 + song*bao*.95, v = exp(-pow((q - .965)/.014,2.)) + exp(-pow((q - .9)/.006,2.))*.5; gl_FragColor = vec4(mix(mix(XANH, LAM, canh), TRANG, clamp(s + v,0.,1.)), a*clamp(s + v*.95 + canh*canh*bao*.62 + bao*.16 + smoothstep(.72,.96,q)*.24, 0., 1.)*step(q,1.));`, {}, DUOI);
const LUNG = new THREE.CylinderGeometry(1, 1, 2, 64, 1, true), LIEM2 = liem(1.25, .2);
// duong: điểm trên đường quái, bánh xe gió lăn ngược từ đầu đàn ra sau rồi vòng lại giữa. c: tâm nổ
export function phongLuan(F, { u, duong, c: at }) {
  const N = NHIP1, J = F.noi?.(u.uid), c = V(at.x, 0, at.z), R = N.r, L = V(u.x, 1.2, u.z), chan = () => { if (J?.body) { J.body.updateWorldMatrix(true, false); J.body.localToWorld(L.set(-.3, -.2, 0)); } return L; }, MAUS = ['#ffffff', '#8fd0ff', '#3d9df2'], soi3 = (T, i, life, path, w = .1, op = .95, n = 20) => dai(F, T, 1.5 * w * (i % 3 ? .75 : 1), MAUS[i % 3], life, path, op, n);
  /* 1. dưới đuôi mở một vòng gió nhỏ, lớn dần; vài sợi mảnh cuộn vào */
  for (let i = 0; i < 6; i++) F.wait(i * .13, () => { const t0 = i * .13; soi3(.55, i, .3, k => { const p = chan(), t = t0 + k * .55, r = .6 + t * 1.35, q = i * 2.1 - t * t * 7 - k * 4.5; return V(p.x + Math.cos(q) * r, p.y + .1 + Math.sin(k * PI) * .45, p.z + Math.sin(q) * r); }, .09); });
  /* 2. vòng gió tách ra, dựng thành bánh xe rồi lăn dọc đường quái */
  const n = duong.length - 1, vi = k => { const q = clamp(k) * n, i = Math.min(n - 1, Math.floor(q)), a = duong[i], b = duong[i + 1]; return [mix(a.x, b.x, q - i), mix(a.z, b.z, q - i), Math.atan2(b.x - a.x, b.z - a.z)]; };
  const g = new THREE.Group(), G = new THREE.Group(); g.add(G); g.rotation.order = 'YXZ'; const phan = [], gan = (geo, mat, y, s, sp, op, kieu) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = 6 + phan.length % 3; m.frustumCulled = false; m.raycast = () => {}; G.add(m); phan.push({ m, y, s, sp, op, kieu }); };
  gan(DIA, matMat(), 0, 1, 1.1, 1, 'dia'); gan(DIA, matMat(), .85, .9, 1.2, 1, 'mat'); gan(DIA, matMat(), 0, 1, 1.5, .55, 'mat'); gan(DIA, matMat(), -.85, .9, 1.2, .5, 'mat'); gan(LUNG, matLung(), 0, 1, 1.3, .95, 'lung'); gan(LUNG, matLung(), 0, .6, 1.9, .45, 'lung');
  const lan0 = N.tach + N.di, TT = N.no, P = V(0, 0, 0), S = V(0, 0, 0); let hg = Math.atan2(duong[0].x - u.x, duong[0].z - u.z), quay2 = rnd(0, 9), tr = 0, coS = false; F.scene.add(g);
  const f = k => {
    const t = k * TT, dt = Math.max(0, t - tr); tr = t; const dung = em((t - N.tach - .02) / (N.di + .12)), lan = clamp((t - lan0) / N.quet), nen = em((t - N.nen) / (N.no - N.nen - .06)), no = t < N.tach ? .45 + 1.55 * em(t / N.tach) : 2.15;
    if (t < N.tach) P.copy(chan()); else { if (!coS) { S.copy(chan()); coS = true; } const [x, z, r] = vi(lan), b = em((t - N.tach) / N.di); let e = r - hg; e = Math.atan2(Math.sin(2 * e), Math.cos(2 * e)) / 2; hg += e * Math.min(1, dt * 14) * (b > .5 ? 1 : 0); P.set(mix(S.x, x, b), mix(S.y, 2.2, b) + Math.sin(b * PI) * .5, mix(S.z, z, b)); if (t > N.nen) P.lerp(V(c.x, 2.2, c.z), nen); }
    quay2 += dt * (.5 + 1.1 * clamp(t / N.tach) + nen * 1.6); g.position.copy(P); g.rotation.set(0, hg + PI / 2, 0); G.rotation.set(dung * PI / 2, 0, 0); const z = no * (1 - nen * .8); G.scale.set(z, 1, z); g.visible = t > .1;
    for (const o of phan) { const day = mix(.1, 1.15 * (1 - nen * .7), dung), M = o.m, U = M.material.uniforms; U.t.value = quay2 * o.sp; M.position.y = o.y * day; M.scale.set(o.s, o.kieu === 'lung' ? day : 1, o.s); U.a.value = o.op * Math.min(1, t * 3) * (o.kieu === 'dia' ? 1 - dung : dung) * (1 - .5 * nen); M.visible = U.a.value > .02; }
  }; f(0); F.list.push({ m: g, t: 0, T: TT, f, end: () => phan.forEach(o => o.m.material.dispose()) });
  F.wait(N.tach, () => { const p = chan().clone(), d = duong[0], a = Math.atan2(d.x - p.x, d.z - p.z); for (let i = 0; i < 4; i++) { const e = (i - 1.5) * .55; soi3(N.di, i, .26, k => V(mix(p.x, d.x, k) + Math.cos(a) * e, mix(p.y, 2.2, k) + Math.sin(k * PI) * (.4 + i % 2 * .4), mix(p.z, d.z, k) - Math.sin(a) * e), .1, .9, 16); } });
  F.wait(lan0, () => {
    const Q = N.quet;
    // ba sợi dài cuộn quanh vành, để lại vệt lụa mảnh phía sau
    for (let i = 0; i < 3; i++) soi3(Q, i, .34, k => { const [x, z, r] = vi(k), q = i * 2.1 - k * 14, o = (i - 1) * .75; return V(x + Math.cos(r) * o + Math.sin(r) * Math.cos(q) * 2.3, 2.2 + Math.sin(q) * 2.05, z - Math.sin(r) * o + Math.cos(r) * Math.cos(q) * 2.3); }, .11, .85, 34);
    // lưỡi gió mảnh tạt nhẹ sang hai bên
    for (let i = 0; i < 7; i++) F.wait((i + .3) / 7 * Q, () => { const [x, z, r] = vi((i + .3) / 7), e = i % 2 ? 1 : -1, y = .9 + i % 3 * .55; luoi(F, LIEM2, .42, (o, k) => { const d = 1 + ease(k) * 2; o.position.set(x + Math.cos(r) * e * d, y, z - Math.sin(r) * e * d); o.rotation.set(.12, r + e * (PI / 2 - k * .9), e * .25); o.scale.setScalar(1.05 * (.7 + .4 * ease(k))); return Math.min(1, k * 8) * (1 - em((k - .35) / .65)) * .9; }); });
    const A = Array.from({ length: 22 }, (_, i) => ({ k: i / 22 * .85, q: rnd(0, TAU), r: rnd(1.5, 2.6), y: rnd(-1, 1) })); dan(F, SAO, 22, Q + .3, (i, t, o) => { const e = A[i], k = (t - e.k * Q) / .5; if (k <= 0 || k >= 1) return; const [x, z, r] = vi(t / Q), q = e.q - t * 8; o.position.set(x + Math.cos(r) * e.y + Math.sin(r) * Math.cos(q) * e.r, Math.max(.2, 2.2 + Math.sin(q) * e.r), z - Math.sin(r) * e.y + Math.cos(r) * Math.cos(q) * e.r); o.scale.setScalar(.055 * Math.sin(k * PI)); }, bui());
  });
  /* 3. nén: sợi gió rút vào giữa, chỉ còn một đốm sáng */
  F.wait(N.nen, () => { const W = N.no - N.nen, p = V(c.x, 2.2, c.z); for (let i = 0; i < 9; i++) soi3(W, i, .2, k => { const e = em(k), r = 3.4 * (1 - e) + .08, q = i * .698 - k * 5.5; return V(c.x + Math.cos(q) * r, mix(.5 + i % 4 * 1.05, 2.2, e), c.z + Math.sin(q) * r); }, .09, .95, 20); puff(F, p, soft, '#8fceff', W, 9, (o, k) => [.6 + 1.5 * k * k, .75 * k]); puff(F, p, soft, '#ffffff', W, 12, (o, k) => [.25 + .8 * k * k, k]); });
  /* 4. nở: hoa gió xoắn mở trên mặt đất, các sợi lụa vút lên rồi cong ra ngoài như cánh hoa */
  F.wait(N.no, () => {
    F.quake?.(.35); const p = V(c.x, 1.7, c.z), T = .95, m = new THREE.Mesh(DIA, matHoa()); m.position.set(c.x, .2, c.z); m.scale.set(R, 1, R); m.renderOrder = 2; m.frustumCulled = false; m.raycast = () => {};
    const q0 = rnd(0, 5); F.own(m, T, (o, k) => { const U = o.material.uniforms; U.t.value = q0 + k * T * .9; U.no.value = .12 + .88 * ease(clamp(k / .55)); U.a.value = 1 - em((k - .45) / .55); o.rotation.y = -k * .7; });
    puff(F, p, soft, '#a9daff', .26, 9, (o, k) => [4.6 * (1 + k * .5), .75 * (1 - k)]); puff(F, p, soft, '#ffffff', .14, 12, (o, k) => [2.4, 1 - k]);
    for (let i = 0; i < 14; i++) { const q = i / 14 * TAU, cao = i % 2 ? 3.3 : 2.1, xa = R * (i % 2 ? .62 : .88); F.wait(i % 2 * .05, () => soi3(.48, i, .34, k => { const e = ease(k), r = .25 + xa * e, a = q + e * 1.15; return V(c.x + Math.cos(a) * r, .35 + Math.sin(Math.min(1, k * 1.08) * PI) * cao * (1 - .25 * k), c.z + Math.sin(a) * r); }, .12, .95, 24)); }
    const D = Array.from({ length: 26 }, () => V(rnd(-1, 1), rnd(.1, .9), rnd(-1, 1)).normalize().multiplyScalar(rnd(2.5, R * .9))); dan(F, SAO, 26, .85, (i, t, o) => { const k = t / .85; o.position.set(c.x, 1, c.z).addScaledVector(D[i], ease(k)); o.position.y -= k * k * .8; o.scale.setScalar(.06 * Math.sin(Math.min(1, k + .15) * PI)); }, bui());
  });
  /* 5. vài sợi gió quay về dưới đuôi, dựng lại vòng gió nhỏ */
  F.wait(N.ve, () => { for (let i = 0; i < 4; i++) F.wait(i * .06, () => soi3(.5, i, .3, k => { const p = chan(), a = i / 4 * TAU, b = em(k * 1.25), q = a - k * 7, r = mix(0, .95, Math.min(1, k * 1.6)); return V(mix(c.x + Math.cos(a) * 2.4, p.x, b) + Math.cos(q) * r * b, mix(.8 + i % 3 * .5, p.y, b) + Math.sin(k * PI) * 1.1 * (1 - b), mix(c.z + Math.sin(a) * 2.4, p.z, b) + Math.sin(q) * r * b); }, .1)); });
}
