// Nhãn ngắn của nhân vật: đánh kiểu gì, có hiệu ứng nào, đánh được quái nào. Hiệu ứng đọc từ chính câu mô tả kỹ năng (js/mo-ta.js), nên kỹ năng đổi thì nhãn đổi theo.
import { MO_TA } from './mo-ta.js';
import { ULT } from './ult.js';
const KIEU = { single: 'Một mục tiêu', splash: 'Đánh lan (AOE)', chain: 'Lan truyền (AOE)', line: 'Xuyên hàng (AOE)', support: 'Hỗ trợ', farm: 'Tạo vàng' };
// loại nhãn: cc khống chế, st sát thương theo thời gian, tro giúp đồng đội
const HIEU = [[/đóng băng/i, 'Đóng băng', 'cc'], [/choáng/i, 'Choáng', 'cc'], [/ru ngủ/i, 'Ru ngủ', 'cc'], [/trói|giữ chân/i, 'Giữ chân', 'cc'], [/quay đầu đánh/i, 'Mê hoặc', 'cc'], [/chậm \d/i, 'Làm chậm', 'cc'], [/đẩy lùi|tua quái/i, 'Đẩy lùi', 'cc'], [/cuốn quái/i, 'Gom quái', 'cc'],
  [/chảy máu/i, 'Chảy máu', 'st'], [/thiêu đốt|gây cháy/i, 'Thiêu đốt', 'st'], [/ăn mòn/i, 'Ăn mòn', 'st'], [/chí mạng/i, 'Chí mạng', 'st'], [/bị xóa luôn/i, 'Hạ gục ngay', 'st'],
  [/tăng[^.]*tốc đánh/i, 'Tăng tốc đánh', 'tro'], [/tăng[^.]*sát thương/i, 'Tăng sát thương', 'tro'], [/hồi chiêu cho đồng đội/i, 'Giảm hồi chiêu', 'tro'], [/nhận ngay[^.]*vàng/i, 'Thêm vàng', 'tro']];
const DON = [2, 14, 17, 28], KHONG = [13, 15, 27, 36];      // tuyệt chiêu chỉ đánh một con; tuyệt chiêu không gây sát thương. Còn lại đều đánh cả vùng
const tim = c => HIEU.filter(([r]) => r.test(c || '')).map(([, t, l]) => [l === 'cc' ? `${t} (CC)` : t, l]);
export function nhanCua(u) {
  const [, don, chieu] = MO_TA[u.id], H = [['Đánh thường', [[KIEU[u.kind], 'kieu'], ...tim(don)]]];
  if (!u.dmg) H[0][0] = 'Khả năng';
  if (ULT[u.id] && chieu) H.push(['Chiêu cuối', [...(KHONG.includes(u.id) ? [] : [[DON.includes(u.id) ? 'Một mục tiêu' : 'Đánh cả vùng (AOE)', 'kieu']]), ...tim(chieu)]]);
  if (u.dmg) H.push(['Đánh được', [...(u.air === 'chi' ? [] : [['Quái đất', 'dich']]), ...(u.air ? [['Quái bay', 'dich']] : [])]]);
  return H;
}
const the = ([t, l]) => `<i class="n-${l}">${t}</i>`;
export const nhanHang = u => `<div class="nkn">${nhanCua(u).map(([ten, L]) => `<p><span>${ten}</span><span>${L.map(the).join('')}</span></p>`).join('')}</div>`;
export const nhanGon = u => { const da = new Set(), L = []; for (const [, n] of nhanCua(u).slice(0, 2)) for (const x of n) { const k = x[0]; if (da.has(k) || x[1] === 'kieu' && L.length) continue; da.add(k); L.push(x); } if (u.dmg) L.push([u.air === 'chi' ? 'Chỉ quái bay' : u.air ? 'Đất và bay' : 'Chỉ quái đất', 'dich']); return `<div class="nkn gon">${L.map(the).join('')}</div>`; };
