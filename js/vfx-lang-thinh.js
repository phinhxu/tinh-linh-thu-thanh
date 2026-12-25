// Chiêu của Lặng Thinh (id 6). hacQuang: đánh thường Hắc Quang, mốc giây ở HQ. vanThu: tuyệt chiêu Vạn Thủ Hắc Uyên, mốc giây ở NHIP6 trong js/ult.js.
// Bàn tay bóng dựng ở js/ban-tay-bong.js, động tác của nhân vật ở js/lang-thinh.js. Màu: đen là chính, viền tím bạc, chỉ lõi sáng mới trắng tím.
import * as THREE from 'three';
import { NHIP6, NHIP6R } from './ult.js';
import { bongChua } from './bong-chua.js';
import { mau, CS } from './vfx-ac-mong.js';
import { banTay, huong, NHIEU } from './ban-tay-bong.js';
import { dan } from './vfx-cung-thu.js';
import { DUOI } from './duoi.js';
import { V, PI, TAU, rnd, clamp, soft, puff } from './vfx-dia-chan.js';
const em = x => { x = clamp(x); return x * x * (3 - 2 * x); }, ra = x => 1 - (1 - clamp(x)) ** 3, mix = (a, b, k) => a + (b - a) * k, UP = V(0, 1, 0);
export const HQ = { vong: .06, day: .48, ban: .56, trung: .7 };   // vòng phép hiện ở lòng bàn tay, đẩy tay, phóng tia, trúng con đầu (bằng wind trong js/data.js)
const TIM = '#6f55b8', BAC = '#cbbdec', TRANG = '#fbf7ff', DEN = '#08060e';

// một khối sống trong T giây, hình khối dùng chung nên không hủy. f(m, t giây, uniforms, k)
const hien = (F, m, T, order, f) => { m.renderOrder = order; m.frustumCulled = false; m.raycast = () => {}; const u = m.material.uniforms, t0 = u.t.value, g = k => { u.t.value = t0 + k * T; f(m, k * T, u, k); }; g(0); F.scene.add(m); F.list.push({ m, own: true, t: 0, T, f: g }); return m; };
const chat = (frag, u = {}, o = {}, vert = 'varying vec2 q; void main(){ q = uv*2. - 1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }') => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { t: { value: rnd(0, 20) }, a: { value: 1 }, ...Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])) }, vertexShader: vert, fragmentShader: `uniform float t, a; ${Object.keys(u).map(k => `uniform float ${k};`).join(' ')} ${NHIEU} float vg(float d, float w){ return smoothstep(w, w*.35, abs(d)); } ${frag}`, ...o });
const DUNG = new THREE.PlaneGeometry(2, 2), NAM = new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), CAU = new THREE.SphereGeometry(1, 36, 24), ONG = new THREE.CylinderGeometry(1, 1, 1, 18, 56, true).rotateX(PI / 2).translate(0, 0, .5), THOI = new THREE.OctahedronGeometry(1);
/* ---- điểm hội tụ ở lòng bàn tay: lõi trắng tím, dòng năng lượng đen xoắn quanh, vòng phép mảnh ---- */
const hut = () => new THREE.Mesh(DUNG, chat(`varying vec2 q; void main(){ float r = length(q), g = atan(q.y,q.x); if (r > 1.) discard; float x = .5 + .5*sin(g*3. - log(r + .04)*5.5 - t*11.), den = smoothstep(.35,.75,x)*smoothstep(.98,.55,r)*smoothstep(.1,.3,r), loi = exp(-r*r*mix(60.,16.,k)), v = vg(r - .88,.045) + vg(r - .76,.02); vec3 c = mix(${mau(DEN)}, ${mau(TIM)}, smoothstep(.62,.2,r)*.5); c = mix(c, ${mau(BAC)}, clamp(v,0.,1.)*.85); c = mix(c, ${mau('#b79cff')}, clamp(loi*1.6,0.,1.)); c = mix(c, ${mau(TRANG)}, smoothstep(.45,.85,loi)); gl_FragColor = vec4(c, a*clamp(den*.95 + loi*1.5 + v + .35*smoothstep(.9,.4,r), 0., 1.));${CS}}`, { k: 0 }));
/* ---- tia hắc quang: lõi trắng tím mảnh như sợi chỉ, quầng đen mềm tan dần ra ngoài, đầu và đuôi vuốt nhọn. lop = 1: hai sợi tơ (đen và bạc) quấn đều quanh tia ---- */
const tia = (lop = 0) => new THREE.Mesh(ONG, chat(`varying vec3 n, w, x, p; varying float z; void main(){ if (z < c0 || z > c1) discard; vec3 V = normalize(-w), X = normalize(x); V = normalize(V - X*dot(V,X)); float f = abs(dot(normalize(n), V)), m = z*dai, g = atan(p.y,p.x), b = sqrt(max(0.,1. - f*f)); vec3 c; float al;
  if (lop > .5) { float q = mod(g + m*1.15 - t*7., 6.28318)/6.28318, s1 = smoothstep(.035,.012,abs(q - .25)), s2 = smoothstep(.022,.007,abs(q - .75)); al = max(s1, s2*.95); if (al < .03) discard; c = s2 > s1 ? ${mau('#d9cef6')} : ${mau(DEN)}; }
  else { float so = nhieu(vec3(g*2., m*.35 - t*7., 1.)), loi = smoothstep(.085,.03,b), tim = smoothstep(.24,.06,b); c = mix(${mau(DEN)}, ${mau('#4a3690')}, smoothstep(.55,.9,so)*smoothstep(.7,.25,b)*.6); c = mix(c, ${mau('#8a6ae6')}, tim*.9); c = mix(c, ${mau(TRANG)}, loi); al = max(tim, pow(max(0.,1. - b), 1.25)*(.8 + .2*so)); }
  gl_FragColor = vec4(c, a*al);${CS}}`, { c0: 0, c1: 1, dai: 10, lop }, {}, `uniform float t, c0, c1, dai, lop; varying vec3 n, w, x, p; varying float z; void main(){ z = position.z; p = position; float m = z*dai, nh = smoothstep(0., 1., clamp((c1*dai - m)/3.2, 0., 1.))*mix(.25, 1., smoothstep(0., 1.4, m - c0*dai)); vec3 q = position; q.xy *= nh*(1. + lop*.12*sin(m*.9 - t*5.))*mix(1., .74, lop); vec4 v = modelViewMatrix*vec4(q,1.); w = v.xyz; n = normalMatrix*normal; x = (modelViewMatrix*vec4(0.,0.,1.,0.)).xyz; gl_Position = projectionMatrix*v; }`));
