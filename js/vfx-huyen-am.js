// Khúc Nhạc Tăng Tốc của Huyền Âm Nhạc Sư (id 16): chỉ buff tốc đánh, không có đạn, không gây sát thương.
// haoQuang16, song16: nốt nhạc, lông vũ và hạt sáng trôi quanh người lúc ngân nga. khucNhac: mỗi nhịp hát, khuông nhạc năm dòng cuộn quanh người, sóng âm có khối lan tới mép tầm, lông vũ bung ra.
// NhipNhanh: mọi thứ quanh đồng đội suốt lúc còn buff: vòng ma pháp sát đất, hạt sáng chạy vòng, nốt nhạc thoáng hiện, lớp sáng mỏng phủ thân, dải ánh sáng nối với chỗ phát ra tiếng hát; sóng quét qua thì thân sáng lên; hết buff thì vòng thu nhỏ và tan thành lông vũ.
// vetNhanh: khi đồng đội ra đòn, hai vệt cong quanh tay, vài hạt sáng và dư ảnh rất nhẹ của hai tay. Không có gì bay tới quái.
import * as THREE from 'three';
import { V, PI, TAU, ease, clamp, paint, radial, flat } from './vfx-dia-chan.js';
import { DUOI } from './duoi.js';
import { dan, long, nuong } from './vfx-cung-thu.js';
import { THAN, THANG } from './models.js';
const TOC_DO = 11, KEM = '#fff6fa', em = x => { x = clamp(x); return x * x * (3 - 2 * x); };
/* ---- hình vẽ: nốt đơn, nốt đôi (trắng ngọc trai, xanh băng), cánh hoa, mảnh pha lê, bụi sáng ---- */
const notNhac = (mau, vien, doi) => paint(96, x => { const ve = (c, w, b) => { x.fillStyle = x.strokeStyle = c; x.lineWidth = w; x.shadowColor = vien; x.shadowBlur = b; x.lineCap = x.lineJoin = 'round'; const dau = (a, y) => { x.save(); x.translate(a, y); x.rotate(-.35); x.beginPath(); x.ellipse(0, 0, 11 + (w - 6) / 2, 8 + (w - 6) / 2, 0, 0, 7); x.fill(); x.restore(); }; x.beginPath(); if (doi) { dau(28, 70); dau(61, 63); x.beginPath(); x.moveTo(38, 67); x.lineTo(38, 28); x.lineTo(71, 21); x.lineTo(71, 60); x.stroke(); x.beginPath(); x.moveTo(38, 36); x.lineTo(71, 29); x.stroke(); } else { dau(38, 70); x.beginPath(); x.moveTo(48, 67); x.lineTo(48, 21); x.quadraticCurveTo(52, 35, 67, 43); x.stroke(); } }; ve(vien, 13, 0); ve(mau, 6, 0); });
const NOT = [notNhac('#ffffff', '#d8609c', 0), notNhac('#ffe0ee', '#cf4f92', 1), notNhac('#ffffff', '#d8609c', 1), notNhac('#ffe0ee', '#cf4f92', 0)];
const BUI = paint(64, (x, h) => radial(x, h, [[0, '#ffffff'], [.2, '#fff2f8'], [.42, 'rgba(255,176,214,.85)'], [.7, 'rgba(248,140,192,.25)'], [1, 'rgba(248,140,192,0)']]));
const ANH = paint(256, (x, h) => { const g = x.createRadialGradient(h, h, 0, h, h, h); g.addColorStop(0, 'rgba(255,232,243,1)'); g.addColorStop(.5, 'rgba(255,184,216,.5)'); g.addColorStop(1, 'rgba(255,184,216,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); });
const duongSong = (x, h, r, bien, n, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 720; i++) { const a = i / 720 * TAU, q = h * (r + bien * Math.sin(a * n)); x.lineTo(h + Math.cos(a) * q, h + Math.sin(a) * q); } x.stroke(); };
// sóng âm lan rộng: đường sóng mềm, trong suốt
const SONG = paint(1024, (x, h) => { radial(x, h, [[0, 'rgba(255,176,212,0)'], [.55, 'rgba(255,176,212,0)'], [.93, 'rgba(255,176,212,.36)'], [.955, 'rgba(255,176,212,0)'], [1, 'rgba(255,176,212,0)']]); x.shadowColor = '#d8609c'; x.shadowBlur = 12; duongSong(x, h, .945, .012, 24, 11, '#ff9ccb'); x.shadowBlur = 0; duongSong(x, h, .945, .012, 24, 5, KEM); duongSong(x, h, .885, .014, 18, 4, 'rgba(240,120,176,.85)'); duongSong(x, h, .825, .012, 24, 3, 'rgba(255,246,250,.85)'); x.lineCap = 'round'; for (const [r, n, c] of [[.755, 7, 'rgba(255,246,250,.7)'], [.69, 5, 'rgba(240,120,176,.6)']]) for (let i = 0; i < n; i++) { x.strokeStyle = c; x.lineWidth = 3.5; x.beginPath(); for (let j = 0; j <= 60; j++) { const a = (i + .1 + j / 60 * .7) / n * TAU, q = h * (r + .008 * Math.sin(a * 21)); x.lineTo(h + Math.cos(a) * q, h + Math.sin(a) * q); } x.stroke(); } });
// vòng ma pháp dưới chân đồng đội: các đường tròn đồng tâm thanh mảnh, sáu đôi cánh lông vũ xen sáu nốt nhạc
const cuonLa = (x, k) => { for (const [g, l] of [[.25, 58], [.75, 50], [1.25, 40]]) { x.save(); x.translate(0, 20); x.rotate(k * g); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(k * 13, -l * .4, k * 9, -l * .85, 0, -l); x.bezierCurveTo(-k * 6, -l * .7, -k * 5, -l * .3, 0, 0); x.stroke(); x.restore(); } };
const VONG = paint(768, (x, h) => {
  radial(x, h, [[0, 'rgba(255,236,245,.5)'], [.5, 'rgba(255,206,228,.34)'], [.9, 'rgba(255,164,206,.5)'], [.955, 'rgba(255,164,206,.12)'], [1, 'rgba(255,164,206,0)']]); x.lineCap = x.lineJoin = 'round';
  const net = (w0, w1, c, b) => { x.shadowColor = '#d8488f'; x.shadowBlur = b; for (const [r, w] of [[.925, 9], [.87, 4], [.545, 6], [.5, 3]]) duongSong(x, h, r, 0, 1, w * w0 + w1, c); for (let i = 0; i < 12; i++) { x.save(); x.translate(h, h); x.rotate(i / 12 * TAU); x.translate(0, -h * .705); x.strokeStyle = x.fillStyle = c; x.lineWidth = 5 * w0 + w1; if (i % 2) { x.beginPath(); x.ellipse(-7, 22, 13 + w1 / 2, 9.5 + w1 / 2, -.35, 0, 7); x.fill(); x.beginPath(); x.moveTo(5, 19); x.lineTo(5, -30); x.quadraticCurveTo(9, -16, 25, -9); x.stroke(); } else { cuonLa(x, 1); cuonLa(x, -1); x.beginPath(); x.moveTo(0, -34); x.quadraticCurveTo(9, -20, 0, -6); x.quadraticCurveTo(-9, -20, 0, -34); x.fill(); } x.restore(); } for (let i = 0; i < 8; i++) { x.save(); x.translate(h, h); x.rotate(i / 8 * TAU); x.strokeStyle = c; x.lineWidth = 4 * w0 + w1; x.beginPath(); x.moveTo(0, -h * .1); x.quadraticCurveTo(h * .13, -h * .27, 0, -h * .45); x.quadraticCurveTo(-h * .13, -h * .27, 0, -h * .1); x.stroke(); x.restore(); } };
  net(1, 6, 'rgba(220,84,150,.75)', 8); net(1, 0, '#ffffff', 0); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; x.fillStyle = i % 2 ? '#ffffff' : '#ff9ccb'; x.beginPath(); x.arc(h + Math.cos(a) * h * .897, h + Math.sin(a) * h * .897, 5, 0, 7); x.fill(); }
});
const sprite = (map, op = 1) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: op })); m.raycast = () => {}; return m; };

