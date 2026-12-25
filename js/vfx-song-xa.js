// Chiêu của Song Xà (id 33). kiemSongXa: hai người thay nhau vung kiếm. ultSongXa: Vũ Điệu Song Xà 3 giai đoạn, mốc giây ở NHIP33 trong js/ult.js.
import * as THREE from 'three';
import { nhip33 } from './ult.js';
import { mau, CS } from './vfx-ac-mong.js';
import { choDung } from './song-xa.js';
import { ranLon } from './ran-lon.js';
import { V, PI, rnd, ease, clamp, paint, radial, soft, flat, puff } from './vfx-dia-chan.js';
import { kiemKhi, nhatChem } from './vfx-kiem-khi.js';
export function kiemSongXa(F, a, b, k) {
  const f = Math.atan2(b.x - a.x, b.z - a.z), s = V(a.x + Math.cos(f) * k * 1.0 + Math.sin(f) * .7, a.y, a.z - Math.sin(f) * k * 1.0 + Math.cos(f) * .7), side = V(Math.cos(f) * k, 0, -Math.sin(f) * k), T = .1, C = k < 0 ? ['#7fc4ff', '#ffffff'] : ['#2fd070', '#eaffd8'], P = q => s.clone().lerp(b, q).addScaledVector(side, Math.sin(q * PI) * 1.1).add(V(0, Math.sin(q * PI) * .35, 0));
  kiemKhi(F, T, .8, k, .22, P);
  F.wait(T * .7, () => { nhatChem(F, b.clone().add(V(0, .3, 0)), 1.9, .32, k * .75 + rnd(-.2, .2), k, k); puff(F, b, soft, C[0], .2, 8, (o, q) => [1.5 * (1 + q * .5), .7 * (1 - q)]);
    for (let i = 0; i < 4; i++) { const q = rnd(0, 6.28), d = V(Math.cos(q), rnd(.1, .9), Math.sin(q)); F.add('octa', C[i % 2], .3, m => m.position.copy(b), (m, t) => { m.position.copy(b).addScaledVector(d, 1.5 * ease(t)); m.rotation.y = t * 8; m.scale.set(.09 * (1 - t), .16 * (1 - t), .03); }, 1); } });
}

