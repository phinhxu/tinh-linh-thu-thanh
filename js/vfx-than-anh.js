// Chiêu của Thần Ảnh (id 2). chemThanAnh: đánh thường, nhát trăng khuyết. ultThanAnh: Ngàn Nhát Bóng Đêm, mốc giây ở NHIP2 trong js/ult.js.
import * as THREE from 'three';
import { nhip2 } from './ult.js';
import { makeFigure } from './models.js';
import { them } from './vfx-hoi-quy.js';
import { vomDem, nguyetThuc, vetDat } from './vfx-troi-dem.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, smoke, basic, facet, solid, flat, puff } from './vfx-dia-chan.js';
// trăng khuyết: lưỡi cong nhọn hai đầu, quét từ trên xuống rồi tan dần theo đuôi. m quay về phía người xem
export function khuyet(F, p, r, T, rz, flip, layers, order = 6) {
  const eye = F.eye || V(0, 20, 30), N = 30, A0 = 2.0, A1 = -1.35; layers.forEach(([c0, c1, thick, off, op], li) => {
    const P = [], C = new Float32Array((N + 1) * 8), I = [], a = new THREE.Color(c0), b = new THREE.Color(c1); for (let i = 0; i <= N; i++) { const s = i / N, t = A0 + (A1 - A0) * s, w = thick * Math.sin(PI * s ** .85) ** .9, R = 1 - off; P.push(Math.cos(t) * R, Math.sin(t) * R, 0, Math.cos(t) * (R - w), Math.sin(t) * (R - w) * .98, 0); if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 4)); g.setIndex(I); const m = new THREE.Mesh(g, basic({ vertexColors: true, depthTest: li < 1 })); m.frustumCulled = false; m.renderOrder = order + li; m.position.copy(p); m.lookAt(eye); m.rotateZ(rz); m.scale.set(r * flip, r, r);
    F.own(m, T, (o, k) => { const head = clamp(k * 3) * 1.12, tail = clamp((k - .4) / .6) * 1.1; for (let i = 0; i <= N; i++) { const s = i / N, v = op * clamp((head - s) * 9) * clamp((s - tail) * 5 + (tail ? 0 : 1)); C.set([a.r, a.g, a.b, v, b.r, b.g, b.b, v], i * 8); } g.attributes.color.needsUpdate = true; });
  });
}
const TRANG = [['#170d2a', '#3a2070', .34, -.07, .95], ['#5b28c8', '#8a4cf0', .24, 0, .95], ['#c08cff', '#8f55f5', .13, .015, 1], ['#ffffff', '#ead6ff', .055, .02, 1]];
// kiếm bóng: tinh thể đen dài, cạnh tím sáng, có ngạnh hai bên (cao 1, chân ở gốc)
const GUOM = (() => { const P = [], tri = (...a) => a.forEach(v => P.push(...v)), ring = (y, r) => [0, 1, 2, 3].map(i => [Math.cos(i * PI / 2) * r, y, Math.sin(i * PI / 2) * r * .7]), up = [0, 1, 0], a = ring(0, .045), b = ring(.24, .1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; tri(a[i], b[i], b[j]); tri(a[i], b[j], a[j]); tri(b[i], up, b[j]); } for (const k of [-1, 1]) { tri([k * .07, .2, 0], [k * .22, .34, 0], [k * .06, .3, .03]); tri([k * .07, .2, 0], [k * .06, .3, -.03], [k * .22, .34, 0]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return facet(g, ['#2a1650', '#1a0f2e', '#7a45d8', '#3a2070', '#2a1650', '#1f1238', '#160c28', '#160c28', '#4a2a94', '#5a2fb4', '#4a2794', '#c79dff', '#8a55ee', '#3a2070', '#c79dff', '#5b34a8']); })();
// lưỡi bóng: cánh đen cong nằm quanh vòng, chót vểnh lên, mép tím sáng
const CANH = (() => { const P = [], C = [], n = 9, c = [new THREE.Color('#120a20'), new THREE.Color('#2c1656'), new THREE.Color('#8a4df0')], at = (s, w) => { const a = s * .95, r = 1 + w - s * .06 + s * s * .16; return [Math.cos(a) * r, .02 + s * s * .3 + (w > 0 ? .03 : 0), Math.sin(a) * r]; }; for (let i = 0; i < n; i++) { const s = i / n, t = (i + 1) / n, w = q => .15 * Math.sin(PI * Math.min(1, q * .93 + .05)) ** .8; for (const [u, v, k0, k1] of [[-1, .25, 0, 1], [.25, .62, 1, 1], [.62, .8, 2, 2]]) { const A = at(s, w(s) * u), B = at(s, w(s) * v), D = at(t, w(t) * u), E = at(t, w(t) * v); P.push(...A, ...D, ...B, ...B, ...D, ...E); for (const q of [k0, k0, k1, k1, k0, k1]) C.push(c[q].r, c[q].g, c[q].b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; })();
// vòng đất: tâm trắng tím, mảnh vỡ tỏa ra, viền đôi sáng
const vongDat = paint(1024, (x, h) => {
  let q = 53; const R = () => (q = q * 16807 % 2147483647) / 2147483647, at = (a, r) => [h + Math.cos(a) * h * r, h + Math.sin(a) * h * r]; radial(x, h, [[0, 'rgba(120,70,220,.95)'], [.4, 'rgba(56,28,110,.92)'], [.86, 'rgba(24,12,46,.86)'], [.93, 'rgba(24,12,46,0)'], [1, 'rgba(0,0,0,0)']]);
  for (let i = 0; i < 44; i++) { const a = R() * TAU, r0 = .08 + R() * .35, r1 = r0 + .12 + R() * .3, w = .05 + R() * .13; x.fillStyle = ['rgba(200,160,255,.34)', 'rgba(122,69,216,.5)', 'rgba(20,10,40,.6)', 'rgba(236,220,255,.3)'][i % 4]; x.beginPath(); x.moveTo(...at(a, r0)); x.lineTo(...at(a + w, r0 + .06)); x.lineTo(...at(a + w * .3, r1)); x.closePath(); x.fill(); }
  const g = x.createRadialGradient(h, h, 0, h, h, h * .5); g.addColorStop(0, 'rgba(255,250,255,1)'); g.addColorStop(.3, 'rgba(222,190,255,.8)'); g.addColorStop(1, 'rgba(150,90,255,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2);
  for (const [r, w] of [[.93, 5], [.895, 2]]) for (const [c, k, b] of [['rgba(140,70,255,.7)', 3.4, 26], ['#c79dff', 1.7, 12], ['#ffffff', .7, 0]]) { x.strokeStyle = c; x.lineWidth = w * k; x.shadowColor = '#a05cff'; x.shadowBlur = b; x.beginPath(); x.arc(h, h, h * r, 0, TAU); x.stroke(); } x.shadowBlur = 0;
});
const chop = (F, p, s, T = .22) => { puff(F, p, soft, '#b57bff', T * 1.5, 7, (o, k) => [s * (1 + k * .5), .85 * (1 - k)]); puff(F, p, soft, '#ffffff', T, 11, (o, k) => [s * .45, 1 - k]); for (const [w, h] of [[.07, 1.5], [1.1, .06]]) F.add('octa', '#ffffff', T * 1.2, o => { o.position.copy(p); o.lookAt(F.eye); o.renderOrder = 12; }, (o, k) => o.scale.set(s * w * (1 - k), s * h * (1 - k), .02), 1); };

export function chemThanAnh(F, a, b) {
  const eye = F.eye || V(0, 20, 30), right = V(eye.z - b.z, 0, -(eye.x - b.x)).normalize(), flip = right.dot(V(b.x - a.x, 0, b.z - a.z)) >= 0 ? 1 : -1, g = V(b.x, Math.max(0, b.y - 1.4), b.z), hub = g.clone().addScaledVector(right, -flip * 1.5);
  /* bóng lướt tới, kiếm lớn cắm xuống trước mặt quái */
  F.ribbon(.12, .7, '#3a2070', .2, k => a.clone().lerp(V(hub.x, g.y + 1.2, hub.z), k), .9, 10); F.ribbon(.12, .22, '#d9b8ff', .16, k => a.clone().lerp(V(hub.x, g.y + 1.2, hub.z), k), 1, 10);
  solid(F, GUOM, .58, (m, k) => { const d = ease(clamp(k * 6)), up = clamp((k - .72) / .28); m.position.set(hub.x, g.y + 4.7 * 1 + 4 * (1 - d) - up * up * 5.2, hub.z); m.rotation.set(PI, .5, 0); m.scale.set(3.6, 4.7, 3.6); });
  /* nhát trăng khuyết khổng lồ quét từ trên xuống */
  F.wait(.08, () => {
    khuyet(F, V(hub.x, g.y + 2.35, hub.z), 2.75, .5, 0, flip, TRANG); chop(F, V(hub.x, g.y + 4.9, hub.z), 1.5, .2);
    F.wait(.1, () => { F.quake?.(.12); const e = V(b.x, g.y, b.z); chop(F, V(b.x, g.y + 1.2, b.z), 2, .18);
      if (g.y < 1) { flat(F, e, vongDat, 1.7, .5, .16, 1, k => [.5 + .5 * ease(clamp(k * 5)), Math.min(1, (1 - k) * 2)]); for (let i = 0; i < 5; i++) { const q = rnd(0, TAU), s = rnd(1.2, 1.9); solid(F, CANH, .45, (m, k) => { m.position.set(e.x, .1, e.z); m.rotation.y = q + k * 2; m.scale.set(s, s * 1.4 * (1 - k * k) + .01, s); }); } }
      F.rise(V(b.x, 0, b.z), 1.4, '#c79dff', { n: 6, s: .11, h: 3 + g.y, T: .6 }); });
  });
}

export function ultThanAnh(F, { u, a, c: at, foes }) {
  const c5 = u.level >= 5, N = nhip2(u), c = V(at.x, 0, at.z), R = N.r, END = N.xong + .75, f0 = foes.find(f => Math.hypot(f.x - c.x, f.z - c.z) < .1), hi = f0?.fly ? 4.6 : 1.5, home = V(a.x, 0, a.z);
  const vung = (p, D, T) => F.wait(D, () => { flat(F, p, vongDat, 2.6, T, .15, 1, k => [ease(clamp(k * 4)), Math.min(1, (1 - k) * 3)]); for (let i = 0; i < 6; i++) solid(F, CANH, T, (m, k) => { m.position.set(p.x, .08, p.z); m.rotation.y = i * 1.047 - k * 4; m.scale.set(2.1, 2.6 * Math.sin(PI * k) + .01, 2.1); }); F.rise(p, 1.6, '#c79dff', { n: 8, s: .14, h: 4, T: .7 }); });
  /* 1. chìm vào bóng, vệt đen lao sang giữa bầy quái */
  vung(home, 0, .6); F.wait(N.hien * .55, () => { const p = k => home.clone().lerp(c, k).setY(.5 + Math.sin(k * PI) * 1.2); F.ribbon(.22, 2, '#1d1038', .35, p, .95, 18); F.ribbon(.22, .55, '#b57bff', .28, p, 1, 18); });
  /* 2. vòng bóng đêm mở ra: lưỡi bóng xoáy, bảy thanh kiếm khổng lồ trồi lên */
  F.wait(N.hien, () => {
    const T = END - N.hien; F.quake?.(.35); chop(F, V(c.x, 1, c.z), 6, .3); flat(F, c, vongDat, R / .93, T, .17, 1, k => [ease(clamp(k * T / .3)), Math.min(1, (1 - k) * 4)]);
    flat(F, c, vongDat, R / .93, T, .2, 2, k => [ease(clamp(k * T / .3)), (.3 + .15 * Math.sin(k * 40)) * Math.min(1, (1 - k) * 4)], THREE.AdditiveBlending);
    for (let i = 0; i < 26; i++) { const q = i * 2.4, lay = i % 3, r = R * [.98, .8, .6][lay], hgt = [.5, .62, .5][lay] * rnd(.7, 1.3), sp = [1.5, 2.3, 3.2][lay], d = i * .008; F.wait(d, () => solid(F, CANH, T - d, (m, k) => { const t = k * (T - d), s = ease(clamp(t / .25)), o = clamp((1 - k) * 5); m.position.set(c.x, .1 - (1 - o) * 1.5, c.z); m.rotation.y = q - t * sp; m.scale.set(r, r * hgt * s + .01, r); })); }
    for (let i = 0; i < 7; i++) { const q = -PI * .5 + (i - 3) * .52, back = Math.cos((i - 3) * .52), x = c.x + Math.cos(q) * R * .82, z = c.z + Math.sin(q) * R * .82, H = 5.6 + 2.6 * Math.max(0, back) + (i % 2 ? -1.1 : 0), D = .12 + Math.abs(i - 3) * .05;
      F.wait(D, () => { solid(F, GUOM, T - D, (m, k) => { const t = k * (T - D), up = ease(clamp(t / .18)), out = clamp((t - (N.xong - N.hien - D) - .25) / .4); m.position.set(x, -H * (1 - up) - H * 1.1 * out * out, z); m.rotation.set(Math.sin(q) * .16, i * .7, -Math.cos(q) * .16); m.scale.set(H * .85, H, H * .85); }); chop(F, V(x, .6, z), 2.4, .25); puff(F, V(x, 1.4, z), soft, '#8a4df0', T - D, 3, (o, k) => [3.6, .5 * Math.min(1, k * 8) * Math.min(1, (1 - k) * 4)]); }); }
    for (let i = 0; i < 9; i++) { const q = i / 9 * PI + .17, x = c.x + Math.cos(q) * R * .86, z = c.z + Math.sin(q) * R * .86, H = rnd(1.5, 2.4); F.wait(.2 + i * .02, () => solid(F, GUOM, T - .4, (m, k) => { const t = k * (T - .4), out = clamp((k - .75) / .25); m.position.set(x, -H * (1 - ease(clamp(t / .15))) - H * 1.1 * out * out, z); m.rotation.set(Math.sin(q) * .4, i, -Math.cos(q) * .4); m.scale.set(H, H, H); })); }
    for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; puff(F, V(c.x, .6, c.z), smoke, i % 2 ? '#3a2070' : '#1d1038', T, 0, (o, k) => { const t = q - k * 2.5; o.position.set(c.x + Math.cos(t) * R * .92, .7, c.z + Math.sin(t) * R * .92); return [R * .55, .55 * Math.min(1, k * 6) * Math.min(1, (1 - k) * 3)]; }); }
    for (let i = 0; i < 4; i++) F.wait(i * .4, () => F.rise(c, R * .85, i % 2 ? '#c79dff' : '#7a45d8', { n: 9, s: .17, h: 6, T: 1 }));
  });
  /* 3. mười nhát chém chồng lên nhau, đúng nhịp sát thương */
  for (let i = 0; i < 10; i++) F.wait(i === 9 ? N.cuoi : N.chem + i * N.gian, () => { if (c5 && i === 9) return; khuyet(F, V(c.x + rnd(-.5, .5), hi + rnd(-.2, .9), c.z + rnd(-.4, .4)), 3.2 + i % 3 * .8, .34, i * 2.2, i % 2 ? 1 : -1, TRANG, 13); if (i % 3 === 0) { chop(F, V(c.x + rnd(-2, 2), hi, c.z + rnd(-1.5, 1.5)), 2.2, .16); F.quake?.(.2); } });
  /* 4. nhát cuối: trăng khuyết khổng lồ, vòng sáng quét ra */
  if (c5) nguyet(F, u, c, R, N, hi); else F.wait(N.xong, () => { F.quake?.(.6); khuyet(F, V(c.x, 3.4, c.z), 6.4, .6, .5, 1, TRANG, 18); khuyet(F, V(c.x, 3.4, c.z), 5.6, .55, .5, -1, TRANG, 18); chop(F, V(c.x, 2, c.z), 8, .35); F.ring(c, R * 1.25, '#e3c8ff', .5); F.wait(.1, () => F.ring(c, R * 1.1, '#8a4df0', .5)); });
  F.wait(N.xong + .5, () => vung(home, 0, .55));
}

/* ---- cấp 5, Nguyệt Thực Ngàn Nhát: trời thành đêm, trăng tím bị bóng che dần; bốn phân thân bóng thay nhau lướt qua giữa bầy quái theo từng nhát; trăng khuất hẳn thì trăng khuyết khổng lồ bổ xuống ---- */
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const mBong = () => new THREE.ShaderMaterial({ transparent: true, uniforms: { a: { value: 0 }, y: { value: 0 } }, vertexShader: 'varying vec3 n; varying float h; void main(){ vec4 w = modelMatrix*vec4(position,1.); h = w.y; n = normalize(normalMatrix*normal); gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: 'uniform float a, y; varying vec3 n; varying float h; void main(){ float f = pow(1. - abs(n.z), 1.5); vec3 c = mix(vec3(.012,.005,.035), vec3(.36,.14,.86), f); c = mix(c, vec3(.82,.66,1.), smoothstep(.75,1.,f)*.8); gl_FragColor = vec4(c, a*smoothstep(0.,.9,h - y));\n#include <colorspace_fragment>\n}' });
function nguyet(F, u, c, R, N, hi) {
  const eye = (F.eye || V(c.x, 14, c.z + 26)).clone(), E = eye.clone().sub(c).setY(0).normalize(), TR = c.clone().addScaledVector(E, -11).setY(9.2), T = N.tan + .55;
  vomDem(F, c, T, .7, .6, '#0a0420', '#3b1d78', '#e9dcff');
  // trăng hiện, bóng trượt qua, đủ ở N.du, nháy sáng khi trăng khuyết rời đi rồi tan
  F.wait(N.trang, () => nguyetThuc(F, TR, T - N.trang, t => { const s = t + N.trang, p = em((s - .7) / (N.du - .7)), ra = em((s - N.tan) / .5); return [p, em(t / .45) * (1 - ra), 7.6 * (.8 + .2 * ease(clamp(t / .6))) * (1 + .05 * em((s - N.du) / .3)), .9 * Math.max(0, 1 - Math.abs(s - N.xong + .2) / .16)]; }));
  // bốn phân thân: trồi lên quanh vòng, mỗi nhát một bóng lướt qua tâm sang bờ bên kia
  F.wait(N.than, () => { const M = [0, 1, 2, 3].map(mBong), H = M.map((m, i) => makeFigure(2, m)), T1 = N.xong + .35 - N.than, goc = i => i * PI / 2 + .6, cho = (i, n) => { const g = goc(i) + n * PI; return V(c.x + Math.cos(g) * R * .7, 0, c.z + Math.sin(g) * R * .7); };
    H.forEach(({ root, J }, i) => { const G = new THREE.Group(); G.add(root); root.traverse(m => { m.raycast = () => {}; m.frustumCulled = false; m.renderOrder = 5; }); const luot = []; for (let k = 0; k < 9; k++) if (k % 4 === i) luot.push(N.chem + k * N.gian - .07 - N.than);
      them(F, G, T1, t => { let n = 0, q = 0; for (const l of luot) { if (t >= l + .16) n++; else if (t > l) q = (t - l) / .16; } const A = cho(i, n), B = cho(i, n + 1), tan = em((t - (N.nhay - N.than)) / .4); G.position.copy(A).lerp(B, em(q)); G.position.y = -3.6 * (1 - em((t - i * .05) / .3)) + 5 * tan * tan; const h = q ? B.clone().sub(A) : c.clone().sub(A); G.rotation.y = Math.atan2(h.x, h.z); M[i].uniforms.a.value = .92 * em(t / .15) * (1 - tan); J.body.rotation.x = q ? .35 : .06; J.la.rotation.set(q ? -1.7 + q * 1.4 : -2.3, 0, -.2); J.ra.rotation.set(q ? .5 : -.4, 0, .5); J.cape.rotation.x = q ? .9 : .15 + .06 * Math.sin(t * 5 + i); }, () => M[i].dispose());
      luot.forEach((l, k) => F.wait(l, () => { const A = cho(i, k).setY(hi), B = cho(i, k + 1).setY(hi), P = q => A.clone().lerp(B, em(q)); F.ribbon(.16, 1.5, '#2a1258', .24, P, .8, 14, true); F.ribbon(.16, .3, '#e3c8ff', .2, P, 1, 14, true); })); }); });
  // nhát cuối: trăng khuyết tách khỏi vầng nguyệt thực, lao xuống tâm, xé một đường dài trên đất
  F.wait(N.xong - .2, () => { const P = k => TR.clone().lerp(V(c.x, 2.4, c.z), k * k); F.ribbon(.2, 4.4, '#2a1258', .3, P, .75, 16, true); F.ribbon(.2, 1.5, '#a56cff', .26, P, .95, 16, true); F.ribbon(.2, .4, '#ffffff', .2, P, 1, 16, true); });
  F.wait(N.xong, () => { F.quake?.(.75); const g = Math.atan2(E.x, E.z), K = V(c.x, 4.6, c.z); khuyet(F, K, 8.6, .75, .35, 1, TRANG, 18); F.wait(.07, () => khuyet(F, K, 7.2, .6, .35, -1, TRANG, 18)); chop(F, V(c.x, 1.8, c.z), 9, .32); vetDat(F, c, g + .35, R * 1.75, 1.7, .95);
    F.ring(c, R * 1.35, '#e3c8ff', .55); F.wait(.1, () => F.ring(c, R * 1.15, '#8a4df0', .55)); for (let i = 0; i < 3; i++) F.wait(i * .1, () => F.rise(c, R * .9, i % 2 ? '#c79dff' : '#efe2ff', { n: 12, s: .17, h: 7, T: 1.1 })); });
}
