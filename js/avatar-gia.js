// Bảng hàng của tủ đồ: tên, giá vàng, giảm giá, hạn bán. Không kéo theo phần dựng hình nên trang quản trị dùng chung được. Trang quản trị đè số qua khóa a.{ngăn}.{mã}.gia|giam|gden|den (js/chinh.js).
//  giam: phần trăm giảm. gden: giảm tới lúc nào, den: bán tới lúc nào, tính bằng giây từ 1970, 0 là không hẹn. Hết hạn bán thì người chưa mua không thấy món đó nữa, người đã mua vẫn giữ.
import { CH } from './chinh-xa.js';
import { datSo } from './chinh.js';
import { gioMay } from './tin.js';
const bang = (gia, o) => Object.fromEntries(Object.entries(o).map(([ma, ten]) => [ma, { ten, gia, giam: 0, gden: 0, den: 0 }]));
export const HANG = {      // giá là số tạm
  toc: bang(500, { xoan: 'Xoăn bồng', bong: 'Hai chùm bồng', daino: 'Dài thẳng thắt nơ', hime: 'Mái bằng cài bờm', buinho: 'Ngắn tỉa búi đôi', mairu: 'Mái rũ rẽ đôi', muot: 'Rẽ giữa mượt', gainhon: 'Tua nhọn bồng', roi: 'Rối tự nhiên', daisong: 'Dài sóng nửa buộc', xeo: 'Mái xéo mềm' }),
  do: bang(800, { phapbao: 'Pháp bào tím', vestmo: 'Vest xanh phóng khoáng', vestcai: 'Vest xanh chỉnh tề', dongphuc: 'Đồng phục thắt nơ', len: 'Áo len váy xếp ly', hoodie: 'Hoodie quần short', yem: 'Váy yếm sơ mi', cardigan: 'Cardigan quần jean', dam: 'Đầm trắng thắt eo', thun: 'Áo thun quần hộp', bomber: 'Bomber quần jean', gile: 'Sơ mi gile', ni: 'Áo nỉ quần jogger', mangto: 'Măng tô cổ lọ' }),
  phukien: bang(1500, { canh: 'Đôi cánh lông vũ', truong: 'Trượng Hoa Đào' }),
};
datSo(CH, 'a', { HANG });
export const giaSau = (gia, giam) => Math.max(1, Math.round(gia * (100 - giam) / 100));
// tình trạng bán lúc này: { gia, cu (giá gạch ngang, 0 nếu không giảm), giam, hetGiam, den, het }
export function hangLuc(n, ma, t = gioMay() / 1000) { const h = HANG[n]?.[ma]; if (!h) return null; const g = h.giam > 0 && (!h.gden || t < h.gden) ? h.giam : 0; return { gia: giaSau(h.gia, g), cu: g ? h.gia : 0, giam: g, hetGiam: g ? h.gden : 0, den: h.den, het: !!h.den && t >= h.den }; }
// "2 ngày 03:04:05"
export const demNguoc = s => { s = Math.max(0, Math.ceil(s)); const h = v => String(v).padStart(2, '0'), d = Math.floor(s / 86400); return `${d ? `${d} ngày ` : ''}${h(Math.floor(s / 3600) % 24)}:${h(Math.floor(s / 60) % 60)}:${h(s % 60)}`; };
