// Tài khoản: ID và mã số, tiến trình lưu theo ID trên Supabase (mã máy chủ: may-chu/supabase.sql). Địa chỉ là MAY_CHU trong js/cau-hinh.js.
import { MAY_CHU, MAY_CHU_CU } from './cau-hinh.js';
import { dong, moGoi } from './luu.js';
const KHOA = 'tinh-linh-thu-thanh-tk', CU = 'tinh-linh-thu-thanh-truoc-khi-vao'; let tk = null, hen = 0, dangGui = null, tre = 4000, hetPhien = () => {}, doi = () => {}, coThu = () => {}, layLuu = null;
const SB = !!MAY_CHU.url, VER = SB ? 2 : 1; export const bat = SB || !!MAY_CHU_CU; 
// không tích Ghi nhớ đăng nhập: khóa phiên nằm ở sessionStorage, đóng game là mất. TAM đánh dấu bản lưu trên máy thuộc về phiên đó, để lần mở sau dọn đi
const TAM = KHOA + '-tam'; let tam = false; try { tk = JSON.parse(localStorage.getItem(KHOA)); if (!tk) { tk = JSON.parse(sessionStorage.getItem(KHOA)); tam = !!tk; } } catch { /* chưa có */ } if (!tk?.id || !tk.the) tk = null;
// tài khoản đang đăng nhập ở máy chủ cũ: hỏi lại mã số một lần để chuyển sang máy chủ mới, tiến trình trên máy giữ nguyên
let chuyen = SB && tk && tk.v !== 2 ? tk.id : ''; if (chuyen) tk = null; export const canChuyen = () => chuyen;
 const noCu = !!tk?.no; let cho = !!tk;      // cho: chưa biết bản nào mới nhất thì chưa gửi gì lên
