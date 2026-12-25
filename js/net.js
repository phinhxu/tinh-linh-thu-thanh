// Phòng chơi chung qua kết nối trực tiếp giữa các máy (WebRTC, thư viện PeerJS). Không cần máy chủ riêng.
// Máy chủ phòng tính luật chơi và phát trạng thái 10 lần mỗi giây. Chủ phòng thoát thì một người khác tự lên thay với đúng trạng thái đó.
const PRE = 'tinhlinh-thuthanh-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', KEY = 'tinh-linh-thu-thanh-cid';
export const MAX_PLAYERS = 4, COLORS = ['#1fa08f', '#e0693f', '#6a5be0', '#d8a01f'];
const sleep = t => new Promise(r => setTimeout(r, t)), rand = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => ABC[b % ABC.length]).join('');
let cid; try { cid = localStorage.getItem(KEY) || rand(10); localStorage.setItem(KEY, cid); } catch { cid = rand(10); }
export const clean = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const text = (v, n) => String(v ?? '').replace(/[<>&"'`]/g, '').trim().slice(0, n);
function safeStars(o) { const out = {}; for (const k in o || {}) { const i = +k, v = +o[k]; if (Number.isInteger(i) && i >= 1 && i <= 36 && v >= 0) out[i] = Math.min(5, Math.floor(v)); } return out; }

// kết nối thử trên máy khi lập trình: thêm ?peer=9000 lúc chạy localhost
const dev = location.hostname === 'localhost' && new URLSearchParams(location.search).get('peer');
const opts = dev ? { host: 'localhost', port: +dev, path: '/', secure: false } : {};
let lib; const loadLib = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.min.js'; s.onload = ok; s.onerror = () => { lib = null; no(Error('lib')); }; document.head.append(s); });

export class Net {
  // on: { room, joined, left, promoted, state, err, status, start, lobby, snap, act, pos, lost }
  constructor(on) { this.on = on; this.pid = cid; this.code = null; this.host = false; this.members = {}; this.conns = new Map(); this.gone = false; this.epoch = 0; }
  get list() { return Object.entries(this.members).map(([pid, m]) => ({ pid, ...m })); }
  get online() { return this.list.filter(m => m.on).length; }
  who(pid) { return this.members[pid]; }

  async create(me) { this.me = me; for (let i = 0; i < 5; i++) { const code = rand(5); if (await this.claim(code) === true) { this.first(code); return code; } } throw Error('Không tạo được phòng, thử lại sau ít phút'); }
  first(code) { this.code = code; this.host = true; this.members = { [this.pid]: { ...this.me, color: 0, on: true } }; this.beat(); this.on.room(); }
  // back: quay lại phòng cũ, nếu không còn ai giữ phòng thì tự mở lại
  async join(code, me, back) {
    this.me = me; this.code = code; if (back && await this.claim(code) === true) { this.first(code); return true; }
    const r = await this.dial(code); if (r === true) return true;
    this.close(); throw Error(r === 'none' ? 'Không tìm thấy phòng này. Kiểm tra lại mã, hoặc nhờ chủ phòng tạo phòng mới' : r === 'full' ? `Phòng đã đủ ${MAX_PLAYERS} người` : 'Không nối được. Kiểm tra mạng, hoặc thử đổi giữa Wi-Fi và 4G');
  }
  async open(id) {                  // mở một đầu nối, trả về true, 'taken' hoặc 'net'
    try { await loadLib(); } catch { return 'net'; }
    this.peer?.destroy(); const p = this.peer = new window.Peer(id, opts);
    return new Promise(ok => { const t = setTimeout(() => ok('net'), 12000), end = v => { clearTimeout(t); ok(v); }; p.on('open', () => end(true)); p.on('error', e => { if (e.type === 'unavailable-id') end('taken'); else if (e.type !== 'peer-unavailable') end('net'); }); });
  }
  async claim(code) {
    const r = await this.open(PRE + code); if (r !== true || this.gone) return r; const p = this.peer; this.host = true;
    p.on('connection', c => this.guest(c)); p.on('disconnected', () => { if (!this.gone && this.peer === p && !p.destroyed) setTimeout(() => { try { if (this.peer === p) p.reconnect(); } catch { /* thử lại lần sau */ } }, 1500); });
    return true;
  }
  async dial(code, ms = 12000) {
    this.host = false; const o = await this.open(); if (o !== true) return o; const p = this.peer;
    return new Promise(ok => {
      let done = false; const end = v => { if (!done) { done = true; clearTimeout(t); ok(v); } }, t = setTimeout(() => end("net"), ms), c = p.connect(PRE + code, { reliable: true, serialization: 'json' });
      p.on('error', e => { if (e.type === 'peer-unavailable') end('none'); });
      c.on('open', () => c.send({ t: 'hi', pid: this.pid, me: this.me }));
      c.on('data', d => { if (d.t === 'full') return end('full'); if (d.t === 'ok') { this.pid = d.pid; this.up = c; this.seen = performance.now(); this.beat(); end(true); } if (this.up === c) { this.seen = performance.now(); this.recv(d); } });
      c.on('close', () => { end('net'); if (this.up === c) this.drop(); });
    });
  }
  /* ---- phía chủ phòng ---- */
  guest(c) {
    let pid = null; const kill = setTimeout(() => pid || c.close(), 8000);
    c.on('data', d => {
      if (d?.t === 'hi' && !pid) {
        clearTimeout(kill); let id = text(d.pid, 14) || rand(8); if (id === this.pid) id += '2';   // hai tab trên cùng một máy
        const old = this.members[id]; if (!old && this.list.length >= MAX_PLAYERS) { const off = this.list.find(m => !m.on && !this.playing); if (off) delete this.members[off.pid]; else { c.send({ t: 'full' }); setTimeout(() => c.close(), 500); return; } }
        pid = id; const prev = this.conns.get(pid); this.conns.set(pid, c); c.seen = performance.now(); prev?.close();
        const used = this.list.map(m => m.color); this.members[pid] = { name: text(d.me?.name, 14) || 'Bạn', stars: safeStars(d.me?.stars), color: old?.color ?? [0, 1, 2, 3].find(i => !used.includes(i)) ?? 0, on: true };
        c.send({ t: 'ok', pid }); this.on.joined?.(pid); this.sync(); if (this.playing) c.send(this.startMsg()); return;
      }
      if (!pid || this.conns.get(pid) !== c) return; c.seen = performance.now();
      if (d.t === 'pos') { this.on.pos(pid, d.p); this.all({ t: 'pos', pid, p: d.p }, pid); } else if (d.t === 'act') c.send({ t: 'res', n: d.n, err: this.on.act(pid, d.k, d.a) ?? null }); else if (d.t === 'me') { this.members[pid].stars = safeStars(d.me?.stars); this.on.joined?.(pid); } else if (d.t === 'bye') this.left(pid, true);
    });
    c.on('close', () => pid && this.conns.get(pid) === c && this.left(pid));
  }
  left(pid, bye) { this.conns.get(pid)?.close(); this.conns.delete(pid); const m = this.members[pid]; if (!m) return; if (bye && !this.playing) delete this.members[pid]; else m.on = false; this.on.left?.(pid); this.sync(); }
  all(m, except) { for (const [pid, c] of this.conns) if (pid !== except && c.open) c.send(m); }
  sync() { this.all({ t: 'room', m: this.members }); this.on.room(); }
  startMsg() { return { t: 'start', ...this.playing, s: this.on.state() }; }
  start(w, n, id) { this.playing = { w, n, id }; for (const m of this.list) if (!m.on) delete this.members[m.pid]; this.sync(); }
  announce() { this.all(this.startMsg()); }
  lobby() { this.playing = null; for (const m of this.list) if (!m.on) delete this.members[m.pid]; this.all({ t: 'lobby' }); this.sync(); }
  snap(s, ev, x) { this.all({ t: 'snap', s, ev, x }); }

  /* ---- phía khách ---- */
  recv(d) {
    if (d.t === 'room') { this.members = d.m; this.on.room(); } else if (d.t === 'start') { this.playing = { w: d.w, n: d.n, id: d.id }; this.on.start(d.w, d.n, d.id, d.s); } else if (d.t === 'snap') this.on.snap(d.s, d.ev, d.x);
    else if (d.t === 'pos') this.on.pos(d.pid, d.p); else if (d.t === 'res') { if (d.err) this.on.err(d.err); } else if (d.t === 'lobby') { this.playing = null; this.on.lobby(); }
  }
  act(k, a) { if (this.up?.open) this.up.send({ t: 'act', n: ++this.epoch, k, a }); else this.on.err('Đang nối lại, chờ chút nhé'); }
  refresh(me) { this.me = me; if (this.host) { this.members[this.pid].stars = me.stars; } else this.up?.open && this.up.send({ t: 'me', me }); }
  pos(p) { if (this.host) this.all({ t: 'pos', pid: this.pid, p }); else if (this.up?.open) this.up.send({ t: 'pos', p }); }

  /* ---- nhịp kiểm tra và thay chủ phòng ---- */
  beat() {
    clearInterval(this.hb); this.wake = performance.now();
    this.hb = setInterval(() => {
      const now = performance.now(), slept = now - this.wake; this.wake = now;
      if (this.host) {
        if (slept > 9000 && this.conns.size) { this.host = false; for (const c of this.conns.values()) c.close(); this.conns.clear(); this.drop(); return; }   // máy vừa ngủ dậy, có thể đã có người thay
        this.all({ t: 'hb' }); for (const [pid, c] of this.conns) if (now - c.seen > 9000 && slept < 3000) this.left(pid);
      } else if (this.up) { if (slept > 3000) this.seen = now; else if (now - this.seen > 7000) this.drop(); else if (this.up.open) this.up.send({ t: 'hb' }); }
    }, 1000);
  }
  async drop() {
    if (this.gone || this.fixing) return; this.fixing = true; const up = this.up; this.up = null; clearInterval(this.hb); try { up?.close(); } catch { /* đã đóng */ }
    this.on.status('Mất kết nối, đang nối lại...'); const order = this.list.filter(m => m.on && m.pid !== this.pid).map(m => m.pid).concat(this.pid).sort().indexOf(this.pid);
    await sleep(400 + order * 1500);
    for (let i = 0; i < 40 && !this.gone; i++) {
      // giành quyền trước: ai nhanh thì làm chủ phòng, người sau thấy mã đã có chủ thì xin vào
      const c = await this.claim(this.code); if (this.gone) return;
      if (c === true) { for (const k in this.members) this.members[k].on = k === this.pid; this.members[this.pid] ||= { ...this.me, color: 0, on: true }; this.fixing = false; this.beat(); this.on.status(''); this.on.promoted(); this.sync(); return; }
      if (c === 'taken' && await this.dial(this.code, 9000) === true) { this.fixing = false; if (!this.gone) this.on.status(''); return; } if (this.gone) return;
      await sleep(1000 + Math.random() * 1200);
    }
    this.fixing = false; if (!this.gone) { this.on.status(''); this.on.lost(); }
  }
  close() { this.gone = true; clearInterval(this.hb); try { if (this.up?.open) this.up.send({ t: 'bye' }); } catch { /* đã đóng */ } const p = this.peer; setTimeout(() => p?.destroy(), 250); }
}
