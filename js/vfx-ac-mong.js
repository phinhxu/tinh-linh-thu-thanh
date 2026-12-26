// Chiêu của Mộng Yểm (id 29). mongAnh: đánh thường Mộng Ảnh, mốc giây ở MONG. acMong: tuyệt chiêu Ác Mộng Tập Thể, mốc giây ở NHIP29 trong js/ult.js.
// giamCam: vòng, xúc tu và bàn tay bóng quanh từng con quái bị kéo vào cơn mơ (sự kiện "acMong" từ mô phỏng gửi danh sách quái).
import * as THREE from 'three';
import { nhip29 } from './ult.js';
import { vomDem, chumSang } from './vfx-troi-dem.js';
import { sen, nuSen, to, bo, lap, canhBay, vanh, suongMong, mang } from './vfx-mo-tim.js';
import { DUOI } from './duoi.js';
import { V, PI, TAU, rnd, ease, clamp, paint, radial, soft, smoke, basic, flat, puff } from './vfx-dia-chan.js';
import { dan } from './vfx-cung-thu.js';
export const MONG = { tu: .42, no: .8 };   // cầu tụ xong và rời tay, chạm mục tiêu (bằng wind trong js/data.js)
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const mau = h => { const c = new THREE.Color(h); return `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(4)).join()})`; };
const DEN = '#1a0a36', TIM = '#5b2bb8', VIO = '#8f55f0', LAV = '#c9a2ff', TR = '#f7eeff';

/* ---- hàm GLSL dùng chung: nhiễu mềm và con mắt mộng (mo: độ mở mí, giữa đồng tử có ngôi sao) ---- */
const GL = `float bam(vec2 p){ return fract(sin(dot(p, vec2(12.99,78.23)))*43758.5); } float nhieu(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(bam(i), bam(i + vec2(1,0)), f.x), mix(bam(i + vec2(0,1)), bam(i + vec2(1,1)), f.x), f.y); }
  float sao(vec2 p, float s){ p = abs(p)/s; return smoothstep(1.05,.9,pow(p.x + .0001,.5) + pow(p.y + .0001,.5)); }
  vec4 conMat(vec2 p, float mo, vec2 nhin){ float d = mo*.56*(1. - p.x*p.x) - abs(p.y), tr = smoothstep(0.,.025,d)*step(abs(p.x),1.); vec2 q = p - nhin; float r = length(q), g = atan(q.y, q.x); vec3 c = mix(${mau('#160830')}, ${mau('#4a2196')}, smoothstep(1.,.2,r)); float ir = smoothstep(.40,.37,r);
    vec3 ci = mix(${mau('#e9d6ff')}, ${mau('#7a3ff0')}, smoothstep(.12,.36,r)) + .16*sin(g*22.)*smoothstep(.12,.25,r); c = mix(c, ci, ir); c = mix(c, ${mau('#13062a')}, smoothstep(.19,.165,r)); c = mix(c, vec3(1.), sao(q, .17)); c = mix(c, ${mau('#d9c2ff')}, smoothstep(.03,.0,abs(r - .39)));
    float v = smoothstep(.05,.012,abs(d))*step(abs(p.x),1.)*smoothstep(0.,.12,mo); c = mix(c, ${mau('#efe4ff')}, v); return vec4(c, max(tr, v)); }`;
export const CS = '\n#include <colorspace_fragment>\n';
export const PHANG = 'varying vec2 q; void main(){ q = uv*2. - 1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
export const khoi = (geo, fragmentShader, vertexShader, u = {}, o = {}) => new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { t: { value: 0 }, a: { value: 1 }, k: { value: 0 }, ...u }, vertexShader, fragmentShader: `uniform float t, a, k; ${GL} ${fragmentShader}`, ...o }));
// dựng một khối sống trong T giây. f(m, k, u): k từ 0 tới 1, u là uniforms
export const song = (F, m, T, order, f) => { m.renderOrder = order; m.raycast = () => {}; m.frustumCulled = false; const t0 = Math.random() * 20; F.own(m, T, (o, k) => { const u = o.material.uniforms; u.t.value = t0 + k * T; f(o, k, u); }); return m; };

