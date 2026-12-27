// Luật chơi thuần, không đụng tới đồ họa. Có thể chạy bằng Node để thử cân bằng.
import { byId, UP_COST, UP_DMG, MAX_LEVEL, MAX_UNITS, MAX_SAME, trung } from './data.js';

import { ULT, tamUlt, SONG_SINH, NHAT_NGUYET, nhip31, stun, cham } from './ult.js';
import { TRUM, TRUNG } from './cau-hinh.js';
import { TAM_BUC } from './tuy-chinh.js';

export let HALF_W = 46, HALF_H = 32;                 // nửa bề rộng sân, đổi theo từng thế giới
export const PATH_W = 4, setMap = M => { HALF_W = 46 * M; HALF_H = 32 * M; };
export function random(seed) { return () => (seed = seed * 16807 % 2147483647) / 2147483647; }
// Bục đá trên bản đồ lớn: chỗ đứng cao cho nhân vật đánh được quái bay (luật ở js/tuy-chinh.js). cay: cây ở góc sau bục, chừa chỗ đó ra
export function terraces(path, seed) {
  const rnd = random(seed + 77), out = []; if (HALF_W <= 46) return out;
  for (let q = 0; q < 2600 && out.length < 9; q++) {
    const w = 9 + rnd() * 6, d = 8 + rnd() * 4, x = (rnd() * 2 - 1) * (HALF_W - w / 2 - 2), z = (rnd() * 2 - 1) * (HALF_H - d / 2 - 2), h = 1.9 + rnd() * .8, xa = q < 1700 ? 5.2 : 4.4;
    if (out.length < 6 && path.dist(x, z) > 13.5) continue; let free = true; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (path.dist(x + i * w / 2, z + j * d / 2) < xa) free = false;
    if (out.some(o => Math.abs(o.x - x) < (o.w + w) / 2 + 5 && Math.abs(o.z - z) < (o.d + d) / 2 + 5)) free = false;
    if (free) out.push({ x, z, w, d, h, cay: { x: x + w * .5 - 1.6, z: z - d * .5 + 1.6, s: .62 } });
  }
  return out;
}
const inHill = (o, x, z, m) => Math.abs(o.x - x) < o.w / 2 + m && Math.abs(o.z - z) < o.d / 2 + m;
// Cây và đá trong khu vực chơi: chắn chỗ đặt nhân vật và chắn đường đi của người chơi
export function obstacles(path, seed, hills = []) {
  const rnd = random(seed), out = [], want = HALF_W > 46 ? 40 : 30;
  for (let i = 0; i < 900 && out.length < want; i++) {
    const x = (rnd() * 2 - 1) * (HALF_W - 2), z = (rnd() * 2 - 1) * (HALF_H - 2);
    if (path.dist(x, z) > 8.5 && !out.some(o => Math.hypot(o.x - x, o.z - z) < 4) && !hills.some(o => inHill(o, x, z, 4.6))) out.push({ x, z, s: .8 + rnd() * .55, rock: rnd() < .3 });
  }
  return out;
}
export class Path {
  constructor(pts) {
    this.segs = []; this.len = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i], l = Math.hypot(bx - ax, bz - az);
      this.segs.push({ ax, az, dx: (bx - ax) / l, dz: (bz - az) / l, l, s: this.len }); this.len += l;
    }
  }
  at(d) {
    d = Math.max(0, Math.min(this.len, d));
    const s = this.segs.find(s => d <= s.s + s.l) || this.segs.at(-1), k = d - s.s;
    return { x: s.ax + s.dx * k, z: s.az + s.dz * k, dx: s.dx, dz: s.dz };
  }
  dist(x, z) {
    return Math.min(...this.segs.map(s => {
      const k = Math.max(0, Math.min(s.l, (x - s.ax) * s.dx + (z - s.az) * s.dz));
      return Math.hypot(x - s.ax - s.dx * k, z - s.az - s.dz * k);
    }));
  }
}