/* ---- quanh người lúc ngân nga ---- */
const HONG = ['#f08db4', '#ffc4d8', '#fff2f6'], LONG = long(1, .19, .24, 7, HONG, '#ff9cc4'), LONGV = paint(64, (x, h) => { x.translate(h, h); x.rotate(.6); const g = x.createLinearGradient(0, -26, 0, 26); g.addColorStop(0, '#ff9ccb'); g.addColorStop(.5, '#ffe3ee'); g.addColorStop(1, '#ffffff'); x.fillStyle = g; x.shadowColor = '#d8609c'; x.shadowBlur = 5; x.beginPath(); x.moveTo(0, -27); x.bezierCurveTo(15, -12, 11, 14, 0, 22); x.bezierCurveTo(-11, 14, -12, -12, 0, -27); x.fill(); x.shadowBlur = 0; x.strokeStyle = '#e67bb0'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -20); x.lineTo(0, 28); x.stroke(); });
const NOTH = [notNhac('#ff86bf', '#ffffff', 0), notNhac('#ffa9d2', '#ffffff', 1), notNhac('#ff6fb0', '#ffffff', 0)];
// nốt nhạc hồng nhỏ nối nhau bay lên quanh người, lắc lư theo nhịp, kèm vài hạt sáng
export function haoQuang16(J) { J.bay = []; for (let i = 0; i < 15; i++) { const s = sprite(i < 10 ? NOTH[i % 3]() : BUI()); s.renderOrder = 5; J.body.add(s); J.bay.push(s); } }
export function song16(J, t, a) {
  if (!J.bay) return; J.bay.forEach((m, i) => { const not = i < 10, k = (t * (.2 + i % 3 * .03) + i * .381966) % 1, q = i * 2.39996 + k * 1.5, d = .85 + k * .4 + i % 3 * .1; m.position.set(Math.cos(q) * d + .09 * Math.sin(t * 2.6 + i), .75 + k * 2.9, Math.sin(q) * d); m.material.opacity = Math.min(1, k * 7) * Math.min(1, (1 - k) * 3.5); m.material.rotation = not ? Math.sin(t * 2.4 + i) * .24 : 0; m.scale.setScalar(not ? (.25 + i % 3 * .04) * (1 + a * .25) : .13); });
}

