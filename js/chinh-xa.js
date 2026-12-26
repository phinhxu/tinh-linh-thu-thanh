// Lấy bảng chỉnh số từ máy chủ trước khi game dựng số liệu. Mất mạng hay máy chủ chậm thì dùng bản nhớ trên máy, chưa có nữa thì dùng số trong code, nên game luôn mở được.
import { MAY_CHU } from './may-chu.js';
import { loc } from './chinh.js';
const W = typeof window !== 'undefined', NHO = 'tinh-linh-thu-thanh-chinh'; export const KHOA_NHAP = 'tinh-linh-thu-thanh-chinh-nhap';
export const NHAP = W && new URLSearchParams(location.search).has('nhap');      // chơi thử bản nháp, mở từ trang quản trị
const doc = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
export async function taiBan() {
  if (!MAY_CHU.url) return null; const c = new AbortController(), h = setTimeout(() => c.abort(), 8000);
  try { const r = await fetch(`${MAY_CHU.url}/rest/v1/rpc/cau_hinh`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: MAY_CHU.khoa }, body: '{}', signal: c.signal }), o = r.ok ? await r.json() : null; return Number.isInteger(o?.so) && o.so >= 0 && o.ch && typeof o.ch === 'object' ? o : null; } catch { return null; } finally { clearTimeout(h); }
}
let ban = -1;
async function lay() {
  if (!W) { try { return JSON.parse(self.name).ch; } catch { return {}; } }      // máy chơi thử chạy ở luồng riêng nhận bảng qua tên luồng; chạy bằng Node thì dùng số trong code
  if (location.pathname.includes('/quan-tri/')) return {}; if (NHAP) return doc(KHOA_NHAP)?.ch;
  const cu = doc(NHO), tai = taiBan().then(o => { if (o) try { localStorage.setItem(NHO, JSON.stringify(o)); } catch { /* hết chỗ thì thôi */ } return o; }), o = await Promise.race([tai, new Promise(r => setTimeout(r, cu ? 1500 : 4000))]) || cu; ban = o?.so ?? -1; return o?.ch;
}
export const CH = loc(await lay());
// đang mở game lâu mà có bản chỉnh mới hơn: trả về true để tải lại trang
let luc = Date.now(); export async function coBanMoi() { if (!W || NHAP || Date.now() - luc < 3e5) return false; luc = Date.now(); const o = await taiBan(); return !!o && o.so !== ban; }
