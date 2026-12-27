// Khóa của bảng chỉnh số. Mỗi bản chỉnh là một danh sách phẳng { khóa: số }, chỉ ghi những số khác với code. Dùng chung cho game, trang quản trị và máy chơi thử.
//  w.{world}.mau|toc|vang (hệ số cả world), w.{world}.dau (vàng đầu trận), c.nghi (giây nghỉ), m.{world}-{màn}.mau (hệ số máu một màn, 'inf' là vô tận)
//  d.{world}-{màn}.{đợt} (hệ số máu của một đợt, không tính trùm)
//  q.{world}.{mã quái}.hp|toc|vang|mang|khien, u.{id}.cost|dmg|cd|range|dot|buff|haste|gold (range tính bằng ô), hiệu ứng đòn thường: dotT (chảy máu), chay|chayT (cháy), slow|slowT|stun|stunT|crit|r|lan, x.{id}.cd|k (hồi chiêu, hệ số sát thương tuyệt chiêu), x.{id}.chay|chayT (cháy của tuyệt chiêu ở cấp 1: phần sát thương mỗi giây, số giây)
//  t.tiLe.{bậc}, t.gia.{1|10}, t.bh.{SSR|UR}, g.dau|baSao|trum|cay.{world}, g.cayNgay.0, g.dd.{ngày}, g.nv.{mã}, g.vang.dau|thang (vàng tài khoản mỗi trận thắng)
//  a.{ngăn}.{mã}.gia|giam|gden|den (tủ đồ avatar: giá, phần trăm giảm, giảm tới giây nào, bán tới giây nào)
const S = { mau: [.1, 20], toc: [.1, 10], vang: [0, 5000], dau: [0, 5000, 1], nghi: [3, 60], hp: [1, 1e6], mang: [0, 20, 1], khien: [0, 10], cost: [5, 5000, 1], dmg: [.1, 1e5], range: [1, 40], dot: [0, 1e4], buff: [0, 3], haste: [0, 3], gold: [0, 2000, 1], k: [.05, 20], dotT: [1, 12, 1], slow: [0, .9], slowT: [.1, 10], stun: [0, 1], stunT: [.1, 5], crit: [0, 1], r: [.5, 6], lan: [0, 1] };
// hiệu ứng mà nhân vật chưa có thì coi như bằng số này. Chỉ gắn cho nhân vật biết đánh, r và lan chỉ có ở đòn nổ lan
export const HIEU_UNG = { dot: 0, dotT: 4, chay: 0, chayT: 4, slow: 0, slowT: 2, stun: 0, stunT: 1, crit: 0, lan: 1 };
// giới hạn của một khóa: [nhỏ nhất, lớn nhất, 1 nếu phải là số nguyên]
export function gioiHan(k) {
  const [a, b, c, d] = k.split('.'); if (a === 'w') return /^[0-3]$/.test(b) && { mau: S.mau, toc: S.toc, vang: [0, 20], dau: S.dau }[c]; if (a === 'c') return b === 'nghi' && S.nghi; if (a === 'm') return /^[0-3]-([0-9]|inf)$/.test(b) && c === 'mau' && S.mau;
  if (a === 'd') return /^[0-3]-[0-9]$/.test(b) && /^[1-9]\d?$/.test(c) && [.05, 100];
  if (a === 'q') return /^[0-3]$/.test(b) && /^[a-zA-Z]{2,10}$/.test(c) && ({ hp: S.hp, toc: S.toc, vang: [0, 5000, 1], mang: S.mang, khien: S.khien }[d]); if (a === 'u') return /^\d{1,2}$/.test(b) && (c === 'cd' ? [.1, 20] : { cost: S.cost, dmg: S.dmg, range: S.range, dot: S.dot, chay: S.dot, chayT: S.dotT, buff: S.buff, haste: S.haste, gold: S.gold, dotT: S.dotT, slow: S.slow, slowT: S.slowT, stun: S.stun, stunT: S.stunT, crit: S.crit, r: S.r, lan: S.lan }[c]);
  if (a === 'x') return /^\d{1,2}$/.test(b) && { cd: [1, 600], k: S.k, chay: [0, 10], chayT: S.dotT }[c]; if (a === 't') return b === 'tiLe' ? /^(R|SR|SSR|UR)$/.test(c) && [0, 1] : b === 'gia' ? /^(1|10)$/.test(c) && [1, 1e5, 1] : b === 'bh' && /^(SSR|UR)$/.test(c) && [2, 1000, 1];
  if (a === 'a') return /^(toc|do|phukien)$/.test(b) && /^[a-z]{2,12}$/.test(c) && { gia: [1, 1e6, 1], giam: [0, 90, 1], gden: [0, 1e10, 1], den: [0, 1e10, 1] }[d];
  if (a === 'g') return b === 'cayNgay' ? c === '0' && [0, 100, 1] : (/^(dau|baSao|trum|cay)$/.test(b) && /^[0-3]$/.test(c) || b === 'dd' && /^[0-6]$/.test(c) || b === 'nv' && /^[a-z]{2,8}$/.test(c) || b === 'vang' && /^(dau|thang)$/.test(c)) && [0, 1e4, 1]; return false;
}
export const hopLe = (k, v) => { const g = gioiHan(k); return !!g && typeof v === 'number' && Number.isFinite(v) && v >= g[0] && v <= g[1] && (!g[2] || Number.isInteger(v)); };
const BAC = ['R', 'SR', 'SSR', 'UR'];
// bỏ mọi khóa lạ hoặc số ngoài giới hạn. Tỉ lệ triệu hồi phải đủ bốn bậc và cộng lại bằng 1, không thì bỏ cả bốn
export function loc(ch) {
  const o = {}; if (ch && typeof ch === 'object') for (const k in ch) if (hopLe(k, ch[k])) o[k] = ch[k];
  for (const c of ['dot', 'dotT']) if (`u.32.${c}` in o) { o[`u.32.${c.replace('dot', 'chay')}`] ??= o[`u.32.${c}`]; delete o[`u.32.${c}`]; }      // bản chỉnh cũ: thiêu đốt của Thái Dương từng nằm chung ô với chảy máu
  const T = BAC.map(b => o[`t.tiLe.${b}`]); if (T.some(v => v !== undefined) && (T.some(v => v === undefined) || Math.abs(T.reduce((a, b) => a + b, 0) - 1) > 1e-6)) for (const b of BAC) delete o[`t.tiLe.${b}`];
  return o;
}
// chỗ đang chứa số của một khóa: [đối tượng, tên thuộc tính], hoặc null nếu không có
export function oCua(k, C) {
  const [a, b, c, d] = k.split('.'); let o, p = c;
  if (a === 'w') { o = { mau: C.NHAN_MAU, toc: C.NHAN_TOC, vang: C.NHAN_VANG, dau: C.VANG_DAU }[c]; p = b; } else if (a === 'm') { o = C.NHAN_MAN; p = b; } else if (a === 'd') { const [x, n] = b.split('-'); o = C.DOT?.[x]?.[n]?.dot[c - 1]; p = 'k'; } else if (a === 'q') { o = C.QUAI?.[b]?.[c]; p = d; } else if (a === 'a') { o = C.HANG?.[b]?.[c]; p = d; }
  else if (a === 'u') { o = C.UNITS?.find(u => u.id === +b); if (o && !(c in o) && c in HIEU_UNG && o.dmg && (c !== 'lan' || o.kind === 'splash')) return [o, c, HIEU_UNG[c]]; } else if (a === 'x') { o = C.ULT?.[b]; if (o && c === 'k' && !('k' in o)) return [o, 'k', 1]; } else if (a === 't') o = { tiLe: C.TRIEU_HOI?.tiLe, gia: C.TRIEU_HOI?.gia, bh: C.TRIEU_HOI?.baoHiem }[b];
  else if (a === 'g') { if (b === 'cayNgay') { o = C.GEM; p = 'cayMoiNgay'; } else if (b === 'dd') o = C.DIEM_DANH; else if (b === 'nv') { o = C.NHIEM_VU?.find(q => q.ma === c); p = 'gem'; } else o = C.GEM?.[b]; }
  return o && typeof o[p] === 'number' ? [o, p, o[p]] : null;
}
// đè số lên các bảng gốc. loai: những chữ đầu khóa được xét
export function datSo(ch, loai, C) {
  for (const k in ch) if (loai.includes(k[0])) { const q = oCua(k, C); if (!q) continue; const [o, p, cu] = q; if (k[0] === 'q' && p === 'toc' && o.pha) o.pha.tocPha = o.pha.tocPha.map(t => t * ch[k] / cu); o[p] = ch[k]; }      // trùm đổi tốc độ thì mọi giai đoạn đổi theo
}
