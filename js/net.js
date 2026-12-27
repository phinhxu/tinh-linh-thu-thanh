// Phòng chơi chung. Ưu tiên nối thẳng giữa các máy (WebRTC, thư viện PeerJS); không nối thẳng được thì tự đi vòng qua Supabase (js/chuyen-tiep.js).
import { Tram, coVong } from './chuyen-tiep.js';
// Máy chủ phòng tính luật chơi và phát trạng thái 10 lần mỗi giây. Chủ phòng thoát thì một người khác tự lên thay với đúng trạng thái đó.
const PRE = 'tinhlinh-thuthanh-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', KEY = 'tinh-linh-thu-thanh-cid';
export const MAX_PLAYERS = 3, COLORS = ['#1fa08f', '#e0693f', '#6a5be0', '#d8a01f'];
const sleep = t => new Promise(r => setTimeout(r, t)), rand = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => ABC[b % ABC.length]).join('');
let cid; try { cid = localStorage.getItem(KEY) || rand(10); localStorage.setItem(KEY, cid); } catch { cid = rand(10); }
export const clean = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const text = (v, n) => String(v ?? '').replace(/[<>&"'`]/g, '').trim().slice(0, n);
function safeStars(o) { const out = {}; for (const k in o || {}) { const i = +k, v = +o[k]; if (Number.isInteger(i) && i >= 1 && i <= 37 && v >= 0) out[i] = Math.min(5, Math.floor(v)); } return out; }

// bộ đồ avatar của người khác: chỉ nhận gói nhỏ, nội dung được js/avatar.js lọc lại trước khi dựng
const boDo = o => { try { return o && typeof o === 'object' && JSON.stringify(o).length < 700 ? o : null; } catch { return null; } };
// kết nối thử trên máy khi lập trình: thêm ?peer=9000 lúc chạy localhost
const dev = location.hostname === 'localhost' && new URLSearchParams(location.search).get('peer');
const CHI_VONG = dev && new URLSearchParams(location.search).has('vong');      // thử riêng đường vòng: ?peer=9000&rt=9100&vong
const opts = { config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] }, ...(dev ? { host: 'localhost', port: +dev, path: '/', secure: false } : {}) };
let lib; const loadLib = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = () => { lib = null; no(Error('lib')); }; document.head.append(s); });

export class Net {
  // man: màn chủ phòng đã chọn { w, n }, ck: phòng công khai. ss của mỗi người: 1 sẵn sàng, 0 chưa, -1 chưa mở được màn này
  // on: { room, joined, left, promoted, state, err, status, start, lobby, snap, act, pos, lost, moiRa, roiTran }
  constructor(on) { this.on = on; this.pid = cid; this.code = null; this.host = false; this.members = {}; this.conns = new Map(); this.gone = false; this.epoch = 0; this.man = null; this.ck = false; this.cam = new Set(); this.toiDa = MAX_PLAYERS; this.choDen = 0; this.chuCu = ''; }
  get list() { return Object.entries(this.members).map(([pid, m]) => ({ pid, ...m })); }
  get online() { return this.list.filter(m => m.on).length; }
  who(pid) { return this.members[pid]; }
  get chuaXong() { return this.list.filter(m => m.on && m.pid !== this.pid && m.ss !== 1); }      // những người chưa sẵn sàng, tính ở máy chủ phòng
  chon(w, n) { this.man = { w, n }; for (const k in this.members) this.members[k].ss = 0; this.sync(); }
  datCho(v) { if (v >= this.list.length && v <= MAX_PLAYERS) { this.toiDa = v; this.sync(); } }
  congKhai(v) { this.ck = v; this.sync(); }
  sanSang(v) { this.members[this.pid].ss = v; if (this.up?.open) this.up.send({ t: 'ss', v }); this.on.room(); }
  moiRa(pid) { this.cam.add(pid); const c = this.conns.get(pid); if (c?.open) c.send({ t: 'ra' }); delete this.members[pid]; this.conns.delete(pid); setTimeout(() => c?.close(), 500); this.sync(); }

