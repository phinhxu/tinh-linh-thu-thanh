// Phần sống của Mộng Linh (id 15): chất liệu tóc, váy chiton viền hoa văn chữ triện, khăn, bình gốm; bụi mơ trào từ miệng bình, cánh hoa anh túc lượn quanh.
// haoQuang15(J) gắn vào model, song15(J, t) chạy mỗi khung hình. Hình khối nằm ở js/ru-ngu.js.
import * as THREE from 'three';
import { lam, mau, DAU, T } from './vfx-mong-du.js';
import { muot } from './vfx-co-moc.js';
import { paint, soft, PI, TAU } from './vfx-dia-chan.js';
import { NGU } from './ru-ngu.js';
const S = 'vec3 N = normalize(nn); if (!gl_FrontFacing) N = -N; float s = .64 + .4*max(dot(N, normalize(vec3(.35,.75,.55))), 0.) + .1*N.y;';
// hoa văn chữ triện (meander) lát liền: đỏ của ảnh là nét vẽ
const TRIEN = paint(128, (x, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, h * 2, h * 2); x.strokeStyle = '#fff'; x.lineWidth = 13; x.lineJoin = 'miter'; x.beginPath(); for (const [i, p] of [[-4, 112], [16, 112], [16, 16], [108, 16], [108, 84], [50, 84], [50, 50], [78, 50]].entries()) x[i ? 'lineTo' : 'moveTo'](...p); x.stroke(); x.beginPath(); x.moveTo(10, 112); x.lineTo(132, 112); x.stroke(); });
const trien = () => { const t = TRIEN(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const Z = paint(128, (x, h) => { x.shadowColor = '#c98ad8'; x.shadowBlur = 8; x.strokeStyle = '#fff3e6'; x.lineWidth = 15; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(h * .55, h * .55); x.lineTo(h * 1.45, h * .55); x.lineTo(h * .55, h * 1.45); x.lineTo(h * 1.45, h * 1.45); x.stroke(); });
let CL; const chatLieu = () => { if (CL) return CL; const m = { value: trien() }, toc = (lac, ngon) => muot(lam(`${S} float u = K.x, g = abs(fract(K.y*4. + .05*sin(u*14.)) - .5)*2.; vec3 c = mix(${mau('#7a3560')}, ${mau('#a9507c')}, smoothstep(.0,.6,g)); c = mix(c, ${mau('#ef8f76')}, ${ngon}); vec3 W = normalize(cameraPosition - w); c = c*s*1.06 + ${mau('#ffc0b0')}*pow(max(0.,dot(reflect(-normalize(vec3(.35,.75,.55)),N),W)),14.)*.22; gl_FragColor = vec4(c, 1.);`, DAU, lac)); return CL = {
  toc: toc(.004, '0.'), lx: toc(.03, 'smoothstep(.4,1.,u)*.85'),
  vay: muot(lam(`${S} float u = K.x, v = K.y, x = K.z; vec3 c = mix(${mau('#fff6e6')}, ${mau('#f3dfc6')}, (.5 + .5*cos(v*6.2832*14. + 3.14))*(.25 + .5*u)); float y = x > .5 ? (u - .74)/.17 : (u - .05)/.16, k = x > .5 ? texture2D(m, vec2(v*22., 1. - y)).r : 0., b = step(0.,y)*step(y,1.)*step(.5,x), vien = x > .5 ? smoothstep(.945,.955,u) + (smoothstep(.695,.705,u) - smoothstep(.72,.73,u)) : smoothstep(.17,.14,u); c = mix(c, ${mau('#2f7f92')}, clamp(b*step(.5,k) + vien,0.,1.)); gl_FragColor = vec4(c*s*1.05, 1.);`, DAU, .018, { m })),
  khan: muot(lam(`${S} float u = K.x, y = abs(K.y - .5)*2.; vec3 c = mix(${mau('#f7a27c')}, ${mau('#ffc79a')}, u); c = mix(c, ${mau('#f2b93c')}, smoothstep(.93,.95,u)); gl_FragColor = vec4(c*s*1.05, 1.);`, DAU, .09)),
  binh: muot(lam(`${S} float u = K.x, v = K.y; vec3 g = ${mau('#e07b46')}, d = ${mau('#3a2430')}, c = g; float a = step(.08,u)*step(u,.22) + step(.8,u); c = mix(c, d, clamp(a,0.,1.)); float y = (u - .42)/.13, b = step(0.,y)*step(y,1.); c = mix(c, d, b*step(.5, texture2D(m, vec2(v*9., y)).r)); c = mix(c, d, step(.385,u)*step(u,.4) + step(.57,u)*step(u,.585)); float tia = step(.24,u)*step(u,.37)*step(abs(fract(v*14.) - .5)*2., 1. - (u - .24)/.13); c = mix(c, d, tia); vec3 W = normalize(cameraPosition - w); c = c*s*1.05 + pow(max(0.,dot(reflect(-normalize(vec3(.35,.75,.55)),N),W)),22.)*.4; gl_FragColor = vec4(c, 1.);`, DAU, 0, { m })) }; };
const CANH = (() => { const g = new THREE.SphereGeometry(1, 8, 5, 0, TAU, 0, 1.15); g.scale(.12, .05, .15); return g; })();
export function haoQuang15(J) {
  const C = chatLieu(), gan = (k, g, m, bong) => { const q = new THREE.Mesh(g, m); q.raycast = () => {}; q.castShadow = !!bong; J[k].add(q); return q; }, spr = (cha, map, o, mauSac = '#ffffff') => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: mauSac, transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = o; m.raycast = () => {}; cha.add(m); return m; };
  gan('toc', NGU.toc, C.toc, 1); gan('lx', NGU.lx, C.lx, 1).position.y = -.08; gan('body', NGU.vay, C.vay, 1); gan('khan', NGU.khan, C.khan, 1); gan('binh', NGU.binh, C.binh, 1);
  // mí mắt trái: hạ xuống khi lim dim, khép hẳn thì hiện đường mi cong
  J.mi15 = new THREE.Group(); J.mi15.position.set(-.215, .605, .514); J.head.add(J.mi15); const da = CL.da ||= new THREE.MeshLambertMaterial({ color: '#f6cda6', ...DAU }), mi = CL.mi ||= new THREE.MeshLambertMaterial({ color: '#4e2238', ...DAU }), hop = (m, w, h, d, x, y, z, r) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.rotation.z = r || 0; q.raycast = () => {}; J.mi15.add(q); return q; }; J.mia15 = hop(da, .3, 1, .02, 0, 0, 0); J.mib15 = hop(mi, .28, .034, .024, 0, 0, .006); J.mic15 = [-1, 1].map(k => hop(mi, .15, .04, .024, k * .062, -.165, .012, -k * .42));
  J.mo15 = Array.from({ length: 7 }, (_, i) => spr(J.binh, soft(), 4, ['#d9a8f0', '#ffd98a', '#f7b0c0'][i % 3])); J.z15 = spr(J.body, Z(), 4); const mc = CL.canh ||= new THREE.MeshLambertMaterial({ color: '#ff6a4c', side: 2 }); J.canh15 = Array.from({ length: 6 }, () => gan('body', CANH, mc));
}
// mí mắt theo J.nham: 0 mở, 1 khép hẳn
export function miMat(J) { if (!J.mi15) return; const k = J.nham || 0, h = .34 * k, kin = k > .94; J.mi15.visible = k > .03; J.mia15.scale.y = Math.max(.01, h); J.mia15.position.y = .01 - h / 2; J.mib15.position.y = .01 - h; J.mib15.visible = !kin; J.mic15.forEach(q => { q.visible = kin; }); }
export function song15(J, t) {
  T.value = t; if (!J.mo15) return; miMat(J); J.mo15.forEach((m, i) => { const k = (t * .42 + i / 7) % 1; m.position.set(Math.sin(k * 6 + i * 2) * .14 * k - k * .12, .42 + k * .75, Math.cos(i * 2.4 + k * 4) * .13 * k); m.scale.setScalar(.12 + k * .26); m.material.opacity = Math.sin(k * PI) * .85; });
  { const k = t * .3 % 1; J.z15.position.set(-.62 - k * .25 + .06 * Math.sin(k * 9), 1.75 + k * .9, .3); J.z15.scale.setScalar(.14 + k * .2); J.z15.material.opacity = Math.sin(k * PI) * .9; J.z15.material.rotation = .2 * Math.sin(k * 6); }
  J.canh15.forEach((m, i) => { const a = i / 6 * TAU + t * .55, r = 1.12 + .14 * Math.sin(t + i * 2); m.position.set(Math.cos(a) * r, 1.15 + .75 * Math.sin(i * 1.9 + t * .7), Math.sin(a) * r * .9 - .1); m.rotation.set(t * 1.3 + i, a, t * .9 + i * 2); });
}
