// Model Song Xà (id 33): cặp song xà, trên người dưới rắn, một trắng một xanh lá, mỗi người một thanh kiếm.
// Khớp: "dA" "dB" cả người và đuôi của từng người, "tA" thân trên bạch xà, "head" "la" "ia" đầu, tay cầm kiếm, tay trong; "tB" "head2" "ra" "ib" của thanh xà. "sa" "sb" kiếm, "sp" hai linh xà bay quanh, "dat" vòng sáng dưới đất.
import { DUOI } from './duoi.js';
import * as THREE from 'three';
import { nhip33 } from './ult.js';
export const PIVOT33 = { body: [0, 0, 0], dA: [-.76, 0, 0], tA: [0, 1.2, 0, 'dA'], head: [0, 1.12, 0, 'tA'], la: [-.5, .84, 0, 'tA'], ia: [.5, .84, 0, 'tA'], sa: [0, -.84, .05, 'la'], dB: [.76, 0, 0], tB: [0, 1.2, 0, 'dB'], head2: [0, 1.12, 0, 'tB'], ra: [.5, .84, 0, 'tB'], ib: [-.5, .84, 0, 'tB'], sb: [0, -.84, .05, 'ra'], sp: [0, 1.5, 0], dat: [0, 0, 0] };
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), GOLD = '#e8b84a', GOLD2 = '#b9852c';
const flat = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5).toNonIndexed(); };
// thân rắn bọc theo đường cong: tách lưng (hai màu vảy), đốm lưng và bụng (hai màu khoang) thành từng hình riêng
function than(pts, rad, n, S = 10) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), R = [], up = V(0, 0, 1), old = V(0, 0, 0), q = new THREE.Quaternion(); let pre = null;
  for (let i = 0; i <= n; i++) { const t = i / n, T = c.getTangentAt(t); if (pre) up.applyQuaternion(q.setFromUnitVectors(pre, T)); up.addScaledVector(T, -up.dot(T)).normalize(); if (T.y > -.6 && i > n * .15 && t < .8) up.lerp(old.set(0, -1, 0).addScaledVector(T, T.y), .3).normalize(); pre = T; const s = V(0, 0, 0).crossVectors(T, up).normalize(), p = c.getPointAt(t), r = rad(t); R.push(Array.from({ length: S }, (_, j) => { const a = (j + .5) / S * 2 * PI; return p.clone().addScaledVector(up, Math.cos(a) * r).addScaledVector(s, Math.sin(a) * r); })); }
  const P = { v1: [], v2: [], dom: [], b1: [], b2: [] }; for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) { const m = (j + 1) % S, e = Math.min(j + 1, S - 1 - j), belly = e < 2 || j === S - 1, back = Math.abs(j + 1 - S / 2) < 1, k = belly ? (i % 2 ? 'b1' : 'b2') : back && i % 4 < 2 ? 'dom' : (i + j) % 2 ? 'v1' : 'v2'; for (const v of [R[i][j], R[i][m], R[i + 1][j], R[i][m], R[i + 1][m], R[i + 1][j]]) P[k].push(v.x, v.y, v.z); }
  const g = {}; for (const k in P) { g[k] = new THREE.BufferGeometry(); g[k].setAttribute('position', new THREE.Float32BufferAttribute(P[k], 3)); g[k].computeVertexNormals(); } return g;
}
const day = [[-.76, 1.28, 0], [-.76, .95, .03], [-.77, .62, -.02], [-.8, .36, -.24], [-1.0, .27, -.62], [-1.5, .25, -.62], [-1.78, .24, -.12], [-1.62, .22, .45], [-1.15, .19, .82], [-.6, .15, 1.0], [-.18, .16, 1.12], [-.08, .42, 1.16], [-.32, .68, 1.12], [-.3, .92, 1.08], [-.08, .84, 1.08]];
const beo = t => t < .12 ? .3 + t * .4 : t < .5 ? .345 - (t - .12) * .3 : Math.max(.03, .231 * (1 - (t - .5) / .5) ** .75 + .03);
const A = than(day, beo, 52), B = than(day.map(([x, y, z]) => [-x, y, z]), beo, 52);
const linh = than(Array.from({ length: 22 }, (_, i) => { const u = i / 21, a = u * 2.7, r = 2.0 + Math.sin(u * 17) * .1; return [Math.sin(a) * r, Math.sin(u * 17 + 1) * .16 + u * .35, Math.cos(a) * r]; }), t => t > .9 ? .075 - (t - .9) * .55 : t > .84 ? .045 + (t - .84) * .5 : .008 + .04 * Math.sin(Math.min(1, t / .8) * PI * .6), 70, 6);
const gop = g => { const P = []; for (const k in g) P.push(...g[k].attributes.position.array); const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.computeVertexNormals(); return o; };
export const SNAKES = { linhxa: gop(linh), kiem: flat([[-.5, 0], [.5, 0], [.42, .86], [0, 1], [-.42, .86]]), vat: flat([[-.34, 0], [.34, 0], [.4, -.6], [0, -1], [-.4, -.6]]) };
for (const [n, g] of [['wA', A], ['wB', B]]) for (const k in g) SNAKES[n + k] = g[k];