/* ================= TUYỆT CHIÊU: Vũ Điệu Song Xà ================= */
const TAU = PI * 2, NET = { t: ['rgba(110,170,230,.8)', '#e6f3ff', '#ffffff'], x: ['rgba(20,150,80,.8)', '#5cf08f', '#eaffe6'] };
const but = (x, pal, w, f) => { [[3.2, 18], [1.6, 8], [.6, 0]].forEach(([k, b], i) => { x.strokeStyle = pal[i]; x.lineWidth = w * k; x.shadowColor = pal[1]; x.shadowBlur = b; x.beginPath(); f(); x.stroke(); }); x.shadowBlur = 0; };
// vòng ma pháp vảy rắn, một bản xanh lục và một bản trắng bạc
const vongPhep = pal => paint(1024, (x, h) => { const at = (a, r) => [h + Math.cos(a) * h * r, h + Math.sin(a) * h * r], arc = r => { x.moveTo(h + h * r, h); x.arc(h, h, h * r, 0, TAU); }; let q = 37; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
  radial(x, h, [[0, 'rgba(8,40,34,.1)'], [.6, 'rgba(8,48,40,.42)'], [.95, 'rgba(8,48,40,.55)'], [.97, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0)']]); but(x, pal, 5, () => arc(.94)); but(x, pal, 3, () => arc(.72)); but(x, pal, 2, () => arc(.68));
  for (let r = 0; r < 2; r++) for (let i = 0; i < 36; i++) { const a = (i + r * .5) / 36 * TAU, r0 = .925 - r * .055; but(x, pal, 1.8, () => { x.moveTo(...at(a - .087, r0)); x.quadraticCurveTo(...at(a, r0 - .12), ...at(a + .087, r0)); }); }
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, G = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0], [0, 1.2]].map(([u, v]) => at(a + u * .045, .77 + v * .025)); but(x, pal, 2, () => { let p = Math.floor(R() * 6); x.moveTo(...G[p]); for (let k = 0; k < 3; k++) { p = (p + 1 + Math.floor(R() * 4)) % 6; x.lineTo(...G[p]); } }); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; but(x, pal, 4, () => { for (let k = 0; k <= 30; k++) { const s = k / 30, p = at(a + s * 1.9, .1 + s * .55 + Math.sin(s * 14) * .025); k ? x.lineTo(...p) : x.moveTo(...p); } }); } });
const vTrang = vongPhep(NET.t), vXanh = vongPhep(NET.x);
// biểu tượng cuối chiêu: bạch xà và thanh xà cuộn đối xứng quanh viên ngọc, hai thân cách đều nhau, nền trong
export const bieuTuong = paint(1024, (x, h) => {
  radial(x, h, [[0, 'rgba(8,70,66,.82)'], [.55, 'rgba(5,54,54,.74)'], [.84, 'rgba(5,54,54,.6)'], [.93, 'rgba(10,80,66,.16)'], [.97, 'rgba(10,80,66,0)'], [1, 'rgba(0,0,0,0)']]);
  const at = (a, r) => [h + Math.cos(a) * h * r, h + Math.sin(a) * h * r];
  // viền: hai vòng mảnh, giữa là dải vảy, nửa bạc nửa lục
  for (const [o, pal] of [[0, NET.t], [PI, NET.x]]) { but(x, pal, 3.5, () => x.arc(h, h, h * .955, o + .05, o + PI - .05)); but(x, pal, 2, () => x.arc(h, h, h * .872, o + .05, o + PI - .05)); for (let i = 0; i < 21; i++) { const a = o + (i + .5) / 21 * PI, w = PI / 21 * .5; x.fillStyle = pal[1]; x.globalAlpha = .55; x.beginPath(); x.moveTo(...at(a - w, .94)); x.quadraticCurveTo(...at(a - w * .7, .895), ...at(a, .882)); x.quadraticCurveTo(...at(a + w * .7, .895), ...at(a + w, .94)); x.fill(); x.globalAlpha = 1; } }
  // sống thân rắn: xoắn vào trong một vòng rưỡi, tâm đường thân ở (s, 0), mép ở v = -1 và 1
  const VONG = 2.62 * PI / 2 + .9, R0 = .775, R1 = .285, tam = (s, o) => { const a = o + s * VONG, r = R0 + (R1 - R0) * s ** 1.12; return [h + Math.cos(a) * h * r, h + Math.sin(a) * h * r]; }, rong = s => h * .088 * Math.min(1, Math.sin(Math.min(1, s / .55) * PI / 2) ** .8) * (1 - .3 * clamp((s - .82) / .14)), diem = (s, v, o) => { const [a, b] = tam(s, o), [c, d] = tam(s + .002, o), l = Math.hypot(c - a, d - b) || 1, w = rong(s) * v; return [a - (d - b) / l * w, b + (c - a) / l * w]; };
  const than = (o, k) => { x.beginPath(); for (let i = 0; i <= 200; i++) x.lineTo(...diem(i / 200, k, o)); for (let i = 200; i >= 0; i--) x.lineTo(...diem(i / 200, -k, o)); x.closePath(); };
  for (const [o, M] of [[0, { vien: '#2c5f96', toi: '#8fb4da', nen: '#dbe9f8', sang: '#ffffff', hoa: '#6fa3da', vang: '#e9c46a', mat: '#2f8fe8', quang: '#bfe2ff' }], [PI, { vien: '#0a5a3c', toi: '#1f9a5c', nen: '#4fe08c', sang: '#c6ffd0', hoa: '#0d7a4a', vang: '#f0cc5c', mat: '#ffb21e', quang: '#4dff9a' }]]) {
    x.save(); x.shadowColor = M.quang; x.shadowBlur = 34; x.fillStyle = M.vien; than(o, 1.16); x.fill(); x.shadowBlur = 0; x.lineJoin = 'round'; x.strokeStyle = M.vien; x.lineWidth = 7; x.stroke();
    for (let i = 0; i <= 9; i++) { const q = i / 9; x.fillStyle = '#' + new THREE.Color(M.toi).lerp(new THREE.Color(M.nen), Math.sin(q * PI / 2)).getHexString(); than(o, 1 - q * .62); x.fill(); }
    // vảy xếp lớp hướng về đuôi
    x.save(); than(o, .97); x.clip(); for (let i = 118; i > 1; i--) { const s = i / 120; for (let j = -3; j <= 3; j++) { const v = (j + (i % 2) * .5) / 3, d = .0125, A = diem(s, v - .17, o), B = diem(s, v + .17, o), C = diem(s - d, v, o), D = diem(s + d * .25, v, o); x.beginPath(); x.moveTo(...A); x.quadraticCurveTo(...diem(s - d * .7, v - .16, o), ...C); x.quadraticCurveTo(...diem(s - d * .7, v + .16, o), ...B); x.quadraticCurveTo(...D, ...A); x.globalAlpha = .5 * (1 - Math.abs(v) * .5); x.fillStyle = M.sang; x.fill(); x.globalAlpha = .55; x.strokeStyle = M.toi; x.lineWidth = 1.6; x.stroke(); } } x.restore();
    // hoa văn hình thoi viền vàng dọc sống lưng, nhỏ dần về đuôi
    for (let i = 0; i < 17; i++) { const s = .1 + i * .049, d = .017 * (.55 + .45 * Math.min(1, s * 2)); x.beginPath(); x.moveTo(...diem(s - d, 0, o)); x.lineTo(...diem(s, .5, o)); x.lineTo(...diem(s + d, 0, o)); x.lineTo(...diem(s, -.5, o)); x.closePath(); x.fillStyle = M.hoa; x.fill(); x.strokeStyle = M.vang; x.lineWidth = 3; x.stroke(); }
    // đầu rắn nhìn từ trên: hiền, mắt to, lưỡi chẻ đôi
    const [a, b] = tam(1, o), [c, d] = tam(.985, o), z = h * .128; x.translate(a, b); x.rotate(Math.atan2(b - d, a - c) + .3); x.scale(z, z);
    x.strokeStyle = '#e23c58'; x.lineCap = 'round'; x.lineWidth = .075; x.beginPath(); x.moveTo(1.25, 0); x.quadraticCurveTo(1.6, .16, 1.9, 0); x.quadraticCurveTo(2.05, -.06, 2.2, -.22); x.moveTo(1.9, 0); x.quadraticCurveTo(2.08, .04, 2.22, .2); x.stroke();
    const dau = k => { x.beginPath(); x.moveTo(-.98 * (.5 + .5 * k), 0); x.bezierCurveTo(-.8, -.5 * k, -.5, -.95 * k, .05, -.94 * k); x.bezierCurveTo(.62, -.82 * k, 1.0, -.56 * k, 1.3 * (.8 + .2 * k), -.26 * k); x.quadraticCurveTo(1.46 * (.8 + .2 * k), 0, 1.3 * (.8 + .2 * k), .26 * k); x.bezierCurveTo(1.0, .56 * k, .62, .82 * k, .05, .94 * k); x.bezierCurveTo(-.5, .95 * k, -.8, .5 * k, -.98 * (.5 + .5 * k), 0); x.closePath(); };
    x.save(); x.beginPath(); x.rect(-.62, -3, 5, 6); x.clip(); dau(1.13); x.fillStyle = M.vien; x.fill(); x.strokeStyle = M.vien; x.lineWidth = .1; x.lineJoin = 'round'; x.stroke(); x.restore(); for (let i = 0; i <= 7; i++) { const q = i / 7; x.fillStyle = '#' + new THREE.Color(M.toi).lerp(new THREE.Color(M.nen), Math.sin(q * PI / 2)).getHexString(); dau(1 - q * .42); x.fill(); }
    x.fillStyle = M.sang; x.globalAlpha = .75; for (const e of [-1, 1]) { x.beginPath(); x.moveTo(-.3, e * .07); x.quadraticCurveTo(.0, e * .42, .42, e * .32); x.quadraticCurveTo(.5, e * .12, .34, e * .05); x.closePath(); x.fill(); } x.beginPath(); x.moveTo(.5, 0); x.quadraticCurveTo(.7, -.24, 1.12, -.12); x.quadraticCurveTo(1.2, 0, 1.12, .12); x.quadraticCurveTo(.7, .24, .5, 0); x.fill(); x.globalAlpha = 1;
    x.fillStyle = M.vang; x.strokeStyle = M.vien; x.lineWidth = .04; x.beginPath(); x.moveTo(.02, 0); x.lineTo(.2, -.17); x.lineTo(.46, 0); x.lineTo(.2, .17); x.closePath(); x.fill(); x.stroke();
    for (const e of [-1, 1]) { x.save(); x.translate(.52, e * .56); x.rotate(e * .42); x.fillStyle = M.vien; x.beginPath(); x.ellipse(0, 0, .3, .2, 0, 0, TAU); x.fill(); x.fillStyle = M.mat; x.beginPath(); x.ellipse(0, 0, .245, .15, 0, 0, TAU); x.fill(); x.fillStyle = '#10151c'; x.beginPath(); x.ellipse(.02, 0, .1, .135, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(.09, -.06, .05, 0, TAU); x.fill(); x.restore(); x.fillStyle = M.vien; x.beginPath(); x.arc(1.18, e * .12, .035, 0, TAU); x.fill(); }
    x.restore();
  }
  // viên ngọc ở giữa: nửa bạc nửa lục
  x.save(); x.translate(h, h); const r = h * .105; x.shadowColor = '#dffff0'; x.shadowBlur = 40; x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); x.shadowBlur = 0; x.rotate(.6); x.fillStyle = '#48d98a'; x.beginPath(); x.arc(0, 0, r * .9, PI / 2, PI * 1.5); x.arc(0, -r * .45, r * .45, -PI / 2, PI / 2); x.arc(0, r * .45, r * .45, -PI / 2, PI / 2, true); x.fill(); x.fillStyle = '#e6f6ff'; x.beginPath(); x.arc(-r * .08, -r * .45, r * .13, 0, TAU); x.fill(); x.fillStyle = '#48d98a'; x.beginPath(); x.arc(r * .08, r * .45, r * .13, 0, TAU); x.fill(); x.strokeStyle = '#f0cc5c'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); x.restore();
});
/* ---- cấp 5: Âm Dương Song Xà Trận ---- */
// đĩa âm dương phát sáng giữa hai thân rắn. K: tọa độ trong đĩa, bán kính 1
const DIA = `float r = length(K), h = r > 1. ? 0. : 1.; if (h < .5) discard; vec2 a = K - vec2(0.,.5), b = K + vec2(0.,.5); float la = length(a), lb = length(b), d = K.x; if (la < .5) d = .5 - la; if (lb < .5) d = lb - .5; float tr = smoothstep(-.012,.012,d); if (la < .15) tr = 0.; if (lb < .15) tr = 1.; float g = atan(K.y,K.x), xo = .5 + .5*sin(g*3. + r*11. - t*8.), xo2 = .5 + .5*sin(g*5. + r*17. - t*11.); vec3 T = mix(${mau('#a98bff')}, ${mau('#ffffff')}, .62 + .38*xo) , X = mix(${mau('#036b3e')}, ${mau('#1fd880')}, xo*.75 + xo2*.25); vec3 c = mix(X, T, tr); float ria = smoothstep(.05,.0,abs(d)) + smoothstep(.03,.0,abs(la - .15)) + smoothstep(.03,.0,abs(lb - .15)); c = mix(c, vec3(1.), clamp(ria,0.,1.)*.8); gl_FragColor = vec4(c, op*(.66 + .2*r + ria*.2)*smoothstep(1.,.9,r));${CS}`;
function amDuong(F, c, N, xoan) {
  const tb = N.bay - N.xoay, td = N.bo - N.xoay, tc = N.chem - N.xoay, R = 6.3, DAIS = 30, U0 = V(0, 1, 0), M = V(c.x, 10.9, c.z), mat = F.eye || V(0, 30, 30), E = V(mat.x - c.x, 0, mat.z - c.z).normalize(), P = E.clone().multiplyScalar(.82).addScaledVector(U0, .57).normalize(), X = V(0, 0, 0).crossVectors(U0, P).normalize(), Y = V(0, 0, 0).crossVectors(P, X);
  // góc của vòng âm dương: quay thuận chiều kim đồng hồ khi nhìn từ máy quay, chậm hẳn lại ngay trước khi bổ xuống
  const goc = t => { const x = Math.max(0, Math.min(t, td) - tb), y = td - tb; return 1.2 - 6.6 * (x - .5 * Math.max(0, x - y * .7) ** 2 / (y * .3) * .75); }, u = (a, r, o) => o.copy(M).addScaledVector(X, Math.cos(a) * r).addScaledVector(Y, Math.sin(a) * r), q = V(0, 0, 0), q2 = V(0, 0, 0);
  // mỗi rắn: đuôi ở tâm, uốn nửa vòng nhỏ ra rìa rồi chạy nửa vòng lớn, hai con ghép lại đúng hình âm dương
  const vongAD = (s, k, f, o) => { const a = f + (k < 0 ? 0 : PI); if (s < 1 / 3) { u(a, R / 2, o); const b = a + PI - s * 3 * PI; return o.addScaledVector(X, Math.cos(b) * R / 2).addScaledVector(Y, Math.sin(b) * R / 2); } return u(a - (s - 1 / 3) * 1.5 * PI * .9, R, o); };
  const lao = {}; for (const k of [-1, 1]) { const f = goc(td), p = vongAD(1, k, f, V(0, 0, 0)), t = p.clone().sub(vongAD(.985, k, f, V(0, 0, 0))).normalize(), g = V(p.x - c.x, 0, p.z - c.z).setLength(1.1).add(c), C = new THREE.CubicBezierCurve3(p, p.clone().addScaledVector(t, 5), V(g.x, 7.5, g.z), g); lao[k] = { C, L: C.getLength(), g }; }
  const di = (k, t) => { const l = lao[k].L; return t < td ? 0 : t < tc ? l * ((t - td) / (tc - td)) ** 1.9 : l + 78 * (t - tc); };
  const duong = (s, t, k, o) => { const w = ease2((t - tb - (1 - s) * .22) / .36); if (w <= 0) return xoan(s, t, k, o); const s2 = s + di(k, t) / DAIS; if (s2 <= 1) vongAD(s2, k, goc(t), o); else { const d = (s2 - 1) * DAIS, L = lao[k]; if (d <= L.L) L.C.getPointAt(d / L.L, o); else o.copy(L.g).setY(L.L - d); } if (w < 1) { xoan(s, t, k, q); q.y += 2.5 * w; o.lerp(q, 1 - w); } return o; };
  for (const k of [-1, 1]) { ranLon(F, c, k, tc + .5, duong, .92, { lua: t => clamp((t - .1) / (11 * N.gian)) * 1.1 + .001, khung: (t, n) => { const w = ease2((t - tb) / .4); if (w > 0) n.lerp(P, w * .97).normalize(); } }); F.wait(tb, () => kiemKhi(F, tc - tb, .6, k < 0 ? 2 : 3, .3, x => { const t = tb + x * (tc - tb); return duong(1, t, k, V(0, 0, 0)); }, { n: 40, order: 9 })); }
  // đĩa sáng hiện khi hai thân đã khép vòng, tắt ngay khi rắn bổ xuống
  F.wait(tb + .42, () => { const T = td - tb - .4 + .14, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { t: { value: 0 }, op: { value: 0 } }, vertexShader: 'varying vec2 K; void main(){ K = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float t, op; varying vec2 K; void main(){ ${DIA} }` })); m.raycast = () => {}; m.renderOrder = 5; m.position.copy(M).addScaledVector(P, -.4); const B = new THREE.Matrix4().makeBasis(X, Y, P), Q = new THREE.Quaternion().setFromRotationMatrix(B), Z = V(0, 0, 1), xq = new THREE.Quaternion(); F.own(m, T, (o, k) => { const t = tb + .42 + k * T; o.material.uniforms.t.value = t; o.material.uniforms.op.value = clamp(k * 4) * clamp((1 - k) * 6); o.quaternion.copy(Q).multiply(xq.setFromAxisAngle(Z, goc(t) - PI / 2)); o.scale.setScalar(R * 1.02); }); });
  F.wait(tb + .46, () => { F.quake?.(.6); puff(F, M, soft, '#d8c8ff', .45, 4, (o, k) => [R * (2.2 + 1.4 * k), .7 * (1 - k)]); });
  F.wait(td - .02, () => { for (const k of [-1, 1]) puff(F, duong(1, td, k, V(0, 0, 0)).clone(), soft, k < 0 ? '#c58cff' : '#ffd04a', .25, 12, (o, x) => [2.6 * Math.sin(x * PI) + .1, 1 - x]); });
}
const ease2 = x => { x = clamp(x); return x * x * (3 - 2 * x); };

export function ultSongXa(F, { a, c: at, u }) {
  const c5 = u.level >= 5, N = nhip33(c5), c = V(at.x, 0, at.z), nha = V(a.x, 0, a.z), R = N.r, vong = (p, map, r, T, y, sp, o, add) => { flat(F, p, map, r, T, y, o, k => [ease(clamp(k * T / .35)), Math.min(1, (1 - k) * 5) * (add ? .55 : .95)], add ? THREE.AdditiveBlending : THREE.NormalBlending); const w = F.list[F.list.length - 1], f = w.f; w.f = (k, dt) => { f(k, dt); w.m.rotation.y = sp * k * T; }; };
  /* GIAI ĐOẠN 1: khai trận. Hai vòng ma pháp xanh lục và trắng bạc, dải sáng cuộn quanh hai người */
  vong(nha, vTrang, 5.4, N.lao + .25, .17, -1.6, 1); vong(nha, vXanh, 3.7, N.lao + .25, .2, -2.4, 2); vong(nha, vXanh, 3.7, N.lao + .25, .22, -2.4, 3, 1); F.quake?.(.15);
  for (let i = 0; i < 4; i++) F.wait(i * .12, () => { const k = i % 2 ? 1 : -1; kiemKhi(F, .6, .7, k, .42, q => { const e = q * 9 + i * 1.6; return V(nha.x + Math.cos(e) * (2.6 - q * 1.2), .3 + q * 5.2, nha.z + Math.sin(e) * (2.6 - q * 1.2)); }, { n: 40 }); }); F.rise(nha, 3, '#c8ffd8', { n: 12, s: .15, h: 5, T: .8 });
  F.wait(.42, () => { for (const k of [-1, 1]) puff(F, V(nha.x + k * .9, 5.6, nha.z), soft, k < 0 ? '#bfe4ff' : '#5cff92', .4, 9, (o, q) => [2.6 * Math.sin(q * PI) + .1, .95 * (1 - q)]); });
  /* GIAI ĐOẠN 2: song xà xoắn vũ. Hai người lao tới, hai thân rắn khổng lồ xoắn thành cột */
  F.wait(N.lao, () => { for (const k of [-1, 1]) for (const e of [0, PI]) kiemKhi(F, N.tach - N.lao, .85, k, .34, q => { const p = choDung(N.lao + q * (N.tach - N.lao), k, nha, c, c5); return V(p.x, 1.6 + p.y + Math.sin(q * 34 + k + e) * .55, p.z); }, { n: 34 }); });
  const T2 = N.chem - N.xoay + .05, LEN = c5 ? 99 : N.tach - N.xoay;
  F.wait(N.xoay - .2, () => { vong(c, vTrang, R, T2 + .25, .17, -1.8, 1); vong(c, vXanh, R * .7, T2 + .25, .2, -2.6, 2); vong(c, vXanh, R * .7, T2 + .25, .22, -2.6, 3, 1); });
  F.wait(N.xoay, () => {
    F.quake?.(.5); // hai thân quấn nhau thành cột cao theo chiều kim đồng hồ; phần đầu vẫn uốn theo vòng quấn, chỉ tách nhẹ ra ngoài và cúi xuống
    const duong = (s, t, k, o) => { const len = ease(clamp(t / .55)), xep = t < LEN ? 0 : ease(clamp((t - LEN) / (T2 - LEN - .05))), H = 11.5, e = (k < 0 ? 0 : PI) + s * TAU * 1.85 + t * 6.2, dau = clamp((s - .8) / .2), r = (3.2 - s * .7 + Math.sin(s * 8 - t * 5) * .25 + dau * dau * 1.7) * (1 + xep * .9); o.set(c.x + Math.cos(e) * r, (-1.5 + s * (H + 1.5) - dau * dau * .5) * len * (1 - xep * .93) + (len - 1) * 3 + .4 + Math.sin(t * 7 + k) * .25 * dau, c.z + Math.sin(e) * r); return o; };
    if (c5) amDuong(F, c, N, duong); else for (const k of [-1, 1]) ranLon(F, c, k, T2, duong, .92);
    for (let i = 0; i < 9; i++) F.wait(i * .17, () => { const k = i % 2 ? 1 : -1, z = i * 1.3; kiemKhi(F, .65, 1.0, k, .5, q => { const e = z + q * 8, r = 4.6 + q * 1.8; return V(c.x + Math.cos(e) * r, .4 + q * 10, c.z + Math.sin(e) * r); }, { n: 44 }); }); F.puff(c, 5, '#dfffea', 7, 1.6, .25);
  });
  // lục xà vung kiếm xanh lá, bạch xà tung kiếm khí trắng bạc xuyên qua cột xoáy
  for (let i = 0; i < 12; i++) F.wait(N.xoay + .1 + i * N.gian, () => { const t = N.xoay + .1 + i * N.gian; if (i % 2) { const p = choDung(t, 1, nha, c, c5); nhatChem(F, V((p.x + c.x) / 2, 2 + i % 3 * 1.3, (p.z + c.z) / 2), 3.4, .36, i * 1.7, i % 4 === 1 ? 1 : -1, 1, { order: 13 }); } else { const p = choDung(t, -1, nha, c, c5), y = 1.6 + i % 5 * 1.1, s = V(p.x, 2.2, p.z), e = V(2 * c.x - p.x, y, 2 * c.z - p.z); kiemKhi(F, .16, 1.15, -1, .26, q => s.clone().lerp(e, q)); } if (i % 3 === 0) F.quake?.(.2); });
  /* GIAI ĐOẠN 3: tuyệt sát. Tách hai phía, xoay người chém vào tâm, hai luồng kiếm khí giao nhau */
  F.wait(N.chem - .1, () => { for (const k of [-1, 1]) { const p = choDung(N.chem, k, nha, c, c5), s = V(p.x, 2.3, p.z), e = V(c.x + (c.x - p.x) * .55, 2, c.z + (c.z - p.z) * .55); for (const y of [-.8, 0, .8]) kiemKhi(F, .16, y ? .9 : 2.2, k, y ? .4 : .34, q => s.clone().lerp(e, q).add(V(0, y * (1 + q), 0))); nhatChem(F, V(c.x, c5 ? 4 : 3.2, c.z), c5 ? 13 : 9.5, c5 ? .75 : .62, -k * .42, k, k, { day: c5 ? .36 : .3, order: 16, sau: false, lech: -k * (c5 ? 10.2 : 7.4) }); } });
  F.wait(N.chem, () => {
    F.quake?.(c5 ? 2.6 : 1.3); puff(F, V(c.x, 2, c.z), soft, '#8dffb4', .55, 14, (o, k) => [R * (1.6 + 1.2 * k), .8 * (1 - k) ** 2]); puff(F, V(c.x, 2, c.z), soft, '#ffffff', .22, 15, (o, k) => [R * 1.3, 1 - k]);
    // song xà hiện sát mặt đất, xoay chậm dần rồi mờ đi
    const TB = N.het - N.chem + .28; flat(F, c, bieuTuong, R * (c5 ? 1.3 : 1.12), TB, .16, 4, k => { const t = k * TB, thu = clamp((t - (N.het - N.chem) + .06) / .34); return [ease(clamp(t / .28)) * (1 - .55 * thu * thu), 1 - thu]; });   // thu lại và tắt đúng lúc hai người về tới chỗ { const L = F.list[F.list.length - 1], f = L.f; L.f = (k, dt) => { f(k, dt); L.m.rotation.y = -1.9 * ease(k); }; }
    // kiếm khí xoáy ra sát mặt đất theo chiều song xà cuộn, mỗi bên một màu
    for (let i = 0, m = c5 ? 20 : 12; i < m; i++) { const e = i / m * TAU, r = (c5 ? 1.35 : 1) * R * (i % 2 ? 1.05 : 1.4), hi = i % 2 ? 1.5 : .8; F.wait(i % 3 * .05, () => kiemKhi(F, .6, i % 2 ? .95 : 1.2, i % 2 ? -1 : 1, .42, q => { const w = ease(q); return V(c.x + Math.cos(e + w * 1.7) * (1.2 + r * w), .45 + Math.sin(q * PI) * hi, c.z + Math.sin(e + w * 1.7) * (1.2 + r * w)); }, { n: 34 })); }
    F.spray(V(c.x, .5, c.z), c5 ? 130 : 80, '#c9ffd9');
  });
  F.wait(N.het, () => { for (const k of [-1, 1]) kiemKhi(F, .32, .6, k, .3, q => { const p = choDung(N.het + q * .32, k, nha, c, c5); return V(p.x, 1.6 + p.y, p.z); }); });
}
