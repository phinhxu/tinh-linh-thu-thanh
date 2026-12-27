// Trang quản trị. Mọi quyền đều do máy chủ kiểm (hàm public.quan_tri trong may-chu/supabase.sql), trang này chỉ là giao diện.
import { UNITS, byId } from '../js/data.js';
import { MAY_CHU } from '../js/cau-hinh.js';
import { WORLDS } from '../js/worlds.js';
import * as CG from './chinh-game.js';
import * as TB from './thong-bao.js';
import * as SO from './thong-ke.js';
const $ = s => document.querySelector(s), app = $('#app'), hop = $('#hop'), KHOA = 'tl-quan-tri', IM = 30 * 60e3;      // IM: để yên bấy lâu thì tự thoát
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), so = n => (+n || 0).toLocaleString('vi-VN'), gio = t => t ? new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
const cach = t => { const p = (Date.now() - t) / 6e4; return p < 2 ? 'Vừa xong' : p < 60 ? `${Math.floor(p)} phút trước` : p < 1440 ? `${Math.floor(p / 60)} giờ trước` : p < 43200 ? `${Math.floor(p / 1440)} ngày trước` : gio(t); };
const LOI = { mang: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại', 'khong-quyen': 'Tài khoản này không có quyền làm việc đó', 'thieu-ly-do': 'Hãy ghi lý do, ít nhất 3 ký tự', 'khong-co': 'Không tìm thấy, có thể đã được đổi ở nơi khác', 'thieu-tieu-de': 'Hãy ghi tiêu đề thư', 'qua-tran': 'Số ngọc vượt mức cho phép trong một thư', 'qua-trong': 'Thư chưa có quà nào', 'qua-sai': 'Số lượng quà chưa đúng: nhân vật 1 tới 9, mảnh 1 tới 999', 'het-luot-tat-ca': 'Đã gửi đủ 3 thư cho tất cả trong 24 giờ qua', 'ch-cu': 'Có người vừa áp dụng một bản khác. Hãy tải lại trang để lấy bản mới rồi sửa tiếp', 'ch-sai': 'Bảng số không hợp lệ', 'thieu-nguoi-nhan': 'Hãy nhập từ 1 tới 200 ID người nhận' };
const loiChu = r => r.loi === 'id-khong-co' ? `Không có ID: ${r.ds.join(', ')}` : LOI[r.loi] || 'Máy chủ báo lỗi, hãy thử lại';
let phien = null, toi = null, tab = 'nguoi', xemId = '', loc = { tim: '', xep: 'choi', cam: false, trang: 0 }, trangKhac = 0, dongCuoi = Date.now(), henBao, luotVe = 0, goiY = '';
try { phien = JSON.parse(sessionStorage.getItem(KHOA)); } catch { /* chưa đăng nhập */ }
const giu = p => { phien = p; try { p ? sessionStorage.setItem(KHOA, JSON.stringify(p)) : sessionStorage.removeItem(KHOA); } catch { /* trình duyệt không cho lưu: tải lại trang thì đăng nhập lại */ } };
const bao = t => { const b = $('#bao'); b.textContent = t; b.classList.add('on'); clearTimeout(henBao); henBao = setTimeout(() => b.classList.remove('on'), 3200); };

/* ---------- máy chủ ---------- */
async function gui(duong, than, the) {
  const c = new AbortController(), h = setTimeout(() => c.abort(), 20000);
  try { const r = await fetch(MAY_CHU.url + duong, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: MAY_CHU.khoa, ...(the && { Authorization: `Bearer ${the}` }) }, body: JSON.stringify(than), signal: c.signal }); return { ma: r.status, o: await r.json().catch(() => ({})) }; } catch { return { ma: 0, o: {} }; } finally { clearTimeout(h); }
}
const nhanPhien = o => giu({ the: o.access_token, moi: o.refresh_token, het: Date.now() + (o.expires_in - 60) * 1000 });
async function vao(email, mk) {
  const r = await gui('/auth/v1/token?grant_type=password', { email, password: mk }); if (!r.ma) return LOI.mang; if (r.ma === 429) return 'Thử quá nhiều lần, hãy đợi vài phút'; if (r.ma !== 200) return 'Sai email hoặc mật khẩu'; nhanPhien(r.o);
  const t = await goi('toi'); if (!t.ok) { thoat(); return t.loi === 'khong-quyen' ? 'Tài khoản này chưa được cấp quyền quản trị' : loiChu(t); } toi = t; dongCuoi = Date.now(); return '';
}
let dangMoi = null; const lamMoi = () => dangMoi ||= gui('/auth/v1/token?grant_type=refresh_token', { refresh_token: phien?.moi }).then(r => { dangMoi = null; if (r.ma === 200) { nhanPhien(r.o); return true; } if (r.ma) thoat('Phiên đã hết, hãy đăng nhập lại'); return false; });
async function goi(viec, d = {}, ham = 'quan_tri') {
  if (!phien) return { loi: 'het' }; if (Date.now() > phien.het && !await lamMoi()) return { loi: 'mang' }; const r = await gui(`/rest/v1/rpc/${ham}`, { q: { viec, ...d } }, phien.the);
  if (r.ma === 401) { thoat('Phiên đã hết, hãy đăng nhập lại'); return { loi: 'het' }; } return r.ma === 200 ? r.o : { loi: r.ma ? 'may-chu' : 'mang' };
}
function thoat(nhan = '') { const t = phien?.the; giu(null); toi = null; if (hop.open) hop.close(); if (t) gui('/auth/v1/logout', {}, t); veVao(nhan); }
for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { if (Date.now() - dongCuoi < IM) dongCuoi = Date.now(); }, true);
const xetIm = () => { if (toi && Date.now() - dongCuoi >= IM) thoat('Đã tự thoát vì để yên 30 phút'); }; setInterval(xetIm, 15e3); document.addEventListener('visibilitychange', xetIm);

