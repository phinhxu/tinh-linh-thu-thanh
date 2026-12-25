// Phần sống và chiêu của Đấu Thần (id 14). haoQuang14(J): tóc, áo, ống tay. lienHoan: đánh thường Liên Hoàn Quyền, mốc giây ở QUYEN trong js/dau-than.js.
// bachLiet: tuyệt chiêu Bách Liệt Võ Kỹ, mốc giây ở NHIP14 trong js/ult.js. Chỉ có vệt gió, tia va chạm và bụi chân, không phép thuật.
import * as THREE from 'three';
import { NHIP14 } from './ult.js';
import { lam, mau, DAU, T as GIAY } from './vfx-mong-du.js';
import { muot } from './vfx-co-moc.js';
import { V, PI, TAU, rnd, ease, clamp, paint, smoke, puff } from './vfx-dia-chan.js';
import { DT, QUYEN } from './dau-than.js';
const S = 'vec3 N = normalize(nn); if (!gl_FrontFacing) N = -N; float s = .66 + .38*max(dot(N, normalize(vec3(.35,.75,.55))), 0.) + .08*N.y;';
let CL; const chatLieu = () => CL ||= {
  // tóc trắng bạc nhiều sợi mảnh
  toc: muot(lam(`${S} float u = K.x, g = abs(fract(K.y*4. + .06*sin(u*15.)) - .5)*2., soi = abs(fract(K.y*17. + .1*sin(u*9.) + K.z*.37) - .5)*2., to = abs(fract(K.y*7. + .08*sin(u*6.)) - .5)*2.; vec3 c = mix(${mau('#a9b1bc')}, ${mau('#ffffff')}, .25*smoothstep(.0,.55,g) + .4*smoothstep(.0,.5,soi) + .35*smoothstep(.0,.5,to)), W = normalize(cameraPosition - w); c = c*s*1.06 + vec3(1.)*pow(max(0.,dot(reflect(-normalize(vec3(.35,.75,.55)),N),W)),12.)*.2; gl_FragColor = vec4(c, 1.);`, DAU, .004)),
  duoi: muot(lam(`${S} float u = K.x, g = abs(fract(K.y*4. + .06*sin(u*15.)) - .5)*2., soi = abs(fract(K.y*17. + .1*sin(u*9.) + K.z*.37) - .5)*2., to = abs(fract(K.y*7. + .08*sin(u*6.)) - .5)*2.; vec3 c = mix(${mau('#a9b1bc')}, ${mau('#ffffff')}, .25*smoothstep(.0,.55,g) + .4*smoothstep(.0,.5,soi) + .35*smoothstep(.0,.5,to)), W = normalize(cameraPosition - w); c = mix(c, c*${mau('#86cdf7')}*1.08, smoothstep(.45,1.,u)); c = c*s*1.06 + vec3(1.)*pow(max(0.,dot(reflect(-normalize(vec3(.35,.75,.55)),N),W)),12.)*.2; gl_FragColor = vec4(c, 1.);`, DAU, .05)),
  // sườn xám xanh da trời: vạt chéo sang nách phải, nút thắt trắng; hai mảng sườn xanh đậm, phần dưới cắt kiểu đồ bơi
  ao: muot(lam(`${S} float y = K.x, a = K.y*6.28318, x = sin(a), f = step(0., cos(a)); vec3 c = mix(${mau('#56aee8')}, ${mau('#8ed2f8')}, smoothstep(1.1,2.1,y)); vec3 d = ${mau('#ffffff')}; float vat = 2.17 - .26*pow(max(0.,-x),.75), v = abs(y - vat)*f*step(x,.0) + (1. - f*step(x,.0)); c = mix(c, d, smoothstep(.013,.009,v)); for (int i = 0; i < 3; i++) { float X = -.32 - float(i)*.26, Y = 2.17 - .26*pow(-X,.75); vec2 q = vec2((x - X)*.3, y - Y); c = mix(c, d, f*smoothstep(.02,.014,length(q*vec2(1.,.55)))); c = mix(c, ${mau('#2f86cc')}, f*smoothstep(.009,.005,length(q))); } float ben = smoothstep(.76,.775,abs(x)); c = mix(c, ${mau('#2c6fae')}, ben*step(y,2.02)); c = mix(c, d, smoothstep(.022,.014,abs(abs(x) - .76))*step(y,2.02)); float cat = mix(1.09 + .07*smoothstep(.2,1.,abs(x)), 1.12 + .15*smoothstep(.12,1.,abs(x)), smoothstep(-.35,.35,cos(a))); c = mix(c, ${mau('#2f86cc')}, smoothstep(cat + .045,cat + .041,y)); c = mix(c, d, smoothstep(cat + .034,cat + .03,y)); c = mix(c, ${mau('#fbe6dc')}, smoothstep(cat + .003,cat,y)); gl_FragColor = vec4(c*s*1.05, 1.);`, DAU)),
  tayt: muot(lam(`${S} vec3 c = mix(${mau('#66bbf0')}, ${mau('#55aee8')}, .5 + .5*sin(K.y*60.)); c = mix(c, ${mau('#f4f6fa')}, smoothstep(-.187,-.183,K.x)); c = mix(c, ${mau('#2f86cc')}, smoothstep(.007,.004,abs(K.x + .203))); gl_FragColor = vec4(c*s*1.08, 1.);`, DAU)),
  tayd: muot(lam(`${S} vec3 c = mix(${mau('#66bbf0')}, ${mau('#55aee8')}, .5 + .5*sin(K.y*60.)); c = mix(c, ${mau('#f4f6fa')}, smoothstep(-.436,-.44,K.x)); c = mix(c, ${mau('#2f86cc')}, smoothstep(.007,.004,abs(K.x + .42))); gl_FragColor = vec4(c*s*1.08, 1.);`, DAU)) };
