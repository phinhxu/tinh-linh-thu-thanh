// Hiển thị trận đấu bằng Three.js. Luật chơi nằm ở sim.js, thế giới ở world.js, nhân vật chính ở player.js.
import * as THREE from 'three';
import { Sim, HALF_W, HALF_H, PATH_W } from './sim.js';
import { byId } from './data.js';
import { sfx } from './sound.js';
import { buildWorld, height, lam, BOX } from './world.js';
import { Player } from './player.js';
import { ANH, TAM_BUC } from './tuy-chinh.js';
import { COLORS } from './net.js';
import { Vfx } from './vfx.js';
import { ULT, KET_HOP, tamUlt, nhip36 } from './ult.js';
import { makeFigure, pose } from './models.js';
import { ult34 } from './tho-than.js';
import { song34 } from './vfx-tho-than.js';
import { ult2 } from './than-anh.js';
import { ult24 } from './cung-thu.js';
import { ult28 } from './xa-kich.js';
import { ult33 } from './song-xa.js';
import { ult22 } from './khong-lo.js';
import { ult11 } from './loi-quyen.js';
import { tiecNgot, tiec21, vetMat, MatOng, TIEC } from './vfx-flan.js';
import { HoaChuc, hoaVu, tungHoa } from './vfx-bach-hoa.js';
import { HV } from './bach-hoa.js';
import { NhipNhanh, vetNhanh } from './vfx-huyen-am.js';
import { ult13 } from './vfx-den.js';
import { ult1 } from './phong-linh.js';
import { song1 } from './vfx-phong-linh.js';
import { ult5 } from './co-moc.js';
import { song20 } from './vfx-da-diep.js';
import { ult3 } from './thuy-than.js';
import { ult6 } from './lang-thinh.js';
import { ult20 } from './da-diep.js';
import { ult26 } from './tuyet-son.js';
import { ult27 } from './vang-vong.js';
import { CongHuong } from './vfx-vang-vong.js';
import { ult19 } from './hoi-quy.js';
import { ult12 } from './xoa-so.js';
import { ult31, ult32 } from './nhat-nguyet.js';
import { DauNang } from './vfx-thai-duong.js';
import { DauChay } from './vfx-chay.js';
import { DauTrang, NhatNguyetDoi, DauCho } from './vfx-da-nguyet.js';
import { SongSinh, ult35, ult36 } from './song-sinh.js';
import { ult8 } from './lao-thoi-gian.js';
import { dauBai, doQuai } from './vfx-xoa-so.js';
import { BangCham } from './vfx-bang.js';
import { chayMau } from './chay-mau.js';
import { ult23 } from './xuyen-thau.js';
import { ult30 } from './bao-cat.js';
import { ult14 } from './dau-than.js';
import { ult25 } from './bong-bong.js';
import { ult15 } from './ru-ngu.js';
import { ult17 } from './ti-hon.js';
import { ult10 } from './suong-mu.js';
import { vetAnMon, nhipAnMon } from './vfx-bien-suong.js';
import { song5 } from './vfx-co-moc.js';
import { ult18 } from './luu-ly.js';
import { ult37 } from './hoa-than.js';
import { song37 } from './vfx-hoa-than.js';
import { nhip37 } from './ult.js';
import { song18 } from './vfx-luu-ly.js';
import { ult29 } from './mong-du.js';
import { ult4 } from './vfx-mua.js';
import { ult9 } from './luc-si.js';
import { makeMonster, walk } from './monsters.js';
import { quaiRung, diRung, laQuaiRung, GIO } from './quai-rung.js';
import './quai-bien.js';
import './quai-tiem.js';
import './quai-sa-mac.js';
import './quai-lang-mo.js';
import { nhe, chon, nheBanDo, diemAnh } from './lod.js';
import { QuaiRung } from './vfx-rung.js';
import { WORLDS } from './worlds.js';

const G = {
  star: new THREE.OctahedronGeometry(1), shield: new THREE.IcosahedronGeometry(.85, 1), box: BOX,
  ring: new THREE.RingGeometry(.985, 1, 72).rotateX(-Math.PI / 2), disc: new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2),
};
export const ava = id => ANH[id] ? `<img class="ava" src="${ANH[id]}${BAN}" alt="" draggable="false">` : `<img src="${art(id)}" alt="" draggable="false">`;
const BAN = new URL(import.meta.url).search; // số phiên bản, để trình duyệt không dùng lại ảnh cũ
export const art = id => `assets/units/${String(id).padStart(2, '0')}.webp${BAN}`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), snap = v => Math.round(v * 2) / 2, BIG = 1.75;

