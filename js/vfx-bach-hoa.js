// Phần sống và hiệu ứng buff của Bách Hoa (id 7). haoQuang7(J), song7(J, t): tóc, váy, ấn trên trán, quầng sáng vòng tay, cánh hoa bay quanh, lớp sáng hồng mỏng dưới chân, hoa nở trên tay.
// hoaVu: Hoa Vũ Chúc Phúc, vòng xoay thả cánh hoa bay tới đồng đội. HoaChuc: dấu hiệu quanh đồng đội đang được buff, cánh hoa xoay quanh thân và biểu tượng hoa trên đầu, rõ dần theo cấp của Bách Hoa. Chỉ có buff, không đòn đánh, không tuyệt chiêu.
import * as THREE from 'three';
import { lam, mau, DAU, T as GIAY, GIO } from './vfx-mong-du.js';
import { muot } from './vfx-co-moc.js';
import { V, PI, TAU, rnd, clamp, paint, radial, soft, puff } from './vfx-dia-chan.js';
import { DUOI } from './duoi.js';
import { dan } from './vfx-cung-thu.js';
import { BH, HV } from './bach-hoa.js';
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const S = 'vec3 N = normalize(nn), W = normalize(cameraPosition - w); float mt = step(0., dot(N,W)); if (mt < .5) N = -N; float s = .74 + .32*max(dot(N, normalize(vec3(.35,.75,.55))), 0.) + .06*N.y;';
const CANHHOA = `float av = abs(v), rim = max(av, u); vec3 c = mix(g0, g1, smoothstep(.0,.85,u)); c *= .955 + .045*sin(v*26.*(1. - u*.3)); c = mix(c, ${mau('#f3d79a')}, smoothstep(.85,.88,rim)*.55); c = mix(c, ${mau('#fffaf0')}, smoothstep(.885,.915,rim));`;
let CL; const chatLieu = () => { if (CL) return CL; const vai = (than, lac = 0) => muot(lam(`${S} ${than} c = c*s*1.05 + ${mau('#ffe6ee')}*pow(1. - abs(dot(N,W)),3.)*.14; gl_FragColor = vec4(c, 1.);`, DAU, lac)); return CL = {
  toc: muot(lam(`${S} float u = K.x, g = abs(fract(K.y*4. + .08*sin(u*13.)) - .5)*2., soi = abs(fract(K.y*15. + .12*sin(u*9.) + K.z*.37) - .5)*2.; vec3 c = mix(${mau('#e3c27a')}, ${mau('#fff0bd')}, .5*smoothstep(.0,.6,g) + .5*smoothstep(.0,.6,soi)); c = mix(c, mix(${mau('#fff0c8')}, ${mau('#fffdf4')}, soi), smoothstep(.3,.95,u)*.92*step(K.z,100.)); c = c*s*1.05 + vec3(1.)*pow(max(0.,dot(reflect(-normalize(vec3(.35,.75,.55)),N),W)),12.)*.16; gl_FragColor = vec4(c, 1.);`, DAU, .07)),
  da: vai(`vec3 c = ${mau('#ffeae2')};`),
  // đầm trơn không họa tiết. satin: bóng mềm theo hướng nhìn; voan: mỏng, trong nhẹ, mép đậm hơn
  ao: vai(`vec3 c = ${mau('#ffaecb')}*(.9 + .1*mt); float bl = pow(max(0.,dot(normalize(vec3(.35,.75,.55) + W),N)),14.); c += ${mau('#fff0f4')}*bl*.28;`),
  co: vai(`vec3 c = mix(${mau('#f78fb5')}, ${mau('#ffc6da')}, smoothstep(.1,1.,K.x))*(.88 + .12*mt);`),
  lua: vai(`vec3 c = mix(${mau('#ffcfde')}, ${mau('#ffe4ec')}, K.x)*(.84 + .14*mt); float bl = pow(max(0.,dot(normalize(vec3(.35,.75,.55) + W),N)),16.); c += vec3(1.)*bl*.1;`, .006),
  voan: muot(lam(`${S} float u = K.x, f = pow(1. - abs(dot(N,W)),1.6); vec3 c = mix(${mau('#ffa8c8')}, ${mau('#ffb9d3')}, u)*s*1.06; c += ${mau('#fff0f5')}*pow(max(0.,dot(normalize(vec3(.35,.75,.55) + W),N)),10.)*.2; float al = mix(1., .66, smoothstep(.0,.3,u)) + f*.3 + smoothstep(.975,.99,u)*.25; gl_FragColor = vec4(c, min(1.,al));`, { ...DAU, transparent: true }, .02)),
  cam: vai(`float g = .5 + .5*sin(K.y*10.); vec3 c = mix(${mau('#d8397a')}, ${mau('#ff86b4')}, smoothstep(.1,1.,K.x)*(.6 + .4*g)); c = mix(c, ${mau('#ffc3d9')}, smoothstep(.88,1.,K.x)*.7);`),
  hoa: vai(`float u = K.x, v = K.y, k = K.z; vec3 g0, g1; if (k > 4.5) { vec3 c0 = mix(${mau('#7fbf7a')}, ${mau('#c3e6a4')}, u); c0 = mix(c0, ${mau('#eef8d2')}, smoothstep(.07,.03,abs(v)) + smoothstep(.12,.05,abs(fract(u*6. - abs(v)*1.6) - .5))*.3); vec3 c = c0; c = c*s*1.05; gl_FragColor = vec4(c,1.);\n#include <colorspace_fragment>\nreturn; } if (k > 2.5) { g0 = ${mau('#e8588f')}; g1 = ${mau('#ff9dc2')}; } else if (k > 1.5) { g0 = ${mau('#ffb9cd')}; g1 = ${mau('#fff1ec')}; } else if (k > .75) { g0 = ${mau('#f7a5c4')}; g1 = ${mau('#ffe0ea')}; } else { g0 = ${mau('#e2558f')}; g1 = ${mau('#ffa6c8')}; } ${CANHHOA}`) }; };

