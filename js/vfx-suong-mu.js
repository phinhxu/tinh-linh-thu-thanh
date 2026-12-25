// Phần sống của Vụ Ảnh (id 10): chất liệu tóc, váy đen trơn tự hóa thành sương, khối sương thay cho chân, vài dải sương quanh tóc và vai.
// haoQuang10(J) gắn vào model, song10(J, t, a) chạy mỗi khung hình. Hình khối nằm ở js/suong-mu.js.
import * as THREE from 'three';
import { TAU, paint } from './vfx-dia-chan.js';
import { lam, mau, DAU, T, GIO } from './vfx-mong-du.js';
import { muot } from './vfx-co-moc.js';
import { Mat } from './mong-du.js';
import { SUONG_G } from './suong-mu.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// váy: đen trơn óng nhẹ; từ đùi trở xuống màu đen loãng dần thành khói theo dòng sương, rồi trong dần tới đất. Không có mép vải
const NHIEU = `float bam(vec2 p){ return fract(sin(dot(p, vec2(12.99,78.23)))*43758.5); } float nh(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); float X = 8.; return mix(mix(bam(vec2(mod(i.x,X),i.y)), bam(vec2(mod(i.x + 1.,X),i.y)), f.x), mix(bam(vec2(mod(i.x,X),i.y + 1.)), bam(vec2(mod(i.x + 1.,X),i.y + 1.)), f.x), f.y); }`;
const TAN = { value: 0 };   // 0 bình thường, 1 thân dưới tan hết thành sương (tuyệt chiêu)
const vay = () => new THREE.ShaderMaterial({ transparent: true, ...DAU, uniforms: { t: T, tan_: TAN }, vertexShader: 'uniform float t; varying vec3 p, n, w; void main(){ p = position; float d = smoothstep(.75,.0,p.y), g = atan(p.x,p.z); vec3 q = p; q.xz *= 1. + d*(.05*sin(g*3. + t*1.2 + p.y*6.) + .03*sin(g*5. - t*1.6)); n = normalize(mat3(modelMatrix)*normal); vec4 m = modelMatrix*vec4(q,1.); w = m.xyz; gl_Position = projectionMatrix*viewMatrix*m; }',
  fragmentShader: `uniform float t, tan_; varying vec3 p, n, w; ${NHIEU} void main(){ vec3 N = normalize(n), W = normalize(cameraPosition - w); if (!gl_FrontFacing) N = -N; float g = atan(p.x,p.z)/6.2832 + .5, s = g*8. - p.y*3.4 - t*.45, a = nh(vec2(s, p.y*3. + t*.16))*.62 + nh(vec2(s*2. + 3., p.y*6. - t*.22))*.38;
    vec3 L = normalize(vec3(.35,.75,.55)), c = ${mau('#16161d')}*(.7 + .7*max(dot(N,L),0.)); c += ${mau('#9aa1b6')}*pow(max(0., dot(reflect(-L,N),W)), 5.)*.07 + ${mau('#666c82')}*pow(1. - abs(dot(N,W)), 3.)*.13;
    // ombre: đen ở hông, xám ở đùi, trắng khói ở chân; nhiễu chỉ lay nhẹ để dải màu vẫn đều
    float khoi = smoothstep(1.42,.3, p.y - tan_*.55 + (a - .5)*(.26 + tan_*.5)); vec3 k = mix(${mau('#dfe3ec')}, ${mau('#fbfcff')}, smoothstep(.25,.75,a)); c = mix(c, k, khoi*khoi*(1.6 - .6*khoi)); c += ${mau('#a98cf0')}*tan_*(.1 + .55*pow(1. - abs(dot(N,W)), 2.)); float y = p.y - tan_*.62; gl_FragColor = vec4(c, mix(1., smoothstep(-.04,.3,y + (a - .5)*(.2 + tan_*.6)), smoothstep(.5 + tan_*.2,.2,y)));\n#include <colorspace_fragment>\n}` });
// sương: nhiễu cuộn xoáy quanh trục, đậm ở giữa, tan ở mép
const suong = (dam, mep, toc) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { t: T }, vertexShader: 'uniform float t; varying vec2 q; varying vec3 n, e; void main(){ q = uv; vec3 p = position; float g = uv.x*6.2832; p.xz *= 1. + .06*sin(g*3. + t*1.3 + p.y*5.) + .04*sin(g*5. - t*1.7); p.y += .03*sin(g*2. + t); n = normalize(normalMatrix*normal); vec4 m = modelViewMatrix*vec4(p,1.); e = normalize(-m.xyz); gl_Position = projectionMatrix*m; }',
  fragmentShader: `uniform float t; varying vec2 q; varying vec3 n, e; float bam(vec2 p){ return fract(sin(dot(p, vec2(12.99,78.23)))*43758.5); } float nh(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); float X = 8.; return mix(mix(bam(vec2(mod(i.x,X),i.y)), bam(vec2(mod(i.x + 1.,X),i.y)), f.x), mix(bam(vec2(mod(i.x,X),i.y + 1.)), bam(vec2(mod(i.x + 1.,X),i.y + 1.)), f.x), f.y); }
  void main(){ float s = q.x*8. + q.y*3.2 - t*${toc}, a = nh(vec2(s, q.y*3.5 + t*.18)), b = nh(vec2(s*2. + 3., q.y*7. - t*.25)), k = a*.62 + b*.38, v = abs(dot(normalize(n), e)); vec3 c = mix(${mau('#8d95a5')}, ${mau('#f4f6fa')}, smoothstep(.25,.75,k)); float al = ${mep}*mix(1., smoothstep(.22,.62,k), ${dam})*smoothstep(.0,.45,v); al *= smoothstep(0.,.28,q.y)*smoothstep(1.,.35,q.y); gl_FragColor = vec4(c, clamp(al,0.,1.));\n#include <colorspace_fragment>\n}` });
