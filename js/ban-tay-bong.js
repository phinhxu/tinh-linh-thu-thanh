// Bàn tay bóng tối của Lặng Thinh: bàn tay khối đặc có đủ năm ngón ba đốt, co duỗi được. Lòng bàn tay hướng +z, các ngón chỉ lên +y, lòng bàn tay rộng 1.
// uniforms: co (0 xòe, 1 nắm), sang (điểm sáng lòng bàn tay), tan (0 nguyên vẹn, 1 rã hết), t (giây)
import * as THREE from 'three';
import { mau, CS } from './vfx-ac-mong.js';
const PI = Math.PI, TAU = PI * 2;
export const NHIEU = 'float bam(vec3 p){ return fract(sin(dot(p, vec3(12.99,78.23,37.7)))*43758.5); } float nhieu(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(mix(bam(i), bam(i + vec3(1,0,0)), f.x), mix(bam(i + vec3(0,1,0)), bam(i + vec3(1,1,0)), f.x), f.y), mix(mix(bam(i + vec3(0,0,1)), bam(i + vec3(1,0,1)), f.x), mix(bam(i + vec3(0,1,1)), bam(i + vec3(1,1,1)), f.x), f.y), f.z); }\n';
const GEO = (() => {
  const P = [], N = [], D = [], M = [], K = [], I = [], day = (p, n, d, m, k) => { P.push(...p); N.push(...n); D.push(...d); M.push(...m); K.push(...k); }, luoi = (o, n, m) => { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j, b = a + m + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } };
  // lòng bàn tay nối xuống cổ tay và một đoạn cẳng tay xé rách. [y, nửa rộng, nửa dày, lệch x]
  const W = [[-1.75, .1, .08, 0], [-1.4, .17, .13, 0], [-1.0, .2, .15, 0], [-.68, .215, .15, 0], [-.5, .27, .16, 0], [-.32, .37, .185, -.01], [-.1, .425, .19, -.01], [.14, .435, .17, 0], [.34, .43, .145, 0], [.48, .39, .115, 0], [.55, .25, .06, 0], [.56, .01, .01, 0]], n = W.length - 1, m = 22;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [y, w, d, x] = W[i], a = j / m * TAU, c = Math.cos(a), s = Math.sin(a), e = .72, lom = s > 0 && y > -.4 && y < .45 ? 1 - .32 * (1 - Math.abs(c)) * Math.cos((y - .02) / .45 * PI / 2) : 1; day([x + Math.sign(c) * Math.abs(c) ** e * w, y, Math.sign(s) * Math.abs(s) ** e * d * lom], [c * d, 0, s * w].map(v => v / Math.hypot(c * d, s * w)), [0, 1, 0], [0, 0, 1], [y, 0, 0, 0]); } luoi(0, n, m);
  // năm ngón: gốc, góc tỏa, dài, bán kính. Ngón cái gập chéo vào lòng bàn tay
  [[-.335, .42, 0, .2, 1.08, .115], [-.115, .5, 0, .055, 1.26, .12], [.11, .48, 0, -.075, 1.14, .115], [.32, .38, 0, -.24, .88, .1], [-.34, -.2, .03, .95, .92, .135]].forEach(([x, y, z, g, L, r], q) => {
    const d = new THREE.Vector3(-Math.sin(g), Math.cos(g), q === 4 ? .22 : 0).normalize(), k = q === 4 ? new THREE.Vector3(.62, .1, .78) : new THREE.Vector3(0, 0, 1); k.addScaledVector(d, -k.dot(d)).normalize(); const o = P.length / 3, n = 26, m = 9;
    for (let i = 0; i <= n; i++) { const s = i / n, dot = Math.exp(-(((s - .42) / .055) ** 2)) + .8 * Math.exp(-(((s - .74) / .05) ** 2)), R = r * (1 - .34 * s + .15 * dot) * (s > .8 ? Math.max(.02, 1 - ((s - .8) / .2) ** 1.5) : 1); for (let j = 0; j <= m; j++) { const a = j / m * TAU; day([x, y, z], [Math.cos(a), Math.sin(a), q], d.toArray(), k.toArray(), [s, Math.cos(a) * R, Math.sin(a) * R, L]); } } luoi(o, n, m);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); for (const [a, b, c] of [['n0', N, 3], ['d', D, 3], ['m', M, 3], ['k', K, 4]]) g.setAttribute(a, new THREE.Float32BufferAttribute(b, c)); g.setIndex(I); return g;
})();
const DINH = `attribute vec3 n0, d, m; attribute vec4 k; uniform float t, co; varying vec3 n, v, q; varying float ngon;
  void main(){ vec3 p = position, N = n0; ngon = k.w > 0. ? k.x : -1.;
    if (k.w > 0.) { float cai = step(3.5, n0.z), c = clamp(co + .05*sin(t*1.7 + n0.z*1.9), 0., 1.05)*mix(1.,.62,cai), a1 = c*1.3 + .06, a2 = a1 + c*1.55 + .1, a3 = a2 + c*1. + .08, s = k.x; vec3 e = cross(d, m);
      p += k.w*(min(s,.42)*(d*cos(a1) + m*sin(a1)) + clamp(s - .42,0.,.32)*(d*cos(a2) + m*sin(a2)) + max(s - .74,0.)*(d*cos(a3) + m*sin(a3)));
      float A = a1*smoothstep(-.08,.08,s) + (a2 - a1)*smoothstep(.34,.5,s) + (a3 - a2)*smoothstep(.67,.81,s); vec3 u = m*cos(A) - d*sin(A); p += e*k.y + u*k.z; N = e*n0.x + u*n0.y; }
    q = p; vec4 w = modelViewMatrix*vec4(p, 1.); v = w.xyz; n = normalMatrix*N; gl_Position = projectionMatrix*w; }`;
