// Ánh sáng của Lưu Ly (id 18): mặt gương trước ngực như thấu kính nước, vài đốm lấp lánh quanh người (bậc SR nên nhẹ).
// haoQuang18(J) gắn vào model, song18(J, t) chạy mỗi khung hình. Hình khối nằm ở js/luu-ly.js.
import * as THREE from 'three';
import { TAU, PI, paint, radial, soft } from './vfx-dia-chan.js';
import { RG } from './luu-ly.js';
const mau = h => { const c = new THREE.Color(h); return `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(4)).join()})`; }, CS = '\n#include <colorspace_fragment>\n';
const VS = 'varying vec3 p, n, v; varying vec2 q; void main(){ p = position; q = uv; vec4 m = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = normalize(-m.xyz); gl_Position = projectionMatrix*m; }';
/* ---- mặt gương: vòm kính, trời sáng phía trên, gợn sóng tròn, vệt sáng cong ở góc ---- */
const matGuong = () => new THREE.ShaderMaterial({ transparent: true, uniforms: { t: { value: 0 }, a: { value: 0 } }, vertexShader: VS, fragmentShader: `uniform float t, a; varying vec3 p, n, v; varying vec2 q; void main(){ vec2 z = p.xy/${RG.toFixed(3)}; float r = length(z), s = sin(r*15. - t*2.6)*exp(-r*1.6); vec2 g = z + z/(r + .05)*s*.05; vec3 c = mix(${mau('#2f96cc')}, ${mau('#8fe0f6')}, smoothstep(-1.,.5,g.y - g.x*.25)); c = mix(c, ${mau('#f2fdff')}, smoothstep(.15,1.15,g.y + .1*sin(g.x*3. + t*.6))*.75);
  float d = length(z - vec2(.06,-.06)), cung = smoothstep(.07,.02,abs(d - .78))*smoothstep(.55,.95,dot(normalize(z), normalize(vec2(-.7,.72)))); c = mix(c, vec3(1.), cung*.95); c = mix(c, vec3(1.), smoothstep(.09,.05,length((z - vec2(.42,-.5))*vec2(1.,1.4)))*.8); float b = z.x*.8 + z.y - 1.6*fract(t*.16)*2. + 1.4; c += smoothstep(.14,.0,abs(b))*.28; c = mix(c, ${mau('#1f6fa6')}, smoothstep(.8,1.,r)*.45); c = mix(c, ${mau('#f4feff')}, a*(1. - r*r*.6)*.9); gl_FragColor = vec4(c, 1.);${CS}}` });
const DOM = paint(64, (x, h) => { radial(x, h, [[0, 'rgba(220,253,255,.95)'], [.16, 'rgba(150,236,244,.5)'], [.5, 'rgba(90,205,224,.12)'], [1, 'rgba(90,205,224,0)']]); x.fillStyle = '#ffffff'; for (const [a, b] of [[3.2, h * .92], [h * .6, 2.4]]) { x.beginPath(); x.moveTo(h - a, h); x.quadraticCurveTo(h, h, h, h - b); x.quadraticCurveTo(h, h, h + a, h); x.quadraticCurveTo(h, h, h, h + b); x.quadraticCurveTo(h, h, h - a, h); x.fill(); } });
let G; const hinh = () => G ||= new THREE.SphereGeometry(1, 40, 14, 0, TAU, 0, PI / 2).rotateX(PI / 2).scale(RG * 1.01, RG * 1.01, .088).translate(0, 0, .034);
export function haoQuang18(J) {
  const gan = (k, g, m, o) => { const q = new THREE.Mesh(g, m); q.raycast = () => {}; q.renderOrder = o; J[k].add(q); return m; }, spr = (k, map, c, o) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: c, transparent: true, depthWrite: false, opacity: o })); m.raycast = () => {}; J[k].add(m); return m; };
  J.kinh = gan('guong', hinh(), matGuong(), 1); J.loe = spr('guong', soft(), '#9fefff', .25); J.loe.position.z = .12; J.dom18 = Array.from({ length: 7 }, () => spr('body', DOM(), '#ffffff', 1));
}
export function song18(J, t) {
  if (!J.kinh) return; const a = J.loa || 0; J.kinh.uniforms.t.value = t; J.kinh.uniforms.a.value = a; J.loe.material.opacity = .16 + .04 * Math.sin(t * 2) + a * .55; J.loe.scale.setScalar(.85 + a * .8);
  J.dom18.forEach((m, i) => { const k = (t * .16 + i * .618) % 1, q = (i % 2 ? 1 : -1) * (1.35 + .45 * Math.sin(i * 2.4) + k * .35), r = .98 + .2 * Math.sin(i * 3); m.position.set(Math.sin(q) * r, .35 + ((i * .37) % 1) * 2.6 + k * .5, Math.cos(q) * r); m.scale.setScalar((.15 + .06 * (i % 3)) * Math.sin(k * PI) ** 2 + .001); });
}