// Trận nhiều người: mỗi người có túi vàng, đội hình, số sao và hồi chiêu riêng trong P. "me" là người đang ngồi ở máy này.
const r2 = v => Math.round(v * 100) / 100;
const rieng = e => e.k.to || e.k.goi || e.k.boss || e.lane || e.nghi > 0;   // quái có kỹ năng riêng thì lưu thêm bộ đếm
export class Sim {
  constructor(stage, stars = {}, rng = Math.random, me = 'toi') {
    this.stage = stage; setMap(stage.M || 1); this.path = new Path(stage.pts); this.path2 = stage.pts2 ? new Path(stage.pts2) : null; if (this.path2) { const a = this.path, b = this.path2, d1 = a.dist.bind(a); a.dist = (x, z) => Math.min(d1(x, z), Path.prototype.dist.call(b, x, z)); } this.hills = stage.seed ? terraces(this.path, stage.seed) : []; this.obstacles = stage.seed ? obstacles(this.path, stage.seed, this.hills) : []; this.rng = rng;
    this.P = {}; this.me = me; this.pool = 0; this.heads = 1; this.lives = 20; this.wave = 0; this.queue = []; this.wait = 0; this.remote = false;
    this.units = []; this.enemies = []; this.events = []; this.active = false; this.over = null; this.uid = 0; this.kills = 0; this.tasks = []; this.time0 = 0;
    this.join(me, stars);
  }
  join(pid, stars = {}) { const p = this.P[pid]; if (p) { p.stars = stars; if (this.units.length) this.refresh(); } else this.P[pid] = { money: (this.stage.vang ?? 350) + Math.round(this.pool * .7), stars, ults: {} }; }   // vào giữa trận thì được bù vàng
  // một người rời trận: mọi Unit và vàng của người đó biến mất, trận vẫn chạy tiếp. Cặp cộng hưởng thiếu một nửa thì được ghép lại từ đầu
  roi(pid) {
    if (pid === this.me || !this.P[pid]) return false; const L = this.units.filter(u => u.o === pid); this.units = this.units.filter(u => u.o !== pid); delete this.P[pid]; const mat = id => L.some(u => u.uid === id);
    if (this.capSS?.some(mat)) this.capSS = null; if (this.capNN?.some(mat)) { this.capNN = null; this.nnCho = 0; } for (const u of L) { u.huy = (u.huy || 0) + 1; this.emit('bien', { x: u.x, z: u.z, y: u.y0 || 0, mau: u.d.color }); } this.refresh(); return true;
  }
  get my() { return this.P[this.me]; }
  get money() { return this.my.money; } set money(v) { this.my.money = v; }
  get ults() { return this.my.ults; } get stars() { return this.my.stars; }
  get cap() { return this.heads < 2 ? MAX_UNITS : Math.floor(MAX_UNITS * 1.5 / this.heads); }
  as(pid, fn) { const old = this.me; this.me = pid; try { return fn(); } finally { this.me = old; } }
  earn(g) { this.pool += g; for (const k in this.P) this.P[k].money += g; }
  // Đóng gói toàn bộ trận: dùng để gửi cho bạn bè, lưu lại khi thoát, và chuyển chủ phòng
  save(full = true) {
    const o = { l: this.lives, w: this.wave, a: +this.active, v: this.over, i: this.uid, k: this.kills, g: this.pool, h: this.heads, P: this.P,
      u: this.units.map(u => [u.uid, u.id, u.x, u.z, u.level, r2(u.t), u.spent, u.target, Math.round(u.dealt), u.o, r2(u.frenzy || 0), r2(Math.max(0, u.vkT || 0)), u.vkH || 0, u.vkD || 0, r2(Math.max(0, u.toT || 0)), u.toM || 0, r2(Math.max(0, u.ngT || 0)), r2(Math.max(0, u.tamT || 0)), u.tamM || 0]),
      e: this.enemies.filter(e => !e.dead).map(e => [e.uid, e.type, r2(e.hp), r2(e.max), r2(e.d), r2(e.slow), r2(Math.max(0, e.slowT)), r2(Math.max(0, e.stunT)), r2(e.healT), e.shield, r2(e.immune || 0), r2(e.pushCd || 0), [...e.dots].map(([k, q]) => [k, r2(q.dps), r2(q.t), q.u?.uid || 0, ...(q.n ? [q.n] : [])]), ...(e.tg ? [[r2(e.tg.t), r2(Math.max(0, e.tg.cho)), r2(e.tg.D), e.tg.u?.uid || 0, e.tg.lv, e.tg.nh, +!!e.tg.m]] : e.an > 0 || e.choi > 0 || rieng(e) ? [0] : []), ...(e.an > 0 || e.choi > 0 || rieng(e) ? [r2(Math.max(0, e.an || 0)), r2(Math.max(0, e.choi || 0))] : []), ...(rieng(e) ? [[r2(e.t1 || 0), e.ph || 0, r2(Math.max(0, e.nghi || 0)), e.lane || 0, (e.hk || []).map(r2), e.goi || 0, r2(Math.max(0, e.khCh || 0))]] : [])]) };
    if (this.capNN) { o.n = this.capNN; o.nh = this.nnCho || 0; } if (this.capSS) { o.c = this.capSS; o.cs = r2(Math.max(0, this.ssHoi || 0)); o.ct = r2(Math.max(0, this.ssHoi2 || 0)); } if (this.nghi > 0) o.ng = r2(this.nghi); if (full) { o.q = this.queue; o.t = this.wait; } return o;
  }
  load(o) {
    const U = new Map(this.units.map(u => [u.uid, u])), E = this.known ||= new Map(); for (const e of this.enemies) E.set(e.uid, e);
    Object.assign(this, { lives: o.l, wave: o.w, active: !!o.a, over: o.v, uid: o.i, kills: o.k, pool: o.g, heads: o.h, P: o.P, capSS: o.c || null, ssHoi: o.cs || 0, ssHoi2: o.ct || 0, nghi: o.ng || 0, capNN: o.n || null, nnCho: o.nh || 0 }); if (o.q) { this.queue = o.q; this.wait = o.t; } if (!this.P[this.me]) this.join(this.me);
    this.units = o.u.map(q => q.map((v, i) => i === 7 || i === 9 ? String(v) : +v)).filter(q => byId[q[1]]).map(([uid, id, x, z, level, t, spent, target, dealt, own, frenzy, vkT = 0, vkH = 0, vkD = 0, toT = 0, toM = 0, ngT = 0, tamT = 0, tamM = 0]) => Object.assign(U.get(uid) || {}, { uid, id, d: byId[id], x, z, level, t, spent, target, dealt, o: own, frenzy, vkT, vkH, vkD, toT, toM, ngT, tamT, tamM }));
    this.refresh(); const byUid = new Map(this.units.map(u => [u.uid, u]));
    this.enemies = o.e.filter(q => this.stage.foes[q[1]]).map(([uid, type, hp, max, d, slow, slowT, stunT, healT, shield, immune, pushCd, dots, tg, an, choi, rg]) => { const e = Object.assign(E.get(uid) || { uid, type, k: this.stage.foes[type] }, { hp, max, d, slow, slowT, stunT, healT, shield, immune, pushCd }, this.path.at(d)); e.dots = new Map(dots.map(([k, dps, t, u, n]) => [k, { dps, t, u: byUid.get(u), ...(n && { n }) }])); e.tg = tg ? { t: tg[0], cho: tg[1], D: tg[2], u: byUid.get(tg[3]), lv: tg[4], nh: tg[5], c: .4, dung: tg[6] } : null; e.an = an || 0; e.choi = choi || 0; if (rg) { [e.t1, e.ph, e.nghi, e.lane, e.hk, e.goi, e.khCh] = rg; Object.assign(e, this.duong(e).at(e.d)); } E.set(uid, e); return e; });
    if (E.size > 200) for (const [k, e] of E) { if (E.size <= 120) break; if (!this.enemies.includes(e)) E.delete(k); }
  }
  // Song Sinh Nguyên Thủy: cả trận chỉ một cặp Hư Không, Hi Vọng được công nhận (cặp đầu tiên đủ điều kiện), ghi trong capSS và không bao giờ đổi. Trả về cặp đang cộng hưởng hoặc null
  // đường của một con quái: lối vào thứ nhất hoặc thứ hai
  duong(e) { return e?.lane && this.path2 || this.path; }
  duSong(A, B) { return A && B && A.level >= SONG_SINH.cap && B.level >= SONG_SINH.cap && Math.hypot(A.x - B.x, A.z - B.z) <= SONG_SINH.xa; }
  capSong() { if (!this.capSS) return null; const A = this.units.find(u => u.uid === this.capSS[0]), B = this.units.find(u => u.uid === this.capSS[1]); return this.duSong(A, B) ? { A, B, c5: A.level >= 5 && B.level >= 5 } : null; }
  tinhSong(dt) { if (this.ssHoi > 0) this.ssHoi -= dt; if (this.ssHoi2 > 0) this.ssHoi2 -= dt; if (this.capSS) return; const L = this.units.filter(u => u.id === 35 && u.level >= SONG_SINH.cap); if (!L.length) return; let m = null, g = 1e9; for (const A of L) for (const B of this.units) if (B.id === 36 && this.duSong(A, B)) { const l = Math.hypot(A.x - B.x, A.z - B.z); if (l < g) { g = l; m = [A.uid, B.uid]; } } if (m) { this.capSS = m; this.emit('songSinh', { cap: m }); } }
  // Nhật Nguyệt Luân Phiên: một hệ trạng thái chung cho cả cặp. capNN: cặp Dạ Nguyệt, Thái Dương đầu tiên cùng đạt cấp 4, không bao giờ đổi sang cặp khác; nnCho: uid người đang chờ cộng hưởng, 0 nếu không ai
  capNhat() { if (!this.capNN) return null; const A = this.units.find(u => u.uid === this.capNN[0]), B = this.units.find(u => u.uid === this.capNN[1]); return A && B ? { A, B, c5: A.level >= 5 && B.level >= 5 } : null; }
  tinhNhat() { if (this.capNN) return; const dau = id => this.units.reduce((a, u) => u.id === id && u.level >= NHAT_NGUYET.cap && (!a || u.uid < a.uid) ? u : a, null), A = dau(31), B = A && dau(32); if (B) { this.capNN = [A.uid, B.uid]; this.nnCho = 0; this.emit('nhatNguyetDoi', { cap: this.capNN }); } }
  // gọi lúc u tung tuyệt chiêu. Trả về true nếu u đang chờ: tiêu thụ trạng thái và được Nhật Thực. Không thì người kia vào trạng thái chờ (đã chờ sẵn thì giữ nguyên, không cộng dồn)
  luanPhien(u) { const c = this.capNhat(); if (!c || (u !== c.A && u !== c.B)) return false; if (this.nnCho === u.uid) { this.nnCho = 0; return true; } const k = u === c.A ? c.B : c.A; if (this.nnCho !== k.uid) { this.nnCho = k.uid; this.emit('nnCho', { uid: k.uid }); } return false; }
  // Nhật Thực giáng xuống những con đã trúng tuyệt chiêu thứ hai. Con nào vừa chết vì chiêu đó thì trăng và mặt trời nhỏ vẫn bắn xuống chỗ nó đứng (cho), chỉ là không còn gây sát thương
  nhatThuc(u, D, L, p, R) { const c = this.capNhat(); if (!c) return; const m = c.c5 ? NHAT_NGUYET.m5 : NHAT_NGUYET.m; this.emit('nhatThuc', { uid: u.uid, a: c.A.uid, b: c.B.uid, x: p.x, z: p.z, R, c5: c.c5, ai: L.map(e => e.uid), cho: L.map(e => [r2(e.x), r2(e.z)]) }); this.after(NHAT_NGUYET.giang, () => L.forEach(e => { if (!e.dead) this.hit(e, D * m, u); })); }
  // Nguyệt Dạ: quái bị thao túng đi ngược đường, gặp đồng loại phía sau thì đứng lại đánh; hết giờ thì dấu ấn nổ (cấp 4, 5) rồi choáng
  thaoTung(e, dt) {
    const g = e.tg, N = nhip31({ level: g.lv }); if ((g.t -= dt) <= 0) { e.tg = null; if (N.no) { const nh = g.nh; this.emit('nguyetNo', { uid: e.uid, x: e.x, z: e.z, fly: !!e.k.fly, lv: g.lv, nh }); this.hit(e, g.D * (N.no + (N.gio || 0) * nh), g.u); } if (!e.dead) stun(e, N.choang); return; }
    if (e.k.boss || e.stunT > 0 || e.pull) return; if (g.cho > 0) { g.cho -= dt; return; } if (g.giu > 0) g.giu -= dt; if (g.di > 0) g.di -= dt;   // giu: đang bị đồng loại đánh nên khựng lại; di: đánh ba nhát thì lùi tiếp một đoạn
    const gan = o => o && !o.dead && Math.abs(e.d - o.d) < 2.9 + .5 * e.k.size, m = g.di > 0 ? null : gan(g.m) ? g.m : this.enemies.reduce((a, o) => o !== e && !o.dead && o.d < e.d + .3 && e.d - o.d < 2.4 + .5 * e.k.size && (!a || o.d > a.d) ? o : a, null); g.m = m;
    if (!m) { if (g.giu > 0) return; const san = !(g.di > 0) && this.enemies.some(o => o !== e && !o.dead && o.d < e.d && e.d - o.d < 8); e.d = Math.max(0, e.d - e.k.spd * (1 - e.slow) * (san ? 1.7 : 1) * dt); return; }   // san: thấy đồng loại phía sau thì lao tới
    if ((g.c -= dt) > 0) return; g.c = N.gian; if (m.tg) m.tg.giu = N.gian + .1; if ((g.nhat = (g.nhat || 0) + 1) >= 3) { g.nhat = 0; g.di = 1.3; } if (N.gio) g.nh = Math.min(N.day, g.nh + 1);
    this.emit('nguyetCan', { uid: e.uid, toi: m.uid, lv: g.lv, nh: g.nh }); this.hit(m, g.D * N.can, g.u); if (N.phu && !m.dead) this.hit(m, g.D * N.phu, g.u);
  }
  // Thiêu Đốt của Thái Dương: mỗi con một ngọn, mỗi giây một nhịp; trúng nữa thì làm mới thời gian, lấy mức cao hơn, không cộng dồn
  thieuDot(e, dps, t, u, nang) { const o = e.dots.get('nang') || e.dots.get('chay'); if (!o) { e.dots.set(nang ? 'nang' : 'chay', { dps, t, u }); return; } if (dps >= o.dps) { o.dps = dps; o.u = u; } const le = o.t - Math.ceil(o.t) + 1; o.t = Math.max(o.t, t - 1 + le); }
  // vết cắt ánh trăng: mỗi nhát thêm một tầng (tối đa toi), mỗi tầng gây dps mỗi giây, trúng nữa thì làm mới thời gian
  vetTrang(e, dps, t, u, toi) { const o = e.dots.get('nguyet'); if (!o) { e.dots.set('nguyet', { dps, t, u, n: 1 }); return; } if (dps >= o.dps) { o.dps = dps; o.u = u; } o.n = Math.min(toi, o.n + 1); const le = o.t - Math.ceil(o.t) + 1; o.t = Math.max(o.t, t - 1 + le); }
  // máy khách chỉ đoán trước chuyển động, mọi con số do chủ phòng quyết định
  ghost(dt) {
    if (this.over) return; if (this.active) for (const k in this.ults) this.ults[k] = Math.max(0, this.ults[k] - dt);
    for (const e of this.enemies) { e.stunT -= dt; e.slowT -= dt; if (e.choi > 0) e.choi -= dt; if (e.an > 0) e.an -= dt; if (e.nghi > 0) { e.nghi -= dt; continue; } if (e.k.boss) { if (e.stunT <= 0) e.d = Math.min(this.duong(e).len, e.d + this.toc(e) * dt); Object.assign(e, this.duong(e).at(e.d)); continue; } if (e.tg && (e.tg.t -= dt) > 0) { if (e.tg.cho > 0) e.tg.cho -= dt; else if (!e.tg.dung && e.stunT <= 0) e.d = Math.max(0, e.d - e.k.spd * (1 - (e.slowT > 0 ? e.slow : 0)) * dt); } else if (e.stunT <= 0) e.d = Math.min(this.duong(e).len, e.d + this.toc(e) * dt); Object.assign(e, this.duong(e).at(e.d)); }
  }
  emit(type, o) { this.events.push({ type, ...o }); }

