// Địa Tích: thằn lằn đá khổng lồ của Trấn Nguyên cấp 5. Đầu nhìn về +z, gốc ở hông, chạm đất khi gốc cao HONG.
// Mỗi khớp là một khối đã gộp; vật liệu tự tô đá, mạch vàng nóng, tinh thể, mắt và tan rã theo biến tan.
import * as THREE from 'three';
import { V, PI, TAU } from './vfx-dia-chan.js';
export const HONG = 1.75;
let hat = 5; const R = () => (hat = hat * 16807 % 2147483647) / 2147483647;
// loai: 0 đá, 1 tinh thể hổ phách, 2 mắt, 3 lõi nóng, 4 răng và vuốt
class Gop { constructor() { this.P = []; this.L = []; this.H = []; }
  them(g, loai, m) { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, v = V(0, 0, 0), s = R() * 40; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); this.P.push(v.x, v.y, v.z); this.L.push(loai); this.H.push(s); } return this; }
  // tảng đá: khối vuông bo góc, sần nhẹ. s: nửa kích thước
  da(x, y, z, a, b, c, r = [0, 0, 0], loai = 0) { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, map = {}; for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], k = q.map(n => n.toFixed(2)).join(), j = map[k] ||= .93 + R() * .13, f = n => Math.sign(n) * Math.abs(n) ** .62; p.setXYZ(i, f(q[0]) * a * j, f(q[1]) * b * j, f(q[2]) * c * j); } return this.them(g, loai, new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(1, 1, 1))); }
  // gai nhọn từ p theo hướng d
  gai(p, d, dai, w, loai = 1, canh = 5) { const g = new THREE.ConeGeometry(w, dai, canh, 2).translate(0, dai / 2 - w * .3, 0), a = g.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) < dai * .1) a.setXYZ(i, a.getX(i) * .8, a.getY(i), a.getZ(i) * .8); return this.them(g, loai, new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...d).normalize()), V(1, 1, 1))); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('l', new THREE.Float32BufferAttribute(this.L, 1)); g.setAttribute('h', new THREE.Float32BufferAttribute(this.H, 1)); return g; } }
const KHOP = { goc: [0, 0, 0], sau: [0, 0, 0, 'goc'], truoc: [0, .05, 1.5, 'sau'], co: [0, .15, 3.7, 'truoc'], dau: [0, .1, 1.15, 'co'], ham: [0, -.18, .25, 'dau'],
  tl: [1.4, -.15, 2.7, 'truoc'], tr: [-1.4, -.15, 2.7, 'truoc'], sl: [1.3, -.1, -.3, 'sau'], sr: [-1.3, -.1, -.3, 'sau'], tl2: [1.55, .2, .35, 'tl'], tr2: [-1.55, .2, .35, 'tr'], sl2: [1.5, .2, -.2, 'sl'], sr2: [-1.5, .2, -.2, 'sr'], d0: [0, 0, -1.4, 'sau'] };
