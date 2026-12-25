// Hiệu ứng chiêu. Mỗi nhân vật có một mục riêng trong CAST (theo số thứ tự).
import { DUOI } from './duoi.js';
import * as THREE from 'three';
import { BOX, lam } from './world.js';
import { mongAnh, acMong, giamCam } from './vfx-ac-mong.js';
import { kinhQuang, phanXa, vanTuong } from './vfx-kinh.js';
import { mongDiep, vanDiep } from './vfx-da-diep.js';
import { bangTien, tuyetVu } from './vfx-tuyet-son.js';
import { saTien, thienSa } from './vfx-bao-cat.js';
import { lienHoan, bachLiet } from './vfx-dau-than.js';
import { thuyPhien, vanBot } from './vfx-thuy-phien.js';
import { mongQuang, mienCa, nguGat } from './vfx-mong-quang.js';
import { tienQuang, bocPha } from './vfx-bui-tien.js';
import { thucVu, tieuTan } from './vfx-bien-suong.js';
import { mocLinh, vanMoc } from './vfx-moc-linh.js';
import { khucNhac } from './vfx-huyen-am.js';
import { thuyLuu, haiUyen, songThan } from './vfx-thuy-trieu.js';
import { hacQuang, vanThu } from './vfx-lang-thinh.js';
import { denPhuQuy, niuChan } from './vfx-den.js';
import { phongNhan, phongLuan } from './vfx-gio.js';
import { muaRoi, daiVuChau } from './vfx-mua.js';
import { vungTa, nenTa } from './vfx-luc-si.js';
import { loiKich, bachLoi } from './vfx-loi-quyen.js';
import { damDat, cotDa } from './vfx-khong-lo.js';
import { kiemSongXa, ultSongXa } from './vfx-song-xa.js';
import { tiaDien, ultEldon, xungLen } from './vfx-eldon.js';
import { banCungThu, ultCungThu } from './vfx-cung-thu.js';
import { chemThanAnh, ultThanAnh } from './vfx-than-anh.js';
import { danhDiaChan, ultDiaChan } from './vfx-dia-chan.js';
import { ultDiaTich } from './vfx-dia-tich.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a);
const tri = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.5, 0, 0, .5, 1, 0, .7, 0, 0, -.5, 1, 0, .7, 1, 0, -.9], 3)); return g; })();
const GEO = {
  box: BOX, ball: new THREE.SphereGeometry(1, 14, 10), cone: new THREE.ConeGeometry(1, 1, 5).translate(0, .5, 0), octa: new THREE.OctahedronGeometry(1),
  disc: new THREE.CircleGeometry(1, 40).rotateX(-PI / 2), ring: new THREE.RingGeometry(.86, 1, 48).rotateX(-PI / 2), hoop: new THREE.TorusGeometry(1, .07, 6, 36),
  arc: new THREE.RingGeometry(.62, 1, 24, 1, 0, PI * .9), cyl: new THREE.CylinderGeometry(1, 1, 1, 18, 1, true).translate(0, .5, 0), wind: new THREE.RingGeometry(.52, 1, 28, 1, PI * .12, PI * .76), funnel: new THREE.CylinderGeometry(1.12, .86, 1, 20, 1, true, 0, PI * 1.55), fan: new THREE.CircleGeometry(1, 18, PI * .14, PI * .72), rim: new THREE.RingGeometry(.8, 1, 18, 1, PI * .14, PI * .72), wing: tri, hex: new THREE.CircleGeometry(1, 6),
};
const ease = k => 1 - (1 - k) ** 3, hump = k => Math.sin(k * PI);

let dotTex; const dot = () => { if (dotTex) return dotTex; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.5, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return dotTex = new THREE.CanvasTexture(c); };

