// Kho lưu avatar: bảng riêng trên máy chủ (public.avatar), không nằm chung với tiến trình và Unit. Bản nhớ trên máy để mở game là thấy ngay.
import { MAY_CHU } from './may-chu.js';
import { dangVao } from './tai-khoan.js';
import { chuan, MAC_DINH } from './avatar.js';
import { NGAN, DO, giaMon } from './avatar-do.js';
const NHO = 'tinh-linh-thu-thanh-avatar'; let kho = null, id = '', hen = 0, doi = () => {};
export const khiDoi = f => { doi = f; };
const sach = o => { if (!Array.isArray(o?.bo)) return null; const bo = [0, 1, 2].map(i => o.bo[i] ? chuan(o.bo[i]) : null), chon = bo[o.chon] ? o.chon : bo.findIndex(Boolean); const mua = [...new Set((Array.isArray(o.mua) ? o.mua : []).map(String))].filter(k => { const [n, m] = k.split(':'); return DO[n]?.some(q => q.ma === m); }); for (const b of bo) if (b) for (const n in NGAN) { const q = b[n] && DO[n].find(q => q.ma === b[n][0]); if (q && giaMon(n, q) && !mua.includes(`${n}:${q.ma}`)) b[n] = NGAN[n].trong ? null : [DO[n].find(v => !giaMon(n, v) && v.nhom === q.nhom).ma, b[n][1]]; } return chon < 0 ? null : { chon, bo, mua, luc: +o.luc || 0 }; };
const docMay = () => { try { return sach(JSON.parse(localStorage.getItem(`${NHO}-${id}`))); } catch { return null; } }, ghiMay = () => { try { localStorage.setItem(`${NHO}-${id}`, JSON.stringify(kho)); } catch { /* hết chỗ thì chỉ còn bản máy chủ */ } };
async function goi(viec, d) {
  const t = dangVao(); if (!t || !MAY_CHU.url) return null; const c = new AbortController(), h = setTimeout(() => c.abort(), 10000);
  try { const r = await fetch(`${MAY_CHU.url}/rest/v1/rpc/avatar`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: MAY_CHU.khoa }, body: JSON.stringify({ q: { viec, id: t.id, the: t.the, ...d } }), signal: c.signal }); return r.ok ? await r.json() : null; } catch { return null; } finally { clearTimeout(h); }
}
const day = () => { clearTimeout(hen); hen = 0; if (kho && dangVao()?.id === id) goi('luu', { do: kho }); };
// gọi sau khi đăng nhập xong. Trả về true nếu tài khoản này chưa dựng avatar lần nào
export async function moKho(ai) {
  if (hen) day(); id = ai || ''; kho = docMay(); if (kho) doi(); const cua = id, r = await goi('lay'); if (cua !== id) return false; const s = sach(r?.do);
  if (s && (!kho || s.luc >= kho.luc)) { kho = s; ghiMay(); doi(); } else if (kho && r?.ok) day(); if (!kho && !r) return null; return !kho && !!r?.ok;      // không hỏi được máy chủ thì chưa bắt dựng, tránh đè lên avatar đã có
}
export const boDo = () => kho?.bo[kho.chon] || MAC_DINH;
export const coMon = (n, q) => !giaMon(n, q) || !!kho?.mua.includes(`${n}:${q.ma}`);
// ghi món vừa mua (vàng đã trừ ở tiến trình) và mặc luôn
export function themMon(n, ma, o) { luuDo(o); if (!kho.mua.includes(`${n}:${ma}`)) kho.mua.push(`${n}:${ma}`); luuDo(o); }
export function luuDo(o) { kho ||= { chon: 0, bo: [null, null, null], mua: [], luc: 0 }; kho.bo[kho.chon] = chuan(o); kho.luc = Date.now(); ghiMay(); clearTimeout(hen); hen = setTimeout(day, 900); doi(); }
if (typeof addEventListener === 'function') addEventListener('pagehide', () => { if (hen) day(); });