/* ---- mỗi nhịp hát: sóng âm lan tới đúng mép tầm, khuông nhạc cuộn quanh người ---- */
const QUET = [];   // sóng đang lan, để biết lúc nào nó chạm từng đồng đội
// vành sóng âm có khối: ống mảnh lượn lên xuống như hình sóng. so: số nhịp, bien: độ cao sóng
const vanhSong = (so, bien, r, mau) => { const P = []; for (let i = 0; i < 220; i++) { const a = i / 220 * TAU; P.push(V(Math.sin(a), bien * Math.sin(a * so), Math.cos(a))); } return nuong(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, true), 220, r, 5, true), mau); };
let SONG3; const nhacTruong = [3.05, 2.55];
export function khucNhac(F, u) {
  const g = V(u.x, 0, u.z), R = u.s?.range || u.d.range, T = R / TOC_DO; QUET.push({ x: u.x, z: u.z, R, T, t: 0, r: 0 }); [[0, 1, .9], [.26, .84, .55]].forEach(([t, s, op]) => F.wait(t, () => { flat(F, g, SONG, R * s / .945, T + .4, .17, 1, k => [Math.max(.06, ease(clamp(k * (T + .4) / T))), op * Math.min(1, k * 8) * Math.min(1, (1 - k) * 2.6)]); const L = F.list[F.list.length - 1], f = L.f; L.f = (k, dt) => { f(k, dt); L.m.rotation.y += dt * .5 || 0; }; }));
  SONG3 ||= [vanhSong(20, .035, .0045, ['#e0569a', '#ff9ccb', '#ffffff']), vanhSong(14, .05, .003, ['#ffb6d6', '#ffe0ec', '#ffffff'])];
  SONG3.forEach((geo, i) => F.wait(i * .16, () => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false })); m.renderOrder = 6; m.raycast = () => {}; const f = k => { const q = ease(k), z = Math.max(.05, R * (i ? .84 : .97) * q); m.position.set(g.x, .75 - .25 * i + .5 * Math.sin(k * PI), g.z); m.scale.set(z, Math.max(.05, z * (1 - k * .55)), z); m.rotation.y = k * (i ? -1.2 : 1.2); m.material.opacity = Math.min(1, k * 8) * Math.min(1, (1 - k) * 2.2); }; f(0); F.scene.add(m); F.list.push({ m, t: 0, T, f, end: () => m.material.dispose() }); }));
  if (F.list.length < 120) {
    // khuông nhạc: năm dòng song song cuộn từ ngực lên quanh người, nốt nhạc nằm trên dòng
    const q0 = u.uid * 1.7 + F.dem16 * 2.1 || 0, DAI = 1.15, duong = (k, d) => { const q = q0 + k * 6.6, rr = .9 + 1.15 * Math.sin(Math.min(1, k * 1.25) * PI / 2); return V(g.x + Math.sin(q) * (rr + d * .1), 1.35 + k * 2.0 + d * .19 + .12 * Math.sin(k * 11), g.z + Math.cos(q) * (rr + d * .1)); }; F.dem16 = (F.dem16 || 0) + 1;
    for (let d = -2; d <= 2; d++) F.ribbon(DAI, .085, d % 2 ? '#ff8fc2' : '#fff0f6', .5, k => duong(k, d), .95, 34, true);
    for (let i = 0; i < 4; i++) { const m = sprite(NOT[i]()), tre = .1 + i * .085; m.renderOrder = 7; F.own(m, DAI + .45, (o, k) => { const t = k * (DAI + .45), e = clamp((t - tre) / DAI); o.position.copy(duong(e, [-1, 1, 0, 2][i])); o.scale.setScalar(.72 * Math.min(1, e * 7)); o.material.opacity = Math.min(1, e * 8) * Math.min(1, (1 - k) * 3); }); }
    // lông vũ bung nhẹ rồi chao xuống
    dan(F, LONG, 9, 1.7, (i, t, o) => { const k = t / 1.7, q = i / 9 * TAU + q0, e = ease(clamp(k * 1.7)), f = t * 3.2 + i; o.position.set(g.x + Math.cos(q) * (.6 + 1.5 * e) + Math.sin(f) * .16, 2.1 + 1.0 * Math.sin(Math.min(1, k * 1.7) * PI / 2) - 2.2 * k * k, g.z + Math.sin(q) * (.6 + 1.5 * e)); o.rotation.set(1.1 + .5 * Math.sin(f), q + t, .8 * Math.cos(f)); o.scale.setScalar(.62 * Math.min(1, k * 7, (1 - k) * 3.5) + .001); });
  }
}

