// Hệ thống triệu hồi: lịch đổi Pool, chống trùng, bảo hiểm, giao dịch. Số nằm ở TRIEU_HOI trong js/cau-hinh.js.
// Pool của mỗi khung giờ được TÍNH ra từ số thứ tự khung giờ, không phải bốc ngẫu nhiên trên từng máy: cùng một khung giờ thì máy nào, mở lúc nào, tải lại bao nhiêu lần cũng ra đúng một Pool.
// Phần luật (lich, quay) không đụng tới trình duyệt, nên đem nguyên lên máy chủ thật được. Khi đó chỉ cần viết lại đối tượng mayChu ở cuối file.
import { UNITS, byId } from './data.js';
import { TRIEU_HOI as T } from './cau-hinh.js';
import { nhanTrung } from './trung-lap.js';
export const BAC = ['UR', 'SSR', 'SR', 'R'], DOI = ['R', 'SR', 'SSR', 'UR'], KHUNG = T.chuKy * 36e5;
{ const t = BAC.reduce((a, b) => a + T.tiLe[b], 0); if (Math.abs(t - 1) > 1e-9) console.error('Tỉ lệ triệu hồi cộng lại phải bằng 1, đang là', t); const co = new Set(BAC.flatMap(b => T.duLieu.at(-1)[b])); for (const u of UNITS) if (!co.has(u.id)) console.warn(`${u.name} chưa có trong danh sách triệu hồi`); for (const d of T.duLieu) for (const b of BAC) for (const i of d[b]) if (byId[i]?.rarity !== b) console.error(`ID ${i} không thuộc bậc ${b}`); }