/* ---- hình vẽ: cánh hoa cong, bông hoa biểu tượng, hạt sáng, lá ---- */
const veCanh = (m0, m1, m2, gan) => paint(128, (x, h) => { x.translate(h, h); const ve = () => { x.beginPath(); x.moveTo(0, h * .88); x.bezierCurveTo(-h * .95, h * .3, -h * .8, -h * .8, -h * .12, -h * .86); x.quadraticCurveTo(0, -h * .66, h * .12, -h * .86); x.bezierCurveTo(h * .8, -h * .8, h * .95, h * .3, 0, h * .88); x.closePath(); }; const g = x.createLinearGradient(0, h, 0, -h); g.addColorStop(0, m0); g.addColorStop(.45, m1); g.addColorStop(1, m2); x.fillStyle = g; ve(); x.fill(); x.lineWidth = h * .11; x.strokeStyle = '#fffaf0'; x.lineJoin = 'round'; ve(); x.stroke(); x.strokeStyle = gan; x.lineWidth = h * .035; for (const a of [-.28, 0, .28]) { x.beginPath(); x.moveTo(0, h * .7); x.quadraticCurveTo(a * h, h * .1, a * h * 1.3, -h * .45); x.stroke(); } });
const CANH = veCanh('#f0669d', '#ff9fc4', '#ffd3e2', 'rgba(232,96,150,.45)'), CANH2 = veCanh('#ffc9d6', '#fff0ea', '#fffdf6', 'rgba(240,160,180,.5)');   // hồng pastel, trắng ngà
const bong = net => paint(256, (x, h) => { x.translate(h, h); if (net) { x.shadowColor = 'rgba(214,60,120,.85)'; x.shadowBlur = 12; } for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * TAU / 5); const g = x.createLinearGradient(0, 0, 0, -h * .86); g.addColorStop(0, '#ee5f9a'); g.addColorStop(.6, '#ff9dc3'); g.addColorStop(1, '#ffd2e2'); x.fillStyle = g; x.strokeStyle = '#fffaf0'; x.lineWidth = net ? 12 : 8; x.lineJoin = 'round'; x.beginPath(); x.moveTo(0, -h * .06); x.bezierCurveTo(-h * .56, -h * .3, -h * .46, -h * .84, -h * .07, -h * .84); x.quadraticCurveTo(0, -h * .72, h * .07, -h * .84); x.bezierCurveTo(h * .46, -h * .84, h * .56, -h * .3, 0, -h * .06); x.closePath(); x.stroke(); x.shadowBlur = 0; x.fill(); x.restore(); } x.fillStyle = '#f3cf7c'; x.beginPath(); x.arc(0, 0, h * .17, 0, 7); x.fill(); x.fillStyle = '#fff3cf'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(Math.cos(i * .9) * h * .09, Math.sin(i * .9) * h * .09, h * .025, 0, 7); x.fill(); } });
// ấn trên trán: nụ mẫu đơn tối giản, ba cánh thon một màu và một chấm nhỏ
const AN = paint(256, (x, h) => { x.translate(h, h * 1.12); x.fillStyle = '#e0558c'; const c = (g, L, w) => { x.save(); x.rotate(g); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-w, -L * .55, 0, -L); x.quadraticCurveTo(w, -L * .55, 0, 0); x.fill(); x.restore(); }; c(0, h * 1.02, h * .34); for (const e of [-1, 1]) c(e * .82, h * .78, h * .26); x.beginPath(); x.arc(0, h * .26, h * .09, 0, 7); x.fill(); });
const HOA1 = bong(0), HOA2 = bong(1), HAT = paint(64, (x, h) => radial(x, h, [[0, 'rgba(255,252,232,1)'], [.25, 'rgba(255,232,160,.9)'], [.55, 'rgba(248,212,130,.3)'], [1, 'rgba(248,212,130,0)']])), LA = paint(64, (x, h) => { x.fillStyle = '#9ed58c'; x.strokeStyle = '#eef8d2'; x.lineWidth = 3; x.beginPath(); x.moveTo(h, 3); x.quadraticCurveTo(h * 1.75, h, h, h * 2 - 3); x.quadraticCurveTo(h * .25, h, h, 3); x.fill(); x.beginPath(); x.moveTo(h, 8); x.lineTo(h, h * 2 - 6); x.stroke(); });
const NEN = paint(128, (x, h) => radial(x, h, [[0, 'rgba(255,190,215,.55)'], [.55, 'rgba(255,170,205,.38)'], [1, 'rgba(255,190,220,0)']]));
// phiến cánh hoa hơi khum để xoay vẫn thấy khối
const PHIEN = (() => { const g = new THREE.PlaneGeometry(1.7, 2, 4, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .28 * x * x + .16 * y * y); } return g; })(), VUONG = new THREE.PlaneGeometry(2, 2), vl = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: 2, alphaTest: .02, ...o });
let VL; const kho = () => VL ||= { canh: vl(CANH()), la: vl(LA()), hat: vl(HAT()), nen: vl(NEN(), { polygonOffset: true, polygonOffsetFactor: -4, ...DUOI }) };