export class Vfx {
  constructor(scene) { this.scene = scene; this.list = []; this.later = []; }
  get busy() { return this.list.length > (this.big ? 620 : 380); }
  // mảnh vụn dùng vật liệu chung, rẻ
  burst(p, color, n = 8, pow = 3) {
    if (this.busy) return;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(BOX, lam(color)), s = rnd(.25, .5), a = rnd(0, 6.3), v = [Math.cos(a) * pow * 1.7 * Math.random(), 4 + Math.random() * pow * 1.5, Math.sin(a) * pow * 1.7 * Math.random()];
      m.scale.setScalar(s); m.position.copy(p); this.scene.add(m);
      this.list.push({ m, t: 0, T: .6, f: (k, dt) => { v[1] -= 18 * dt; m.position.x += v[0] * dt; m.position.y = Math.max(.1, m.position.y + v[1] * dt); m.position.z += v[2] * dt; m.scale.setScalar(s * (1 - k)); } });
    }
  }
  // vật vừa tạo nằm lọt trong thân bục đá (nhân vật đứng trên bục mà hiệu ứng tính từ mặt đất) thì gắn vào nhóm nâng lên đúng mặt bục
  gan(m, p = m.position) { const h = this.cao?.(p.x, p.z) || 0; if (h && p.y < h - .05) { const g = (this.nang ||= {})[h] ||= new THREE.Group(); g.position.y = h; if (g.parent !== this.scene) this.scene.add(g); g.add(m); } else this.scene.add(m); }
  // khối phát sáng: init(m) đặt ban đầu, f(m, k, dt) cập nhật theo k từ 0 tới 1
  add(geo, color, T, init, f, op = .85, end) {
    if (this.busy) { end?.(); return; }
    const m = new THREE.Mesh(GEO[geo], new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, side: 2 })); init(m); f(m, 0, 0); this.gan(m);
    this.list.push({ m, own: true, t: 0, T, f: (k, dt) => f(m, k, dt), end }); f(m, 0, 0);
  }
  clear() { for (const o of this.list) { o.m.removeFromParent(); if (o.own) o.m.material.dispose(); } this.list = []; this.later = []; }
  wait(t, fn) { this.later.push({ t, fn }); }
  update(dt) {
    // hiệu ứng có thể sinh thêm hiệu ứng con khi đang chạy, nên tách danh sách cũ ra trước
    const wait = this.later, cur = this.list; this.later = []; const next = wait.filter(o => (o.t -= dt) > 0 || (o.fn(), false)); this.later.push(...next);
    this.list = []; const keep = cur.filter(o => { o.t += dt; const k = Math.min(1, o.t / o.T); o.f(k, dt); if (k < 1) return true; o.m.removeFromParent(); if (o.own) o.m.material.dispose(); if (o.end) this.wait(0, o.end); return false; }); this.list = keep.concat(this.list);
  }

  // một vật thể tự dựng: f(m, k, dt), tự dọn hình và vật liệu
  own(m, T, f, p) { f(m, 0, 0); this.gan(m, p?.()); this.list.push({ m, own: true, t: 0, T, f: (k, dt) => f(m, k, dt), end: () => m.geometry.dispose() }); }
  lines(c, r, color, T) {             // vòng phép: hai vòng mảnh và sao tám cánh
    const P = [], bar = (x0, z0, x1, z1, w) => { const l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l * w, nz = (x1 - x0) / l * w; P.push(x0 + nx, 0, z0 + nz, x0 - nx, 0, z0 - nz, x1 + nx, 0, z1 + nz, x0 - nx, 0, z0 - nz, x1 - nx, 0, z1 - nz, x1 + nx, 0, z1 + nz); }, at = (t, q) => [Math.cos(t) * q, Math.sin(t) * q];
    for (const [q, w] of [[1, .16], [.94, .05], [.36, .08]]) for (let i = 0; i < 64; i++) bar(...at(i / 64 * 6.2832, r * q), ...at((i + 1) / 64 * 6.2832, r * q), w); for (let i = 0; i < 8; i++) bar(...at(i * .7854, r * .94), ...at((i + 3) * .7854, r * .94), .07);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); this.own(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, side: 2, depthWrite: false, ...DUOI })), T, (m, k) => { m.position.set(c.x, c.y + .06, c.z); m.scale.setScalar(Math.max(.01, ease(Math.min(1, k * 5)))); m.rotation.y = k * 1.4; m.material.opacity = Math.min(1, (1 - k) * 5); });
  }
  spray(c, n, color) {                // tia bắn li ti, dùng một đám điểm cho nhẹ
    const v = Array.from({ length: n }, () => { const a = rnd(0, 6.3), s = rnd(4, 24); return [Math.cos(a) * s, rnd(16, 40), Math.sin(a) * s]; }), P = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ color, size: .75, map: dot(), transparent: true, depthWrite: false })); m.frustumCulled = false; this.own(m, 1.1, (o, k) => { const t = k * 1.1; v.forEach((q, i) => P.set([c.x + q[0] * t, Math.max(.1, 1.5 + q[1] * t - 33 * t * t), c.z + q[2] * t], i * 3)); g.attributes.position.needsUpdate = true; o.material.opacity = 1 - k * k; });
  }
  rainbow(c, r, to) {                 // cầu vồng mềm, mờ dần ở hai chân
    ['#ff6b7d', '#ffab5c', '#ffe26b', '#7fe39a', '#6cc4ff', '#a58bff'].forEach((col, i) => { const q = r - i * .95, g = new THREE.RingGeometry(q - .5, q + .5, 48, 1, 0, PI), p = g.attributes.position, C = [], k = new THREE.Color(col); for (let j = 0; j < p.count; j++) C.push(k.r, k.g, k.b, Math.min(1, p.getY(j) / r * 1.3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4));
      this.own(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: 2, depthWrite: false })), 2.4, (m, k2) => { m.position.set(c.x, 0, c.z); m.rotation.y = Math.atan2(to.x, to.z); m.material.opacity = .75 * Math.min(1, k2 * 5) * Math.min(1, (1 - k2) * 3); }); });
  }
  brolly(x, z, color) {               // ô xanh thả nhẹ từ trên cao
    const f = (m, k) => { const y = 13 * (1 - ease(k)) + 2.4; return [x + Math.sin(k * 7) * .8, y, z, Math.sin(k * 7) * .2, Math.min(1, (1 - k) * 4)]; };
    this.add('cone', color, 1.4, () => {}, (m, k) => { const [a, b, d, t, o] = f(m, k); m.position.set(a, b, d); m.scale.set(1.9, .95, 1.9); m.rotation.set(0, k * 3, t); m.material.opacity = o; }, 1);
    this.add('box', '#5b3d2b', 1.4, () => {}, (m, k) => { const [a, b, d, t, o] = f(m, k); m.position.set(a, b - .5, d); m.scale.set(.1, 2.2, .1); m.rotation.z = t; m.material.opacity = o; }, 1);
  }

  /* ---- khối dựng sẵn ---- */
  shoot(a, b, color, { geo = 'ball', s = .4, sy = s, sz = s, T = .2, arc = 0, spin = 0, trail = 0, end } = {}) {
    const last = a.clone(); let tt = 0;
    this.add(geo, color, T, m => { m.scale.set(s, sy, sz); m.position.copy(a); m.lookAt(b); }, (m, k, dt) => {
      m.position.lerpVectors(a, b, k); m.position.y += hump(k) * arc; if (spin) m.rotation.z += spin * dt; if (trail && (tt += dt) > .025) { tt = 0; const q = m.position.clone(); this.add('ball', color, .3, o => o.position.copy(q), (o, j) => { o.scale.setScalar(trail * (1 - j)); o.material.opacity = .5 * (1 - j); }); } last.copy(m.position);
    }, 1, end);
  }
  // dải nước uốn lượn: điểm đầu chạy theo path(k), phía sau để lại vệt mềm thon dần
  ribbon(T, w, color, life, path, op = .9, n = 16, nhon) {
    if (this.busy) return; const geo = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * 6), C = new Float32Array((n + 1) * 8), I = [], c = new THREE.Color(color), eye = this.eye || V(0, 30, 30); for (let i = 0; i < n; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 4)); geo.setIndex(I); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: 2, opacity: op })); m.frustumCulled = false; this.scene.add(m); const TT = T + life, side = V(0, 0, 0);
    const f = k => { const pts = []; for (let i = 0; i <= n; i++) pts.push(path(Math.max(0, Math.min(1, (k * TT - i / n * life) / T)))); for (let i = 0; i <= n; i++) { const q = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], j = i / n; side.copy(a).sub(b).cross(eye.clone().sub(q)); if (side.lengthSq() > 1e-6) side.normalize(); side.multiplyScalar(w / 2 * (nhon ? Math.sin(Math.PI * j ** .6) : 1 - j * j)); P.set([q.x + side.x, q.y + side.y, q.z + side.z, q.x - side.x, q.y - side.y, q.z - side.z], i * 6); const o = (1 - j) * .95; C.set([c.r, c.g, c.b, o, c.r, c.g, c.b, o], i * 8); } geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; };
    f(0); this.list.push({ m, own: true, t: 0, T: TT, f, end: () => geo.dispose() });
  }
  beam(a, b, color, w = .25, T = .25, op = .85) { this.add('box', color, T, m => { m.position.copy(a).add(b).multiplyScalar(.5); m.lookAt(b); }, (m, k) => { m.material.opacity = op * (1 - k); m.scale.set(w * (1 - k * .7), w * (1 - k * .7), a.distanceTo(b)); }, op); }
  bolt(a, b, color, w = .2, n = 6, j = .8) { let p = a; for (let i = 1; i <= n; i++) { const q = a.clone().lerp(b, i / n); if (i < n) q.add(V(rnd(-j, j), rnd(-j, j), rnd(-j, j))); this.beam(p, q, color, w, .28); p = q; } }
  ring(p, r, color, T = .5, geo = 'ring', op = .8) { this.add(geo, color, T, m => { m.position.set(p.x, .22 + Math.random() * .04, p.z); Object.assign(m.material, DUOI); }, (m, k) => { m.scale.setScalar(r * (.15 + .85 * ease(k))); m.material.opacity = op * (1 - k); }, op); }
  dome(p, r, color, T = .6, op = .4) { this.add('ball', color, T, m => m.position.set(p.x, .3, p.z), (m, k) => { m.scale.setScalar(r * (.2 + .8 * ease(k))); m.material.opacity = op * (1 - k); }, op); }
  spikes(p, r, color, n = 7, h = 2.6, T = .7, w = .45) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random(), d = i ? r * rnd(.35, .85) : 0, H = h * rnd(.6, 1.1); this.add('cone', color, T, m => { m.position.set(p.x + Math.cos(a) * d, 0, p.z + Math.sin(a) * d); m.rotation.set(Math.sin(a) * .35, a, -Math.cos(a) * .35); }, (m, k) => { m.scale.set(w, Math.max(.01, H * (k < .25 ? ease(k * 4) : 1 - (k - .25) / .75)), w); }, .95); } }
  fall(p, r, color, { n = 14, geo = 'box', s = [.09, .9, .09], h = 7, T = .5, spin = 0, op = .9 } = {}) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), d = r * Math.sqrt(Math.random()), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, D = rnd(0, .35); this.add(geo, color, T + D, m => { m.scale.set(...s); m.visible = false; }, (m, k, dt) => { const j = Math.max(0, (k * (T + D) - D) / T); m.visible = j > 0; m.position.set(x, h * (1 - j) + .2, z); if (spin) { m.rotation.x += spin * dt; m.rotation.y += spin * dt; } }, op); } }
  rise(p, r, color, { n = 10, geo = 'octa', s = .22, h = 4, T = 1, spin = 4, op = .9 } = {}) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), d = r * Math.sqrt(Math.random()), S = s * rnd(.6, 1.3), TT = T * rnd(.7, 1.2); this.add(geo, color, TT, m => m.position.set(p.x + Math.cos(a) * d, .3, p.z + Math.sin(a) * d), (m, k, dt) => { m.position.y = .3 + h * k; m.position.x += Math.sin(k * 9 + a) * dt; m.rotation.y += spin * dt; m.rotation.x += spin * .6 * dt; m.scale.setScalar(S * Math.min(1, k * 6)); m.material.opacity = op * (1 - k * k); }, op); } }
  puff(p, r, color, n = 8, T = 1, op = .4) { for (let i = 0; i < n; i++) { const a = i / n * 6.283, d = r * rnd(.1, .8), S = r * rnd(.3, .5); this.add('ball', color, T * rnd(.8, 1.2), m => m.position.set(p.x + Math.cos(a) * d, rnd(.4, 1.4), p.z + Math.sin(a) * d), (m, k, dt) => { m.position.y += dt * .7; m.scale.setScalar(S * (.4 + .6 * ease(k))); m.material.opacity = op * hump(Math.min(1, k + .2)); }, op); } }
  twist(p, r, color, { h = 6, n = 7, T = .9, dir = 1, wide = 1 } = {}) { for (let i = 0; i < n; i++) { const y = i / n * h, R = r * (.25 + .75 * (wide ? i / n : 1 - i / n)); this.add('hoop', color, T, m => { m.rotation.x = PI / 2; m.position.set(p.x, y + .3, p.z); }, (m, k) => { const a = k * 14 * dir + i; m.position.x = p.x + Math.cos(a) * .35; m.position.z = p.z + Math.sin(a) * .35; m.scale.set(R, R, 3); m.material.opacity = .7 * hump(Math.min(1, k + .08)); }); } }
  slash(p, color, s = 2.4, rz = 0, T = .3) { this.add('arc', color, T, m => { m.position.set(p.x, p.y + .3, p.z); m.lookAt(this.eye); m.rotateZ(rz); }, (m, k, dt) => { m.scale.setScalar(s * (.6 + .5 * ease(k))); m.rotateZ(-9 * dt); m.material.opacity = 1 - k; }, 1); }
  suck(p, r, color, n = 14, T = .6) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), y = rnd(.3, 3.4), S = rnd(.15, .4); this.add('box', color, T * rnd(.7, 1), m => m.scale.setScalar(S), (m, k) => { const d = r * 1.2 * (1 - k), q = a + k * 5; m.position.set(p.x + Math.cos(q) * d, y + (1.6 - y) * k, p.z + Math.sin(q) * d); m.scale.setScalar(S * (1 - k * .7)); }, .95); } }
  pillar(p, r, color, h = 14, T = .5, op = .6) { this.add('cyl', color, T, m => m.position.set(p.x, .1, p.z), (m, k) => { m.scale.set(r * (1 - k * .8), h, r * (1 - k * .8)); m.material.opacity = op * (1 - k); }, op); }
  fist(a, b, color, s, T = .16) { for (const [x, y, z, w, h, d] of [[0, 0, 0, 1, 1, 1], [0, -.62, .2, .5, .35, .7]]) this.add('box', color, T + .14, m => { m.position.copy(a); m.lookAt(b); }, (m, k) => { const j = Math.min(1, k * (T + .14) / T); m.position.lerpVectors(a, b, ease(j)); m.translateX(x * s); m.translateY(y * s); m.scale.set(w * s, h * s, d * s * 1.2); m.material.opacity = k > .6 ? (1 - k) * 2.5 : 1; m.position.addScaledVector(m.getWorldDirection(V(0, 0, 0)), z * s); }, 1); }
  along(a, b, n, gap, fn) { for (let i = 0; i < n; i++) this.wait(i * gap, () => fn(a.clone().lerp(b, (i + 1) / n), i)); }
  note(p, color, h = 3.4) { const x = p.x + rnd(-1.6, 1.6), z = p.z + rnd(-1.6, 1.6); for (const [g, dx, dy, w, H] of [['ball', 0, 0, .26, .2], ['box', .22, .5, .08, 1], ['box', .42, .92, .4, .16]]) this.add(g, color, 1.3, m => m.scale.set(w, H, g === 'ball' ? .2 : .08), (m, k) => { m.position.set(x + dx + Math.sin(k * 7) * .3, 1 + h * k + dy, z); m.material.opacity = 1 - k * k; }, 1); }

  /* ---- gọi chiêu ---- */
  cast(u, a, to, eye) {
    this.eye = eye; const fn = CAST[u.id], c = u.d.color, b = to[0], r = u.d.r || 2;
    if (this.list.length > 190) { u.d.kind === 'line' ? this.beam(a, b, c, .7) : u.d.kind === 'splash' ? this.ring(b, r, c, .35, 'disc', .5) : this.beam(a, b, c, .2); return; }
    fn?.(this, a, b, c, r, to, u);
  }
  ult(id, o, eye) { this.eye = eye; this.big = true; ULTFX[id]?.(this, o); this.wait(3.5, () => { this.big = false; }); }
  cotDa(o) { cotDa(this, o); }
  phongLuan(o) { phongLuan(this, o); }
  songThan(o) { songThan(this, o); }
  niuChan(o) { niuChan(this, o); }
  phanXa(o) { phanXa(this, o); }
  nguGat(o) { nguGat(this, o); }
  giamCam(o) { giamCam(this, o); }
  xung(p) { xungLen(this, p); }
  thunder(p) { const t = V(p.x, .2, p.z); this.bolt(V(p.x + rnd(-2, 2), 16, p.z), t, '#fff6a8', .7, 7, 1.6); this.bolt(V(p.x, 16, p.z), t, '#ffffff', .3, 7, 1); this.ring(p, 3.4, '#fff6a8', .4); this.burst(t, '#cfe4ff', 6, 6); }
  // nhân vật hỗ trợ: nhịp hào quang định kỳ và tia nối tới đồng đội được tăng sức
  pulse(u, a, allies) { const f = AURA[u.id]; if (!f || this.list.length > 190) return; if (u.id === 16) return khucNhac(this, u); const p = V(u.x, .3, u.z); this.ring(p, u.d.range, u.d.color, 1, 'ring', .55); f(this, p, u.d.color, a); for (const t of allies) this.shoot(a, t, u.d.color, { s: .28, T: .45, arc: 1.6, trail: .22, end: () => this.rise(V(t.x, 0, t.z), 1, u.d.color, { n: 5, s: .18, h: 3, T: .8 }) }); }
}