// Phần dùng chung cho trận thật và khung xem chiêu
// Vòng, vũng dưới chân nhân vật (tấm phẳng dùng DUOI) luôn nằm phẳng trên mặt đất dù thân nghiêng, ngả, nhún hay nhảy; chỉ giữ lại hướng quay ngang và chỗ đứng
const _A = new THREE.Matrix4(), _M = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _y = new THREE.Quaternion(), _f = new THREE.Vector3(), _d = new THREE.Vector3(), LEN = new THREE.Vector3(0, 1, 0);
const phangDat = o => {
  if (!o.phang) { o.phang = []; o.g.traverse(m => { if (!m.isMesh || !m.material.stencilWrite || m.material.stencilFunc !== THREE.NotEqualStencilFunc) return; m.geometry.boundingBox || m.geometry.computeBoundingBox(); const B = m.geometry.boundingBox; if (B.max.y - B.min.y < .02) { m.matrixAutoUpdate = false; o.phang.push(m); } }); }
  if (!o.phang.length) return; o.body.updateWorldMatrix(true, false);
  for (const m of o.phang) { m.parent.updateWorldMatrix(true, false); _A.copy(o.body.matrixWorld).invert().multiply(m.parent.matrixWorld); if (Math.abs(_A.determinant()) < 1e-7) continue; _A.decompose(_p, _q, _s); _f.set(0, 0, 1).applyQuaternion(_q); _y.setFromAxisAngle(LEN, Math.atan2(_f.x, _f.z)); _d.copy(m.position).multiply(_s).applyQuaternion(_y).add(_p); _d.y = .05; const chim = Math.max(.001, Math.min(1, 1 + (_p.y + .3) / 1.4)); _s.multiply(m.scale); _s.x *= chim; _s.z *= chim;   // thân chìm xuống đất (Thần Ảnh) thì vòng khép lại theo
     _M.compose(_d, _y.multiply(m.quaternion), _s); m.matrix.copy(_A.invert()).multiply(_M); m.matrixWorldNeedsUpdate = true; }
};
// Tắt hiệu ứng chiêu cho máy yếu: các sự kiện chỉ để vẽ chiêu của nhân vật thì bỏ qua. Sát thương, máu, tiếng và luật chơi không đổi
const CHI_VE = new Set(['anNo', 'nguyetCan', 'nguyetNo', 'nguyetDa', 'nhatThuc', 'bolt', 'cotDa', 'thachGiu', 'songThan', 'tuaVe', 'giaoHuong', 'songSao', 'phongLuan', 'cuon', 'niuChan', 'phanXa', 'khuyet', 'songHong', 'thienKhai', 'ngu', 'acMong', 'phongMui']);
const DANG_CHIEU = ['hd', 'hu', 'vd', 'xs', 'gh', 'nl', 'nd', 'tk', 'hk', 'tg', 'hq', 'tm', 'tv', 'ts', 'bk', 'vb', 'mc', 'tb', 'tt', 'vm', 'kg', 'am', 'tn', 'pq', 'td', 'mv', 'nt', 'bl', 'gd', 'ev', 'ct', 'dc'];      // đồng hồ dáng tuyệt chiêu của từng người
export class View {
  constructor(canvas, overlay, sim, hooks) {
    this.hooks = hooks; this.sim = sim; this.st = this.sim.stage;
    this.speed = 1; this.acc = 0; this.placing = null; this.selected = null;
    this.uv = new Map(); this.ev = new Map(); this.pops = []; this.time = 0; this.shake = 0;
    this.canvas = canvas; this.overlay = overlay; this.ctx = overlay.getContext('2d'); this.keys = new Set(); this.stick = { x: 0, y: 0 };
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true });
    r.setPixelRatio(Math.min(matchMedia('(pointer:coarse)').matches ? 1.5 : 2, devicePixelRatio)); r.shadowMap.enabled = true;
    this.scene = new THREE.Scene(); this.vfx = new Vfx(this.scene); this.lop = new THREE.Group(); this.scene.add(this.lop); this.matOng = new MatOng(this.lop); this.bang = new BangCham(this.lop); this.nhip = new NhipNhanh(this.lop); this.hoaChuc = new HoaChuc(this.lop); this.congHuong = new CongHuong(this.lop); this.songSinh = new SongSinh(this.lop); this.nhatNguyet = new NhatNguyetDoi(this.lop); this.dauTrang = new DauTrang(this.lop); this.dauCho = new DauCho(this.lop); this.dauNang = new DauNang(this.lop); this.dauChay = new DauChay(this.lop); this.rung = new QuaiRung(this.vfx); this.vfx.cao = (x, z) => this.sim.cao?.(x, z) || 0; this.vfx.may = () => this.cam.quaternion; this.vfx.eyeN = () => this.cam.position; this.vfx.cam = this.cam; this.vfx.camN = () => this.cam; this.vfx.noi = uid => this.uv?.get(uid)?.J; this.vfx.quai = uid => this.ev?.get(uid); this.vfx.ds = () => this.sim.enemies.filter(e => !e.dead).slice(0, 24).map(e => ({ uid: e.uid, x: e.x, z: e.z, fly: e.k.fly })); this.vfx.nguoi = pid => pid === this.sim.me ? this.player?.pos : this.friends?.get(pid)?.p.pos; this.vfx.quake = t => { this.shake = Math.max(this.shake, t); }; this.cam = new THREE.PerspectiveCamera(58, 1, .3, 900);
  }
  // tắt: chiêu đang bay dở được tua nhanh tới hết để dọn sạch ngay, nhân vật và quái trở về dáng thường
  datVfx(bat) {
    const cu = this.tat; this.tat = !bat; this.lop.visible = bat; if (bat || cu) return; this.tint = null; const P = this.pops, L = this.shake;
    for (let i = 0; i < 48 && (this.vfx.list.length || this.vfx.later.length); i++) try { this.vfx.update(.25); } catch (e) { console.warn(e); this.vfx.clear(); }
    this.pops = P; this.shake = Math.min(L, .1); for (const o of this.uv.values()) { o.atk = 9; for (const k of DANG_CHIEU) if (o[k] != null) o[k] += 30; for (const k of ['ta', 'sx']) if (o[k]) o[k].t += 30; }
    for (const o of this.ev.values()) { if (o.anT > 0) o.anT = 0; o.cuon = o.can = 0; o.ngu = 0; }
  }
  nheHinh() {                      // chọn mức chi tiết theo cỡ đang thấy, và vẽ lại bóng đổ tối đa 30 lần mỗi giây
    const h = this.r.domElement.height, c = this.cam; for (const L of [this.uv, this.ev]) for (const o of L.values()) if (o.lod) { const p = o.g.position; chon(o.lod, diemAnh(c, h, p.x, p.y + 1.5, p.z)); }
    const t = performance.now(), S = this.r.shadowMap; S.autoUpdate = false; if (t - (this.bongT || 0) > 28) { this.bongT = t; S.needsUpdate = true; }
  }
  resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight; this.w = w; this.h = h;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 68 : 58; this.cam.updateProjectionMatrix();
    const p = this.dpr = Math.min(2, devicePixelRatio); this.overlay.width = w * p; this.overlay.height = h * p;
  }
  mesh(geo, color, x, y, z, sx, sy = sx, sz = sx, parent = this.scene) {
    const m = new THREE.Mesh(geo, lam(color)); m.position.set(x, y, z); m.scale.set(sx, sy, sz);
    m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  }
  addUnit(u) {
    const g = new THREE.Group(); g.position.set(u.x, u.y0 = this.sim.cao(u.x, u.z), u.z);
    const { root: body, J } = makeFigure(u.id); body.traverse(m => { m.userData.u = u; });
    // đứng yên, mặt quay về đoạn đường gần nhất
    let near = 1e9, face = 0; for (const D of [this.sim.path, this.sim.path2]) if (D) for (let d = 0; d < D.len; d += 1) { const p = D.at(d), q = Math.hypot(p.x - u.x, p.z - u.z); if (q < near) { near = q; face = Math.atan2(p.x - u.x, p.z - u.z); } }
    body.rotation.y = face; g.add(body); this.scene.add(g); this.uv.set(u.uid, { g, body, J, u, pop: 0, atk: 9, face, side: 1, lod: nhe(body) });
  }
  addEnemy(e) {
    const k = e.k, g = new THREE.Group(), moi = laQuaiRung(k.art), { root, J } = moi ? quaiRung(k.art, k.elite) : makeMonster(k.art); root.rotation.y = Math.PI / 2; g.add(root);
    g.scale.setScalar(k.size * BIG * (k.boss ? .6 + .4 * this.sim.stage.bossHp : 1)); g.position.set(e.x, 0, e.z); this.scene.add(g); const o = { g, J, e, bob: Math.random() * 6, lod: nhe(g) }; if (moi) this.rung.moi = 1;
    if (k.shield && !moi) { o.bubble = new THREE.Mesh(G.shield, new THREE.MeshBasicMaterial({ color: '#8fe8ff', transparent: true, opacity: .35, depthWrite: false })); o.bubble.position.y = .7; g.add(o.bubble); }
    this.ev.set(e.uid, o);
  }
  burst(x, y, z, color, n, pow) { this.vfx.burst(new THREE.Vector3(x, y, z), color, n, pow); }
  caoCua(u) { const o = this.uv.get(u.uid); if (!o.cao) { o.J.head.updateWorldMatrix(true, true); o.cao = Math.min(6.5, new THREE.Box3().setFromObject(o.J.head, true).max.y - (u.y0 || 0)); } return o.cao; }
  // đồng đội biết đánh trong tầm Kẹo Ngọt, kèm cô có cấp cao nhất phủ tới (f) và chiều cao để đặt hiệu ứng trên đầu
  dongDoi() { const L = this.sim.units.filter(u => u.d.tiec && u.s).sort((a, b) => b.level - a.level); return this.sim.units.filter(u => u.d.dmg && this.uv.has(u.uid)).map(u => { const f = L.find(q => Math.hypot(q.x - u.x, q.z - u.z) <= q.s.range); if (!f) return null; const o = this.uv.get(u.uid);  return { uid: u.uid, x: u.x, z: u.z, y: u.y0 || 0, h: this.caoCua(u), f }; }).filter(Boolean); }
  moTiec() { if (this.tat) return;                       // Tiệc Ngọt Sức Mạnh: mỗi Kẹo Ngọt cổ vũ và buff trong tầm của mình
    const all = this.dongDoi(); for (const u of this.sim.units.filter(u => u.d.tiec && this.uv.has(u.uid))) { const q = this.uv.get(u.uid), ban = all.filter(b => b.f === u); q.tn = 0; q.atk = 9; tiecNgot(this.vfx, u, ban);
    const say = `+${Math.round((u.s?.buff || 0) * 100)}% ST`; for (const b of ban) { const t = TIEC.song + Math.hypot(b.x - u.x, b.z - u.z) / TIEC.lan + .6; this.uv.get(b.uid).mat = this.time + t; this.vfx.wait(t, () => this.pop(b.x, b.h + 1.6 + b.y, b.z, say, '#ffd75e', 1)); } }
  }
  attackFx({ u, to }) {
    const o = this.uv.get(u.uid); if (!o) return; if (this.tat) { o.face = Math.atan2(to[0].x - u.x, to[0].z - u.z); return void (this.demo || sfx(u.d.kind)); } o.atk = 0;
    const V = (p, y) => new THREE.Vector3(p.x, y ?? (p.fly ? 4.6 : 1.2), p.z), from = V(u, (u.id === 1 ? 2.7 : 2.2) + (u.y0 || 0)), c = u.d.color, first = V(to[0]);
    o.face = Math.atan2(first.x - u.x, first.z - u.z); o.side *= -1; u.ben = o.side; u.trung = to[0].trung; o.muc = to[0].uid; o.J.xa = Math.hypot(first.x - u.x, first.z - u.z) / o.body.scale.x;
    this.vfx.cast(u, from, to.map(t => Object.assign(V(t), { uid: t.uid })), this.cam.position); if (this.matOng.k > .5 && this.matOng.ban?.some(b => b.uid === u.uid)) this.vfx.wait((u.d.wind || 0) * .6, () => vetMat(this.vfx, from, first)); if (this.nhip.co.get(u.uid)?.k > .5) this.vfx.wait((u.d.wind || 0) * .6, () => vetNhanh(this.vfx, this.nhip, o, first));
    if (!this.demo) sfx(u.d.kind);
  }
  pop(x, y, z, text, color, big) { if (this.pops.length < 60) this.pops.push({ p: new THREE.Vector3(x, y, z), text, color, big, t: 0, ox: (Math.random() - .5) * 18 }); }
  events() {
    this.hooks.out?.(this.sim.events);
    for (const v of this.sim.events) if (!(this.tat && CHI_VE.has(v.type))) switch (v.type) {
      case 'place': if (!this.uv.has(v.u.uid)) this.addUnit(v.u); if (v.u.id === 7 && !this.tat) tungHoa(this.vfx, v.u, 10); else this.burst(v.u.x, .6 + (v.u.y0 || 0), v.u.z, v.u.d.color, 10); if (v.u.d.tiec && this.sim.active) this.moTiec(); sfx('place'); this.hooks.change(); break;
      case 'upgrade': { const o = this.uv.get(v.u.uid); if (o && v.u.id !== 7) o.pop = .3; } if (v.u.id === 7 && !this.tat) tungHoa(this.vfx, v.u); else this.burst(v.u.x, 1 + (v.u.y0 || 0), v.u.z, '#ffd75e', 14, 4); sfx('up'); this.hooks.viec?.('cap', v.u); this.hooks.change(); break;
      case 'sell': { const o = this.uv.get(v.u.uid); if (o) this.scene.remove(o.g); this.uv.delete(v.u.uid); if (this.selected?.uid === v.u.uid) this.selected = null; sfx('coin'); this.hooks.change(); break; }
      case 'bien': this.burst(v.x, 1.6 + v.y, v.z, v.mau, 14, 3); this.hooks.change(); break;
      case 'spawn': if (!this.ev.has(v.e.uid)) this.addEnemy(v.e); if (laQuaiRung(v.e.k.art) && !this.demo) this.rung.ra(v.e); if (v.e.k.boss) {  sfx('boss'); } break;
      case 'hit': { const o = this.ev.get(v.e.uid); if (o?.J.root) o.J.dn = 1; } if (v.dmg >= 1) this.pop(v.e.x, (v.e.k.fly ? 5.6 : 2.4) * Math.max(1, v.e.k.size * .8), v.e.z, short(v.dmg), '#fff'); break;
      case 'anMon': { const o = this.ev.get(v.e.uid); if (o && !this.tat) nhipAnMon(this.vfx, o); if (v.dmg >= 1) this.pop(v.e.x, (v.e.k.fly ? 5.2 : 2) * Math.max(1, v.e.k.size * .8), v.e.z, short(v.dmg), '#cdb6ff'); break; }
      case 'mau': case 'riMau': { const o = this.ev.get(v.e.uid); if (o) o.dauS = o.mauS = 1; if (v.dmg >= 1) this.pop(v.e.x, (v.e.k.fly ? 5.2 : 2) * Math.max(1, v.e.k.size * .8), v.e.z, short(v.dmg), '#ff5a70'); break; }
      case 'nguyet': { const o = this.ev.get(v.e.uid); if (o) o.catK = o.mauS = 1; if (v.dmg >= 1) this.pop(v.e.x, (v.e.k.fly ? 5.2 : 2) * Math.max(1, v.e.k.size * .8), v.e.z, short(v.dmg), '#c9b6ff'); break; }
      case 'chay': { const o = this.ev.get(v.e.uid); if (o) o.chayK = 1; if (v.dmg >= 1) this.pop(v.e.x, (v.e.k.fly ? 5.2 : 2) * Math.max(1, v.e.k.size * .8), v.e.z, short(v.dmg), '#ff9a3c'); break; }
      case 'nang': { const o = this.ev.get(v.e.uid); if (o) o.nangK = 1; if (v.dmg >= 1) this.pop(v.e.x, (v.e.k.fly ? 5.2 : 2) * Math.max(1, v.e.k.size * .8), v.e.z, short(v.dmg), '#ffd06a'); break; } case 'anNo': this.vfx.anNo(v); break;
      case 'nguyetCan': { const o = this.ev.get(v.uid); if (o) { o.can = .32; o.canK = 1; } this.vfx.nguyetCan(v); break; } case 'nguyetNo': this.vfx.nguyetNo(v); break; case 'nguyetDa': break; case 'nhatThuc': this.nnAn = 2.5; this.vfx.nho = !!this.demo; this.vfx.nhatThuc(v); break; case 'nnCho': { const o = this.uv.get(v.uid); if (o) this.pop(o.u.x, (o.u.y0 || 0) + this.caoCua(o.u) + 2.4, o.u.z, o.u.id === 31 ? 'Nguyệt Chờ' : 'Nhật Chờ', o.u.id === 31 ? '#ffd98a' : '#cdb8ff', 1); } break; case 'nhatNguyetDoi': this.hooks.toast('Nhật Nguyệt Luân Phiên: Dạ Nguyệt và Thái Dương đã thành cặp'); break;
      case 'khien': { const o = this.ev.get(v.e.uid); if (o) o.khD = 1; if (v.dmg >= 1) this.pop(v.e.x, 2.6 * Math.max(1, v.e.k.size * .8), v.e.z, short(v.dmg), '#8ff4ff'); break; } case 'khienVo': this.pop(v.e.x, 4, v.e.z, 'Vỡ khiên', '#b8fff6', 1); this.rung.voKhien(v.e); break; case 'ne': this.pop(v.e.x, 3.2, v.e.z, 'Né', '#c8c0ff'); this.rung.ne(v.e); break;
      case 'noKem': this.rung.noKem(v, this.uv); for (const i of v.ai) { const q = this.uv.get(i); if (q) this.vfx.wait(.25, () => this.pop(q.u.x, (q.u.y0 || 0) + this.caoCua(q.u) + 1, q.u.z, v.doc ? 'Trúng độc' : 'Đánh chậm', v.doc ? '#c8ff8a' : '#fff0c0', 1)); } break;
      case 'goiQuai': this.rung.goiQuai(v); break;
      case 'phunTo': this.rung.phunTo(v, this.uv); for (const i of v.ai) { const q = this.uv.get(i); if (q) this.vfx.wait(.5, () => this.pop(q.u.x, (q.u.y0 || 0) + this.caoCua(q.u) + 1, q.u.z, v.loai === 'tam' ? 'Giảm tầm' : 'Dính tơ', '#e0b0ff', 1)); } break; case 'trumDanh': this.rung.trumDanh(v, this.uv); if (!this.demo) sfx(v.kieu === 'goi' ? 'gam' : 'dap'); break;
      case 'trumTrung': for (const i of v.ai) { const q = this.uv.get(i); if (q) { if (v.kieu === 're') q.u.toRe = 1; if (v.kieu === 'mua' || v.kieu === 'bao') q.u.toRe = 2; this.pop(q.u.x, (q.u.y0 || 0) + this.caoCua(q.u) + 1, q.u.z, { re: 'Rễ trói', muc: 'Giảm tầm', quan: 'Bị quấn', mua: 'Đánh chậm', nhot: 'Bị nhốt', mo: 'Bị nhốt', bao: 'Đánh chậm' }[v.kieu] || 'Choáng', v.kieu === 're' ? '#b8ffb0' : v.kieu === 'muc' || v.kieu === 'quan' || v.kieu === 'mo' ? '#d8b0ff' : v.kieu === 'mua' ? '#ffc0d8' : '#ffe08a', 1); } } break;
      case 'phaTrum': v.e.ph = v.ph; this.rung.phaTrum(v.e); this.hooks.toast(`${v.e.k.name}: giai đoạn ${v.ph}, ${v.e.k.pha.ten[v.ph - 1]}`); sfx('gam'); break; case 'mien': this.pop(v.e.x, 9, v.e.z, 'Không thể lay chuyển', '#ffe08a', 1); if (v.e.k.pha) this.rung.mien(v.e); break;
      case 'block': this.pop(v.e.x, 3, v.e.z, 'Giáp chặn', '#a8ecff'); if (laQuaiRung(v.e.k.art)) { this.rung.chan(v.e); break; } this.vfx.ring(v.e, 2, '#a8ecff', .3); break;
      case 'heal': if (laQuaiRung(v.e.k.art)) { this.rung.hoiMau(v.e, this.sim.enemies.filter(o => !o.dead && o.uid !== v.e.uid && o.hp < o.max && Math.hypot(o.x - v.e.x, o.z - v.e.z) < (v.e.k.healR || 8)).map(o => o.uid)); break; } this.vfx.ring(v.e, 8, '#8fff9a', .7, 'ring', .5); this.vfx.rise(v.e, 5, '#8fff9a', { n: 6, s: .22, h: 3 }); break;
      case 'crit': this.pop(v.e.x, 4, v.e.z, 'Chí mạng', '#ffd75e', 1); break;
      case 'exec': this.pop(v.e.x, 3.6, v.e.z, 'Xóa', '#e0a5ff', 1); break;
      case 'attack': this.attackFx(v); break;
      case 'bolt': this.vfx.thunder(v); break; case 'cotDa': this.vfx.cotDa(v); break; case 'thachGiu': this.vfx.thachGiu(v); break; case 'songThan': this.vfx.songThan(v); break; case 'tuaVe': if (v.c5) for (const w of [0, .7]) this.vfx.wait(w, () => { for (const i of v.ai) { const o = this.ev.get(i); if (o) o.cuon = .8; } }); this.vfx.tuaVe(v); break; case 'giaoHuong': { const lay = i => { const o = this.uv.get(i); return o && { x: o.u.x, y: o.u.y0 || 0, z: o.u.z, h: this.caoCua(o.u) }; }; this.vfx.congHuong({ ...v, y: this.uv.get(v.uid)?.u.y0 || 0 }, lay); for (const [i, q] of v.ai) this.vfx.wait(q + .1, () => { const o = lay(i); if (!o) return; this.pop(o.x, o.y + o.h + 1.7, o.z, `+${Math.round(v.nhanh * 100)}% tốc đánh`, '#ffe3f5', 1); this.vfx.wait(.28, () => this.pop(o.x, o.y + o.h + 1.2, o.z, `+${Math.round(v.manh * 100)}% ST`, '#ff8fd2', 1)); }); break; } case 'songSao': this.vfx.songSao(v); break; case 'phongLuan': this.vfx.phongLuan(v); break; case 'cuon': { const o = this.ev.get(v.uid); if (o) o.cuon = .8; break; } case 'niuChan': for (const i of v.ai) { const o = this.ev.get(i); if (o) o.vang = this.time + v.T; } this.vfx.niuChan(v); break; case 'phanXa': this.vfx.phanXa(v); break; case 'khuyet': this.vfx.khuyet(v); break; case 'songHong': this.vfx.songHong({ ...v, y: this.uv.get(v.uid)?.u.y0 || 0 }); { const o = this.uv.get(v.uid); if (o) { o.atk = 0; o.moc = Math.max(o.moc || 0, 1.6); } } break; case 'thienKhai': { const lay = i => { const o = this.uv.get(i); return o && { x: o.u.x, y: o.u.y0 || 0, z: o.u.z, h: this.caoCua(o.u) }; }; this.vfx.thienKhai({ ...v, y: this.uv.get(v.uid)?.u.y0 || 0 }, lay); const N = nhip36({ level: v.lv }); for (const [i, g, , , ch] of v.ai) this.vfx.wait(N.no + .05, () => { const o = lay(i); if (o) this.pop(o.x, o.y + o.h + 2.5, o.z, `${ch ? 'Cộng hưởng ' : ''}-${g} giây hồi chiêu`, '#ffe3ef', 1); }); break; } case 'songSinh': this.hooks.toast('Song Sinh Nguyên Thủy đã được công nhận: Hư Không và Hi Vọng cộng hưởng'); break; case 'tinh': { const o = this.ev.get(v.uid); if (o) o.ngu = 0; break; } case 'ngu': for (const [i, l] of v.ai) { const o = this.ev.get(i); if (o) o.ngu = this.time + l; } this.vfx.nguGat(v); break; case 'ngungTG': for (const [i, l] of v.ai) { const o = this.ev.get(i); if (o) { o.ngT = this.time + l; o.ngP = null; } } break; case 'acMong': this.vfx.giamCam(v); break; case 'phongMui': this.vfx.phongMui(v); break;
      case 'gold': this.pop(v.u.x, 5.5, v.u.z, `+${v.gold} vàng`, '#ffd75e', 1); if (!this.demo) sfx('coin'); this.hooks.change(); break;
      case 'ult': {
        if (this.tat) { const o = this.uv.get(v.u.uid); if (o && (v.at.x !== v.u.x || v.at.z !== v.u.z)) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); if (!v.phu) { sfx('ult'); this.hooks.ult?.(v.u, v.U); this.hooks.viec?.('ulti', v.u); } break; }
        const o = this.uv.get(v.u.uid), D = this.demo; if (o) { o.atk = 0; o.pop = .5; if (v.u.id === 13) { o.pq = 0; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 3) { o.hu = 0; o.hu5 = v.u.level >= 5; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 20) { o.vd = 0; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 32) { o.nl = 0; o.nlL = v.u.level; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 31) { o.nd = 0; o.ndL = v.u.level; o.atk = 9; o.pop = 0; } if (v.u.id === 36) { o.tk = 0; o.tkL = v.u.level; o.moc = v.u.level >= 5 ? 4.4 : v.u.level >= 4 ? 3 : 2.3; o.atk = 9; o.pop = 0; } if (v.u.id === 35) { o.hk = 0; o.hkL = v.u.level; o.moc = v.u.level >= 5 ? 4 : v.u.level >= 4 ? 3 : 2.4; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 37) { o.ht = 0; o.htL = v.u.level; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 8) { o.tg = 0; o.tgL = v.u.level; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 27) { o.gh = 0; o.atk = 9; o.pop = 0; } if (v.u.id === 12) { o.xs = 0; o.xs5 = v.u.level >= 5; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 19) { o.hq = 0; o.hq5 = v.u.level >= 5; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 23) { o.tm = 0; o.tm5 = v.u.level >= 5; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 26) { o.tv = 0; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 30) { o.ts = 0; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 14) { o.bk = 0; o.atk = 9; o.pop = 0; o.muc = v.uid; o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); o.J.xa = Math.hypot(v.at.x - v.u.x, v.at.z - v.u.z) / o.body.scale.x; } if (v.u.id === 25) { o.vb = 0; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 15) { o.mc = 0; o.atk = 9; o.pop = 0; } if (v.u.id === 17) { o.tb = 0; o.atk = 9; o.pop = 0; } if (v.u.id === 10) { o.tt = 0; o.atk = 9; o.pop = 0; } if (v.u.id === 5) { o.vm = 0; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 18) { o.kg = 0; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 29) { o.am = 0; o.am5 = v.u.level >= 5; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 1) { o.td = 0; o.tdL = v.u.level; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 4) { o.mv = 0; o.atk = 9; o.pop = 0; o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 9) { o.nt = 0; o.atk = 9; o.pop = 0; o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 11) { o.bl = 0; o.atk = 9; o.pop = 0; o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 22) { o.gd = 0; o.atk = 9; o.pop = 0; } if (v.u.id === 33) { o.sx = { t: 0, c5: v.u.level >= 5, c: { x: v.at.x, z: v.at.z } }; o.atk = 9; o.pop = 0; } if (v.u.id === 28) { o.ev = 0; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 24) { o.ct = 0; o.atk = 9; o.pop = 0; } if (v.u.id === 2) { const dx = v.u.x - v.at.x, dz = v.u.z - v.at.z, l = Math.hypot(dx, dz) || 1; o.ta = { t: 0, c5: v.u.level >= 5, x: -dx + dx / l * 1.5, z: -dz + dz / l * 1.5 }; o.atk = 9; o.pop = 0; } if (v.u.id === 6) { o.hd = 0; o.hd5 = v.u.level >= 5; o.atk = 9; o.pop = 0; if (v.at.x !== v.u.x || v.at.z !== v.u.z) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); } if (v.u.id === 34) { o.dc = 0; o.dc5 = v.u.level >= 5; if ((v.at.x !== v.u.x || v.at.z !== v.u.z)) o.face = Math.atan2(v.at.x - v.u.x, v.at.z - v.u.z); o.atk = 9; o.pop = 0; } } this.tint = v.u.id === 36 || v.u.id === 31 || v.u.id === 32 ? null : { c: v.U.tint, t: 0, T: v.u.id === 8 ? (v.u.level >= 5 ? 4.4 : v.u.level >= 4 ? 3.4 : 2.4) : v.u.id === 12 ? (v.u.level >= 5 ? 4.4 : 2.6) : v.u.id === 2 && v.u.level >= 5 ? 3.7 : v.u.id === 29 && v.u.level >= 5 ? 4.2 : v.u.id === 29 ? 3 : v.u.id === 18 ? 2.6 : v.u.id === 5 ? 2.7 : [1, 2, 4, 9, 10, 13, 14, 15, 17, 11, 19, 20, 22, 24, 25, 26, 27, 28, 30, 33, 34, 35, 36, 37].includes(v.u.id) ? 1.1 : 2.2 };
        this.vfx.ult(v.u.id, { u: v.u, a: new THREE.Vector3(v.u.x, 2.4 + (v.u.y0 || 0), v.u.z), c: new THREE.Vector3(v.at.x, 0, v.at.z), foes: v.foes, allies: v.allies, uid: v.uid, W: D ? 18 : HALF_W, H: D ? 9 : 26, R: v.U.tam ? v.u.s.range * v.U.tam : D ? 13 : v.u.s.range * 2, dome: D ? 14 : 44 }, this.cam.position);
        if (v.phu) break; if (!D) sfx('ult'); this.hooks.ult?.(v.u, v.U); this.hooks.viec?.('ulti', v.u); break;
      }
      case 'kill': if (!(this.ev.get(v.e.uid)?.anT > 0) && !this.ev.get(v.e.uid)?.dangXoa) if (laQuaiRung(v.e.k.art)) this.rung.chet(v.e); else this.burst(v.e.x, v.e.k.fly ? 4.6 : 1.2, v.e.z, v.e.k.color, v.e.k.boss ? 40 : 7, v.e.k.boss ? 7 : 3); if (!this.demo) this.pop(v.e.x, 2, v.e.z, '+' + v.gold, '#ffd75e'); if (!this.demo) sfx('kill'); this.hooks.change(); break;
      case 'leak': this.shake = .5; this.burst(v.e.x, 1.5, v.e.z, '#ff5b6e', 14, 4); sfx('leak'); this.hooks.change(); break;
      case 'wave': this.moTiec(); sfx('wave'); this.hooks.change(); break;
      case 'waveEnd': for (const u of this.sim.units) if (u.d.kind === 'farm') { const o = this.uv.get(u.uid); if (!this.tat) { if (o) o.atk = 0; this.vfx.pulse(u, new THREE.Vector3(u.x, 2.4, u.z), []); } this.pop(u.x, 5.6, u.z, `+${u.s.gold} vàng`, '#ffd75e', 1); } this.hooks.toast(`Xong đợt ${v.wave}, thưởng ${v.gold} vàng`); sfx('coin'); this.hooks.change(); break;
      case 'over': this.hooks.over(v.win); break;
    }
    this.sim.events.length = 0;
  }
  loop(now) {
    if (!this.alive) return; requestAnimationFrame(this.loop);
    const dt = Math.min(this.hooks.live?.() ? .3 : .05, (now - this.last) / 1000); this.last = now; this.frame(dt);
  }
  status(g) {
    const stun = new THREE.Group(), mat = c => { this.sm ||= {}; return this.sm[c] ||= new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .85 }); };
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(G.star, mat('#ffe14d')), a = i / 3 * 6.283; m.position.set(Math.cos(a) * .6, 0, Math.sin(a) * .6); m.scale.setScalar(.16); stun.add(m); }
    stun.visible = false; g.add(stun); return { stun };
  }
  // Hư Không và Hi Vọng đứng cách nhau không quá 8 mét thì kết đôi: thiên thể sau lưng quay về nhau, giữa hai người hiện thiên thể hợp nhất. Chỉ là hình ảnh
  chiEm(dt) {
    const L = this.sim.units.filter(u => u.id === 35 && this.uv.has(u.uid)), E = this.sim.units.filter(u => u.id === 36 && this.uv.has(u.uid)), doi = new Map(), cap = [], that = this.sim.capSong(); if (that && this.uv.has(that.A.uid) && this.uv.has(that.B.uid)) { doi.set(that.A, that.B); doi.set(that.B, that.A); } for (const a of L) if (!doi.has(a)) { let g = null, m = 8; for (const b of E) if (!doi.has(b)) { const l = Math.hypot(a.x - b.x, a.z - b.z); if (l <= m) { m = l; g = b; } } if (g) { doi.set(a, g); doi.set(g, a); } }
    // người chị tung tuyệt chiêu thì mở hết cánh, em đứng gần cũng mở cánh theo
    for (const u of [...L, ...E]) { const o = this.uv.get(u.uid), b = doi.get(u), ob = b && this.uv.get(b.uid); o.moc = Math.max(0, (o.moc || 0) - dt); o.J.moc = Math.max(0, Math.min(1, (o.J.moc || 0) + (o.moc > 0 || ob?.moc > 0 ? dt / .5 : -dt / .9))); o.J.doi = Math.max(0, Math.min(1, (o.J.doi || 0) + (b ? dt / 1.6 : -dt / .8))); if (b) { const g = o.body.rotation.y, x = b.x - u.x, z = b.z - u.z, l = Math.hypot(x, z) || 1; o.J.phia = { x: (Math.cos(g) * x - Math.sin(g) * z) / l }; } }
    for (const a of L) { const b = doi.get(a), oa = this.uv.get(a.uid); oa.J.cong = Math.max(0, Math.min(1, (oa.J.cong || 0) + (that?.A === a ? dt / 1.4 : -dt / .8))); if (b) this.uv.get(b.uid).J.cong = oa.J.cong; if (b && oa.J.cong > 0) cap.push({ c5: !!that?.c5, ngoc: oa.J.vat, tim: this.uv.get(b.uid).J.vat,  khoa: a.uid + '-' + b.uid, A: { x: a.x, y: a.y0 || 0, z: a.z }, B: { x: b.x, y: b.y0 || 0, z: b.z }, moc: Math.min(this.uv.get(a.uid).J.moc, this.uv.get(b.uid).J.moc), d: Math.min(oa.J.cong, this.uv.get(b.uid).J.doi) }); } if (!this.tat) this.songSinh.update(cap, this.time, this.cam.position);
  }
  // Dạ Nguyệt và Thái Dương: chỉ cặp được công nhận mới có dấu; đứng cách nhau không quá 9 mét thì có thêm hiệu ứng nối (chỉ là hình ảnh, nội tại không cần đứng gần)
  nhatNguyetDoi(dt) { if (this.tat) return; const c = this.sim.capNhat(), a = c && this.uv.get(c.A.uid), b = c && this.uv.get(c.B.uid), q = this.nn ||= { k: 0, moc: 0 }, gan = a && b && !(this.nnAn > 0) && Math.hypot(c.A.x - c.B.x, c.A.z - c.B.z) <= 9; if (this.nnAn > 0) this.nnAn -= dt;      // đang có Nhật Thực thì hiệu ứng nối lùi đi cho dễ nhìn
     if (gan) { q.a = a; q.b = b; q.c5 = c.c5; } q.k = Math.max(0, Math.min(1, q.k + (gan ? dt / 1.3 : -dt / .7))); q.moc = Math.max(0, Math.min(1, q.moc + (this.sim.nnCho && gan ? dt / .8 : -dt / 1))); const L = []; if (q.k > 0 && q.a && q.b) { const P = o => ({ x: o.u.x, y: o.u.y0 || 0, z: o.u.z }); L.push({ khoa: 'nn', A: P(q.a), B: P(q.b), d: q.k, moc: q.moc * .5, c5: q.c5, ngoc: q.a.J.ngoc, tim: q.b.J.ngoc }); } this.nhatNguyet.update(L, this.time, this.cam.position);
    this.dauCho.update(a && b ? [[a, 1], [b, 0]].map(([o, h]) => ({ uid: o.u.uid, x: o.u.x, y: o.u.y0 || 0, z: o.u.z, cao: this.caoCua(o.u), h, cho: this.sim.nnCho === o.u.uid })) : [], this.time, this.cam.position, dt); }
  // cập nhật nhân vật, quái và hiệu ứng trạng thái
  actors(gdt, dt) {
    for (const u of this.sim.units) if (!this.uv.has(u.uid)) this.addUnit(u);
    if (this.uv.size > this.sim.units.length) { const has = new Set(this.sim.units.map(u => u.uid)); for (const [id, o] of this.uv) if (!has.has(id)) { this.scene.remove(o.g); this.uv.delete(id); if (this.selected === o.u) { this.selected = null; this.hooks.change(); } } }
    for (const o of this.uv.values()) {
      o.atk += gdt; o.pop = Math.max(0, o.pop - dt); const a = o.atk < .34 ? Math.sin(o.atk / .34 * Math.PI) : 0, k = 1 + (o.u.level - 1) * .05 + o.pop;
      if (o.spin > 0) { o.spin -= gdt; o.body.rotation.y += gdt * 13 * Math.min(1, o.spin * 2); } let turn = o.spin > 0 ? 0 : o.face - o.body.rotation.y; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); o.body.rotation.y += turn * Math.min(1, gdt * 14); const fs = o.fs ||= o.body.scale.x; o.body.scale.setScalar(fs * k); if (o.u.id === 14 && (o.bk != null || o.atk < .6)) { const e = this.ev.get(o.muc); if (e) { const dx = e.g.position.x - o.u.x, dz = e.g.position.z - o.u.z; o.face = Math.atan2(dx, dz); o.J.xa = Math.hypot(dx, dz) / fs - 1.2 * (Math.min(2.2, e.g.scale.x) - 1); } } o.J.at = o.atk; pose(o.J, o.u.id, this.time, o.dc != null || o.ta || o.ct != null || o.ev != null || o.sx || o.gd != null || o.bl != null || o.nt != null || o.mv != null || o.td != null || o.pq != null || o.tn != null || o.am != null || o.kg != null || o.vm != null || o.tt != null || o.tb != null || o.mc != null || o.vb != null || o.bk != null || o.ts != null || o.tv != null || o.tm != null || o.xs != null || o.hq != null || o.tg != null || o.hk != null || o.tk != null || o.nd != null || o.nl != null || o.gh != null || o.vd != null || o.hu != null ? 0 : a, o.side); if (o.hd != null) { o.hd += gdt; if (!ult6(o.J, o.hd, o.hd5)) o.hd = null; } if (o.hu != null) { o.hu += gdt; if (!ult3(o.J, o.hu, o.hu5)) o.hu = null; } if (o.vd != null) { o.vd += gdt; if (!ult20(o.J, o.vd)) o.vd = null; song20(o.J, this.time); } if (o.xs != null) { o.xs += gdt; if (!ult12(o.J, o.xs, o.xs5)) o.xs = null; } if (o.gh != null) { o.gh += gdt; if (!ult27(o.J, o.gh)) o.gh = null; } if (o.nl != null) { o.nl += gdt; if (!ult32(o.J, o.nl, o.nlL, this.time)) o.nl = null; } if (o.nd != null) { o.nd += gdt; if (!ult31(o.J, o.nd, o.ndL, this.time)) o.nd = null; } if (o.tk != null) { o.tk += gdt; if (!ult36(o.J, o.tk, o.tkL, this.time)) o.tk = null; } if (o.hk != null) { o.hk += gdt; if (!ult35(o.J, o.hk, o.hkL, this.time)) o.hk = null; } if (o.tg != null) { o.tg += gdt; if (!ult8(o.J, o.tg, o.tgL, this.time)) o.tg = null; } if (o.hq != null) { o.hq += gdt; if (!ult19(o.J, o.hq, o.hq5)) o.hq = null; } if (o.tm != null) { o.tm += gdt; if (!ult23(o.J, o.tm, o.tm5)) o.tm = null; } if (o.tv != null) { o.tv += gdt; if (!ult26(o.J, o.tv)) o.tv = null; } if (o.ts != null) { o.ts += gdt; if (!ult30(o.J, o.ts)) o.ts = null; } if (o.bk != null) { o.bk += gdt; if (!ult14(o.J, o.bk)) o.bk = null; } if (o.vb != null) { o.vb += gdt; if (!ult25(o.J, o.vb)) o.vb = null; } if (o.mc != null) { o.mc += gdt; if (!ult15(o.J, o.mc)) o.mc = null; } if (o.tb != null) { o.tb += gdt; if (!ult17(o.J, o.tb)) o.tb = null; } if (o.tt != null) { o.tt += gdt; if (!ult10(o.J, o.tt)) o.tt = null; } if (o.vm != null) { o.vm += gdt; if (!ult5(o.J, o.vm)) o.vm = null; else song5(o.J, this.time); } if (o.ht != null) { o.ht += gdt; if (!ult37(o.J, o.ht, o.htL)) o.ht = null; else song37(o.J, this.time); } if (o.kg != null) { o.kg += gdt; if (!ult18(o.J, o.kg)) o.kg = null; else song18(o.J, this.time); } if (o.am != null) { o.am += gdt; if (!ult29(o.J, o.am, o.am5)) o.am = null; } if (o.tn != null) { o.tn += gdt; if (!tiec21(o.J, o.tn)) o.tn = null; } if (o.pq != null) { o.pq += gdt; if (!ult13(o.J, o.pq)) o.pq = null; } if (o.td != null) { o.td += gdt; if (!ult1(o.J, o.td, o.tdL)) o.td = null; else song1(o.J, this.time); } if (o.mv != null) { o.mv += gdt; if (!ult4(o.J, o.mv)) o.mv = null; } if (o.nt != null) { o.nt += gdt; if (!ult9(o.J, o.nt)) o.nt = null; } if (o.bl != null) { o.bl += gdt; if (!ult11(o.J, o.bl)) o.bl = null; } if (o.gd != null) { o.gd += gdt; if (!ult22(o.J, o.gd)) o.gd = null; } if (o.sx) { o.sx.t += gdt; if (!ult33(o.J, o.sx.t, o.body.rotation.y, o.body.scale.x, o.u, o.sx.c, o.sx.c5)) o.sx = null; } if (o.ev != null) { o.ev += gdt; if (!ult28(o.J, o.ev)) o.ev = null; } if (o.ct != null) { o.ct += gdt; if (!ult24(o.J, o.ct)) o.ct = null; } if (o.ta) { o.ta.t += gdt; if (!ult2(o.J, o.ta.t, o.body.position, o.ta.x, o.ta.z, o.ta.c5)) o.ta = null; } if (o.dc != null) { o.dc += gdt; if (!ult34(o.J, o.dc, o.dc5)) o.dc = null; else song34(o.J, this.time); } phangDat(o);
    }
    this.chiEm(gdt); this.nhatNguyetDoi(gdt);
    const live = new Set();
    for (const e of this.sim.enemies) {
      live.add(e.uid); if (!this.ev.has(e.uid)) this.addEnemy(e); const o = this.ev.get(e.uid), ng = o.ngT > this.time, t = ng ? o.ngP ??= this.time * e.k.spd * 2.6 + o.bob : this.time * e.k.spd * 2.6 + o.bob, still = e.stunT > 0 && !ng;   // ng: thời gian của con này đang bị ngưng, giữ nguyên dáng đang bước dở
      o.g.position.x += (e.x - o.g.position.x) * (o.init ? .5 : 1); o.g.position.z += (e.z - o.g.position.z) * (o.init ? .5 : 1); o.init = 1;
      const rg = !!o.J.root; o.g.position.y = (e.k.fly ? 3.4 + Math.sin(t * (rg ? .12 : .4)) * .3 : rg ? .04 : still ? .12 : .12 + Math.abs(Math.sin(t * .5)) * .25); if (o.cuon > 0) { o.cuon = Math.max(0, o.cuon - gdt); const q = Math.sin((1 - o.cuon / .8) * Math.PI); o.g.position.y += q * (e.k.boss ? 0 : 1.1); o.g.rotation.z = q * (e.k.boss ? 0 : .3) * Math.sin(o.cuon * 14); }   // bị gió cuốn nhẹ lên
      const lui = e.tg && !(e.tg.cho > 0) && !e.k.boss; if (o.can > 0) { o.can = Math.max(0, o.can - gdt); const q = Math.sin((1 - o.can / .32) * Math.PI) * .9; o.g.position.x -= e.dx * q * .5; o.g.position.z -= e.dz * q * .5; o.g.position.y += q * .35; } if (o.quay && (o.quay.t -= gdt) <= 0) o.quay = null; let d = (o.quay ? o.quay.a : Math.atan2(lui ? e.dz : -e.dz, lui ? -e.dx : e.dx)) - o.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.g.rotation.y += d * .2;
      if (rg) { const J = o.J, giam = (k, T) => { J[k + 'T'] = Math.max(0, (J[k + 'T'] || 0) - gdt); const x = J[k + 'T'] / T; return x; }; J.dn = Math.max(0, (J.dn || 0) - gdt * 6); if (e.k.khienTran) J.kh = e.shield / (e.max * e.k.khienTran); J.ph = e.ph; if (e.k.shield) J.giap = Math.ceil(5 * e.shield / e.k.shield); J.niem = Math.sin(Math.min(1, giam('niem', .7)) * Math.PI); J.sinh = giam('sinh', .9); J.phun = Math.sin(Math.min(1, giam('phun', .55)) * Math.PI); const g = giam('gam', 1.7); J.gam = g > 0 ? Math.min(1, g * 5, (1 - g) * 9 + .15) : 0; const dp = giam('dap', .95); J.dap = dp > 0 ? 1 - dp : 0; if (!ng) diRung(J, e.k.art, t, still || e.tg?.cho > 0 || e.nghi > 0, this.time + o.bob); } else if (!ng) walk(o.J, e.k.art, t, still || e.tg?.cho > 0, e.k.fly); if (o.bubble) { o.bubble.visible = e.shield > 0; o.bubble.material.opacity = .12 + e.shield * .06; }
    }
    for (const e of this.sim.enemies) {   // choáng: sao xoay, chậm: băng mọc quanh chân (js/vfx-bang.js)
      const o = this.ev.get(e.uid); if (!o) continue; const s = o.s ||= this.status(o.g), y = 1.45, t = this.time;
      const ngu = e.stunT > 0 && o.ngu > this.time; o.gat = (o.gat || 0) + ((ngu ? 1 : 0) - (o.gat || 0)) * Math.min(1, gdt * 6); if (o.gat > .01 && !(o.cuon > 0)) { o.g.rotation.z = o.gat * (.2 + .04 * Math.sin(t * 2.4 + e.uid)); if (e.k.fly) o.g.position.y -= o.gat * .5; } else if (o.gat) { o.gat = 0; o.g.rotation.z = 0; } s.stun.visible = !this.tat && e.stunT > 0 && !ngu && !(o.ngT > t); if (!this.tat && e.slow > 0 && e.slowT > 0 && !(o.vang > t)) this.bang.them(e.uid, o, e, doQuai); if (s.stun.visible) { s.stun.position.y = y; s.stun.rotation.y = t * 6; }
      const mon = !this.tat && e.dots.has('anMon'); if (mon || o.nut) vetAnMon(o, mon, gdt); const ri = !this.tat && e.dots.has('riMau'); if (ri || o.dauA) dauBai(o, ri, gdt); const vet = !this.tat && e.dots.has('nguyet'), mau = !this.tat && e.dots.has('mau'), chay = ri || vet || mau; if (chay || o.mauA) chayMau(o, chay, gdt, doQuai); if (o.anT != null) { o.g.visible = !(o.anT > 0); o.anT = o.anT > 0 ? o.anT - gdt : null; } if (!this.tat && e.dots.size > +mon + +ri + +mau + +e.dots.has('nguyet') + +e.dots.has('nang') + +e.dots.has('chay') && (o.dt = (o.dt || 0) - gdt) <= 0) { o.dt = .3; const p = o.g.position; this.vfx.rise({ x: p.x, z: p.z }, .8, '#9be86a', { n: 1, geo: 'ball', s: .2, h: e.k.fly ? 5.5 : 3, T: .8 }); }
    }
    if (!this.tat) this.bang.update(gdt, this.time); GIO.value = this.time; if (this.rung.moi) this.rung.update(this.ev, this.uv, this.time, gdt, this.cam, u => this.caoCua(u)); if (!this.tat) this.dauChay.update(this.ev, this.time, gdt); if (!this.tat) this.dauNang.update(this.ev, this.time, this.cam.position, gdt); if (!this.tat) this.dauTrang.update(this.ev, this.vfx.dem, this.time, this.cam.position, gdt);
    for (const [id, o] of this.ev) if (!live.has(id)) { this.scene.remove(o.g); this.ev.delete(id); }
    if (this.tat) { for (const o of this.uv.values()) if (o.u.id === 7) { o.hv = null; o.J.hv = null; } this.hoaBan = []; this.vfx.update(gdt); return; }
    // Kẹo Ngọt: ánh mật ong trên đồng đội trong tầm trong lúc có quái, khung xem chiêu thì mở tiệc lại mỗi 6 giây
    const flan = this.sim.units.some(u => u.d.tiec), an = flan && (this.sim.active || this.demo); if (flan && this.demo && (this.keTiec = (this.keTiec ?? .4) - gdt) <= 0) { this.keTiec = 6; this.moTiec(); } if (!flan) this.keTiec = undefined;
    this.matOng.update(an ? this.dongDoi().filter(b => (this.uv.get(b.uid).mat ?? 0) <= this.time) : [], this.cam.position, gdt);
    // Huyền Âm Nhạc Sư: mọi hiệu ứng quanh đồng đội trong tầm, dải sáng nối về cô có cấp cao nhất phủ tới
    const dan = this.sim.active || this.demo ? this.sim.units.filter(u => u.id === 16 && u.s && this.uv.has(u.uid)).sort((a, b) => b.level - a.level) : [], nhanh = []; if (dan.length) for (const u of this.sim.units) { const v = u.d.dmg && this.uv.get(u.uid), q = v && dan.find(q => Math.hypot(q.x - u.x, q.z - u.z) <= q.s.range); if (q) nhanh.push({ uid: u.uid, ...(({ x, z }) => ({ x, z }))(v.J.body.getWorldPosition(new THREE.Vector3())), h: this.caoCua(u), y: u.y0 || 0, v, den: this.uv.get(q.uid).J.dan.getWorldPosition(new THREE.Vector3()) }); }
    this.nhip.update(nhanh, gdt);
    // Thiên Vịnh: dấu hiệu hai buff trên từng đồng minh trong suốt thời gian còn hiệu lực
    this.congHuong.update(this.sim.units.filter(u => u.vkT > 0 && this.uv.has(u.uid)).map(u => ({ uid: u.uid, x: u.x, y: u.y0 || 0, z: u.z, h: this.caoCua(u), c5: u.vkH > .4 })), gdt, this.cam.position);
    // Bách Hoa: cánh hoa và biểu tượng trên đồng đội biết đánh trong tầm, theo cô có cấp cao nhất phủ tới
    const co = this.sim.units.filter(u => u.id === 7 && u.s && this.uv.has(u.uid)).sort((a, b) => b.level - a.level), hoaBan = []; if (co.length) for (const u of this.sim.units) { const v = u.d.dmg && this.uv.get(u.uid), q = v && co.find(q => Math.hypot(q.x - u.x, q.z - u.z) <= q.s.range); if (q) { const p = v.J.body.getWorldPosition(new THREE.Vector3()); hoaBan.push({ uid: u.uid, x: p.x, z: p.z, y: u.y0 || 0, h: this.caoCua(u), lv: q.level, buff: q.s.buff, co: q.uid }); } }
    // vòng xoay Hoa Vũ Chúc Phúc: khi có đồng đội mới vào tầm, khi lên cấp, đầu mỗi đợt quái, và nhắc lại mỗi 15 giây lúc đang đánh. Buff không phụ thuộc vào hoạt ảnh này
    const het = HV.tha + HV.bay, batDau = v => { if (v.hv == null) { v.hv = -Math.max(0, v.J.cc7con || 0); return het - v.hv; } if (v.hv < HV.tha - .05) return het - v.hv; v.hvNua = true; return HV.het - v.hv + het; };
    if (co.length) { const danh = this.sim.active || this.demo, dot = danh && this.dotHoa !== this.sim.wave; if (danh) this.dotHoa = this.sim.wave;
      for (const u of co) { const v = this.uv.get(u.uid); if (hoaBan.some(b => b.co === u.uid)) { v.nhac = danh ? (v.nhac ?? 15) - gdt : 15; if (dot || v.nhac <= 0) batDau(v); }
        if (v.hv != null) { const truoc = v.hv; v.hv += gdt; if (truoc <= 0 && v.hv > 0) { v.nhac = 15; hoaVu(this.vfx, u, () => (this.hoaBan || []).filter(b => b.co === u.uid)); } if (v.hv >= HV.het) { v.hv = v.hvNua ? 0 : null; v.hvNua = false; } } v.J.hv = v.hv; } }
    this.hoaBan = hoaBan; this.hoaChuc.update(hoaBan, this.cam.quaternion, gdt, b => batDau(this.uv.get(b.co)), b => this.pop(b.x, b.h + 1.5 + b.y, b.z, `+${Math.round(b.buff * 100)}% ST`, '#ffb3d1', 1));
    for (const u of this.sim.units) if (u.d.tiec || u.id === 7) continue; else if (u.d.kind === 'support' || u.d.kind === 'farm' && this.demo) {
      if ((u.aura = (u.aura ?? .3) - gdt) > 0) continue; u.aura = 2.6; const o = this.uv.get(u.uid); if (o) o.atk = 0;
      const near = u.d.kind === 'farm' ? [] : this.sim.units.filter(a => a !== u && a.d.dmg && Math.hypot(a.x - u.x, a.z - u.z) <= u.s.range).slice(0, 6);
      this.vfx.pulse(u, new THREE.Vector3(u.x, 2.4, u.z), near.map(a => new THREE.Vector3(a.x, 2, a.z)));
      const pc = v => Math.round(v * 100), say = [u.s?.buff && `+${pc(u.s.buff)}% sát thương`, u.s?.haste && `+${pc(u.s.haste)}% tốc đánh`].filter(Boolean).join(', '); if (say && u.id !== 16) this.vfx.wait(.75, () => near.forEach(a => this.pop(a.x, 5, a.z, say, u.d.color, 1)));
    }
    this.vfx.update(gdt);
  }
  draw(dt) {                        // thanh máu và số sát thương
    const c = this.ctx, v = new THREE.Vector3(), Q = this.cam.position;
    const P = (x, y, z) => { const d = v.set(x, y, z).distanceTo(Q); v.project(this.cam); return v.z > 1 ? null : [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h, clamp(34 / d, .45, 1.5)]; };
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.w, this.h); c.textAlign = 'center'; c.lineJoin = 'round';
    if (this.tint) { const q = this.tint, k = (q.t += dt) / q.T; if (k >= 1) this.tint = null; else { c.globalAlpha = .42 * Math.min(1, k * 8) * (1 - k); c.fillStyle = q.c; c.fillRect(0, 0, this.w, this.h); c.globalAlpha = 1; } }
    for (const e of this.sim.enemies) {
      if (e.hp >= e.max && !e.k.boss && !e.k.elite || e.uid === this.trumTo) continue;      // trùm đã có thanh máu to ở phía trên
      const q = P(e.x, (e.k.fly ? 3.4 : 0) + e.k.size * BIG * (e.k.cao || 1.45) + .4, e.z); if (!q) continue; const [x, y, k] = q, w = (e.k.boss ? 100 : 40) * k, h = Math.max(3, (e.k.boss ? 10 : 6) * k);
      c.fillStyle = '#1d1830'; c.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2); c.fillStyle = e.stunT > 0 ? '#ffe14d' : e.slow > 0 ? '#6fc6ff' : e.k.boss ? '#ff4d6a' : '#5fe07a'; c.fillRect(x - w / 2, y, w * Math.max(0, e.hp / e.max), h); if (e.k.khienTran && e.shield > 0) { c.fillStyle = '#7ff0ff'; c.fillRect(x - w / 2, y, w * Math.min(1, e.shield / (e.max * e.k.khienTran)), Math.max(2, h * .5)); } if (e.k.pha) { c.fillStyle = '#1d1830'; for (const n of e.k.pha.nguong) c.fillRect(x - w / 2 + w * n - 1, y, 2, h); }
    }
    for (const u of this.sim.units) if (u.level > 1) { const q = P(u.x, .1, u.z); if (!q || q[2] < .5) continue; const y = q[1] + 14 * q[2], t = 'Cấp ' + u.level; c.fillStyle = '#ffd75e'; c.strokeStyle = '#1d1830'; c.lineWidth = 3; c.font = `700 ${Math.round(14 * q[2])}px "Baloo 2", sans-serif`; c.strokeText(t, q[0], y); c.fillText(t, q[0], y); }
    if (this.friends) for (const f of this.friends.values()) { const p = f.p.pos, q = P(p.x, p.y + 4.1, p.z); if (!q) continue; c.font = `800 ${Math.round(17 * Math.max(.75, q[2]))}px "Baloo 2", sans-serif`; c.strokeStyle = '#1d1830'; c.lineWidth = 4; c.strokeText(f.name, q[0], q[1]); c.fillStyle = '#fff'; c.fillText(f.name, q[0], q[1]); }
    this.pops = this.pops.filter(p => {
      p.t += dt; const k = p.t / .8; if (k >= 1) return false; const q = P(p.p.x, p.p.y + k * 1.8, p.p.z); if (!q) return true; const [x, y, z] = q;
      c.globalAlpha = 1 - k * k; c.font = `800 ${Math.round((p.big ? 20 : 16) * Math.max(.7, z))}px "Baloo 2", sans-serif`; c.strokeStyle = '#1d1830'; c.lineWidth = 3.5; c.strokeText(p.text, x + p.ox, y); c.fillStyle = p.color; c.fillText(p.text, x + p.ox, y); c.globalAlpha = 1; return true;
    });
  }
  destroy() {
    this.alive = false; this.ac?.abort(); this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.clearRect(0, 0, this.overlay.width, this.overlay.height);
    this.scene.traverse(o => o.isInstancedMesh && o.dispose());
    // canvas được thay mới ở main.js nên giải phóng hẳn ngữ cảnh WebGL
    this.scene.traverse(o => o.isDirectionalLight && o.dispose()); this.r.dispose(); this.r.forceContextLoss();
  }
}