  async create(me) { this.me = me; for (let i = 0; i < 5; i++) { const code = rand(5); if (await this.claim(code) === true) { this.first(code); return code; } } throw Error('Không tạo được phòng, thử lại sau ít phút'); }
  first(code) { this.chu = this.pid; this.code = code; this.host = true; this.members = { [this.pid]: { ...this.me, color: 0, on: true } }; this.beat(); this.on.room(); }
  async join(code, me) {
    this.me = me; this.code = code;
    const r = await this.dial(code); if (r === true) return true;
    this.close(); throw Error(r === 'none' ? 'Không tìm thấy phòng này. Kiểm tra lại mã, hoặc nhờ chủ phòng tạo phòng mới' : r === 'full' ? 'Phòng đã đủ người' : r === 'dang' ? 'Phòng này đã vào trận, chỉ vào được trước khi bắt đầu' : r === 'cam' ? 'Chủ phòng đã mời bạn ra khỏi phòng này' : 'Không nối được. Kiểm tra mạng, hoặc thử đổi giữa Wi-Fi và 4G');
  }
  async open(id) {                  // mở một đầu nối, trả về true, 'taken' hoặc 'net'
    try { await loadLib(); } catch { return 'net'; }
    this.peer?.destroy(); const p = this.peer = new window.Peer(id, opts);
    return new Promise(ok => { const t = setTimeout(() => ok('net'), 12000), end = v => { clearTimeout(t); ok(v); }; p.on('open', () => end(true)); p.on('error', e => { if (e.type === 'unavailable-id') end('taken'); else if (e.type !== 'peer-unavailable') end('net'); }); });
  }
  tramMoi() { this.tram?.dongHet(); return this.tram = new Tram(); }
  async claim(code) {
    let r = await this.open(PRE + code); if (this.gone) return r;
    if (r === 'net' && coVong) { const co = await this.tramMoi().coChu(code); if (co === null) return 'net'; if (co) return 'taken'; r = 'vong'; }      // trạm nối thẳng đang hỏng thì mở phòng bằng đường vòng
    if (r !== true && r !== 'vong' || this.gone) return r; const p = this.peer; this.host = true;
    if (r === true) { p.on('connection', c => this.guest(c)); p.on('disconnected', () => { if (!this.gone && this.peer === p && !p.destroyed) setTimeout(() => { try { if (this.peer === p) p.reconnect(); } catch { /* thử lại lần sau */ } }, 1500); }); }
    if (coVong) { const v = this.tramMoi().tiep(code, c => this.guest(c)); if (r === 'vong' && !await v) return 'net'; }
    return true;
  }
  // xin vào phòng: thử nối thẳng trước vài giây, không được thì đi vòng
  async dial(code) {
    this.host = false; const o = CHI_VONG ? 'net' : await this.open(); let r = o; if (o === true) r = await this.xin(this.peer.connect(PRE + code, { reliable: true, serialization: 'json' }), 5000, this.peer);
    if (!['net', 'none'].includes(r) || !coVong || this.gone) return r; const c = await this.tramMoi().goi(code, rand(8)); if (this.gone) return 'net'; if (typeof c === 'string') return c; this.peer?.destroy(); return this.xin(c, 7000);
  }
  xin(c, ms, p) {
    return new Promise(ok => {
      let done = false; const end = v => { if (!done) { done = true; clearTimeout(t); if (v !== true) setTimeout(() => c.close(), 0); ok(v); } }, t = setTimeout(() => end('net'), ms), chao = () => done || c.send({ t: 'hi', pid: this.pid, me: this.me });
      p?.on('error', e => { if (e.type === 'peer-unavailable') end('none'); });
      c.on('data', d => { if (['full', 'dang', 'cam'].includes(d.t)) return end(d.t); if (d.t === 'ok' && !done) { this.pid = d.pid; this.up = c; this.seen = performance.now(); this.beat(); end(true); } if (this.up === c) { this.seen = performance.now(); this.recv(d); } });
      c.on('close', () => { end('net'); if (this.up === c) this.drop(); }); if (c.open) chao(); else c.on('open', chao);
    });
  }
  /* ---- phía chủ phòng ---- */
  guest(c) {
    let pid = null; const kill = setTimeout(() => pid || c.close(), 8000);
    c.on('data', d => {
      if (d?.t === 'hi' && !pid) {
        clearTimeout(kill); let id = text(d.pid, 14) || rand(8); if (id === this.pid) id += '2';   // hai tab trên cùng một máy
        const old = this.members[id], thoi = t => { c.send({ t }); setTimeout(() => c.close(), 500); }; if (this.cam.has(id)) return thoi('cam');
        if (this.playing && !(old && id !== this.chuCu && Date.now() < this.choDen)) return thoi('dang');      // đã vào trận thì khóa phòng, rớt mạng coi như rời trận. Riêng lúc chủ phòng cũ vừa mất, những người còn lại có ít giây để nối sang chủ phòng mới
        if (!old && this.list.length >= this.toiDa) { const off = this.list.find(m => !m.on && !this.playing); if (off) delete this.members[off.pid]; else return thoi('full'); }
        pid = id; const prev = this.conns.get(pid); this.conns.set(pid, c); c.seen = performance.now(); prev?.close();
        const used = this.list.map(m => m.color); this.members[pid] = { name: text(d.me?.name, 14) || 'Bạn', stars: safeStars(d.me?.stars), av: boDo(d.me?.av), color: old?.color ?? [0, 1, 2, 3].find(i => !used.includes(i)) ?? 0, on: true, ss: 0 };
        c.send({ t: 'ok', pid }); this.on.joined?.(pid); this.sync(); if (this.playing) c.send(this.startMsg()); return;
      }
      if (!pid || this.conns.get(pid) !== c) return; c.seen = performance.now();
      if (d.t === 'pos') { this.on.pos(pid, d.p); this.all({ t: 'pos', pid, p: d.p }, pid); } else if (d.t === 'act') c.send({ t: 'res', n: d.n, err: this.on.act(pid, d.k, d.a) ?? null }); else if (d.t === 'me') { this.members[pid].stars = safeStars(d.me?.stars); this.members[pid].av = boDo(d.me?.av); if (this.playing) this.on.joined?.(pid); else this.sync(); } else if (d.t === 'ss') { this.members[pid].ss = [1, 0, -1].includes(d.v) ? d.v : 0; this.sync(); } else if (d.t === 'bye') this.left(pid, true);
    });
    c.on('close', () => pid && this.conns.get(pid) === c && this.left(pid));
  }
  left(pid, bye) { if (this.gone) return; this.conns.get(pid)?.close(); this.conns.delete(pid); const m = this.members[pid]; if (!m) return; if (bye && !this.playing) delete this.members[pid]; else m.on = false; this.on.left?.(pid); this.sync(); }
  all(m, except) { for (const [pid, c] of this.conns) if (pid !== except && c.open) c.send(m); }
  sync() { this.all({ t: 'room', m: this.members, man: this.man, ck: this.ck, td: this.toiDa, chu: this.pid }); this.on.room(); }
  startMsg() { return { t: 'start', ...this.playing, s: this.on.state() }; }
  start(w, n, id) { this.playing = { w, n, id }; this.man = { w, n }; for (const m of this.list) if (!m.on) delete this.members[m.pid]; this.sync(); }
  announce() { this.all(this.startMsg()); }
  lobby() { this.playing = null; for (const m of this.list) if (!m.on) delete this.members[m.pid]; else this.members[m.pid].ss = 0; this.all({ t: 'lobby' }); this.sync(); }
  snap(s, ev, x) { this.all({ t: 'snap', s, ev, x }); }