/* ---- hạt sáng đen: phần lớn đen, cứ ba hạt có một hạt tím nhạt ---- */
const hat = (F, L, T) => { for (const [c, loc] of [['#0d0a16', i => i % 3], ['#c3aef5', i => !(i % 3)]]) { const A = L.filter((_, i) => loc(i)); if (A.length) dan(F, THOI, A.length, T, (i, t, o) => { const l = A[i], q = t - (l.tre || 0), k = q / (l.T || T - (l.tre || 0)); if (q <= 0 || k >= 1) return; const e = ra(k); o.position.set(l.p.x + l.v.x * e, l.p.y + l.v.y * e + (l.len || 0) * k, l.p.z + l.v.z * e); o.rotation.set(q * 4 + i, q * 3, 0); o.scale.setScalar(l.s * Math.min(1, k * 8) * (1 - k)); }, new THREE.MeshBasicMaterial({ color: c })); } };
const nga = (r, y = 1) => V(rnd(-1, 1), rnd(-1, 1) * y, rnd(-1, 1)).normalize().multiplyScalar(r * rnd(.5, 1.15));
const tanTay = (F, m, n, s, T) => { const q = m.scale.y, L = []; for (let i = 0; i < n; i++) { const p = V(rnd(-.45, .45), rnd(-.7, 1.3), rnd(-.1, .3)).multiplyScalar(q).applyQuaternion(m.quaternion).add(m.position); L.push({ p, v: nga(.8 * q), len: .7 * q, s: s * rnd(.6, 1.4), tre: rnd(0, .2) }); } hat(F, L, T); };
const longTay = (F, u) => { const J = F.noi?.(u.uid), p = V(u.x, 2.2 + (u.y0 || 0), u.z); return () => { if (J?.la) { J.la.updateWorldMatrix(true, false); J.la.localToWorld(p.set(0, -1.22, 0)); } return p; }; };

/* ========== ĐÁNH THƯỜNG: HẮC QUANG ========== */
export function hacQuang(F, a, b, u, to) {
  const Q = HQ, D = F.huy6 ||= new Map(), so = D.get(u.uid) || 0, con = () => (D.get(u.uid) || 0) === so, cho = (t, f) => F.wait(t, () => con() && f()), tay = longTay(F, u), dau = to[0], cuoi = to[to.length - 1], h = V(cuoi.x - u.x, 0, cuoi.z - u.z).normalize(), xa = to[1] ? to[1].tre || .05 : 0;
  const vao = e => { const g = F.quai?.(e.uid)?.g?.position; return g ? V(g.x, g.y + (g.y > 2 ? 1 : 1.1), g.z) : e.clone(); };
  // 1. vòng ma pháp nhỏ giữa lòng bàn tay, dòng đen xoắn vào điểm sáng
  cho(Q.vong, () => hien(F, hut(), Q.trung + .06 - Q.vong, 7, (o, t, U) => { const p = tay(), s = em(t / .22) * (1 - em((t - (Q.ban - Q.vong)) / .18)); o.position.copy(p).addScaledVector(h, .1); o.lookAt(o.position.clone().add(h)); o.scale.setScalar(Math.max(.01, .74 * s)); U.k.value = em(t / (Q.day - Q.vong)); U.a.value = con() ? 1 : 0; }));
  // 2. tia đen tím phóng thẳng qua con đầu tới con sau, rồi đuôi tia thu lại
  cho(Q.ban, () => {
    const s = tay().clone(), e = vao(cuoi), g = e.clone().sub(s), L = g.length() + .6; g.normalize(); const k1 = to[1] ? clamp(vao(dau).sub(s).dot(g) / L) : (L - .6) / L, T1 = Q.trung - Q.ban, T2 = T1 + xa, T = T2 + .2;
    for (const lop of [0, 1]) hien(F, tia(lop), T, 6 + lop, (o, t, U) => { o.position.copy(s); o.lookAt(e); const mo = 1 - em((t - T2) / .2); o.scale.set(.34 * mo + .005, .34 * mo + .005, L); U.dai.value = L; U.c1.value = Math.max(.02, t < T1 ? k1 * t / T1 : xa ? mix(k1, 1, clamp((t - T1) / xa)) : 1); U.c0.value = .96 * em((t - T2 + .04) / .24); U.a.value = con() ? 1 : 0; });
    // không gian gợn méo quanh đường bay: hai vòng mảnh nở ra
    for (const z of [.3, .62]) F.wait(T1 * z, () => con() && hien(F, new THREE.Mesh(DUNG, chat(`varying vec2 q; void main(){ float r = length(q), g = atan(q.y,q.x), d = r - .82 + .05*sin(g*5. + t*20.); gl_FragColor = vec4(mix(${mau('#120d1f')}, ${mau(BAC)}, vg(d,.05)), a*max(vg(d,.13)*.7, vg(d,.05)));${CS}}`)), .3, 6, (o, t, U, k) => { o.position.copy(s).addScaledVector(g, L * z); o.lookAt(e); o.scale.setScalar(.4 + .75 * ra(k)); U.a.value = con() ? .85 * (1 - k) : 0; }));
    hat(F, Array.from({ length: 15 }, (_, i) => ({ p: s.clone().addScaledVector(g, L * (i + .5) / 15), v: nga(.75), s: rnd(.03, .065), tre: T1 * i / 15 })), .6);
  });
  // 3. trúng: bàn tay bóng trồi lên sau lưng mục tiêu, các ngón khép xuống chụp lấy, rồi rã thành hạt
  const chup = e => { const p = vao(e), m = banTay(), T = .78, co = Math.min(1.5, Math.max(1, (F.quai?.(e.uid)?.g?.scale.x || 1.2) * .7)), S = 1.55 * co; let roi = 0; huong(h.clone().multiplyScalar(-1).addScaledVector(UP, -.12), UP, m.quaternion);
    hien(F, m, T, 4, (o, t, U) => { const g = F.quai?.(e.uid)?.g?.position; if (g) { p.x = g.x; p.z = g.z; } const s = S * (.35 + .65 * ra(t / .13)); o.scale.setScalar(s); o.position.set(p.x + h.x * .62 * S, p.y - .35 * S + .25 * S * ra(t / .13), p.z + h.z * .62 * S); U.co.value = .04 + .62 * em((t - .08) / .2); U.sang.value = 1 - em((t - .3) / .2); U.tan0.value = em((t - .42) / .34); if (!con()) o.visible = false; if (t > .42 && !roi++) tanTay(F, o, 16, .09, .55); }); };
  cho(Q.trung, () => chup(dau)); if (to[1]) cho(Q.trung + xa, () => chup(cuoi));
}