export function songXa(f) {
  f.joint = PIVOT33; const Q = () => new THREE.Quaternion(), X = V(1, 0, 0), Y = V(0, 1, 0), arr = q => [q.x, q.y, q.z, q.w];
  const spike = (j, c, p, d, l, w, t = .7) => { const v = V(...d).normalize(); f.p(j, 'pyr', c, V(...p).addScaledVector(v, l / 2).toArray(), [w, l, w * t], arr(Q().setFromUnitVectors(Y, v))); };
  const nguoi = (k, T, H, AO, AI, S, tail, c) => {   // k: -1 bạch xà bên trái, 1 thanh xà bên phải
    for (const [s, col] of [['v1', c.v1], ['v2', c.v2], ['dom', c.dom], ['b1', c.b1], ['b2', c.b2]]) f.p(k < 0 ? 'dA' : 'dB', tail + s, col, [-k * .76, 0, 0], 1);
    /* áo vạt chéo, đai, tà áo phủ gốc đuôi */
    f.p(T, 'box', c.ao, [0, .55, 0], [.78, .66, .46]).p(T, 'box', c.ao, [0, .18, 0], [.64, .2, .42]).p(T, 'box', c.da, [0, .78, .215], [.26, .3, .05]).p(T, 'box', c.da, [0, 1.02, .02], [.28, .24, .28]);
    for (const e of [-1, 1]) f.p(T, 'box', c.vien, [e * .13, .72, .245], [.09, .5, .05], [0, 0, -e * .42]).p(T, 'box', GOLD, [e * .185, .72, .25], [.02, .5, .05], [0, 0, -e * .42]).p(T, 'box', c.ao2, [e * .32, .6, .2], [.15, .5, .1]);
    f.p(T, 'box', c.vien, [0, .14, 0], [.7, .2, .5]).p(T, 'box', GOLD, [0, .245, 0], [.71, .03, .51]).p(T, 'box', GOLD, [0, .035, 0], [.71, .03, .51]).p(T, 'octa', GOLD, [0, .14, .27], [.24, .26, .1]).g(T, 'octa', c.sang, [0, .14, .3], [.13, .15, .1]);
    for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * 2 * PI; f.p(T, 'vat', i % 2 ? c.ao : c.ao2, [Math.sin(a) * .31, .06, Math.cos(a) * .23], [.4, .5, .04], arr(Q().setFromAxisAngle(Y, a).multiply(Q().setFromAxisAngle(X, -.42)))); }
    f.p(T, 'vat', c.vien, [0, .04, .28], [.3, .72, .04], [-.2, 0, 0]).p(T, 'octa', GOLD, [0, -.55, .43], [.1, .16, .05]);
    /* hai tay: vai vảy, tay áo loe, hộ uyển vàng */
    for (const [a, e] of [[AO, k], [AI, -k]]) { f.p(a, 'box', c.ao, [0, -.2, 0], [.27, .44, .32]).p(a, 'box', c.ao2, [0, -.42, 0], [.36, .16, .42]).p(a, 'box', c.vien, [0, -.5, 0], [.38, .04, .44]).p(a, 'box', c.da, [0, -.62, 0], [.2, .22, .23]).p(a, 'box', GOLD, [0, -.68, 0], [.23, .1, .26]).p(a, 'box', c.da, [0, -.83, 0], [.21, .16, .24]); for (const [y, w] of [[.1, .42], [.0, .36]]) f.p(a, 'box', y > .05 ? c.v1 : c.dom, [e * .03, y, 0], [w, .1, w + .06], [0, 0, -e * .22]); spike(a, GOLD, [e * .16, .1, 0], [e, .5, 0], .26, .14); }
    /* kiếm */
    f.p(S, 'box', c.vien, [0, 0, -.06], [.08, .08, .46]).p(S, 'octa', GOLD, [0, 0, -.33], [.15, .15, .15]).p(S, 'box', GOLD, [0, 0, .2], [.42, .09, .1]); for (const e of [-1, 1]) spike(S, GOLD, [e * .18, 0, .2], [e, 0, .7], .2, .1); f.g(S, 'octa', c.sang, [0, .02, .22], [.13, .14, .13]);
    const nam = arr(Q().setFromAxisAngle(X, PI / 2)); f.g(S, 'kiem', c.sang, [0, 0, .24], [.19, 1.8, .05], nam).g(S, 'kiem', '#ffffff', [0, 0, .24], [.09, 1.66, .065], nam); f.p(S, 'box', c.vien, [0, -.18, -.36], [.03, .32, .03]).p(S, 'cone', c.sang, [0, -.42, -.36], [.1, .2, .1]);
    /* đầu */
    f.p(H, 'box', c.da, [0, .42, 0], [.82, .8, .78]);
    for (const e of [-1, 1]) f.p(H, 'box', '#ffffff', [e * .2, .4, .395], [.22, .16, .02]).p(H, 'box', c.mat, [e * .19, .4, .405], [.15, .16, .02]).p(H, 'box', c.mat2, [e * .19, .35, .412], [.12, .05, .02]).p(H, 'box', '#171b26', [e * .19, .4, .418], [.035, .14, .02]).p(H, 'box', '#ffffff', [e * .19 + .045, .445, .425], [.035, .035, .02]).p(H, 'box', c.mi, [e * .21, .495, .41], [.25, .035, .02], [0, 0, e * .02]).p(H, 'box', c.mi, [e * .335, .525, .4], [.07, .03, .02], [0, 0, e * .6]).p(H, 'box', c.toc2, [e * .21, .605, .4], [.18, .03, .02], [0, 0, -e * .04]).p(H, 'octa', c.v1, [e * .33, .3, .392], [.07, .07, .03]).p(H, 'octa', c.dom, [e * .37, .22, .392], [.06, .06, .03]).p(H, 'octa', c.dom, [e * .29, .23, .392], [.05, .05, .03]);
    for (const e of [-1, 1]) f.p(H, 'box', '#b5525c', [e * .085, .185, .395], [.035, .03, .02]); f.p(H, 'box', '#b5525c', [0, .165, .395], [.15, .03, .02]).p(H, 'box', '#ffffff', [k * -.05, .15, .4], [.03, .04, .02]).p(H, 'box', '#d9a79a', [0, .29, .395], [.04, .03, .02]).g(H, 'octa', c.sang, [0, .68, .4], [.08, .14, .04]);
    for (const e of [-1, 1]) { spike(H, c.v2, [e * .41, .46, .02], [e, .35, -.35], .34, .22, .4); spike(H, c.dom, [e * .41, .36, .02], [e, -.05, -.4], .24, .16, .4); f.g(H, 'octa', c.sang, [e * .46, .16, .12], [.07, .18, .07]); }
    /* tóc dài buông, búi cao cài mão vàng */
    f.p(H, 'box', c.toc, [0, .82, -.06], [.9, .2, .86]).p(H, 'box', c.toc, [0, .46, -.38], [.92, .82, .2]); for (const e of [-1, 1]) f.p(H, 'box', c.toc, [e * .425, .6, -.16], [.1, .5, .5]).p(H, 'box', c.toc2, [e * .4, .2, .3], [.1, .94, .1]).p(H, 'box', c.toc, [e * .42, -.32, .3], [.07, .2, .07]);
    for (const [x, d, l, q] of [[-.3, -.35, .4, c.toc], [-.12, -.55, .34, c.toc2], [.08, .5, .36, c.toc], [.27, .4, .42, c.toc2]]) spike(H, q, [x * -k, .87, .39], [d * -k, -1, .16], l, .27); for (const [x, l, z, q] of [[-.33, 1.35, -.44, c.toc], [-.11, 1.6, -.47, c.toc2], [.11, 1.55, -.47, c.toc], [.33, 1.3, -.44, c.toc2]]) f.p(H, 'vat', q, [x, .2, z], [.34, l * .72, .09], [.1, 0, 0]);
    f.p(H, 'ball2', c.toc, [0, 1.02, -.12], [.42, .36, .42]).p(H, 'cyl', GOLD, [0, .96, -.12], [.4, .08, .4]); for (let i = -1; i < 2; i++) spike(H, i ? GOLD2 : GOLD, [i * .13, .95, .08], [i * .5, 1, .1], i ? .26 : .38, .12); f.g(H, 'octa', c.sang, [0, 1.02, .13], [.1, .14, .07]).p(H, 'box', GOLD, [0, 1.03, -.12], [.82, .035, .035], [0, .3, .1]); spike(H, c.toc2, [0, 1.1, -.2], [0, .5, -1], .4, .22);
  };
  nguoi(-1, 'tA', 'head', 'la', 'ia', 'sa', 'wA', { da: '#fbe9e2', v1: '#f4f7fc', v2: '#d5e0ee', dom: '#9fc4ea', b1: '#fff3df', b2: '#f1dcc0', ao: '#f6f9fe', ao2: '#c8dcf3', vien: '#6f9fd8', sang: '#a6e3ff', mat: '#5cb0f0', mat2: '#bfe6ff', mi: '#5d6f92', toc: '#eef2f9', toc2: '#cbd6e8' });
  nguoi(1, 'tB', 'head2', 'ra', 'ib', 'sb', 'wB', { da: '#f6dcc8', v1: '#37b36c', v2: '#23935a', dom: '#0f6a45', b1: '#e9f7bd', b2: '#c9e58f', ao: '#1f8a5b', ao2: '#7fd6a0', vien: '#0d5a40', sang: '#8dff9e', mat: '#e8b52e', mat2: '#fff09a', mi: '#12382c', toc: '#175a44', toc2: '#2b8a63' });
  f.g('sp', 'linhxa', '#dff3ff', [0, 0, 0], 1).g('sp', 'linhxa', '#6dff94', [0, 0, 0], 1, [0, PI, 0]);
}
let TEX, DAT; const canvas = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n / 2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const glow = () => TEX ||= canvas(64, (x, h) => { const g = x.createRadialGradient(h, h, 0, h, h, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); });
// vòng sáng dưới đất: hai màu trắng xanh cuốn lấy nhau, viền vảy
const dat = () => DAT ||= canvas(512, (x, h) => { const r = h * .74; x.globalAlpha = .82; x.fillStyle = '#eef8ff'; x.beginPath(); x.arc(h, h, r, 0, 7); x.fill(); x.fillStyle = '#23a562'; x.beginPath(); x.arc(h, h, r, PI / 2, PI * 1.5); x.arc(h, h - r / 2, r / 2, -PI / 2, PI / 2); x.arc(h, h + r / 2, r / 2, -PI / 2, PI / 2, true); x.fill(); for (const [y, c] of [[-r / 2, '#eef8ff'], [r / 2, '#23a562']]) { x.fillStyle = c; x.beginPath(); x.arc(h, h + y, r * .13, 0, 7); x.fill(); } x.globalAlpha = 1; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, w = .1; x.fillStyle = i % 2 ? '#d9fbff' : '#7dffa0'; x.shadowColor = '#7dffa0'; x.shadowBlur = 14; x.beginPath(); x.moveTo(h + Math.cos(a - w) * h * .8, h + Math.sin(a - w) * h * .8); x.lineTo(h + Math.cos(a) * h * .95, h + Math.sin(a) * h * .95); x.lineTo(h + Math.cos(a + w) * h * .8, h + Math.sin(a + w) * h * .8); x.lineTo(h + Math.cos(a) * h * .77, h + Math.sin(a) * h * .77); x.fill(); } });
export function haoQuang33(J) {
  // ánh sáng tỏa quanh hai lưỡi kiếm
  J.kiem = []; for (const [S, c] of [['sa', '#8fd8ff'], ['sb', '#4dff84']]) { for (const [k, w] of [[.3, .6], [.46, .28]]) { const m = new THREE.Mesh(SNAKES.kiem, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: w, depthWrite: false, side: THREE.BackSide })); m.rotation.x = PI / 2; m.position.z = .18; m.scale.set(k, 1.85 + k * .35, .1 + k * .3); m.raycast = () => {}; J[S].add(m); J.kiem.push([m.material, w]); }
    for (let i = 0; i < 5; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), color: c, transparent: true, opacity: .3, depthWrite: false })); m.position.z = .35 + i * .4; m.scale.setScalar(1.0 - Math.abs(i - 1.5) * .1); m.raycast = () => {}; J[S].add(m); J.kiem.push([m.material, .3]); } }
  for (const [c, o] of [['#bfe9ff', 0], ['#5cff88', PI]]) for (const [i, s] of [[2.6, .75], [1.7, .55], [.8, .4]]) { const a = i + o, m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(), color: c, transparent: true, opacity: .4, depthWrite: false })); m.position.set(Math.sin(a) * 1.95, i * .13, Math.cos(a) * 1.95); m.scale.setScalar(s); m.raycast = () => {}; J.sp.add(m); }
  const n = 20, C = [], w = new THREE.Color('#e6f7ff'), g2 = new THREE.Color('#6dff94'); for (let i = 0; i < n; i++) { const c = i % 2 ? w : g2; C.push(c.r, c.g, c.b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const d = new THREE.Points(g, new THREE.PointsMaterial({ map: glow(), size: .36, vertexColors: true, transparent: true, depthWrite: false })); d.frustumCulled = false; d.raycast = () => {}; J.body.add(d); J.hat = d; J.bui = g.attributes.position;
  const e = new THREE.Mesh(new THREE.PlaneGeometry(5, 5).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: dat(), transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, ...DUOI })); e.position.y = .05; e.raycast = () => {}; J.dat.add(e);
}
// dáng đứng uốn lượn và nhát chém. side < 0: bạch xà chém, side > 0: thanh xà chém
export function dang33(J, t, a, side) {
  J.body.rotation.set(0, 0, 0); J.body.position.y = 0;
  for (const [T, H, O, I, S, k, p] of [['tA', 'head', 'la', 'ia', 'sa', -1, 0], ['tB', 'head2', 'ra', 'ib', 'sb', 1, PI]]) { const s = Math.sin(t * 1.5 + p), h = (side < 0 ? -1 : 1) === k ? a : 0; J[T].rotation.set(.04 * s + h * .28, -k * .12 - k * h * .55, s * .05); J[T].position.z = h * .22; J[H].rotation.set(-.03 * s - h * .16, k * h * .3 + Math.sin(t * .7 + p) * .08, -s * .04);
    J[O].rotation.set(-.5 + s * .05 - h * 1.5, 0, k * (.3 - h * .2)); J[S].rotation.set(-.35 + h * .9, k * .25, 0); J[I].rotation.set(-.75 - s * .06 + h * .5, 0, -k * -.12); }
  if (J.kiem) for (const [m, w] of J.kiem) m.opacity = w * (.82 + .18 * Math.sin(t * 4) + a * .4);
  J.sp.rotation.y = -t * 1.1; J.sp.position.y = 1.5 + Math.sin(t * 1.2) * .1; J.dat.rotation.y = -t * .4; if (!J.bui) return;
  for (let i = 0; i < J.bui.count; i++) { const u = (t * (.15 + i % 5 * .025) + i * .381) % 1, b = i * 2.4 - t * .5, r = 1.5 + i % 4 * .2 - u * .3; J.bui.setXYZ(i, Math.sin(b) * r, u * 3.6, Math.cos(b) * r); } J.bui.needsUpdate = true;
}

