// Cánh hoa đào 3D bay chéo ở màn đăng nhập: từng cánh cong thật, tự lật theo ba trục, cánh gần to và nhòe, cánh xa nhỏ và rõ. Cả đám chỉ một lần vẽ nên rất nhẹ. Nằm dưới ô nhập và nút, bay qua ruột khung thì mờ đi.
import * as THREE from 'three';
const SO = 120, giam = matchMedia('(prefers-reduced-motion:reduce)'); let S = null;
function dung() {
  const canvas = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' }); canvas.className = 'dnhoa'; canvas.setAttribute('aria-hidden', 'true'); r.setClearColor(0, 0); r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  // một cánh: đường viền có khía ở đầu, chia vòng từ giữa ra mép; aE là độ xa tâm để làm mềm viền
  const N = 26, V = 5, P = [], E = [], I = [], vien = a => { const c = Math.cos(a), s = Math.sin(a), l = s > 0 ? 1 - .24 * Math.exp(-((a - Math.PI / 2) ** 2) / .035) : 1; return [c * .62 * (1 + .12 * s) * (s < 0 ? 1 - .34 * s * s : 1), s * (s < 0 ? 1.05 : .95) * l]; };
  P.push(0, 0, 0); E.push(0); for (let v = 1; v <= V; v++) for (let i = 0; i < N; i++) { const [x, y] = vien(i / N * Math.PI * 2), k = v / V; P.push(x * k, y * k, (x * x * 1.1 + y * y * .32) * k * k + .12 * Math.sin(y * k * 3)); E.push(k); }
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; I.push(0, 1 + i, 1 + j); for (let v = 0; v < V - 1; v++) { const a = 1 + v * N + i, b = 1 + v * N + j; I.push(a, a + N, b, b, a + N, b + N); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(E, 1)); g.setIndex(I); g.computeVertexNormals();
  let h = 11; const R = () => (h = h * 16807 % 2147483647) / 2147483647, A = [], B = []; for (let i = 0; i < SO; i++) { const gan = i >= SO - 9; A.push([R(), R(), gan ? 1.7 + R() * .9 : 3 + R() * 5, R()]); B.push(R(), R(), R(), R()); } A.sort((p, q) => q[2] - p[2]); g.setAttribute('a', new THREE.InstancedBufferAttribute(new Float32Array(A.flat()), 4)); g.setAttribute('b', new THREE.InstancedBufferAttribute(new Float32Array(B), 4)); g.instanceCount = SO;
  const u = { t: { value: 0 }, ti: { value: 2 }, khung: { value: new THREE.Vector3(.5, -.82, .2) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: `attribute vec4 a,b; attribute float aE; uniform float t,ti; varying float e,z,mo; varying vec3 n; varying vec2 q,s;
    mat3 xoay(vec3 r){ vec3 c = cos(r), s = sin(r); return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x); }
    void main(){ e = aE; z = a.z; q = position.xy; float T = t+1.3*sin(t*.21), k = fract(a.x+T*(.24+.1*a.w)/a.z*1.5), y = 1.25-2.5*k, w = t*(.55+b.w*.9)+b.x*6.28;
      // rơi chéo từ phải trên xuống trái dưới, đung đưa theo gió
      vec2 c = vec2((a.y*2.-1.)*(1.+1.35/ti)*ti+1.35*y+.13*sin(w*1.3+y*3.)*3./a.z, y+.05*sin(w*1.7)*3./a.z);
      mat3 M = xoay(vec3(w*1.25+b.x*6.,w*.85+b.y*6.,.9+b.z*6.+sin(w)*.6)); vec3 p = M*position*(.8+.45*b.w)*.255/a.z; n = M*normal; p.xy /= 1.-p.z*1.6; s = vec2((c.x+p.x)/ti,c.y+p.y); mo = smoothstep(0.,.05,k)*smoothstep(1.,.95,k); gl_Position = vec4(s,0.,1.); }`,
    fragmentShader: `uniform vec3 khung; varying float e,z,mo; varying vec3 n; varying vec2 q,s;
    void main(){ vec3 N = normalize(gl_FrontFacing ? n : -n); float sang = dot(N,normalize(vec3(.45,.75,.5)))*.5+.5, gan = 1.-smoothstep(1.4,2.7,z), goc = smoothstep(-.2,-1.,q.y);
      vec3 c = mix(vec3(.86,.42,.66),vec3(1.,.72,.84),smoothstep(.2,.55,sang)); c = mix(c,vec3(1.,.93,.96),smoothstep(.6,.95,sang)); c = mix(c,vec3(.93,.36,.58),goc*.6); c -= .07*(1.-smoothstep(0.,.05,abs(q.x)))*smoothstep(1.,.2,e); c += vec3(1.,.8,.9)*pow(max(0.,sang),14.)*.35;
      c = mix(c,vec3(.72,.62,.95),smoothstep(5.5,8.,z)*.22); float al = smoothstep(1.,mix(.86,.25,gan),e)*mix(.96,.5,gan)*mo;
      float tr = smoothstep(khung.x+.03,khung.x-.03,abs(s.x))*smoothstep(khung.y-.03,khung.y+.03,s.y)*smoothstep(khung.z+.05,khung.z-.05,s.y); al *= 1.-.93*tr; gl_FragColor = vec4(c,al); }` }));
  m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); canvas.addEventListener('webglcontextlost', () => { canvas.remove(); S = null; });
  return { canvas, r, s, cam: new THREE.Camera(), u, g, m, t: 4, last: performance.now(), w: 0, h: 0 };
}
export function ganHoa(bat) {
  const cho = document.querySelector('#cua .dnnen'); if (!cho) return; if (!bat || giam.matches) { S?.canvas.remove(); return; }
  try { S ||= dung(); } catch (e) { console.warn('Không dựng được cánh hoa', e); return; } cho.after(S.canvas); if (!S.chay) { S.chay = true; S.last = performance.now(); requestAnimationFrame(vong); }
}
function vong(now) {
  if (!S) return; const { canvas: c, r, u } = S; if (!c.isConnected) { const { g, m } = S; S = null; g.dispose(); m.material.dispose(); r.dispose(); r.forceContextLoss(); return; } requestAnimationFrame(vong);      // vào game rồi thì trả hết bộ nhớ
  if (document.hidden) { S.last = now; return; } const w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; if (w !== S.w || h !== S.h) { S.w = w; S.h = h; r.setSize(w, h, false); u.ti.value = w / h; }
  const ruot = parseFloat(document.querySelector('#cua')?.style.getPropertyValue('--ruot')) || w * .4; u.khung.value.x = ruot / w; S.t += Math.min(.05, (now - S.last) / 1000); S.last = now; u.t.value = S.t; r.render(S.s, S.cam);
}
