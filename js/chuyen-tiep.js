// Đường vòng qua máy chủ Supabase (Realtime Broadcast), dùng khi hai máy không nối thẳng được với nhau, thường gặp khi khác mạng hoặc dùng 4G.
// Mỗi phòng có một kênh gọi cửa tltt-<mã>; mỗi khách có kênh riêng tltt-<mã>-<số>, chủ phòng và khách nói chuyện ở đó.
// NoiVong giả làm một đầu nối PeerJS (open, send, close, on) nên js/net.js dùng hai loại đường y như nhau.
import { MAY_CHU } from './may-chu.js';
const dev = location.hostname === 'localhost' && new URLSearchParams(location.search).get('rt');
const DIA_CHI = dev ? `ws://localhost:${+dev}` : MAY_CHU.url ? `${MAY_CHU.url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${MAY_CHU.khoa}&vsn=1.0.0` : '';
export const coVong = !!DIA_CHI;
const THUONG = new Set(['pos', 'snap', 'hb']), GOM = 140;      // vị trí, trạng thái, nhịp: gom lại gửi một lượt cho đỡ tốn; tin khác gửi ngay
class NoiVong {
  constructor(tram, kenh) { this.tram = tram; this.kenh = kenh; this.open = false; this.q = []; this.nghe = {}; this.dong = false; }
  on(t, f) { (this.nghe[t] ||= []).push(f); }
  bao(t, v) { for (const f of this.nghe[t] || []) f(v); }
  send(d) { if (this.dong) return; if (d.t === 'pos') this.q = this.q.filter(x => x.t !== 'pos' || x.pid !== d.pid); this.q.push(JSON.parse(JSON.stringify(d))); if (!THUONG.has(d.t)) this.xa(); else this.hen ||= setTimeout(() => this.xa(), GOM); }
  xa() { clearTimeout(this.hen); this.hen = 0; if (!this.q.length) return; const q = this.q; this.q = []; this.tram.phat(this.kenh, { q }); }
  nhan(p) { if (this.dong) return; if (Array.isArray(p.q)) for (const d of p.q) if (d && typeof d === 'object') this.bao('data', d); if (p.x) this.tat(); }
  close() { if (this.dong) return; this.xa(); this.tram.phat(this.kenh, { x: 1 }); this.tat(); }
  tat() { if (this.dong) return; this.dong = true; this.open = false; clearTimeout(this.hen); this.tram.roi(this.kenh); this.bao('close'); }
}
export class Tram {
  constructor() { this.kenh = new Map(); this.cho = new Map(); this.so = 0; this.het = false; }
  mo() {
    return this.dangMo ||= new Promise(ok => {
      let w; try { w = this.w = new WebSocket(DIA_CHI); } catch { return ok(false); } const h = setTimeout(() => { ok(false); w.close(); }, 7000);
      w.onopen = () => { clearTimeout(h); this.nhip = setInterval(() => this.gui({ topic: 'phoenix', event: 'heartbeat', payload: {} }), 25000); ok(true); };
      w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.event === 'phx_reply') { this.cho.get(m.ref)?.(m.payload?.status === 'ok'); this.cho.delete(m.ref); } else if (m.event === 'broadcast') this.kenh.get(m.topic)?.(m.payload?.payload || {}); };
      w.onclose = () => { clearTimeout(h); clearInterval(this.nhip); this.dangMo = null; ok(false); const L = [...this.noi || []]; this.noi = null; for (const c of L) c.tat(); if (!this.het) this.khiDut?.(); };
    });
  }
  gui(m) { const ref = String(++this.so); if (this.w?.readyState === 1) this.w.send(JSON.stringify({ ref, ...m })); return ref; }
  phat(k, payload) { this.gui({ topic: 'realtime:' + k, event: 'broadcast', payload: { type: 'broadcast', event: 'm', payload } }); }
  vao(k, f) { return new Promise(ok => { this.kenh.set('realtime:' + k, f); const ref = String(this.so + 1), h = setTimeout(() => { this.cho.delete(ref); ok(false); }, 6000); this.cho.set(ref, v => { clearTimeout(h); ok(v); }); this.gui({ topic: 'realtime:' + k, event: 'phx_join', join_ref: ref, payload: { config: { broadcast: { self: false, ack: false }, presence: { enabled: false }, postgres_changes: [], private: false } } }); }); }
  roi(k) { const t = 'realtime:' + k; if (!this.kenh.delete(t)) return; this.gui({ topic: t, event: 'phx_leave', payload: {} }); }
  lapNoi(k) { const c = new NoiVong(this, k); (this.noi ||= new Set()).add(c); c.on('close', () => this.noi?.delete(c)); return c; }
  /* chủ phòng: chờ khách gọi cửa, mỗi khách mở một kênh riêng. Rớt mạng thì tự mở lại */
  async tiep(ma, khach) {
    const goi = `tltt-${ma}`, lam = async () => {
      if (this.het || !await this.mo() || this.het) return !this.het && !this.hen && (this.hen = setTimeout(() => { this.hen = 0; lam(); }, 4000), false);
      return this.vao(goi, async p => {
        if (p.hoi) return this.phat(goi, { co: 1 }); const so = String(p.goi || ''); if (!/^[A-Z0-9]{8}$/.test(so) || this.kenh.has(`realtime:${goi}-${so}`) || (this.noi?.size || 0) >= 12) return;
        const c = this.lapNoi(`${goi}-${so}`); khach(c); if (await this.vao(c.kenh, m => c.nhan(m))) { c.open = true; this.phat(c.kenh, { mo: 1 }); c.bao('open'); } else c.tat();
      });
    };
    this.khiDut = () => { if (!this.hen) this.hen = setTimeout(() => { this.hen = 0; lam(); }, 1500); }; return lam();
  }
  // phòng này đang có chủ ở đường vòng không
  async coChu(ma) { if (!await this.mo()) return null; const k = `tltt-${ma}`; return new Promise(async ok => { const xong = v => { clearTimeout(h); this.roi(k); ok(v); }, h = setTimeout(() => xong(false), 3000); await this.vao(k, p => p.co && xong(true)); this.phat(k, { hoi: 1 }); }); }
  /* khách: gọi cửa rồi chờ chủ phòng mở kênh riêng. Trả về đầu nối, 'none' khi không ai trả lời, 'net' khi không tới được máy chủ */
  async goi(ma, so) {
    if (!await this.mo()) return 'net'; const cua = `tltt-${ma}`, c = this.lapNoi(`${cua}-${so}`); let mo; const cho = new Promise(ok => { mo = ok; });
    if (!await this.vao(c.kenh, m => { if (m.mo) { c.open = true; mo(true); } c.nhan(m); }) || !await this.vao(cua, () => {})) { c.tat(); return 'net'; }
    let v = false; for (let i = 0; i < 2 && !v; i++) { this.phat(cua, { goi: so }); v = await Promise.race([cho, new Promise(r => setTimeout(() => r(false), 2200))]); } this.roi(cua); if (v) return c; c.tat(); return 'none';
  }
  dongHet() { this.het = true; clearTimeout(this.hen); for (const c of [...this.noi || []]) c.close(); const w = this.w; setTimeout(() => w?.close(), 300); }
}