export function haoQuang14(J) { const C = chatLieu(), gan = (k, g, m) => { const q = new THREE.Mesh(g, m); q.raycast = () => {}; q.castShadow = true; J[k].add(q); }; gan('toc', DT.toc, C.toc); gan('bang', DT.bang, C.duoi); gan('body', DT.ao, C.ao); for (const e of ['l', 'r']) { gan(e + 'a', DT.tayt, C.tayt); gan(e + 'b', DT.tayd, C.tayd); } }
export const song14 = t => { GIAY.value = t; };

/* ---- tia va chạm: các nét gió vót nhọn hai đầu tỏa ra không đều, lõi trống để không che đòn ---- */
const TIA = [0, 1].map(v => paint(256, (x, h) => { const n = v ? 9 : 7; for (const [c, w] of [['rgba(96,190,255,.85)', 1], ['#ffffff', .52]]) { x.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * TAU + ((i * 37) % 10 - 5) * .035, r0 = h * (.2 + .05 * (i % 2)), r1 = h * (.62 + .34 * ((i * 53) % 10) / 10), m = r0 + (r1 - r0) * .3, b = h * .052 * w; x.beginPath(); x.moveTo(h + Math.cos(a) * r0, h + Math.sin(a) * r0); x.lineTo(h + Math.cos(a) * m - Math.sin(a) * b, h + Math.sin(a) * m + Math.cos(a) * b); x.lineTo(h + Math.cos(a) * r1, h + Math.sin(a) * r1); x.lineTo(h + Math.cos(a) * m + Math.sin(a) * b, h + Math.sin(a) * m - Math.cos(a) * b); x.closePath(); x.fill(); } } }));
const VONG = paint(256, (x, h) => { x.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; x.strokeStyle = i % 2 ? 'rgba(150,224,255,.9)' : '#ffffff'; x.lineWidth = 7; x.beginPath(); x.arc(h, h, h * .8, a, a + .75); x.stroke(); } });
const va = (F, p, s, manh = 0) => { puff(F, p, TIA[manh ? 1 : 0], '#ffffff', .2 + manh * .1, 9, (m, k) => [s * (.75 + .6 * ease(k)), 1 - k ** 2.5]); puff(F, p, VONG, '#ffffff', .18 + manh * .1, 8, (m, k) => [s * (.4 + .75 * ease(k)), .85 * (1 - k)]); };
const bui = (F, p, r, n, s) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-.3, .3), v = rnd(.7, 1.1); puff(F, p, smoke, '#e8e2d4', .5, 5, (m, k) => { m.position.set(p.x + Math.cos(a) * r * v * ease(k), p.y + .15 + k * .35, p.z + Math.sin(a) * r * v * ease(k)); return [s * (.6 + .8 * k), .5 * (1 - k)]; }); } };
// điểm trên khớp trong thế giới; điểm va chạm ở mặt trước con quái, phía người đánh
const khop = (F, u, k, y, z = 0) => { const p = V(u.x, 1, u.z); return () => { const J = F.noi?.(u.uid); if (J?.[k]) { J[k].updateWorldMatrix(true, false); J[k].localToWorld(p.set(0, y, z)); } return p; }; };
const cham = (F, uid, b, u, cao) => { const e = uid != null && F.quai?.(uid), p = V(b.x, 1, b.z), s = e ? Math.min(2.2, e.g.scale.x) : 1; if (e) p.set(e.g.position.x, 0, e.g.position.z); const d = V(u.x - p.x, 0, u.z - p.z).normalize(); return p.addScaledVector(d, .88 * s).setY((e ? e.g.position.y : 0) + cao * .85 * s); };
const vet = (F, u, k, y, T, w, z = 0) => { const p = khop(F, u, k, y, z); F.ribbon(T, w, '#6cc4ff', .1, () => p().clone(), .55, 12); F.ribbon(T, w * .45, '#ffffff', .08, () => p().clone(), .95, 12); };
// ba vệt gió ngắn sau lưng lúc lướt
const luot = (F, u, T) => { for (const [k, y, z] of [['body', .8, -.3], ['body', 1.7, -.35], ['head', .5, -.5]]) { const p = khop(F, u, k, y, z); F.ribbon(T, .07, '#dff4ff', .14, () => p().clone(), .75, 10); } };