/* ---- đồng đội ra đòn: vệt cong ôm quanh người theo tay vung, hạt sáng, dư ảnh hai tay ---- */
export function vetNhanh(F, nhip, v, b) {
  if (F.list.length > 170) return; const { x, z } = v.J.body.getWorldPosition(V(0, 0, 0)), h = Math.min(3.4, v.cao || 3), g = Math.atan2(b.x - x, b.z - z), e = v.side || 1;
  [[1.25, .5, .26, '#ffffff', .95], [1.42, .38, .2, '#ffa6cf', .9], [1.12, .64, .1, '#ffe6b8', .85]].forEach(([r, y, w, c, op], i) => F.wait(i * .035, () => F.ribbon(.13, w, c, .2, k => { const a = g + e * (1.5 - k * 2.3); return V(x + Math.sin(a) * r, h * (y + .1 - k * .16), z + Math.cos(a) * r); }, op, 14, true)));
  for (let i = 0; i < 6; i++) { const a = g + (Math.random() - .5) * 1.6; nhip.hat(i % 3 ? 3 : 2, x + Math.sin(a) * 1.25, h * (.35 + Math.random() * .3), z + Math.cos(a) * 1.25, Math.sin(a) * 1.6, .7 + Math.random(), Math.cos(a) * 1.6, .34, i % 3 ? .36 : .3); }
  const tay = []; for (const k of ['la', 'ra']) v.J[k]?.traverse(m => { if (m.isMesh && (m.material === THAN || m.material === THANG)) tay.push(m); }); if (!tay.length || tay.length > 14) return;
  for (const t of [.03, .08]) F.wait(t, () => { const M = new THREE.MeshBasicMaterial({ color: '#ffdcea', transparent: true, opacity: .18, depthWrite: false }), G = new THREE.Group(); for (const m of tay) { const q = new THREE.Mesh(m.geometry, M); m.updateWorldMatrix(true, false); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.raycast = () => {}; G.add(q); } F.scene.add(G); F.list.push({ m: G, t: 0, T: .2, f: k => { M.opacity = .18 * (1 - k); }, end: () => M.dispose() }); });
}