export function haoQuang7(J) {
  const C = chatLieu(), K = kho(); const gan = (k, g, m) => { const q = new THREE.Mesh(g, m); q.raycast = () => {}; q.castShadow = true; q.onBeforeRender = () => { GIO.value = J.gio || 0; m.uniformsNeedUpdate = true; }; J[k].add(q); return q; }, le = (g, m, o) => { const q = new THREE.Mesh(g, m); q.raycast = () => {}; q.renderOrder = o; J.body.add(q); return q; };
  gan('toc', BH.toc, C.toc); gan('head', BH.cam, C.cam); for (const e of ['l', 'r']) { gan('c' + e, BH['x' + e], C.toc); gan('c' + e, BH['d' + e], C.hoa); } gan('body', BH.daun, C.da); gan('body', BH.ao, C.ao); gan('body', BH.co, C.co); gan('vay', BH.lua, C.lua); gan('vay', BH.voan, C.voan).renderOrder = 2;
  // ấn mẫu đơn giữa trán; quầng sáng rất nhẹ quanh hai vòng tay
  const an = gan('head', VUONG, C.an ||= new THREE.MeshBasicMaterial({ map: AN(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); an.castShadow = false; an.position.set(0, .7, .394); an.scale.setScalar(.062);
  J.qv7 = ['lb', 'rb'].map(k => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color: '#ffc2d8', transparent: true, depthWrite: false })); s.raycast = () => {}; s.renderOrder = 3; s.position.y = -.4; s.scale.setScalar(.62); J[k].add(s); return s; });
  // mắt nhắm cười: che mắt mở rồi vẽ hai nét cong
  J.mi7 = new THREE.Group(); J.head.add(J.mi7); const da = C.mda ||= new THREE.MeshLambertMaterial({ color: '#ffeae2', ...DAU }), mi = C.mmi ||= new THREE.MeshLambertMaterial({ color: '#8a6238', ...DAU }), hop = (m, x, y, z, w, h, g = 0) => { const q = new THREE.Mesh(C.hop ||= new THREE.BoxGeometry(1, 1, 1), m); q.position.set(x, y, z); q.scale.set(w, h, .02); q.rotation.z = g; q.raycast = () => {}; J.mi7.add(q); }; for (const e of [-1, 1]) { hop(da, e * .21, .365, .43, .31, .235); hop(mi, e * .2, .385, .444, .09, .026); for (const k of [-1, 1]) hop(mi, e * .2 + k * .072, .366, .444, .085, .026, -k * .5); } J.mi7.visible = false;
  // cánh hoa để ngắm lúc nghiêng đầu
  J.ngamCanh = le(PHIEN, K.canh, 5);
  J.canh7 = Array.from({ length: 5 }, () => le(PHIEN, K.canh, 4)); J.la7 = Array.from({ length: 2 }, () => le(VUONG, K.la, 4)); J.hat7 = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.hat.map, transparent: true, depthWrite: false })); s.raycast = () => {}; s.renderOrder = 4; J.body.add(s); return s; });
  J.nen7 = le(VUONG, K.nen, 1); J.nen7.rotation.x = -PI / 2; J.nen7.position.y = .05; J.nen7.scale.setScalar(.95);
}
export function song7(J, t) {
  GIAY.value = t; if (!J.canh7) return; const toa = J.toa7 || 0; J.mi7.visible = (J.cuoi7 || 0) > .5;
  J.qv7.forEach((s, i) => { s.material.opacity = .2 + .07 * Math.sin(t * 2 + i); });
  // cánh hoa hiện bên này, trôi qua trước mặt sang bên kia rồi bay đi
  { const k = J.ngam7 ?? -1, m = J.ngamCanh; m.visible = k > 0; if (k > 0) { const q = em(clamp((k - .15) / .65)), di = em(clamp((k - .72) / .28)); m.position.set(-.5 + 1.15 * q + di * .5, 2.62 + .14 * Math.sin(k * 9) + di * .75, 1.0 - .15 * q); m.rotation.set(.5 + Math.sin(t * 2) * .4, Math.sin(t * 1.6) * .7, t * 1.3); m.scale.setScalar(.115 * em(clamp(k / .14)) * (1 - di)); } }
  // bốn cánh rơi lượn quanh người, xoay người thì tỏa rộng ra; cánh thứ năm thỉnh thoảng lượn trọn một vòng quanh thân
  J.canh7.forEach((m, i) => { if (i < 4) { const k = (t * .085 + i * .27) % 1, a = i * 1.9 + t * .32, r = 1.05 + .16 * Math.sin(t * .7 + i * 2) + toa * .75; m.position.set(Math.sin(a) * r, 2.75 - k * 2.5, Math.cos(a) * r); m.rotation.set(t * .9 + i, a + Math.sin(t * 1.3 + i) * .6, t * .6 + i * 2); m.scale.setScalar((.07 + .06 * toa) * Math.min(1, Math.sin(k * PI) * 3)); } else { const k = (t % 7) / 2.6, a = k * TAU + 1; if (k >= 1) { m.scale.setScalar(.0001); return; } m.position.set(Math.sin(a) * .95, .8 + k * 1.3, Math.cos(a) * .95); m.rotation.set(.5, a + PI / 2, t * 2); m.scale.setScalar(.095 * Math.min(1, Math.sin(k * PI) * 3)); } });
  J.la7.forEach((m, i) => { const k = (t * .07 + i * .5) % 1, a = i * 3 + 1 - t * .25; m.position.set(Math.sin(a) * 1.15, 2.3 - k * 2, Math.cos(a) * 1.15); m.rotation.set(t * .7 + i, a, t * .5); m.scale.setScalar(.07 * Math.min(1, Math.sin(k * PI) * 3)); });
  J.hat7.forEach((m, i) => { const k = (t * .12 + i * .618) % 1, a = i * 2.4 + t * .2, r = .8 + .3 * ((i * 7) % 5) / 5; m.position.set(Math.sin(a) * r, .4 + k * 2.3, Math.cos(a) * r); m.scale.setScalar(.075 + .03 * (i % 3)); m.material.opacity = Math.sin(k * PI) * .9; });
}

