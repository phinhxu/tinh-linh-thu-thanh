// Tia điện zigzag dùng chung, nhọn hai đầu, phình ở giữa. Lôi Quyền (js/vfx-loi-quyen.js) đang dùng.
import * as THREE from 'three';
import { V, PI, rnd, clamp, basic } from './vfx-dia-chan.js';
const CY = '#35e0ff', BL = '#1f6bff', WH = '#ffffff', LOP = [[BL, 2.5, .5], [CY, 1.45, .95], [WH, .6, 1]];
const L3 = LOP.map(([c, w, o]) => [new THREE.Color(c), w, o]);
// tia điện zigzag từ a() tới b(), vẽ lại hình răng cưa liên tục. nhanh: số nhánh con mọc dọc thân
export function tia(F, a, b, w, T, { n = 7, j = .5, nhanh = 0, phong = .35, order = 9 } = {}) {
  if (F.busy) return; const ST = 1 + nhanh, m0 = 4, Q = n * 3 * 6 + nhanh * m0 * 3 * 6, P = new Float32Array(Q * 3), C = new Float32Array(Q * 4), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 4));
  const m = new THREE.Mesh(g, basic({ vertexColors: true })); m.frustumCulled = false; m.renderOrder = order; let paths = [], tick = -1; const side = V(0, 0, 0), up = V(0, 0, 0);
  const ve = (p0, p1, k, jj) => { const d = p1.clone().sub(p0), L = d.length() || 1, eye = (F.eye || V(0, 20, 30)).clone().sub(p0); side.crossVectors(d, eye).normalize(); up.crossVectors(side, d).normalize(); return Array.from({ length: k + 1 }, (_, i) => { const t = i / k, q = p0.clone().lerp(p1, t); if (i && i < k) { const s = (i % 2 ? 1 : -1) * rnd(.45, 1) * jj * Math.min(1, L / 4 + .3); q.addScaledVector(side, s).addScaledVector(up, rnd(-.3, .3) * jj); } return q; }); };
  F.own(m, T, (o, k) => {
    const t = Math.floor(k * T / .045); if (t !== tick) { tick = t; const A = a(), B = b(), main = ve(A, B, n, j); paths = [[main, w]]; for (let i = 0; i < nhanh; i++) { const s = main[1 + (i * 2 + t) % (n - 1)], e = s.clone().addScaledVector(side, rnd(-1.3, 1.3)).add(V(rnd(-.5, .5), rnd(-.4, .7), rnd(-.5, .5))); paths.push([ve(s, e, m0, j * .45), w * .5]); } }
    const head = clamp(k / phong); let v = 0; const fade = k > .6 ? 1 - (k - .6) / .4 : 1, eye = F.eye || V(0, 20, 30), nr = V(0, 0, 0);
    for (const [c, lw, op] of L3) for (const [pts, ww] of paths) { const K = pts.length - 1; const off = pts.map((p, i) => { const d = pts[Math.min(K, i + 1)].clone().sub(pts[Math.max(0, i - 1)]); nr.crossVectors(d, eye.clone().sub(p)).normalize(); return nr.clone().multiplyScalar(ww * lw * .5 * Math.sin(Math.min(1, i / K / Math.max(.01, head)) * PI) ** 1.35); });
      for (let i = 0; i < K; i++) { const show = i / K < head ? op * fade : 0, A = pts[i], B = pts[i + 1], x = off[i], y = off[i + 1]; for (const [q, s, u] of [[A, 1, x], [A, -1, x], [B, 1, y], [A, -1, x], [B, -1, y], [B, 1, y]]) { P[v * 3] = q.x + u.x * s; P[v * 3 + 1] = q.y + u.y * s; P[v * 3 + 2] = q.z + u.z * s; C[v * 4] = c.r; C[v * 4 + 1] = c.g; C[v * 4 + 2] = c.b; C[v * 4 + 3] = show; v++; } } }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
  });
}
