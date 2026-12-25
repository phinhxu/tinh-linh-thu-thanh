// Phần sống của Thanh Đằng (id 5): chất liệu tóc xoăn, vỏ rễ, dây leo; ánh ấn ký trên trán; vài đốm sáng rừng và lá non bay.
// haoQuang5(J) gắn vào model, song5(J, t, a) chạy mỗi khung hình. Hình khối nằm ở js/co-moc.js.
import * as THREE from 'three';
import { PI, TAU, paint, radial } from './vfx-dia-chan.js';
import { lam, mau, DAU, T, GIO } from './vfx-mong-du.js';
import { CONG5 } from './co-moc.js';
let CL; const chatLieu = () => CL ||= {
  // tóc: xanh đậm ở chân, xanh lá ở thân, xanh non ở ngọn; rãnh tối giữa các sợi, vệt bóng mềm
  toc: lam(`vec3 N = normalize(nn); if (!gl_FrontFacing) N = -N; float u = K.x, g = abs(fract(K.y*4. + .08*sin(u*30.)) - .5)*2.; vec3 c = mix(${mau('#1c5a32')}, ${mau('#2f8f44')}, smoothstep(.05,.5,u)); c = mix(c, ${mau('#8ecb55')}, smoothstep(.62,1.,u)*.85); c *= mix(.74, 1.1, smoothstep(.0,.4,g)); c *= .52 + .62*max(dot(N, normalize(vec3(.35,.75,.55))), 0.) + .12*N.y; vec3 W = normalize(cameraPosition - w); float b = pow(max(0., dot(reflect(-normalize(vec3(.35,.8,.55)), N), W)), 12.); c += ${mau('#e2f7ae')}*b*.26 + ${mau('#6fbf5a')}*pow(1. - abs(dot(N, W)), 3.)*.2; gl_FragColor = vec4(c, 1.);`, DAU, .035),
  // rễ: nâu gỗ có thớ dọc, rêu bám phần trên, gờ sáng trắng ngà
  re: lam(`vec3 N = phap(); float u = K.x, th = nhieu(vec2(K.y*11. + K.z, u*4.)), v = smoothstep(.35,.7,th); vec3 c = mix(${mau('#4f3421')}, ${mau('#9a6f45')}, v); c = mix(c, ${mau('#c9a673')}, smoothstep(.72,.95,th)*.7); float r = smoothstep(.5,.05,u)*smoothstep(.42,.66,nhieu(vec2(K.y*5. + K.z*3., u*9.))); c = mix(c, ${mau('#5f8a3c')}, r*.75); c *= sang(N)*(.78 + .3*smoothstep(.0,.7,u)); c += ${mau('#f3e6c6')}*vien()*.13; gl_FragColor = vec4(c, 1.);`, DAU),
  lot: lam(`gl_FragColor = vec4(mix(${mau('#21331c')}, ${mau('#3a2a1b')}, smoothstep(.1,.8,K.x))*sang(phap()), 1.);`, DAU),
  day: lam(`vec3 N = phap(); gl_FragColor = vec4(mix(${mau('#3f7a34')}, ${mau('#8ecb55')}, K.x)*sang(N), 1.);`, DAU, .02),
};
// tóc cần pháp tuyến mượt thay cho mặt phẳng từng mảnh
export const muot = m => { m.vertexShader = m.vertexShader.replace('varying vec3 K, w, e;', 'varying vec3 K, w, e, nn;').replace('K = k;', 'K = k; nn = normalize(mat3(modelMatrix)*normal);'); m.fragmentShader = m.fragmentShader.replace('varying vec3 K, w, e;', 'varying vec3 K, w, e, nn;'); return m; };
const DOM = paint(64, (x, h) => radial(x, h, [[0, '#ffffff'], [.18, '#f4ffd8'], [.42, 'rgba(176,232,96,.85)'], [.7, 'rgba(110,190,60,.22)'], [1, 'rgba(110,190,60,0)']])), NGOC = paint(64, (x, h) => radial(x, h, [[0, 'rgba(210,255,238,.95)'], [.25, 'rgba(70,226,176,.6)'], [.6, 'rgba(40,200,150,.2)'], [1, 'rgba(40,200,150,0)']])), LA = paint(64, (x, h) => { const g = x.createLinearGradient(0, 4, 0, 60); g.addColorStop(0, '#cbea86'); g.addColorStop(1, '#5aa53e'); x.fillStyle = g; x.beginPath(); x.moveTo(h, 3); x.bezierCurveTo(56, 18, 54, 46, h, 61); x.bezierCurveTo(10, 46, 8, 18, h, 3); x.fill(); x.strokeStyle = '#eaf8c4'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(h, 8); x.lineTo(h, 56); x.stroke(); });
export function haoQuang5(J) {
  const moi = !CL, C = chatLieu(); if (moi) muot(C.toc); const gan = (k, g, m, bong) => { const q = new THREE.Mesh(g, m); q.raycast = () => {}; q.castShadow = !!bong; q.onBeforeRender = () => { GIO.value = J.gio || 0; m.uniformsNeedUpdate = true; }; J[k].add(q); return q; }, spr = (k, map, s, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: map(), transparent: true, depthWrite: false, opacity: o })); m.scale.setScalar(s); m.renderOrder = 5; m.raycast = () => {}; J[k].add(m); return m; };
  gan('toc', CONG5.tocsau, C.toc); gan('mai', CONG5.toctruoc, C.toc); gan('body', CONG5.lot, C.lot, true); gan('body', CONG5.re, C.re, true); gan('body', CONG5.day, C.day); for (const k of ['lb', 'rb']) gan(k, CONG5.tayday, C.day);
  J.an = spr('head', NGOC, .4, .6); J.an.position.set(0, .6, .45); J.dom = Array.from({ length: 11 }, (_, i) => spr('body', i < 7 ? DOM : LA, .12, 1));
}
export function song5(J, t, a) {
  T.value = t; if (!J.an) return; a = J.sangAn || 0; const n = .5 + .5 * Math.sin(t * 1.8); J.an.material.opacity = .42 + .22 * n + a * .5; J.an.scale.setScalar(.36 + .06 * n + a * .22);
  J.dom.forEach((m, i) => { const la = i > 6, k = (t * (la ? .13 : .1) + i * .31) % 1, g = i * 2.4 + t * (la ? .5 : .25), r = 1.05 + .28 * Math.sin(i * 3.1); m.position.set(Math.sin(g) * r, la ? 3 - k * 2.7 : .3 + k * 2.7, Math.cos(g) * r); m.material.opacity = Math.min(1, Math.sin(k * PI) * 1.6) * (m.position.y > 1.9 && Math.cos(g) > .3 ? 0 : 1); m.scale.setScalar(la ? .17 : .12 + .03 * (i % 3)); if (la) m.material.rotation = Math.sin(t * 2 + i) * .9 + i; });
}