/* ========== TUYỆT CHIÊU: VẠN THỦ HẮC UYÊN ========== */
// vòng ma pháp dưới chân: đĩa đồng hồ tím than. Ba vành quay ngược chiều nhau, mười hai mặt ngọc thoi, hai kim quét về đúng 12 giờ lúc nổ (gio: 0 tới 1). Không có ngôi sao
const VONG = () => chat(`varying vec2 q; float khac(float g, float n, float r, float w, float px){ return smoothstep(w*px, w*px*.4, abs(fract(g*n + .5) - .5)/n*6.28318*r); } float kim(vec2 p, float g, float l, float w){ vec2 d = vec2(sin(g),cos(g)); float x = dot(p,d), y = abs(dot(p,vec2(d.y,-d.x))), be = w*(x < l*.72 ? .3 + .7*x/(l*.72) : (l - x)/(l*.28)); return step(.09,x)*step(x,l)*smoothstep(be, be*.55, y); }
  void main(){ float r = length(q); if (r > 1.) discard; float g = atan(q.x,q.y)/6.28318, px = 1./max(R,10.), co = min(1.,R/13.), a1 = g + t*.012, a2 = g - t*.02, a3 = g + t*.035;
  float v = vg(r - 1. + px,.3*px) + vg(r - 1. + 1.7*px,.09*px) + vg(r - .8,.11*px) + vg(r - .665,.17*px) + vg(r - .645,.07*px) + vg(r - .4,.12*px) + vg(r - .3,.08*px);
  v += khac(a1,120.,r,.07,px)*step(1. - 2.5*px,r)*step(r,1. - 1.7*px) + khac(a1,12.,r,.16,px)*step(.8,r)*step(r,1. - 1.7*px) + khac(a2,60.,r,.08,px)*step(.62,r)*step(r,.645) + khac(a3,36.,r,.08,px)*step(.37,r)*step(r,.4);
  v += vg(r - .73,.1*px)*step(.35,fract(a2*6.)); v += vg(r - .35,.1*px)*step(.5,fract(a3*4.));
  float o = (fract(a1*12. + .5) - .5)/12.*6.28318*.73*R, y = (r - .73)*R, th = (abs(o)/.62 + abs(y)/1.05)/co, ng = step(th,1.), nv = smoothstep(.2,.06,abs(th - 1.)); float ld = 6.28318*(1. - gio), k1 = kim(q, -ld*2., .78, .32*px), k2 = kim(q, -ld*.33, .5, .45*px);
  v = clamp(v,0.,1.); float khoi = nhieu(vec3(q*R*.35, t*.3)), xo = nhieu(vec3(cos(g*6.28318 + r*5. - t*.35)*r*4., sin(g*6.28318 + r*5. - t*.35)*r*4., t*.2)), nen = .3 + .3*smoothstep(.55,1.,r) + .3*smoothstep(.5,.8,xo)*smoothstep(1.,.4,r); vec3 c = mix(${mau('#07050f')}, ${mau('#2a1f58')}, smoothstep(.45,.85,khoi*.5 + xo*.5)); c = mix(c, ${mau('#c3b4ee')}, v*(.75 + .25*sin(g*18.85 - t*3.)));
  c = mix(c, mix(${mau('#1a1540')}, ${mau('#6f86f0')}, .35 + .65*step(0.,o*y)*step(th,.8)), ng*(1. - nv)); c = mix(c, ${mau('#efe8ff')}, max(nv, max(k1,k2)*.95)); float al = max(max(mix(nen,.95,v), max(ng*.9,nv)), max(k1,k2)*.95); gl_FragColor = vec4(c, a*al*smoothstep(1.,1. - .4*px,r));${CS}}`, { R: 20, gio: 0 }, { polygonOffset: true, polygonOffsetFactor: -4, ...DUOI });