/* ---------- khung ---------- */
function veVao(nhan = '') {
  app.innerHTML = `<div class="vao"><h1>Quản trị Tinh Linh Thủ Thành</h1><p class="nho">Dành cho người vận hành game</p><form id="fvao"><label>Email<input type="email" name="email" autocomplete="username" required></label><label>Mật khẩu<input type="password" name="mk" autocomplete="current-password" required></label><p class="loi" role="alert">${esc(nhan)}</p><button class="chinh">Đăng nhập</button></form></div>`;
}
const TAB = { nguoi: 'Người chơi', so: 'Thống kê', gui: 'Gửi quà', thu: 'Thư đã gửi', chinh: 'Chỉnh game', tin: 'Thông báo', nhat: 'Nhật ký' }, VT = { chu: 'Chủ', van_hanh: 'Vận hành', ho_tro: 'Hỗ trợ' }, lamDuoc = () => toi.vai_tro !== 'ho_tro';
function khung() {
  app.innerHTML = `<header class="dau"><h1>Quản trị</h1><nav aria-label="Mục">${Object.entries(TAB).filter(([k]) => !['gui', 'chinh', 'tin'].includes(k) || lamDuoc()).map(([k, t]) => `<button data-tab="${k}" aria-current="${k === tab ? 'page' : 'false'}">${t}</button>`).join('')}</nav><div class="toi"><span>${esc(toi.email)}, ${VT[toi.vai_tro]}</span><button data-thoat>Thoát</button></div></header><main id="noi"><p class="cho">Đang tải...</p></main>`; ve();
}
async function ve() { const l = ++luotVe, h = await (xemId ? hoSo() : { nguoi, gui: guiQua, thu: thuDaGui, chinh: CG.ve, tin: TB.ve, so: SO.ve, nhat: nhatKy }[tab]()); if (l === luotVe && toi && $('#noi')) $('#noi').innerHTML = h; }
const hong = r => `<div class="muc"><p class="loi">${esc(loiChu(r))}</p><button data-lai>Thử lại</button></div>`;
const sang = (t, id = '') => { if (t !== 'chinh') CG.dungLai(); if (t !== 'nguoi') SO.dong(); tab = t; xemId = id; trangKhac = 0; scrollTo(0, 0); khung(); };
const lat = (n, cu, moi) => cu || moi ? `<div class="trang"><button data-lat="-1" ${cu ? '' : 'disabled'}>Trước</button><span>Trang ${n + 1}</span><button data-lat="1" ${moi ? '' : 'disabled'}>Sau</button></div>` : '';