export class Battle extends View {
  constructor(canvas, overlay, stage, stars, hooks, me = 'toi', saved = null, shirt = 0, bo = null) {
    const sim = new Sim(stage, stars, Math.random, me); if (saved) { sim.load(saved); sim.join(me, stars); } super(canvas, overlay, sim, hooks); this.friends = new Map();
    this.yaw = Math.PI / 2; this.pitch = .42; this.dist = this.wantDist = 17; this.focus = new THREE.Vector3(); this.overview = false;
    this.world = buildWorld(this.scene, this.sim); nheBanDo(this.scene); this.lamNong(); this.player = new Player(this.scene, this.world.start, this.world.solids, this.world.blocks, bo); this.player.pos.x -= shirt * 2.6; this.focus.copy(this.player.pos);
    const over = (geo, op) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: op, depthWrite: false })); m.visible = false; m.renderOrder = 2; this.scene.add(m); return m; };
    this.buc = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#c8ff6a', transparent: true, opacity: .35, depthWrite: false }), Math.max(1, this.sim.hills.length)); { const d = new THREE.Object3D(); this.sim.hills.forEach((h, i) => { d.position.set(h.x, h.h + .3, h.z); d.scale.set(h.w - 1.4, 1, h.d - 1.4); d.updateMatrix(); this.buc.setMatrixAt(i, d.matrix); }); this.buc.count = this.sim.hills.length; this.buc.frustumCulled = false; this.buc.visible = false; this.scene.add(this.buc); }   // chỗ sáng cho biết đặt được ở đâu
    this.rangeDisc = over(G.disc, .18); this.rangeRing = over(G.ring, .9);
    this.ghostMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .7, flatShading: true }); this.ghost = new THREE.Group(); this.scene.add(this.ghost);
    this.resize(); this.bind(); this.camera(0);
    this.alive = true; this.last = performance.now(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }
  // bạn chơi khác trong phòng
  friend(pid, name, color, bo) { let f = this.friends.get(pid); if (!f) this.friends.set(pid, f = { p: new Player(this.scene, this.world.start, [], this.world.blocks, bo) }); f.name = name; f.color = COLORS[color]; f.p.g.visible = true; return f; }
  unfriend(pid) { const f = this.friends.get(pid); if (f) { this.scene.remove(f.p.g); this.friends.delete(pid); } }
  where() { const p = this.player, r = v => Math.round(v * 100) / 100; return [r(p.pos.x), r(p.pos.y), r(p.pos.z), r(p.face), r(p.move)]; }
  // trang đang bị che (chuyển tab, sang ứng dụng khác): trận vẫn chạy đúng nhịp như lúc đang nhìn, chỉ không vẽ. dt: giây thật
  tick(dt) { if (!this.alive) return; const S = 1 / 30, g = dt * this.speed; this.acc += g; this.time += g; while (this.acc >= S && !this.sim.over) { this.sim.step(S); this.acc -= S; } const E = this.sim.events; this.hooks.out?.(E); for (const v of E) if (v.type === 'ult' && !v.phu) this.hooks.viec?.('ulti', v.u); const over = E.find(v => v.type === 'over'); E.length = 0; if (over) this.hooks.over(over.win); }
  // Camera xoay quanh người chơi, hoặc quanh giữa bản đồ khi bật toàn cảnh
  camera(dt) {
    const p = this.player.pos, k = dt ? 1 - Math.exp(-dt * 10) : 1, to = this.overview ? new THREE.Vector3(0, 0, 0) : new THREE.Vector3(p.x, p.y + 2.6, p.z);
    this.focus.lerp(to, k); this.dist += (this.wantDist - this.dist) * k;
    const f = this.focus, cp = Math.cos(this.pitch), dx = Math.sin(this.yaw) * cp, dy = Math.sin(this.pitch), dz = Math.cos(this.yaw) * cp;
    this.world.clouds.visible = !this.overview;
    // cây chắn tầm nhìn thì tạm ẩn, nhà và đá thì đẩy camera lại gần người chơi
    let free = this.dist; const block = new Set();
    if (!this.overview) for (const o of this.world.solids) {
      if (!o.hi || Math.hypot(o.x - f.x, o.z - f.z) > this.dist + 8) continue;
      for (let t = .5; t < this.dist + 1; t += .5) {
        let r = o.parts && f.y + dy * t < o.lo ? 1.1 : (o.view || o.r) + .6; const y = f.y + dy * t;
        if (o.parts) r += 2.6 * t / this.dist; else if (o.lo && y < o.lo) r = o.r + .4;
        if (y > o.hi + .5 || Math.hypot(o.x - f.x - dx * t, o.z - f.z - dz * t) > r) continue;
        if (o.parts) block.add(o); else free = Math.min(free, Math.max(3.5, t - .8)); break;
      }
    }
    if (!this.overview) for (const o of this.world.blocks) { const m = this.dist + Math.max(o.w, o.d); if (Math.abs(o.x - f.x) > m || Math.abs(o.z - f.z) > m) continue; for (let t = 1; t < free + .8; t += .5) if (f.y + dy * t < o.h + .5 && Math.abs(f.x + dx * t - o.x) < o.w / 2 + .5 && Math.abs(f.z + dz * t - o.z) < o.d / 2 + .5) { free = Math.max(3, t - .8); break; } }
    for (const o of this.world.solids) if (o.parts) this.world.hide(o, block.has(o)); this.dist = free;
    const c = cp * this.dist, q = this.cam.position; q.set(this.focus.x + Math.sin(this.yaw) * c, this.focus.y + Math.sin(this.pitch) * this.dist, this.focus.z + Math.cos(this.yaw) * c);
    q.y = Math.max(q.y, height(q.x, q.z) + .7); if (this.shake > 0) { this.shake -= dt; q.x += (Math.random() - .5) * this.shake; q.y += (Math.random() - .5) * this.shake; }
    this.cam.lookAt(this.focus); this.cam.updateMatrixWorld();
  }
  toggleView() {
    this.overview = !this.overview;
    if (this.overview) { this.back = [this.yaw, this.pitch, this.wantDist]; const tall = this.w < this.h; this.yaw = tall ? Math.PI / 2 : 0; this.pitch = 1.02; this.wantDist = (tall ? 104 : clamp(118 / (this.w / this.h) * 1.15, 62, 100)) * HALF_W / 46; }
    else [this.yaw, this.pitch, this.wantDist] = this.back; this.hooks.change();
  }
  zoom(f) { this.wantDist = clamp(this.wantDist * f, this.overview ? 35 : 6, this.overview ? 170 : 60); }
  bind() {
    const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v = new THREE.Vector2(), out = new THREE.Vector3(), cv = this.canvas;
    this.aim = ([x, y]) => { const b = cv.getBoundingClientRect(); v.set((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2); ray.setFromCamera(v, this.cam); let gan = null, dg = 1e9; const O = ray.ray.origin, D = ray.ray.direction; if (D.y < 0) for (const h of this.sim.hills) { const t = (h.h - O.y) / D.y; if (t > 0 && t < dg) { const x = O.x + D.x * t, z = O.z + D.z * t; if (Math.abs(x - h.x) < h.w / 2 && Math.abs(z - h.z) < h.d / 2) { dg = t; gan = new THREE.Vector3(x, h.h, z); } } } return gan || ray.ray.intersectPlane(plane, out) && out.clone(); };
    const pts = new Map(); let moved = 0, multi = false, gap = 0; this.ac = new AbortController(); const o = { signal: this.ac.signal };
    cv.addEventListener('contextmenu', e => e.preventDefault(), o);
    cv.addEventListener('pointerdown', e => {
      try { cv.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ }
      if (!pts.size) { moved = 0; multi = false; } pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size > 1) { multi = true; const [a, b] = [...pts.values()]; gap = Math.hypot(a[0] - b[0], a[1] - b[1]); }
      this.mouse = [e.clientX, e.clientY];
    }, o);
    cv.addEventListener('pointermove', e => {
      this.mouse = [e.clientX, e.clientY]; const q = pts.get(e.pointerId); if (!q) return;
      const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; moved += Math.hypot(dx, dy); if (this.khoaCam) return;
      if (pts.size > 1) { if (this.placing) { this.yaw -= dx * .0031; this.pitch = clamp(this.pitch + dy * .0025, -.12, 1.45); } const [a, b] = [...pts.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (g > 10 && gap > 10) this.zoom(gap / g); gap = g; return; }
      if (moved < 8 || this.placing && !(e.buttons & 2)) return; this.yaw -= dx * .0062; this.pitch = clamp(this.pitch + dy * .005, -.12, 1.45);
    }, o);
    const up = e => {
      const had = pts.delete(e.pointerId); if (!had || pts.size || e.type === 'pointercancel' || multi || moved >= 8 && !(this.placing && e.button === 0)) return;
      if (e.button === 2) return this.setPlacing(null); if (e.button) return;
      const p = this.aim([e.clientX, e.clientY]);
      if (this.placing) { const u = this.datTai([e.clientX, e.clientY]); if (u !== false && !e.shiftKey) { this.setPlacing(null); if (u) this.select(u); } return; }
      const hit = ray.intersectObjects([...this.uv.values()].map(o => o.body))[0];
      this.select(hit ? hit.object.userData.u : p && this.sim.units.find(u => Math.hypot(u.x - p.x, u.z - p.z) < 1.6) || null);
    };
    cv.addEventListener('pointerup', up, o); cv.addEventListener('pointercancel', up, o);
    cv.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(clamp(e.deltaY, -120, 120) * .0014)); }, { ...o, passive: false });
    this.canh = new ResizeObserver(() => { if (this.canvas.clientWidth !== this.w || this.canvas.clientHeight !== this.h) this.resize(); }); this.canh.observe(cv); o.signal.addEventListener('abort', () => this.canh.disconnect());      // iPhone báo resize trước khi khung kịp đổi cỡ, nên đo đúng lúc khung đổi
    addEventListener('resize', () => this.resize(), o); addEventListener('blur', () => this.keys.clear(), o);
    addEventListener('keyup', e => this.keys.delete(e.code), o);
    addEventListener('keydown', e => { if (document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey) return; this.keys.add(e.code); if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) this.jump(); } if (e.code.startsWith('Arrow')) e.preventDefault(); }, o);
    // cần điều khiển cho màn hình cảm ứng
    const pad = this.hooks.pad, knob = pad.firstElementChild; let id = null;
    const set = e => { const b = pad.getBoundingClientRect(), R = b.width / 2; let x = (e.clientX - b.left - R) / R, y = (e.clientY - b.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.stick = { x, y }; knob.style.transform = `translate(${x * R * .6}px,${y * R * .6}px)`; };
    const end = e => { if (e.pointerId !== id) return; id = null; this.stick = { x: 0, y: 0 }; knob.style.transform = ''; };
    pad.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch { /* bỏ qua */ } set(e); }, o); pad.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); }, o); pad.addEventListener('pointerup', end, o); pad.addEventListener('pointercancel', end, o);
  }
  jump() { if (this.player.jump()) sfx('jump'); }
  walk(dt) {
    const K = this.keys, on = (...c) => c.some(k => K.has(k)) ? 1 : 0; let x = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') + this.stick.x, y = on('KeyS', 'ArrowDown') - on('KeyW', 'ArrowUp') + this.stick.y;
    if (document.querySelector('dialog[open]')) x = y = 0; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    if (K.has('KeyQ')) this.yaw += dt * 2; if (K.has('KeyE')) this.yaw -= dt * 2;
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw); this.player.update(dt, x * c + y * s, -x * s + y * c, on('ShiftLeft', 'ShiftRight') || Math.hypot(this.stick.x, this.stick.y) > .92);
  }
  // đặt nhân vật đang chọn ở chỗ này trên màn hình. false: chỗ không đặt được
  datTai(m) {
    const p = m && this.aim(m); if (!p) return false; const x = snap(p.x), z = snap(p.z), err = this.sim.placeError(this.placing, x, z);
    if (err) { this.hooks.toast(err); sfx('no'); return false; } return this.hooks.place(this.placing, x, z);
  }
  setPlacing(id) { this.placing = id; if (id && byId[id].dung === 'buc' && this.sim.hills.length) this.hooks.toast(`${byId[id].name} chỉ đánh quái bay: đặt lên bục đá đang sáng`); this.mouse = matchMedia('(hover:hover)').matches ? this.mouse : null; if (id) { this.selected = null; this.ghost.clear(); this.ghost.add(makeFigure(id, this.ghostMat).root); } this.hooks.change(); }
  select(u) { this.selected = u; this.hooks.change(); }
  frame(dt) {
    const gdt = this.dangBu ? 0 : dt * this.speed, S = 1 / 30; this.acc += gdt; this.time += gdt;
    while (this.acc >= S) { this.sim.step(S); this.acc -= S; }
    this.events(); this.walk(dt); for (const o of this.friends.values()) o.p.follow(dt); this.camera(dt); this.world.update(this.time, dt, this.focus);
    this.actors(gdt, dt);
    this.markers(); this.nheHinh();
    this.r.render(this.scene, this.cam); this.draw(dt);
  }
  lamNong() {                      // dựng sẵn đội hình và quái của màn lúc rảnh, để lần đặt đầu tiên và lần quái đầu tiên không khựng
    const V = [...(this.hooks.team || []).map(id => () => makeFigure(id).root), ...Object.values(this.sim.stage.foes || {}).filter(k => laQuaiRung(k.art)).map(k => () => quaiRung(k.art, k.elite).root)], lam = () => { if (!this.alive || !V.length) return; try { const g = V.shift()(); const b = nhe(g); chon(b, 40); this.r.compileAsync(g, this.cam, this.scene).catch(() => 0); } catch (e) { console.warn(e); } setTimeout(lam, 140); }; setTimeout(lam, 500);
  }
  markers() {
    let x, z, r, col = '#ffffff'; const hover = this.placing && this.mouse && this.aim(this.mouse);
    if (hover) {
      x = snap(hover.x); z = snap(hover.z); r = byId[this.placing].range * (byId[this.placing].dmg && this.sim.cao(x, z) ? TAM_BUC : 1); const bad = this.sim.placeError(this.placing, x, z); col = bad ? '#ff4d5e' : '#7dffb0';
      this.ghost.position.set(x, this.sim.cao(x, z), z); this.ghost.rotation.y = this.yaw; this.ghostMat.color.set(bad ? '#ff9aa5' : '#fff');
    } else if (this.selected) { x = this.selected.x; z = this.selected.z; r = this.selected.s.range; }
    const bucOn = this.placing && byId[this.placing].dung !== 'dat'; this.buc.visible = !!bucOn; if (bucOn) this.buc.material.opacity = .46 + .16 * Math.sin(performance.now() / 230);
    this.ghost.visible = !!hover; this.rangeDisc.visible = this.rangeRing.visible = r > 0;
    if (r) { this.rangeDisc.position.set(x, .2, z); this.rangeRing.position.set(x, .22, z); this.rangeDisc.scale.setScalar(r); this.rangeRing.scale.setScalar(r); this.rangeDisc.material.color.set(col); this.rangeRing.material.color.set(col); }
  }
}
export const short = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : String(Math.round(n));

