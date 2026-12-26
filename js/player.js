// Avatar do người chơi điều khiển trên bản đồ: đi, chạy, nhảy. Hình dáng lấy từ tủ đồ, không liên quan tới Unit.
import * as THREE from 'three';
import { height, WALK_W, WALK_H } from './world.js';
import { dungAvatar, voCanh } from './avatar.js';

export class Player {
  // bo: bộ đồ của avatar (js/avatar.js)
  constructor(scene, start, solids, blocks = [], bo) {
    this.blocks = blocks;
    this.solids = solids; this.pos = new THREE.Vector3(start.x, 0, start.z); this.vy = 0; this.ground = true; this.move = 0; this.phase = 0; this.face = -Math.PI / 2;
    const { root, J } = dungAvatar(bo); this.g = root; this.body = J.body; this.head = J.head; this.arms = [J.la, J.ra]; this.legs = [J.ll, J.rl]; this.lung = J.lung; this.duoi = J.duoi; this.J = J; scene.add(root);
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
    const b = Math.min(1, this.J.buoc / (air ? .5 : run ? 1.05 : .75)); this.legs[0].rotation.x = (air ? .5 : s) * b; this.legs[1].rotation.x = -this.legs[0].rotation.x; this.arms[0].rotation.x = air ? -2.4 : -s; this.arms[1].rotation.x = air ? -2.4 : s;
    this.arms[0].rotation.z = -.06; this.arms[1].rotation.z = .06; this.body.position.y = air ? 0 : Math.abs(Math.cos(this.phase)) * .1 * w + Math.sin(performance.now() / 500) * .015; this.body.rotation.x = w * (run ? .16 : .06);
    this.lung.rotation.x = .1 + w * .85 + Math.sin(this.phase * 1.7) * .1; this.duoi.rotation.x = .02 + w * .2 + Math.sin(this.phase * 1.7 + .6) * .03; if (this.J.cam) for (const a of this.arms) a.rotation.set(0, 0, 0); this.vo = (this.vo || 0) + dt * (1 + (air ? 1 : w) * 1.8); voCanh(this.J, this.vo, air ? 1 : w * .5); this.place();
  }
}
