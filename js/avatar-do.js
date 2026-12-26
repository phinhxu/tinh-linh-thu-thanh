// Tủ đồ của AVATAR (nhân vật người chơi điều khiển). Tách hẳn với Unit: không dùng js/data.js, không nằm trong kho nhân vật, lưu ở bảng riêng trên máy chủ.
// Khung: 1 dáng người, 1 dáng mặt, 5 biểu cảm, tóc, đồ (một bộ gồm áo, quần, giày) và phụ kiện dùng chung, không chia nam nữ, phối tự do. Kiểu dáng tóc, đồ, phụ kiện làm theo ảnh mẫu của chủ game.
// Thêm món mới: { ma: mã không đổi, ten: tên hiện ra, nhom: 'nu' | 'nam', ve(f, c) } trong js/avatar-toc.js hoặc js/avatar-quan-ao.js. f: bộ nặn (js/avatar-nan.js), c: màu tóc người chơi chọn. m: số màu gốc của kiểu tóc theo ảnh mẫu, chọn kiểu nào thì lên màu đó rồi đổi tùy ý. buoc: biên độ bước chân tối đa để đùi không xuyên qua váy, áo dài. goc: 1 là món mặc định có sẵn, món không có goc phải mua bằng vàng.
import { HANG, hangLuc } from './avatar-gia.js';
import { PHU_KIEN } from './avatar-phu-kien.js';
import { TOC_NU, TOC_NAM, TOC_GOC } from './avatar-toc.js';
import { DO_NU, DO_NAM, DO_REF, DO_GOC } from './avatar-quan-ao.js';
export const DA = ['#fbe0c8', '#f6cfae', '#e8b48c', '#c98d63', '#9c6644', '#6e4530'];
const TOC = ['#4a343b', '#35313f', '#8a5b50', '#96604a', '#c58a62', '#a3957f', '#e2bd7c', '#dcd7ec', '#f6f4f6', '#e2799d', '#b84a48', '#9486cf', '#a9d4f5', '#66a894'], MAT = ['#4a3428', '#3d7fc4', '#4d9a52', '#8a5cc7', '#d19a2e', '#c74b55'];
// giá đang bán của một món, 0 là món mặc định có sẵn. Tên, giá, giảm giá, hạn bán ở js/avatar-gia.js
export const giaMon = (n, q) => q.goc ? 0 : hangLuc(n, q.ma)?.gia ?? 0;
// ngăn: tên, bảng màu (không có thì món giữ màu gốc), được bỏ trống không, khung chụp ảnh nhỏ [tâm y, chiều cao thấy được, góc xoay]
export const NGAN = {
  mat: { ten: 'Biểu cảm', mau: MAT, chuMau: 'Màu mắt', khung: [2.77, 1.15, 0] }, toc: { ten: 'Tóc', mau: TOC, chuMau: 'Màu tóc', khung: [2.5, 2.35, -.4] },
  do: { ten: 'Đồ', khung: [1.2, 2.75, -.35] }, phukien: { ten: 'Phụ kiện', trong: 1, khung: [1.7, 4, -.3] },
};
export const DO = {
  mat: [
    { ma: 'binhthan', ten: 'Điềm tĩnh', kieu: { mat: 'mo', may: 0, mieng: 'ngang' } }, { ma: 'vui', ten: 'Vui vẻ', kieu: { mat: 'mo', may: 0, mieng: 'cuoi' } }, { ma: 'cuoi', ten: 'Cười tươi', kieu: { mat: 'nham', may: -.3, mieng: 'to', hong: 1 } }, { ma: 'nhay', ten: 'Nháy mắt', kieu: { mat: 'nhay', may: -.1, mieng: 'nhech', hong: 1 } }, { ma: 'ngau', ten: 'Ngầu', kieu: { mat: 'lim', may: .8, mieng: 'nhech' } },
  ],
  toc: [...TOC_GOC, ...TOC_NU, ...TOC_NAM], do: [...DO_GOC, ...DO_REF, ...DO_NU, ...DO_NAM], phukien: PHU_KIEN,
};
for (const n in HANG) for (const q of DO[n]) if (HANG[n][q.ma]) q.ten = HANG[n][q.ma].ten;
