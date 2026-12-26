// Vòng cực quang dưới chân của Lão Thời Gian: vòng phép sáng rực trên mặt đất, màn cực quang gợn sóng, tia sáng vươn cao, ô chữ và hình thoi bay lên.
// Mọi lớp dùng màu nhân sẵn alpha: vừa cộng sáng vừa còn giữ được màu trên nền cỏ sáng.
import * as THREE from 'three';
import { mau } from './vfx-mong-du.js';
import { paint } from './vfx-dia-chan.js';
import { DUOI } from './duoi.js';
import { so } from './hoi-quy.js';
const CS = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n', PI = Math.PI, R0 = 2.6;
const rd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const G = `const vec3 TRANG = ${mau('#fff6e4')}, VANG = ${mau('#ffae45')}, HONG = ${mau('#ff2a63')}, TIM = ${mau('#8d3cff')}, LAM = ${mau('#4a86ff')};
float hs(float n){ return fract(sin(n*91.345 + 3.1)*47453.545); }
float nh(float x, float N){ float i = floor(x), f = fract(x); f = f*f*(3. - 2.*f); return mix(hs(mod(i,N)), hs(mod(i + 1.,N)), f); }
// phủ: phần che nền (0 = chỉ cộng sáng)
vec4 ra(vec3 c, float al, float phu){ return vec4(c, al*phu); }`;
const ket = (phu) => `{ vec4 z = gl_FragColor;${CS} gl_FragColor.rgb *= z.a; gl_FragColor.a = z.a*${phu}; }`;
const M = (vertexShader, fragmentShader, u = {}, o = {}) => new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: 0 }, ...u }, transparent: true, depthWrite: false, side: 2, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader, fragmentShader, ...o });
/* ---- vòng phép trên mặt đất ---- */
const CHU = paint(1024, (x, h) => so(x, h, h * .665, h * .115, '#fff', 700));
const mVong = () => M('varying vec2 p; void main(){ p = vec2(position.x, -position.z); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', `uniform float t, k; uniform sampler2D chu; varying vec2 p; ${G}
  float net(float d, float w){ float f = fwidth(d)*1.1 + .0004; return smoothstep(w + f, w, abs(d)); } vec2 xo(vec2 q, float a){ float c = cos(a), s = sin(a); return vec2(c*q.x - s*q.y, s*q.x + c*q.y); }
  float tam(vec2 q, float r){ return max(-q.y, max(dot(q,vec2(.8660,.5)), dot(q,vec2(-.8660,.5)))) - r; }
  void main(){ float r = length(p); if (r > 1.) discard; float a = atan(p.x,p.y), n = 0., s = 0.;
    // vành chính sáng rực, dày mỏng theo dòng năng lượng chạy quanh
    float chay = .5 + .5*cos(a*2. - t*1.1), d = r - .8; n = max(n, net(d, .014 + .012*chay)); s += exp(-abs(d)*(d > 0. ? 17. : 11.))*(.75 + .45*chay);
    // răng cưa ánh sáng bên ngoài
    float o = a/6.28318*96. - t*.5, dai = .018 + .05*pow(hs(mod(floor(o),96.)),2.); n = max(n, .85*smoothstep(.36,.26,abs(fract(o) - .5))*step(.842,r)*step(r,.842 + dai));
    n = max(n, net(r - .755,.0032)); n = max(n, net(r - .572,.0035)); float e = a/6.28318*6. + t*.12; n = max(n, net(r - .545,.011)*step(.3,fract(e))); s += exp(-abs(r - .55)*20.)*.5;
    // chữ số La Mã
    n = max(n, texture2D(chu, xo(p, -t*.07)*.5 + .5).a);
    // hai tam giác lồng nhau quay ngược chiều, vòng tâm
    vec2 q = xo(p, t*.16); n = max(n, net(tam(q,.266),.005)); n = max(n, .7*net(tam(q,.236),.002)); q = xo(p, -t*.24); n = max(n, .8*net(tam(q,.108),.0035)); n = max(n, net(r - .232,.003)); s += exp(-abs(tam(xo(p, t*.16),.266))*34.)*.4*step(r,.6);
    // sóng sáng lan từ tâm ra vành
    float x = fract(t*.23), w = x*.84; s += exp(-abs(r - w)*26.)*(1. - x)*.8;
    // khói cực quang tràn ra khỏi vành
    float m = nh(a/6.28318*14. + t*.35 + r*3., 14.)*nh(a/6.28318*9. - t*.22 + 3., 9.); s += m*smoothstep(1.,.8,r)*smoothstep(.62,.8,r)*1.1; s += exp(-r*r*16.)*.75;
    vec3 c = mix(HONG, VANG, .5 + .5*sin(a*2. + t*.4 + r*5.)); c = mix(c, TIM, .75*smoothstep(.45,.95,sin(a*3. - t*.3)*.5 + .5)); vec3 nen = mix(${mau('#4a0a2c')}, ${mau('#7d1238')}, r);
    float trong = smoothstep(.81,.79,r)*.8, sg = clamp(s,0.,1.), al; c = mix(c, TRANG, clamp(s*.36 - .16,0.,.42)); al = max(max(trong, sg), n); vec3 z = mix(nen, c, sg); z = mix(z, mix(c, TRANG, .62 + .25*k), n);
    gl_FragColor = vec4(z*(1. + .2*k), al*smoothstep(1.,.93,r)); ${ket('(.55 + .45*max(trong/.8, n))')} }`, { chu: { value: CHU() } }, { polygonOffset: true, polygonOffsetFactor: -4, ...DUOI });