  /* ---- phía khách ---- */
  recv(d) {
    if (d.t === 'room') { this.members = d.m; this.man = d.man || null; this.ck = !!d.ck; this.toiDa = [1, 2, 3].includes(d.td) ? d.td : MAX_PLAYERS; this.chu = d.chu; this.on.room(); } else if (d.t === 'chuyen') this.drop(d.ke); else if (d.t === 'ra') this.on.moiRa?.(); else if (d.t === 'start') { this.playing = { w: d.w, n: d.n, id: d.id }; this.on.start(d.w, d.n, d.id, d.s); } else if (d.t === 'snap') this.on.snap(d.s, d.ev, d.x);
    else if (d.t === 'pos') this.on.pos(d.pid, d.p); else if (d.t === 'res') { if (d.err) this.on.err(d.err); } else if (d.t === 'lobby') { this.playing = null; this.on.lobby(); }
  }
  act(k, a) { if (this.up?.open) this.up.send({ t: 'act', n: ++this.epoch, k, a }); else this.on.err('Đang nối lại, chờ chút nhé'); }
  refresh(me) { this.me = me; if (this.host) { this.members[this.pid].stars = me.stars; this.members[this.pid].av = me.av; if (!this.playing) this.sync(); } else this.up?.open && this.up.send({ t: 'me', me }); }
  pos(p) { if (this.host) this.all({ t: 'pos', pid: this.pid, p }); else if (this.up?.open) this.up.send({ t: 'pos', p }); }