for (let i = 1; i < 8; i++) KHOP['d' + i] = [0, 0, -1.3, 'd' + (i - 1)];
let KHO; const hinh = () => { if (KHO) return KHO; const G = {}, k = n => G[n] ||= new Gop();
  // thân: tảng đá chồng như vảy, giữa các tảng là lõi nóng; bụng phẳng
  k('sau').da(0, -.05, .3, 1.12, .82, 1.5, [0, 0, 0], 3).da(0, 0, -.6, 1.3, .98, .82).da(0, .06, .75, 1.46, 1.06, .74);
  k('truoc').da(0, 0, 1.7, 1.2, .85, 2.0, [0, 0, 0], 3).da(0, .08, .72, 1.6, 1.12, .76).da(0, .12, 2.12, 1.66, 1.16, .72).da(0, .1, 3.32, 1.36, 1.0, .58);
  for (const e of [-1, 1]) { k('truoc').da(e * 1.22, .62, 1.45, .5, .4, .72, [0, 0, -e * .5]).da(e * 1.16, .64, 2.7, .52, .4, .64, [0, 0, -e * .5]); k('sau').da(e * 1.08, .52, .1, .46, .38, .76, [0, 0, -e * .5]); }
  for (const [n, z, h, w] of [['sau', -.9, .95, .27], ['sau', -.05, 1.2, .32], ['sau', .85, 1.4, .36], ['truoc', .45, 1.65, .4], ['truoc', 1.35, 1.95, .45], ['truoc', 2.3, 1.7, .42], ['truoc', 3.2, 1.3, .34]]) { k(n).gai([0, .85, z], [0, 1, -.42], h, w); for (const e of [-1, 1]) k(n).gai([e * .62, .8, z - .2], [e * .55, 1, -.45], h * .58, w * .66); }
  k('co').da(0, .02, .35, .8, .66, 1.0, [0, 0, 0], 3).da(0, .05, .4, 1.06, .84, .56).gai([0, .72, .3], [0, 1, -.5], 1.05, .28);
  // đầu dẹt hình nêm, gờ mày dày, diềm gai hai bên má
  k('dau').da(0, .16, .55, 1.3, .6, .85).da(0, .1, 1.5, 1.02, .46, .72).da(0, .02, 2.25, .74, .34, .5, [.08, 0, 0]).da(0, .52, .45, .55, .26, .7);
  for (const e of [-1, 1]) { k('dau').da(e * .8, .55, .95, .34, .24, .62, [.12, e * .22, -e * .25]).da(e * .94, .3, 1.12, .2, .2, .26, [0, e * .3, 0], 2).da(e * .28, .3, 2.55, .13, .1, .14); for (const [y, z, h, x] of [[.55, .1, 1.35, .7], [.2, 0, 1.55, 1.05], [-.12, .1, 1.1, 1.15]]) k('dau').gai([e * x, y, z], [e * .95, .35 + y * .6, -.9], h, .25); for (let i = 0; i < 6; i++) k('dau').gai([e * (.52 + .05 * i), -.26, 2.45 - i * .32], [e * .1, -1, .1], .42 - i * .03, .11, 4, 4); }
  k('dau').gai([0, .35, 2.35], [0, 1, .35], .5, .2);
  k('ham').da(0, -.2, .75, .98, .24, .85).da(0, -.16, 1.75, .7, .19, .55); k('ham').da(0, .02, .95, .66, .1, 1.0, [0, 0, 0], 3); for (const e of [-1, 1]) for (let i = 0; i < 5; i++) k('ham').gai([e * (.5 + .06 * i), -.08, 2.05 - i * .34], [e * .1, 1, .1], .34, .1, 4, 4);
  // chân bè sang hai bên, bàn chân năm vuốt
  for (const [n, e, s] of [['tl', 1, 1.05], ['tr', -1, 1.05], ['sl', 1, 1], ['sr', -1, 1]]) { const tr = n[0] === 't' ? .35 : -.2; k(n).da(e * .75, .1, tr * .45, .95 * s, .52 * s, .6 * s, [0, -e * tr * .4, e * .12]).da(e * .4, .32, .05, .6, .5, .62).gai([e * .9, .5, tr * .4], [e * .4, 1, -.3], .6, .18);
    const c = k(n + '2'); c.da(0, -.02, 0, .52, .5, .54).da(0, -.78, .06, .42 * s, .72, .46 * s).da(0, -1.62, .32, .62 * s, .22, .72 * s); for (let i = 0; i < 5; i++) { const a = (i - 2) * .42; c.da(Math.sin(a) * .78, -1.68, .42 + Math.cos(a) * .72, .15, .15, .38, [0, a, 0]).gai([Math.sin(a) * 1.05, -1.68, .42 + Math.cos(a) * 1.02], [Math.sin(a), -.12, Math.cos(a)], .55, .13, 4, 4); } }
  for (let i = 0; i < 8; i++) { const r = 1.02 * (1 - i / 8.6) ** .85 + .06; k('d' + i).da(0, -.05, -.62, r * .74, r * .62, .72, [0, 0, 0], 3).da(0, 0, -.62, r, r * .86, .54); if (i < 7) k('d' + i).gai([0, r * .7, -.55], [0, 1, -.55], .95 - i * .09, .25 - i * .02); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k('d7').gai([0, 0, -1.0], [Math.sin(a), Math.cos(a), -.9 + (i % 2) * .5], 1.15, .22); } k('d7').da(0, 0, -1.05, .42, .42, .42);
  KHO = {}; for (const n in G) KHO[n] = G[n].geo(); return KHO; };
