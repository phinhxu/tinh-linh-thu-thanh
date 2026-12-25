// Nhân vật chính do người chơi điều khiển: dáng khối, có khớp tay chân.
import * as THREE from 'three';
import { BOX, lam, height, WALK_W, WALK_H } from './world.js';

export class Player {
  constructor(scene, start, solids, blocks = [], shirt = '#1fa08f') {
    this.blocks = blocks;
    this.solids = solids; this.pos = new THREE.Vector3(start.x, 0, start.z); this.vy = 0; this.ground = true; this.move = 0; this.phase = 0; this.face = -Math.PI / 2;
    const g = this.g = new THREE.Group(), b = this.body = new THREE.Group(); g.add(b); scene.add(g);
    const P = (c, x, y, z, w, h, d, parent = b) => { const m = new THREE.Mesh(BOX, lam(c)); m.position.set(x, y, z); m.scale.set(w, h, d); m.castShadow = true; parent.add(m); return m; };
    const limb = (x, y) => { const j = new THREE.Group(); j.position.set(x, y, 0); b.add(j); return j; };
    // mặt hướng về +z
    P(shirt, 0, 1.6, 0, 1.1, 1.15, .6); P('#f6f0de', 0, 1.6, .31, .3, 1.1, .02); P('#5b3d2b', 0, 1.06, 0, 1.14, .16, .64); P('#ffc94f', 0, 1.06, .33, .24, .2, .04);
    P('#e0693f', 0, 2.22, 0, 1.0, .24, .74); this.scarf = limb(.25, 2.2); this.scarf.position.z = -.36; P('#e0693f', 0, -.45, 0, .3, .95, .08, this.scarf);
    P('#8a5a35', 0, 1.68, -.45, .8, .85, .32); P('#ffc94f', 0, 1.62, -.62, .26, .2, .04);
    const head = this.head = limb(0, 2.32); P('#f2c39a', 0, .42, 0, .82, .8, .78, head);
    P('#3a2a22', 0, .84, -.03, .94, .26, .9, head); P('#3a2a22', 0, .5, -.38, .94, .66, .16, head); for (const k of [-1, 1]) { P('#3a2a22', k * .44, .56, -.1, .1, .5, .62, head); P('#241a2e', k * .19, .42, .4, .12, .2, .03, head); }
    P('#3a2a22', -.2, .72, .38, .4, .16, .12, head); P('#c4704f', 0, .2, .4, .2, .05, .03, head);
    this.arms = [-1, 1].map(k => { const j = limb(k * .78, 2.1); P(shirt, 0, -.3, 0, .42, .72, .5, j); P('#f2c39a', 0, -.84, 0, .38, .4, .44, j); return j; });
    this.legs = [-1, 1].map(k => { const j = limb(k * .29, 1.02); P('#2f3a63', 0, -.34, 0, .48, .72, .54, j); P('#5b3d2b', 0, -.84, .05, .5, .32, .66, j); return j; });
    this.place();
  }
  // mặt đứng ngay dưới chân: đất, hoặc mặt bục thấp hơn chân
  san(x, z, y) { let h = height(x, z); for (const o of this.blocks) if (o.h > h && y > o.h - .5 && Math.abs(x - o.x) < o.w / 2 + .3 && Math.abs(z - o.z) < o.d / 2 + .3) h = o.h; return h; }
  place() { this.g.position.copy(this.pos); this.g.rotation.y = this.face; }
  jump() { if (this.ground) { this.vy = 17; this.ground = false; return true; } }
  // ix, iz: hướng di chuyển trong thế giới, độ dài tối đa 1
  update(dt, ix, iz, run) {
    const p = this.pos, len = Math.min(1, Math.hypot(ix, iz)), sp = (run ? 19 : 11) * len; this.move += (sp - this.move) * Math.min(1, dt * 12);
    if (len > .05) {
      p.x += ix * sp / len * dt; p.z += iz * sp / len * dt;
      let d = Math.atan2(ix, iz) - this.face; d = Math.atan2(Math.sin(d), Math.cos(d)); this.face += d * Math.min(1, dt * 12);
    }
    for (const o of this.solids) { const dx = p.x - o.x, dz = p.z - o.z, r = o.r + .6, d = Math.hypot(dx, dz); if (d < r) { const k = d > .001 ? r / d : 1; p.x = o.x + (dx || r) * k; p.z = o.z + dz * k; } }
    for (const o of this.blocks) { if (p.y > o.h - .5) continue; const dx = p.x - o.x, dz = p.z - o.z, mx = o.w / 2 + .6 - Math.abs(dx), mz = o.d / 2 + .6 - Math.abs(dz); if (mx > 0 && mz > 0) { if (mx < mz) p.x += (dx < 0 ? -1 : 1) * mx; else p.z += (dz < 0 ? -1 : 1) * mz; } }
    p.x = Math.max(-WALK_W, Math.min(WALK_W, p.x)); p.z = Math.max(-WALK_H, Math.min(WALK_H, p.z));
    const h = this.san(p.x, p.z, p.y); this.vy -= 36 * dt; p.y += this.vy * dt; if (p.y <= h || this.ground && this.vy < 0 && p.y - h < .7) { p.y = h; this.vy = 0; this.ground = true; } else if (this.vy < -3) this.ground = false;
    this.anim(dt, run);
  }
  // bạn chơi ở máy khác: đi mượt tới vị trí vừa nhận
  net([x, y, z, f, m]) { this.to = { x, y, z, f, m }; if (!this.seen) { this.seen = 1; this.pos.set(x, y, z); this.face = f; } }
  follow(dt) { const t = this.to; if (!t) return; const k = Math.min(1, dt * 11), p = this.pos; p.x += (t.x - p.x) * k; p.y += (t.y - p.y) * k; p.z += (t.z - p.z) * k; let d = t.f - this.face; d = Math.atan2(Math.sin(d), Math.cos(d)); this.face += d * k; this.move += (t.m - this.move) * k; this.ground = t.y < this.san(t.x, t.z, t.y) + .3; this.anim(dt, t.m > 14); }
  anim(dt, run) {
    this.phase += dt * (3 + this.move * .75); const w = Math.min(1, this.move / 9), s = Math.sin(this.phase) * w * (run ? 1.05 : .75), air = !this.ground;
    this.legs[0].rotation.x = air ? .5 : s; this.legs[1].rotation.x = air ? -.5 : -s; this.arms[0].rotation.x = air ? -2.4 : -s; this.arms[1].rotation.x = air ? -2.4 : s;
    this.arms[0].rotation.z = -.06; this.arms[1].rotation.z = .06; this.body.position.y = air ? 0 : Math.abs(Math.cos(this.phase)) * .1 * w + Math.sin(performance.now() / 500) * .015; this.body.rotation.x = w * (run ? .16 : .06);
    this.scarf.rotation.x = .15 + w * 1.1 + Math.sin(this.phase * 1.7) * .12; this.place();
  }
}
