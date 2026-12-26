// Hiệu ứng chảy máu dùng chung cho mọi nhân vật gây chảy máu: 6 giọt máu nhỏ bắn liên tục ra hai bên hông con quái (trái và phải theo hướng nó đang đi), mỗi bên 3 giọt, bay vòng cung rồi rơi xuống.
// js/battle.js gọi chayMau(o, co, dt, D) mỗi khung hình: co là quái còn đang chảy máu, D là hàm đo kích thước quái (doQuai). Cả 6 giọt nằm trong một lượt vẽ, đường bay tính trong shader nên rất nhẹ.
import * as THREE from 'three';
import { mau } from './vfx-mong-du.js';
// 6 ô vuông: k.x là hông nào (-1 phải, 1 trái), k.y là giọt thứ mấy. Không có pháp tuyến để các chiêu chép dáng quái bỏ qua
const G = new THREE.BufferGeometry(); { const p = [], k = [], ix = []; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const n = p.length / 3; p.push(-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0); for (let j = 0; j < 4; j++) k.push(s, i); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); } G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('k', new THREE.Float32BufferAttribute(k, 2)); G.setIndex(ix); }
const mMau = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { t: { value: Math.random() * 5 }, a: { value: 0 }, s: { value: 0 }, w: { value: .5 }, c: { value: 1 }, y: { value: 1 } }, vertexShader: `attribute vec2 k; uniform float t, s, w, c, y; varying vec2 q; varying float r, mo; float ba(float x){ return fract(sin(x*91.7)*43758.5); }
  void main(){ float id = k.y + (k.x > 0. ? 0. : 7.), k0 = t*1.5 + k.y/3. + (k.x > 0. ? 0. : .17), lan = floor(k0), h = fract(k0), g = ba(id + lan*3.1), g2 = ba(id + lan*5.7);
    // trục dọc thân và trục ngang hông của con quái, bỏ tỉ lệ phóng của nó
    vec3 truoc = normalize(mat3(modelMatrix)*vec3(1.,0.,0.)), hong = normalize(mat3(modelMatrix)*vec3(0.,0.,1.))*k.x, len = vec3(0.,1.,0.);
    vec3 v = hong*(1.15 + .35*g) + len*(1.45 - .4*k.y + .35*g2) + truoc*(g2 - .5)*.25, p0 = hong*w + (truoc*(k.y - 1.)*-.22 + len*(.3 - .27*k.y))*c, x = modelMatrix[3].xyz + len*y + p0 + (v*h + len*-2.1*h*h)*c, vt = v + len*-4.2*h;
    r = (.066 + .014*g + .014*s)*c*smoothstep(0.,.1,h)*(1. - .5*smoothstep(.72,1.,h)); mo = 1. - smoothstep(.88,1.,h);
    // giọt luôn quay mặt về người xem, đuôi kéo ngược hướng bay
    vec4 m = viewMatrix*vec4(x,1.); vec2 d = (viewMatrix*vec4(vt,0.)).xy; float l = length(d); d = l > .001 ? d/l : vec2(0.,1.); q = vec2(position.x*1.35, position.y*2.3 - .9); m.xy += (d*q.y + vec2(-d.y,d.x)*q.x)*r; gl_Position = projectionMatrix*m; }`, fragmentShader: `uniform float a; varying vec2 q; varying float r, mo; void main(){ float n = abs(q.x), b = q.y > 0. ? length(q) - 1. : n - pow(clamp(1. + q.y/2.9,0.,1.),1.15), e = fwidth(q.x)*1. + .01; float hd = smoothstep(e,-e,b); if (hd < .01) discard; vec3 m = mix(${mau('#ff3350')}, ${mau('#b8001f')}, clamp(.5 - q.y*.45,0.,1.)); m = mix(m, ${mau('#7a0016')}, smoothstep(-.3,-.05,b)*.7); m = mix(m, vec3(1.,.86,.88), smoothstep(.32,.16,length(q - vec2(-.28,.3)))); gl_FragColor = vec4(m, hd*mo*a);\n#include <colorspace_fragment>\n}` });
export function chayMau(o, co, dt, do_) {
  o.mauA = Math.max(0, Math.min(1, (o.mauA || 0) + dt * (co ? 8 : -4))); o.mauS = Math.max(0, (o.mauS || 0) - dt * 3); if (o.mauA <= 0) { if (o.mau) o.mau.visible = false; return; }
  // đo lúc con quái quay mặt theo trục x để lấy đúng bề ngang hông
  if (!o.mau) { const q = o.g.rotation.y; o.g.rotation.y = 0; const D = do_(o); o.g.rotation.y = q; o.g.updateMatrixWorld(true); const m = o.mau = new THREE.Mesh(G, mMau()), U = m.material.uniforms; m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = 8; U.w.value = Math.min(D.z, D.x) * .5; U.c.value = Math.max(.75, Math.min(2.2, D.h * .55)); U.y.value = D.c.y; o.g.add(m); }
  const U = o.mau.material.uniforms; o.mau.visible = true; U.t.value += dt; U.a.value = o.mauA; U.s.value = o.mauS;
}