/* ---- tuyệt chiêu Vũ Điệu Song Xà ---- */
// chỗ đứng của từng người theo thời gian, tính từ vị trí gốc u tới tâm chiêu c. k: -1 bạch xà, 1 thanh xà. Hiệu ứng cũng dùng chung hàm này
export function choDung(t, k, u, c, c5) {
  const e = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, N = nhip33(c5), R = 6.2, at = (a, r) => ({ x: c.x + Math.sin(a) * r, z: c.z + Math.cos(a) * r }), tron = (p, q, w) => ({ x: p.x + (q.x - p.x) * w, z: p.z + (q.z - p.z) * w }), nha = { x: u.x, z: u.z }, goc = s => k * PI / 2 - 9.4248 * e((s - N.lao) / (N.tach - N.lao)) * 1.0;
  if (t < N.lao) return { ...nha, y: 0, w: 0 };
  if (t < N.tach) { const w = e((t - N.lao) / .3), a = goc(t), p = tron(nha, at(a, R), w); return { ...p, y: Math.sin(Math.min(1, (t - N.lao) / .3) * PI) * 1.2, w: 1, yaw: a - PI / 2 - .5, xoay: 1 }; }
  if (t < N.het) { const a = goc(N.tach), w = e((t - N.tach) / .22), p = at(a, R + 2.6 * w); return { ...p, y: c5 ? 4.6 * Math.sin(Math.max(0, Math.min(1, (t - N.chem + .85) / .85)) ** .85 * PI) : 0, w: 1, yaw: a + PI + (1 - e((t - N.tach) / (N.chem - N.tach))) * PI * 2 }; }
  const w = e((t - N.het) / .32), p = tron(at(goc(N.tach), R + 2.6), nha, w); return { ...p, y: Math.sin(Math.min(1, (t - N.het) / .32) * PI) * 1.2, w: 1 - w, yaw: goc(N.tach) + PI };
}
// t: giây từ lúc bấm, th: hướng thân, S: cỡ thân, u và c: chỗ đứng và tâm chiêu. Trả về false khi xong
export function ult33(J, t, th, S, u, c, c5) {
  const e = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, N = nhip33(c5), xong = t > N.het + .36, vis = xong || t < N.lao; J.sp.visible = J.dat.visible = vis; if (J.hat) J.hat.visible = vis;
  for (const [D, T, O, I, W, k] of [['dA', 'tA', 'la', 'ia', 'sa', -1], ['dB', 'tB', 'ra', 'ib', 'sb', 1]]) {
    if (xong) { J[D].position.set(k * .76, 0, 0); J[D].rotation.set(0, 0, 0); continue; }
    const p = choDung(t, k, u, c, c5), dx = (p.x - u.x) / S, dz = (p.z - u.z) / S, C = Math.cos(th), Z = Math.sin(th), nha = 1 - p.w; J[D].position.set(k * .76 * nha + dx * C - dz * Z, p.y, dx * Z + dz * C); let y = p.yaw === undefined ? 0 : p.yaw - th; y = Math.atan2(Math.sin(y), Math.cos(y)); J[D].rotation.set(0, y * (p.w || 0), 0);
    const gio = e(t / .3) * (1 - e((t - N.lao) / .2)), g2 = e((t - N.tach) / .2) * (1 - e((t - N.chem + .08) / .1)), chem = e((t - N.chem + .08) / .1) * (1 - e((t - N.chem - .35) / .3)), up = Math.max(gio, g2);
    if (up > .01 || chem > .01 || p.xoay) { const q = Math.sin(t * 26 + k) * .5 + .5; J[O].rotation.set(p.xoay ? -1.2 - q * .9 : -.5 - up * 2.4 + chem * -.9, 0, k * (.3 - up * .15)); J[W].rotation.set(p.xoay ? .1 + q * .4 : -.35 + up * .25 + chem * .5, k * .25, 0); J[I].rotation.set(-.9 - up * .5, 0, k * .1); J[T].rotation.set(p.xoay ? .38 : chem * .4 - up * .12, 0, p.xoay ? k * .15 : 0); }
    if (t < N.lao) J[D].rotation.y = k * Math.sin(e(t / N.lao) * PI) * -.35;
  }
  return !xong;
}