/* ---- lớp sáng mỏng phủ thân: chỉ viền ngoài và một dải sáng trôi lên, màu gốc giữ nguyên ---- */
const phuSang = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: { t: { value: 0 }, a: { value: 0 }, f: { value: 0 }, h: { value: 4 } }, vertexShader: 'varying vec3 e; varying float y; void main(){ vec4 w = modelMatrix*vec4(position,1.), m = viewMatrix*w; y = w.y; e = m.xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform float t, a, f, h; varying vec3 e; varying float y; void main(){ vec3 N = normalize(cross(dFdx(e), dFdy(e))); float r = pow(1. - abs(dot(N, normalize(-e))), 3.), q = fract(t*.32)*1.5 - .25, b = exp(-pow((y/h - q)*7., 2.));
    gl_FragColor = vec4(mix(vec3(.95,.3,.62), vec3(1.,.72,.86), b*.5 + f*.2), a*(.02 + r*.2 + b*.1 + f*(.13 + r*.2)));
    #include <colorspace_fragment>
  }` });

/* ---- hạt: mỗi loại hình một đám điểm, từng hạt có cỡ và độ mờ riêng ---- */
const HAT = 700, dam = (scene, map) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(HAT * 3), 3)); g.setAttribute('q', new THREE.BufferAttribute(new Float32Array(HAT * 2), 2)); g.setDrawRange(0, 0); const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: map }, H: { value: 500 } }, vertexShader: 'attribute vec2 q; uniform float H; varying float a; void main(){ a = q.y; vec4 p = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*p; gl_PointSize = q.x*H*projectionMatrix[1][1]/-p.z; }', fragmentShader: 'uniform sampler2D m; varying float a; void main(){ vec4 c = texture2D(m, vec2(gl_PointCoord.x, 1. - gl_PointCoord.y)); c.a *= a; if (c.a < .01) discard; gl_FragColor = c;\n#include <colorspace_fragment>\n}' }));
  const v2 = new THREE.Vector2(); m.onBeforeRender = r => { m.material.uniforms.H.value = r.getDrawingBufferSize(v2).y / 2; }; m.frustumCulled = false; m.renderOrder = 5; m.raycast = () => {}; scene.add(m); return m; };

/* ---- dải ánh sáng mảnh nối tiếng hát với từng đồng đội ---- */
const TOI_DA = 60, DOT = 28;
const dayNoi = scene => { const P = [], I = []; for (let i = 0; i <= DOT; i++) { P.push(i / DOT, -1, 0, i / DOT, 1, 0); if (i < DOT) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); for (const [k, n] of [['A', 3], ['B', 3], ['K', 2]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(TOI_DA * n), n)); g.instanceCount = 0;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { t: { value: 0 } }, vertexShader: `attribute vec3 A, B; attribute vec2 K; uniform float t; varying float s, v, k, l; vec4 P(float x){ vec3 d = B - A, n = normalize(vec3(-d.z, .001, d.x)); float w = sin(x*3.1416); vec3 p = mix(A, B, x) + vec3(0., w*.35 + w*sin(x*9. - t*2.4 + K.y)*.13, 0.) + n*w*sin(x*7. + t*1.7 + K.y)*.22; return modelViewMatrix*vec4(p, 1.); }
    void main(){ s = position.x; v = position.y; k = K.x; l = length(B - A); vec4 p = P(s), q = P(s + .02); vec2 d = normalize(q.xy - p.xy + 1e-5); p.xy += vec2(-d.y, d.x)*v*.085; gl_Position = projectionMatrix*p; }`,
    fragmentShader: `uniform float t; varying float s, v, k, l; void main(){ float c = 1. - abs(v), e = smoothstep(0., .1, s)*smoothstep(1., .86, s), n = pow(.5 + .5*cos((s*l*.32 - t*.75)*6.2832), 7.); gl_FragColor = vec4(mix(vec3(.96,.42,.7), vec3(1.), smoothstep(.35,.75,c)), k*e*smoothstep(0.,.5,c)*(.42 + .55*n));
    #include <colorspace_fragment>
  }` })); m.frustumCulled = false; m.renderOrder = 4; m.raycast = () => {}; scene.add(m); return m; };

/* ---- quanh đồng đội trong lúc còn buff ---- */
export class NhipNhanh {
  constructor(scene) {
    const m = this.vong = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: VONG(), transparent: true, depthWrite: false, ...DUOI }), TOI_DA); m.count = 0; m.frustumCulled = false; m.renderOrder = 1; m.raycast = () => {}; scene.add(m);
    this.noi = dayNoi(scene); this.dam = [NOT[0](), NOT[1](), LONGV(), BUI()].map(q => dam(scene, q)); this.bay = []; this.co = new Map(); this.t = 0; this.o = new THREE.Object3D();
  }
  // loai: 0 1 nốt nhạc, 2 lông vũ, 3 hạt sáng
  hat(loai, x, y, z, vx, vy, vz, T, s) { if (this.bay.length < 500) this.bay.push({ loai, x, y, z, vx, vy, vz, T, s, t: 0 }); }
  phu(c, v) { c.mat = phuSang(); c.lop = []; const L = []; v.g.traverse(m => { if (m.isMesh && (m.material === THAN || m.material === THANG)) L.push(m); }); for (const m of L) { const q = new THREE.Mesh(m.geometry, c.mat); q.raycast = () => {}; q.renderOrder = 3; m.add(q); c.lop.push(q); } }
  // ban: [{ uid, x, z, h, v, den }] đồng đội đang được buff (v: hình trong trận, den: chỗ phát ra tiếng hát)
  update(ban, dt) {
    this.t += dt; const t = this.t, o = this.o, dang = new Set(ban.map(b => b.uid));
    for (const w of QUET) { w.t += dt; w.r0 = w.r; w.r = w.R * ease(clamp(w.t / w.T)); } while (QUET[0]?.t > QUET[0]?.T + 1) QUET.shift();
    for (const b of ban) { let c = this.co.get(b.uid); if (!c) { this.co.set(b.uid, c = { k: 0, f: 0 }); this.phu(c, b.v); } c.b = b; c.het = false; }
    for (const [id, c] of this.co) { const b = c.b; if (!dang.has(id)) { const w = b.v.J.body.getWorldPosition(new THREE.Vector3()); b.x = w.x; b.z = w.z; } if (!dang.has(id) && !c.het) { c.het = true; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = 1.3; this.hat(i % 2 ? 2 : 3, b.x + Math.cos(a) * r, .25, b.z + Math.sin(a) * r, -Math.cos(a) * .7, 1 + i % 3 * .5, -Math.sin(a) * .7, .9 + i % 4 * .12, i % 2 ? .42 : .34); } for (let i = 0; i < 3; i++) { const a = i * 2.1 + id; this.hat(i % 2, b.x + Math.cos(a), b.h * .5, b.z + Math.sin(a), 0, 1.7, 0, 1.1, .8); } }
      c.k = clamp(c.k + (dang.has(id) ? dt / .45 : -dt / 1.15)); c.f = Math.max(0, c.f - dt / .75); if (!c.k && !dang.has(id)) { for (const m of c.lop) m.removeFromParent(); c.mat.dispose(); this.co.delete(id); continue; }
      if (dang.has(id)) for (const w of QUET) { const d = Math.hypot(b.x - w.x, b.z - w.z); if (d <= w.r && d > w.r0) { c.f = 1; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t; this.hat(i < 2 ? i : i % 2 ? 2 : 3, b.x + Math.cos(a) * 1.15, b.h * (.25 + i % 3 * .16), b.z + Math.sin(a) * 1.15, -Math.sin(a) * .9, 1.1, Math.cos(a) * .9, .95, i < 2 ? .75 : .36); } } }
      const U = c.mat.uniforms; U.t.value = t + id * .37; U.a.value = em(c.k); U.f.value = c.f; U.h.value = b.h; }
    const L = [...this.co.values()].slice(0, TOI_DA), n = [0, 0, 0, 0], ghi = (j, x, y, z, s, a) => { if (n[j] >= HAT || a <= 0) return; const g = this.dam[j].geometry.attributes; g.position.setXYZ(n[j], x, y, z); g.q.setXY(n[j]++, s, a); };
    L.forEach(({ k, b, f }, i) => { const s = em(k), p = i * 1.3, Y = b.y || 0; o.rotation.set(0, t * .45 + p, 0); o.position.set(b.x, .17 + Y, b.z); o.scale.setScalar(1.5 * s + .001); o.updateMatrix(); this.vong.setMatrixAt(i, o.matrix);
      // hạt sáng chạy vòng: hai luồng ngược chiều sát mép vòng, mỗi luồng có đuôi nhỏ dần
      for (let j = 0; j < 12; j++) { const d = j < 6 ? 1 : -1, m = j % 6, a = p + d * (t * 1.9 - m % 3 * .17) + (m > 2 ? PI : 0), y = Y + (d > 0 ? .4 : b.h * .42); ghi(3, b.x + Math.cos(a) * 1.32 * s, y + Math.sin(a * 2 + t) * .14, b.z + Math.sin(a) * 1.32 * s, .4 - m % 3 * .09, s * (1 - m % 3 * .24)); }
      // nốt nhạc thoáng hiện rồi tan, luôn lệch hai bên
      for (let j = 0; j < 2; j++) { const q = (t * .3 + j * .5 + i * .23) % 1, e = j ? 1 : -1; ghi(j, b.x + e * (1.15 + .12 * Math.sin(q * 6)), Y + b.h * (.3 + q * .6), b.z + .3 * Math.sin(p + j * 2), .72, s * Math.max(0, Math.sin(q * PI) * 1.6 - .6)); }
      const G = this.noi.geometry.attributes, q = b.den; G.A.setXYZ(i, q.x, q.y, q.z); G.B.setXYZ(i, b.x, Y + Math.min(1.7, b.h * .45), b.z); G.K.setXY(i, s * (.8 + .2 * f), p); });
    this.bay = this.bay.filter(h => (h.t += dt) < h.T); for (const h of this.bay) { const k = h.t / h.T; h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; ghi(h.loai, h.x, h.y, h.z, h.s * Math.min(1, k * 8), Math.min(1, (1 - k) * 2)); }
    this.vong.count = L.length; this.vong.visible = L.length > 0; this.vong.instanceMatrix.needsUpdate = true; const N = this.noi; N.visible = L.length > 0; N.geometry.instanceCount = L.length; N.material.uniforms.t.value = t; for (const k of 'ABK') N.geometry.attributes[k].needsUpdate = true;
    this.dam.forEach((m, j) => { m.visible = n[j] > 0; m.geometry.setDrawRange(0, n[j]); m.geometry.attributes.position.needsUpdate = m.geometry.attributes.q.needsUpdate = true; });
  }
}
