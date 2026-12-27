// Luồng riêng cho máy chơi thử: nhận bảng số nháp qua tên luồng (js/chinh-xa.js đọc), chơi từng màn rồi gửi kết quả về
import { choi, cachTot, DOI } from './may-choi.js';
const NHO = {};      // cách mua tốt nhất của từng đội ở từng màn
onmessage = e => { const { w, n, d, i } = e.data, D = DOI[d], j = i % D.doi.length, doi = D.doi[j], c = NHO[`${w}.${n}.${d}.${j}`] ??= cachTot(w, n, doi, D.sao, 'tb', 3), r = choi(w, n, doi, D.sao, 'tb', 1 + i * 17, undefined, undefined, c); postMessage({ n, d, thang: r.thang, mang: r.thang ? r.mang : 0, dot: r.dot, tong: r.tong }); };
postMessage({ san: 1 });
