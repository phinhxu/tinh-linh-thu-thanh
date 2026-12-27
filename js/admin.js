// Chế độ thử dành cho người làm game: mở bằng link có ?admin. Mọi thứ nằm trong bộ nhớ của trang, không đọc và không ghi tiến trình thật, tải lại trang là về như đầu.
import { fresh, doc } from './luu.js';
import { NHAP } from './chinh-xa.js';
import { UNITS, byId, MAX_STAR, MAX_LEVEL } from './data.js';
import { TRIEU_HOI } from './cau-hinh.js';
import { tuaGio, KHUNG } from './trieu-hoi.js';
export const ADMIN = new URLSearchParams(location.search).has('admin') || NHAP, VO_HAN = 999999;
// chơi thử bản nháp (?nhap, mở từ trang quản trị): luật như người chơi thật, dùng bản chép đội hình của chính mình trên máy này
const MAC = () => NHAP ? { ngoc: false, vang: false, chieu: false, batTu: false, dat: false } : { ngoc: true, vang: true, chieu: false, batTu: false, dat: true }; export let co = MAC(); let H = null;
export const banDau = (moi = false) => { const s = fresh(); s.name = 'Admin'; s.quaSR = 1; if (NHAP && !moi) return { ...doc()[0], quaSR: 1 }; if (!moi) { s.owned = Object.fromEntries(UNITS.map(u => [u.id, 0])); s.team = [32, 31, 8, 27, 16]; s.gems = s.vang = VO_HAN; } return s; };
export const giuNgoc = s => { if (co.ngoc) s.gems = s.vang = VO_HAN; return true; };
const nut = (k, t, x = '') => `<button class="ghost" data-ad="${k}" ${x}>${t}</button>`, bat = (k, t) => `<button class="ghost bat" data-adco="${k}" aria-pressed="${co[k]}">${t}<i></i></button>`;
export function thanhAdmin() { return `<section class="adbar"><b>${NHAP ? 'Chơi thử bản nháp' : 'Chế độ thử'}</b><span>${NHAP ? 'Đội hình chép từ máy này, không lưu gì. Muốn đổi đội thì bấm Công cụ' : 'Không lưu gì, tải lại trang là về như đầu'}</span><button class="cta" data-admo>Công cụ</button>${nut('reset', 'Reset hết')}${nut('thoat', 'Thoát')}</section>`; }
export function noi(h) {
  H = h; const b = document.createElement('button'); b.id = 'adnut'; b.dataset.admo = ''; b.textContent = 'Thử'; document.querySelector('.goctrai').append(b);
  setInterval(() => { const s = H.battle()?.sim; if (!s || s.over) return; apCo(s); if (co.vang && s.money !== VO_HAN) { s.money = VO_HAN; H.hud(); } if (co.chieu) for (const k in s.ults) if (s.ults[k] > 0) s.ults[k] = 0; }, 150);
}
const apCo = s => { s.thu = { dat: co.dat, batTu: co.batTu }; };
export const vaoTran = s => { apCo(s); if (co.vang) s.money = VO_HAN; };
export function mo() {
  const d = H.d(), b = H.battle(), S = H.stage(), s = b?.sim;
  d.innerHTML = `<div class="ad"><div class="ctdau"><h2>${b ? 'Thử trong trận' : 'Công cụ thử'}</h2><button class="ghost" data-close aria-label="Đóng">×</button></div>${b ? `
    <h4>Không giới hạn</h4><div class="adl">${bat('vang', 'Vàng vô hạn')}${bat('batTu', 'Cổng bất tử')}${bat('chieu', 'Tuyệt chiêu không hồi')}${bat('dat', 'Đặt không giới hạn số lượng')}</div>
    <h4>Tốc độ</h4><div class="adl nho">${[1, 2, 3, 5, 10].map(v => `<button class="ghost bat" data-ad="toc" data-v="${v}" aria-pressed="${b.speed === v}">x${v}</button>`).join('')}</div>
    <h4>Nhân vật</h4><div class="adh"><select id="adnv" aria-label="Nhân vật">${UNITS.map(u => `<option value="${u.id}">${u.name} (${u.rarity})</option>`).join('')}</select>${nut('dat', 'Đặt')}</div><div class="adl">${nut('cap5', `Tất cả lên cấp ${MAX_LEVEL}`)}${nut('donnv', 'Dọn hết nhân vật')}</div>
    <h4>Quái</h4><div class="adh"><select id="adq" aria-label="Quái">${Object.entries(S.foes).map(([k, f]) => `<option value="${k}">${f.name}${f.boss ? ' (trùm)' : ''}</option>`).join('')}</select><select id="adsl" aria-label="Số lượng">${[1, 5, 10, 30].map(v => `<option>${v}</option>`).join('')}</select>${nut('goi', 'Gọi ra')}</div><div class="adl">${nut('diet', 'Diệt hết quái')}</div>
    <h4>Đợt quái</h4><div class="adh"><input id="addot" type="number" inputmode="numeric" min="1" max="${S.inf ? 999 : S.waves}" value="${Math.max(1, s.wave)}" aria-label="Đợt">${nut('dot', 'Nhảy tới đợt')}</div><div class="adl">${nut('thang', 'Thắng ngay')}${nut('thua', 'Thua ngay')}${nut('lai', 'Chơi lại màn này')}</div>` : `
    <h4>Ngọc, vàng</h4><div class="adl">${bat('ngoc', 'Ngọc và vàng vô hạn')}</div>
    <h4>Nhân vật</h4><div class="adl">${nut('sao', 'Có đủ nhân vật, 0 sao', 'data-v="0"')}${nut('sao', `Có đủ nhân vật, ${MAX_STAR} sao`, `data-v="${MAX_STAR}"`)}${nut('manh', 'Mỗi con +50 mảnh')}${nut('chua', 'Bỏ hết, chỉ giữ nhân vật đầu')}</div>
    <h4>Triệu hồi</h4><div class="adl">${nut('pity', 'Lượt tới chắc chắn SSR', 'data-v="SSR"')}${nut('pity', 'Lượt tới chắc chắn UR', 'data-v="UR"')}${nut('pool', 'Sang Pool kế tiếp')}</div>
    <h4>Khác</h4><div class="adl">${nut('ngay', 'Sang ngày mới')}${nut('moi', 'Xem như người chơi mới')}</div><p class="tip">Vào trận rồi bấm nút Thử để chỉnh vàng, quái, đợt và tốc độ.</p>`}
    <div class="adl cuoi">${nut('reset', 'Reset hết')}${nut('thoat', 'Thoát chế độ thử')}</div></div>`; if (!d.open) d.showModal();
}
export function bam(D) {
  if ('admo' in D) return mo(), true; if (D.adco) { co[D.adco] = !co[D.adco]; const s = H.battle()?.sim; if (s) apCo(s); if (D.adco === 'ngoc') { H.save().gems = co.ngoc ? VO_HAN : 500; H.save().vang = co.ngoc ? VO_HAN : 1000; H.lobby(); } mo(); return true; }
  if (!D.ad) return false; const $ = q => document.querySelector(q), v = D.v, s = H.save(), b = H.battle(), m = b?.sim, dong = () => H.d().close(), xong = t => { H.lobby(); H.toast(t); };
  const quaiMoi = () => { m.queue = []; m.wait = 0; m.nghi = 0; };
  switch (D.ad) {
    case 'thoat': { const u = new URL(location.href); u.searchParams.delete('admin'); u.searchParams.delete('nhap'); location.href = u; break; }
    case 'reset': co = MAC(); tuaGio(0); H.dat(banDau()); dong(); if (b) H.lai(); else H.lobby(); H.toast('Đã reset hết'); break;
    case 'sao': for (const u of UNITS) { s.owned[u.id] = +v; s.manh[u.id] = 0; } xong(`Tất cả nhân vật ${v} sao`); break;
    case 'manh': for (const k in s.owned) s.manh[k] = (s.manh[k] || 0) + 50; xong('Đã thêm mảnh'); break;
    case 'chua': { const n = fresh(); s.owned = n.owned; s.team = n.team; s.manh = {}; xong('Chỉ còn nhân vật đầu'); break; }
    case 'pity': if (v === 'UR') s.pityU = TRIEU_HOI.baoHiem.UR - 1; else { s.pityS = TRIEU_HOI.baoHiem.SSR - 1; s.pityU = Math.min(s.pityU, TRIEU_HOI.baoHiem.UR - 2); } xong(`Lượt tới chắc chắn ra ${v}`); break;
    case 'pool': tuaGio(KHUNG, true); H.pool(); H.toast('Đã sang Pool kế tiếp'); break;
    case 'ngay': s.ngay.cay = 0; for (const k in s.ngay.nv) s.ngay.nv[k] = 0; s.ngay.nhan = {}; s.dd.cuoi = ''; xong('Nhiệm vụ và điểm danh đã mới lại'); break;
    case 'moi': co.ngoc = false; H.dat(banDau(true)); dong(); xong('Đang xem như người chơi mới'); break;
    case 'toc': b.speed = +v; H.hud(); mo(); break;
    case 'dat': { const id = +$('#adnv').value; dong(); b.setPlacing(id); H.hud(); H.toast(`Bấm vào chỗ muốn đặt ${byId[id].name}`); break; }
    case 'cap5': for (const u of m.units) u.level = MAX_LEVEL; m.refresh(); H.hud(); dong(); H.toast(`Mọi nhân vật đã lên cấp ${MAX_LEVEL}`); break;
    case 'donnv': b.select(null); m.units = []; m.refresh(); H.hud(); dong(); break;
    case 'goi': { const k = $('#adq').value, n = +$('#adsl').value; if (!m.wave) m.wave = 1; m.nghi = 0; m.active = true; for (let i = 0; i < n; i++) m.queue.push([k, .6]); H.hud(); dong(); break; }
    case 'diet': m.queue = []; for (let i = 0; i < 6; i++) for (const e of [...m.enemies]) if (!e.dead) m.kill(e); dong(); break;
    case 'dot': { const n = Math.max(1, Math.min(m.stage.waves, Math.floor(+$('#addot').value) || 1)); quaiMoi(); m.enemies = []; m.active = false; m.wave = n - 1; m.startWave(); H.hud(); dong(); H.toast(`Đợt ${n}`); break; }
    case 'thang': case 'thua': { const w = D.ad === 'thang'; dong(); m.over = w ? 'win' : 'lose'; m.emit('over', { win: w }); break; }
    case 'lai': dong(); H.lai(); break;
  }
  return true;
}