// dải sương mỏng quanh tóc và vai
const DAI = (() => { const M = new Mat(); for (const [a0, v, y0, y1, r, w, p] of [[1.2, .62, 1.9, 2.15, .95, .085, 0], [1.9, .42, 2.75, 2.4, .92, .075, 2], [2.0, .38, 1.35, 1.6, 1.0, .08, 4]]) { const P = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = a0 + t * v * TAU, R = r * (1 + .16 * Math.sin(t * 5 + p)); P.push([Math.sin(a) * R, y0 + (y1 - y0) * t + .09 * Math.sin(t * 7 + p), Math.cos(a) * R * .85 - .06]); } M.dai(P, t => w * Math.sin(t * Math.PI) ** .7 + .002, { n: 46, m: 4, det: .16, pha: p, ra: V(0, 1, .1) }); } return M.geo(); })();
const BUI = paint(128, (x, h) => { for (let i = 0; i < 11; i++) { const a = i * 2.4, d = h * .36 * Math.sqrt(i / 11), r = h * (.36 + i % 3 * .07), X = h + Math.cos(a) * d, Y = h + Math.sin(a) * d * .7, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, i % 2 ? 'rgba(236,240,247,.34)' : 'rgba(182,190,204,.32)'); g.addColorStop(1, 'rgba(200,206,218,0)'); x.fillStyle = g; x.fillRect(0, 0, h * 2, h * 2); } });
let CL; const chatLieu = () => { if (CL) return CL; CL = {
  toc: lam(`vec3 N = normalize(nn); if (!gl_FrontFacing) N = -N; float u = K.x, g = abs(fract(K.y*4. + .06*sin(u*18.)) - .5)*2.; vec3 c = mix(${mau('#cfd7e4')}, ${mau('#fbfcff')}, smoothstep(.0,.45,g)); c = mix(c, ${mau('#c9d2df')}, smoothstep(.55,1.,u)*.55); c *= .56 + .44*max(dot(N, normalize(vec3(.35,.75,.55))), 0.) + .08*N.y; c *= mix(.86, 1., smoothstep(.0,.3,g)); vec3 W = normalize(cameraPosition - w); c += ${mau('#aebbd0')}*pow(1. - abs(dot(N, W)), 3.)*.25; gl_FragColor = vec4(c, 1.);`, DAU, .11),
  vay: vay(), loi: suong('.8', '.8', '.45'), vo: suong('.9', '.8', '.8'), vo2: suong('1.', '.55', '1.15'),
  dai: lam(`float u = K.x, n = nhieu(vec2(u*7. - t*.7 + K.z, K.y*3.)); gl_FragColor = vec4(mix(${mau('#b4bcca')}, ${mau('#ffffff')}, n), (.24 + .5*n)*sin(u*3.1416));`, { transparent: true, depthWrite: false }, .03) }; muot(CL.toc); return CL; };
export function haoQuang10(J) {
  const C = chatLieu(), G = SUONG_G, gan = (k, g, m, o = 0, bong) => { const q = new THREE.Mesh(g, m); q.renderOrder = o; q.raycast = () => {}; q.castShadow = !!bong; if (m.uniforms?.gio) q.onBeforeRender = () => { GIO.value = J.gio || 0; m.uniformsNeedUpdate = true; }; if (m.uniforms?.tan_) q.onBeforeRender = () => { TAN.value = J.tan10 || 0; m.uniformsNeedUpdate = true; }; J[k].add(q); return q; };
  gan('toc', G.toc, C.toc); gan('body', G.vay, C.vay, 0, true);
  // da nhợt tự sáng nhẹ, đứng ngược nắng mặt vẫn rõ
  const da = C.da ||= new THREE.MeshBasicMaterial({ color: '#eceff7', transparent: true, opacity: .55, depthWrite: false }); for (const [k, y, w, h, d] of [['head', .42, .822, .802, .782], ['lb', -.46, .152, .3, .152], ['rb', -.46, .152, .3, .152]]) gan(k, new THREE.BoxGeometry(w, h, d), da).position.y = y;
  // sương đặt trong nhóm riêng để luôn chạm đất dù người lơ lửng lên xuống
  J.may = new THREE.Group(); J.may.scale.set(.9, 1, .9); J.body.add(J.may); for (const [g, m, o] of [[G.loi, C.loi, 1], [G.vo, C.vo, 2], [G.vo2, C.vo2, 3]]) { const q = new THREE.Mesh(g, m); q.renderOrder = o; q.raycast = () => {}; J.may.add(q); }
  J.dai10 = gan('body', DAI, C.dai, 4); J.bui10 = Array.from({ length: 9 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: BUI(), transparent: true, depthWrite: false })); m.renderOrder = 3; m.raycast = () => {}; J.may.add(m); return m; });
}
export function song10(J, t, a) {
  T.value = t; if (!J.may) return; J.may.position.y = -J.body.position.y + .1; J.dai10.rotation.y = Math.sin(t * .35) * .22;
  J.bui10.forEach((m, i) => { const k = (t * .09 + i / 9) % 1, g = i * 2.4 + t * .32, r = .5 + k * 1.05; m.position.set(Math.sin(g) * r, .2 + (i % 3) * .1 + .06 * Math.sin(t + i), Math.cos(g) * r); m.scale.set(1.05 + k * .7, .62 + k * .1, 1); m.material.opacity = Math.sin(k * Math.PI) * (.85 + a * .15); m.material.rotation = Math.sin(t * .4 + i) * .2; });
}
