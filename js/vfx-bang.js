// Băng làm chậm: hiệu ứng dùng chung cho mọi con quái đang bị chậm. Sương giá kết hoa dưới đất, tinh thể băng có khối mọc quanh chân, hơi lạnh và bụi tuyết lấp lánh bay lên; hết chậm thì băng tan.
// js/battle.js gọi them(o, e) cho từng con đang chậm rồi update(dt, t) mỗi khung hình. Cả bầy quái chỉ tốn 3 lượt vẽ, mọi chuyển động tính trong shader.
import * as THREE from 'three';
import { mau } from './vfx-mong-du.js';
import { DUOI } from './duoi.js';
const TOI = 160, ba = i => { const x = Math.sin(i * 91.7 + 4.1) * 43758.5; return x - Math.floor(x); };
// tinh thể: lăng trụ sáu cạnh đầu nhọn lệch, mọc nghiêng ra ngoài, to nhỏ xen kẽ thành cụm. g: gốc của tinh thể, k: (vị trí ngang trên mặt, độ cao 0 tới 1, thứ tự mọc)
const TINH = (() => {
  const P = [], N = [], G = [], K = [], v = (x, y, z) => new THREE.Vector3(x, y, z), cum = 7;
  for (let c = 0, id = 0; c < cum; c++) for (let j = 0; j < 4; j++, id++) {
    const a = c / cum * 6.283 + (ba(c) - .5) * .5 + (j ? (j - 2) * .2 + (ba(id) - .5) * .12 : 0), lon = j === 0, r = lon ? .8 + ba(id + 2) * .08 : .86 + ba(id + 9) * .24, h = lon ? .5 + ba(id * 3 + 1) * .34 : .17 + ba(id + 3) * .22, b = lon ? .115 + ba(id + 6) * .03 : .055 + ba(id + 5) * .035, ng = .24 + ba(id + 7) * .3 + (lon ? 0 : .2);
    const goc = v(Math.cos(a) * r, 0, Math.sin(a) * r), truc = v(Math.cos(a) * Math.sin(ng), Math.cos(ng), Math.sin(a) * Math.sin(ng)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), truc), xo = ba(id + 11) * 6, dinh = v((ba(id + 13) - .5) * b * .9, h, (ba(id + 17) - .5) * b * .9), V = (i, y, s) => v(Math.cos(xo + i * 1.0472) * b * s, y, Math.sin(xo + i * 1.0472) * b * s);
    const tam = (A, B, C, ka, kb, kc) => { const n = B.clone().sub(A).cross(C.clone().sub(A)).normalize().applyQuaternion(q); for (const [p, k] of [[A, ka], [B, kb], [C, kc]]) { const w = p.clone().applyQuaternion(q).add(goc); P.push(w.x, w.y, w.z); N.push(n.x, n.y, n.z); G.push(goc.x, goc.y, goc.z); K.push(k, Math.max(0, p.y) / h, c * .07 + (lon ? 0 : .25)); } };
    for (let i = 0; i < 6; i++) { const vai = h * (.62 + .1 * ba(id * 7 + i)), vb = h * (.62 + .1 * ba(id * 7 + (i + 1) % 6)), A = V(i, -.08, .82), B = V(i + 1, -.08, .82), C = V(i + 1, vb, 1), D = V(i, vai, 1); tam(A, C, B, 0, 1, 1); tam(A, D, C, 0, 0, 1); tam(D, dinh, C, 0, .5, 1); }
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('g', new THREE.Float32BufferAttribute(G, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 3)); return g;
})();
const o4 = (n, f) => { const g = new THREE.InstancedBufferGeometry(), p = [], j = [], x = []; for (let i = 0; i < n; i++) { const b = i * 4; p.push(-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0); for (let q = 0; q < 4; q++) j.push(i); x.push(b, b + 1, b + 2, b, b + 2, b + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('j', new THREE.Float32BufferAttribute(j, 1)); g.setIndex(x); return g; };
// A: tâm và bề ngang con quái, B: hướng quay, chiều cao tinh thể, độ kết băng 0 tới 1 (âm là quái bay), số ngẫu nhiên
const DAU = `attribute vec4 A, B; uniform float t; float ba(float x){ return fract(sin(x*91.7 + 4.1)*43758.5); } vec2 xo(vec2 p, float g){ float c = cos(g), s = sin(g); return vec2(c*p.x + s*p.y, c*p.y - s*p.x); }`;
const NEN = `float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } vec2 h2(vec2 p){ return vec2(hh(p), hh(p + 17.3)); } float no(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(hh(i),hh(i + vec2(1.,0.)),f.x), mix(hh(i + vec2(0.,1.)),hh(i + 1.),f.x), f.y); }`;
const mTinh = u => new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: u, vertexShader: `${DAU} attribute vec3 g, k; varying vec3 n, e, q; varying vec4 c;
  void main(){ float a = clamp(abs(B.z)*1.5 - k.z,0.,1.); a = 1. - pow(1. - a,3.); a *= 1. + .12*sin(a*3.1416);   // mọc lên có đà, cụm này sau cụm kia
    vec3 p = g + (position - g)*vec3(a); vec3 s = vec3(A.w, B.y, A.w); p *= s; p.xz = xo(p.xz, B.x + B.w*6.); vec3 m = normal/s; m.xz = xo(m.xz, B.x + B.w*6.); vec4 w = vec4(p + A.xyz, 1.); n = normalize(m); e = cameraPosition - w.xyz; q = position*2.2 + B.w*9.; c = vec4(k.xy, a, B.w); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float t; varying vec3 n, e, q; varying vec4 c; ${NEN} void main(){ if (c.z < .02) discard; vec3 N = normalize(n), E = normalize(e), L = normalize(vec3(.45,.8,.4)); if (dot(N,E) < 0.) N = -N; float f = pow(1. - max(dot(N,E),0.),2.2), d = max(dot(N,L),0.), s = pow(max(dot(reflect(-L,N),E),0.),26.);
    // lõi băng: xanh sâu ở gốc, trong dần lên ngọn; vân nứt trôi theo góc nhìn nên thấy có chiều sâu
    vec3 r = refract(-E,N,.76); vec2 u = vec2(q.x - q.z*.8 + r.x*.7, q.y*.45 + (q.x + q.z)*.5 + r.y*.6); float v = no(u*3.2)*.6 + no(u*7.)*.4, nut = smoothstep(.055,.0,abs(v - .5)), y = c.y;
    vec3 m = mix(${mau('#58b4e6')}, ${mau('#a9e0fa')}, smoothstep(0.,.6,y + (v - .5)*.5)); m = mix(m, ${mau('#eefaff')}, smoothstep(.45,1.,y)*.8); m *= .72 + .4*d; m += vec3(1.)*nut*.16 + ${mau('#b8e8ff')}*f*.5;
    // cạnh vát bắt sáng, chân phủ tuyết
    float w = fwidth(c.x)*1.4 + .012, ca = max(smoothstep(w,.0,c.x), smoothstep(1. - w,1.,c.x)); m = mix(m, vec3(1.), ca*(.35 + .5*d)*step(.02,y)); m = mix(m, ${mau('#f4fbff')}, smoothstep(.2,.02,y + (v - .5)*.22)*.85); m += vec3(1.)*s*.9;
    float lap = pow(max(0.,sin(t*2.6 + c.w*40. + q.x*3. + q.z*5.)),40.)*smoothstep(.5,1.,y); m += vec3(1.)*lap*.6; gl_FragColor = vec4(m, mix(.95,.8,smoothstep(.1,.9,y)*(1. - f))*smoothstep(0.,.25,c.z)); }` });