/* ---- đặt xuống hoặc nâng cấp: cánh hoa bung nhẹ quanh váy rồi lượn rơi, thay cho khối màu chung của game ---- */
export function tungHoa(F, u, n = 14) {
  const y0 = u.y0 || 0, L = Array.from({ length: n }, (_, i) => ({ a: i / n * TAU + rnd(-.2, .2), r: rnd(1.3, 2.1), cao: rnd(1.1, 2.2), y: rnd(.6, 1.5), w: rnd(1.5, 3), s: rnd(.17, .25), d: rnd(0, .12) })), T = 1.7;
  for (const v of [0, 1]) dan(F, PHIEN, n, T, (i, t, o) => { if ((i % 3 === 2) !== !!v) return; const l = L[i], k = clamp((t - l.d) / (T - .15)); if (k <= 0) return; const r = .5 + l.r * (1 - (1 - k) ** 2.4), a = l.a + .5 * k; o.position.set(u.x + Math.sin(a) * r, Math.max(y0 + .12, y0 + l.y + l.cao * Math.sin(Math.min(1, k * 1.25) * PI * .8) - k * k * 1.6), u.z + Math.cos(a) * r); o.rotation.set(.5 + Math.sin(t * l.w * 2) * .6, a + t * l.w, l.a + t * l.w); o.scale.setScalar(l.s * em(k / .1) * (1 - em((k - .75) / .25)) + .0001); }, vl((v ? CANH2 : CANH)()));
}

