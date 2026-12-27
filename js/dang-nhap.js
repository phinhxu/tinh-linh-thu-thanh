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
// Nền phủ kín mọi bề ngang: hai bên nhân vật và viên ngọc ở giữa giữ nguyên dáng, chỉ hai đoạn thẳng của khung đá được nới ra hay thu lại cho vừa màn hình
const TRANH = { dai: { src: 'assets/dang-nhap/rong.webp', w: 2042, cat: [700, 925, 1117, 1342], ruot: 590 }, thuong: { src: 'assets/dang-nhap/thuong.webp', w: 1672, cat: [694, 746, 929, 981], ruot: 578 } }, CAO = 941, dai = matchMedia('(min-aspect-ratio:193/100), (max-height:520px)');
const nap = t => t.nap ||= new Promise(r => { t.anh = new Image(); t.anh.onload = () => r(t); t.anh.onerror = () => { t.nap = null; r(null); }; t.anh.src = t.src; });
export async function veNen() {
  const t = await nap(dai.matches ? TRANH.dai : TRANH.thuong), c = document.querySelector('#cua .dnnen'); if (!t || !c || t !== (dai.matches ? TRANH.dai : TRANH.thuong)) return;
  const p = Math.min(3, devicePixelRatio || 1), W = c.width = Math.round(c.clientWidth * p), H = c.height = Math.round(c.clientHeight * p), k = H / CAO, [a, b, d, e] = t.cat; if (!W || !H) return;
  const trai = Math.round(a * k), giua = Math.round((d - b) * k), phai = Math.round((t.w - e) * k), it = Math.round((b - a) * k * .5), S = Math.max(it, (W - trai - giua - phai) / 2), x0 = Math.round(W / 2 - giua / 2 - S - trai), g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  const x1 = x0 + trai, x2 = Math.round(W / 2 - giua / 2), x3 = x2 + giua, x4 = W - x0 - phai, o = (sx, sw, x, w) => g.drawImage(t.anh, sx, 0, sw, CAO, x, 0, w, H); o(a, b - a, x1 - 1, x2 - x1 + 2); o(d, e - d, x3 - 1, x4 - x3 + 2); o(0, a, x0, trai); o(b, d - b, x2, giua); o(e, t.w - e, x4, phai);
  let h = 7; const r = () => (h = h * 16807 % 2147483647) / 2147483647; g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { const x = x0 + (a - 40) * k + r() * (x4 - x0 - (a - 80) * k), y = r() * H * .27; g.globalAlpha = .25 + r() * .6; g.beginPath(); g.arc(x, y, (.5 + r() * .9) * H / 800 + .25, 0, 7); g.fill(); } g.globalAlpha = 1;
  document.querySelector('#cua').style.setProperty('--ruot', `${Math.round((W - 2 * (x0 + t.ruot * k)) / p)}px`);
}
new ResizeObserver(() => veNen()).observe(document.documentElement); addEventListener('resize', () => veNen()); dai.addEventListener('change', () => veNen());
