// Thống kê: mỗi trận xong, thua hoặc bỏ giữa chừng thì gửi một dòng lên máy chủ (public.tran), xem ở trang quản trị mục Thống kê.
// Mất mạng thì giữ lại trên máy, lần sau gửi tiếp. Không ảnh hưởng gì tới trận đấu hay phần thưởng.
import { MAY_CHU } from './cau-hinh.js';
import { banDang } from './chinh-xa.js';
import { dangVao } from './tai-khoan.js';
const KHOA = 'tinh-linh-thu-thanh-tran'; let dang = false;
const doc = () => { try { const L = JSON.parse(localStorage.getItem(KHOA)); return Array.isArray(L) ? L : []; } catch { return []; } }, giu = L => { try { L.length ? localStorage.setItem(KHOA, JSON.stringify(L.slice(-30))) : localStorage.removeItem(KHOA); } catch { /* máy không cho lưu */ } };
async function goi(d, t) {
  const c = new AbortController(), h = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(`${MAY_CHU.url}/rest/v1/rpc/tran`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: MAY_CHU.khoa }, body: JSON.stringify({ q: { ...d, id: t.id, the: t.the } }), signal: c.signal }); return r.ok ? await r.json() : r.status < 500 && r.status !== 429 ? { loi: 'bo' } : null; } catch { return null; } finally { clearTimeout(h); }
}
// gửi hết những trận đang giữ của người đang đăng nhập
export async function guiTran() {
  const t = dangVao(); if (dang || !t || !MAY_CHU.url) return; dang = true;
  try { for (const d of doc().filter(q => q.id === t.id)) { const r = await goi(d, t); if (!r || r.loi === 'ban' || r.loi === 'het-phien') break; giu(doc().filter(q => q.ma !== d.ma)); } } finally { dang = false; }
}
// s: trận đấu, kq: 1 thắng, 0 thua, 2 bỏ giữa chừng, doi: đội mang vào, sao: sao của từng nhân vật đang có
export function ghiTran(s, stage, ma, kq, doi, sao, nguoi) {
  const t = dangVao(); if (!t || !s?.wave) return; const D = doi.filter(Boolean).slice(0, 5);
  giu([...doc().filter(q => q.ma !== ma), { id: t.id, ma, w: stage.w, n: stage.inf ? 10 : stage.n, kq, mang: Math.max(0, s.lives), dot: s.wave, tong: stage.inf ? 0 : stage.waves, doi: D, sao: D.map(i => sao[i] || 0), dung: [...new Set(s.units.filter(u => u.o === s.me).map(u => u.id))].slice(0, 5), ban: Math.max(0, banDang()), nguoi: Math.max(1, Math.min(3, nguoi)) }]); guiTran();
}