const mDat = u => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...DUOI, side: 2, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: u, vertexShader: `${DAU} varying vec2 q; varying vec2 c; void main(){ q = position.xy*1.85; c = vec2(B.z, B.w); vec4 w = vec4(A.x + q.x*A.w, .07, A.z + q.y*A.w, 1.); if (B.z < 0.) w.xyz = vec3(0.,-99.,0.); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec2 q, c; ${NEN} void main(){ float r = length(q), g = atan(q.y,q.x), a = clamp(c.x,0.,1.); vec2 p = q*2.6 + c.y*31.; float bo = (1.12 + .36*no(vec2(g*2.2 + c.y*20., 3.)) + .2*no(vec2(g*6.5 + c.y*9., 8.)))*(.35 + .65*a); if (r > bo) discard;
    // hoa sương: mảng băng vỡ (voronoi) với gân trắng, càng ra mép càng mảnh
    vec2 i = floor(p), f = fract(p); float d1 = 9., d2 = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 o = vec2(float(x),float(y)), z = o + h2(i + o) - f; float l = dot(z,z); if (l < d1) { d2 = d1; d1 = l; } else if (l < d2) d2 = l; } float gan = smoothstep(.13,.0,sqrt(d2) - sqrt(d1)), long_ = pow(no(vec2(g*24., r*3.5)),2.);
    float me = smoothstep(bo, bo - .5, r), vien = smoothstep(.16,.0,bo - r); vec3 m = mix(${mau('#a6daf6')}, ${mau('#effaff')}, clamp(.25 + .5*no(p*1.7) + gan*.7,0.,1.)); m = mix(m, vec3(1.), max(vien*.7, long_*.6*me)); gl_FragColor = vec4(m, a*max(me*(.64 + .3*gan + .25*long_), vien*.65)*.92); }` });
