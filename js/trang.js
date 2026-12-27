// Đổi tab cho nhanh: trang nào đã dựng thì cất nguyên lại, quay về là lấy ra dùng, ảnh không phải giải nén lại. Nội dung không đổi thì không vẽ lại gì cả.
import { DT } from './xoay.js';
const kho = new Map(); let nay = '';      // tab -> { khoa, nut }
const o = () => document.querySelector('#page'), khoaCua = h => h.replace(/(data-dem[^>]*>)[^<]*/g, '$1');      // đồng hồ đếm giây chạy riêng, không tính là đổi nội dung
export function cat() { const p = o(), c = kho.get(nay); if (c) { c.cuon = p.scrollTop; c.nut = [...p.childNodes]; } nay = ''; }
export function ve(tab, html) {
  const k = khoaCua(html), p = o(); let c = kho.get(tab); if (nay === tab && c?.khoa === k) return; if (nay && nay !== tab) cat();
  if (c?.khoa === k && c.nut) p.replaceChildren(...c.nut); else { p.innerHTML = html; kho.set(tab, c = { khoa: k }); } c.nut = null; nay = tab;
}
export function quen() { kho.clear(); nay = ''; }      // đổi tài khoản hoặc rời trận thì dựng lại từ đầu
// nạp sẵn ảnh của các tab lúc máy rảnh, để lần đầu bấm vào không phải chờ tải
const giu = []; let cham = 0; addEventListener('pointerdown', () => { cham = performance.now(); }, { capture: true, passive: true });
export function napSan(L) {
  if (giu.length) return; const Q = [...new Set(L)]; giu.push(null); const lam = () => { if (!Q.length) return; if (performance.now() - cham < 900 || document.hidden || document.body.classList.contains('battle')) return void setTimeout(lam, 700); const a = new Image(); a.decoding = 'async'; const xong = () => setTimeout(lam, DT ? 70 : 20); a.onload = a.onerror = xong; a.src = Q.shift(); giu.push(a); }; setTimeout(lam, 1200);
}