/* ========== ĐÁNH THƯỜNG: LIÊN HOÀN QUYỀN ========== */
export function lienHoan(F, a, b, u, to) {
  const Q = QUYEN, g = V(u.x, u.y0 || 0, u.z); bui(F, g, .5, 3, .5); F.wait(Q.lao, () => luot(F, u, .16)); F.wait(Q.dam - .07, () => vet(F, u, 'lb', -.6, .12, .2)); F.wait(Q.dam, () => va(F, cham(F, to.uid, b, u, .85), 1.35));
  F.wait(Q.da - .1, () => vet(F, u, 'lk', -.58, .17, .26, .08)); F.wait(Q.da, () => va(F, cham(F, to.uid, b, u, .45), 1.7));
}
/* ========== TUYỆT CHIÊU: BÁCH LIỆT VÕ KỸ ========== */
export function bachLiet(F, { u, c: at, uid }) {
  const N = NHIP14, [n1, n2, n3, n4, n5] = N.no, d = h => cham(F, uid, at, u, h); bui(F, V(u.x, u.y0 || 0, u.z), .7, 4, .65);
  F.wait(.14, () => luot(F, u, n1 - .16)); F.wait(n1 - .07, () => vet(F, u, 'lb', -.6, .13, .22)); F.wait(n1, () => va(F, d(.9), 1.5)); F.wait(n2 - .07, () => vet(F, u, 'rb', -.6, .13, .22)); F.wait(n2, () => va(F, d(.95), 1.5));
  F.wait(n3 - .14, () => vet(F, u, 'lk', -.58, .24, .34, .08)); F.wait(n3, () => va(F, d(.9), 1.9)); F.wait(n4 - .08, () => vet(F, u, 'lb', -.6, .15, .32)); F.wait(n4, () => { va(F, d(.85), 2.1); });
  F.wait(n4 + .16, () => { const p = khop(F, u, 'body', 0)().clone().setY(0); bui(F, p, .7, 4, .6); }); F.wait(n5 - .15, () => vet(F, u, 'lk', -.6, .22, .5, .06));
  F.wait(n5, () => { const p = d(.75); va(F, p, 3.3, 1); bui(F, p.clone().setY(.05), 1.9, 8, 1.1); for (let i = 0; i < 4; i++) { const g = i / 4 * TAU + .5, r0 = .7; F.ribbon(.26, .13, i % 2 ? '#8fd8ff' : '#ffffff', .14, k => V(p.x + Math.cos(g + k * .9) * (r0 + 1.7 * k), .35 + k * .5, p.z + Math.sin(g + k * .9) * (r0 + 1.7 * k)), .85, 12); } F.quake?.(.18); });
}
