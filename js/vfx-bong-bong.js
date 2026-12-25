// Phần sống của Bong Bóng (id 25): chất liệu tóc nước và áo phồng; bong bóng xà phòng viền ngọc trai, giọt nước lấp lánh trôi quanh người.
// haoQuang25(J) gắn vào model, song25(J, t) chạy mỗi khung hình. Hình khối nằm ở js/bong-bong.js.
import * as THREE from 'three';
import { lam, mau, DAU, T } from './vfx-mong-du.js';
import { muot } from './vfx-co-moc.js';
import { PI, TAU } from './vfx-dia-chan.js';
import { BB } from './bong-bong.js';
const S = 'vec3 N = normalize(nn); if (!gl_FrontFacing) N = -N; float s = .7 + .34*max(dot(N, normalize(vec3(.35,.75,.55))), 0.) + .08*N.y; vec3 W = normalize(cameraPosition - w);';
export const CAU = new THREE.SphereGeometry(1, 24, 18), GIOT = new THREE.LatheGeometry(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI; return new THREE.Vector2(Math.sin(a) * (1 - .55 * i / 12) * .8 + .001, -Math.cos(a) * (i > 6 ? 1.5 : 1)); }), 12);
// vỏ xà phòng: giữa gần như trong suốt, viền xanh lam và trắng ngọc trai, cầu vồng rất nhẹ, một đốm sáng cửa sổ và một vệt dưới
const DINH = 'varying vec3 n, p; void main(){ vec3 m = normal; vec4 v = vec4(position,1.);\n#ifdef USE_INSTANCING\nm = mat3(instanceMatrix)*m; v = instanceMatrix*v;\n#endif\nn = normalize(normalMatrix*m); p = position; gl_Position = projectionMatrix*modelViewMatrix*v; }';
export const bongXaPhong = (ro = 0) => new THREE.ShaderMaterial({ uniforms: { t: T, a: { value: 1 }, ro: { value: ro } }, vertexShader: DINH, transparent: true, depthWrite: false, fragmentShader: `uniform float t, a, ro; varying vec3 n, p; void main(){ float d = clamp(n.z,0.,1.), f = pow(1. - d, 2.2 - .8*ro); vec3 cv = .5 + .5*cos(6.2832*(f*1.1 + p.y*.35 + .12*sin(p.x*3. + t) + vec3(0.,.33,.67))); vec3 c = mix(${mau('#8fd8ff')}, ${mau('#f4fbff')}, smoothstep(.35,.95,f)); c = mix(c, cv, (.24 + .2*ro)*smoothstep(.1,.5,f)); float g = smoothstep(.955,.985,dot(n, normalize(vec3(-.5,.58,.64)))), h = smoothstep(.97,.99,dot(n, normalize(vec3(.5,-.55,.67))))*.6; gl_FragColor = vec4(mix(c, vec3(1.), max(g,h)), a*clamp(.1 + .08*ro + f*(.85 + .3*ro) + g*.9 + h, 0., 1.));\n#include <colorspace_fragment>\n}` });
// miệng cười hé: mép trên võng nhẹ, lưỡi nằm gọn trong lòng miệng, ôm theo môi dưới
const RX = .1, RY = .1, mep = a => [Math.cos(a) * RX, Math.sin(a) * RY], hinh = P => { const h = new THREE.Shape(); P.forEach(([x, y], i) => h[i ? 'lineTo' : 'moveTo'](x, y)); return new THREE.ShapeGeometry(h); }, day = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
const MIENG = hinh([...day(PI, TAU, 28, mep), ...day(1, -1, 14, k => [k * RX, -.022 * (1 - k * k)]).slice(1, -1)]), G = 1.02, LUOI = hinh([...day(PI + G, TAU - G, 18, a => mep(a).map(v => v * .93)), ...day(1, -1, 14, k => [k * Math.cos(G) * RX * .93, -Math.sin(G) * RY * .93 + .034 * Math.sqrt(1 - k * k)]).slice(1, -1)]);
let CL; const chatLieu = () => { if (CL) return CL;
  const toc = lac => muot(lam(`${S} float u = K.x, g = abs(fract(K.y*3. + .06*sin(u*12.)) - .5)*2.; vec3 c = mix(${mau('#6fbbe8')}, ${mau('#a6def8')}, smoothstep(.0,.65,g)); c = mix(c, ${mau('#d8f6ff')}, smoothstep(.5,1.,u)*.85); float R = pow(max(0.,dot(reflect(-normalize(vec3(.35,.75,.55)),N),W)),16.); c = c*s*1.07 + vec3(1.)*R*.32 + ${mau('#7fe8e0')}*pow(1. - abs(dot(N,W)),3.)*.14; gl_FragColor = vec4(c, 1.);`, DAU, lac));
  return CL = { toc: toc(.005), duoi: toc(.035), bong: bongXaPhong(), mieng: new THREE.MeshLambertMaterial({ color: '#9a3450', side: 2, ...DAU }), luoi: new THREE.MeshLambertMaterial({ color: '#ff8c9e', side: 2, ...DAU }), giot: new THREE.MeshPhongMaterial({ color: '#8fe0ff', emissive: '#2f8fc0', emissiveIntensity: .35, specular: '#ffffff', shininess: 90, transparent: true, opacity: .88 }),
    // áo: xanh pastel ngả trắng xuống gấu, đường lượn hình bong bóng và vài vòng tròn nhạt
    ao: muot(lam(`${S} float u = K.x, v = K.y; vec3 c = mix(${mau('#a9def7')}, ${mau('#d3f0fc')}, smoothstep(.1,.5,u)); float y = .57 + .045*abs(sin(v*3.14159*8.)), d = smoothstep(y - .006, y + .006, u); c = mix(c, vec3(1.,1.,1.)*.985, d); c = mix(c, ${mau('#35c9b4')}, smoothstep(.013,.007,abs(u - y))); for (int i = 0; i < 2; i++) { float q = float(i); vec2 g = vec2(fract(v*(8.) + q*.5) - .5, (u - .27 - q*.13)*4.6); float r = length(g*vec2(1.,1.)), R = .17 - q*.05; c = mix(c, vec3(1.), .75*smoothstep(.035,.015,abs(r - R)) + .22*step(r,R)); } c = c*s*1.04 + vec3(1.)*pow(max(0.,dot(reflect(-normalize(vec3(.35,.75,.55)),N),W)),18.)*.16; gl_FragColor = vec4(c, 1.);`, DAU, .004)) }; };