// Khung xem chiêu: sân nhỏ, quái đi qua, nhân vật tự ra chiêu liên tục
export class Demo extends View {
  constructor(canvas, overlay, id) {
    const sim = new Sim({ pts: [[-17, 0], [17, 0]], foes: WORLDS[0].foes, waves: 1, list: () => [], hpAt: () => 30, bossHp: 1 }), no = () => {}; sim.lives = 1e9; sim.obstacles = [];
    super(canvas, overlay, sim, { toast: no, change: no, over: no, team: [] }); this.demo = true;
    const s = this.scene; s.background = new THREE.Color('#8fcdf0');
    this.mesh(G.box, '#7cc46a', 0, -.5, 0, 90, 1, 60); this.mesh(G.box, '#e9d3a0', 0, .04, 0, 90, .08, 4); this.mesh(G.box, '#5ea65a', 0, 2, -22, 90, 5, 6);
    for (let i = 0; i < 9; i++) { const x = -26 + i * 6.5, z = -14 - i % 3 * 2; this.mesh(G.box, '#80583c', x, 1.4, z, .7, 2.8, .7); this.mesh(G.box, '#3f9560', x, 4, z, 3.4, 3, 3.4); this.mesh(G.box, '#3f9560', x, 6, z, 2, 1.6, 2); }
    s.add(new THREE.HemisphereLight('#ffffff', '#5ea65a', 1.9)); const sun = new THREE.DirectionalLight('#fff1d6', 2.4); sun.position.set(-14, 24, 14); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 18, bottom: -18, far: 70 }); s.add(sun);
    this.resize(); this.setUnit(id); this.alive = true; this.last = performance.now(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }
  setUnit(id, doi) {              // doi: đứng cùng người kết hợp, cả hai cấp 5, để xem nội tại
    const s = this.sim; for (const o of this.uv.values()) this.scene.remove(o.g); for (const o of this.ev.values()) this.scene.remove(o.g); this.uv.clear(); this.ev.clear(); s.units = []; s.enemies = []; s.tasks = []; s.capSS = s.capNN = null; s.ssHoi = s.ssHoi2 = s.nnCho = 0; this.vfx.dem?.clear(); for (const o of this.uv.values()) o.nd = o.nl = null; this.doi = false; this.show = 0; this.tint = null; s.events = []; this.pops = []; this.vfx.clear();
    const d = byId[id], put = (id, x, z) => { const u = { uid: ++s.uid, id, d: byId[id], x, z, level: 1, t: .5, spent: 0, target: 'near', dealt: 0, o: s.me }; s.units.push(u); this.addUnit(u); return u; };
    const line = d.kind === 'line', calm = !d.dmg; if (doi) { const e = id < KET_HOP[id].voi ? -1 : 1; this.doi = true; this.main = put(id, 3 * e, -3.8); const B = put(KET_HOP[id].voi, -3 * e, -3.8); this.main.level = B.level = 5; if (id === 36) { put(24, -8.4, -4.4); put(2, 8.4, -4.4); put(23, 11.4, -5.4); } } else this.main = put(id, calm ? 0 : line ? -8 : -6, line ? -2.9 : -3.8); this.main.target = 'first'; if (!doi && (d.kind === 'support' || id === 27 || id === 36)) { put(24, -5.2, -4.2); put(4, 5.2, -4.2); } s.refresh(); if (d.dmg) this.main.s.range = Math.min(d.range, line ? 15 : 10.5);
    this.n = 0; this.t = 0; for (let i = 0; i < 6; i++) this.foe(9 + i * 3.1);
  }
  noiTai() {                        // xem nội tại kết hợp: hai người cộng hưởng trước, rồi tung tuyệt chiêu để thấy phần thưởng thêm
    const u = this.main; if (!KET_HOP[u.id]) return; this.setUnit(u.id, true); const s = this.sim, n = this.main; this.show = 9.5;
    s.after(2.6, () => { if (this.main !== n) return; if (n.id === 36) { s.my.da = { 24: 1, 2: 1, 23: 1, 35: 1 }; for (const k of [24, 2, 23]) s.ults[k] = ULT[k].cd - 1; s.ults[35] = 25; } if (n.id === 31 || n.id === 32) { const b = s.units.find(o => o !== n && (o.id === 31 || o.id === 32)); this.main = b; this.tung(); this.main = n; s.after(n.id === 31 ? 3.4 : 5.2, () => { if (this.main === n && this.doi) { this.tung(); this.show = 7; } }); } else this.tung(); this.show = n.id === 31 || n.id === 32 ? 10 : 6.5; });
  }
  ult() { if (this.doi) this.setUnit(this.main.id); this.tung(); this.show = this.main.id === 31 ? 8.5 : this.main.id === 32 ? 4.6 : 4; }
  tung() {                          // xem trước tuyệt chiêu: tăng máu quái để thấy trọn hiệu ứng
    const s = this.sim, u = this.main; if (!ULT[u.id]) return; s.ults[u.id] = 0; if (u.id === 36 && !this.doi) { s.my.da = { 24: 1, 4: 1 }; s.ults[24] = 40; s.ults[4] = 35; } const tam = ULT[u.id].local ? tamUlt(ULT[u.id], u) : 99, co = s.enemies.filter(e => !e.k.fly && Math.hypot(e.x - u.x, e.z - u.z) < tam - 1).length; for (let i = co; i < 4; i++) this.foe(8 + i * 2.6); for (const e of s.enemies) e.hp = e.max = Math.max(e.max, this.doi && u.s?.dmg ? u.s.dmg * 40 : (u.d.dmg || 20) * 30); s.castUlt(u.id);
  }
  foe(d) {                          // cứ 4 con thì có 1 quái bay
    const s = this.sim, d0 = this.main.d, type = this.n++ % 4 === 2 ? 'fly' : 'basic'; s.wave = 1; s.spawn(type); const e = s.enemies.at(-1), hit = d0.dmg ? d0.dmg + ((d0.dot || 0) + (d0.chay || 0)) * 2 : 22; e.d = d; Object.assign(e, s.path.at(d)); e.hp = e.max = hit * (d0.cd < .8 ? 9 : 4.6);
  }
  frame(dt) {
    this.acc += dt; this.time += dt; this.t += dt; const S = 1 / 30, s = this.sim;
    while (this.acc >= S) { s.step(S); this.acc -= S; }
    if (this.t > 1) { this.t = 0; if (s.enemies.length < 7 && !s.enemies.some(e => e.d < 5)) this.foe(2); }
    this.events(); this.show = (this.show || 0) - dt; this.far = (this.far ?? 1) + ((this.show > 0 ? 1.75 : 1) - (this.far ?? 1)) * Math.min(1, dt * 5);
    const w = this.w / this.h, k = Math.max(1, 1.45 / w) * this.far, q = this.cam.position; q.set(Math.sin(this.time * .3) * 2.4, 7.4 * k, 11.5 * k); if (this.shake > 0) { this.shake -= dt; q.x += (Math.random() - .5) * this.shake; q.y += (Math.random() - .5) * this.shake; } this.cam.lookAt(0, 1.9 + (this.far - 1) * 4, -1.8); this.cam.updateMatrixWorld();
    if (this.main.d.kind === 'farm' && !(this.main.aura > 0)) this.pop(0, 5, -3.8, '+' + this.main.d.gold + ' vàng', '#ffd75e', 1);
    this.actors(dt, dt); this.nheHinh(); this.r.render(this.scene, this.cam); this.draw(dt);
  }
}
