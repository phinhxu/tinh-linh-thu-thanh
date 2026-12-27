// Danh sách phòng công khai đang chờ người (public.phong trong may-chu/supabase.sql). Máy chủ chỉ giữ danh sách, còn chơi chung vẫn nối thẳng giữa các máy (js/net.js).
import { MAY_CHU } from './may-chu.js';
import { dangVao } from './tai-khoan.js';
export const coDS = !!MAY_CHU.url;
async function goi(q) {
  if (!coDS) return null; const c = new AbortController(), h = setTimeout(() => c.abort(), 8000);
  try { const r = await fetch(`${MAY_CHU.url}/rest/v1/rpc/phong`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: MAY_CHU.khoa }, body: JSON.stringify({ q }), signal: c.signal }); return r.ok ? await r.json() : null; } catch { return null; } finally { clearTimeout(h); }
}
const the = () => { const t = dangVao(); return t && { id: t.id, the: t.the }; };
// trả về null nếu không hỏi được máy chủ
export async function dsPhong() { const r = await goi({ viec: 'ds' }); return Array.isArray(r?.ds) ? sach(r.ds) : null; }
const sach = L => L.filter(p => /^[A-Z0-9]{5}$/.test(p.ma) && [0, 1, 2, 3].includes(p.w) && /^([0-9]|inf)$/.test(p.n)).map(p => ({ ...p, n: p.n === 'inf' ? 'inf' : +p.n }));
// lời mời toàn server đang còn hiệu lực. moiServer trả về { ok, con } hoặc { loi, con }: con là số giây phải chờ tới lần mời sau
export async function loiMoi() { const r = await goi({ viec: 'loi_moi' }); return Array.isArray(r?.ds) ? sach(r.ds) : []; }
export async function moiServer(ma) { const t = the(); return t ? await goi({ viec: 'moi', ma, ...t }) || { loi: 'mang' } : { loi: 'het-phien' }; }
let dangGiu = '', luc = 0, truoc = '';
// p: { ma, ten, w, n, so, toi } khi phòng đang chờ công khai, null khi phòng riêng tư, đã vào trận hoặc đã rời. Gọi bao nhiêu lần cũng được, chỉ gửi khi có đổi hoặc quá 8 giây
export function baoPhong(p) {
  const t = the(); if (!t) return; if (!p) { if (dangGiu) { goi({ viec: 'bo', ma: dangGiu, ...t }); dangGiu = truoc = ''; } return; }
  const k = JSON.stringify(p); if (k === truoc && Date.now() - luc < 8000) return; if (dangGiu && dangGiu !== p.ma) goi({ viec: 'bo', ma: dangGiu, ...t }); dangGiu = p.ma; truoc = k; luc = Date.now(); return goi({ viec: 'giu', ...p, n: String(p.n), ...t });
}