/* ---------- người chơi ---------- */
async function nguoi() {
  const [t, r] = await Promise.all([goi('tong'), goi('ds', loc)]); if (!r.ok || !t.ok) return hong(r.ok ? t : r);
  return `<div class="so"><div><b>${so(t.tong)}</b><span>tài khoản</span></div><div><b>${so(t.moi)}</b><span>mới trong 24 giờ</span></div><div><b>${so(t.ngay)}</b><span>chơi trong 24 giờ</span></div><div><b>${so(t.tuan)}</b><span>chơi trong 7 ngày</span></div><div><b>${so(t.cam)}</b><span>đang khóa</span></div></div>
    <form class="loc" id="floc"><input type="search" name="tim" value="${esc(loc.tim)}" placeholder="Tìm theo ID hoặc tên" aria-label="Tìm theo ID hoặc tên"><select name="xep" aria-label="Xếp theo">${[['choi', 'Chơi gần đây nhất'], ['ngoc', 'Nhiều ngọc nhất'], ['man', 'Qua nhiều màn nhất'], ['tao', 'Mới tạo nhất']].map(([k, x]) => `<option value="${k}" ${loc.xep === k ? 'selected' : ''}>${x}</option>`).join('')}</select><label><input type="checkbox" name="cam" ${loc.cam ? 'checked' : ''}>Chỉ tài khoản bị khóa</label><button class="chinh">Tìm</button>${toi.vai_tro === 'chu' ? '<button type="button" data-saoluu>Tải bản sao lưu</button>' : ''}</form>
    <div class="bang gap">${r.ds.length ? `<table><thead><tr><th>ID</th><th>Tên</th><th class="p">Ngọc</th><th class="p">Nhân vật</th><th class="p">Màn đã qua</th><th>Chơi lần cuối</th><th>Ngày tạo</th></tr></thead><tbody>${r.ds.map(q => `<tr data-xem="${q.id}"><td><button class="lk" data-xem="${q.id}">${q.id}</button> ${q.cam ? '<span class="nhan do">Đang khóa</span>' : ''}</td><td data-t="Tên">${esc(q.tom.ten)}</td><td class="p" data-t="Ngọc">${so(q.tom.ngoc)}</td><td class="p" data-t="Nhân vật">${so(q.tom.unit)}</td><td class="p" data-t="Màn đã qua">${so(q.tom.man)}/30</td><td data-t="Chơi lần cuối">${cach(q.choi)}</td><td data-t="Ngày tạo">${gio(q.tao)}</td></tr>`).join('')}</tbody></table>` : `<p class="trong">${loc.tim || loc.cam ? 'Không có người chơi nào khớp. Thử tìm bằng một phần ID.' : 'Chưa có người chơi nào.'}</p>`}</div>${lat(loc.trang, loc.trang > 0, (loc.trang + 1) * 50 < r.tong)}`;
}
const docLuu = t => { try { return JSON.parse(JSON.parse(t).d); } catch { return null; } };
const tenQua = q => [q.ngoc ? `${so(q.ngoc)} ngọc` : '', ...Object.entries(q.unit || {}).map(([i, n]) => `${byId[i]?.name || 'ID ' + i}${n > 1 ? ` x${n}` : ''}`), ...Object.entries(q.manh || {}).map(([i, n]) => `${n} mảnh ${byId[i]?.name || 'ID ' + i}`)].filter(Boolean).join(', ');
const ttThu = t => t.nhan ? `<span class="nhan xanh">Đã nhận</span> ${gio(t.nhan)}` : t.thu_hoi ? '<span class="nhan do">Đã thu hồi</span>' : t.het < Date.now() ? '<span class="nhan">Hết hạn</span>' : '<span class="nhan">Chưa nhận</span>';
async function hoSo() {
  const [r, k] = await Promise.all([goi('xem', { id: xemId }), goi('nhat_ky', { id: xemId })]); if (!r.ok) return `<button data-ve>Về danh sách</button>${hong(r)}`; const s = docLuu(r.luu), O = s ? Object.entries(s.owned).filter(([i]) => byId[i]).sort((a, b) => ['UR', 'SSR', 'SR', 'R'].indexOf(byId[a[0]].rarity) - ['UR', 'SSR', 'SR', 'R'].indexOf(byId[b[0]].rarity) || b[1] - a[1]) : [];
  const xa = s ? WORLDS.map((w, i) => { const n = Object.keys(s.cleared).filter(q => q[0] == i), sao = n.reduce((a, q) => a + s.cleared[q], 0); return `<div><dt>World ${i + 1}, ${w.name}</dt><dd>${n.length}/10 màn, ${sao} sao${s.inf[i] ? `<br><span class="nho">Vô tận: ${s.inf[i]} đợt</span>` : ''}</dd></div>`; }).join('') : '';
  return `<div class="hang dau2"><div class="hang"><button data-ve>Về danh sách</button><h2>${r.id}</h2>${r.cam ? '<span class="nhan do">Đang khóa</span>' : r.khoa_toi ? '<span class="nhan">Tạm khóa vì sai mã số</span>' : ''}</div><div class="hang">${lamDuoc() ? `<button class="chinh" data-guicho="${r.id}">Gửi quà</button>` : ''}<button data-lam="doi_ma">Đặt lại mã số</button>${lamDuoc() ? r.cam ? '<button data-lam="mo_khoa">Mở khóa</button>' : '<button class="nguy" data-lam="khoa">Khóa tài khoản</button>' : ''}</div></div>
    ${r.cam ? `<p class="loi">Lý do khóa: ${esc(r.ly_do_cam)}</p>` : ''}
    <section class="muc"><dl class="tt">${s ? `<div><dt>Tên</dt><dd>${esc(s.name) || 'Chưa đặt'}</dd></div><div><dt>Ngọc</dt><dd>${so(s.gems)}</dd></div><div><dt>Kinh nghiệm</dt><dd>${so(s.xp)}</dd></div><div><dt>Đếm bảo hiểm</dt><dd>SSR ${s.pityS}, UR ${s.pityU}</dd></div>${xa}` : '<div><dt>Tiến trình</dt><dd>Không đọc được bản lưu</dd></div>'}<div><dt>Chơi lần cuối</dt><dd>${cach(r.choi)}</dd></div><div><dt>Ngày tạo</dt><dd>${gio(r.tao)}</dd></div></dl></section>
    ${s ? `<section class="muc"><h3>Nhân vật (${O.length}/${UNITS.length})</h3><ul class="units">${O.map(([i, n]) => `<li><img src="../assets/ava/${[8].includes(+i) ? i : String(i).padStart(2, '0')}.webp" alt="" loading="lazy"><span><b>${byId[i].name}</b><span class="nho">${byId[i].rarity}, ${n} sao${s.manh?.[i] ? `, ${s.manh[i]} mảnh` : ''}</span></span></li>`).join('')}</ul></section>` : ''}
    <section class="muc"><h3>Quà đã gửi</h3>${r.thu.length ? `<div class="bang gap"><table><thead><tr><th>Tiêu đề</th><th>Quà</th><th>Gửi lúc</th><th>Tình trạng</th></tr></thead><tbody>${r.thu.map(t => `<tr><td class="rong"><b>${esc(t.tieu_de)}</b></td><td class="rong" data-t="Quà">${esc(tenQua(t.qua))}</td><td data-t="Gửi lúc">${gio(t.luc)}</td><td>${ttThu(t)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="nho">Chưa gửi quà nào cho người này.</p>'}</section>
    <section class="muc"><h3>Bản lưu cũ</h3>${r.ban.length ? `<div class="bang gap"><table><thead><tr><th>Lưu lúc</th><th class="p">Ngọc</th><th class="p">Nhân vật</th><th class="p">Màn đã qua</th><th></th></tr></thead><tbody>${r.ban.map(b => `<tr><td>${gio(b.luc)}</td><td class="p" data-t="Ngọc">${so(b.tom.ngoc)}</td><td class="p" data-t="Nhân vật">${so(b.tom.unit)}</td><td class="p" data-t="Màn đã qua">${so(b.tom.man)}</td><td>${lamDuoc() ? `<button data-khoiphuc="${b.so}">Khôi phục</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="nho">Chưa có bản cũ. Máy chủ tự giữ 10 bản gần nhất, cách nhau ít nhất 6 giờ.</p>'}</section>
    <section class="muc"><h3>Nhật ký của người chơi này</h3>${k.ok ? bangNhat(k.ds, 0) : hong(k)}</section>`;
}

/* ---------- nhật ký, thư ---------- */
const VIEC = { gui: 'Gửi quà', doi_ma: 'Đặt lại mã số', khoa: 'Khóa tài khoản', mo_khoa: 'Mở khóa', khoi_phuc: 'Khôi phục bản lưu', thu_hoi: 'Thu hồi thư', sao_luu: 'Tải bản sao lưu', chinh_game: 'Chỉnh game', dang_tin: 'Đăng tin', sua_tin: 'Sửa tin', go_tin: 'Gỡ tin', bao_tri: 'Bảo trì', mo_game: 'Mở game', gio_mo: 'Đổi giờ mở lại' };
const chiTiet = q => { const c = q.chi_tiet; return q.viec === 'gui' ? `${c.tieu_de}: ${tenQua(c.qua)}${c.tat_ca ? `, gửi tất cả (${c.toi} người)` : c.toi > 1 ? `, ${c.toi} người` : ''}` : q.viec === 'chinh_game' ? `Bản ${c.so}. ${c.doi.slice(0, 6).map(([t, a, b]) => `${t}: ${a} thành ${b}`).join('; ')}${c.doi.length > 6 ? ` và ${c.doi.length - 6} chỗ nữa` : ''}` : q.viec === 'gio_mo' ? c.den ? `Mở lại ${gio(c.den)}` : 'Vô thời hạn' : q.viec === 'bao_tri' ? `Từ ${gio(c.tu)}${c.den ? ` tới ${gio(c.den)}` : ' tới khi mở lại'}` : c.tieu_de && q.viec !== 'gui' ? c.tieu_de : q.viec === 'khoi_phuc' ? `Về bản ${gio(c.ban_luc)}. Ngọc ${so(c.truoc?.ngoc)} thành ${so(c.sau?.ngoc)}` : ''; };
const bangNhat = (ds, ca = 1) => ds.length ? `<div class="bang gap"><table><thead><tr><th>Lúc</th><th>Việc</th>${ca ? '<th>Người chơi</th>' : ''}<th>Lý do</th><th>Chi tiết</th><th>Người làm</th></tr></thead><tbody>${ds.map(q => `<tr><td>${gio(q.luc)}</td><td class="kx"><b>${VIEC[q.viec] || esc(q.viec)}</b></td>${ca ? `<td>${q.id ? `<button class="lk" data-xem="${esc(q.id)}">${esc(q.id)}</button>` : ''}</td>` : ''}<td class="rong" data-t="Lý do">${esc(q.ly_do)}</td><td class="rong">${esc(chiTiet(q))}</td><td data-t="Người làm">${esc(q.email)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="nho">Chưa có việc nào được ghi.</p>';
async function nhatKy() { const r = await goi('nhat_ky', { trang: trangKhac }); return r.ok ? `<h2>Nhật ký</h2><p class="nho">Mọi thao tác quản trị đều được ghi, không sửa hay xóa được từ trang này.</p><br>${bangNhat(r.ds)}${lat(trangKhac, trangKhac > 0, r.ds.length === 50)}` : hong(r); }
async function thuDaGui() {
  const r = await goi('thu_ds', { trang: trangKhac }); if (!r.ok) return hong(r);
  return `<h2>Thư đã gửi</h2><p class="nho">Thu hồi thì người chưa nhận sẽ không nhận được nữa. Quà đã nhận không lấy lại được.</p><br>${r.ds.length ? `<div class="bang gap"><table><thead><tr><th>Tiêu đề</th><th>Quà</th><th>Người nhận</th><th class="p">Đã nhận</th><th>Gửi lúc</th><th>Hạn</th><th></th></tr></thead><tbody>${r.ds.map(t => `<tr><td class="rong"><b>${esc(t.tieu_de)}</b><br><span class="nho">${esc(t.ly_do)}</span></td><td class="rong" data-t="Quà">${esc(tenQua(t.qua))}</td><td class="rong" data-t="Người nhận">${t.tat_ca ? 'Tất cả' : esc(t.ai?.join(', ')) + (t.toi > 5 ? ` và ${t.toi - 5} người nữa` : '')}</td><td class="p" data-t="Đã nhận">${so(t.nhan)}/${so(t.toi)}</td><td data-t="Gửi lúc">${gio(t.luc)}</td><td data-t="Hạn">${gio(t.het)}</td><td>${t.thu_hoi ? '<span class="nhan do">Đã thu hồi</span>' : t.het < Date.now() ? '<span class="nhan">Hết hạn</span>' : lamDuoc() && t.nhan < t.toi ? `<button class="nguy" data-thuhoi="${t.so}" data-ten="${esc(t.tieu_de)}">Thu hồi</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="bang"><p class="trong">Chưa gửi thư nào.</p></div>'}${lat(trangKhac, trangKhac > 0, r.ds.length === 50)}`;
}
const dongQua = () => `<div class="qua"><select data-loai aria-label="Loại quà"><option value="unit">Nhân vật</option><option value="manh">Mảnh</option></select><select data-ai aria-label="Nhân vật">${['UR', 'SSR', 'SR', 'R'].map(b => `<optgroup label="${b}">${UNITS.filter(u => u.rarity === b).map(u => `<option value="${u.id}">${u.name}</option>`).join('')}</optgroup>`).join('')}</select><input data-sl type="number" min="1" max="999" value="1" aria-label="Số lượng"><button type="button" data-boqua>Bỏ</button></div>`;
async function guiQua() {
  const ai = goiY; goiY = '';
  return `<h2>Gửi quà</h2><p class="nho">Quà vào Hộp thư ở mục Nhiệm vụ trong game, người chơi bấm Nhận.</p><section class="muc"><form class="form" id="fgui" novalidate>
    <fieldset class="chon"><legend>Gửi cho</legend><label><input type="radio" name="toi" value="mot" checked>Một số người</label><label><input type="radio" name="toi" value="tat">Tất cả người chơi hiện có</label></fieldset>
    <label id="oid">ID người nhận <small>cách nhau bằng dấu phẩy hoặc xuống dòng, tối đa 200</small><textarea name="ids" rows="2" autocapitalize="none" spellcheck="false">${esc(ai)}</textarea></label>
    <label>Tiêu đề thư<input name="tieu_de" maxlength="60" placeholder="Ví dụ: Đền bù lỗi ngày 27/12"></label><label>Lời nhắn <small>không bắt buộc</small><textarea name="noi_dung" maxlength="500"></textarea></label>
    <div class="hai"><label>Ngọc <small id="tran">tối đa ${so(toi.tran_mot)}</small><input name="ngoc" type="number" min="0" value="0" inputmode="numeric"></label><label>Hạn nhận (ngày)<input name="ngay" type="number" min="1" max="90" value="30" inputmode="numeric"></label></div>
    <div><label>Nhân vật và mảnh <small>đã có nhân vật đó thì tự đổi thành mảnh</small></label><div id="dsqua"></div><button type="button" data-themqua>Thêm món</button></div>
    <label>Lý do <small>chỉ ghi vào nhật ký, người chơi không thấy</small><input name="ly_do" maxlength="200"></label><p class="loi" role="alert"></p><div><button class="chinh">Xem trước</button></div></form></section>`;
}
function xemTruoc(f) {
  const v = k => f.elements[k].value.trim(), tat = f.elements.toi.value === 'tat', ids = [...new Set(v('ids').toLowerCase().split(/[\s,;]+/).filter(Boolean))], qua = { ngoc: Math.floor(+v('ngoc')) || 0, unit: {}, manh: {} }, L = t => { f.querySelector('.loi').textContent = t; };
  for (const d of f.querySelectorAll('.qua')) { const k = d.querySelector('[data-loai]').value, i = d.querySelector('[data-ai]').value; qua[k][i] = (qua[k][i] || 0) + (Math.floor(+d.querySelector('[data-sl]').value) || 0); }
  if (!tat && !ids.length) return L(LOI['thieu-nguoi-nhan']); if (v('tieu_de').length < 2) return L(LOI['thieu-tieu-de']); if (qua.ngoc < 0 || qua.ngoc > (tat ? toi.tran_tat : toi.tran_mot)) return L(LOI['qua-tran']);
  if (Object.values(qua.unit).some(n => n < 1 || n > 9) || Object.values(qua.manh).some(n => n < 1 || n > 999)) return L(LOI['qua-sai']); if (!qua.ngoc && !Object.keys(qua.unit).length && !Object.keys(qua.manh).length) return L(LOI['qua-trong']); if (v('ly_do').length < 3) return L(LOI['thieu-ly-do']); L('');
  const thu = { ma: crypto.randomUUID(), tat_ca: tat, toi: ids, tieu_de: v('tieu_de'), noi_dung: v('noi_dung'), qua, ngay: +v('ngay') || 30, ly_do: v('ly_do') };
  hoi(`<h2>Gửi thư này?</h2><p><b>${esc(thu.tieu_de)}</b>${thu.noi_dung ? `<br>${esc(thu.noi_dung)}` : ''}</p><ul><li>Quà: ${esc(tenQua(qua))}</li><li>Người nhận: ${tat ? '<b>tất cả người chơi hiện có</b>' : esc(ids.join(', '))}</li><li>Hạn nhận: ${thu.ngay} ngày</li></ul>${tat ? '<label>Gõ <b>TAT CA</b> để xác nhận<input name="xn" autocomplete="off" autocapitalize="characters"></label>' : ''}`, 'Gửi thư', async d => { if (tat && d.xn?.trim().toUpperCase() !== 'TAT CA') return 'Hãy gõ đúng chữ TAT CA'; const r = await goi('gui', thu); if (!r.ok) return loiChu(r); bao(r.da_gui ? 'Thư này đã được gửi trước đó' : `Đã gửi cho ${so(r.toi)} người`); sang('thu'); });
}

/* ---------- hộp thoại ---------- */
let lamGi = null;
function hoi(noi, nut, lam, nguy) { lamGi = lam; hop.innerHTML = `<form id="fhoi" novalidate>${noi}<p class="loi" role="alert"></p><div class="hang"><button type="button" data-dong>Hủy</button><button class="${nguy ? 'nguy' : 'chinh'}">${nut}</button></div></form>`; if (!hop.open) hop.showModal(); }
const oLyDo = (t = 'Lý do', phu = 'ghi vào nhật ký') => `<label>${t} <small>${phu}</small><input name="ly_do" maxlength="200" autocomplete="off"></label>`;
const LAM = {
  doi_ma: id => hoi(`<h2>Đặt lại mã số cho ${id}?</h2><p>Máy chủ tạo mã mới 8 số, mã cũ hết dùng được và người chơi bị thoát ra. Hãy chắc đây đúng là chủ tài khoản.</p>${oLyDo()}`, 'Tạo mã mới', async d => { const r = await goi('doi_ma', { id, ...d }); if (!r.ok) return loiChu(r); ve(); lamGi = null; hop.innerHTML = `<div class="o"><h2>Mã số mới của ${id}</h2><p class="ma">${r.ma}</p><p>Mã chỉ hiện một lần này. Hãy chép và gửi riêng cho người chơi.</p><div class="hang"><button class="chinh" data-dong>Đã chép</button></div></div>`; return null; }),
  khoa: id => hoi(`<h2>Khóa tài khoản ${id}?</h2><p>Người chơi bị thoát ra và không đăng nhập được. Tiến trình vẫn được giữ, mở khóa lúc nào cũng được.</p>${oLyDo('Lý do', 'người chơi sẽ thấy dòng này khi đăng nhập')}`, 'Khóa tài khoản', async d => { const r = await goi('khoa', { id, ...d }); if (!r.ok) return loiChu(r); bao(`Đã khóa ${id}`); ve(); }, 1),
  mo_khoa: id => hoi(`<h2>Mở khóa ${id}?</h2>${oLyDo()}`, 'Mở khóa', async d => { const r = await goi('mo_khoa', { id, ...d }); if (!r.ok) return loiChu(r); bao(`Đã mở khóa ${id}`); ve(); }),
};
async function saoLuu(b) {
  b.disabled = true; const ds = []; for (let trang = 0; ; trang++) { b.textContent = `Đang tải ${so(ds.length)}...`; const r = await goi('sao_luu', { trang }); if (!r.ok) { bao(loiChu(r)); break; } ds.push(...r.ds); if (r.ds.length < 200) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ game: 'tinh-linh-thu-thanh', luc: new Date().toISOString(), tai_khoan: ds })], { type: 'application/json' })); a.download = `sao-luu-tinh-linh-${new Date().toLocaleDateString('sv')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); bao(`Đã tải ${so(ds.length)} tài khoản`); break; } }
  b.disabled = false; b.textContent = 'Tải bản sao lưu';
}

/* ---------- sự kiện ---------- */
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, n = f.querySelector('button:not([type=button])');
  if (f.id === 'fvao') { const L = f.querySelector('.loi'); if (!f.email.value.trim() || !f.mk.value) { L.textContent = 'Hãy nhập email và mật khẩu'; return; } n.disabled = true; L.textContent = ''; const loi = await vao(f.email.value.trim(), f.mk.value); if (loi) { const g = $('#fvao'); g.querySelector('.loi').textContent = loi; g.querySelector('.chinh').disabled = false; } else khung(); }
  else if (f.id === 'floc') { loc = { tim: f.tim.value.trim(), xep: f.xep.value, cam: f.cam.checked, trang: 0 }; ve(); }
  else if (f.id === 'fgui') xemTruoc(f); else if (tab === 'tin' && TB.gui(f)) return;
  else if (f.id === 'fhoi') { if (!lamGi || n.disabled) return; n.disabled = true; const loi = await lamGi(Object.fromEntries(new FormData(f))); if (loi) { f.querySelector('.loi').textContent = loi; n.disabled = false; } else if (loi === undefined) hop.close(); }
});
document.addEventListener('input', e => { CG.sua(e); }); document.addEventListener('paste', e => CG.dan(e));
document.addEventListener('change', e => { TB.doi(e); SO.doi(e); if (e.target.closest('#floc') && e.target.type !== 'search') e.target.form.requestSubmit(); if (e.target.name === 'toi') { const t = e.target.value === 'tat'; $('#oid').hidden = t; $('#tran').textContent = `tối đa ${so(t ? toi.tran_tat : toi.tran_mot)}`; } });
document.addEventListener('click', e => {
  const b = e.target.closest('button,tr[data-xem],tr[data-tkn]'), D = b?.dataset; if (!b || b.disabled) return; if (tab === 'chinh' && !xemId && b.closest('#noi') && CG.bam(D)) return; if (tab === 'tin' && !xemId && b.closest('#noi') && TB.bam(D)) return; if (tab === 'so' && !xemId && b.closest('#noi') && SO.bam(D)) return;
  if (D.tab) sang(D.tab); else if ('thoat' in D) thoat(); else if (D.xem) sang('nguoi', D.xem); else if ('ve' in D) sang('nguoi'); else if ('lai' in D) ve(); else if (D.lat) { if (tab === 'nguoi') loc.trang += +D.lat; else trangKhac += +D.lat; scrollTo(0, 0); ve(); }
  else if (D.lam) LAM[D.lam](xemId); else if (D.guicho) { goiY = D.guicho; sang('gui'); } else if ('themqua' in D) $('#dsqua').insertAdjacentHTML('beforeend', dongQua()); else if ('boqua' in D) b.closest('.qua').remove(); else if ('dong' in D) hop.close(); else if ('saoluu' in D) saoLuu(b);
  else if (D.khoiphuc) { const id = xemId; hoi(`<h2>Khôi phục bản lưu này cho ${id}?</h2><p>Tiến trình hiện tại được cất thành một bản cũ, nên có thể khôi phục ngược lại. Người chơi bị thoát ra và phải đăng nhập lại.</p>${oLyDo()}`, 'Khôi phục', async d => { const r = await goi('khoi_phuc', { id, so: +D.khoiphuc, ...d }); if (!r.ok) return loiChu(r); bao('Đã khôi phục'); ve(); }, 1); }
  else if (D.thuhoi) hoi(`<h2>Thu hồi thư "${esc(D.ten)}"?</h2><p>Người chưa nhận sẽ không nhận được nữa. Quà đã nhận vẫn giữ nguyên.</p>${oLyDo()}`, 'Thu hồi', async d => { const r = await goi('thu_hoi', { so: +D.thuhoi, ...d }); if (!r.ok) return loiChu(r); bao('Đã thu hồi'); ve(); }, 1);
});
// có bản trang quản trị mới hơn thì tự mở lại một lần, khỏi phải xóa bộ nhớ trình duyệt
{ const ban = t => t.match(/quan-tri\.js\?v=(\d+)/)?.[1], nay = ban(import.meta.url); if (nay) fetch(`./?kt=${Date.now()}`, { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => { const m = ban(t); if (m && +m > +nay && new URLSearchParams(location.search).get('v') !== m) location.replace(`./?v=${m}`); }).catch(() => {}); }
{ const h = { esc, gio, goi, hong, hoi: (...a) => hoi(...a), bao, loiChu, ve, vaiTro: () => toi?.vai_tro }; CG.noi(h); TB.noi(h); SO.noi(h); }
if (!phien) veVao(); else goi('toi').then(r => { if (r.ok) { toi = r; khung(); } else if (phien) thoat(r.loi === 'mang' ? LOI.mang : 'Hãy đăng nhập lại'); });