// màn hắc quang: những vệt sáng đen dựng lên từ mép vòng, tan dần lên cao
const MAN = new THREE.CylinderGeometry(1, 1, 1, 96, 1, true).translate(0, .5, 0), man = () => new THREE.Mesh(MAN, chat(`varying vec2 q; void main(){ float g = q.x*6.28318, y = q.y, h = nhieu(vec3(cos(g)*R*1.3, sin(g)*R*1.3, t*.9)), h2 = nhieu(vec3(cos(g)*R*4., sin(g)*R*4., t*1.6)), cao = .25 + .75*h, d = cao - y; if (d < 0.) discard; vec3 c = mix(${mau(DEN)}, ${mau('#8f7ad6')}, smoothstep(.7,.92,h2)*.75); gl_FragColor = vec4(c, a*smoothstep(0.,.5,d)*(.35 + .6*h2));${CS}}`, { R: 20 }, {}, 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }'));
// vùng ma lực đen trên mặt đất, mép gợn và xoáy vào giữa
const VUNG = () => chat(`varying vec2 q; void main(){ float r = length(q), g = atan(q.y,q.x), m = nhieu(vec3(cos(g)*2.6, sin(g)*2.6, t*1.1)), d = .84 + .14*m - r; if (d < 0.) discard; float x = nhieu(vec3(cos(g + r*4. - t*1.8)*3.*r + 4., sin(g + r*4. - t*1.8)*3.*r + 4., t*.5)); vec3 c = mix(${mau('#040308')}, ${mau('#2c2150')}, smoothstep(.5,.85,x)); c = mix(c, ${mau(BAC)}, smoothstep(.045,.0,d)*.9); gl_FragColor = vec4(c, a*mix(.9,.74,smoothstep(.2,.8,r)));${CS}}`, {}, { polygonOffset: true, polygonOffsetFactor: -5, ...DUOI });
// sóng xung kích sát đất: dải đen dày, hai mép tím bạc
const SONG = () => chat(`varying vec2 q; void main(){ float r = length(q)*L, g = atan(q.y,q.x), h = nhieu(vec3(cos(g)*9., sin(g)*9., t*2.)), b = 2.3*day0, d = (r - rr + h*.7)/b; if (abs(d) > 1. || r > L) discard; float s = 1. - abs(d); vec3 c = mix(${mau('#07050d')}, ${mau('#3a2a70')}, smoothstep(.55,.9,h)*.8); c = mix(c, ${mau('#d9ccf7')}, smoothstep(.62,.9,d)); gl_FragColor = vec4(c, a*smoothstep(0.,.35,s + step(0.,d)*.3)*.85);${CS}}`, { L: 20, rr: 0, day0: 1 }, { polygonOffset: true, polygonOffsetFactor: -6, ...DUOI });
// cổng: lòng đen có xoáy chìm, vành tím bạc khắc vạch, mép ngoài tua đen
const CONG = () => new THREE.Mesh(DUNG, chat(`varying vec2 q; void main(){ float r = length(q), g = atan(q.y,q.x), m = nhieu(vec3(cos(g)*4., sin(g)*4., t*.9)); if (r > .86 + .14*m) discard; float x = nhieu(vec3(cos(g - log(r + .1)*2. + t*.7)*2.2, sin(g - log(r + .1)*2. + t*.7)*2.2, r*3. + t*.8)); vec3 c = mix(${mau('#030206')}, ${mau('#2d2152')}, smoothstep(.55,.85,x)*smoothstep(.05,.7,r)); float v60 = abs(fract(g/6.28318*48. + t*.05) - .5)/48.*6.28318*r, v = vg(r - .8,.02) + vg(r - .7,.011) + smoothstep(.011,.004,v60)*step(.72,r)*step(r,.785); c = mix(c, ${mau(BAC)}, clamp(v,0.,1.)*.92); c = mix(c, ${mau('#0a0712')}, step(.83,r)); gl_FragColor = vec4(c, a*(r > .83 ? .92 : .97));${CS}}`));
// vùng tối hình bán nguyệt sau lưng
const BAN = () => new THREE.Mesh(DUNG, chat(`varying vec2 q; void main(){ float r = length(vec2(q.x, max(0.,q.y + 1.)*.5*1.0)); r = length(vec2(q.x, (q.y + 1.)*.5)); float h = nhieu(vec3(q*2.5, t*.4)), d = smoothstep(1.,.45,r + h*.12); gl_FragColor = vec4(${mau('#0a0714')}, a*d*.72);${CS}}`));
// quả cầu tụ giữa hai bàn tay và vỏ nổ hắc quang (no = 1)
const cauDen = no => new THREE.Mesh(CAU, chat(`varying vec3 n, w, p; void main(){ float f = abs(dot(normalize(n), normalize(-w))), h = mix(nhieu(p*3. + vec3(0.,-t*2.,t)), nhieu(vec3(p.x*9., p.y*4. - t*3., p.z*9.))*.55 + nhieu(p*21.)*.45, no), v = pow(1. - f, mix(2.,3.6,no)); if (h < tan0) discard; vec3 c = mix(${mau('#050309')}, ${mau('#2f2258')}, smoothstep(.5,.8,h)*mix(1.,.55,no)); c = mix(c, ${mau('#d2c5f3')}, clamp(v*1.1,0.,1.)*mix(1.,.7,no)); c = mix(c, ${mau(TRANG)}, (1. - no)*smoothstep(.93,.99,f)); c = mix(c, ${mau('#b69cff')}, smoothstep(mix(.09,.035,no),.0,h - tan0)*step(.01,tan0)*.85); gl_FragColor = vec4(c, a);${CS}}`, { no, tan0: 0 }, no ? { side: 0 } : {}, 'varying vec3 n, w, p; void main(){ p = position; vec4 q = modelViewMatrix*vec4(position,1.); w = q.xyz; n = normalMatrix*normal; gl_Position = projectionMatrix*q; }'));

// hướng tung chiêu và chỗ đặt cổng. Cổng luôn ở sau lưng, trừ khi nhân vật quay lưng về phía người xem thì lùi sang phía khuất để không che cô
function viTri(F, u, c) {
  const y0 = u.y0 || 0, S = V(u.x, y0, u.z), C = V(c.x, 0, c.z), g = V(c.x - u.x, 0, c.z - u.z); if (g.lengthSq() < .01) g.set(0, 0, 1); g.normalize();
  const mat = (F.eye || V(0, 30, 30)).clone().sub(S).setY(0).normalize(), sau = g.clone().multiplyScalar(-1); if (sau.dot(mat) > -.8) sau.addScaledVector(mat, -(sau.dot(mat) + 1.3)).normalize();
  return { y0, S, C, g, mat, sau, goc: Math.atan2(-sau.x, -sau.z), P: V(S.x, y0 + 4.7, S.z).addScaledVector(sau, 2.6) };
}
// mở đầu, dùng chung cho mọi cấp: vòng ma pháp, vùng tối bán nguyệt, cầu đen tụ giữa hai tay rồi bay lên thành cổng
function moDau(F, u, R, N, { y0, S, sau, goc, P }, rb) {
  F.wait(N.vong, () => { const T = N.het - .15 - N.vong; hien(F, new THREE.Mesh(NAM, VONG()), T, 1, (o, t, U) => { const r = Math.max(.05, mix(1.6, R, em((t - .15) / .95)) * em(t / .2) * (1 - em((t - T + .6) / .6))); o.position.set(S.x, .14, S.z); o.scale.setScalar(r); U.R.value = r; U.gio.value = em((N.vong + t - .5) / (N.no - .5)); U.a.value = .95; });
    hien(F, man(), T, 3, (o, t, U) => { const r = Math.max(.05, mix(1.6, R, em((t - .15) / .95)) * em(t / .2) * (1 - em((t - T + .6) / .6))); o.position.set(S.x, .1, S.z); o.scale.set(r * .985, .5 + 1.5 * em(t / 1), r * .985); U.R.value = r; U.a.value = .8 * em(t / .3); }); });
  F.wait(N.vong, () => { const T = N.het - .25 - N.vong; hien(F, BAN(), T, 0, (o, t, U) => { const r = rb; o.position.set(S.x, y0 + r * .5, S.z).addScaledVector(sau, 3.1); o.rotation.y = goc; o.scale.set(r, r * .5, 1); U.a.value = em(t / .9) * (1 - em((t - T + .7) / .7)); }); });
  { const J = F.noi?.(u.uid), p = V(S.x, y0 + 2.4, S.z), q1 = V(0, 0, 0), giua = () => { if (J?.la) { J.la.updateWorldMatrix(true, false); J.ra.updateWorldMatrix(true, false); p.set(0, -1.2, 0).applyMatrix4(J.la.matrixWorld).add(q1.set(0, -1.2, 0).applyMatrix4(J.ra.matrixWorld)).multiplyScalar(.5); p.y += .62; } return p; }, bay0 = N.cong - .12 - N.cau, thaTu = V(0, 0, 0);
    F.wait(N.cau, () => { const T = N.cong + .1 - N.cau; hien(F, cauDen(0), T, 6, (o, t, U) => { if (t < bay0) thaTu.copy(giua()); const k = clamp((t - bay0) / (T - bay0)); o.position.copy(thaTu).lerp(P, k * k); o.position.y += Math.sin(k * PI) * 1.2; o.scale.setScalar(Math.max(.01, .36 * em(t / .5) * (1 - .35 * em((t - bay0 + .16) / .14)) * (1 + .03 * Math.sin(t * 14)))); });
      const s = giua().clone(); hat(F, Array.from({ length: 24 }, () => { const v = nga(1.9); return { p: s.clone().add(v), v: v.multiplyScalar(-1), s: rnd(.06, .12), tre: rnd(0, T * .55), T: .45 }; }), T); }); }
}
// nổ hắc quang: vỏ đen nở rồi rách ra, ba lớp sóng đen tím lan sát đất tới mép tầm chiêu. to: độ lớn của vỏ nổ
function noHac(F, C, R, to = 1) {
    F.quake?.(.8); const L = R + 3; puff(F, V(C.x, 3, C.z), soft, '#e9dcff', .26, 9, (o, k) => [(6 + 9 * ra(k)) * to, .95 * (1 - k)]);
    hien(F, cauDen(1), .5, 6, (o, t, U, k) => { o.position.set(C.x, 1.4, C.z); o.scale.setScalar((1.5 + 7.4 * ra(k * 1.5)) * to); U.tan0.value = .22 + .7 * em(k / .75); U.a.value = .92; });
    for (const [tre, day, a] of [[0, 1, 1], [.13, .55, .85], [.25, .3, .7]]) F.wait(tre, () => { const T = L / 55 + .3; hien(F, new THREE.Mesh(NAM, SONG()), T, 3, (o, t, U, k) => { o.position.set(C.x, .22, C.z); o.scale.setScalar(L + 2); U.L.value = L + 2; U.rr.value = 1 + t * 55 * (L / (L + 16)); U.day0.value = day; U.a.value = a * (1 - em((k - .55) / .45)); }); });
    // gai hắc quang tóe ra từ tâm nổ
    for (const [mauGai, n, day] of [['#07050d', 34, .42], ['#a68be8', 12, .12]]) { const A = Array.from({ length: n }, () => { const v = nga(1, .7); v.y = Math.abs(v.y) + .08; return { v: v.normalize(), d: rnd(7, 13) * to, s: day * rnd(.6, 1.3), l: rnd(2.2, 4.2) }; }); dan(F, THOI, n, .55, (i, t, o) => { const l = A[i], k = t / .55, e = ra(k), z = 1 - em((k - .35) / .65); o.position.set(C.x, 1.2, C.z).addScaledVector(l.v, l.d * e); o.quaternion.setFromUnitVectors(UP, l.v); o.scale.set(l.s * z, l.l * z * Math.min(1, .3 + k * 5), l.s * z); }, new THREE.MeshBasicMaterial({ color: mauGai })); }
    hat(F, Array.from({ length: 60 }, () => { const v = nga(rnd(6, 13), .6); v.y = Math.abs(v.y); return { p: V(C.x, 1.6, C.z), v, len: -1.4, s: rnd(.16, .34), T: rnd(.55, 1) }; }), 1);
}
const batDau = (F, u) => (F.huy6 ||= new Map()).set(u.uid, (F.huy6.get(u.uid) || 0) + 1);
export function vanThu(F, { u, c, R }) {
  batDau(F, u); if (u.level >= 5) return chuaTe(F, u, c, R);
  const N = NHIP6, W = viTri(F, u, c), { C, g, mat, sau, goc, P } = W; moDau(F, u, R, N, W, 10.5);
  /* 2. vạn thủ giáng thế: cổng mở, các bàn tay lần lượt vươn ra rồi lơ lửng quanh vùng mục tiêu */
  F.wait(N.cong, () => { const T = N.dong + .6 - N.cong; hien(F, CONG(), T, 2, (o, t) => { const mo = ra(t / .45), k = em((t - (N.dong - N.cong)) / .55); o.visible = k < .96; o.position.copy(P); o.rotation.y = goc; o.scale.set(Math.max(.01, 4.7 * mo * (1 - k)), 4.7 * Math.min(1, .55 + mo) * (1 - .35 * k), 1); }); });
  const n = 14, gm = Math.atan2(mat.z, mat.x), tren = V(0, 0, 0);
  for (let i = 0; i < n; i++) {
    const tre = N.ra + i * .045, trong = i % 2, a = gm + PI + ((i + .5) / n - .5) * TAU * .76, r = trong ? rnd(5.6, 6.6) : rnd(8, 9.4), H = V(C.x + Math.cos(a) * r, trong ? rnd(7.8, 9.2) : rnd(5.2, 6.8), C.z + Math.sin(a) * r), s = i % 5 === 0 ? 2.1 : rnd(1.2, 1.7), A = P.clone().add(V(rnd(-1.8, 1.8), rnd(-1.6, 1.8), 0)), B = A.clone().addScaledVector(sau, -3).add(V((i % 2 ? 1 : -1) * rnd(1, 3), rnd(2, 4.5), 0)), dich = V(C.x + Math.cos(a) * 1.1, .2, C.z + Math.sin(a) * 1.1);
    const q1 = huong(V(0, -.6, 0).addScaledVector(g, .55), g.clone().addScaledVector(UP, .45)), q2 = huong(V(0, -.35, 0).addScaledVector(g, 1), V(Math.cos(a) * .35, 1, Math.sin(a) * .35)), q3 = huong(dich.clone().sub(H), V(0, 1, 0)), ban = N.ban + (i * 5 % n) * .025, roi = N.tan + (i * 3 % n) * .035, bay = N.toi - N.ra - n * .045 + .1;
    F.wait(tre, () => {
      const m = banTay(), d = hut(), T = roi + .42 - tre, pha = rnd(0, 6), guong = i % 2 ? -1 : 1; d.position.set(0, .04, .26); d.renderOrder = 7; m.add(d); let xong = 0; const dt0 = d.material.uniforms.t.value;
      hien(F, m, T, 4, (o, t0, U) => { const t = tre + t0, k = em(t0 / bay), j = 1 - k, giat = Math.max(0, 1 - Math.abs(t - ban) / .09), z = s * (.25 + .75 * ra(t0 / .4)); tren.copy(dich).sub(H).normalize();
        o.position.set(j * j * A.x + 2 * j * k * B.x + k * k * H.x, j * j * A.y + 2 * j * k * B.y + k * k * H.y + .16 * Math.sin(t * 2.2 + pha) * k, j * j * A.z + 2 * j * k * B.z + k * k * H.z).addScaledVector(tren, -.55 * giat); o.quaternion.slerpQuaternions(q1, q2, k).slerp(q3, em((t - N.up) / .28)); o.scale.set(z * guong, z, z);
        const tu = em((t - N.toi + .25) / .4); U.co.value = .42 * (1 - k) + .14 + .2 * em((t - N.up) / .15) * (1 - em((t - N.up - .15) / .15)) + .14 * em((t - N.thoi) / .3); U.sang.value = tu * (1 - em((t - N.thoi) / .3)); U.tan0.value = em((t - roi) / .42);
        const w = d.material.uniforms; w.t.value = dt0 + t0; w.k.value = tu; d.scale.setScalar(Math.max(.01, .42 * tu * (1 + .35 * giat) * (1 - em((t - N.thoi) / .25)))); if (t > roi && !xong++) tanTay(F, o, 7, .13, .7); });
      F.wait(T, () => d.material.dispose());
      // 3. hắc quang bùng nổ: từng lòng bàn tay bắn tia, tất cả hội tụ về một điểm
      F.wait(ban - tre, () => { const T = N.thoi - ban + .16; for (const lop of [0, 1]) hien(F, tia(lop), T, 6 + lop, (o, t, U) => { o.position.set(0, .04, .3).applyMatrix4(m.matrixWorld); const L = o.position.distanceTo(dich), day = .21 * s * (1 - em((t - T + .16) / .16)); o.lookAt(dich); o.scale.set(Math.max(.005, day), Math.max(.005, day), L); U.dai.value = L; U.c1.value = clamp(.05 + t / .1); }); });
    });
  }
  F.wait(N.ban + .1, () => { F.quake?.(.25); const T = N.no + .75 - N.ban - .1; hien(F, new THREE.Mesh(NAM, VUNG()), T, 2, (o, t, U) => { o.position.set(C.x, .18, C.z); o.scale.setScalar(Math.max(.05, 7.4 * ra(t / .75))); U.a.value = 1 - em((t - T + .55) / .55); }); });
  hat(F, Array.from({ length: 36 }, () => { const a = rnd(0, TAU), r = rnd(1, 6.5); return { p: V(C.x + Math.cos(a) * r, .2, C.z + Math.sin(a) * r), v: V(0, 0, 0), len: rnd(2, 4.5), s: rnd(.1, .2), tre: N.ban + rnd(.1, .9), T: rnd(.4, .7) }; }), N.no);
  /* bàn tay khổng lồ: hiện ra trên cao, lòng bàn tay úp xuống, khép lại bóp nghẹt rồi vỡ */
  F.wait(N.lon, () => {
    const m = banTay(), Z = 5.2, d = hut(), T = N.no + .5 - N.lon, dt0 = d.material.uniforms.t.value; d.position.set(0, .04, .3); m.add(d); let xong = 0; huong(V(0, -1, 0).addScaledVector(g, .1), g, m.quaternion);
    hien(F, m, T, 5, (o, t0, U) => { const t = N.lon + t0, k = clamp((t - N.khep) / (N.no - N.khep)) ** 2, h = mix(mix(15, 11, ra(t0 / .4)), 6.2, k); o.scale.setScalar(Z * (.8 + .2 * ra(t0 / .4))); o.position.set(C.x - g.x * Z * .34, h, C.z - g.z * Z * .34); U.co.value = .02 + .7 * k; U.sang.value = em(t0 / .35); U.tan0.value = Math.max(1 - em(t0 / .32), em((t - N.no) / .5)); const w = d.material.uniforms; w.t.value = dt0 + t0; w.k.value = em(t0 / .4); d.scale.setScalar(Math.max(.01, .5 * em(t0 / .4) * (1 - em((t - N.no) / .12)))); if (t > N.no && !xong++) tanTay(F, o, 44, .3, .95); });
    F.wait(T, () => d.material.dispose());
  });
  F.wait(N.no, () => noHac(F, C, R));
}

/* ========== CẤP 5: HẮC UYÊN CHI CHỦ ========== */
// các bàn tay nhỏ bám mép cổng kéo rộng ra, bóng khổng lồ nhô lên làm theo từng động tác của Lặng Thinh, hai bàn tay của nó trút hắc quang rồi ép xuống
const NGON = [[0, .04, .3], [-.5, 1.5, .28], [-.18, 1.78, .3], [.2, 1.66, .3], [.52, 1.28, .26], [-1.08, .34, .34]];
function chuaTe(F, u, c, R) {
  const N = NHIP6R, W = viTri(F, u, c), { y0, S, C, g, sau, goc, P } = W, f = sau.clone().multiplyScalar(-1), phai = V(f.z, 0, -f.x), rong = t => mix(4.7, 7, em((t - N.keo) / (N.rong - N.keo))); moDau(F, u, R, N, W, 13.5);
  const O = V(P.x, 0, P.z);
  F.wait(N.cong, () => { const T = N.dong + .6 - N.cong; hien(F, CONG(), T, 2, (o, t0) => { const t = N.cong + t0, mo = ra(t0 / .45), k = em((t - N.dong) / .55), r = rong(t) * (1 + .012 * Math.sin(t * 26) * em((t - N.keo) / .1) * (1 - em((t - N.rong) / .1))); o.visible = k < .96; o.position.set(P.x, y0 + r, P.z); o.rotation.y = goc; o.scale.set(Math.max(.01, r * mo * (1 - k)), r * Math.min(1, .55 + mo) * (1 - .35 * k), 1); }); });
  // 1. mười bàn tay vươn ra bám vào mép cổng rồi kéo
  const n = 10; for (let i = 0; i < n; i++) { const tre = N.ra + (i * 3 % n) * .035, a = -.42 + i / (n - 1) * (PI + .84) + rnd(-.06, .06), d = phai.clone().multiplyScalar(Math.cos(a)).addScaledVector(UP, Math.sin(a)), s = rnd(1.35, 1.9), roi = N.tan + .1 + (i * 7 % n) * .03, q = huong(sau, d);
    F.wait(tre, () => { const T = roi + .42 - tre; let xong = 0; hien(F, banTay(), T, 4, (o, t0, U) => { const t = tre + t0, k = ra(t0 / .34), r = rong(t), keo = em((t - N.keo) / .1) * (1 - em((t - N.rong) / .15)); o.quaternion.copy(q); o.scale.set(s * (i % 2 ? -1 : 1), s, s); o.position.set(O.x, y0 + r, O.z).addScaledVector(d, r * mix(.35, .9, k) + .06 * Math.sin(t * 30 + i) * keo).addScaledVector(f, .42); U.co.value = mix(.05, .52, em((t0 - .2) / .2)) + .1 * keo; U.tan0.value = Math.max(1 - em(t0 / .2), em((t - roi) / .42)); if (t > roi && !xong++) tanTay(F, o, 6, .12, .7); }); }); }
  // 2. bóng khổng lồ
  F.wait(N.hien, () => {
    const B = bongChua(), G = B.G, T = N.tan + .75 - N.hien, Z = 4.4, tay = [-1, 1].map(() => banTay()), den = tay.map(m => { const d = hut(); d.position.set(0, .04, .3); d.renderOrder = 7; m.add(d); return d; }), lat = V(g.z, 0, -g.x); if (lat.dot(phai) < 0) lat.multiplyScalar(-1);
    const q1 = huong(f.clone().addScaledVector(UP, -.25), UP), qs = [-1, 1].map(e => huong(V(0, -1, 0).addScaledVector(lat, -e * .22), g.clone().addScaledVector(lat, -e * .12))), Q = new THREE.Quaternion(), goc0 = V(0, 0, 0), H = V(0, 0, 0), y = V(0, 0, 0), het = { v: 0 };
    G.traverse(o => o.renderOrder ||= 3); const NH = new THREE.Group(); NH.add(G, ...tay, ...B.tay); F.scene.add(NH); B.tay.forEach(m => { m.renderOrder = 3; }); G.rotation.order = 'YXZ';
    const chay = k0 => { const t = N.hien + k0 * T, len = em((t - N.hien) / .85), gio = em((t - N.gio + .5) / .5), toi = em((t - N.gio - .06) / (N.vuon - N.gio - .06)), lay = em((t - N.thoi) / (N.khep - N.thoi)), ep = clamp((t - N.khep) / (N.no - N.khep)) ** 2, cui = em((t - N.no - .06) / .4), tan = em((t - N.tan - .12) / .6);
      G.position.copy(O).addScaledVector(f, mix(-4.5, .7, len) + .4 * ep).setY(y0 + mix(4.6, 7.8, len) + .12 * Math.sin(t * 1.8) - .45 * ep); G.rotation.set(-.06 * gio * (1 - toi) + .05 * toi + .1 * ep, goc, 0); B.dau.rotation.set(-.08 * gio * (1 - toi) + .1 * toi + .06 * ep + .22 * cui, 0, 0); B.sang.value = em((t - N.mat) / .22) * (1 + .35 * Math.max(0, 1 - Math.abs(t - N.ban) / .2)) * (1 - em((t - N.no - .1) / .4)); for (const m of B.L) { m.uniforms.t.value = t; m.uniforms.tan0.value = tan; }
      G.updateMatrixWorld(true);
      [-1, 1].forEach((e, i) => { const m = tay[i], U = m.material.uniforms;
        goc0.copy(O).addScaledVector(phai, e * 2.6).addScaledVector(f, -2.5).setY(y0 + 5); H.copy(O).addScaledVector(phai, e * 6.3).addScaledVector(f, 3).setY(y0 + 9.6 + 1.1 * gio); H.lerpVectors(goc0, H, em((t - N.hien - .2) / .6));
        y.copy(C).addScaledVector(lat, e * mix(3.5, 1.75, ep)).addScaledVector(g, -Z * .42).setY(mix(10.6 + 1.3 * lay, 4.7, ep) + .12 * Math.sin(t * 2.4 + i)); H.lerp(y, toi); H.y += Math.sin(toi * PI) * 1.6; m.position.copy(H); m.quaternion.slerpQuaternions(q1, qs[i], toi); m.scale.set(Z * e, Z, Z);
        U.t.value = t + i * 3; U.co.value = .3 * (1 - gio) + .06 + .2 * Math.max(0, 1 - Math.abs(t - N.ban) / .15) + .6 * ep; const s = em((t - N.gio + .25) / .4); U.sang.value = s; U.tan0.value = Math.max(1 - em((t - N.hien) / .25), em((t - N.no - .02) / .5)); const w = den[i].material.uniforms; w.t.value = t; w.k.value = s; den[i].scale.setScalar(Math.max(.01, .46 * s * (1 - em((t - N.no) / .12))));
        const A = B.tay[i].material.uniforms; A.p0.value.set(e * 3.7, -1.5, .1).applyMatrix4(G.matrixWorld); y.set(0, 1, 0).applyQuaternion(m.quaternion); A.p2.value.copy(H).addScaledVector(y, -Z * .82); A.p1.value.copy(A.p0.value).add(A.p2.value).multiplyScalar(.5).addScaledVector(phai, e * 1.7).addScaledVector(UP, mix(-1.4, .9, toi)); A.rf.value.copy(UP).addScaledVector(phai, -e).normalize(); m.updateMatrixWorld(true); });
      if (t > N.no + .02 && !het.v++) for (const m of tay) tanTay(F, m, 30, .28, .95);
      if (t > N.tan + .12 && het.v < 9) { het.v = 9; hat(F, Array.from({ length: 70 }, () => { const p = V(rnd(-4.4, 4.4), rnd(-4, 4.4), rnd(-.5, 1.8)).applyMatrix4(G.matrixWorld); return { p, v: nga(1.6), len: 2.2, s: rnd(.12, .3), tre: rnd(0, .35) }; }), 1.1); } };
    chay(0); F.list.push({ m: NH, t: 0, T, f: chay, end: () => { for (const m of [...B.L, ...tay.map(m => m.material), ...den.map(d => d.material)]) m.dispose(); } });
    // 3. hắc quang trút xuống từ lòng bàn tay và đầu các ngón, hội tụ về giữa
    [0, 1].forEach(i => NGON.forEach((p, j) => F.wait(N.ban + j * .035 - N.hien, () => { const t1 = N.ban + j * .035, T1 = N.thoi - t1 + .16, a = j / 6 * TAU + i * PI, dich = V(C.x + Math.cos(a) * .7, .2, C.z + Math.sin(a) * .7), day = j ? .2 : .62; for (const lop of j ? [0] : [0, 1]) hien(F, tia(lop), T1, 6 + lop, (o, t, U) => { o.position.set(...p).applyMatrix4(tay[i].matrixWorld); const L = o.position.distanceTo(dich), r = day * (1 - em((t - T1 + .16) / .16)); o.lookAt(dich); o.scale.set(Math.max(.005, r), Math.max(.005, r), L); U.dai.value = L; U.c1.value = clamp(.05 + t / .12); }); })));
  });
  F.wait(N.ban + .1, () => { F.quake?.(.35); const T = N.no + .75 - N.ban - .1; hien(F, new THREE.Mesh(NAM, VUNG()), T, 2, (o, t, U) => { o.position.set(C.x, .18, C.z); o.scale.setScalar(Math.max(.05, 9.2 * ra(t / .9))); U.a.value = 1 - em((t - T + .55) / .55); }); });
  hat(F, Array.from({ length: 48 }, () => { const a = rnd(0, TAU), r = rnd(1, 8.2); return { p: V(C.x + Math.cos(a) * r, .2, C.z + Math.sin(a) * r), v: V(0, 0, 0), len: rnd(2.5, 5.5), s: rnd(.1, .22), tre: N.ban + rnd(.1, 1.1), T: rnd(.4, .7) }; }), N.no);
  F.wait(N.no, () => noHac(F, C, R, 1.3));
}
