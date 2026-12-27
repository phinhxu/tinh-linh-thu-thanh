// Trạng thái Cháy trên người quái (dấu 'chay' trong js/sim.js), tách riêng khỏi chảy máu: vòng lửa ba chiều thấp dưới chân, ruột lửa sáng bên trong, vài tàn lửa bay lên, mỗi nhịp trừ máu bùng nhẹ một cái.
// Mọi con quái đang cháy dùng chung ba InstancedMesh, tối đa TOI con cùng lúc, nên trăm con cháy vẫn chỉ vẽ ba lượt.
import * as THREE from 'three';
import { V, PI, TAU } from './vfx-dia-chan.js';
import { ngon, moi, xong } from './vfx-hoa-than.js';
import { lua, TAN, mTan } from './vfx-hoa-vu.js';
import { doQuai } from './vfx-xoa-so.js';
const TOI = 48, SO = 7, HAT = 3, bam = i => { const x = Math.sin(i * 127.1 + 8.7) * 43758.5453; return x - Math.floor(x); };
// một chùm lửa cao 1: ngọn chính uốn chữ S, hai ngọn con ôm hai bên
const LUA = (() => { const K = moi(); ngon(K, [[0, -.06, 0], [.05, .2, .02], [-.07, .48, 0], [.05, .76, -.02], [-.01, 1, 0]], .2, .72, { S: 14, M: 8, phinh: .3 }); ngon(K, [[.1, -.04, .03], [.19, .16, .05], [.13, .38, .03], [.21, .62, 0]], .115, .7, { S: 10, M: 7, phinh: .32 }); ngon(K, [[-.1, -.04, -.03], [-.18, .12, 0], [-.13, .3, .03], [-.2, .48, .04]], .105, .7, { S: 10, M: 7, phinh: .32 }); return xong(K); })();
const RUOT = (() => { const K = moi(); ngon(K, [[0, -.02, 0], [.03, .2, 0], [-.03, .5, 0], [.02, .85, 0]], .13, .9, { S: 10, M: 7, phinh: .3 }); for (let i = 0; i < K.U.length; i += 2) K.U[i] += 6; return xong(K); })();
export class DauChay {
  constructor(scene) { this.scene = scene; this.L = new Map(); this.o = new THREE.Object3D(); }
  dung() { const m = (g, M, n, o) => { const q = new THREE.InstancedMesh(g, M, n); q.frustumCulled = false; q.raycast = () => {}; q.renderOrder = o; q.count = 0; this.scene.add(q); return q; }, A = lua(), B = lua(); A.uniforms.lac.value = .16; B.uniforms.lac.value = .1; B.uniforms.nong.value = .95; this.G = [m(LUA, A, TOI * SO, 0), m(RUOT, B, TOI * SO, 0), m(TAN, mTan(), TOI * HAT, 9)]; }
  update(ev, t, dt) {
    for (const [i, q] of ev) { const co = !q.e.dead && q.e.dots.has('chay'); let c = this.L.get(i); if (!c) { if (!co || this.L.size >= TOI) continue; if (!this.G) this.dung(); this.L.set(i, c = { D: q.chayD ||= doQuai(q), k: 0, h: (i * .618) % 1 * 50, g: q.g }); } c.song = 1; c.k = Math.max(0, Math.min(1, c.k + (co ? dt * 4 : -dt * 2.6))); c.b = Math.max(0, (q.chayK || 0)); q.chayK = Math.max(0, (q.chayK || 0) - dt * 3.2); if (!co && c.k <= 0) this.L.delete(i); }
    for (const [i, c] of this.L) { if (!c.song) this.L.delete(i); c.song = 0; } if (!this.G) return; const [A, B, H] = this.G, o = this.o; let n = 0, m = 0; A.material.uniforms.t.value = B.material.uniforms.t.value = t;
    for (const [, c] of this.L) { const { D, g, h } = c, P = g.position, w = Math.max(.7, D.w), H0 = Math.max(1, D.h), y0 = P.y + D.c.y - D.h / 2, bung = 1 + .35 * c.b, k = c.k * (.3 + .7 * c.k);
      for (let j = 0; j < SO; j++) { const q = j / SO * TAU + h + Math.sin(t * 1.1 + j) * .14, r = w * .46, nh = .8 + .2 * Math.sin(t * (7 + 3 * bam(j)) + j * 2.1 + h), cao = Math.min(1.15, .3 + H0 * .2) * (.7 + .6 * bam(j + 3)) * nh * bung * k, be = Math.min(.75, .26 + w * .2) * (.8 + .4 * bam(j + 5)) * k; o.position.set(P.x + Math.sin(q) * r, y0 + .03, P.z + Math.cos(q) * r); o.rotation.set(0, q + Math.sin(t * 2 + j) * .5, 0); o.rotateX(-.1); o.scale.set(be, cao, be); o.updateMatrix(); A.setMatrixAt(n, o.matrix); o.scale.set(be * .8, cao * .72, be * .8); o.updateMatrix(); B.setMatrixAt(n++, o.matrix); }
      for (let j = 0; j < HAT; j++) { const u = (t * (.55 + .3 * bam(j)) + bam(j + 9) + h) % 1, q = j * 2.4 + h + u * 2.2, r = w * (.3 + .35 * bam(j + 2)) * (1 + .3 * u), s = .045 * (.7 + .7 * bam(j + 4)) * Math.sin(u * PI) ** .7 * c.k * Math.min(1.6, H0 * .6); o.position.set(P.x + Math.sin(q) * r, y0 + .2 + H0 * .7 * u, P.z + Math.cos(q) * r); o.rotation.set(t * 5 + j, j, 0); o.scale.set(s, s * 1.7, s); o.updateMatrix(); H.setMatrixAt(m++, o.matrix); } }
    A.count = B.count = n; H.count = m; for (const q of this.G) { q.visible = q.count > 0; q.instanceMatrix.needsUpdate = true; }
  }
}