/* ---- màn cực quang ---- */
const ONG = new THREE.CylinderGeometry(1, 1, 1, 144, 14, true).translate(0, .5, 0);
const vMan = (R, H, song) => `uniform float t; varying vec2 q; varying float f; ${G} void main(){ q = vec2(uv.x, position.y); float a = uv.x*6.28318, w = sin(a*3. + t*.7 + q.y*1.5)*.5 + sin(a*5. - t*.9 + q.y*2.4)*.35, R = ${R.toFixed(2)}*(1. + ${song.toFixed(3)}*w*(.4 + q.y)); vec3 n = vec3(position.x,0.,position.z), p = n*R; p.y = q.y*${H.toFixed(2)}*(.78 + .3*sin(a*2. + t*.5) + .16*sin(a*7. - t*.8)); f = normalize(normalMatrix*n).z; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`;
const mMan = (R, H, song, i) => M(vMan(R, H, song), `uniform float t, k; varying vec2 q; varying float f; ${G} void main(){ float u = q.x, v = q.y, d = u + .012*sin(v*5. + t*.8 + u*25.13);
  float a = nh(d*22. + t*.3 + ${i}., 22.), b = nh(d*90. - t*.8, 90.), c0 = nh(d*230. + t*.6, 230.), day = .25 + .75*smoothstep(.2,.8,nh(u*7. - t*.16 + ${i}.5, 7.));
  float cao = mix(.45,1.,a), x = clamp(v/cao,0.,1.), al = pow(1. - x,.7)*(.62 + .8*b*b + .5*c0*b)*mix(.5,1.2,day); al += exp(-v*11.)*.6; al *= smoothstep(1.,.45,v)*mix(1.,.2,smoothstep(-.15,.35,f))*(1. + .3*k);
  float m = .5 + .5*sin(u*12.566 + t*.35 + ${i}.); vec3 c = mix(VANG, HONG, smoothstep(0.,.28,v + m*.12)); c = mix(c, TIM, smoothstep(.22,.62,v + m*.2)); c = mix(c, LAM, smoothstep(.55,1.,v + m*.2)*.8); c = mix(c, TRANG, exp(-v*12.)*.5 + b*b*c0*.45);
  gl_FragColor = vec4(c, clamp(al,0.,1.)); ${ket('.92')} }`);
/* ---- ô sáng kiểu mảnh thời gian trôi quanh, thấp gần đất ---- */
const mO = () => M(`varying vec2 q; varying float f; void main(){ q = vec2(uv.x, position.y); vec3 n = vec3(position.x,0.,position.z); f = normalize(normalMatrix*n).z; gl_Position = projectionMatrix*modelViewMatrix*vec4(n.x*1.72, .12 + position.y*1.05, n.z*1.72, 1.); }`, `uniform float t, k; varying vec2 q; varying float f; ${G} void main(){ float al = 0.; vec3 c = TRANG; for (int l = 0; l < 2; l++) { float L = float(l), x = q.x*13. + (L - .5)*t*.22, i = mod(floor(x),13.) + L*31., h = hs(i), h2 = hs(i + 7.), y = fract(h2 + t*.05*(1. + h)); vec2 p = vec2((fract(x) - .5)*.83, q.y*1.05 - .16 - y*.7), s = vec2(.13 + .17*h, .07 + .1*h2); vec2 e = abs(p) - s; float d = max(e.x,e.y), w = fwidth(d)*1.1 + .001; float on = step(.42,hs(i + 13.))*sin(3.1416*y); al += on*(smoothstep(.009 + w,.009,abs(d))*.95 + exp(-abs(d)*38.)*.35 + step(d,0.)*.09); }
  c = mix(VANG, TRANG, .55); gl_FragColor = vec4(c, clamp(al,0.,1.)*mix(1.,.45,smoothstep(-.1,.4,f))); ${ket('.6')} }`);
