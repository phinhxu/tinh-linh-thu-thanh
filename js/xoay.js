// Điện thoại bắt buộc chơi ngang. Cầm dọc thì hiện màn che nằm trên cùng, xoay ngang thì tự mất. Máy tính và máy tính bảng không bị ảnh hưởng, kể cả khi thu hẹp cửa sổ
const ua = navigator.userAgent; export const IOS = /iPhone|iPod/.test(ua);
export const DT = IOS || /Android.*Mobile/.test(ua) || matchMedia('(pointer:coarse)').matches && navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) < 600;
const doc = matchMedia('(orientation:portrait)'), goc = document.documentElement;
const khoaDuoc = () => !IOS && !!goc.requestFullscreen && !!screen.orientation?.lock;
export const dangDoc = () => DT && doc.matches;
// Android: toàn màn hình rồi khóa ngang. Phải gọi ngay trong lúc người chơi bấm nút. Máy không hỗ trợ thì bỏ qua
export async function khoaNgang() {
  if (!DT || !khoaDuoc()) return;
  try { if (!document.fullscreenElement) await goc.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* máy không cho thì vẫn còn màn che */ }
}
export const daCai = () => navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;      // đang mở từ biểu tượng ngoài màn hình chính
// Chặn trình duyệt kéo cả trang theo ngón tay: chỉ vùng nào thật sự cuộn được, và còn chỗ để cuộn theo hướng đó, mới được cuộn
function chanLuot() {
  let x0 = 0, y0 = 0; const w = { passive: false };
  const cuon = (el, dy) => { for (; el && el !== document.body && el !== goc; el = el.parentElement) { if (el.scrollHeight <= el.clientHeight + 1) continue; const o = getComputedStyle(el).overflowY; if (o !== 'auto' && o !== 'scroll') continue; if (dy > 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true; } return false; };
  document.addEventListener('touchstart', e => {
    const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; const bam = e.target.closest?.('button,input,select,textarea,a,summary,label');
    // trong trận: vuốt từ mép trái, phải không được thành "quay lại trang trước"
    if (e.cancelable && !bam && document.body.className === 'battle' && !document.querySelector('dialog[open]') && !e.target.closest('#panel')) e.preventDefault();
  }, w);
  document.addEventListener('touchmove', e => {
    if (!e.cancelable || e.target.type === 'range') return; const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (e.touches.length > 1 || Math.abs(dx) > Math.abs(dy) || !cuon(e.target, dy)) e.preventDefault();
  }, w);
  for (const k of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(k, e => e.preventDefault(), w);     // không phóng to trang
  document.addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea')) e.preventDefault(); });               // giữ lâu không hiện bảng lưu ảnh
}
export function batXoay(doi) {     // doi(true): vừa xoay dọc, doi(false): vừa xoay ngang lại
  if (!DT) return; goc.classList.add('dt'); chanLuot();
  const d = document.createElement('dialog'); d.id = 'xoay'; d.setAttribute('aria-label', 'Hãy xoay ngang điện thoại');
  d.innerHTML = `<div><svg viewBox="0 0 160 160" width="160" height="160" aria-hidden="true"><path d="M26 58a58 58 0 0 1 96-21M134 102a58 58 0 0 1-96 21" fill="none" stroke="#c3bae6" stroke-width="6" stroke-linecap="round"/><path d="m126 18-1 22-21-5M34 142l1-22 21 5" fill="none" stroke="#c3bae6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g class="may"><rect x="56" y="36" width="48" height="88" rx="10" fill="#ffc94f"/><rect x="61" y="46" width="38" height="66" rx="3" fill="#221c3a"/><rect x="73" y="39.5" width="14" height="3" rx="1.5" fill="#221c3a"/></g></svg>
    <h2>Hãy xoay ngang điện thoại để chơi</h2>${khoaDuoc() ? '<button class="cta" id="xoaygiup">Xoay ngang giúp tôi</button>' : ''}<p>Nếu màn hình không xoay, hãy tắt khóa xoay trong ${IOS ? 'Trung tâm điều khiển' : 'bảng cài đặt nhanh'}.</p></div>`;
  document.body.append(d); d.addEventListener('cancel', e => e.preventDefault()); d.querySelector('#xoaygiup')?.addEventListener('click', khoaNgang);
  let truoc = null; const len = () => { if (d.open) d.close(); d.showModal(); };
  const xet = () => { const k = doc.matches; if (k !== d.open) k ? len() : d.close(); if (k !== truoc) { truoc = k; doi(k); } };
  // hộp thoại khác mở lúc đang cầm dọc (thắng thua khi chơi phòng) thì màn che phải nằm lại trên cùng
  new MutationObserver(() => { if (d.open) len(); }).observe(document.querySelector('#dialog'), { attributes: true, attributeFilter: ['open'] });
  d.addEventListener('close', () => { if (doc.matches && !d.open) len(); });
  doc.addEventListener('change', xet); addEventListener('orientationchange', () => setTimeout(xet, 60)); document.addEventListener('fullscreenchange', () => { if (d.open) len(); xet(); }); xet();
}
