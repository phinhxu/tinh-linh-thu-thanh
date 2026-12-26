// Luồng riêng cho máy chơi thử: nhận bảng số nháp qua tên luồng (js/chinh-xa.js đọc), chơi từng màn rồi gửi kết quả về
import { choi, DOI } from './may-choi.js';
onmessage = e => { const { w, n, d, i } = e.data, D = DOI[d], doi = D.doi[i % D.doi.length], r = choi(w, n, doi, D.sao, 'tb', 1 + i * 17); postMessage({ n, d, thang: r.thang, mang: r.thang ? r.mang : 0, dot: r.dot, tong: r.tong }); };
postMessage({ san: 1 });
