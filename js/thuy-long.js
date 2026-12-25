// Thủy Long: con rồng nước của Thủy Triều cấp 5. DuongRong: đường bay đã lấy mẫu đều. thuyLong: thân dựng lại mỗi khung hình theo đường bay, đầu là một khối riêng gắn ở mũi.
import * as THREE from 'three';
import { Mat } from './mong-du.js';
import { V, PI, TAU, clamp } from './vfx-dia-chan.js';
const mix = (a, b, k) => a + (b - a) * k, em = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const DAI = 22;   // chiều dài thân
const DS = .2;

// đường bay: P là chuỗi điểm dày, truc là trục đứng mà vây lưng quay ra ngoài
export class DuongRong {
  constructor(P, truc) {
    const A = [P[0].clone()]; let du = 0; for (let i = 1; i < P.length; i++) { const d = P[i].distanceTo(P[i - 1]); let s = DS - du; while (s <= d) { A.push(P[i - 1].clone().lerp(P[i], s / d)); s += DS; } du = d - (s - DS); }
    const n = A.length; this.A = A; this.dai = (n - 1) * DS;
    this.T = A.map((_, i) => A[Math.min(n - 1, i + 2)].clone().sub(A[Math.max(0, i - 2)]).normalize());
    let U = A.map((p, i) => { const r = V(p.x - truc.x, 0, p.z - truc.z); if (r.length() > .01) r.normalize(); r.multiplyScalar(.8); r.y = .7; return r.addScaledVector(this.T[i], -r.dot(this.T[i])).normalize(); });
    for (let q = 0; q < 6; q++) U = U.map((u, i) => { const v = u.clone().add(U[Math.max(0, i - 3)]).add(U[Math.min(n - 1, i + 3)]); return v.addScaledVector(this.T[i], -v.dot(this.T[i])).normalize(); }); this.U = U;
  }
  lay(s, p, t, u) { const k = Math.max(0, Math.min(s / DS, this.A.length - 1.001)), i = Math.floor(k), f = k - i; p.lerpVectors(this.A[i], this.A[i + 1], f); t.lerpVectors(this.T[i], this.T[i + 1], f).normalize(); u.lerpVectors(this.U[i], this.U[i + 1], f).normalize(); }
}

/* ---- đầu rồng: nhìn về +z, gốc ở cổ. K.z: 0 da, 1 sừng, bờm, râu; 2 mắt; 3 răng ---- */
let dau; const DAU = () => dau ||= (() => {
  const M = new Mat(), ong = (pts, r, z, n = 14, m = 10, bep = 1) => { const C = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), o = M.n, X = V(1, 0, 0); for (let i = 0; i <= n; i++) { const t = i / n, p = C.getPointAt(t), T = C.getTangentAt(t), a = V(0, 0, 0).crossVectors(Math.abs(T.x) > .9 ? V(0, 1, 0) : X, T).normalize(), b = V(0, 0, 0).crossVectors(T, a).normalize(), R = r(t); for (let j = 0; j <= m; j++) { const g = j / m * TAU, c = Math.cos(g) * R * bep, s = Math.sin(g) * R; M.P.push(p.x + a.x * c + b.x * s, p.y + a.y * c + b.y * s, p.z + a.z * c + b.z * s); M.K.push(t, j / m, z); } } M.luoi(o, n, m); };
  const theo = L => t => { const k = t * (L.length - 1), i = Math.min(L.length - 2, Math.floor(k)); return mix(L[i], L[i + 1], em(k - i)); };
  ong([[0, -.02, -.5], [0, .08, .1], [0, .1, .6], [0, .04, 1.2], [0, .06, 1.75], [0, .02, 1.95]], theo([.46, .6, .56, .38, .33, .36, .04]), 0, 30, 16, .82);   // sọ và hàm trên
  ong([[0, -.2, -.1], [0, -.42, .5], [0, -.62, 1.1], [0, -.6, 1.6]], theo([.3, .34, .24, .2, .03]), 0, 20, 12, .55);   // hàm dưới há ra
  for (const e of [-1, 1]) {
    ong([[e * .28, .46, .15], [e * .46, .86, -.35], [e * .62, 1.12, -1.05], [e * .6, 1.5, -1.75]], t => .15 * (1 - t) ** .8 + .012, 1);   // sừng
    ong([[e * .55, 1.0, -.7], [e * .82, 1.3, -.95], [e * .95, 1.62, -1.35]], t => .085 * (1 - t) + .01, 1, 8, 7);   // nhánh sừng
    ong([[e * .24, .5, .75], [e * .4, .62, .5], [e * .52, .56, .15]], t => .12 * Math.sin((t * .9 + .08) * PI) + .02, 0, 10, 8);   // gờ mày
    ong([[e * .2, .28, 1.72], [e * .24, .4, 1.62], [e * .2, .32, 1.45]], t => .1 * Math.sin((t * .9 + .05) * PI) + .02, 0, 8, 8);   // mũi
    ong([[e * .3, .02, 1.6], [e * .85, .2, 1.35], [e * 1.25, -.05, .5], [e * 1.35, .3, -.5], [e * 1.7, .1, -1.6]], t => .055 * (1 - t) ** .7 + .012, 1, 30, 7);   // râu dài
    for (let i = 0; i < 5; i++) { const a = -.5 + i * .42, x = Math.cos(a) * e, y = Math.sin(a); ong([[x * .42, y * .42, 0], [x * .8, y * .75 + .05, -.55], [x * 1.0, y * .95 + .12, -1.15 - .15 * (i % 2)], [x * .92, y * 1.05 + .3, -1.7 - .25 * (i % 2)]], t => .15 * Math.sin((t * .9 + .1) * PI) * (1 - t * .6) + .008, 1, 14, 7, 1.5); }   // bờm
    ong([[e * .43, .35, .42], [e * .5, .37, .62]], t => .11 * Math.sin((t * .9 + .05) * PI) + .01, 2, 6, 8);   // mắt
    for (const [z, h] of [[1.7, .3], [1.3, .2], [1.0, .16]]) ong([[e * .2, -.14, z], [e * .21, -.14 - h, z + .03]], t => .065 * (1 - t) + .004, 3, 4, 6);   // răng
  }
  ong([[0, .55, .1], [0, 1.0, -.5], [0, 1.2, -1.2]], t => .16 * (1 - t) + .01, 1, 10, 8);
  return M.geo(); })();