/* ---------- lịch đổi Pool ---------- */
export const khung = t => Math.floor(t / KHUNG), GOC = khung(Date.parse(T.duLieu[0].tu)), hetKhung = t => (khung(t) + 1) * KHUNG;
const hat = (k, b) => { let h = 2166136261 ^ k * 2654435761 ^ b.length * 40503 ^ b.charCodeAt(0) << 9; return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const tron = (L, r) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
// chọn so unit: ưu tiên unit vắng mặt cả hai lần trước, rồi tới unit chỉ có ở một lần. Không lần nào trùng quá mức cho phép
export function chonPool(ds, so, A, B, r) {
  const L = tron(ds, r), d = i => A.includes(i) + B.includes(i), ra = [], muc = Math.min(so, ds.length); let a = 0, b = 0;
  for (const n of [0, 1, 2]) for (const i of L) { if (ra.length >= muc || d(i) !== n) continue; const x = A.includes(i), y = B.includes(i); if (x && a >= T.trungToiDa || y && b >= T.trungToiDa) continue; ra.push(i); a += x; b += y; }
  if (ra.length >= muc) return { ds: ra, phaLuat: ra.length < so ? 'thieu-unit' : '' };
  // không đủ unit để giữ luật: lấy thêm những unit ít trùng nhất và ghi rõ, không im lặng bỏ qua
  for (const n of [1, 2]) for (const i of L) if (ra.length < muc && !ra.includes(i) && d(i) === n) ra.push(i);
  return { ds: ra, phaLuat: 'trung-qua-muc' };
}
const nho = [];                                  // nho[n]: Pool của khung giờ GOC + n
export function lich(k) {
  const n = Math.max(0, k - GOC); for (let i = nho.length; i <= n; i++) {
    const t = (GOC + i) * KHUNG, D = T.duLieu.filter(d => Date.parse(d.tu) <= t).at(-1) || T.duLieu[0], P = { khung: GOC + i, log: [] };
    for (const b of DOI) { if (!D.so[b]) { P[b] = [...D[b]]; continue; } const c = chonPool(D[b], D.so[b], nho[i - 1]?.[b] || [], nho[i - 2]?.[b] || [], hat(GOC + i, b)); P[b] = c.ds; if (c.phaLuat) P.log.push(`${b}: ${c.phaLuat}`); } nho.push(P);
  }
  return nho[n];
}
export function rotation(t) { const k = khung(t), P = lich(k); if (P.log.length && !P.daBao) { P.daBao = 1; console.warn('Pool khung', k, 'dùng phương án dự phòng:', P.log.join(', ')); } return { hienTai: P, truoc: [lich(k - 1), lich(k - 2)].filter((p, i) => k - 1 - i >= GOC), batDau: k * KHUNG, tiepTheo: hetKhung(t) }; }

/* ---------- triệu hồi: s là bản chép của tiến trình, sửa thẳng trên bản chép ---------- */
export class LoiTrieuHoi extends Error {}
export function quay(s, n, P, r, luc) {
  const gia = T.gia[n]; if (!gia) throw new LoiTrieuHoi('Số lượt không hợp lệ'); if (s.gems < gia) throw new LoiTrieuHoi('Không đủ ngọc'); if (BAC.some(b => T.tiLe[b] > 0 && !P[b]?.length)) throw new LoiTrieuHoi('Pool đang trống'); s.gems -= gia;
  const kq = []; for (let i = 0; i < n; i++) {             // từng lượt một, lượt sau dùng bộ đếm mà lượt trước để lại
    s.pityS++; s.pityU++; let x = r(), b = 'R', bh = 0;
    if (s.pityU >= T.baoHiem.UR) { b = 'UR'; bh = 1; } else if (s.pityS >= T.baoHiem.SSR) { b = x < T.tiLe.UR / (T.tiLe.UR + T.tiLe.SSR) ? 'UR' : 'SSR'; bh = 1; } else for (const k of BAC) { if (x < T.tiLe[k]) { b = k; break; } x -= T.tiLe[k]; }
    if (b === 'UR') s.pityS = s.pityU = 0; else if (b === 'SSR') s.pityS = 0;
    const id = P[b][Math.floor(r() * P[b].length)], moi = !(id in s.owned), t = moi ? null : nhanTrung(s, id); if (moi) s.owned[id] = 0; kq.push({ id, bac: b, moi, trung: t, baoHiem: bh }); s.ls.unshift([luc, id, moi ? 0 : t.kieu === 'manh' ? 1 : 2, bh]);
  }
  s.ls.length = Math.min(s.ls.length, T.lichSu); return kq;
}

/* ---------- giờ chung: lấy từ tiêu đề Date của máy chủ web, để máy chỉnh sai đồng hồ vẫn thấy đúng Pool ---------- */
let tua = 0, lech = null, goc = 0, chuan = false; const maiMai = () => performance.now();
export const tuaGio = (ms, cong) => { tua = (cong ? tua : 0) + ms; };      // chỉ chế độ thử dùng
export const gio = () => tua + (lech === null ? Date.now() : lech + maiMai() - goc), daCoGio = () => lech !== null, gioChuan = () => chuan;
export async function layGio() {
  try { const c = new AbortController(), h = setTimeout(() => c.abort(), 3000), t0 = maiMai(), r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store', signal: c.signal }); clearTimeout(h); const d = Date.parse(r.headers.get('date')); if (!d) throw 0; goc = maiMai(); lech = d + 500 + (goc - t0) / 2; chuan = true; }
  catch { if (!chuan) { goc = maiMai(); lech = Date.now(); } }
}
/* ---------- cổng giao dịch. Bây giờ chạy trên máy người chơi vì web tĩnh không có máy chủ; muốn chống gian lận thật thì thay hai hàm này bằng lời gọi tới máy chủ ---------- */
const so = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296; let dang = false;
export const mayChu = {
  async pool() { if (!daCoGio()) await layGio(); return rotation(gio()); },
  // doc(): tiến trình mới nhất đang lưu, ghi(s): lưu, trả về false nếu hỏng. Lỗi ở bất kỳ bước nào thì tiến trình cũ còn nguyên, không mất ngọc
  async trieuHoi(n, { doc, ghi }) {
    if (dang) throw new LoiTrieuHoi('Đang xử lý lượt trước'); dang = true;
    const lam = async () => { if (!daCoGio()) await layGio(); const s = structuredClone(doc()), kq = quay(s, n, rotation(gio()).hienTai, so, Math.round(gio())); if (!ghi(s)) throw new LoiTrieuHoi('Máy không lưu được tiến trình'); return { s, kq }; };
    try { return navigator.locks ? await navigator.locks.request('tinh-linh-trieu-hoi', lam) : await lam(); } finally { dang = false; }      // khóa chung cho mọi tab đang mở
  },
};
