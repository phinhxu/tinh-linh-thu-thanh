// Màn đăng nhập: tranh của chủ game (assets/dang-nhap), ô nhập và nút là thật, đặt đúng chỗ trong khung đá. Màn dài (điện thoại) dùng bản tranh rộng, khung nới ngang cho đủ chỗ gõ.
const i = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">${d}</svg>`;
const NGUOI = i('<circle cx="12" cy="7.6" r="4.6"/><path d="M3 20.500c0-4.6 4-7 9-7s9 2.4 9 7z"/>'), KHOA = i('<path d="M7 10V7.500a5 5 0 0 1 10 0V10h1a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zm2.4 0h5.200V7.500a2.6 2.6 0 0 0-5.2 0z"/>');
const MAT = i('<path d="M12 5.200c5 0 8.6 3.9 10.2 6.8-1.6 2.9-5.2 6.8-10.2 6.800S3.4 14.9 1.8 12C3.4 9.1 7 5.2 12 5.200zm0 2.600a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.400zm0 2.200a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/><path class="gach" d="M4 20.5 20 3.5" stroke="#231a49" stroke-width="5"/><path class="gach" d="M4 20.5 20 3.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>');
const CAI = i('<path fill-rule="evenodd" d="m10 2-.6 2.7-1.8.8-2.4-1.5-2 2.900L5 8.700l-.4 1.900L2 12l.9 3.4 2.7.1 1.2 1.6-.5 2.7 3.1 1.5 1.9-2h1.900l1.9 2 3.1-1.5-.5-2.7 1.2-1.6 2.7-.1L22.5 12l-2.5-1.4-.4-1.9 1.8-1.8-2-2.900L17 5.500l-1.8-.8L14.6 2zm2.2 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/>');
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const san = ruot => `<canvas class="dnnen" aria-hidden="true"></canvas><div class="dnsan"><h1><img src="assets/dang-nhap/logo.webp" alt="Tinh Linh Thủ Thành" draggable="false"></h1>${ruot}</div>`;
export const dangTaiHtml = () => san('<p class="dangtai" role="status">Đang tải tiến trình...</p>');
const GOC = `<div class="goc"><span>Beta 1.0</span><button type="button" data-caicua aria-label="Âm thanh và màn hình">${CAI}</button></div>`;
export function cuaHtml(moi, id = '') {
  const so = 'type="password" inputmode="numeric" pattern="[0-9]*" maxlength="12" required', o = (icon, ma, ten, them, sau = '', day = ten) => `<label class="odn">${icon}<input id="${ma}" placeholder="${ten}" aria-label="${day}" ${them}>${sau}</label>`;
  const hien = `<button type="button" class="hienma" data-hienma aria-label="Hiện mật khẩu" aria-pressed="false">${MAT}</button>`;
  return san(`<form id="cuaform" class="${moi ? 'tao' : ''}" novalidate>
    ${o(NGUOI, 'tkid', 'Tên tài khoản', `value="${esc(id)}" maxlength="16" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required`)}
    ${o(KHOA, 'tkma', 'Mật khẩu', `${so} autocomplete="${moi ? 'new-password' : 'current-password'}"`, hien)}
    ${moi ? o(KHOA, 'tkma2', 'Nhập lại', `${so} autocomplete="new-password"`, '', 'Nhập lại mật khẩu') : ''}
    <div class="hangnho"><p class="loicua" role="alert"></p>${moi ? '<span class="trai">Mật khẩu: 6 đến 12 số</span>' : '<label class="trai"><input type="checkbox" id="tknho" checked><span>Nhớ tên tài khoản</span></label>'}<button type="button" class="nutphu" data-cua="${moi ? 'vao' : 'tao'}">${moi ? 'Đã có tài khoản' : 'Tạo tài khoản'}</button></div>
    <button class="cta nutvang"><span>${moi ? 'Tạo tài khoản' : 'Đăng nhập'}</span></button></form>`) + GOC;
}
// bấm con mắt: hiện hoặc giấu số vừa gõ, giữ nguyên chỗ con trỏ
export function hienMa(b) { const an = b.getAttribute('aria-pressed') === 'true'; for (const e of b.form.querySelectorAll('#tkma,#tkma2')) e.type = an ? 'password' : 'text'; b.setAttribute('aria-pressed', !an); b.setAttribute('aria-label', an ? 'Hiện mật khẩu' : 'Giấu mật khẩu'); }
// Tranh nền do trang chờ trong index.html vẽ (veTranh), màn đăng nhập dùng lại đúng tranh đó nên chuyển sang không bị giật
export const veNen = () => document.querySelector('#cua') && window.veTranh?.('cua');
new ResizeObserver(() => veNen()).observe(document.documentElement); addEventListener('resize', () => veNen());