  placeError(id, x, z) {
    const d = byId[id];
    if (this.money < d.cost) return 'Chưa đủ vàng';
    if (this.thu?.dat) return this.spotError(x, z, d);      // chế độ thử (js/admin.js)
    const mine = this.units.filter(u => u.o === this.me); if (mine.length >= this.cap) return `Mỗi người đặt tối đa ${this.cap} nhân vật`;
    if (mine.filter(u => u.id === id).length >= MAX_SAME) return `Mỗi nhân vật đặt tối đa ${MAX_SAME}`;
    return this.spotError(x, z, d);
  }
  // độ cao mặt bục tại một chỗ, 0 nếu là mặt đất
  cao(x, z) { return this.hills.find(o => inHill(o, x, z, 0))?.h || 0; }
  spotError(x, z, d) {
    if (Math.abs(x) > HALF_W - 1 || Math.abs(z) > HALF_H - 1) return 'Ngoài bản đồ';
    if (this.path.dist(x, z) < PATH_W / 2 + 1.2) return 'Không đặt lên đường đi';
    const gan = this.hills.find(o => inHill(o, x, z, 1.2)), dung = d?.dung || 'dat';
    if (gan) {
      if (dung === 'dat') return `${d?.name || 'Nhân vật này'} chỉ đánh quái đất, phải đặt dưới đất`;
      if (!inHill(gan, x, z, -.9)) return 'Sát mép bục quá, nhích vào trong hoặc ra ngoài';
      if (Math.hypot(gan.cay.x - x, gan.cay.z - z) < 1.7) return 'Vướng cây trên bục';
    } else if (dung === 'buc' && this.hills.length) return `${d.name} chỉ đánh quái bay, phải đặt trên bục đá`;
    if (this.units.some(u => Math.hypot(u.x - x, u.z - z) < 2.6)) return 'Quá gần nhân vật khác';
    if (this.obstacles.some(o => Math.hypot(o.x - x, o.z - z) < 2.2)) return 'Vướng cây hoặc đá';
    return null;
  }
  place(id, x, z) {
    if (this.over || this.placeError(id, x, z)) return null;
    const d = byId[id], u = { uid: ++this.uid, id, d, o: this.me, x, z, level: 1, t: .2, spent: d.cost, target: 'first', dealt: 0 };
    if (ULT[id] && !(id in this.ults)) this.ults[id] = ULT[id].cd / 2;   // vừa đặt thì đã hồi sẵn một nửa
    this.money -= d.cost; this.units.push(u); this.refresh(); this.emit('place', { u }); return u;
  }
  upCost(u) { return u.level >= MAX_LEVEL ? null : Math.round(u.d.cost * UP_COST[u.level] / 5) * 5; }
  upgrade(u) {
    const c = this.upCost(u); if (u.o !== this.me || this.over || c == null || this.money < c) return false;
    this.money -= c; u.spent += c; u.level++; this.refresh(); this.emit('upgrade', { u }); return true;
  }
  sellValue(u) { return Math.floor(u.spent * .7); }
  sell(u) {
    const i = this.units.indexOf(u); if (i < 0 || u.o !== this.me || this.over) return;
    this.units.splice(i, 1); this.money += this.sellValue(u); this.refresh(); this.emit('sell', { u });
  }
  stats(u, level = u.level) {
    const d = u.d, up = UP_DMG[level - 1], star = 1 + (d.dmg ? TRUNG.moiSao.danh : TRUNG.moiSao.hoTro) * (this.P[u.o]?.stars[u.id] || 0), supp = 1 + .3 * (level - 1);
    return {
      dmg: d.dmg * up * star, dot: (d.dot || 0) * up * star, chay: (d.chay || 0) * up * star, cd: d.cd, range: d.range * (1 + .06 * (level - 1)) * (d.dmg && this.cao(u.x, u.z) ? TAM_BUC : 1) * (u.tamT > 0 ? 1 - u.tamM : 1),
      buff: (d.buff || 0) * (d.even ? level : supp) * star,   // even: mỗi cấp cộng đều một nấc
       haste: (d.haste || 0) * supp * star,
      gold: Math.round((d.gold || 0) * level * star),
    };
  }
  refresh() {                       // tính lại chỉ số, hào quang cùng loại chỉ lấy cái mạnh nhất
    for (const u of this.units) u.s = this.stats(u);
    for (const u of this.units) {
      u.buff = 0; u.haste = 0;
      for (const o of this.units) if (o !== u && o.d.kind === 'support' && Math.hypot(o.x - u.x, o.z - u.z) <= o.s.range) {
        u.buff = Math.max(u.buff, o.s.buff); u.haste = Math.max(u.haste, o.s.haste);
      }
    }
  }
  alive() { return this.enemies.filter(e => !e.dead); }
  strongest() { return this.alive().sort((a, b) => b.hp - a.hp)[0]; }
  after(t, fn) { this.tasks.push({ t, fn }); }
  // Trùm miễn nhiễm mọi hiệu ứng làm lệch vị trí: đẩy, kéo, hất, tua ngược, bắt quay đầu. Mọi chiêu mới có dịch chuyển đều phải đi qua pull, tuaVe hoặc hỏi mien trước. Trùm vẫn chịu chậm (tối đa còn nửa tốc độ, không cộng dồn), choáng và ngưng đọng nửa thời gian, chảy máu, độc, thiêu đốt
  mien(e) { if (!e.k.boss) return false; if (!(e.mienT > this.time0)) { e.mienT = this.time0 + 2.5; this.emit('mien', { e }); } return true; }
  pull(e, d, t) { if (this.mien(e)) return; e.pull = { to: Math.max(0, d), t }; }
  boost(u) { return 1 + u.buff + (u.vkT > 0 ? u.vkD : 0); }
  nhanh(u) { return (1 + u.haste + (u.vkT > 0 ? u.vkH : 0)) * (u.toT > 0 ? 1 - u.toM : 1); }   // vkT, vkH, vkD: buff Giao Hưởng Vĩnh Dạ của Thiên Vịnh (giây còn lại, tốc đánh, sát thương)
  // chỗ con quái sẽ đi tới sau t giây, để chiêu chậm rơi trúng đầu
  // tua con quái ngược dọc đường về mốc to trong T giây, êm ở hai đầu (Hồi Quy)
  tuaVe(e, to, T) { if (this.mien(e)) return; e.pull = { d0: e.d, to, t: T, T }; }
  don(e, t) { const P = this.duong(e), p = P.at(Math.min(P.len, e.d + (e.pull || e.nghi > 0 || e.tg && !e.k.boss ? 0 : this.toc(e) * Math.max(0, t - Math.max(0, e.stunT))))); return { x: p.x, z: p.z }; }
  // Tung tuyệt chiêu. Trả về câu báo lỗi, hoặc null nếu thành công
  // quái mà tuyệt chiêu của nhân vật u với tới được
  voiToi(u, U = ULT[u.id]) { return this.alive().filter(e => (U.dong || trung(u.d, e)) && (!U.local || Math.hypot(e.x - u.x, e.z - u.z) <= tamUlt(U, u))); }
  // đặt nhiều nhân vật giống nhau: con đang chọn (uid) đánh trước, nếu nó không với tới quái thì tới con cấp cao nhất có quái trong tầm
  chonUlt(id, uid) { const L = this.units.filter(o => o.id === id && o.o === this.me).sort((a, b) => (b.uid === uid) - (a.uid === uid) || b.level - a.level); return L.find(o => this.voiToi(o).length) || L[0]; }
  castUlt(id, uid) {
    const U = ULT[id], u = U && this.chonUlt(id, uid), all = u ? this.voiToi(u, U) : [];
    if (!U || !u || this.over) return 'Chưa đặt nhân vật này'; if (this.ults[id] > 0) return `Còn ${Math.ceil(this.ults[id])} giây hồi chiêu`; if (!all.length && !U.always) return U.local ? (!u.d.air && this.alive().some(e => e.k.fly && Math.hypot(e.x - u.x, e.z - u.z) <= tamUlt(U, u)) ? 'Chỉ có quái bay ở gần, chiêu này không đánh quái bay' : 'Chưa có quái trong tầm đánh') : u.d.air ? 'Chưa có quái để đánh' : 'Chưa có quái đất để đánh';
    const khong = U.can?.(this, u); if (khong) return khong;
    // nhắm vào chỗ đông quái nhất, riêng Thần Ảnh và Tí Hon nhắm con nhiều máu nhất
    this.ults[id] = U.cdU ? U.cdU(u) : U.cd; (this.my.da ||= {})[id] = 1; this.banUlt(id, U, u, all);
    // chiêu "ca": mọi con cùng loại đang có quái trong tầm cùng ra chiêu một lượt
    if (U.ca) for (const o of this.units.filter(o => o !== u && o.id === id && o.o === this.me)) { const l = this.voiToi(o, U); if (l.length) this.banUlt(id, U, o, l, 1); } return null;
  }
  banUlt(id, U, u, all, phu = 0) {
    const c = id === 14 || id === 28 ? all.reduce((a, b) => !a || b.hp > a.hp ? b : a, null) : id === 2 || id === 17 ? this.strongest() : all.map(e => [e, all.filter(o => Math.hypot(o.x - e.x, o.z - e.z) < 10).length]).sort((a, b) => b[1] - a[1])[0]?.[0];
    const at = !c ? { x: u.x, z: u.z } : U.don ? this.don(c, U.don.call ? U.don(u) : U.don) : { x: c.x, z: c.z };
    this.emit('ult', { phu, u, U, at, uid: c?.uid, foes: all.map(e => ({ x: e.x, z: e.z, fly: e.k.fly })), allies: this.units.map(o => ({ x: o.x, z: o.z, id: o.id })) });
    U.run(this, u, u.s.dmg * this.boost(u) * (U.k || 1), all, c, at, this.luanPhien(u));
  }
  startWave() {
    if (this.active || this.over || this.wave >= this.stage.waves) return false;
    this.nghi = 0; this.wave++; this.active = true; this.queue = [...this.stage.list(this.wave)]; this.wait = .4; this.emit('wave', { wave: this.wave }); return true;
  }
  // lane: lối vào thứ mấy, qua: quái do trùm gọi ra thì không cho vàng
  spawn(type, d = 0, lane = 0, goi) {
    const k = this.stage.foes[type], hs = this.stage.goc ? k.boss ? this.stage.trumK(this.wave) : this.stage.hpAt(this.wave) : this.stage.hpAt(this.wave) * (k.boss ? this.stage.bossHp : 1), hp = (this.stage.goc ? Math.round(hs * k.hp) : hs * k.hp) * (this.stage.inf ? 1 + .75 * (this.heads - 1) : 1);      // chỉ vô tận mới trâu thêm theo số người, đi cảnh giữ nguyên
   
    const e = { uid: ++this.uid, type, k, hp, max: hp, d, slow: 0, slowT: 0, stunT: 0, healT: 1, shield: k.khien ? Math.round(hp * k.khien) : k.shield || 0, dots: new Map(), ...(lane && this.path2 || this.path).at(d) }; if (lane && this.path2) e.lane = 1; if (goi) e.qua = 1; if (k.to) e.t1 = 1.5; if (k.goi) { e.t1 = k.goi.hoi; e.goi = 0; } if (k.pha) { e.ph = 1; e.goi = 0; e.hk = k.pha.kn[0].map(q => (q.hoi || 1) * .5); }
    this.enemies.push(e); this.emit('spawn', { e });
  }
  hit(e, dmg, u, quiet) {           // quiet: sát thương độc, không bị giáp chặn
    if (e.dead) return; if (e.k.giam) dmg *= 1 - e.k.giam;
    if (e.shield > 0 && e.k.khienTran) { const c = Math.min(e.shield, dmg); e.shield -= c; dmg -= c; if (u) u.dealt += c; if (!quiet || c >= 1) this.emit('khien', { e, dmg: c }); if (e.shield < .5) { e.shield = 0; this.emit('khienVo', { e }); } if (dmg < .5) return; }
    if (e.shield > 0 && !quiet) { e.shield--; this.emit('block', { e }); return; }
    if (e.mong) { e.mong = 0; if (e.stunT > 0) { e.stunT = 0; e.immune = Math.min(e.immune || 0, 1.5); this.emit('tinh', { uid: e.uid }); } }   // giấc mộng của Dạ Điệp: trúng đòn khác là tỉnh
    const real = Math.min(e.hp, dmg); e.hp -= dmg; if (u) u.dealt += real;
    if (!quiet) this.emit('hit', { e, dmg, crit: false });
    if (e.hp <= 0) this.kill(e);
  }
  kill(e) {
    if (e.dead) return; e.dead = true; e.hp = 0; this.kills++;
    const g = e.qua ? 0 : Math.round(e.k.gold * (this.stage.goc ? 1 : 1 + this.wave * .04)); this.earn(g); this.emit('kill', { e, gold: g });
    if (e.k.noKem) { const N = e.k.noKem, L = this.gan(e, N.r, 'cham'); this.yeu(L, 'cham', N.cham, N.keo); this.emit('noKem', { uid: e.uid, x: e.x, z: e.z, R: N.r, ai: L.map(u => u.uid), keo: N.keo, doc: N.doc }); }
    if (e.k.hoiSinh) { this.spawn(e.k.hoiSinh, e.d, e.lane, e.qua); this.enemies.at(-1).nghi = .9; }      // đứng dậy tại chỗ, loài mới không có hoiSinh nên chỉ một lần
    if (e.k.split) for (let i = 0; i < e.k.split; i++) this.spawn('mini', Math.max(0, e.d - i * 1.6), e.lane, e.qua);
  }
  strike(u, e, dmg) {
    const d = u.d; if (e.k.ne && d.kind === 'single' && this.rng() < e.k.ne) { this.emit('ne', { e }); return; }   // Ma Đom Đóm chỉ né đòn đánh thường đơn mục tiêu; không né đòn lan, đốt, độc, chảy máu, tuyệt chiêu
    if (d.crit && this.rng() < d.crit) { dmg *= 2; this.emit('crit', { e }); }
    if (d.slow) cham(e, d.slow, d.slowT);
    if (d.stun && this.rng() < d.stun * (e.k.boss ? .3 : 1) && !(e.immune > 0)) stun(e, d.stunT);
    if (d.push && !(e.pushCd > 0) && !this.mien(e)) { e.d = Math.max(0, e.d - d.push); e.pushCd = 3; }
    if (d.anMon) this.anMon(e, u.s.dot * this.boost(u), d.dotT, u, true); else if (d.nguyet) this.vetTrang(e, u.s.dot * this.boost(u), d.dotT, u, d.nguyet); else if (d.riMau) this.riMau(e, u.s.dot * this.boost(u), d.dotT, u); else if (d.dot) this.riMau(e, u.s.dot * this.boost(u), d.dotT, u, 'mau');
    if (d.chay) { this.thieuDot(e, u.s.chay * this.boost(u), d.chayT, u, d.thieu); if (d.thieu) e.an = d.an; }      // cháy và chảy máu là hai trạng thái riêng, có thể cùng lúc
    this.hit(e, dmg, u);
    if (d.exec && !e.dead && !e.k.boss && !e.k.elite && e.hp < e.max * d.exec) { this.emit('exec', { e }); u.dealt += e.hp; this.kill(e); }
  }
  // 'mau': chảy máu thường, cho nhân vật được gắn thêm từ trang quản trị, cùng luật nhưng không có dấu lá bài
  // Rỉ Máu của Xóa Sổ: mỗi con quái một dấu ấn, mỗi giây một nhịp; trúng nữa thì làm mới thời gian, không cộng dồn, lấy mức cao hơn. le: giữ nhịp đang chạy để đánh nhanh không làm mất nhịp
  riMau(e, dps, t, u, ten = 'riMau') { const o = e.dots.get(ten); if (!o) { e.dots.set(ten, { dps, t, u }); return; } if (dps >= o.dps) { o.dps = dps; o.u = u; } const le = o.t - Math.ceil(o.t) + 1; o.t = Math.max(o.t, t - 1 + le); }
  // Ăn Mòn: mỗi con quái chỉ có một tầng, mỗi giây một nhịp. noi: đòn đánh nối dài thêm thời gian (tối đa 12 giây), tuyệt chiêu chỉ làm mới
  anMon(e, dps, t, u, noi) {
    const o = e.dots.get('anMon'); if (!o) { e.dots.set('anMon', { dps, t, u }); return; } if (dps >= o.dps) { o.dps = dps; o.u = u; }
    const le = o.t - Math.ceil(o.t) + 1; o.t = noi ? o.t + t : Math.max(o.t, t - 1 + le); while (o.t > 12.001) o.t--;
  }
  targets(u) {
    const r = u.s.range;
    return this.enemies.filter(e => !e.dead && trung(u.d, e) && Math.hypot(e.x - u.x, e.z - u.z) <= r);
  }
  pick(u, list) {
    const key = { first: e => -e.d, last: e => e.d, strong: e => -e.hp, near: e => Math.hypot(e.x - u.x, e.z - u.z) }[u.target];
    return list.reduce((a, b) => key(b) < key(a) ? b : a);
  }
  // tốc độ đi của một con quái lúc này. Trùm không bao giờ chậm quá một nửa
  toc(e) { const k = (1 - (e.slowT > 0 ? e.slow : 0)) * (e.choi > 0 ? .6 : 1) * (1 + (e.thoi || 0)); return e.k.spd * (e.k.boss ? Math.max(1 - TRUM.chamToiDa, k) * (e.k.pha?.toc?.[(e.ph || 1) - 1] || 1) : k); }
  // Pháp Sư Kẹo Que: quái khác đứng trong vòng sáng chạy nhanh hơn, chỉ lấy mức cao nhất, trùm không được hưởng
  tinhThoi() { const L = this.enemies.filter(e => e.k.thoi && !e.dead); if (!L.length && !this.coThoi) return; this.coThoi = L.length; for (const e of this.enemies) { e.thoi = 0; if (!e.k.boss) for (const q of L) if (q !== e && Math.hypot(q.x - e.x, q.z - e.z) <= q.k.thoi.r) e.thoi = Math.max(e.thoi, q.k.thoi.muc); } }
  // nhân vật biết đánh đứng gần một điểm, ai chưa dính thì chọn trước
  gan(p, r, loai) { const T = { cham: 'toT', tam: 'tamT' }[loai] || 'ngT'; return this.units.map(u => [Math.hypot(u.x - p.x, u.z - p.z), u]).filter(q => q[0] <= r && q[1].d.dmg).sort((a, b) => (a[1][T] > 0) - (b[1][T] > 0) || a[0] - b[0]).map(q => q[1]); }
  // làm yếu nhân vật, không cộng dồn, lấy mức cao hơn. cham: giảm tốc đánh, tam: giảm tầm, choang và troi: ngừng đánh
  yeu(L, loai, m, t) { let doi = false; for (const u of L) { if (!this.units.includes(u)) continue; if (loai === 'cham') { u.toM = u.toT > 0 ? Math.max(u.toM, m) : m; u.toT = Math.max(u.toT || 0, t); } else if (loai === 'tam') { u.tamM = u.tamT > 0 ? Math.max(u.tamM, m) : m; u.tamT = Math.max(u.tamT || 0, t); doi = true; } else u.ngT = Math.max(u.ngT || 0, t); } if (doi) this.refresh(); }
  // kỹ năng riêng: Nhện Gai phun tơ, Mực Khói phun mực, trùm đổi giai đoạn và tung kỹ năng theo bảng trong js/cau-hinh.js
  kyNang(e, dt) {
    if (e.stunT > 0) return; const K = e.k, Q = K.to;
    if (K.goi) { if (e.goi >= K.goi.toi || (e.t1 -= dt) > 0) return; const G = K.goi; e.goi++; e.t1 = G.hoi; this.emit('goiQuai', { uid: e.uid, bao: G.bao }); this.after(G.bao, () => { if (e.dead) return; let j = 0; for (const t in G.con) for (let c = 0; c < G.con[t]; c++) this.spawn(t, Math.max(0, e.d + 1.6 - j++ * 3.2), e.lane, 1); }); return; }
    if (Q) { if ((e.t1 -= dt) > 0) return; const L = this.gan(e, Q.xa, Q.loai).slice(0, Q.ca ? 99 : 1); if (!L.length) { e.t1 = .4; return; } e.t1 = Q.hoi; this.emit('phunTo', { uid: e.uid, loai: Q.loai, ai: L.map(u => u.uid), keo: Q.keo, R: Q.xa }); this.after(.5, () => { if (!e.dead) this.yeu(L, Q.loai, Q.muc, Q.keo); }); return; }
    const N = K.pha, h = e.hp / e.max, ph = 1 + N.nguong.filter(n => h <= n).length; if (e.nghi > 0) { e.nghi -= dt; return; }
    if (ph > e.ph) { e.nghi = N.nghi[e.ph - 1]; e.ph++; e.hk = N.kn[e.ph - 1].map((q, i) => q.dau ?? .8 + i * 2.5); e.goi = 0; this.emit('phaTrum', { e, ph: e.ph }); return; }
    N.kn[e.ph - 1].forEach((q, i) => { if ((e.hk[i] -= dt) > 0) return;
      if (q.loai === 'khien') { e.hk[i] = 1e6; this.emit('trumDanh', { e, kieu: q.ky, ai: [], bao: q.bao }); this.after(q.bao, () => { if (!e.dead) e.shield = Math.round(e.max * q.muc); }); return; }
      if (q.loai === 'goi') { if (e.goi >= q.toi) { e.hk[i] = 1e6; return; } e.goi++; e.hk[i] = q.hoi; this.emit('trumDanh', { e, kieu: q.ky, ai: [], n: Object.values(q.con).reduce((a, b) => a + b, 0) }); this.after(q.bao, () => { if (e.dead) return; let j = 0; for (const t in q.con) for (let c = 0; c < q.con[t]; c++) this.spawn(t, Math.max(0, e.d - 2.5 - j++ * 1.3), e.lane, 1); }); return; }
      const P = { x: e.x, z: e.z }, L = this.gan(P, q.r, q.loai); if (!L.length) { e.hk[i] = .3; return; } e.hk[i] = q.hoi; const mot = q.loai === 'troi' ? L.sort((a, b) => b.dealt - a.dealt)[0] : null;   // quấn: chọn người gánh nhiều sát thương nhất
      this.emit('trumDanh', { e, kieu: q.ky, ai: (mot ? [mot] : L).map(u => u.uid), R: q.r, bao: q.bao, keo: q.keo }); this.after(q.bao, () => { if (e.dead) return; const T = mot ? [mot] : this.gan(P, q.r, q.loai); this.yeu(T, q.loai, q.muc, q.keo); this.emit('trumTrung', { uid: e.uid, kieu: q.ky, ai: T.map(u => u.uid), keo: q.keo, x: P.x, z: P.z, R: q.r }); }); });
  }
  attack(u) {
    const list = this.targets(u); if (!list.length) return false;
    const e = this.pick(u, list), d = u.d, dmg = u.s.dmg * this.boost(u), ok = o => !o.dead && trung(d, o);
    let to = [{ x: e.x, z: e.z, ...(d.don && this.don(e, d.wind)), fly: e.k.fly, uid: e.uid }];
    if (d.wind && d.kind === 'splash') {   // đòn chậm: vung tay trước, sát thương rơi đúng lúc chạm đất
      const huy = u.huy || 0; this.after(d.wind, () => { if (d.huyDon && (u.huy || 0) !== huy) return; const tam = d.lan && !d.don ? { x: e.x, z: e.z } : to[0]; for (const o of [...this.enemies]) if (ok(o) && (o === e || Math.hypot(o.x - tam.x, o.z - tam.z) <= d.r)) this.strike(u, o, o === e ? dmg : dmg * (d.lan || 1)); });
    } else if (d.kind === 'splash') {
      for (const o of [...this.enemies]) if (ok(o) && Math.hypot(o.x - to[0].x, o.z - to[0].z) <= d.r) this.strike(u, o, o === e ? dmg : dmg * (d.lan || 1));
    } else if (d.phan) {                    // phản xạ: trúng mục tiêu chính, cùng lúc đó chọn các con gần nhất quanh nó, mỗi con chỉ dính một lần
      to[0].uid = e.uid; this.after(d.wind, () => {
        const phu = this.enemies.filter(o => ok(o) && o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 7.4).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z)).slice(0, d.n - 1);
        if (!e.dead) this.strike(u, e, dmg); if (!phu.length) return; this.emit('phanXa', { u, tu: { x: e.x, z: e.z, fly: !!e.k.fly }, toi: phu.map(o => ({ uid: o.uid, x: o.x, z: o.z, fly: !!o.k.fly })) }); this.after(.1, () => phu.forEach(o => { if (!o.dead) this.strike(u, o, dmg * d.phan); }));
      });
    } else if (d.khuyet) {                 // khuyết không gian: trúng mục tiêu chính rồi nứt sang các con gần nó nhất, mỗi con một mức
      to[0].uid = e.uid; const huy = u.huy || 0; this.after(d.wind, () => { if ((u.huy || 0) !== huy) return; const phu = this.enemies.filter(o => ok(o) && o !== e && Math.hypot(o.x - e.x, o.z - e.z) < 7.4).sort((a, b) => Math.hypot(a.x - e.x, a.z - e.z) - Math.hypot(b.x - e.x, b.z - e.z)).slice(0, d.khuyet.length);
        if (!e.dead) this.strike(u, e, dmg); if (!phu.length) return; this.emit('khuyet', { u, tu: { x: e.x, z: e.z, fly: !!e.k.fly }, toi: phu.map(o => ({ uid: o.uid, x: o.x, z: o.z, fly: !!o.k.fly })) }); phu.forEach((o, i) => this.after(.14 * (i + 1), () => { if (!o.dead) this.strike(u, o, dmg * d.khuyet[i]); })); });
    } else if (d.kind === 'chain') {
      let cur = e; const seen = new Set([e]); to = []; let m = dmg;
      for (let i = 0; i < d.n && cur; i++) {
        to.push({ x: cur.x, z: cur.z, fly: cur.k.fly }); const { x, z } = cur; const o = cur, q = m; if (d.wind) this.after(d.wind, () => { if (!o.dead) this.strike(u, o, q); }); else this.strike(u, o, q); m *= .85;
        cur = this.enemies.filter(o => ok(o) && !seen.has(o) && Math.hypot(o.x - x, o.z - z) < 7.4).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
        if (cur) seen.add(cur);
      }
    } else if (d.xuyen) {                   // mũi nước xuyên thẳng: con đang nhắm và con gần nó nhất trên cùng đường bay, cùng độ cao (đất với đất, bay với bay); trúng lần lượt từ gần tới xa
      const l = Math.hypot(e.x - u.x, e.z - u.z) || 1, dx = (e.x - u.x) / l, dz = (e.z - u.z) / l, k = o => (o.x - u.x) * dx + (o.z - u.z) * dz;
      const them = this.enemies.filter(o => o !== e && ok(o) && !!o.k.fly === !!e.k.fly && k(o) > .3 && k(o) <= u.s.range && Math.abs((o.x - u.x) * dz - (o.z - u.z) * dx) < 1.8).sort((a, b) => Math.abs(k(a) - l) - Math.abs(k(b) - l)).slice(0, d.xuyen - 1), hang = [e, ...them].sort((a, b) => k(a) - k(b)), k0 = k(hang[0]);
      to = hang.map(o => ({ x: o.x, z: o.z, fly: o.k.fly, uid: o.uid, tre: o === hang[0] ? 0 : Math.min(.13, .03 + (k(o) - k0) / 90) })); const huy = u.huy || 0; hang.forEach((o, i) => this.after(d.wind + to[i].tre, () => { if (!o.dead && (u.huy || 0) === huy) this.strike(u, o, dmg); }));
    } else if (d.kind === 'line') {
      const l = Math.hypot(e.x - u.x, e.z - u.z) || 1, dx = (e.x - u.x) / l, dz = (e.z - u.z) / l, r = u.s.range, trung = [];
      for (const o of this.enemies) {
        const k = (o.x - u.x) * dx + (o.z - u.z) * dz;
        if (ok(o) && k > -.3 && k <= r && Math.abs((o.x - u.x) * dz - (o.z - u.z) * dx) < 1.8) { if (!d.wind) { this.strike(u, o, dmg); continue; } const t = Math.max(0, k) / r * .3; trung.push({ x: o.x, z: o.z, fly: !!o.k.fly, t }); this.after(d.wind + t, () => { if (!o.dead) this.strike(u, o, dmg); }); }   // lưỡi gió bay .3 giây hết tầm
      }
      to = [{ x: u.x + dx * r, z: u.z + dz * r, ...(d.wind && { trung }) }];
    } else if (d.wind) this.after(d.wind, () => { if (!e.dead) this.strike(u, e, dmg); }); else this.strike(u, e, dmg);
    this.emit('attack', { u, to }); return true;
  }
  step(dt) {
    this.time0 += dt; this.tinhThoi(); if (this.remote) return this.ghost(dt); if (this.over) return; this.tinhSong(dt); this.tinhNhat();
    if (this.active && this.queue.length) {
      this.wait -= dt;
      while (this.wait <= 0 && this.queue.length) { const [t, gap, lane] = this.queue.shift(); this.spawn(t, 0, lane); this.wait += gap; }
    }
    if (!this.active && this.nghi > 0 && (this.nghi -= dt) <= 0) this.startWave();   // hết giờ nghỉ thì tự sang đợt mới
    if (this.active) for (const p of Object.values(this.P)) for (const k in p.ults) p.ults[k] = Math.max(0, p.ults[k] - dt);
    if (this.tasks.length) { const l = this.tasks; this.tasks = []; for (const o of l) (o.t -= dt) > 0 ? this.tasks.push(o) : o.fn(); }
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.pushCd = (e.pushCd || 0) - dt; e.immune = (e.immune || 0) - dt;
      for (const [k, o] of e.dots) { if (k === 'anMon' || k === 'riMau' || k === 'mau' || k === 'nguyet' || k === 'nang' || k === 'chay') { const cu = Math.ceil(o.t - 1e-6); o.t -= dt; if (Math.ceil(o.t - 1e-6) < cu) { const q = o.dps * (o.n || 1); this.emit(k, { e, dmg: q }); this.hit(e, q, o.u, true); } if (o.t <= 1e-6) e.dots.delete(k); if (e.dead) break; continue; } this.hit(e, o.dps * dt, o.u, true); if ((o.t -= dt) <= 0) e.dots.delete(k); }
      if (e.dead) continue;
      if (e.an > 0) e.an -= dt; if (e.choi > 0) e.choi -= dt; if (e.k.heal && e.stunT <= 0 && !(e.choi > 0) && (e.healT -= dt) <= 0) { e.healT = e.k.healMoi || 1.2; this.emit('heal', { e }); for (const o of this.enemies) if (!o.dead && o !== e && !(this.stage.goc && o.k.boss) && Math.hypot(o.x - e.x, o.z - e.z) < (e.k.healR || 8)) o.hp = Math.min(o.max, o.hp + o.max * e.k.heal * (o.k.boss ? .15 : 1)); }
      if ((e.slowT -= dt) <= 0) e.slow = 0;
      if (e.khCh > 0) e.khCh -= dt;
      e.stunT -= dt; if (e.stunT <= 0) e.mong = 0;
      if (e.pull?.T) { const k = Math.min(1, 1 - (e.pull.t - dt) / e.pull.T); e.d = e.pull.d0 + (e.pull.to - e.pull.d0) * k * k * (3 - 2 * k); if ((e.pull.t -= dt) <= 0) { e.d = e.pull.to; e.pull = null; } } else if (e.pull) { e.d += (e.pull.to - e.d) * Math.min(1, dt * 5); if ((e.pull.t -= dt) <= 0) e.pull = null; } else if (e.stunT <= 0 && (!e.tg || e.k.boss) && !(e.nghi > 0)) e.d += this.toc(e) * dt;   // choi: chói mắt nên đi chậm
      if (e.nghi > 0 && !e.k.pha) e.nghi -= dt; if (e.k.to || e.k.pha || e.k.goi) this.kyNang(e, dt); if (e.dead) continue;
      if (e.tg) { this.thaoTung(e, dt); if (e.dead) continue; }
      const P = this.duong(e); Object.assign(e, P.at(e.d));
      if (e.d >= P.len) {
        e.dead = e.leaked = true; if (!this.thu?.batTu) this.lives = Math.max(0, this.lives - (e.k.mang || (e.k.boss ? 10 : 1))); this.emit('leak', { e });
        if (!this.lives) { this.over = 'lose'; this.emit('over', { win: false }); return; }
      }
    }
    for (const u of this.units) {
      if (u.vkT > 0) u.vkT -= dt; if (u.toT > 0) u.toT -= dt; if (u.tamT > 0 && (u.tamT -= dt) <= 0) this.refresh(); if (u.ngT > 0) { u.ngT -= dt; continue; } if (u.d.kind === 'support' || u.d.kind === 'farm') continue;
      u.t -= dt; if (u.frenzy > 0) u.frenzy -= dt; if (u.t <= 0 && this.attack(u)) u.t = u.s.cd / this.nhanh(u) / (u.frenzy > 0 ? 3 : 1);
    }
    if (this.enemies.some(e => e.dead)) this.enemies = this.enemies.filter(e => !e.dead);
    if (this.active && !this.queue.length && !this.enemies.length) {
      this.active = false; const g = this.stage.thuong ? this.stage.thuong(this.wave) : 60 + this.wave * 12; this.earn(g); if (this.stage.nghi && this.wave < this.stage.waves) this.nghi = this.stage.nghi;
      for (const u of this.units) if (u.d.kind === 'farm' && this.P[u.o]) this.P[u.o].money += u.s.gold;
      this.emit('waveEnd', { wave: this.wave, gold: g });
      if (this.wave >= this.stage.waves) { this.over = 'win'; this.emit('over', { win: true }); }
    }
  }
}