const CAST = {
  1: (F, a, b, c, r, to, u) => phongNhan(F, a, b, u),
  2: (F, a, b) => chemThanAnh(F, a, b),
  3: (F, a, b, c, r, to, u) => thuyLuu(F, a, b, u, to),
  4: (F, a, b, c, r, to, u) => muaRoi(F, a, b, r, u),
  5: (F, a, b, c, r, to, u) => mocLinh(F, a, b, u, to[0]),
  6: (F, a, b, c, r, to, u) => hacQuang(F, a, b, u, to),
  8: (F, a, b, c, r) => { F.ring(b, r, c, 1.2, 'disc', .5); F.add('ring', '#ffe9a8', 1.3, m => m.position.set(b.x, .3, b.z), (m, k) => { m.scale.setScalar(r * Math.min(1, k * 5)); m.material.opacity = 1 - k * k; }, 1); for (let i = 0; i < 12; i++) F.add('box', '#ffe9a8', 1.3, m => { const q = i / 12 * 6.283; m.position.set(b.x + Math.cos(q) * r * .82, .32, b.z + Math.sin(q) * r * .82); m.rotation.y = -q; }, (m, k) => { m.scale.set(i % 3 ? .5 : 1, .06, .16); m.material.opacity = 1 - k * k; }, 1); for (const [l, w, v] of [[.75, .22, 9], [.5, .34, 1.6]]) F.add('box', '#ffffff', 1.3, m => m.scale.set(l * r, .08, w), (m, k) => { const q = -k * v; m.rotation.y = -q; m.position.set(b.x + Math.cos(q) * l * r / 2, .4, b.z + Math.sin(q) * l * r / 2); m.material.opacity = 1 - k * k; }, 1); F.twist(b, r * .7, c, { h: 3, n: 4, T: 1.1, dir: -1 }); },
  9: (F, a, b, c, r, to, u) => vungTa(F, a, b, r, u),
  10: (F, a, b, c, r, to, u) => thucVu(F, a, b, u, to[0]),
  11: (F, a, b, c, r, to, u) => loiKich(F, a, b, to, u),
  12: (F, a, b, c) => { F.shoot(a, b, '#ffffff', { geo: 'box', s: .8, sy: .5, sz: 1.2, T: .18, spin: 14, end: () => { for (let i = 0; i < 18; i++) { const x = (i % 3 - 1) * .8, y = Math.floor(i / 6) * .85 + .5, z = (Math.floor(i / 3) % 2 - .5) * .9; F.add('box', i % 2 ? '#ffffff' : c, rnd(.4, .9), m => m.position.set(b.x + x, y, b.z + z), (m, k) => { m.scale.setScalar(.72 * (1 - k)); m.position.y = y + k * 1.6; }, .9); } } }); },
  14: (F, a, b, c, r, to, u) => lienHoan(F, a, b, u, to[0]),
  15: (F, a, b, c, r, to, u) => mongQuang(F, a, b, u, to[0]),
  17: (F, a, b, c, r, to, u) => tienQuang(F, a, b, u, to[0]),
  18: (F, a, b, c, r, to, u) => kinhQuang(F, a, b, u, to[0]),
  19: (F, a, b, c, r) => { for (let i = 0; i < 4; i++) F.wait(i * .09, () => F.add('ring', i % 2 ? '#ffffff' : c, .55, m => m.position.set(b.x, .3, b.z), (m, k) => { m.scale.setScalar(r * (1 - ease(k)) + .1); m.rotation.y += .1; m.material.opacity = .9 * Math.min(1, k * 4); })); F.twist(b, r * .8, c, { h: 4, n: 5, T: .8, dir: -1, wide: 0 }); F.suck(b, r, '#e8d8ff', 8, .6); },
  20: (F, a, b, c, r, to, u) => mongDiep(F, a, b, u, to[0]),
  22: (F, a, b, c, r, to, u) => damDat(F, a, b, r, u),
  23: (F, a, b, c) => { F.beam(a, b, c, 1.7, .5, .5); F.beam(a, b, '#ffffff', .7, .45, 1); F.along(a, b, 6, .025, p => F.add('hoop', '#ffd6ff', .5, m => { m.position.copy(p); m.lookAt(b.clone().add(V(0, .001, 0))); }, (m, k) => { m.scale.setScalar(.7 + 1.3 * ease(k)); m.material.opacity = 1 - k; }, 1)); },
  24: (F, a, b) => banCungThu(F, a, b),
  25: (F, a, b, c, r, to, u) => thuyPhien(F, a, b, u, to[0]),
  26: (F, a, b, c, r, to, u) => bangTien(F, a, b, u, to[0]),
  27: (F, a, b, c) => F.along(a, b, 7, .045, (p, i) => { for (const s of [1, .6]) F.add('hoop', s === 1 ? c : '#ffffff', .4, m => { m.position.copy(p); m.lookAt(b.clone().add(V(0, .001, 0))); }, (m, k) => { m.scale.setScalar(s * (.8 + i * .16) * (.6 + .7 * k)); m.material.opacity = 1 - k; }, 1); }),
  28: (F, a, b, c, r, to, u) => tiaDien(F, a, b, r, to, u),
  29: (F, a, b, c, r, to, u) => mongAnh(F, a, b, r, u, to[0].y > 3),
  30: (F, a, b, c, r, to, u) => saTien(F, a, b, u, to[0]),
  31: (F, a, b, c, r) => { F.shoot(a, V(b.x, 5.5, b.z), '#1a0c30', { s: .9, T: .25, end: () => { F.add('ball', '#12071f', .5, () => {}, (m, k) => { m.position.set(b.x, 5.5 * (1 - k * k) + .4, b.z); m.scale.setScalar(1.1 + k * .5); }, .95, () => { F.dome(b, r, '#1a0c30', .8, .75); F.ring(b, r, c, .8); F.spikes(b, r, '#2b1450', 9, 4, .9, .4); F.rise(b, r * .8, c, { n: 10, s: .22, h: 4.5 }); }); F.add('arc', '#cbb8ff', .55, m => m.position.set(b.x, 6.8, b.z), (m, k) => { m.lookAt(F.eye); m.scale.setScalar(1.8); m.material.opacity = 1 - k; }, 1); } }); },
  32: (F, a, b, c, r, to) => { F.add('ball', '#fff3b0', .5, m => m.position.set(a.x, a.y + 3.6, a.z), (m, k) => { m.scale.setScalar(1.1 * hump(Math.min(1, k + .1))); }, 1); const s = V(a.x, a.y + 3.6, a.z); let p = s; to.forEach((t, i) => { const q = p; F.wait(i * .045, () => { F.beam(q, t, c, .5, .35); F.beam(q, t, '#ffffff', .18, .35); F.pillar(t, 1, c, 13, .55, .6); F.ring(t, 1.7, '#fff3b0', .45); F.rise(t, .8, '#fff3b0', { n: 3, s: .16, h: 2.6, T: .6 }); }); p = t; }); },
  33: (F, a, b, c, r, to, u) => kiemSongXa(F, a, b, u.ben || 1),
  34: (F, a, b, c, r) => danhDiaChan(F, a, b, r),
  35: (F, a, b, c, r) => { const p = V(b.x, 1.7, b.z); F.shoot(a, p, '#12051f', { s: .45, T: .2, end: () => { F.add('ball', '#0a0312', .9, m => m.position.copy(p), (m, k) => m.scale.setScalar(1.7 * (k < .75 ? ease(k / .75) : (1 - k) * 4)), 1); for (const [q, w] of [[.35, 2.6], [-.3, 3.3]]) F.add('hoop', c, .95, m => { m.position.copy(p); m.rotation.set(PI / 2 + q, 0, 0); }, (m, k) => { m.rotation.z += .3; m.scale.setScalar(w * (1 - k * .6)); m.material.opacity = 1 - k * k; }, 1); F.suck(p, r * 1.1, '#d9a8ff', 18, .8); F.wait(.75, () => { F.ring(b, r, '#ffffff', .35); F.dome(b, r, c, .4, .5); }); } }); },
};
const AURA = {
  7: () => {}, // HoaChuc trong vfx-bach-hoa.js
  13: (F, p) => { // đom đóm lượn vòng quanh đèn rồi tụ lại thành vàng
    for (let i = 0; i < 9; i++) { const o = i / 9 * 6.283, r0 = 1.6 + i % 3 * .7, h = 1.2 + i % 4 * .8, top = V(p.x, 5.2, p.z); F.add('ball', i % 3 ? '#ffe07a' : '#d8ff9a', 1.7, () => {}, (m, k) => { const q = Math.max(0, (k - .6) / .4), a = o + k * 5, r = r0 * Math.min(1, k * 4); m.position.set(p.x + Math.cos(a) * r, h + Math.sin(k * 9 + i) * .4, p.z + Math.sin(a) * r).lerp(top, ease(q)); m.scale.setScalar(.15 * (1 + Math.sin(k * 30 + i) * .35) * Math.min(1, (1 - k) * 9)); }, .95); }
    F.wait(1.6, () => { F.add('ball', '#fff3b8', .35, m => m.position.set(p.x, 5.2, p.z), (m, k) => { m.scale.setScalar(.3 + k * .9); m.material.opacity = 1 - k; }); F.rise(V(p.x, 0, p.z), .8, '#ffc22e', { n: 4, geo: 'hex', s: .4, h: 5.6, T: .7, spin: 9 }); }); },
  16: () => {}, // khucNhac trong vfx-huyen-am.js
  21: () => {}, // tiecNgot trong vfx-flan.js, battle.js gọi đầu mỗi đợt quái
  36: (F, p, c, a) => { F.pillar(p, 1.8, '#fff3c4', 12, 1.1, .4); F.add('hoop', '#ffd75e', 1.4, m => { m.rotation.x = PI / 2; }, (m, k) => { m.position.set(a.x, a.y + 2.4 + k * .4, a.z); m.scale.setScalar(1.3 * Math.min(1, k * 5)); m.material.opacity = 1 - k * k; }, 1); F.rise(p, 2.6, c, { n: 9, s: .22, h: 5, T: 1.4 }); F.rise(p, 2.2, '#ffe9a8', { n: 7, s: .18, h: 5, T: 1.4 }); },
};
// Tuyệt chiêu: o = { a: vị trí tung chiêu, c: tâm, foes, allies, W: nửa chiều rộng sân, dome: bán kính phủ sân }
const some = l => l.slice(0, 14);
const ULTFX = {
  2: (F, o) => ultThanAnh(F, o),
  3: (F, o) => haiUyen(F, o),
  6: (F, o) => vanThu(F, o),
  8: (F, { c, dome, foes }) => { const R = Math.min(20, dome * .6), p = V(c.x, 9, c.z - 2), face = m => m.lookAt(F.eye); F.dome(c, dome, '#5f8dff', 2.6, .28); F.add('disc', '#0e2860', 3, m => { m.position.copy(p); }, (m, k) => { m.scale.setScalar(R * .45 * Math.min(1, k * 7)); m.rotation.set(0, 0, 0); face(m); m.rotateX(PI / 2); m.material.opacity = .55 * Math.min(1, (1 - k) * 4); }); F.add('ring', '#ffe08a', 3, m => m.position.copy(p), (m, k) => { m.scale.setScalar(R * .47 * Math.min(1, k * 7)); face(m); m.rotateX(PI / 2); m.material.opacity = Math.min(1, (1 - k) * 4); }, 1);
    for (let i = 0; i < 14; i++) F.add('box', i > 11 ? '#ffffff' : '#ffe08a', 3, () => {}, (m, k) => { const q = i > 11 ? -Math.min(k, .22) * (i === 12 ? 26 : 5) : i / 12 * 6.283, l = i > 11 ? (i === 12 ? .3 : .2) * R : 1, r = i > 11 ? l / 2 : R * .37; m.position.copy(p); face(m); m.rotateZ(q); m.translateX(r); m.translateZ(.2); m.scale.set(l, i > 11 ? .4 : .28, .1); m.material.opacity = Math.min(1, (1 - k) * 4) * Math.min(1, k * 7); }, 1);
    for (const e of some(foes)) F.add('box', '#9fc4ff', 3, m => m.position.set(e.x, e.fly ? 4.6 : 1.3, e.z), (m, k) => { m.scale.setScalar(2.5); m.rotation.y = .4; m.material.opacity = .45 * Math.min(1, (1 - k) * 6); }, .45, () => F.burst(V(e.x, 1.5, e.z), '#9fc4ff', 7, 5)); },
  12: (F, { foes, c, dome }) => { F.add('box', '#ffffff', .8, () => {}, (m, k) => { m.position.set(c.x - dome * .7 + dome * 1.4 * k, 4, c.z); m.scale.set(3, 8, dome); m.material.opacity = .85 * (1 - k * k); }, .85); F.wait(.55, () => { for (const e of some(foes)) for (let i = 0; i < 9; i++) F.add('box', i % 2 ? '#ffffff' : '#b06bff', rnd(.6, 1.4), () => {}, (m, k) => { m.position.set(e.x + (i % 3 - 1) * .9, (e.fly ? 3.4 : .3) + Math.floor(i / 3) * .9 + k * 4, e.z); m.scale.setScalar(.85 * (1 - k)); }, .95); }); },
  19: (F, { c, dome, foes }) => { for (let i = 0; i < 7; i++) F.wait(i * .12, () => F.add('ring', i % 2 ? '#ffffff' : '#a78bd0', .9, m => m.position.set(c.x, .3 + i * .05, c.z), (m, k) => { m.scale.setScalar(dome * .8 * (1 - ease(k)) + .1); m.material.opacity = .9 * Math.min(1, k * 4); })); F.twist(c, 10, '#c9b0ff', { h: 14, n: 10, T: 1.5, dir: -1 }); for (const e of some(foes)) for (let i = 0; i < 3; i++) F.wait(i * .15, () => F.add('arc', '#e8d8ff', .7, m => m.position.set(e.x, 1.5, e.z), (m, k) => { m.lookAt(F.eye); m.rotateZ(k * 9); m.scale.setScalar(2.2 * (1 - k * .4)); m.material.opacity = 1 - k; }, 1)); },
  23: (F, { a, c, W }) => { const d = V(c.x - a.x, 0, c.z - a.z).normalize(), b = a.clone().addScaledVector(d, W * 2.4); F.add('ball', '#ffffff', .5, m => m.position.copy(a), (m, k) => m.scale.setScalar(3 * k), .9); F.suck(V(a.x, 0, a.z), 6, '#ffd6ff', 20, .4); F.wait(.4, () => { for (const [w, col, o] of [[8, '#b45aff', .35], [5.4, '#ff9df0', .5], [2.6, '#ffffff', 1]]) F.add('box', col, 1.3, m => { m.position.copy(a).add(b).multiplyScalar(.5); m.lookAt(b); }, (m, k) => { const q = w * Math.min(1, k * 9) * (1 - k ** 3) * (1 + Math.sin(k * 70) * .08); m.scale.set(q, q * .75, a.distanceTo(b)); m.material.opacity = o; }, o); F.along(a, a.clone().addScaledVector(d, W * 1.3), 12, .04, p => F.add('hoop', '#ffffff', .7, m => { m.position.copy(p); m.lookAt(b.clone().add(V(0, .01, 0))); }, (m, k) => { m.scale.setScalar(3 + 4 * ease(k)); m.material.opacity = 1 - k; }, 1)); F.quake?.(.9); }); },
  27: (F, { a, R }) => { for (let i = 0; i < 5; i++) F.wait(.25 + i * .5, () => { F.ring(a, R, '#ffffff', .7); F.ring(a, R * .85, '#9fc4ff', .8); F.dome(a, R * .7, '#9fc4ff', .6, .3); for (let j = 0; j < 4; j++) F.note(V(a.x + rnd(-5, 5), 0, a.z + rnd(-4, 4)), j % 2 ? '#ffffff' : '#ffe9a8', 6); }); },
  29: (F, o) => acMong(F, o),
  31: (F, { c, dome, foes }) => { const p = V(c.x, 15, c.z - 4); F.add('ball', '#ffdf9a', 3.4, m => m.position.copy(p), (m, k) => { m.scale.setScalar(4.9 * Math.min(1, k * 6)); m.material.opacity = Math.min(1, (1 - k) * 4); }, 1); F.add('ball', '#07020d', 3.4, () => {}, (m, k) => { m.position.copy(F.eye).sub(p).setLength(5).add(p); m.position.x += 9 * Math.max(0, 1 - k * 3); m.scale.setScalar(4.3 * Math.min(1, k * 6)); m.material.opacity = Math.min(1, (1 - k) * 4); }, 1); F.dome(c, dome, '#12061f', 3.2, .6); F.wait(.7, () => { for (const e of some(foes)) { F.pillar(e, 1.6, '#2b1450', 16, 1.6, .85); F.spikes(e, 2, '#1a0c30', 5, 4, 1.2, .4); F.rise(e, 1.4, '#8a5cff', { n: 4, s: .3, h: 6, T: 1.4 }); } }); },
  32: (F, { c }) => { const g = V(c.x, 2, c.z), top = V(c.x - 14, 34, c.z - 12); for (const [s, col, o] of [[6.4, '#ff9a1f', .35], [5, '#ffc93d', .7], [3.8, '#fff6c9', 1]]) F.add('ball', col, .95, () => {}, (m, k) => { m.position.lerpVectors(top, g, k * k); m.scale.setScalar(s * Math.min(1, k * 4)); }, o); F.wait(.9, () => { for (const [r, col, t, o] of [[14, '#fff6c9', .7, .9], [18, '#ffb020', 1.1, .6], [22, '#ff6a1f', 1.5, .4]]) F.dome(c, r, col, t, o); F.ring(c, 26, '#fff6c9', 1); F.pillar(c, 8, '#ffe08a', 40, 1.1, .7); F.burst(g, '#ffb020', 30, 14); F.quake?.(1.1); }); },
  33: (F, o) => ultSongXa(F, o),
  34: (F, o) => o.u.level >= 5 ? ultDiaTich(F, o) : ultDiaChan(F, o),
  35: (F, { c }) => { const p = V(c.x, 4.5, c.z); F.add('ball', '#05010a', 2, m => m.position.copy(p), (m, k) => m.scale.setScalar(4.6 * (k < .65 ? ease(k / .65) : Math.max(0, (1 - k) / .35))), 1); for (let i = 0; i < 4; i++) F.add('hoop', i % 2 ? '#ffffff' : '#a13dff', 2, m => { m.position.copy(p); m.rotation.set(PI / 2 + (i - 1.5) * .22, 0, 0); }, (m, k) => { m.rotation.z += .25; m.scale.setScalar((6 + i * 2.2) * Math.min(1, k * 5) * (1 - k * k * .8)); m.material.opacity = 1 - k * k; }, 1); for (let i = 0; i < 4; i++) F.wait(i * .28, () => F.suck(c, 20, i % 2 ? '#d9a8ff' : '#5a2f90', 22, 1)); F.wait(1.3, () => { F.dome(c, 20, '#a13dff', .9, .6); F.dome(c, 12, '#ffffff', .5, .9); F.ring(c, 24, '#ffffff', .8); F.burst(p, '#a13dff', 26, 12); F.quake?.(.9); }); },
  1: () => {}, // vẽ trong phongLuan, gọi khi biết đoạn đường bánh xe gió lăn qua
  4: (F, o) => daiVuChau(F, o),
  5: (F, o) => vanMoc(F, o),
  9: (F, o) => nenTa(F, o),
  10: (F, o) => tieuTan(F, o),
  11: (F, o) => bachLoi(F, o),
  13: (F, o) => denPhuQuy(F, o),
  14: (F, o) => bachLiet(F, o),
  15: (F, o) => mienCa(F, o),
  17: (F, o) => bocPha(F, o),
  18: (F, o) => vanTuong(F, o),
  20: (F, o) => vanDiep(F, o),
  22: () => {}, // vẽ trong cotDa, gọi khi biết dãy cột trên đường quái đi
  24: (F, o) => ultCungThu(F, o),
  25: (F, o) => vanBot(F, o),
  26: (F, o) => tuyetVu(F, o),
  28: (F, o) => ultEldon(F, o),
  30: (F, o) => thienSa(F, o),
};
export const hasUlt = id => !!ULTFX[id];
export const hasFx = id => !!(CAST[id] || AURA[id]);
