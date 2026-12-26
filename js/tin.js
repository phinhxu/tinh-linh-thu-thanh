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
// nhớ trên máy theo từng tài khoản: { số của tin: số lần đã tự mở, -1 là người chơi chọn không hiện nữa }
let ai = ''; export const choAi = id => { ai = id || ''; daMo.clear(); docBo(); }; const daMo = new Set();      // daMo: đã tự mở trong lần vào game này
const nho = () => { try { const o = JSON.parse(localStorage.getItem(`${NHO}-${ai}`)); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const ghi = o => { try { localStorage.setItem(`${NHO}-${ai}`, JSON.stringify(Object.fromEntries(Object.entries(o).slice(-60)))); } catch { /* máy không cho lưu thì lần sau hiện lại */ } };
export const chuaDoc = () => { const o = nho(); return TIN.tb.filter(t => !(t.so in o)); };
// trang sắp tự tải lại vì có bản chỉnh mới: không tính là một lần vào game
export const boQua = () => { try { sessionStorage.setItem('tl-bo-tin', JSON.stringify([...daMo])); } catch { /* thì hiện thêm một lần */ } };
const docBo = () => { try { const a = JSON.parse(sessionStorage.getItem('tl-bo-tin')); sessionStorage.removeItem('tl-bo-tin'); if (Array.isArray(a)) a.forEach(n => daMo.add(n)); } catch { /* bỏ qua */ } };
export const canMo = () => { const o = nho(); return TIN.tb.filter(t => t.lan && !daMo.has(t.so) && o[t.so] !== -1 && (t.lan < 0 || (o[t.so] || 0) < t.lan)); };
export const daXem = (L, tuMo) => { const o = nho(); for (const t of L) { if (tuMo) daMo.add(t.so); if (o[t.so] !== -1) o[t.so] = (o[t.so] || 0) + (tuMo ? 1 : 0); } ghi(o); };
export const dungHien = (L, tat) => { const o = nho(); for (const t of L) o[t.so] = tat ? -1 : 1; ghi(o); };
const hai = n => String(n).padStart(2, '0');
export const gioChu = t => { const d = new Date(t), n = new Date(gioMay()); return `${hai(d.getHours())}:${hai(d.getMinutes())}${d.toDateString() === n.toDateString() ? '' : ` ngày ${d.getDate()}/${d.getMonth() + 1}`}`; };
export const demNguoc = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h >= 24 ? `${Math.floor(h / 24)} ngày ${h % 24} giờ` : h ? `${h} giờ ${m} phút` : m >= 5 ? `${m} phút` : `${m}:${hai(s % 60)}`; };