/* ---- cầu ác mộng: vỏ trong, sương xoáy, con mắt thoáng hiện ---- */
const CAU = new THREE.SphereGeometry(1, 28, 20), VCAU = 'varying vec3 n, p; void main(){ n = normalize(normalMatrix*normal); p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const cau = () => khoi(CAU, `varying vec3 n, p; void main(){ float d = abs(n.z), f = pow(1. - d, 2.), s = atan(p.z,p.x) + p.y*2.4; float m = nhieu(vec2(cos(s + t*1.6), sin(s + t*1.6))*2.2 + p.y*2.6 - t*.6), l = nhieu(p.xy*5. + t); vec3 c = mix(${mau('#3a1690')}, ${mau('#9a62f8')}, smoothstep(.3,.75,m)); c = mix(c, ${mau('#f0deff')}, smoothstep(.6,.88,l)*.7);
  vec4 e = conMat(n.xy*1.55, .5 + .5*sin(t*5.), vec2(0.)); c = mix(c, e.rgb, e.a*.85*smoothstep(-.2,.6,sin(t*5.))); c = mix(c, ${mau('#f3e4ff')}, f); c += pow(max(0., dot(n, normalize(vec3(-.4,.6,.7)))), 26.); gl_FragColor = vec4(c, a*(.86 + .14*f));${CS}}`, VCAU, {}, { side: 0 });
/* ---- hoa văn vẽ sẵn ---- */
const veSao = (x, a, b, s) => { x.beginPath(); for (let i = 0; i < 8; i++) { const q = i * PI / 4, l = i % 2 ? s * .2 : s; x.lineTo(a + Math.sin(q) * l * .62, b - Math.cos(q) * l); } x.fill(); }, veTrang = (x, a, b, s, g) => { x.save(); x.translate(a, b); x.rotate(g); x.beginPath(); x.arc(0, 0, s, .55, TAU - .55); x.arc(s * .45, 0, s * .72, TAU - .82, .82, true); x.fill(); x.restore(); }, veMat = (x, a, b, s) => { x.save(); x.translate(a, b); x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * .95, s, 0); x.quadraticCurveTo(0, s * .95, -s, 0); x.stroke(); x.beginPath(); x.arc(0, 0, s * .26, 0, 7); x.fill(); x.restore(); };
const vongTron = (x, h, r, w) => { x.lineWidth = w; x.beginPath(); x.arc(h, h, h * r, 0, TAU); x.stroke(); };
// vòng ma pháp lớn dưới chân: đường tròn đồng tâm, trăng khuyết, con mắt, cung hoa
const PHAP = paint(1024, (x, h) => { radial(x, h, [[0, 'rgba(74,30,150,.5)'], [.55, 'rgba(48,18,110,.62)'], [.93, 'rgba(30,10,72,.72)'], [.97, 'rgba(30,10,72,0)'], [1, 'rgba(30,10,72,0)']]); x.lineCap = 'round'; for (const [c, them, b] of [['rgba(150,90,255,.8)', 9, 16], ['#efe6ff', 0, 0]]) { x.strokeStyle = x.fillStyle = c; x.shadowColor = '#9a5cff'; x.shadowBlur = b; for (const [r, w] of [[.94, 7], [.905, 3], [.7, 4], [.67, 2], [.36, 4], [.2, 3]]) vongTron(x, h, r, w + them);
  for (let i = 0; i < 12; i++) { x.save(); x.translate(h, h); x.rotate(i / 12 * TAU); x.lineWidth = 4 + them; if (i % 3 === 0) veTrang(x, 0, -h * .8, 38 + them / 2, PI / 2); else if (i % 3 === 1) veSao(x, 0, -h * .8, 34 + them); else veMat(x, 0, -h * .8, 34); x.beginPath(); x.ellipse(0, -h * .515, h * .085, h * .145, 0, 0, TAU); x.stroke(); x.restore(); } for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; x.beginPath(); x.arc(h + Math.cos(a) * h * .635, h + Math.sin(a) * h * .635, 5 + them / 3, 0, 7); x.fill(); } } });
// hai dải chữ hoa văn cuốn quanh cổng: nửa trên và nửa dưới ảnh
const RUNE = paint(1024, (x, h) => { x.fillStyle = x.strokeStyle = '#ffffff'; x.lineWidth = 9; for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) { const a = (i + .5) * 128, b = 256 + j * 512; [() => veTrang(x, a, b, 44, i * .8), () => veSao(x, a, b, 62), () => veMat(x, a, b, 46), () => { x.beginPath(); x.moveTo(a, b - 58); x.lineTo(a + 24, b); x.lineTo(a, b + 58); x.lineTo(a - 24, b); x.closePath(); x.stroke(); }][(i + j) % 4](); for (const s of [-1, 1]) { x.beginPath(); x.arc(a, b + s * 118, 9, 0, 7); x.fill(); } } });
const XOAY = paint(512, (x, h) => { radial(x, h, [[0, 'rgba(58,24,130,.75)'], [.5, 'rgba(92,48,190,.6)'], [.86, 'rgba(140,96,240,.35)'], [1, 'rgba(150,110,245,0)']]); x.lineCap = 'round'; for (let j = 0; j < 7; j++) for (const [c, w] of [['rgba(160,110,255,.35)', 12], ['rgba(240,226,255,.95)', 2.2]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40, a = j / 7 * TAU + q * 2.5, r = h * (.14 + q * .74); x.lineTo(h + Math.cos(a) * r, h + Math.sin(a) * r); } x.stroke(); } x.strokeStyle = '#e2ccff'; vongTron(x, h, .9, 3); });
const KY = [paint(128, (x, h) => { x.shadowColor = '#8f55f0'; x.shadowBlur = 10; x.fillStyle = TR; veTrang(x, h, h, 40, .6); }), paint(128, (x, h) => { x.shadowColor = '#8f55f0'; x.shadowBlur = 10; x.fillStyle = TR; veSao(x, h, h, 52); }), paint(128, (x, h) => { x.shadowColor = '#8f55f0'; x.shadowBlur = 10; x.fillStyle = x.strokeStyle = TR; x.lineWidth = 6; veMat(x, h, h, 42); })];

/* ---- mảnh pha lê và bụi sao văng ra ---- */
const THOI = new THREE.OctahedronGeometry(1), mpl = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .95 });
export const vang = (F, p, r, n, T, s, mauSac, len = 1) => { const L = Array.from({ length: n }, (_, i) => ({ a: i / n * TAU + rnd(-.3, .3), v: rnd(.55, 1.1), h: rnd(.3, 1.3) * len, s: s * rnd(.6, 1.3), q: rnd(4, 9) })); dan(F, THOI, n, T, (i, t, o) => { const l = L[i], k = t / T, d = r * l.v * ease(k); o.position.set(p.x + Math.cos(l.a) * d, Math.max(.12, p.y + r * l.h * (k * 1.7 - k * k * 1.5)), p.z + Math.sin(l.a) * d); o.rotation.set(t * l.q, l.a, t * l.q * .6); const z = l.s * Math.min(1, (1 - k) * 2.2); o.scale.set(z * .5, z * 1.25, z * .5); }, mpl(mauSac)); };
export const bui = (F, p, r, n, T, s = .1, mauSac = '#dcc2ff') => { const L = Array.from({ length: n }, () => ({ a: rnd(0, TAU), d: r * Math.sqrt(Math.random()), y: rnd(0, .8), h: rnd(.8, 2), s: s * rnd(.5, 1.3), p: rnd(0, .35) })); dan(F, THOI, n, T, (i, t, o) => { const l = L[i], k = clamp((t / T - l.p) / (1 - l.p)); if (k <= 0) return; o.position.set(p.x + Math.cos(l.a + k) * l.d, p.y + l.y + l.h * k, p.z + Math.sin(l.a + k) * l.d); o.scale.setScalar(l.s * Math.sin(Math.min(1, k * 1.05) * PI)); }, mpl(mauSac)); };
const xoayVong = (F, tocDo) => { const L = F.list[F.list.length - 1]; if (!L) return; const f = L.f; L.f = (k, dt) => { f(k, dt); L.m.rotation.y += tocDo * (dt || 0); }; };

// quầng sáng vừa thả không bị mặt đất cắt ngang
export const noi = F => { const L = F.list[F.list.length - 1]; if (L?.m.material) L.m.material.depthTest = false; };

/* ========== ĐÁNH THƯỜNG: MỘNG ẢNH ========== */
const VANH = new THREE.TorusGeometry(1, .014, 6, 72);
export function mongAnh(F, a, b, r, u, bayCao) {
  const J = F.noi?.(u.uid), tay = V(0, 0, 0), lay = () => J?.mong ? J.mong.getWorldPosition(tay) : tay.copy(a), T = MONG.no, G = new THREE.Group(), q = cau(), M = basic({ color: '#eadcff', side: 0 }), v1 = new THREE.Mesh(VANH, M), v2 = new THREE.Mesh(VANH, M); q.renderOrder = 6; v1.renderOrder = v2.renderOrder = 7; G.add(q, v1, v2); G.traverse(m => { m.raycast = () => {}; }); F.scene.add(G);
  const p0 = V(0, 0, 0), p1 = V(0, 0, 0), dich = b.clone(), P = k => { const j = 1 - k; return V(j * j * p0.x + 2 * j * k * p1.x + k * k * dich.x, j * j * p0.y + 2 * j * k * p1.y + k * k * dich.y, j * j * p0.z + 2 * j * k * p1.z + k * k * dich.z); };
  F.list.push({ m: G, t: 0, T, end: () => { q.material.dispose(); M.dispose(); }, f: k => { const t = k * T, w = clamp(t / MONG.tu), j = clamp((t - MONG.tu) / (T - MONG.tu)); q.material.uniforms.t.value = u.uid + t * 1.4; if (!j) { p0.copy(lay()); G.position.copy(p0); } else G.position.copy(P(j ** 1.25)); const s = em(w / .75) * .46 - em((w - .78) / .22) * .16; q.scale.setScalar(Math.max(.01, s)); const R = s * 1.45 + .14 * (1 - w); v1.scale.setScalar(Math.max(.01, R)); v2.scale.setScalar(Math.max(.01, R * 1.2)); v1.rotation.set(1.2, t * 7, t * 3); v2.rotation.set(t * -5, .7, 1 + t * 4); M.opacity = .9 * w; } });
  // bụi sao và tơ sáng cuộn về lòng bàn tay
  F.wait(.02, () => { const c = lay().clone(); lap(F, c.clone().add(V(0, -.35, 0)), 16, .4, { r: .95, h: .7, s: .13, vao: true }); to(F, Array.from({ length: 5 }, (_, i) => k => { const e = 1 - k, g = i / 5 * TAU + k * 4.2, d = (.95 + .25 * (i % 2)) * e; return V(c.x + Math.cos(g) * d, c.y + Math.sin(g) * d * .8, c.z + Math.sin(g * .8 + i) * d * .5); }), .3, { w: .085, keo: .16, nhip: .015 }); });
  // đường bay: một bó tơ mảnh cuộn quanh cầu, bụi sao rơi lại phía sau
  F.wait(MONG.tu, () => { p0.copy(lay()); const d = dich.clone().sub(p0), l = Math.hypot(d.x, d.z) || 1, e = u.ben || 1; p1.copy(p0).lerp(dich, .45).add(V(-d.z / l * e * l * .2, 1.1 + l * .1, d.x / l * e * l * .2)); const B = T - MONG.tu, at = k => P(k ** 1.25); to(F, [at], B, { w: .3, keo: .34 }); puff(F, p0, soft, '#a066ff', B, 5, (o, k) => { o.position.copy(at(k)); return [1.9, .75]; }); to(F, bo(at, 4, .3, 1.6), B, { w: .11, keo: .4 }); puff(F, p0, soft, LAV, .22, 7, (o, k) => [.4 + 1.1 * k, .7 * (1 - k)]);
    for (let i = 1; i < 5; i++) F.wait(i / 5 * B, () => lap(F, at(i / 5), 5, .6, { r: .45, h: .2, roi: .7, s: .12 })); });
  F.wait(MONG.no, () => { const dat = V(dich.x, .1, dich.z), tam = bayCao ? dich.clone().add(V(0, -.5, 0)) : V(dich.x, .22, dich.z), R = r * 1.08, giua = tam.clone().add(V(0, .55, 0));
    // vòng mảnh lan đúng bán kính nổ, dừng một nhịp rồi tan; sương mỏng dưới chân
    vanh(F, dat, .6, t => [R * (.15 + .85 * ease(clamp(t / .26))), Math.min(1, (.6 - t) / .3)], { net: .05, cham: 24 }); suongMong(F, dat, R * 1.15, .85, t => [.6 + .4 * ease(clamp(t / .3)), .9 * Math.min(1, t / .08) * (1 - em((t - .3) / .55))]);
    // sen lụa nở từ tâm, cánh bay và bụi sao tỏa ra
    sen(F, tam, R * .62, .95, { moT: .34, tan: .5 }); puff(F, giua, soft, '#fff4ff', .24, 8, (o, k) => [R * (.45 + .35 * k), .85 * (1 - k)]); noi(F); puff(F, giua, soft, '#a87bff', .5, 4, (o, k) => [R * (1 + .6 * k), .4 * (1 - k)]);
    to(F, Array.from({ length: 7 }, (_, i) => { const g = i / 7 * TAU + rnd(-.2, .2), y = rnd(.5, 1.3); return k => { const d = R * (.12 + .9 * k), w = g + k * 1.5; return V(tam.x + Math.cos(w) * d, tam.y + .25 + y * Math.sin(k * PI * .9), tam.z + Math.sin(w) * d); }; }), .34, { w: .1, keo: .3 });
    lap(F, giua, 26, .85, { r: R, h: 1.1, roi: .5, s: .17 }); canhBay(F, giua, 9, 1.0, { r: R * .95, h: 1.1, roi: 1.3, s: .34 }); });
}

/* ========== TUYỆT CHIÊU: ÁC MỘNG TẬP THỂ ========== */
const TAM = new THREE.PlaneGeometry(2, 2);
// cổng mộng cảnh khổng lồ: ba vành quay ngược chiều, lòng cổng là đêm sâu có những con mắt chớp, trăng khuyết và tinh thể
const cong = () => khoi(TAM, `uniform sampler2D m; varying vec2 q; vec3 vanh(float r, float g, float r0, float r1, float n, float w, float hang, inout float al){ float v = (r - r0)/(r1 - r0), tr = step(0.,v)*step(v,1.); vec2 z = vec2(fract((g/6.2832 + w)*n), (v + hang)*.5); float h = texture2D(m, z).a*tr; al = max(al, tr*.8); return mix(mix(${mau('#1a0940')}, ${mau('#4a1fa6')}, .5 + .5*sin(g*3. + w*40.)), ${mau('#efe2ff')}, h); }
  void main(){ float r = length(q), g = atan(q.x, q.y); if (r > 1.) discard; float al = 0.; vec3 c = vec3(0.);
    if (r > .80 && r < .955) c = vanh(r, g, .80, .955, 3., t*.035, 0., al); else if (r > .655 && r < .775) c = vanh(r, g, .655, .775, 2., -t*.06, 1., al);
    float net = 0.; net = max(net, smoothstep(.009,.002,abs(r - .962))); net = max(net, smoothstep(.007,.002,abs(r - .79))); net = max(net, smoothstep(.011,.003,abs(r - .643))); net = max(net, smoothstep(.02,.012,abs(r - .79))*step(.86,fract((g/6.2832 + t*.05)*36.)));
    if (r < .643) { float s = g + r*5. - t*.55, n = nhieu(vec2(cos(s), sin(s))*3. + r*4.), n2 = nhieu(q*7. + t*.25); c = mix(${mau('#07020f')}, ${mau('#4d20ae')}, smoothstep(.45,.95,n*.7 + n2*.45)*smoothstep(.0,.6,r)); c = mix(c, ${mau('#a974ff')}, smoothstep(.5,.643,r)*.55); vec2 o = q*15., f = fract(o) - .5; c += step(.9,bam(floor(o)))*sao(f,.34)*(.4 + .6*sin(t*2. + bam(floor(o) + 2.)*20.));
      float d = length(q - vec2(.0,.02)), e = length(q - vec2(.085,.055)); float tg = smoothstep(.255,.247,d)*smoothstep(.212,.220,e); c = mix(c, mix(${mau('#b88cff')}, ${mau('#fbf4ff')}, smoothstep(.15,-.25,q.x)), tg);
      for (int i = 0; i < 6; i++) { float j = float(i), w = j*1.047 + .3 + t*.07, z = .43 + .05*sin(j*2.); vec2 p = (q - vec2(cos(w), sin(w))*z)/(.105 + .02*sin(j*3.)); vec4 y = conMat(p, clamp(k*1.6 - j*.12,0.,1.)*smoothstep(.0,.16,abs(sin(t*.9 + j*1.9))), vec2(0.)); c = mix(c, y.rgb, y.a); }
      for (int i = 0; i < 5; i++) { float j = float(i), w = j*1.257 + .9 - t*.16; vec2 p = q - vec2(cos(w), sin(w))*(.33 + .04*sin(t + j)); float h = abs(p.x)*2.4 + abs(p.y); c = mix(c, mix(${mau('#7a45e6')}, ${mau('#e6d2ff')}, step(p.x,0.)), smoothstep(.062,.056,h)); }
      al = .95; }
    c = mix(c, ${mau('#f2e8ff')}, net); al = max(al, net); float hao = smoothstep(.95,1.,r); gl_FragColor = vec4(c, al*a*(1. - hao));${CS}}`, PHANG, { m: { value: RUNE() } });
// con mắt tím khổng lồ nhìn xuống, tia mi mảnh quanh mí
const matTroi = () => khoi(TAM, `varying vec2 q; void main(){ vec2 p = q*vec2(1.35,1.5); vec4 e = conMat(p, k, vec2(.10*sin(t*1.3), -.07)); float g = atan(p.x*.62, p.y), l = length(p*vec2(.78,1.25)), tia = smoothstep(.9,1.,abs(cos(g*13.)))*smoothstep(1.1,.7,l)*smoothstep(.5,.6,l)*k, hao = exp(-l*l*2.6)*.5*k; vec3 c = mix(${mau('#6a35d8')}, ${mau('#dcc0ff')}, tia); float al = max(hao, tia*.7); c = mix(c, e.rgb, e.a); gl_FragColor = vec4(c, a*max(al, e.a*.94));${CS}}`, PHANG);
const huongMat = (F, m) => { const e = F.eye || V(0, 30, 30); m.lookAt(e); };

export function acMong(F, { u, a, c: at }) {
  const c5 = u.level >= 5, N = nhip29(u), c = V(at.x, 0, at.z), S = V(u.x, 0, u.z), J = F.noi?.(u.uid), d = c.clone().sub(S); if (d.lengthSq() < .01) d.set(0, 0, 1); d.normalize(); const lui = S.clone().addScaledVector(d, -3.1);
  /* 1. vòng ma pháp dưới chân, bụi sao dâng lên */
  F.wait(N.vong, () => { const T = N.dong - N.vong + .3; flat(F, S, PHAP, 4.1, T, .17, 2, k => [ease(clamp(k * T / .45)), .9 * Math.min(1, k * T / .25) * Math.min(1, (1 - k) * T / .45)]); xoayVong(F, .3); suongMong(F, S, 5.6, T, t => [ease(clamp(t / .6)), .8 * em(t / .5) * em((T - t) / .5)]); lap(F, V(S.x, .2, S.z), 34, 1.9, { r: 1.4, tam: 1.6, h: 2.8, s: .16 }); });
  /* 2. cổng mở sau lưng, sương mộng tràn ra chiến trường, tơ sáng dâng quanh vùng */
  F.wait(N.cong, () => { const T = N.het - N.cong, goc = Math.atan2(d.x, d.z); song(F, cong(), T, 0, (m, k, w) => { const t = k * T, mo = em(t / .5), khep = em((t - (N.dong - N.cong)) / (N.het - N.dong)); m.position.set(lui.x, c5 ? 5.8 : 4.7, lui.z); m.rotation.y = goc; const s = (c5 ? 5.8 : 4.6) * mo * (1 - khep); m.scale.set(Math.max(.01, s * (1 - .75 * khep)), Math.max(.01, s), 1); w.k.value = clamp(t / .9); w.a.value = Math.min(1, t * 5); });
    puff(F, V(lui.x, 4.7, lui.z), soft, '#a87bff', .6, 0, (o, k) => [5 + 6 * k, .5 * (1 - k)]); });
  F.wait(N.cong + .15, () => { const T = N.no - N.cong + .35; suongMong(F, c, N.r, T, t => [.35 + .65 * ease(clamp(t / .9)), .95 * em(t / .5) * em((T - t) / .4)]);
    to(F, Array.from({ length: 9 }, (_, i) => { const l = (i - 4) * .42, pha = rnd(0, 6); return k => { const p = S.clone().lerp(c, k * 1.15), g = l * (.4 + 2.4 * Math.sin(k * PI * .8)); return V(p.x - d.z * g, .45 + .35 * Math.sin(k * 7 + pha), p.z + d.x * g); }; }), .8, { w: .13, keo: .55, nhip: .03 });
    const cot = Array.from({ length: 14 }, (_, i) => { const g = i / 14 * TAU + rnd(-.1, .1), r = N.r * rnd(.55, .85), h = rnd(3.2, 5.6), v = rnd(.5, 1.1) * (i % 2 ? 1 : -1); return k => { const w = g + k * v * .5; return V(c.x + Math.cos(w) * r + Math.sin(k * 6 + i) * .3, .1 + h * k, c.z + Math.sin(w) * r); }; }); to(F, cot, 1.3, { w: .12, keo: .8, nhip: .05, op: .9 }); lap(F, V(c.x, .3, c.z), 46, 1.9, { r: N.r * .35, tam: N.r * .45, h: 3.4, s: .18 }); });
  /* 3. con mắt mở ra trên trời */
  if (c5) vinhDa(F, c, N); else F.wait(N.mat, () => { const T = N.no - N.mat; song(F, matTroi(), T, 9, (m, k, w) => { const t = k * T, nham = em((t - (N.tu - N.mat)) / (N.no - N.tu)); m.position.set(c.x, 8.6 - .5 * nham, c.z); huongMat(F, m); m.scale.setScalar(4.4); w.k.value = Math.max(.002, em(t / .45) * (1 - nham)); w.a.value = Math.min(1, t * 6) * (1 - em((nham - .85) / .15)); }); });
  /* 4. tơ sáng khắp nơi cuộn về, tụ thành một nụ sen */
  const goc = V(c.x, .35, c.z), RB = c5 ? 2.5 : 2.1;
  F.wait(N.tu, () => { const T = N.no - N.tu; to(F, Array.from({ length: 26 }, (_, i) => { const g = i / 26 * TAU, r = N.r * rnd(.4, .8), y = i % 3 ? rnd(.3, 1.4) : rnd(4.5, 7); return k => { const e = k * k * (3 - 2 * k), R = r * (1 - e) + .1, w = g + e * 2.1; return V(c.x + Math.cos(w) * R, y + (1.6 - y) * e, c.z + Math.sin(w) * R); }; }), T * .8, { w: .13, keo: .2, nhip: .003 }); lap(F, V(c.x, 1.2, c.z), 60, T + .05, { r: N.r * .55, h: 1.6, s: .17, vao: true });
    vanh(F, c, T, t => [N.r * .8 * (1 - .9 * (t / T) ** 2), t / T], { net: .05, cham: 36 }); nuSen(F, (t, m) => { m.position.copy(goc); m.rotation.y = t * 2.4; return RB * ease(clamp(t / T)); }, T + .02); puff(F, V(c.x, 1.7, c.z), soft, '#b78cff', T, 5, (o, k) => [2 + 3.4 * k, .6 * k]); });
  /* 5. nụ bung thành đóa sen lớn, một màng mộng mỏng lan qua cả vùng */
  F.wait(N.no, () => { const tam = V(c.x, 1.9, c.z), R = 7.4; F.quake?.(.35); puff(F, tam, soft, '#ffffff', .28, 12, (o, k) => [5 + 5 * k, .95 * (1 - k)]); noi(F); puff(F, tam, soft, '#b78cff', .8, 4, (o, k) => [12 + 5 * k, .55 * (1 - k)]);
    sen(F, goc, R * .66, 1.45, { moT: .32, tan: .5, op: .96, quay: .18 }); if (c5) senNo(F, c, N, R); mang(F, V(c.x, .4, c.z), .75, t => [N.r * .8 * (.12 + .88 * ease(t / .75)), 1 - em((t - .2) / .55)]);
    for (const [w, r, o] of [[0, 1, 1], [.14, .8, .8]]) F.wait(w, () => vanh(F, c, .95, t => [N.r * r * (.08 + .92 * ease(clamp(t / .6))), o * Math.min(1, (.95 - t) / .4)], { net: .07, cham: w ? 0 : 60 }));
    to(F, Array.from({ length: 22 }, (_, i) => { const g = i / 22 * TAU + rnd(-.1, .1), h = rnd(.6, 4.2), r = N.r * rnd(.6, .85), v = rnd(.5, 1.2); return k => { const e = 1 - (1 - k) ** 2, w = g + k * v; return V(c.x + Math.cos(w) * (.6 + r * e), .5 + h * Math.sin(k * PI * .85), c.z + Math.sin(w) * (.6 + r * e)); }; }), .55, { w: .16, keo: .55, nhip: .004 });
    lap(F, tam, 90, 1.5, { r: N.r * .7, h: 3.2, roi: 2.2, s: .24 }); canhBay(F, tam, 44, 1.9, { r: N.r * .62, h: 3.4, roi: 4.6, s: .55 });
    for (let i = 0; i < 6; i++) { const g = i / 6 * TAU + .3, r = rnd(4.5, 7.5), h = rnd(2, 4.2); puff(F, tam, KY[i % 2], '#ffffff', 1.2, 10, (o, k) => { const e = ease(k); o.position.set(c.x + Math.cos(g) * r * e, 2 + h * e, c.z + Math.sin(g) * r * e); o.material.rotation = k * (i % 2 ? .8 : -.8); return [.75 * Math.min(1, k * 6), Math.min(1, (1 - k) * 2)]; }); } });
  /* 6. cổng khép, tan thành bụi sao */
  F.wait(N.dong + .1, () => lap(F, V(lui.x, 3.6, lui.z), 34, 1.1, { r: 2.6, tam: .8, h: 1.8, roi: 1, s: .18 }));
}

/* ---- cấp 5, Vĩnh Dạ Mộng Cảnh: trời hóa đêm mộng, con mắt khổng lồ và bầy mắt nhỏ mở trên cao cùng nhìn xuống; mí nhắm lại thì giấc mộng vỡ thành sen ---- */
function vinhDa(F, c, N) {
  const eye = (F.eye || V(c.x, 14, c.z + 26)).clone(), E = eye.clone().sub(c).setY(0).normalize(), X = V(E.z, 0, -E.x), P = c.clone().addScaledVector(E, -8.5).setY(11);
  vomDem(F, c, N.het, .8, .7, '#12062e', '#5a2aa8', '#f3e6ff');
  // vòng mảnh đánh dấu mép vùng mộng
  F.wait(N.cong, () => { const T = N.no - N.cong + .3; vanh(F, c, T, t => [N.r * ease(clamp(t / .8)), em(t / .4) * em((T - t) / .3)], { net: .05, cham: 72 }); vanh(F, c, T, t => [N.r * .62 * ease(clamp(t / .9)), .7 * em(t / .5) * em((T - t) / .3)], { net: .03 }); });
  const mat = (p, s, tre, order) => F.wait(N.mat + tre, () => { const T = N.no + .22 - N.mat - tre; song(F, matTroi(), T, order, (m, k, w) => { const t = k * T, S = t + N.mat + tre, nham = em((S - N.tu) / (N.no - N.tu)), chop = Math.sin(clamp((S - N.mat - 1.0 - tre * .6) / .2) * PI); m.position.set(p.x, p.y + .15 * Math.sin(S * 1.3 + tre * 9), p.z); huongMat(F, m); m.scale.setScalar(s * (.7 + .3 * ease(clamp(t / .5)))); w.k.value = Math.max(.002, em(t / .45) * (1 - .92 * chop) * (1 - nham)); w.a.value = Math.min(1, t * 6) * (1 - em((S - N.no) / .2)); }); });
  mat(P, 7.4, 0, 9); for (let i = 0; i < 8; i++) { const k = i < 4 ? i - 4 : i - 3, h = Math.abs(k); mat(c.clone().addScaledVector(X, k * 4.1 + Math.sign(k) * 3.2).addScaledVector(E, -7.5 + h * 1.1).setY(11.4 - h * 1.0 + (h % 2 ? 1.1 : -.9)), 2.5 - h * .22, .12 + h * .11, 8); }
  // ánh nhìn rọi xuống bầy quái, tắt dần khi mí khép
  F.wait(N.mat + .3, () => { const T = N.no - N.mat - .3; chumSang(F, P, V(c.x, .1, c.z), .7, N.r * .52, T, t => .5 * em(t / .5) * (1 - em((t + N.mat + .3 - N.tu) / (N.no - N.tu)))); });
  F.wait(N.mat + .4, () => { for (let i = 0; i < 3; i++) F.wait(i * .5, () => lap(F, V(c.x, .3, c.z), 34, 1.6, { r: N.r * .3, tam: N.r * .35, h: 4, s: .2 })); });
}
function senNo(F, c, N, R) {
  for (let i = 0; i < 8; i++) F.wait(.14 + i * .05, () => { const g = i / 8 * TAU + .4, r = N.r * (i % 2 ? .72 : .58), p = V(c.x + Math.cos(g) * r, .2, c.z + Math.sin(g) * r); sen(F, p, i % 2 ? 1.7 : 2.3, 1.35, { moT: .36, order: 5 }); puff(F, V(p.x, .8, p.z), soft, LAV, .4, 6, (o, k) => [1 + 2 * k, .6 * (1 - k)]); });
  // cánh hoa rơi lất phất từ trời sau khi mộng vỡ
  F.wait(.3, () => { canhBay(F, V(c.x, 7.5, c.z), 60, 1.75, { r: N.r * .3, tam: N.r * .55, h: 1, roi: 7.4, s: .5 }); lap(F, V(c.x, 5, c.z), 60, 1.6, { r: N.r * .3, tam: N.r * .4, h: 2, roi: 4, s: .22 }); });
}
/* ---- tơ mộng: sợi sáng mềm mọc từ đất (hoặc rủ từ trên không với quái bay), cuộn quanh mục tiêu. Vẽ một lượt cho cả đàn ---- */
const XT = (() => { const P = [], I = [], S = 40; for (let s = 0; s <= S; s++) for (const e of [-1, 1]) P.push(s / S, e, 0); for (let s = 0; s < S; s++) { const a = s * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } return { P, I }; })();
export function giamCam(F, { ai, u }) {
  const c5 = u?.level >= 5, N = nhip29(u), L = ai.map(i => F.quai?.(i)).filter(o => o?.g).slice(0, 26); if (!L.length) return; const K = 6, n = L.length * K, A = new Float32Array(n * 4), B = new Float32Array(n * 3), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(XT.P, 3)); g.setIndex(XT.I);
  const bay = o => o.g.position.y > 2, dat = () => { L.forEach((o, i) => { const p = o.g.position, h = bay(o); for (let j = 0; j < K; j++) { const tren = h && j >= K / 2, q = i * K + j; A.set([p.x, tren ? p.y + 3.4 : h ? p.y - 1.6 : .05, p.z, j / K * TAU + i], q * 4); B.set([(tren ? -3 : 2.9) * (.75 + .1 * j), 1.12 + .06 * (j % 3), i * 1.7 + j], q * 3); } }); }; dat(); g.setAttribute('A', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('B', new THREE.InstancedBufferAttribute(B, 3)); g.instanceCount = n;
  const T = N.no - N.trum, m = khoi(g, `varying float v, x; void main(){ float y = x/(sin(3.1416*clamp(v,0.,1.)) + .001), z = y*y; if (z > 1.) discard; float loi = exp(-z*60.), hao = exp(-z*4.)*(1. - z), d = .5 + .5*sin(v*16. - t*5.); vec3 c = mix(${mau('#6a32e0')}, ${mau('#fff2ff')}, clamp(loi + exp(-z*12.)*.4 + .15*d,0.,1.)); gl_FragColor = vec4(c, a*smoothstep(0.,.12,v)*smoothstep(1.,.8,v)*clamp(hao*.6 + loi*(.65 + .35*d),0.,1.));${CS}}`,
    `attribute vec4 A; attribute vec3 B; uniform float t, k; varying float v, x; vec3 D(float u){ float w = u*k, g = A.w + w*4.6 + t*.5 + .2*sin(t*2.1 + B.z + w*4.), r = B.y*(1.1 - .35*w + .06*sin(w*8. + t*2.6 + B.z)); return A.xyz + vec3(cos(g)*r, w*B.x, sin(g)*r); }
     void main(){ v = position.x; x = position.y; vec3 p = D(v); vec4 m = viewMatrix*vec4(p,1.); vec3 z = cross((viewMatrix*vec4(D(v + .02) - p,0.)).xyz, m.xyz); float l = length(z); z = l > 1e-5 ? z/l : vec3(1.,0.,0.); m.xyz += z*x*.22*smoothstep(0.,.15,k); gl_Position = projectionMatrix*m; }`);
  song(F, m, T, 7, (o, k, w) => { dat(); g.attributes.A.needsUpdate = true; const t = k * T; w.k.value = em(t / .6) * (1 - em((t - (T - .3)) / .3)); });
  // cấp 5: mỗi con quái bị nhốt trong một bong bóng mộng, vỡ đúng lúc mộng tan
  if (c5) { const g2 = new THREE.SphereGeometry(1, 24, 16), M = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 1 } }, vertexShader: 'varying vec3 n; varying float y; void main(){ mat4 m = modelMatrix*instanceMatrix; n = normalize(mat3(viewMatrix)*mat3(m)*normal); y = position.y; gl_Position = projectionMatrix*viewMatrix*m*vec4(position,1.); }', fragmentShader: `uniform float t, a; varying vec3 n; varying float y; void main(){ float f = pow(1. - abs(n.z), 2.2), v = .5 + .5*sin(y*7. - t*3. + n.x*4.); vec3 c = mix(${mau('#6a35d0')}, ${mau('#f3e6ff')}, f); float s = pow(max(0., dot(n, normalize(vec3(-.45,.6,.66)))), 30.); gl_FragColor = vec4(c + s, a*clamp(.1 + .07*v + f*.85 + s,0.,1.));${CS}}` }), B1 = new THREE.InstancedMesh(g2, M, L.length), q = new THREE.Object3D(); B1.frustumCulled = false; B1.raycast = () => {}; B1.renderOrder = 6; F.scene.add(B1); const T3 = T + .16, h = k => { const t = k * T3, s = ease(clamp(t / .5)), vo_ = em((t - T) / .16); L.forEach((e, i) => { const p = e.g.position, z = 1.55 * Math.min(2.2, e.g.scale.x) * s * (1 + .03 * Math.sin(t * 4 + i) + .45 * vo_); q.position.set(p.x, p.y + .85 * Math.min(2.2, e.g.scale.x), p.z); q.scale.setScalar(z + .001); q.updateMatrix(); B1.setMatrixAt(i, q.matrix); }); B1.instanceMatrix.needsUpdate = true; M.uniforms.t.value = t; M.uniforms.a.value = 1 - vo_; }; h(0); F.list.push({ m: B1, t: 0, T: T3, f: h, end: () => { g2.dispose(); M.dispose(); B1.dispose(); } }); }
  // xoáy mộng mảnh dưới chân từng con
  const V1 = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), basic({ map: XOAY(), ...DUOI }), L.length), o = new THREE.Object3D(); V1.frustumCulled = false; V1.raycast = () => {}; V1.renderOrder = 3; F.scene.add(V1); const T2 = T + .25, f = k => { const t = k * T2, s = 1.6 * em(t / .3) * (1 - .85 * em((t - T + .2) / .4)); L.forEach((e, i) => { const p = e.g.position; o.position.set(p.x, bay(e) ? p.y - 1.5 : .2, p.z); o.rotation.y = -t * 1.6 - i; o.scale.setScalar(s + .001); o.updateMatrix(); V1.setMatrixAt(i, o.matrix); }); V1.instanceMatrix.needsUpdate = true; V1.material.opacity = .85 * Math.min(1, (1 - k) * 5); }; f(0); F.list.push({ m: V1, own: true, t: 0, T: T2, f, end: () => { V1.geometry.dispose(); V1.dispose(); } });
  // vài ánh sao dâng lên quanh con quái
  L.slice(0, 10).forEach((e, i) => F.wait(.25 + i % 4 * .12, () => lap(F, e.g.position.clone(), 10, 1.4, { r: .5, tam: .9, h: 2.2, s: .15 })));
}