/* ========== HOA VŨ: vòng xoay thả cánh hoa bay tới từng đồng đội trong tầm. Chỉ là hình ảnh của buff ========== */
const LUONG = [3, 4, 4, 5, 6];   // số cánh bay tới mỗi đồng đội theo cấp
export function hoaVu(F, u, lay) {
  const lv = u.level, y0 = u.y0 || 0, g = V(u.x, y0, u.z), nhin = o => { const q = F.may?.(); if (q) o.quaternion.copy(q); };
  // vài cánh hiện quanh người lúc mở tay, lượn theo vòng xoay rồi tan
  F.wait(.12, () => { const T = 1.7, n = 9; dan(F, PHIEN, n, T, (i, t, o) => { const k = t / T, a = i / n * TAU + 1.2 * k + TAU * em((t - .3) / 1.2), r = .75 + .7 * em(k); o.position.set(g.x + Math.sin(a) * r, y0 + .7 + (i % 3) * .5 + .4 * k, g.z + Math.cos(a) * r); o.rotation.set(.5, a, t * 2 + i); o.scale.setScalar(.2 * em(t / .35) * (1 - em((k - .72) / .28)) + .0001); }, vl(CANH())); });
  F.wait(HV.tha, () => { const ban = lay().slice(0, 14); if (!ban.length) return; const m = LUONG[lv - 1] || 3, N = ban.length * m, T = HV.bay + .5, L = Array.from({ length: N }, (_, i) => { const b = ban[Math.floor(i / m)], j = i % m, h = Math.atan2(b.x - g.x, b.z - g.z), a = h + (j - (m - 1) / 2) * .55 + rnd(-.15, .15), A = V(g.x + Math.sin(a) * .8, y0 + 1.0 + .22 * (j % 3), g.z + Math.cos(a) * .8), D = V(b.x + rnd(-.3, .3), (b.y || 0) + b.h * (.4 + .3 * (j % 3) / 2), b.z + rnd(-.3, .3)), d = Math.hypot(D.x - A.x, D.z - A.z); return { A, D, B: V((A.x + D.x) / 2 + Math.cos(h) * (j % 2 ? 1 : -1) * (.5 + d * .12), Math.max(A.y, D.y) + .9 + d * .08, (A.z + D.z) / 2 - Math.sin(h) * (j % 2 ? 1 : -1) * (.5 + d * .12)), tre: j * .07, dai: HV.bay, a: rnd(0, TAU), w: rnd(2, 3.4) }; });
    const cho = (l, t, o) => { const k = clamp((t - l.tre) / l.dai), q = k * k * (3 - 2 * k) * .6 + k * .4; o.position.copy(l.A).multiplyScalar((1 - q) ** 2).addScaledVector(l.B, 2 * q * (1 - q)).addScaledVector(l.D, q * q); return k; }, co = (k, t, l) => t < l.tre ? 0 : em(k / .18) * (1 - em((k - .93) / .07));
    // cấp 2: quầng trắng quanh cánh; cấp 3: hạt vàng theo sau; cấp 4 và 5: lấp lánh rõ và sáng hơn
    if (lv > 1) dan(F, VUONG, N, T, (i, t, o) => { const l = L[i], k = cho(l, t, o); nhin(o); o.scale.setScalar((.42 + .03 * lv + (lv > 3 ? .08 * Math.sin(t * 16 + i * 2) : 0)) * co(k, t, l) + .0001); }, vl(soft(), { opacity: .4 + .05 * lv, color: '#fff4f7' }));
    // vệt hồng rất mỏng theo sau từng cánh cho dễ nhìn
    if (F.list.length < 150) { const O = new THREE.Object3D(); L.forEach((l, i) => F.wait(l.tre, () => F.ribbon(l.dai, .07, i % 3 === 2 ? '#fff3ec' : '#ffb3d0', .26, k => { cho(l, l.tre + k * l.dai, O); return O.position.clone(); }, .5, 12))); }
    for (const v of [0, 1]) dan(F, PHIEN, N, T, (i, t, o) => { if (i % 3 === 2 !== !!v) { o.scale.setScalar(.0001); return; } const l = L[i], k = cho(l, t, o); o.rotation.set(.4 + .5 * Math.sin(t * l.w), l.a + t * 1.6, l.a + t * l.w); o.scale.setScalar((lv > 4 ? .35 : .32) * co(k, t, l) + .0001); }, vl((v ? CANH2 : CANH)()));
    if (lv > 2) { const H = N * (lv > 3 ? 2 : 1); dan(F, VUONG, H, T + .25, (i, t, o) => { const l = L[i % N], q = t - .07 - .06 * Math.floor(i / N), k = cho(l, q, o); nhin(o); o.position.y -= .06; o.scale.setScalar(.13 * co(k, q, l) * (.7 + .3 * Math.sin(t * 20 + i * 3)) + .0001); }, vl(HAT())); }
    // chạm: đốm sáng hồng trắng nhỏ, tan thành hạt li ti bay lên
    for (const [bi, b] of ban.entries()) F.wait(HV.bay, () => { const p = V(b.x, (b.y || 0) + b.h * .55, b.z); puff(F, p, soft, '#ffc4da', .45, 6, (o, k) => [1.7 + 1.0 * k, (.5 + .03 * lv) * (1 - k)]); puff(F, p, soft, '#ffffff', .28, 7, (o, k) => [.6 + .5 * k, .55 * (1 - k)]); const n = 6 + lv; dan(F, VUONG, n, .8, (i, t, o) => { const k = t / .8, a = i * 2.4 + bi, r = .35 + .75 * Math.sqrt(k); o.position.set(p.x + Math.sin(a) * r, p.y - .35 + (i % 4) * .25 + k * .9, p.z + Math.cos(a) * r); nhin(o); o.scale.setScalar(.13 * Math.sin(Math.min(1, k * 1.05) * PI) + .0001); }, vl(HAT())); }); });
}