// [góc, bán kính, cao, cỡ, tốc độ]: bốn quả đầu nằm gần tóc và vai, các quả sau trôi quanh thân
const VI = [[-1.0, .86, 2.95, .13, .16], [1.15, .9, 2.55, .17, -.13], [-1.35, .82, 1.62, .11, .2], [1.5, .8, 1.78, .09, -.22], [.55, 1.2, 1.15, .24, .24], [2.7, 1.25, 1.55, .3, .2], [-2.3, 1.22, 2.3, .2, .18], [-.6, 1.18, .72, .15, .28], [3.9, 1.1, .5, .11, .3], [1.9, 1.32, 2.95, .1, .2]];
export function haoQuang25(J) {
  const C = chatLieu(), gan = (k, g, m, bong) => { const q = new THREE.Mesh(g, m); q.raycast = () => {}; q.castShadow = !!bong; J[k].add(q); return q; };
  gan('toc', BB.toc, C.toc, 1); gan('duoi', BB.duoi, C.duoi, 1); gan('body', BB.ao, C.ao, 1);
  J.bot25 = VI.map(() => { const m = gan('body', CAU, C.bong); m.renderOrder = 3; return m; }); J.giot25 = Array.from({ length: 8 }, () => gan('body', GIOT, C.giot));
  for (const [g, c, z] of [[MIENG, 'mieng', .463], [LUOI, 'luoi', .467]]) gan('head', g, C[c]).position.set(0, .235, z);
  const b = gan('toc', CAU, C.bong); b.position.set(-.5, 1.3, .24); b.scale.setScalar(.15); b.renderOrder = 3;
}
export function song25(J, t) {
  T.value = t; if (!J.bot25) return;
  J.bot25.forEach((m, i) => { const [g, r, y, s, v] = VI[i], gan = i < 4, a = g + (gan ? Math.sin(t * .6 + i * 2) * .22 : t * v), w = Math.sin(t * 2.6 + i * 1.9) * .06; m.position.set(Math.sin(a) * r, y + Math.sin(t * .9 + i * 1.7) * .13, Math.cos(a) * r); m.scale.set(s * (1 + w), s * (1 - w), s * (1 + w)); });
  J.giot25.forEach((m, i) => { const a = i / 8 * TAU - t * .35, r = .95 + .22 * Math.sin(i * 2.3), k = (t * .22 + i * .37) % 1; m.position.set(Math.sin(a) * r, .55 + k * 2.1, Math.cos(a) * r); m.rotation.z = Math.sin(t + i) * .3; m.scale.setScalar((.032 + .014 * (i % 3)) * Math.min(1, Math.sin(k * PI) * 3)); });
}
