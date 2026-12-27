// Lưu tiến trình trên máy, có mã kiểm tra để hạn chế sửa ngọc bằng tay. Đây là web tĩnh nên chỉ chặn được cách sửa đơn giản.
import { byId, STARTERS, TEAM, MAX_STAR } from './data.js';
import { TRIEU_HOI, NHIEM_VU, DIEM_DANH } from './cau-hinh.js';
const CU = 'tinh-linh-thu-thanh-v1', KEY = 'tinh-linh-thu-thanh-v2', BAN2 = KEY + '-du', MUOI = 'thuy-cung|rung-thi-tham|28';
const bam = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
const ky = d => bam(MUOI + d + bam(d + MUOI)), goi = o => { const d = JSON.stringify(o); return JSON.stringify({ d, k: ky(d) }); };
const mo = t => { try { const o = JSON.parse(t); if (typeof o?.d !== 'string') return null; const s = JSON.parse(o.d); return { s, dung: ky(o.d) === o.k }; } catch { return null; } };
export const homNay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ngayMoi = d => ({ d, cay: 0, nv: Object.fromEntries(NHIEM_VU.map(n => [n.ma, 0])), nhan: {} });
export const fresh = () => ({ gems: 500, owned: Object.fromEntries(STARTERS.map(i => [i, 0])), team: [...STARTERS], cleared: {}, inf: [0, 0, 0, 0], pityS: 0, pityU: 0, xp: 0, vang: 0, manh: {}, thu: [], ls: [], dd: { so: 0, cuoi: '' }, ngay: ngayMoi(homNay()), quaSR: 0, muted: false, khongMoi: false, name: '', auto: {}, last: [], doi: [[], [], []], doiSo: 0 });
const int = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0)), la = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v : '';
// làm sạch dữ liệu lưu, từ máy hay từ mã sao lưu, bản cũ hay mới
export function sach(o) {
  const n = fresh(); if (!o?.owned) return null;
  n.owned = Object.fromEntries(Object.entries(o.owned).filter(([k]) => byId[k]).map(([k, v]) => [k, int(v, 0, MAX_STAR)])); if (!Object.keys(n.owned).length) return null;
  n.team = [...new Set((o.team || []).map(Number))].filter(i => i in n.owned).slice(0, TEAM); n.gems = int(o.gems, 0, 1e9); n.pityS = int(o.pityS ?? o.pity, 0, TRIEU_HOI.baoHiem.SSR - 1); n.pityU = int(o.pityU, 0, TRIEU_HOI.baoHiem.UR - 1); n.xp = int(o.xp, 0, 1e9); n.vang = int(o.vang, 0, 1e9); for (const k in o.manh || {}) if (byId[k]) n.manh[k] = int(o.manh[k], 0, 1e4); n.thu = (Array.isArray(o.thu) ? o.thu : []).filter(Number.isInteger).slice(-200); n.ls = (Array.isArray(o.ls) ? o.ls : []).filter(q => Array.isArray(q) && byId[q[1]]).slice(0, TRIEU_HOI.lichSu).map(q => [int(q[0], 0, 1e13), +q[1], int(q[2], 0, 3), q[3] ? 1 : 0]); n.inf = n.inf.map((_, i) => int(o.inf?.[i], 0, 1e6));
  n.cleared = Object.fromEntries(Object.entries(o.cleared || {}).filter(([k]) => /^[0-3]-[0-9]$/.test(k)).map(([k, v]) => [k, int(v, 1, 3)])); n.name = String(o.name || '').slice(0, 14); n.muted = !!o.muted; n.khongMoi = !!o.khongMoi; for (const k in o.auto || {}) if (byId[k]) n.auto[k] = !!o.auto[k];
  n.dd = { so: int(o.dd?.so, 0, DIEM_DANH.length - 1), cuoi: la(o.dd?.cuoi) }; if (la(o.ngay?.d)) { n.ngay = ngayMoi(o.ngay.d); n.ngay.cay = int(o.ngay.cay, 0, 99); for (const q of NHIEM_VU) { n.ngay.nv[q.ma] = int(o.ngay.nv?.[q.ma], 0, 1e6); if (o.ngay.nhan?.[q.ma]) n.ngay.nhan[q.ma] = 1; } }
  n.doiSo = int(o.doiSo, 0, 2); n.doi = n.doi.map((_, i) => [...new Set((Array.isArray(o.doi?.[i]) ? o.doi[i] : []).map(Number))].filter(k => k in n.owned).slice(0, TEAM));
  n.quaSR = o.quaSR ? 1 : 0; n.maCu = o.maCu ? 1 : 0; n.last = Array.isArray(o.last) ? o.last.map(String).slice(-20) : []; return n;
}
// trả về [tiến trình, lời nhắn]. File bị sửa thì lấy bản dự phòng; không có bản nào đúng thì giữ nhân vật và sao, ngọc về 0
export function doc() {
  try {
    const a = mo(localStorage.getItem(KEY)), b = mo(localStorage.getItem(BAN2)); if (a?.dung) return [sach(a.s) || fresh()]; if (b?.dung) return [sach(b.s) || fresh(), a ? 'Dữ liệu lưu không khớp mã kiểm tra, đã lấy lại bản dự phòng' : ''];
    const s = a?.s || b?.s; if (s) { const n = sach(s); if (n) { n.gems = 0; return [n, 'Dữ liệu lưu không khớp mã kiểm tra, ngọc đã về 0']; } }
    const c = sach(JSON.parse(localStorage.getItem(CU))); if (c) return [c, 'Đã chuyển tiến trình cũ sang bản mới, ngọc giữ nguyên'];
  } catch { /* dữ liệu hỏng thì chơi mới */ } return [fresh()];
}
// trả về false nếu máy không cho lưu
export function ghi(o) { try { const t = goi(o), cu = localStorage.getItem(KEY); if (cu && mo(cu)?.dung) localStorage.setItem(BAN2, cu); localStorage.setItem(KEY, t); return true; } catch { return false; } }
export const dong = goi, moGoi = t => { const a = mo(t); return a?.dung ? sach(a.s) : null; };        // bản lưu gửi lên máy chủ tài khoản
const vao = s => btoa(unescape(encodeURIComponent(s))), raT = s => decodeURIComponent(escape(atob(s)));
export const maSaoLuu = o => 'TL2.' + vao(goi(o));
// mã bản cũ không có chữ ký nên mỗi tiến trình chỉ nạp được một lần
export function docMa(t, hienTai) { t = t.replace(/\s/g, ''); try { if (t.startsWith('TL2.')) { const a = mo(raT(t.slice(4))); return a?.dung ? [sach(a.s)] : [null, 'Mã đã bị sửa hoặc chép thiếu']; } if (hienTai.maCu) return [null, 'Mã bản cũ chỉ nạp được một lần, hãy dùng mã mới bắt đầu bằng TL2']; const n = sach(JSON.parse(raT(t))); if (n) n.maCu = 1; return [n]; } catch { return [null]; } }
/* ---- ngày mới, nhiệm vụ, điểm danh ---- */
export function sangNgay(s) { const d = homNay(); if (d > s.ngay.d) { s.ngay = ngayMoi(d); return true; } return false; }       // chỉnh đồng hồ lùi lại thì không được tính là ngày mới
export const nhanDuoc = s => homNay() > s.dd.cuoi;
/* ---- cấp người chơi: từ cấp n lên n+1 cần 150 + 50n kinh nghiệm (số tạm) ---- */
export const cap = xp => { let c = 1, can = 200; while (xp >= can) { xp -= can; c++; can = 150 + 50 * c; } return { c, xp, can }; };
