// Chơi toàn màn hình trên điện thoại: iPhone không cho trang web tự ẩn thanh Safari, phải thêm game ra màn hình chính. Bảng hướng dẫn có hình, tự hiện một lần trên mỗi máy, xem lại trong Cài đặt.
import { DT, IOS, daCai, khoaNgang } from './xoay.js';
const NHO = 'tinh-linh-thu-thanh-toan-man'; let caiAndroid = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); caiAndroid = e; });
export const canCai = () => DT && !daCai();
const daXem = () => { try { return !!localStorage.getItem(NHO); } catch { return true; } }, nho = () => { try { localStorage.setItem(NHO, '1'); } catch { /* máy không cho lưu thì thôi */ } };
const h = d => `<svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CHIASE = h('<path d="M17 19h-4v21h22V19h-4M24 29V7M16.5 14 24 6.5l7.5 7.5"/>'), THEM = h('<rect x="9" y="9" width="30" height="30" rx="7"/><path d="M24 17v14M17 24h14"/>'), MENU = h('<circle cx="24" cy="11" r="2.4" fill="currentColor"/><circle cx="24" cy="24" r="2.4" fill="currentColor"/><circle cx="24" cy="37" r="2.4" fill="currentColor"/>'), ICON = '<img src="assets/bieu-tuong-180.png" width="48" height="48" alt="">';
// ghi: câu nhắc về đăng nhập, vì trên iPhone bản mở từ biểu tượng có bộ nhớ riêng
export function bangHuongDan(ghi) {
  nho(); const B = IOS ? [[CHIASE, 'Bấm nút <b>Chia sẻ</b> của Safari. Không thấy thì bấm <b>dấu ba chấm</b> trước'], [THEM, 'Kéo xuống, chọn <b>Thêm vào MH chính</b>, rồi bấm <b>Thêm</b>'], [ICON, 'Ra màn hình chính, mở game từ <b>biểu tượng này</b>']] : [[MENU, 'Mở <b>menu trình duyệt</b> ở góc trên'], [THEM, 'Chọn <b>Thêm vào màn hình chính</b>'], [ICON, 'Ra màn hình chính, mở game từ <b>biểu tượng này</b>']];
  const d = document.querySelector('#dialog'); d.innerHTML = `<div class="result back tman"><h2>Chơi toàn màn hình</h2><p>Hết thanh trình duyệt, game to hơn hẳn. Chỉ làm một lần.</p><ol>${B.map(([i, t]) => `<li>${i}<span>${t}</span></li>`).join('')}</ol>${ghi && IOS ? `<p class="ghi">${ghi}</p>` : ''}<div class="row">${caiAndroid ? '<button class="cta" data-caiandroid>Thêm ngay</button>' : ''}<button class="${caiAndroid ? 'ghost' : 'cta'}" data-dongtm>Đã hiểu</button></div></div>`; if (!d.open) d.showModal();
}
export async function caiNgay() { const e = caiAndroid; caiAndroid = null; document.querySelector('#dialog').close(); if (e) { e.prompt(); await e.userChoice.catch(() => 0); } }
// tự hiện một lần, đợi lúc sảnh rảnh để không chen vào thông báo hay màn dựng avatar
export function tuHien(ranh, ghi) { if (!IOS || !canCai() || daXem()) return; const t = setInterval(() => { if (daXem()) return clearInterval(t); if (matchMedia('(orientation:landscape)').matches && ranh() && !document.querySelector('dialog[open]')) { clearInterval(t); bangHuongDan(ghi()); } }, 1500); }
// Nút phóng to ở trang chủ: Android, máy tính, máy tính bảng thì phóng to ngay. iPhone không cho nên mở bảng hướng dẫn
const goc = document.documentElement, dangTo = () => document.fullscreenElement || document.webkitFullscreenElement;
export function ganNut() {
  const n = document.querySelector('[data-phongto]'), duoc = !IOS && (goc.requestFullscreen || goc.webkitRequestFullscreen); if (!n || daCai() || !IOS && !duoc) return; n.hidden = false;
  const xet = () => { const t = !!dangTo(), c = t ? 'Thu nhỏ lại' : 'Phóng to toàn màn hình'; n.classList.toggle('to', t); n.setAttribute('aria-label', c); n.title = c; }; for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, xet);
}
export async function phongTo(ghi) {
  if (IOS) return bangHuongDan(ghi);
  try { if (dangTo()) return await (document.exitFullscreen || document.webkitExitFullscreen).call(document); await (goc.requestFullscreen || goc.webkitRequestFullscreen).call(goc, { navigationUI: 'hide' }); await khoaNgang(); } catch { if (canCai()) bangHuongDan(ghi); }
}