export const dangVao = () => tk; const giu = () => { try { const [A, B] = tam ? [sessionStorage, localStorage] : [localStorage, sessionStorage]; B.removeItem(KHOA); tk ? A.setItem(KHOA, JSON.stringify(tk)) : A.removeItem(KHOA); tk && tam ? localStorage.setItem(TAM, '1') : localStorage.removeItem(TAM); } catch { /* máy không cho lưu */ } };
export const datNho = nho => { tam = !nho; };
export function hetTam() { try { if (tk || !localStorage.getItem(TAM)) return; localStorage.setItem(CU, dong(layLuu())); localStorage.removeItem(TAM); hetPhien(true); } catch { /* máy không cho lưu */ } }
export const LOI = { 'trung-id': 'Tên này đã có người dùng, hãy chọn tên khác', 'id-sai': 'Tên tài khoản dài 3 tới 16 ký tự, chỉ gồm chữ không dấu, số và dấu _', 'ma-sai-dang': 'Mật khẩu dài 6 tới 12 chữ số', sai: 'Sai tên tài khoản hoặc mật khẩu', ban: 'Máy chủ đang bận, hãy thử lại sau ít phút', mang: 'Không kết nối được, hãy kiểm tra mạng rồi thử lại' };
async function goi(viec, d, o = {}, cu = !SB) {
  const c = new AbortController(), h = setTimeout(() => c.abort(), 25000);
  try { const q = { viec, ...d }, r = await (cu ? fetch(MAY_CHU_CU, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(q), signal: c.signal, ...o }) : fetch(`${MAY_CHU.url.replace(/\/+$/, '')}/rest/v1/rpc/tai_khoan`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: MAY_CHU.khoa }, body: JSON.stringify({ q }), signal: c.signal, ...o })), k = await r.json(); if (typeof k?.thu === 'number') coThu(k.thu); return k; } catch { return { loi: 'mang' }; } finally { clearTimeout(h); }
}
const loiChu = r => r.loi === 'cam' ? `Tài khoản đang bị khóa. Lý do: ${r.ly_do}` : r.loi === 'khoa' ? `Sai quá nhiều lần, thử lại sau ${r.phut} phút` : LOI[r.loi] || 'Có lỗi ở máy chủ, hãy thử lại';
export const chuanId = t => t.trim().toLowerCase(), idDung = t => /^[a-z0-9_]{3,16}$/.test(t), maDung = t => /^\d{6,12}$/.test(t);
// tạo tài khoản: tiến trình đang có trên máy đi theo tài khoản mới
export async function tao(id, ma, save) { const r = await goi('tao', { id, ma, luu: dong(save) }); if (!r.ok) return { loi: loiChu(r) }; tk = { id: r.id, the: r.the, luc: r.luc, no: 0, v: VER }; chuyen = ''; giu(); return { ok: 1 }; }
// đăng nhập: dùng tiến trình của tài khoản, bản đang có trên máy được cất riêng chứ không trộn vào
export async function vao(id, ma, save, lanh) {
  let r = await goi('vao', { id, ma }); if (SB && r.loi === 'sai' && MAY_CHU_CU) r = await mangSang(id, ma, chuyen === id && lanh ? save : null) || r; if (!r.ok) return { loi: loiChu(r) }; const s = moGoi(r.luu); if (!s) return { loi: 'Tiến trình trên máy chủ bị hỏng, hãy báo người làm game' };
  try { localStorage.setItem(CU, dong(save)); } catch { /* hết chỗ thì bỏ qua */ } tk = { id: r.id, the: r.the, luc: r.luc, no: 0, v: VER }; chuyen = ''; giu(); return { ok: 1, save: s };
}
// ID chưa có ở máy chủ mới: hỏi máy chủ cũ, đúng mã số thì lập lại đúng tài khoản đó. save: bản trên máy, có khi máy này đang giữ chính tài khoản ấy và bản lành lặn, lúc đó nó là bản mới nhất
async function mangSang(id, ma, save) {
  const c = await goi('vao', { id, ma }, {}, true); if (c.loi === 'sai') return null; if (!c.ok) return c; const luu = save ? dong(save) : c.luu, r = await goi('tao', { id, ma, luu }); return r.ok ? { ...r, luu } : r.loi === 'trung-id' ? null : r;
}
// mở game khi đã đăng nhập từ trước. Lần trước còn phần chưa gửi và bản trên máy lành lặn (lanh) thì gửi lên, không thì lấy bản trên máy chủ. Không có mạng thì chơi tiếp bằng bản trên máy, có mạng lại thì gửi
export async function moLai(lanh) {
  const xong = () => { cho = false; }; if (!tk) { xong(); return null; } if (noCu && lanh) { xong(); await Promise.race([gui(), new Promise(r => setTimeout(r, 8000))]); return null; }
  const r = await Promise.race([goi('tai', tk), new Promise(r => setTimeout(() => r({ loi: 'mang' }), 9000))]); if (r.loi === 'het-phien') { xong(); thoat(); return null; } if (!r.ok) { if (lanh) xong(); else return moLai(lanh); return null; }
  const s = moGoi(r.luu); if (s) { tk.luc = r.luc; tk.no = 0; giu(); } xong(); return s;
}
export function noi(o) { hetPhien = o.hetPhien; doi = o.doi; layLuu = o.layLuu; coThu = o.coThu; }
// thư quà đang chờ nhận. Máy chủ chỉ đánh dấu đã nhận khi bản lưu có số thư đó về tới nơi
export const thu = () => tk && SB ? goi('thu', tk) : Promise.resolve({ loi: 'mang' });
const thoat = () => { try { localStorage.setItem(CU, dong(layLuu())); } catch { /* hết chỗ thì bỏ qua */ } tk = null; clearTimeout(hen); giu(); hetPhien(); };
export function canLuu() { if (!tk || cho) return; if (!tk.no) { tk.no = 1; giu(); } clearTimeout(hen); hen = setTimeout(gui, tre); }
export async function gui() {
  clearTimeout(hen); if (!tk?.no) return true; if (cho) return false; if (dangGui) { await dangGui; return tk?.no ? gui() : true; } const id = tk.id; tk.no = 1; const luu = dong(layLuu());
  dangGui = goi('luu', { ...tk, luu }); const r = await dangGui; dangGui = null; if (!tk || tk.id !== id) return false; if (r.loi === 'het-phien') { thoat(); return false; }
  if (!r.ok) { tre = Math.min(12e4, tre * 2); hen = setTimeout(gui, tre); doi(); return false; } tre = 4000; tk.luc = r.luc; if (dong(layLuu()) === luu) tk.no = 0; else hen = setTimeout(gui, tre); giu(); doi(); return true;
}
export async function ra() { if (!await gui()) return false; const t = tk; tk = null; giu(); goi('ra', t || {}); return true; }
if (bat) { addEventListener('storage', e => { if (e.key !== KHOA || tam) return; let m = null; try { m = JSON.parse(e.newValue); } catch { /* bỏ qua */ } if ((m?.the || '') !== (tk?.the || '')) location.reload(); }); addEventListener('online', () => tk?.no && gui()); document.addEventListener('visibilitychange', () => { if (document.hidden && tk?.no && !cho && !dangGui) { const luu = dong(layLuu()); goi('luu', { ...tk, luu }, luu.length < 6e4 ? { keepalive: true } : {}).then(r => { if (r.ok && tk && dong(layLuu()) === luu) { tk.no = 0; tk.luc = r.luc; giu(); clearTimeout(hen); } }); } }); }