const HINH = `uniform float t, sang, tan0; varying vec3 n, v, q; varying float ngon; ${NHIEU}
  void main(){ float h = nhieu(q*5.)*.65 + nhieu(q*13.)*.35, xe = smoothstep(-.95,-1.7,q.y)*step(ngon,-.5); if (h < tan0*1.08 - .04 || h < xe*.95) discard;
    vec3 N = normalize(n); if (!gl_FrontFacing) N = -N; float f = abs(dot(N, normalize(v))), vien = pow(1. - f, 2.4), s = .5 + .5*N.y, soi = nhieu(vec3(q.x*9., q.y*2.4 - t*.25, q.z*9.));
    vec3 c = mix(${mau('#07050c')}, ${mau('#211b30')}, s*.75 + .25*soi); c = mix(c, ${mau('#b7a9dd')}, vien*.62);
    float khop = ngon > 0. ? exp(-pow((ngon - .42)/.02,2.)) + exp(-pow((ngon - .74)/.02,2.)) : 0.; c *= 1. - .5*khop; c = mix(c, ${mau('#8d7fb4')}, ngon > .86 ? .35 : 0.);
    if (ngon < 0. && q.z > 0.) { float r = length(q.xy - vec2(0.,.04)), g = atan(q.x, q.y - .04), tia = pow(abs(cos(g*3.5 + nhieu(q*7.)*1.6)), 22.)*smoothstep(.5,.12,r); c = mix(c, ${mau('#a78cf2')}, clamp((tia*.75 + exp(-r*r*34.))*sang, 0., 1.)); c = mix(c, ${mau('#fbf7ff')}, clamp(exp(-r*r*120.)*sang*1.3, 0., 1.)); }
    float bien = smoothstep(.1,.0,h - tan0*1.08 + .04)*step(.01,tan0); c = mix(c, ${mau('#c9b4ff')}, bien*.85); gl_FragColor = vec4(c, 1.);${CS}}`;
export const banTay = () => { const m = new THREE.Mesh(GEO, new THREE.ShaderMaterial({ side: 2, uniforms: { t: { value: Math.random() * 20 }, co: { value: 0 }, sang: { value: 0 }, tan0: { value: 0 } }, vertexShader: DINH, fragmentShader: HINH })); m.frustumCulled = false; m.raycast = () => {}; return m; };
// hướng: lòng bàn tay nhìn về z, các ngón chỉ về phía y
const _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();
export const huong = (z, y, out = new THREE.Quaternion()) => { _z.copy(z).normalize(); _y.copy(y).addScaledVector(_z, -_z.dot(y)).normalize(); _x.crossVectors(_y, _z); return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
