// Tin từ máy chủ trong lúc đang mở game: thông báo, bảo trì, có bản chỉnh số mới hay chưa. Mất mạng hay máy chủ lỗi thì coi như không có tin gì, game vẫn chơi được.
import { MAY_CHU } from './may-chu.js';
export const TIN = { tb: [], bt: null, so: -1 }; let lech = 0, luc = 0, dang = null; const NHO = 'tinh-linh-thu-thanh-tin';
export const gioMay = () => Date.now() + lech;      // giờ máy chủ, để máy chỉnh sai giờ vẫn đếm đúng
// hoi: số mili giây tối thiểu từ lần hỏi trước
export function hoiTin(hoi = 0) {
  if (dang || !MAY_CHU.url || Date.now() - luc < hoi) return dang || Promise.resolve(false); luc = Date.now(); const c = new AbortController(), h = setTimeout(() => c.abort(), 8000);
  return dang = fetch(`${MAY_CHU.url}/rest/v1/rpc/tin`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: MAY_CHU.khoa }, body: '{}', signal: c.signal }).then(r => r.ok ? r.json() : null).then(o => { if (!o || !Array.isArray(o.tb) || !Number.isFinite(o.gio)) return false; lech = o.gio - Date.now(); TIN.tb = o.tb; TIN.bt = Number.isFinite(o.bt?.tu) ? o.bt : null; TIN.so = o.so; return true; }).catch(() => false).finally(() => { clearTimeout(h); dang = null; });
}
// '' là đang mở, 'sap' là đã hẹn giờ, 'dang' là đang bảo trì
export const baoTri = () => { const b = TIN.bt, t = gioMay(); return !b || b.den && t >= b.den ? '' : t >= b.tu ? 'dang' : 'sap'; };
const daDoc = () => { try { const a = JSON.parse(localStorage.getItem(NHO)); return Array.isArray(a) ? a : []; } catch { return []; } };
export const chuaDoc = () => { const D = daDoc(); return TIN.tb.filter(t => !D.includes(t.so)); };
export const danhDau = () => { try { localStorage.setItem(NHO, JSON.stringify([...new Set([...TIN.tb.map(t => t.so), ...daDoc()])].slice(0, 60))); } catch { /* máy không cho lưu thì lần sau hiện lại */ } };
const hai = n => String(n).padStart(2, '0');
export const gioChu = t => { const d = new Date(t), n = new Date(gioMay()); return `${hai(d.getHours())}:${hai(d.getMinutes())}${d.toDateString() === n.toDateString() ? '' : ` ngày ${d.getDate()}/${d.getMonth() + 1}`}`; };
export const demNguoc = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h >= 24 ? `${Math.floor(h / 24)} ngày ${h % 24} giờ` : h ? `${h} giờ ${m} phút` : m >= 5 ? `${m} phút` : `${m}:${hai(s % 60)}`; };