  /* ---- nhịp kiểm tra và thay chủ phòng ---- */
  beat() {
    clearInterval(this.hb); this.wake = performance.now();
    this.hb = setInterval(() => {
      const now = performance.now(), slept = now - this.wake; this.wake = now;
      if (this.host) {
        if (slept > 9000 && this.conns.size) { this.host = false; for (const c of this.conns.values()) c.close(); this.conns.clear(); this.drop(); return; }   // máy vừa ngủ dậy, có thể đã có người thay
        if (this.choDen && !this.fixing && Date.now() > this.choDen) { this.choDen = 0; const L = this.list.filter(m => !m.on); for (const m of L) if (this.playing) this.left(m.pid); else delete this.members[m.pid]; if (L.length) this.sync(); }
        this.all({ t: 'hb' }); for (const [pid, c] of this.conns) if (now - c.seen > 9000 && slept < 3000) this.left(pid);
      } else if (this.up) { if (slept > 3000) this.seen = now; else if (now - this.seen > 7000) this.drop(); else if (this.up.open) this.up.send({ t: 'hb' }); }
    }, 1000);
  }
  // lên làm chủ phòng ngay trên máy này. Người khác được giữ chỗ 30 giây để nối sang, quá giờ thì coi như đã rời
  lenChu() { const cu = this.chu; this.host = true; this.chuCu = cu; this.chu = this.pid; this.choDen = Date.now() + 3e4; for (const k in this.members) this.members[k].on = k === this.pid; this.members[this.pid] ||= { ...this.me, color: 0, on: true }; this.beat(); this.on.status(''); this.on.promoted(cu); if (cu !== this.pid) delete this.members[cu]; this.sync(); }
  // ke: chủ phòng chủ động rời và đã chỉ người thay. Người được chỉ chạy tiếp trận ngay, mở cửa phòng sau; những người khác chờ rồi nối sang người đó
  async nhanChu() { this.fixing = true; this.lenChu(); await sleep(350); for (let i = 0; i < 25 && !this.gone; i++) { const c = await this.claim(this.code); if (c === true) break; await sleep(800); } this.host = !this.gone; this.fixing = false; if (!this.gone) { this.choDen = Date.now() + 3e4; this.sync(); } }
  async drop(ke) {
    if (this.gone || this.fixing) return; if (ke === this.pid) { const u = this.up; this.up = null; clearInterval(this.hb); setTimeout(() => { try { u?.close(); } catch { /* đã đóng */ } }, 200); return this.nhanChu(); } this.fixing = true; const up = this.up, quaVong = !!up?.tram; this.up = null; clearInterval(this.hb); try { up?.close(); } catch { /* đã đóng */ }
    this.on.status(ke ? 'Đang chuyển chủ phòng...' : 'Mất kết nối, đang nối lại...');
    if (ke) for (let i = 0, h = Date.now() + 15000; Date.now() < h && !this.gone; i++) { await sleep(i ? 700 : 900); const r = await this.dial(this.code); if (this.gone) return; if (r === true) { this.fixing = false; this.on.status(''); return; } if (r === 'cam' || r === 'full') break; }
    const order = this.list.filter(m => m.on && m.pid !== this.pid).map(m => m.pid).concat(this.pid).sort().indexOf(this.pid);
    await sleep(400 + order * (quaVong ? 5000 : 1500)); const han = Date.now() + 8e4;
    for (let i = 0; i < 40 && !this.gone && Date.now() < han; i++) {
      // giành quyền trước: ai nhanh thì làm chủ phòng, người sau thấy mã đã có chủ thì xin vào
      const c = quaVong && await this.tramMoi().coChu(this.code) ? 'taken' : await this.claim(this.code); if (this.gone) return;
      if (c === true) { this.fixing = false; this.lenChu(); return; }
      const r = c === 'taken' ? await this.dial(this.code) : ''; if (r === true) { this.fixing = false; if (!this.gone) this.on.status(''); return; } if (this.gone) return;
      if (r === 'dang' || r === 'cam' || r === 'full') { this.fixing = false; this.on.status(''); this.on.roiTran(); return; }      // chủ phòng vẫn còn đó, chính máy này rớt mạng nên coi như đã rời
      await sleep(1000 + Math.random() * 1200);
    }
    this.fixing = false; if (!this.gone) { this.on.status(''); this.on.lost(); }
  }
  close() { if (this.gone) return; this.gone = true; clearInterval(this.hb); try { if (this.up?.open) this.up.send({ t: 'bye' }); else if (this.host) this.all({ t: 'chuyen', ke: [...this.conns].filter(([, c]) => c.open).map(q => q[0]).sort()[0] }); } catch { /* đã đóng */ } const p = this.peer; this.tram?.dongHet(); setTimeout(() => p?.destroy(), 250); }
}