/* ---- thân: ống n đoạn, thêm vây lưng răng cưa ---- */
const N = 120, S = 12;
const thanGeo = () => { const g = new THREE.BufferGeometry(), nv = (N + 1) * (S + 1) + (N + 1) * 2, K = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) { K.push(i / N, j / S, 0); if (i < N && j < S) { const a = i * (S + 1) + j, b = a + S + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } } const o = (N + 1) * (S + 1); for (let i = 0; i <= N; i++) { K.push(i / N, 0, 1, i / N, 1, 1); if (i < N) { const a = o + i * 2; I.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g; };

// màu do vfx-thuy-trieu.js đưa sang: nuoc(than, u, o), m: hàm đổi mã màu ra vec3
export function thuyLong(nuoc, m) {
  const da = `c = mix(${m('#0a3f9a')}, ${m('#1b86e0')}, .3 + .7*f);`, sang = `c = mix(c, ${m('#6ff0ff')}, f*.7); c = mix(c, ${m('#f4fdff')}, smoothstep(.55,1.,f)*.75); c += bong*.7;`;
  const than = new THREE.Mesh(thanGeo(), nuoc(`${da} if (K.z > .5) { c = mix(${m('#2fc4ee')}, ${m('#f4fdff')}, K.y); al = .92 - .3*K.y; } else { float vy = K.y*12., vx = K.x*62. + .5*mod(floor(vy),2.), e = length(vec2(fract(vx) - .5, fract(vy) - .5)), bung = smoothstep(.16,.1,abs(K.y - .75)); c = mix(c, ${m('#48d6f4')}, smoothstep(.36,.5,e)*.75*(1. - bung)); c = mix(c, ${m('#d8f8ff')}, bung*(.55 + .3*sin(K.x*380.))); c = mix(c, ${m('#f4fdff')}, smoothstep(.8,1., .5 + .5*sin(K.x*34. + t*16.))*.4); ${sang} al = .95; }`));
  const dau3 = new THREE.Mesh(DAU().clone(), nuoc(`${da} if (K.z > 2.5) { c = vec3(1.); } else if (K.z > 1.5) { c = ${m('#fdffd8')}; } else if (K.z > .5) { c = mix(${m('#2fc4ee')}, ${m('#f4fdff')}, .25 + .75*K.x); c = mix(c, ${m('#ffffff')}, f*.5); } else { ${sang} } al = .97;`));
  for (const x of [than, dau3]) { x.material.depthWrite = true; }
  const p = V(0, 0, 0), T = V(0, 0, 0), u = V(0, 0, 0), b = V(0, 0, 0), q = V(0, 0, 0), M4 = new THREE.Matrix4(), pos = than.geometry.attributes.position, nor = than.geometry.attributes.normal;
  // D: đường bay, h: mũi rồng đã đi bao xa, to: độ to của rồng, dai: chiều dài thân
  const dat = (D, h, to, dai = DAI) => {
    for (let i = 0; i <= N; i++) { const k = i / N, s = h - k * dai, an = clamp(s / 1.2); D.lay(Math.max(0, s), p, T, u); b.crossVectors(T, u); const r = to * an * .5 * (k < .1 ? mix(.86, 1.05, k / .1) : 1.05 * (1 - ((k - .1) / .9) ** 1.7) + .03); for (let j = 0; j <= S; j++) { const a = j / S * TAU, c = Math.cos(a), e = Math.sin(a), o = i * (S + 1) + j; q.set(0, 0, 0).addScaledVector(b, c).addScaledVector(u, e); nor.setXYZ(o, q.x, q.y, q.z); pos.setXYZ(o, p.x + q.x * r, p.y + q.y * r, p.z + q.z * r); }
      const o = (N + 1) * (S + 1) + i * 2, rang = .35 + .65 * (1 - (i % 3) / 2), cao = r + to * an * (k > .86 ? 1.0 * Math.sin((k - .86) / .14 * PI * .8 + .3) : .62 * rang * Math.min(1, k * 14) * (1 - k * .45)); q.copy(u).addScaledVector(T, -.55); pos.setXYZ(o, p.x + u.x * r * .8, p.y + u.y * r * .8, p.z + u.z * r * .8); pos.setXYZ(o + 1, p.x + q.x * cao, p.y + q.y * cao, p.z + q.z * cao); nor.setXYZ(o, b.x, b.y, b.z); nor.setXYZ(o + 1, b.x, b.y, b.z); }
    pos.needsUpdate = nor.needsUpdate = true;
    D.lay(h, p, T, u); b.crossVectors(u, T); M4.makeBasis(b, u, T); dau3.quaternion.setFromRotationMatrix(M4); dau3.position.copy(p); dau3.scale.setScalar(Math.max(.001, to * 1.12 * em(h / 2)));
  };
  return { than, dau: dau3, dat };
}