const VERT = 'attribute float l, h; varying float L, H; varying vec3 p, w; void main(){ L = l; H = h; p = position; vec4 q = modelMatrix*vec4(position,1.); w = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }';
const FRAG = `uniform float t, sang, tan3; varying float L, H; varying vec3 p, w; float bam(vec3 q){ return fract(sin(dot(q, vec3(12.99,78.23,37.72)))*43758.5); } float nh(vec3 q){ vec3 i = floor(q), f = fract(q); f = f*f*(3. - 2.*f); vec2 e = vec2(0.,1.); return mix(mix(mix(bam(i), bam(i + e.yxx), f.x), mix(bam(i + e.xyx), bam(i + e.yyx), f.x), f.y), mix(mix(bam(i + e.xxy), bam(i + e.yxy), f.x), mix(bam(i + e.xyy), bam(i + e.yyy), f.x), f.y), f.z); }
  void main(){ vec3 N = normalize(cross(dFdx(w), dFdy(w))), W = normalize(cameraPosition - w); if (dot(N,W) < 0.) N = -N; float tn = nh(p*1.6 + H)*.75 + nh(p*4.5 + H)*.25; if (tn < tan3*1.05 - .02) discard; float mep = smoothstep(.13,.0, tn - tan3*1.05)*step(.001,tan3); vec3 S = normalize(vec3(-.35,.8,.45)); float s = .5 + .62*max(dot(N,S),0.) + .14*N.y; vec3 c;
    if (L < .5) { float v = nh(p*2.2 + H), v2 = nh(p*5. + H); c = mix(vec3(.05,.026,.015), vec3(.17,.088,.045), v*.7 + v2*.3); c = mix(c, vec3(.3,.17,.08), smoothstep(.5,.95,N.y)*.45); c *= s*1.35; float m = abs(nh(p*1.25 + H + 9.) - .5), ve = smoothstep(.05,.012,m); c = mix(c, mix(vec3(1.,.13,.0), vec3(1.,.55,.06), smoothstep(.03,.0,m)), ve*(.35 + .65*sang)); }
    else if (L < 1.5) { float g = pow(1. - abs(dot(N,W)),2.); c = mix(vec3(.55,.1,.005), vec3(1.,.44,.04), s*.85) + g*vec3(.4,.22,.05) + pow(max(dot(reflect(-S,N),W),0.),10.)*.6 + sang*vec3(.2,.1,.02); }
    else if (L < 2.5) { c = mix(vec3(1.,.3,.0), vec3(1.,.8,.2), .3 + .6*sang); }
    else if (L < 3.5) { c = mix(vec3(.8,.09,.0), vec3(1.,.38,.03), .3 + .5*sang + .2*sin(t*8. + p.z*3.)); }
    else { c = vec3(.8,.68,.46)*s*1.1; }
    c = mix(c, vec3(1.,.72,.2), mep); gl_FragColor = vec4(c,1.);
    #include <colorspace_fragment>
  }`;
export function diaTich() {
  const m = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, sang: { value: .3 }, tan3: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG, side: 2 }), J = {}, H = hinh();
  for (const n in KHOP) { const [x, y, z, cha] = KHOP[n]; J[n] = new THREE.Group(); J[n].position.set(x, y, z); if (cha) J[cha].add(J[n]); if (H[n]) { const q = new THREE.Mesh(H[n], m); q.raycast = () => {}; q.castShadow = true; q.frustumCulled = false; J[n].add(q); } }
  return { J, U: m.uniforms, m, goc: J.goc };
}

// mảnh đất đá gãy, dùng cho đá văng và sóng đất
export const MANH = new Gop().da(0, 0, 0, 1, 1, 1).geo();