const SUONG = 4, BUI = 7, mHoi = u => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `${DAU} attribute float j; varying vec3 c; varying vec2 q;
  void main(){ float s = ba(j + B.w*13.), v = j < ${SUONG}. ? .34 : .55 + .3*s, k0 = t*v + s*7., h = fract(k0), g = ba(j*3.1 + floor(k0) + B.w*7.)*6.283, bui = step(${SUONG - .5}, j); q = position.xy;
    // hơi lạnh bò sát chân rồi tản ra, bụi tuyết xoáy nhẹ bay lên
    float r = mix(.75 + .55*h, .95 + .3*sin(h*5. + s*6.), bui), go = g + mix(.5,1.5,bui)*h, co = mix(.62 + .4*h, .075 + .05*s, bui); vec3 p = A.xyz + vec3(cos(go)*r*A.w, mix(.16 + .2*h, .1 + 1.5*h, bui)*B.y, sin(go)*r*A.w); vec4 m = viewMatrix*vec4(p,1.); m.xy += position.xy*co*mix(A.w,1.,bui); m.z += .25;
    c = vec3(bui, clamp(abs(B.z),0.,1.)*sin(h*3.1416)*mix(.4, .6 + .4*sin(t*9. + s*40.), bui), s); gl_Position = projectionMatrix*m; }`,
  fragmentShader: `varying vec3 c; varying vec2 q; void main(){ float r = length(q); if (r > 1.) discard; float x = min(abs(q.x),abs(q.y)), sao = max(smoothstep(.5,.0,r), smoothstep(.13,.0,x)*(1. - r)), kh = pow(1. - r*r,2.); gl_FragColor = vec4(mix(${mau('#dff4ff')}, vec3(1.), c.x), c.y*mix(kh, sao, c.x)); }` });
export class BangCham {
  constructor(scene) {
    this.L = new Map(); this.u = { t: { value: 0 } }; this.A = new THREE.InstancedBufferAttribute(new Float32Array(TOI * 4), 4); this.B = new THREE.InstancedBufferAttribute(new Float32Array(TOI * 4), 4); this.A.setUsage(THREE.DynamicDrawUsage); this.B.setUsage(THREE.DynamicDrawUsage);
    this.M = [[o4(1), mDat(this.u), 1], [TINH.clone(), mTinh(this.u), 6], [o4(SUONG + BUI), mHoi(this.u), 9]].map(([g, m, o]) => { g.setAttribute('A', this.A); g.setAttribute('B', this.B); g.instanceCount = 0; const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.visible = false; q.renderOrder = o; q.raycast = () => {}; scene.add(q); return q; });
  }
  // o: hình con quái, e: con quái, do_: hàm đo kích thước (doQuai), chỉ đo một lần
  them(uid, o, e, do_) {
    let b = this.L.get(uid); if (!b) { if (this.L.size >= TOI) return; if (!o.coBang) { const q = o.g.rotation.y; o.g.rotation.y = 0; const D = do_(o); o.g.rotation.y = q; o.g.updateMatrixWorld(true); o.coBang = [Math.max(.6, Math.min(3, Math.max(D.x, D.z) * .46)), Math.max(.6, Math.min(2.6, D.h * .5)), D.c.y - D.h * .5]; } b = { a: 0, s: ba(uid % 997), k: o.coBang }; this.L.set(uid, b); }
    b.con = 1; const p = o.g.position; b.x = p.x; b.z = p.z; b.bay = !!e.k.fly; b.y = b.bay ? p.y + b.k[2] + b.k[1] * .42 : .03; b.r = o.g.rotation.y;
  }
  update(dt, t) {
    this.u.t.value = t % 1000; let n = 0; const A = this.A.array, B = this.B.array;
    for (const [uid, b] of this.L) { b.a = Math.max(0, Math.min(1, b.a + dt * (b.con ? 2.6 : -2.8))); if (!b.con && b.a <= 0) { this.L.delete(uid); continue; } b.con = 0; const i = n++ * 4, s = b.bay ? .6 : 1; A[i] = b.x; A[i + 1] = b.y; A[i + 2] = b.z; A[i + 3] = b.k[0] * s; B[i] = b.r; B[i + 1] = b.k[1] * s; B[i + 2] = b.bay ? -b.a : b.a; B[i + 3] = b.s; }
    for (const m of this.M) { m.visible = n > 0; m.geometry.instanceCount = n; } if (n) { this.A.needsUpdate = this.B.needsUpdate = true; }
  }
}