/* ========== HOA CHÚC PHÚC: quanh đồng đội trong tầm ========== */
const MAX = 60, SO = [3, 4, 4, 5, 6];   // số cánh hoa quanh mỗi đồng đội theo cấp
export class HoaChuc {
  constructor(scene) {
    const mk = (g, m, n, o) => { const q = new THREE.InstancedMesh(g, m, n); q.count = 0; q.frustumCulled = false; q.renderOrder = o; q.raycast = () => {}; scene.add(q); return q; };
    this.canh = mk(PHIEN, vl(CANH()), MAX * 6, 5); this.sang = mk(VUONG, vl(soft(), { opacity: .5, color: '#fff4f7' }), MAX * 8, 4); this.hoa = [mk(VUONG, vl(HOA1(), { opacity: .88 }), MAX, 7), mk(VUONG, vl(HOA2()), MAX, 7)]; this.hat = mk(VUONG, vl(HAT()), MAX * 5, 6);
    this.co = new Map(); this.t = 0; this.o = new THREE.Object3D(); this.q = new THREE.Quaternion(); this.z = V(0, 0, 0);
  }
  // ban: [{ uid, x, y, z, h, lv }] đồng đội đang được buff, lv: cấp của Bách Hoa phủ tới. nhin: hướng camera. xoay(b): Bách Hoa bắt đầu vòng xoay, trả về số giây tới lúc cánh hoa chạm b. moi(b): gọi đúng lúc chạm
  update(ban, nhin, dt, xoay, moi) {
    this.t += dt; const t = this.t, o = this.o, dang = new Set(); for (const b of ban) { dang.add(b.uid); let c = this.co.get(b.uid); if (!c) this.co.set(b.uid, c = { k: 0, t: 0, lv: 0, a: b.uid * 1.7 }); if (c.dich !== b.lv || c.het) { c.dich = b.lv; c.het = false; c.hen = xoay?.(b) ?? 0; } if (c.hen != null && (c.hen -= dt) <= 0) { c.hen = null; c.t = 0; c.lv = b.lv; moi?.(b); } c.b = b; }
    const n = [0, 0, 0, 0, 0], M = [this.canh, this.sang, this.hoa[0], this.hoa[1], this.hat], ghi = j => { if (n[j] < M[j].instanceMatrix.count) { o.updateMatrix(); M[j].setMatrixAt(n[j]++, o.matrix); } };
    for (const [id, c] of this.co) { const on = dang.has(id); if (!on) c.het = true; c.k = clamp(c.k + (on ? (c.lv ? dt / .5 : 0) : -dt / .6)); c.t += dt; if (!c.k && !on) { this.co.delete(id); continue; } if (!c.lv) continue;
      // vừa nhận buff thì lượn nhanh trọn một vòng rồi chậm lại, trôi nhẹ
      c.a += dt * (.55 + 5.2 * Math.exp(-c.t * 2.2)); const { b, lv } = c, s = em(c.k), sl = SO[lv - 1] || 3, r = 1.12 + .35 * Math.exp(-c.t * 3), Y = b.y || 0;
      for (let i = 0; i < sl; i++) { const a = c.a + i / sl * TAU, y = Y + b.h * (.24 + .4 * ((i * 2) % sl) / sl) + .1 * Math.sin(t * 1.4 + i * 2); o.position.set(b.x + Math.sin(a) * r, y, b.z + Math.cos(a) * r); if (lv > 1) { o.quaternion.copy(nhin); o.scale.setScalar(s * (.27 + .03 * lv)); ghi(1); } o.rotation.set(.35 + .4 * Math.sin(t * 1.1 + i), a + PI / 2 + .5 * Math.sin(t * .9 + i * 3), .7 + t * .7 + i); o.scale.setScalar(s * (lv > 4 ? .155 : .14)); ghi(0); }
      // biểu tượng hoa trên đầu: nở bật lên, xoay một vòng rồi đứng yên
      const no = 1 + .45 * Math.sin(clamp(c.t / .5) * PI), xoay = (1 - em(c.t / .8)) * -TAU, y = Y + b.h + .62 + .04 * Math.sin(t * 1.8 + id); o.position.set(b.x, y, b.z); o.quaternion.copy(nhin); if (lv > 1) { o.scale.setScalar(s * (.55 + .07 * lv)); ghi(1); } this.z.set(0, 0, 1); o.quaternion.multiply(this.q.setFromAxisAngle(this.z, xoay + .08 * Math.sin(t * .9 + id))); o.scale.setScalar(s * no * [.3, .31, .37, .38, .42][lv - 1]); ghi(lv > 2 ? 3 : 2);
      if (lv > 2) for (let i = 0; i < lv - 1; i++) { const k = (t * .35 + i / (lv - 1) + id * .3) % 1, a = i * 2.4 + id - t * .4; o.position.set(b.x + Math.sin(a) * .95, Y + b.h * (.3 + k * .75), b.z + Math.cos(a) * .95); o.quaternion.copy(nhin); o.scale.setScalar(s * .13 * Math.sin(k * PI)); ghi(4); } }
    M.forEach((m, j) => { m.count = n[j]; m.visible = n[j] > 0; m.instanceMatrix.needsUpdate = true; });
  }
}