/* ---- tia sáng mảnh vươn thẳng lên ---- */
const inst = (n, w) => { const g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(2, 1, 1, 1), A = []; g.index = b.index; g.setAttribute('position', b.attributes.position); for (let i = 0; i < n; i++) A.push(rd(i + w), rd(i + w + 100), rd(i + w + 200), rd(i + w + 300)); g.setAttribute('A', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.8, 0), 5); return g; };
const TIA = inst(54, 5), THOI = inst(44, 900);
const TRUOC = 'float che(vec4 m){ vec4 o = modelViewMatrix*vec4(0.,m.y*0.,0.,1.); return mix(1., .28, smoothstep(.0,.7,m.z - o.z)*smoothstep(1.25,.75,abs(m.x - o.x))); }';   // thứ đi ngang trước người thì mờ đi
const mTia = () => M(`attribute vec4 A; uniform float t; varying vec2 q; varying float a, h; ${TRUOC} void main(){ float x = fract(t*(.16 + .16*A.w) + A.x), g = A.y*6.283 + floor(t*(.16 + .16*A.w) + A.x)*2.4, R = mix(.85,2.02,sqrt(A.z)); a = sin(3.1416*x); h = A.w; float H = (1. + 3.*A.x*A.x)*(.55 + .45*a)*(1.15 - .3*A.z); q = vec2(position.x, position.y + .5); vec4 m = modelViewMatrix*vec4(sin(g)*R, .03, cos(g)*R, 1.); a *= che(m); vec3 up = (modelViewMatrix*vec4(0.,1.,0.,0.)).xyz; m.xyz += up*q.y*H; m.x += position.x*(.05 + .06*A.w); gl_Position = projectionMatrix*m; }`, `uniform float k; varying vec2 q; varying float a, h; ${G} void main(){ float w = 1. - q.y*.75, x = abs(q.x)/w, al = (exp(-x*x*70.) + .4*exp(-x*x*9.))*step(x,1.)*(1. - x*x)*pow(1. - q.y,.9)*smoothstep(0.,.03,q.y); vec3 c = mix(h < .4 ? VANG : HONG, h < .7 ? TIM : LAM, q.y); c = mix(c, TRANG, exp(-x*x*70.)*.85); gl_FragColor = vec4(c, al*a*(.85 + .3*k)); ${ket('.8')} }`);
/* ---- hình thoi bay lên ---- */
const mThoi = () => M(`attribute vec4 A; uniform float t; varying vec2 q; varying float a, h; ${TRUOC} void main(){ float v = .05 + .05*A.w, x = fract(t*v + A.x), g = A.y*6.283 + t*.08, R = mix(1.,2.15,A.z) + .08*sin(t + A.w*30.); a = smoothstep(0.,.12,x)*smoothstep(1.,.7,x)*(.7 + .3*sin(t*3. + A.x*40.)); h = A.w; q = position.xy*vec2(1.,2.); vec4 m = modelViewMatrix*vec4(sin(g)*R, .15 + 3.7*x, cos(g)*R, 1.); a *= che(m); float s = .075 + .085*A.w*A.w; m.xy += q*vec2(.62,1.)*s*1.5; gl_Position = projectionMatrix*m; }`, `uniform float k; varying vec2 q; varying float a, h; ${G} void main(){ vec2 p = abs(q)*1.5; float d = p.x + p.y - 1., w = fwidth(d) + .001; float v = smoothstep(.1 + w,.1,abs(d + .1)), l = h > .5 ? smoothstep(w,0.,d + .5) : 0., s = exp(-max(d,0.)*5.)*.4*step(length(q),1.)*(1. - length(q)); vec3 c = mix(h < .35 ? VANG : h < .7 ? HONG : TIM, TRANG, max(v,l)*.75); gl_FragColor = vec4(c, max(max(v, l), s + .12*step(d,0.))*a); ${ket('.7')} }`);
// trái tim nhỏ có đôi cánh vỗ nhẹ, dùng cho Hi Vọng. q: -1..1, z: số ngẫu nhiên
export const TIMCANH = `float hD(vec2 p){ p.x = abs(p.x); if (p.y + p.x > 1.) { vec2 a = p - vec2(.25,.75); return length(a) - .35355; } vec2 a = p - vec2(0.,1.), b = p - .5*max(p.x + p.y,0.); return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x - p.y); }
float lD(vec2 p, vec2 c, vec2 r, float g){ p -= c; p = vec2(cos(g)*p.x + sin(g)*p.y, cos(g)*p.y - sin(g)*p.x); return (length(p/r) - 1.)*min(r.x,r.y); }
vec4 timCanh(vec2 q, float z, float t){ float d = hD(q/.78 + vec2(0.,.56))*.78, vo = .78 + .22*sin(t*7. + z*40.); vec2 p = vec2(abs(q.x)/vo, q.y); float l1 = lD(p, vec2(.62,.27), vec2(.36,.115), .55), l2 = lD(p, vec2(.6,.07), vec2(.29,.1), .3), l3 = lD(p, vec2(.53,-.1), vec2(.21,.085), .05), w = min(l1, min(l2,l3)), f = fwidth(q.y)*1.1 + .004;
 float ac = smoothstep(f,-f,w), vc = max(smoothstep(.028 + f,.028,abs(l1)), max(smoothstep(.028 + f,.028,abs(l2)), smoothstep(.028 + f,.028,abs(l3))))*ac, at = smoothstep(f,-f,d); vec3 c = mix(${mau('#fff7fb')}, ${mau('#f7a8c9')}, vc*.75); vec3 ct = mix(${mau('#f2659d')}, ${mau('#ffb4d2')}, clamp(q.y*1.1 + .5,0.,1.)); ct = mix(ct, vec3(1.), smoothstep(.13,.07,length(q - vec2(-.16,.17)))*.9 + smoothstep(.05,.0,abs(d + .03))*.45); c = mix(c, ct, at); float hao = exp(-max(d,0.)*6.)*.28*smoothstep(1.,.6,length(q)), al = max(max(ac,at), hao); if (max(ac,at) < .01) c = ${mau('#ff9cc4')}; return vec4(c, al); }`;
