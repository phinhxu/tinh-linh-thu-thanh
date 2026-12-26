// Unit trùng và tăng sao. Tách riêng khỏi js/trieu-hoi.js: đổi cách quy đổi ở đây không đụng tới luật triệu hồi. Số nằm ở TRUNG trong js/cau-hinh.js.
import { byId, MAX_STAR } from './data.js';
import { TRUNG } from './cau-hinh.js';
const conThieu = (s, id) => { let c = 0; const G = TRUNG.giaSao[byId[id].rarity]; for (let k = s.owned[id]; k < MAX_STAR; k++) c += G[k]; return Math.max(0, c - (s.manh[id] || 0)); };   // mảnh còn cần để lên tới sao cao nhất
export const giaSao = (s, id) => s.owned[id] < MAX_STAR ? TRUNG.giaSao[byId[id].rarity][s.owned[id]] : 0, tangDuoc = (s, id) => id in s.owned && giaSao(s, id) > 0 && (s.manh[id] || 0) >= giaSao(s, id);
// nhận một unit trùng: đổi thành mảnh, đủ mảnh cho mọi sao rồi thì đổi thành ngọc. Trả về lời ghi trên thẻ
export function nhanTrung(s, id) { const b = byId[id].rarity; if (conThieu(s, id) > 0) { s.manh[id] = (s.manh[id] || 0) + TRUNG.manh[b]; return { kieu: 'manh', so: TRUNG.manh[b], chu: `+${TRUNG.manh[b]} mảnh` }; } s.gems += TRUNG.ngocDuSao[b]; return { kieu: 'ngoc', so: TRUNG.ngocDuSao[b], chu: `+${TRUNG.ngocDuSao[b]} ngọc` }; }
export function tangSao(s, id) { if (!tangDuoc(s, id)) return false; s.manh[id] -= giaSao(s, id); s.owned[id]++; return true; }