/* ---- lắp vào khớp mặt đất ---- */
// opt.mau: bảng màu khác (trang, vang, hong, tim, lam, nen1, nen2), opt.chu: ảnh hoa văn thay cho chữ số La Mã
const GOC = { trang: '#fff6e4', vang: '#ffae45', hong: '#ff2a63', tim: '#8d3cff', lam: '#4a86ff', nen1: '#4a0a2c', nen2: '#7d1238' };
export function lapCucQuang(J, khop = 'dat', opt = {}) {
  const U = [], gan = (g, m, o) => { if (opt.mau) for (const k in opt.mau) m.fragmentShader = m.fragmentShader.replaceAll(mau(GOC[k]), `/*${k}*/${mau(opt.mau[k])}`); if (opt.nhe) m.fragmentShader = m.fragmentShader.replace('al *= smoothstep(1.,.45,v)', `al *= ${opt.nhe}*smoothstep(1.,.45,v)`); if (opt.chu && m.uniforms.chu) m.uniforms.chu.value = opt.chu; const q = new THREE.Mesh(g, m); q.raycast = () => {}; q.frustumCulled = false; q.renderOrder = o; J[khop].add(q); U.push(m.uniforms); return q; };
  const v = gan(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), mVong(), 1); v.scale.setScalar(R0); v.position.y = .04;
  gan(ONG, mMan(2.06, 3.3, .05, 1), 3); gan(ONG, mMan(1.55, 2.2, .08, 4), 3); if (!opt.tim && !opt.khongO) gan(ONG, mO(), 4); gan(TIA, mTia(), 5); const th = mThoi(); if (opt.tim) { th.vertexShader = th.vertexShader.replace('q*vec2(.62,1.)*s*1.5', 'q*(s*1.1 + .05)'); th.fragmentShader = `uniform float t, k; varying vec2 q; varying float a, h; ${G} ${TIMCANH} void main(){ gl_FragColor = timCanh(q, h, t); if (gl_FragColor.a < .01) discard; gl_FragColor.a *= a; ${ket('.95')} }`; } gan(THOI, th, 7);
  J.cq = (t, k) => { for (const u of U) { u.t.value = t; u.k.value = k; } };
}
