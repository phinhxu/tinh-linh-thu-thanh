import { UNITS, byId, RARITY, TEAM, MAX_STAR, MAX_LEVEL, trung } from './data.js';
import { Battle, art, ava, short } from './battle.js';
import { WORLDS, STAGE_COUNT, makeStage, starsFor } from './worlds.js';
import { batXoay, khoaNgang, DT } from './xoay.js';
import { canCai, bangHuongDan, caiNgay, tuHien, ganNut, phongTo } from './toan-man.js';
import { ULT, KET_HOP, tamUlt } from './ult.js';
import { sfx, setMuted } from './sound.js';
import { GEM, TRIEU_HOI, TRUNG, DIEM_DANH, NHIEM_VU } from './cau-hinh.js';
import { BAC, mayChu, gio, daCoGio, layGio, khung, hetKhung, rotation } from './trieu-hoi.js';
import { MO_TA, NOI_TAI } from './mo-ta.js';
import { ganSan, tatSan, co3D, doi3D } from './san-ur.js';
import { giaSao, tangDuoc, tangSao, nhanTrung } from './trung-lap.js';
import * as AD from './admin.js';
import { banDang, NHAP } from './chinh-xa.js';
import { xemBan } from './cap-nhat.js';
import { TIN, hoiTin, baoTri, chuaDoc, canMo, daXem, dungHien, boQua, choAi, gioMay, gioChu, demNguoc } from './tin.js';
import * as TK from './tai-khoan.js';
import { nhanHang, nhanGon } from './nhan.js';
import { cuaHtml, hienMa, veNen } from './dang-nhap.js';
import { ganHoa } from './canh-dao.js';
import { ve, cat, quen, napSan } from './trang.js';
import { doc, fresh, ghi as ghiMay, maSaoLuu, docMa, sangNgay, nhanDuoc, homNay, cap } from './luu.js';
import { Net, clean, COLORS, MAX_PLAYERS } from './net.js';
import { trangTu, bamTu, boSan, matAvatar, datVi } from './avatar-tu.js';
import { moKho, boDo, luuDo, khiDoi } from './avatar-kho.js';
import { ngauNhien } from './avatar.js';
import { ghiTran, guiTran } from './thong-ke.js';
import { coDS, dsPhong, baoPhong, loiMoi, moiServer } from './phong.js';

const $ = s => document.querySelector(s), MKEY = 'tinh-linh-thu-thanh-v2-tran';
const TARGET = { first: 'Đi đầu', last: 'Đi cuối', strong: 'Khỏe nhất', near: 'Gần nhất' };
const ORDER = BAC, TABS = ['home', 'battle', 'room', 'summon', 'units', 'upgrade', 'tudo', 'quest', 'shop'];

const coBan = (() => { try { return !!localStorage.getItem('tinh-linh-thu-thanh-v2'); } catch { return false; } })(); const ADMIN = AD.ADMIN; let [save, loiNhan] = ADMIN ? [AD.banDau()] : doc();
const ghi = o => { if (ADMIN) return AD.giuNgoc(o); const r = ghiMay(o); if (r) TK.canLuu(); return r; }, store = () => ghi(save);
sangNgay(save); if (!ADMIN) ghiMay(save);
setMuted(save.muted); navigator.storage?.persist?.().catch(() => {});   // xin trình duyệt đừng tự dọn dữ liệu game
const readMatch = () => { if (ADMIN) return null; try { const m = JSON.parse(localStorage.getItem(MKEY)); return m && Date.now() - m.at < 7 * 864e5 && !m.code && WORLDS[m.w] ? m : null; } catch { return null; } };
const dropMatch = () => { if (ADMIN) return; try { localStorage.removeItem(MKEY); } catch { /* bỏ qua */ } };
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

let tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home', battle = null, stage = null, world = 0, mode = 'tour', auto = false, filter = 'all', toastT, net = null, matchId = '', joining = false, codeIn = clean(new URLSearchParams(location.search).get('phong'));
if (codeIn) tab = 'room';
const stars = n => '★'.repeat(n) + '☆'.repeat(MAX_STAR - n);
const toast = (m, lau = 2200) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), lau); };
const hieu = b => `<em class="hieu h-${b}" title="${b} ${RARITY[b].name}"></em>`, vien = b => b === 'UR' ? '<span class="vien"></span>' : '';   // ký hiệu và viền theo phẩm chất, dùng chung cho mọi màn hình
const luoiAnh = id => ava(id).replace('<img', '<img loading="lazy" decoding="async"'), card = (id, extra = "") => { const u = byId[id]; return `${luoiAnh(id)}<b>${u.name}</b>${extra}${hieu(u.rarity)}${vien(u.rarity)}`; }, mau = id => `--c:${RARITY[byId[id].rarity].color}`;
const FULL = new URLSearchParams(location.search).has('full') || ADMIN;   // thêm ?full vào link để mở hết màn khi thử game
const starOf = (w, n) => save.cleared[`${w}-${n}`] || 0;
const worldOpen = w => FULL || w === 0 || starOf(w - 1, 4) > 0;      // thắng màn 5 của thế giới trước là mở thế giới sau
const open = (w, n) => worldOpen(w) && (FULL || n === 0 || starOf(w, n - 1) > 0);

/* ---------- Thông báo, bảo trì, bản chỉnh số mới (js/tin.js) ---------- */
const ranh = () => !$('#taoava') && !battle && !net && !dangGoi && !dangNhan && !$('#dialog').open, KHOI = ADMIN;      // chế độ thử không bị bảo trì chặn, vì không lưu gì
const khoaBT = () => !KHOI && baoTri() === 'dang';
function coTin() {      // vừa hỏi máy chủ xong
  // có bản chỉnh số mới: tải lại trang lúc đang ở sảnh, không bao giờ cắt ngang trận. Mỗi bản chỉ tải lại một lần
  if (!NHAP && TIN.so >= 0 && TIN.so !== banDang() && !(TIN.so === 0 && banDang() < 0) && ranh() && ![...document.querySelectorAll('#cuaform input')].some(e => e.value)) {      // đang gõ dở ở màn đăng nhập thì chưa tải lại
    let da; try { da = sessionStorage.getItem('tl-ban'); if (da !== String(TIN.so)) sessionStorage.setItem('tl-ban', TIN.so); } catch { da = String(TIN.so); } if (da !== String(TIN.so)) { boQua(); return location.reload(); } }
  veTin();
}
const xemTin = cach => hoiTin(cach).then(r => r && coTin());
// L: các tin tự mở sau khi đăng nhập, kèm ô không hiện lại; không có L là người chơi bấm xem tất cả
let dangHien = []; const moTin = L => { dangHien = L || TIN.tb; daXem(dangHien, !!L); $('#dialog').innerHTML = `<div class="tin"><h2 tabindex="-1" autofocus>Thông báo</h2>${dangHien.map(t => `<article><h3>${esc(t.tieu_de)}</h3><small>${gioChu(t.tu)}</small><p>${esc(t.noi_dung)}</p></article>`).join('') || '<p>Chưa có thông báo nào.</p>'}${L ? `<label class="thoihien"><input type="checkbox" id="thoihien">Không hiện lại ${L.length > 1 ? 'các thông báo này' : 'thông báo này'} nữa</label>` : ''}<button class="cta" data-close>${L ? 'Đóng' : 'Đã đọc'}</button></div>`; $('#dialog').showModal(); $('#dialog').scrollTo(0, 0); veTin(); };
document.addEventListener('change', e => { if (e.target.id === 'thoihien') dungHien(dangHien, e.target.checked); });
let nhac = 99, truocBT = '';
function veTin() {
  if (KHOI) return; const k = baoTri(), b = TIN.bt, o = $('#tin'), con = k === 'sap' ? b.tu - gioMay() : 0;
  if (battle) { const p = Math.ceil(con / 6e4), m = [10, 5, 1].find(x => p === x); if (k === 'sap' && m && nhac !== m) { nhac = m; toast(`Còn ${m} phút nữa game bảo trì`, 5000); } if (k === 'dang' && truocBT !== 'dang') toast('Game bắt đầu bảo trì. Bạn cứ chơi nốt trận này', 6000); truocBT = k; return; } truocBT = k;
  let m = $('#baotri'); if (k !== 'dang') { if (m) { m.remove(); $('#lobby').inert = !!$('#cua'); hoiTin(3000).then(coTin); } } else {
    if (!m) { if ($('#dialog').open) $('#dialog').close(); m = document.createElement('section'); m.id = 'baotri'; m.setAttribute('role', 'alert'); document.body.append(m); $('#lobby').inert = true; }
    const h = `<h1>Tinh Linh Thủ Thành</h1><div><h2>Game đang bảo trì</h2><p>${esc(b.loi_nhan)}</p>${b.den ? `<p class="mo">Mở lại lúc <b>${gioChu(b.den)}</b><span>còn ${demNguoc(b.den - gioMay())}</span></p>` : '<p class="mo">Game sẽ mở lại ngay khi xong</p>'}<small>Ngọc và nhân vật của bạn vẫn còn nguyên. Trang này tự mở khi bảo trì xong.</small></div>`; if (m.dataset.h !== h) { m.innerHTML = h; m.dataset.h = h; }
  }
  const moi = chuaDoc(), t = TIN.tb[0], h = `${k === 'sap' ? `<p class="sapbt"><b>Bảo trì lúc ${gioChu(b.tu)}</b><span>còn ${demNguoc(con)}. ${b.den ? `Mở lại lúc ${gioChu(b.den)}. ` : ''}${esc(b.loi_nhan)}</span></p>` : ''}${t && tab === 'home' ? `<button data-tin>${moi.length ? '<i class="cham"></i>' : ''}<b>${esc(t.tieu_de)}</b><span>${TIN.tb.length > 1 ? `Xem ${TIN.tb.length} thông báo` : 'Xem thông báo'}</span></button>` : ''}`;
  if (o.dataset.h !== h) { o.innerHTML = h; o.dataset.h = h; }
  if (k !== 'dang' && !$('#cua') && ranh()) { const L = canMo(); if (L.length) moTin(L); }      // #cua còn đó là chưa đăng nhập xong
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) xemTin(2e4); }); setInterval(() => { if (!document.hidden || battle) xemTin(baoTri() === 'dang' ? 2e4 : 9e4); if (TIN.bt) veTin(); }, 1000);

/* ---------- Sảnh ---------- */
/* ---------- Avatar: hồ sơ, tủ đồ, dựng lần đầu ---------- */
const veMat = () => { const h = matAvatar(boDo()), o = $('#mat'); if (o.dataset.h !== h.slice(0, 900)) { o.innerHTML = h; o.dataset.h = h.slice(0, 900); } };
datVi({ co: () => save.vang, tru: (g, ten) => { if (save.vang < g) return false; save.vang -= g; store(); $('#vang').textContent = save.vang; sfx('coin'); toast(`Đã mua ${ten}`); return true; } });
khiDoi(() => { veMat(); net?.refresh(meCard()); });
// đăng nhập xong: lấy avatar của tài khoản, tài khoản chưa có thì mở màn dựng avatar
async function moAvatar(id, lan = 0) { if (ADMIN) return; const moi = await moKho(id); if (moi === null && lan < 5) { setTimeout(() => { if (TK.dangVao()?.id === id) moAvatar(id, lan + 1); }, 4000); return; } if (!moi || $('#cua') || $('#taoava') || battle || net) return; luuDo(ngauNhien()); const o = document.createElement('section'); o.id = 'taoava'; document.body.append(o); if ($('#dialog').open) $('#dialog').close(); $('#lobby').inert = true; trangTu(o, true); }
const xongAvatar = () => { $('#taoava')?.remove(); $('#lobby').inert = false; lobby(); toast('Avatar của bạn đã sẵn sàng. Đổi đồ ở mục Tủ đồ', 3500); };
const doiHinh = () => `<section class="team"><h2>Đội hình <small>${save.team.length}/${TEAM}</small></h2><div class="slots">${Array.from({ length: TEAM }, (_, i) => save.team[i]
    ? `<button class="unit" data-odoi="${i}" style="${mau(save.team[i])}">${card(save.team[i])}</button>` : `<button class="unit empty" data-odoi="${i}">Thêm</button>`).join('')}</div></section>`;
function lobby() {
  if (sangNgay(save)) store(); quaMoc(); const L = cap(save.xp); $('#cap').innerHTML = `Cấp <b>${L.c}</b><i style="--k:${L.xp / L.can}"></i>`; $('#cap').title = `${L.xp}/${L.can} kinh nghiệm`; $('#qua').hidden = !coQua(); $('#nang').hidden = !Object.keys(save.owned).some(id => tangDuoc(save, id)); $('#vang').textContent = save.vang; $('#ten').textContent = save.name || 'Người chơi'; veMat(); if (location.hash.slice(1) !== tab) history.replaceState(null, '', location.pathname + location.search + '#' + tab);
  document.body.className = 'lobby'; $('#gems').textContent = save.gems;
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === (tab === 'room' ? 'battle' : tab) ? 'page' : 'false'));
  const team = doiHinh();
  const M = readMatch(), again = M && !net ? `<section class="resume"><div><h2>Trận đang dở</h2><p>${makeStage(M.w, M.n).title}, đợt ${+M.s.w || 0}, còn ${+M.s.l} mạng</p></div><button class="cta hot" data-resume>Chơi tiếp</button><button class="ghost" data-forget>Bỏ trận này</button></section>` : '';
  const strip = net ? `<section class="resume room"><div><h2>Phòng ${net.code} <small>${net.online}/${net.toiDa} người</small></h2><p>${tenMan(net.man)}</p></div><button class="ghost" data-tab="room">Xem phòng</button></section>` : '';
  if (tab === 'room') roomPage(again);
  if (tab === 'quest') dailyPage(); if (tab === 'summon') summonPage(); if (tab === 'upgrade') upgradePage(); if (tab === 'home') homePage(again, strip, team);
  if (tab === 'battle') {
    const W = WORLDS[world], ok = worldOpen(world), total = [...Array(STAGE_COUNT)].reduce((a, _, n) => a + starOf(world, n), 0);
    ve(tab, `${again}${strip}<div class="modes"><button data-mode="tour" aria-pressed="${mode === 'tour'}">Đi cảnh</button><button data-mode="inf" aria-pressed="${mode === 'inf'}">Vô tận</button><button data-tab="room">Chơi với bạn</button></div>
      <div class="worlds">${WORLDS.map((x, w) => `<button class="world ${worldOpen(w) ? '' : 'khoa'}" data-world="${w}" aria-pressed="${w === world}"><img src="assets/worlds/${x.theme}.webp" alt=""><span><small>Thế giới ${w + 1}</small><strong>${x.name}</strong><em>${!worldOpen(w) ? `Thắng ${w}-5 để mở` : mode === 'inf' ? (save.inf[w] ? `Kỷ lục: ${save.inf[w]} đợt` : 'Chưa có kỷ lục') : `${[...Array(STAGE_COUNT)].reduce((a, _, n) => a + starOf(w, n), 0)}/${STAGE_COUNT * 3} sao`}</em></span></button>`).join('')}</div>
      <section class="chapter ${ok ? '' : 'shut'} ${W.theme === 'desert' ? 'samac' : ''}"><div class="bar"><h2>${W.full} <small>${mode === 'tour' ? `${total}/${STAGE_COUNT * 3} sao` : 'Vô tận'}</small></h2></div>
      ${mode === 'tour' ? `<div class="nodes">${[...Array(STAGE_COUNT)].map((_, n) => `<button data-n="${n}" title="${makeStage(world, n).title}" class="${n === 4 || n === 9 ? 'boss' : ''} ${starOf(world, n) ? 'done' : ''}" ${open(world, n) ? '' : 'disabled'}><b>${world + 1}-${n + 1}</b><i>${n === 4 || n === 9 ? (starOf(world, n) ? '' : n === 9 ? 'Trùm' : ['Tinh nhuệ', 'Trùm phụ', 'Trùm phụ', 'Quái bay'][world]) : ''}${starOf(world, n) ? '★'.repeat(starOf(world, n)) + '☆'.repeat(3 - starOf(world, n)) : ''}</i></button>`).join('')}</div>`
        : `<div class="endless"><p>Quái kéo tới không dừng và mạnh dần, cứ 5 đợt có tinh nhuệ, cứ 10 đợt có trùm. Trụ từ 10 đợt được ${GEM.cay[world]} ngọc, tính chung vào ${GEM.cayMoiNgay} lượt cày có ngọc mỗi ngày.</p><button class="cta hot" data-n="inf" ${ok ? '' : 'disabled'}>Chơi vô tận<small>${save.inf[world] ? `Kỷ lục ${save.inf[world]} đợt` : 'Chưa có kỷ lục'}</small></button></div>`}
      ${W.theme === 'desert' ? daiQuai(W, world) : thanhQuai(W)}</section>${team}`);
  }
  if (tab === 'units') trangNV(); if (tab === 'tudo' || tab === 'shop') { const sh = tab === 'shop', c = $('#page .tudo'); if (!c || c.classList.contains('cuahang') !== sh) { cat(); trangTu($('#page'), false, sh); } }
  veTin(); ganSan(); napSan([...WORLDS.map(w => `assets/worlds/${w.theme}.webp`), 'assets/den.webp', ...UNITS.map(u => /src="([^"]+)/.exec(ava(u.id))[1])]);
}
/* ---------- Trang nhân vật: kho bên trái, thẻ nhân vật đang chọn bên phải, đội hình ghim ở đáy ---------- */
let chonNV = 0, timNV = '', xepNV = 'bac'; const khongDau = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase(), le = v => String(Math.round(v * (v >= 10 ? 10 : 100)) / (v >= 10 ? 10 : 100)).replace('.', ',');
const XEP = { bac: ['Độ hiếm', () => 0], sao: ['Số sao', (a, b) => (save.owned[b.id] ?? -1) - (save.owned[a.id] ?? -1)], dmg: ['Sát thương', (a, b) => b.dmg - a.dmg], tam: ['Tầm đánh', (a, b) => b.range - a.range], gia: ['Giá đặt', (a, b) => a.cost - b.cost] };
const dsNV = () => UNITS.filter(u => (filter === 'all' || u.rarity === filter) && khongDau(u.name).includes(khongDau(timNV.trim()))).sort((a, b) => (b.id in save.owned) - (a.id in save.owned) || XEP[xepNV][1](a, b) || ORDER.indexOf(a.rarity) - ORDER.indexOf(b.rarity) || a.id - b.id);
const oNV = u => { const co = u.id in save.owned, trong = save.team.includes(u.id); return `<button class="op ${co ? '' : 'khoa'}" data-chon="${u.id}" aria-pressed="${u.id === chonNV}" style="${mau(u.id)}" aria-label="${u.name}, ${u.rarity}${co ? `, ${save.owned[u.id]} sao` : ', chưa có'}${trong ? ', trong đội' : ''}"><span>${luoiAnh(u.id)}${hieu(u.rarity)}${vien(u.rarity)}${trong ? '<em class="trongdoi"></em>' : ''}${co ? `<i>★${save.owned[u.id]}</i>` : ''}${co && tangDuoc(save, u.id) ? '<em class="len" title="Đủ mảnh tăng sao"></em>' : ''}</span><b>${u.name}</b></button>`; };
const luoiNV = () => { const L = dsNV(); return L.length ? L.map(oNV).join('') : '<p class="trong">Không có nhân vật nào khớp.</p>'; };
function chiSo(u, sao) {            // chỉ số cấp 1 trong trận, đã tính sao
  const k = 1 + (u.dmg ? TRUNG.moiSao.danh : TRUNG.moiSao.hoTro) * sao, tam = ['Tầm', le(u.range)]; if (u.dmg) return [['Sát thương', le(u.dmg * k)], tam, ['Nhịp đánh', `${le(u.cd)} giây`], ['DPS', le(u.dmg * k / u.cd)]];
  return u.gold ? [['Vàng mỗi đợt', Math.round(u.gold * k)]] : [[u.buff ? 'Tăng sát thương' : 'Tăng tốc đánh', `+${le((u.buff || u.haste) * k * 100)}%`], tam];
}
function theNV() {
  const u = byId[chonNV], co = u.id in save.owned, sao = save.owned[u.id] || 0, g = co ? giaSao(save, u.id) : 0, m = save.manh[u.id] || 0, len = co && tangDuoc(save, u.id), trong = save.team.includes(u.id), A = chiSo(u, sao), B = g ? chiSo(u, sao + 1) : A, P = daCoGio() ? rotation(gio()).hienTai : null, coPool = P && P[u.rarity].includes(u.id);
  return `<div class="san">${anhTo(u.id, 'chinh')}</div><header><p>${hieu(u.rarity)}${u.rarity} ${RARITY[u.rarity].name}</p><h2>${u.name}</h2>${co ? `<p class="saoto" aria-label="${sao} trên ${MAX_STAR} sao">${stars(sao)}</p>` : `<p class="chuaco">${coPool ? 'Đang có trong Pool' : 'Chưa có, chờ Pool sau'}</p>`}</header>
    <div class="duoi">${nhanGon(u)}<dl>${A.map(([t, v], i) => `<div><dt>${t}</dt><dd>${v}${len && B[i][1] !== v ? `<ins>${B[i][1]}</ins>` : ''}</dd></div>`).join('')}</dl></div>
    <div class="nut ba">${co ? `<button class="cta ${trong ? 'bo' : ''}" data-team="${u.id}">${trong ? 'Bỏ khỏi đội' : 'Vào đội'}</button><button class="cta sao" data-sao="${u.id}" ${len ? '' : 'disabled'}>Tăng sao<small>${g ? `${m}/${g} mảnh` : 'Đủ sao'}</small></button>` : '<button class="cta" data-tab="summon">Tới Triệu hồi</button>'}<button class="cta xem" data-info="${u.id}" aria-label="Chi tiết ${u.name}">Chi tiết</button></div>`;
}
// xếp đội: bấm một ô để chọn chỗ, rồi bấm nhân vật bên dưới là vào ô đó. Ô có người thì thay, người đang ở ô khác thì hai người đổi chỗ
let oDoi = -1;
const luuDoi = () => { store(); net?.refresh(meCard()); };
function vaoO(id) {
  const T = save.team, j = T.indexOf(id), i = Math.min(oDoi, T.length), cu = T[i];
  if (j === i) { oDoi = -1; return; }
  if (cu === undefined) { if (j >= 0) return toast(`${byId[id].name} đang ở trong đội rồi`); T.push(id); oDoi = T.length < TEAM ? T.length : -1; }
  else if (j >= 0) { T[i] = id; T[j] = cu; oDoi = -1; toast(`Đã đổi chỗ ${byId[id].name} và ${byId[cu].name}`); }
  else { T[i] = id; oDoi = -1; toast(`${byId[id].name} thay ${byId[cu].name}`); }
  luuDoi();
}
const hoiThay = id => { $('#dialog').innerHTML = `<div class="result thay"><h2 tabindex="-1" autofocus>Đội đã đủ ${TEAM}</h2><p>Chọn người nhường chỗ cho ${byId[id].name}</p><div class="hangdoi">${save.team.map((t, i) => `<button class="op" data-thay="${i},${id}" style="${mau(t)}"><span>${ava(t)}${vien(byId[t].rarity)}</span><b>${byId[t].name}</b></button>`).join('')}</div><button class="ghost" data-close>Thôi</button></div>`; if (!$('#dialog').open) $('#dialog').showModal(); };
const doiNV = () => { const cu = save.team[oDoi]; return `<div class="hangdoi">${Array.from({ length: TEAM }, (_, i) => { const id = save.team[i], on = oDoi === i || oDoi >= save.team.length && i === save.team.length && oDoi >= 0; return `<button class="op ${id ? '' : 'rong'}" data-odoi="${i}" aria-pressed="${on}" ${id ? `style="${mau(id)}"` : ''} aria-label="Ô ${i + 1}, ${id ? byId[id].name : 'trống'}"><span>${id ? `${ava(id)}${vien(byId[id].rarity)}<i>${byId[id].cost}</i>` : '<b>+</b>'}</span></button>`; }).join('')}</div>
    <div class="doiphai"><div class="chondoi" role="group" aria-label="Đội hình đã lưu">${[0, 1, 2].map(i => `<button data-doi="${i}" aria-pressed="${save.doiSo === i}" aria-label="Đội ${i + 1}"><span>Đội </span>${i + 1}</button>`).join('')}</div>${oDoi >= 0 && cu ? `<button class="ghost" data-raodoi>Bỏ ra</button>` : `<button class="ghost" data-botdoi ${save.team.length ? '' : 'disabled'}>Bỏ hết</button>`}</div>
    <p class="nhacdoi">${oDoi < 0 ? 'Bấm một ô để thêm hoặc đổi nhân vật' : cu ? `Bấm một nhân vật bên dưới để thay ${byId[cu].name}` : 'Bấm một nhân vật bên dưới để đưa vào đội'}</p>`; };
// nạp sẵn ảnh toàn thân lúc rảnh, để bấm nhân vật nào là hiện ngay
const sanAnh = new Map(); let dangNap = false;
function napAnh() { if (dangNap) return; dangNap = true; const L = dsNV().map(u => u.id); const lam = () => { const id = L.find(i => !sanAnh.has(i)); if (!id || tab !== 'units' || battle) { dangNap = false; return; } const a = new Image(); sanAnh.set(id, a); a.src = `assets/to/${String(id).padStart(2, '0')}.webp`; (DT ? new Promise(r => { a.onload = a.onerror = r; }) : a.decode?.() || Promise.resolve()).catch(() => 0).then(() => setTimeout(lam, DT ? 120 : 20)); }; for (let i = 0; i < (DT ? 1 : 3); i++) setTimeout(lam, 60 * i); }
function trangNV() {
  setTimeout(napAnh, 100);
  if (!byId[chonNV]) chonNV = save.team[0] || +Object.keys(save.owned)[0]; const n = Object.keys(save.owned).length, tang = Object.keys(save.owned).some(id => tangDuoc(save, id));
  ve(tab, `<div class="nv ${oDoi >= 0 ? 'dangxep' : ''}"><section class="doinv">${doiNV()}</section><section class="kho"><div class="dau"><h2>Nhân vật</h2>${tang ? '<button class="cta sao" data-tanghet>Tăng sao hết</button>' : ''}<span>${n}/${UNITS.length}</span></div>
      <div class="loc"><input id="timnv" type="search" value="${esc(timNV)}" placeholder="Tìm tên" aria-label="Tìm nhân vật theo tên" autocomplete="off"><label><span>Xếp theo</span><select id="xepnv">${Object.entries(XEP).map(([k, [t]]) => `<option value="${k}" ${k === xepNV ? 'selected' : ''}>${t}</option>`).join('')}</select></label><div class="chips">${['all', ...ORDER].map(r => `<button data-filter="${r}" aria-pressed="${filter === r}" ${r === 'all' ? '' : `style="--c:${RARITY[r].color}"`}>${r === 'all' ? 'Tất cả' : r}</button>`).join('')}</div></div>
      <div class="luoi">${luoiNV()}</div></section>
    <aside class="thenv" data-san="${chonNV}" style="${mau(chonNV)}">${theNV()}</aside></div>`);
}
function xemNV(id) { chonNV = id; const a = document.querySelector('.thenv'); a.dataset.san = id; a.style = mau(id); a.classList.remove('song'); a.innerHTML = theNV(); document.querySelectorAll('.luoi [data-chon]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.chon === id)); ganSan(); }
const veLuoi = () => { const l = document.querySelector('.luoi'); if (l) l.innerHTML = luoiNV(); };
document.addEventListener('input', e => { if (e.target.id === 'timnv') { timNV = e.target.value; veLuoi(); } }); document.addEventListener('change', e => { if (e.target.id === 'xepnv') { xepNV = e.target.value; veLuoi(); } });
/* ---------- Thanh quái vật: đóng sẵn, bấm mới hiện thông tin ---------- */
let soNguoi = 1; let moQuai = false; const so = v => String(Math.round(v * 10) / 10).replace('.', ',');
// World 4: dải ảnh quái dưới hàng màn, loài chưa gặp hiện bóng đen. Đã gặp là có mặt trong một màn đã thắng
function daiQuai(W, w) {
  const gap = new Set(); for (let n = 0; n < STAGE_COUNT; n++) if (starOf(w, n)) { const s = makeStage(w, n); for (let k = 1; k <= s.waves; k++) for (const [t] of s.list(k)) gap.add(t); }
  const F = Object.values(W.foes).filter(f => f.role !== 'mini');
  return `<details class="quai" ${moQuai ? 'open' : ''}><summary><b>Quái vật</b><small>${F.length} loại</small><i></i></summary><ul class="daiquai">${F.map(f => { const co = FULL || gap.has(f.role); return `<li class="${co ? '' : 'an'}" style="--c:${f.color}"><img src="assets/foes/${f.art}.webp" alt="" loading="lazy"><b>${co ? f.name : '???'}</b><p>${co ? f.note : 'Chưa gặp'}</p></li>`; }).join('')}</ul></details>`;
}
function thanhQuai(W) {
  const F = Object.values(W.foes), b = W.foes.basic, nhom = [['Quái thường', F.filter(f => !f.elite && !f.boss)], ['Tinh nhuệ', F.filter(f => f.elite)], ['Trùm', F.filter(f => f.boss)]].filter(n => n[1].length);
  return `<details class="quai" ${moQuai ? 'open' : ''}><summary><b>Quái vật</b><small>${F.length} loại</small><i></i></summary>${nhom.map(([ten, L]) => `<h3>${ten}</h3><ul>${L.map(f => `<li class="${f.boss ? 'trum' : f.elite ? 'tinh' : ''}" style="--c:${f.color}"><img src="assets/foes/${f.art}.webp" alt="" loading="lazy"><div><b>${f.name}</b><p>${f.note || 'Tách ra từ quái mẹ'}</p><span><em>Máu x${so(f.hp / b.hp)}</em><em>Tốc độ x${so(f.spd / b.spd)}</em>${f.fly ? '<em>Bay</em>' : ''}<em>Lọt cổng mất ${f.mang || (f.boss ? 10 : 1)} mạng</em></span></div></li>`).join('')}</ul>`).join('')}<p class="tip">Máu và tốc độ so với ${b.name}.</p></details>`;
}
document.addEventListener('toggle', e => { if (e.target.matches?.('.quai')) moQuai = e.target.open; }, true);
/* ---------- Trang chủ ---------- */
const dongHo = () => { const t = Math.max(0, Math.floor((hetKhung(gio()) - gio()) / 1000)); return [t / 3600, t / 60 % 60, t % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); };
function homePage(again, strip, team) {
  let toi = null; for (let w = 0; w < WORLDS.length && !toi; w++) if (worldOpen(w)) for (let n = 0; n < STAGE_COUNT && !toi; n++) if (open(w, n) && !starOf(w, n)) toi = [w, n]; const [w, n] = toi || [0, 0], st = makeStage(w, n), xong = NHIEM_VU.filter(q => xongNV(q) && !save.ngay.nhan[q.ma]).length;
  ve(tab, `${again}${strip}<div class="nha"><section class="o choi" style="--anh:url(assets/worlds/${WORLDS[w].theme}.webp)"><div><small>${toi ? 'Màn tiếp theo' : 'Đã qua mọi màn'}</small><h2>${st.title}</h2><p>${WORLDS[w].full}, ${st.waves} đợt</p><div class="row"><button class="cta hot" data-vao="${w},${n}">Vào trận</button><button class="ghost" data-tab="battle">Chọn màn khác</button></div></div></section>
    <button class="o goi" data-tab="summon" ${daCoGio() ? `data-san="${rotation(gio()).hienTai.UR[0]}"` : ''}>${sanKhau(daCoGio() ? rotation(gio()).hienTai : null)}<span><strong>Triệu hồi</strong><small>Pool mới sau <b data-dem>${daCoGio() ? dongHo() : '...'}</b></small><small>SSR ${save.pityS}/${TRIEU_HOI.baoHiem.SSR}, UR ${save.pityU}/${TRIEU_HOI.baoHiem.UR}</small></span></button>
    <button class="o" data-tab="quest"><strong>Nhiệm vụ</strong>${thu.length ? `<small class="cothu">${thu.length} thư có quà chờ nhận</small>` : ''}<small>${nhanDuoc(save) ? `Điểm danh hôm nay: ${DIEM_DANH[save.dd.so]} ngọc` : 'Đã điểm danh hôm nay'}</small><small>${xong ? `${xong} nhiệm vụ chờ nhận thưởng` : `Xong ${NHIEM_VU.filter(xongNV).length}/${NHIEM_VU.length} nhiệm vụ`}</small></button>
    <button class="o" data-tab="units"><strong>Nhân vật</strong><small>Có ${Object.keys(save.owned).length}/${UNITS.length}</small><small>${(k => k ? `${k} nhân vật tăng sao được` : 'Chưa ai đủ mảnh tăng sao')(Object.keys(save.owned).filter(id => tangDuoc(save, id)).length)}</small></button></div>${team}`);
}
/* ---------- Triệu hồi ---------- */
let pool = null, dangGoi = false, loiGoi = '', kqCuoi = null, veKq = '';
async function taiPool() { try { pool = await mayChu.pool(); loiGoi = ''; } catch (e) { console.error(e); loiGoi = 'Không lấy được Pool, hãy thử lại'; } if (!battle) lobby(); }
const tiLe1 = b => `${String(+(TRIEU_HOI.tiLe[b] * 100 / pool.hienTai[b].length).toFixed(2)).replace('.', ',')}%`, anhTo = (id, lop = '') => `<img class="${lop}" src="assets/to/${String(id).padStart(2, '0')}.webp" alt="${byId[id].name}" decoding="${lop ? 'sync' : 'async'}">`;
const sanKhau = P => `<div class="san">${P ? anhTo(P.UR[0], 'chinh') : ''}</div>`;      // ảnh tĩnh của UR, js/san-ur.js dựng bản 3D đè lên
const oPool = (id, them = '') => { const u = byId[id]; return `<button class="op ${id in save.owned ? '' : 'chua'}" data-info="${id}" ${them} style="${mau(id)}" aria-label="${u.name}, ${u.rarity}, ${tiLe1(u.rarity)}${id in save.owned ? '' : ', chưa có'}"><span>${ava(id)}${hieu(u.rarity)}${vien(u.rarity)}<i>${tiLe1(u.rarity)}</i></span><b>${u.name}</b></button>`; };
const conLai = (co, b) => { const muc = TRIEU_HOI.baoHiem[b], n = muc - co; return `<div class="pity" style="--k:${co / muc};--c:${RARITY[b].color}"><span>Chắc chắn có <em>${b === 'SSR' ? 'SSR trở lên' : b}</em> ${n > 1 ? `trong <b>${n}</b> lượt tới` : 'ở <b>lượt tới</b>'}</span><i></i></div>`; };
function summonPage() {
  if (!pool && !loiGoi) taiPool(); const P = pool?.hienTai, g = TRIEU_HOI.gia, trong = P && !BAC.some(b => P[b].length), ur = P && byId[P.UR[0]];
  const nut = n => `<button class="goi-nut ${n > 1 ? 'muoi' : ''}" data-pull="${n}" ${!P || trong || dangGoi || save.gems < g[n] ? 'disabled' : ''}><b>${dangGoi ? 'Đang mở...' : `Triệu hồi ${n} lượt`}</b><span>${g[n]} ngọc</span></button>`;
  ve(tab, `<section class="bn" ${ur ? `data-san="${ur.id}"` : ''} style="--c:${ur ? RARITY.UR.color : 'var(--mid)'};--u:${ur ? ur.color : '#8a7ad0'}">
      <header><div><h2>${ur ? ur.name : 'Triệu hồi'}</h2>${ur ? `<p>${hieu('UR')} UR của Pool này</p>` : ''}</div><p class="hen"><span>Pool mới sau</span><b data-dem>${daCoGio() ? dongHo() : '--:--:--'}</b></p></header>
      ${sanKhau(P)}
      <div class="bang">${!P ? (loiGoi ? '' : `<div class="sau6">${'<span class="op cho"><span></span></span>'.repeat(6)}</div>`) : trong ? '<p class="trong">Pool đang trống, hãy quay lại sau.</p>' : `<div class="sau6">${['UR', 'SSR', 'SR'].flatMap(b => P[b]).map(id => oPool(id)).join('')}</div>
        <button class="them" data-pool>Pool còn ${P.R.length} nhân vật R, xem tất cả</button>`}
        <div class="haibh">${conLai(save.pityS, 'SSR')}${conLai(save.pityU, 'UR')}</div>
        ${loiGoi ? `<p class="loi" role="alert">${loiGoi} <button class="ghost" data-tailai>Thử lại</button></p>` : ''}
        <div class="hai">${nut(1)}${nut(10)}</div>${save.gems < g[1] && !loiGoi ? `<p class="du">Còn thiếu ${g[1] - save.gems} ngọc để triệu hồi 1 lượt</p>` : ''}</div>
      <footer><button data-luat>Luật và tỉ lệ</button><button data-lichsu>Lịch sử</button></footer></section>`);
}
function poolDay() {
  const P = pool?.hienTai; if (!P) return; $('#dialog').innerHTML = `<div class="result pd"><h2>Pool lúc này</h2>${ORDER.map(b => `<h3 style="--c:${RARITY[b].color}">${hieu(b)}${b} ${RARITY[b].name}<small>${+(TRIEU_HOI.tiLe[b] * 100).toFixed(1)}%</small></h3><div class="sau6">${P[b].map(id => oPool(id, 'data-tupool')).join('')}</div>`).join('')}<button class="cta" data-close>Đóng</button></div>`; if (!$('#dialog').open) $('#dialog').showModal();
}
function luat() {
  const t = v => +(v * 100).toFixed(1) + '%', B = TRIEU_HOI.baoHiem;
  $('#dialog').innerHTML = `<div class="result luat"><h2>Luật triệu hồi</h2><ul><li>Tỉ lệ: ${ORDER.map(b => `${b} ${t(TRIEU_HOI.tiLe[b])}`).join(', ')}. Các unit cùng phẩm chất trong Pool có cơ hội ngang nhau.</li><li>Pool đổi mỗi ${TRIEU_HOI.chuKy} giờ, mọi người chơi thấy cùng một Pool. Mỗi Pool có ${ORDER.map(b => `${TRIEU_HOI.duLieu.at(-1).so[b]} ${b}`).join(', ')}.</li><li>${B.SSR - 1} lượt liền chưa ra SSR hoặc UR thì lượt thứ ${B.SSR} chắc chắn ra SSR trở lên.</li><li>${B.UR - 1} lượt liền chưa ra UR thì lượt thứ ${B.UR} chắc chắn ra UR.</li><li>Ra SSR chỉ đặt lại bảo hiểm SSR, ra UR đặt lại cả hai. Đổi Pool không làm mất bảo hiểm.</li><li>Unit trùng đổi thành mảnh của chính unit đó (${ORDER.map(b => `${b} ${TRUNG.manh[b]}`).join(', ')}), dùng ở mục Nâng cấp. Đã đủ mảnh cho ${MAX_STAR} sao thì đổi thành ngọc (${ORDER.map(b => `${b} ${TRUNG.ngocDuSao[b]}`).join(', ')}).</li><li>Ngọc chỉ kiếm bằng cách chơi, không có mua bán.</li></ul><button class="cta" data-close>Đóng</button></div>`; $('#dialog').showModal();
}
function lichSu() {
  $('#dialog').innerHTML = `<div class="result"><h2>Lịch sử triệu hồi</h2>${save.ls.length ? `<p>${save.ls.length} lượt gần nhất, mới nhất ở trên</p><ol class="ls">${save.ls.map(([t, id, k, bh]) => `<li style="${mau(id)}"><b>${hieu(byId[id].rarity)}${byId[id].name}</b><span>${['Mới', 'Đổi mảnh', 'Đổi ngọc'][k] || ''}${bh ? ', bảo hiểm' : ''}</span><time>${new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</time></li>`).join('')}</ol>` : '<p>Chưa có lượt triệu hồi nào.</p>'}<button class="cta" data-close>Đóng</button></div>`; $('#dialog').showModal();
}
/* ---------- Nâng cấp: dùng mảnh để tăng sao ---------- */
const pt = v => Math.round(v * 100) + '%';
function upgradePage() {
  const L = Object.keys(save.owned).map(Number).sort((a, b) => tangDuoc(save, b) - tangDuoc(save, a) || ORDER.indexOf(byId[a].rarity) - ORDER.indexOf(byId[b].rarity) || a - b);
  ve(tab, `<div class="bar"><h2>Tăng sao <small>mỗi sao thêm ${pt(TRUNG.moiSao.danh)} sát thương, hỗ trợ và kiếm vàng thêm ${pt(TRUNG.moiSao.hoTro)}</small></h2><button class="cta" data-tanghet ${L.some(id => tangDuoc(save, id)) ? '' : 'disabled'}>Tăng hết</button></div><p class="tip">Triệu hồi trúng nhân vật đã có thì nhận mảnh của nhân vật đó.</p>
    <div class="grid nangcap">${L.map(id => { const g = giaSao(save, id), m = save.manh[id] || 0; return `<div class="unit" style="${mau(id)}">${card(id, `<i>${stars(save.owned[id])}</i>`)}<div class="manh" style="--k:${g ? Math.min(1, m / g) : 1}"><span>${g ? `${m}/${g} mảnh` : 'Đủ sao'}</span></div><button class="cta" data-sao="${id}" ${tangDuoc(save, id) ? '' : 'disabled'}>Tăng sao</button></div>`; }).join('')}</div>`);
}
/* ---------- Tài khoản: chưa đăng nhập thì chỉ thấy cửa vào ---------- */
let kieuCua = 'vao'; const lucLuu = () => { const t = TK.dangVao(); return !t ? '' : t.no ? 'Đang chờ sao lưu' : `Đã sao lưu ${new Date(t.luc).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}`; };
function cua(nhan = '') {
  let c = $('#cua'); if (ADMIN || !TK.bat || TK.dangVao()) { c?.remove(); $('#lobby').inert = false; return; } if ($('#dialog').open) $('#dialog').close(); $('#lobby').inert = true; if (!c) { c = document.createElement('section'); c.id = 'cua'; document.body.append(c); }
  c.innerHTML = cuaHtml(kieuCua === 'tao', $('#tkid')?.value ?? TK.tenNho()); veNen(); ganHoa(coVfx); if (nhan) toast(nhan, 7000);
}
document.addEventListener('input', e => { if (e.target.closest?.('#cuaform')) $('.loicua').textContent = ''; });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'cuaform') return; e.preventDefault(); const moi = kieuCua === 'tao', id = TK.chuanId($('#tkid').value), ma = $('#tkma').value.trim(), L = t => { const dai = t.length > 48; if (dai) toast(t, 6000); $('.loicua').textContent = dai ? 'Chưa vào được' : t; }, n = e.target.querySelector('.cta'); if (n.disabled) return;
  if (!TK.idDung(id)) return L(TK.LOI['id-sai']); if (!TK.maDung(ma)) return L(TK.LOI['ma-sai-dang']); if (moi && $('#tkma2').value.trim() !== ma) return L('Hai mật khẩu chưa giống nhau'); L(''); const nho = moi || $('#tknho').checked, truoc = TK.dangKhoa(), lanh = !loiNhan && coBan, moiTinh = moi && truoc ? fresh() : save; n.disabled = true; const chu = n.firstElementChild; chu.textContent = 'Đang kết nối...';
  const r = moi ? await TK.tao(id, ma, moiTinh, save, lanh) : await TK.vao(id, ma, save, lanh); if (r.loi) { n.disabled = false; chu.textContent = moi ? 'Tạo tài khoản' : 'Đăng nhập'; return L(r.loi); }
  TK.datNho(nho, id); if (moi || truoc !== id) dropMatch(); save = r.save || moiTinh; if (!save.name) save.name = id.slice(0, 14); sangNgay(save); store(); setMuted(save.muted); cua(); layThu(); toast(`Chào ${save.name}`); choAi(id); lobby(); moAvatar(id); guiTran();
});
// bật tắt hiệu ứng chiêu: nhớ riêng từng máy, vì máy này yếu chưa chắc máy kia yếu
const KHOA_VFX = 'tinh-linh-thu-thanh-vfx'; let coVfx = true; try { coVfx = localStorage.getItem(KHOA_VFX) !== '0'; } catch { /* máy không cho lưu */ }
function doiVfx() { coVfx = !coVfx; try { localStorage.setItem(KHOA_VFX, coVfx ? '1' : '0'); } catch { /* máy không cho lưu */ } battle?.datVfx(coVfx); ganHoa(coVfx); if (battle) hud(); toast(coVfx ? 'Đã bật hiệu ứng chiêu' : 'Đã tắt hiệu ứng chiêu, chỉ còn thấy quái mất máu'); }
const nut3D = () => DT ? `<button class="ghost" data-sanh3d>${co3D() ? 'Tắt' : 'Bật'} 3D ở sảnh</button>` : '';
const nutVfx = () => `<button class="ghost" data-vfx>${coVfx ? 'Tắt' : 'Bật'} hiệu ứng chiêu</button>`;
const ghiCai = () => ADMIN ? '' : TK.bat ? `Lần đầu mở từ biểu tượng, bạn đăng nhập lại${TK.dangVao() ? ` bằng ID <b>${esc(TK.dangVao().id)}</b>` : ''} là có đủ tiến trình.` : 'Bản mở từ biểu tượng lưu riêng, nên hãy vào Cài đặt, bấm Sao lưu tiến trình trước.';
const moHop = () => { const d = $('#dialog'); if (d.open && !d.matches(':modal')) d.close(); if (!d.open) d.showModal(); };
function caiDat() {
  $('#dialog').innerHTML = `<div class="result back caidat"><h2 tabindex="-1" autofocus>Cài đặt</h2><label>Tên của bạn<input id="tenmoi" maxlength="14" autocomplete="nickname" value="${esc(save.name)}" placeholder="Ví dụ: Tín"></label><div class="row"><button class="ghost" id="mute">${save.muted ? 'Bật tiếng' : 'Tắt tiếng'}</button>${nutVfx()}${nut3D()}${canCai() ? '<button class="ghost" data-toanman>Chơi toàn màn hình</button>' : ''}${coDS && !ADMIN ? `<button class="ghost" data-khongmoi>${save.khongMoi ? 'Bật lời mời từ server' : 'Tắt lời mời từ server'}</button>` : ''}${TK.bat || ADMIN ? '' : '<button class="ghost" id="backup">Sao lưu tiến trình</button>'}</div>${TK.dangVao() && !ADMIN ? `<div class="tkcd"><p>ID <b>${TK.dangVao().id}</b><small id="tkluc">${lucLuu()}</small></p><button class="ghost" data-dangxuat>Đăng xuất</button></div>` : ''}<button class="cta" data-luuten>Xong</button></div>`; moHop();
}
/* ---------- Phòng chơi chung: chọn màn trước, mọi người sẵn sàng rồi mới vào trận. Đã vào trận thì phòng khóa ---------- */
const tenMan = m => m ? makeStage(m.w, m.n).title : 'Chưa chọn màn', moDuoc = m => m.n === 'inf' ? worldOpen(m.w) : open(m.w, m.n), MAU_PHONG = [1, 1.75, 2.5];
const manToi = () => { for (let w = 0; w < WORLDS.length; w++) if (worldOpen(w)) for (let n = 0; n < STAGE_COUNT; n++) if (open(w, n) && !starOf(w, n)) return { w, n }; return { w: 0, n: 0 }; };      // màn tiếp theo cần thắng
const trumCua = m => m.n === 'inf' ? 'Cứ 10 đợt có trùm' : (F => F[m.n === 9 ? 'boss' : 'trumPhu'] && (m.n === 9 || m.n === 4) ? `Trùm: ${F[m.n === 9 ? 'boss' : 'trumPhu'].name}` : '')(WORLDS[m.w].foes);
function theMan(m) {      // thẻ cho biết đang nói tới màn nào
  const S = makeStage(m.w, m.n), sao = m.n === 'inf' ? 0 : starOf(m.w, m.n), T = trumCua(m);
  return `<div class="theman" style="--anh:url(assets/worlds/${WORLDS[m.w].theme}.webp)"><small>World ${m.w + 1}, ${WORLDS[m.w].full}</small><strong>${S.title}</strong><span>${m.n === 'inf' ? 'Đánh tới khi thua' : `${S.waves} đợt`}${T ? `. ${T}` : ''}${sao ? `. Bạn đã được ${sao} sao` : ''}</span></div>`;
}
let phongMo = null, congKhai = true, dangGhep = false;
function hoiMan(w, n) {      // bấm vào một màn: xem màn rồi chọn chơi một mình hay mở phòng
  if (ADMIN) return start(w, n); if (net) { if (!net.host) return toast('Chủ phòng sẽ chọn màn'); net.chon(w, n); tab = 'room'; return lobby(); } const m = { w, n };
  $('#dialog').innerHTML = `<div class="result back chonman">${theMan(m)}<div class="row"><button class="cta hot" data-motminh="${w},${n}">Chơi một mình</button><button class="cta" data-mophong="${w},${n}">Mở phòng</button></div><button class="ghost" data-close>Đóng</button></div>`; $('#dialog').showModal();
}
const nutCK = v => `<div class="kieu" role="group" aria-label="Kiểu phòng"><button data-ck="1" aria-pressed="${v}">Công khai</button><button data-ck="0" aria-pressed="${!v}">Riêng tư</button></div><p class="nhophong">${v ? 'Ai cũng thấy phòng này trong danh sách và vào được.' : 'Chỉ người có mã hoặc link mới vào được.'}</p>`;
const nutCho = () => `<div class="kieu ba" role="group" aria-label="Số người tối đa">${[1, 2, 3].map(v => `<button data-cho="${v}" aria-pressed="${net.toiDa === v}" ${v < net.list.length ? 'disabled' : ''}>${v} người</button>`).join('')}</div>`;
const dsMo = () => { if (!coDS) return ''; const L = phongMo; return !L ? '<p class="nhophong">Đang tìm phòng...</p>' : !L.length ? '<p class="nhophong">Chưa có phòng nào đang chờ. Bạn mở phòng công khai thì người khác sẽ thấy.</p>' : `<ul class="dsphong">${L.map(p => { const ok = moDuoc(p); return `<li style="--anh:url(assets/worlds/${WORLDS[p.w].theme}.webp)"><i></i><div><b>${tenMan(p)}</b><small>Phòng của ${esc(p.ten)}, ${p.so}/${p.toi} người${ok ? '' : '. Bạn chưa mở màn này'}</small></div><button class="cta" data-vaophong="${p.ma}" ${ok && !joining ? '' : 'disabled'}>Vào</button></li>`; }).join('')}</ul>`; };
async function taiPhong() { if (!coDS || net || battle || tab !== 'room' || document.hidden) return; const L = await dsPhong(); if (net || battle || tab !== 'room') return; phongMo = L ? L.sort((a, b) => moDuoc(b) - moDuoc(a) || b.so - a.so) : phongMo || []; const o = $('#dsmo'), h = dsMo(); if (o && o.dataset.h !== h) { o.innerHTML = h; o.dataset.h = h; } }
const giuPhong = () => baoPhong(net?.host && net.ck && !net.playing && !battle && net.man && !net.fixing ? { ma: net.code, ten: save.name || 'Bạn', w: net.man.w, n: net.man.n, so: net.list.length, toi: net.toiDa } : null);
setInterval(() => { giuPhong(); }, 2000); setInterval(taiPhong, 5000); addEventListener('pagehide', () => baoPhong(null));
async function moPhong(w, n) { $('#dialog').close(); if (!await connect()) return; net.ck = congKhai; net.chon(w, n); tab = 'room'; lobby(); scrollTo(0, 0); $('#page').scrollTop = 0; }
async function ghepNhanh() {
  if (dangGhep || joining || net) return; if (ADMIN) return toast('Chế độ thử không chơi chung được'); dangGhep = true; lobby(); const L = (await dsPhong() || []).filter(moDuoc).sort((a, b) => b.so - a.so || Math.random() - .5);
  for (const p of L.slice(0, 3)) if (!net && await connect(p.ma, true)) { dangGhep = false; return lobby(); }
  dangGhep = false; const m = manToi(); congKhai = true; await moPhong(m.w, m.n); if (net) toast('Chưa có phòng nào hợp. Đã mở phòng mới, chờ người khác vào nhé', 4500);
}
/* Mời toàn server: ai đang ở sảnh thì thấy thẻ mời, bấm Đồng ý là vào phòng. Mỗi người 3 phút mời được một lần, máy chủ kiểm */
let moiLai = 0, theMoi = null; const daMoi = new Set(), dongHo2 = ms => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const chuMoi = () => { const c = moiLai - Date.now(); return !net?.ck ? { tat: 1, chu: 'Phòng riêng tư không mời toàn server được' } : net.list.length >= net.toiDa ? { tat: 1, chu: 'Phòng đã đủ người' } : c > 0 ? { tat: 1, chu: `Mời lại toàn server sau ${dongHo2(c)}` } : { tat: 0, chu: 'Mời toàn server' }; };
async function moiTatCa() {
  if (!net?.host || chuMoi().tat) return; const x = net; moiLai = Date.now() + 5000; veNutMoi(); await giuPhong(); let r = await moiServer(x.code); if (r.con) moiLai = Date.now() + r.con * 1000; else moiLai = 0;
  toast(r.ok ? 'Đã mời toàn server, chờ người đồng ý nhé' : r.loi === 'cho' ? `Bạn vừa mời rồi, chờ ${dongHo2(r.con * 1000)} nữa` : 'Chưa gửi được lời mời, hãy thử lại', 3500); veNutMoi();
}
const veNutMoi = () => { const b = $('[data-moisv]'); if (!b) return; const c = chuMoi(); if (b.textContent !== c.chu) b.textContent = c.chu; b.disabled = !!c.tat; };
const nhanMoi = () => !$('#taoava') && !ADMIN && coDS && !battle && !net && !joining && !dangGoi && !document.hidden && !$('#cua') && !$('#baotri') && !$('#dialog').open;
const boMoi = () => { theMoi = null; $('#themoi')?.remove(); };
async function xemMoi() {
  if (theMoi || !nhanMoi() || save.khongMoi) return; const L = (await loiMoi()).filter(p => !daMoi.has(`${p.ma}${p.moi}`) && moDuoc(p)); if (!L.length || theMoi || !nhanMoi()) return;
  const p = theMoi = { ...L[0], het: Date.now() + 20e3 }; daMoi.add(`${p.ma}${p.moi}`); const o = document.createElement('section'); o.id = 'themoi'; o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-label', 'Lời mời chơi chung'); o.style.setProperty('--anh', `url(assets/worlds/${WORLDS[p.w].theme}.webp)`);
  o.innerHTML = `<i></i><div><b>${esc(p.ten)} cần người giúp</b><p>${tenMan(p)}</p><small>${p.so}/${p.toi} người</small></div><div class="row"><button class="cta" data-dongy>Đồng ý</button><button class="ghost" data-tuchoi>Từ chối</button></div><s></s>`; document.body.append(o); sfx('coin');
}
setInterval(() => { veNutMoi(); if (theMoi && (Date.now() > theMoi.het || !nhanMoi())) boMoi(); }, 500); setInterval(xemMoi, 1e4);
let manDaXem = ''; function xetMan() {      // khách: chủ phòng đổi màn thì phải sẵn sàng lại, màn chưa mở thì không vào được
  if (!net || net.host || !net.man || !net.who(net.pid)) return; const k = `${net.code}${net.man.w}-${net.man.n}`; if (k === manDaXem) return; const cu = manDaXem; manDaXem = k; if (cu.startsWith(net.code) && !battle) toast(`Chủ phòng đổi sang ${tenMan(net.man)}`, 3500); if (!moDuoc(net.man)) net.sanSang(-1);
}
function roomPage(again) {
  if (!net) { ve(tab, `${again}<div class="haiphong"><section class="chapter lounge"><div class="bar"><h2>Phòng đang mở</h2><button class="cta hot" data-ghep ${joining || dangGhep ? 'disabled' : ''}>${dangGhep ? 'Đang tìm...' : 'Ghép nhanh'}</button></div><div id="dsmo">${dsMo()}</div></section>
    <section class="chapter lounge"><h2>Chơi với bạn bè</h2><label>Tên của bạn<input id="nick" maxlength="14" autocomplete="nickname" value="${esc(save.name)}" placeholder="Ví dụ: Tín"></label>
      <form id="joinform"><h3>Vào bằng mã phòng</h3><div class="row"><input id="codein" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${codeIn}" placeholder="Mã 5 ký tự" aria-label="Mã phòng"><button class="cta" ${joining ? 'disabled' : ''}>${joining ? 'Đang nối...' : 'Vào'}</button></div></form>
      <h3>Mở phòng mới</h3><button class="cta" data-tab="battle">Chọn màn để mở phòng</button><p class="nhophong">Tối đa ${MAX_PLAYERS} người. Mỗi người dùng đội hình và vàng riêng. Chỉ vô tận mới trâu thêm theo số người.</p></section></div>`); if (!phongMo) taiPhong(); return; }
  const toi = net.who(net.pid), cho = net.chuaXong, dong = net.online, m = net.man;
  const tt = q => !q.on ? 'Mất kết nối' : q.pid === chuPhong() ? 'Chủ phòng' : q.ss === 1 ? '<em class="xong">Sẵn sàng</em>' : q.ss === -1 ? '<em class="loi">Chưa mở màn này</em>' : 'Chưa sẵn sàng';
  ve(tab, `<div class="haiphong"><section class="chapter lounge">${m ? theMan(m) : '<p>Chờ chủ phòng chọn màn.</p>'}${net.host ? '<button class="ghost" data-tab="battle">Đổi màn</button>' : ''}
      <ul class="people">${net.list.map(q => `<li class="${q.on ? '' : 'off'}"><i class="mata" style="--c:${COLORS[q.color | 0]}">${matAvatar(q.av)}</i><b>${esc(q.name)}${q.pid === net.pid ? ' <small>Bạn</small>' : ''}</b><span>${tt(q)}</span>${net.host && q.pid !== net.pid ? `<button class="ghost" data-moira="${esc(q.pid)}">Mời ra</button>` : ''}</li>`).join('')}${Array.from({ length: Math.max(0, net.toiDa - net.list.length) }, () => '<li class="off"><i></i><b>Còn trống</b></li>').join('')}</ul>
      ${dong > 1 && m?.n === 'inf' ? `<p class="nhophong">${dong} người cùng chơi: quái trâu ${Math.round(MAU_PHONG[dong - 1] * 100)}%.</p>` : ''}
      ${net.host ? `<button class="cta hot to" data-batdau ${cho.length ? 'disabled' : ''}>${cho.length ? `Chờ ${cho.map(q => esc(q.name)).join(', ')} sẵn sàng` : dong > 1 ? 'Bắt đầu' : 'Bắt đầu một mình'}</button>` : toi?.ss === -1 ? '<p class="nhophong loi">Bạn chưa mở tới màn này nên chưa vào chung được. Nhờ chủ phòng đổi màn khác nhé.</p>' : `<button class="cta ${toi?.ss === 1 ? '' : 'hot'} to" data-sansang="${toi?.ss === 1 ? 0 : 1}">${toi?.ss === 1 ? 'Đã sẵn sàng, bấm để hủy' : 'Sẵn sàng'}</button>`}</section>
    <section class="chapter lounge"><h2>Mời bạn bè</h2><div class="code">${net.code}</div><button class="cta" data-invite>Gửi link mời</button>${net.host && coDS ? `<button class="cta hot" data-moisv ${chuMoi().tat ? 'disabled' : ''}>${chuMoi().chu}</button>` : ''}${net.host ? `${nutCho()}${nutCK(net.ck)}` : `<p class="nhophong">Phòng ${net.ck ? 'công khai' : 'riêng tư'}.</p>`}<p class="nhophong">Vào trận rồi thì không ai vào thêm được. Rớt mạng coi như rời trận, những người còn lại chơi tiếp.</p><button class="ghost" data-leave>Rời phòng</button></section></div>${doiHinh()}`);
}
const chuPhong = () => net?.host ? net.pid : net?.chu || '';
/* ---------- Quà ngày ---------- */
const xongNV = q => save.ngay.nv[q.ma] >= q.can, coQua = () => thu.length > 0 || nhanDuoc(save) || NHIEM_VU.some(q => xongNV(q) && !save.ngay.nhan[q.ma]);
/* Hộp thư: quà do người quản trị gửi, xem js/tai-khoan.js và may-chu/supabase.sql */
let thu = [], dangNhan = false, lucThu = 0; const tenQua = q => [q.ngoc ? `${q.ngoc} ngọc` : '', ...Object.entries(q.unit || {}).filter(([i]) => byId[i]).map(([i, n]) => `${byId[i].name}${n > 1 ? ` x${n}` : ''}`), ...Object.entries(q.manh || {}).filter(([i]) => byId[i]).map(([i, n]) => `${n} mảnh ${byId[i].name}`)].filter(Boolean);
async function layThu() { if (ADMIN || !TK.dangVao()) return; lucThu = Date.now(); const r = await TK.thu(); if (!r.ok) return; thu = r.ds.filter(q => !save.thu.includes(q.so)); veThu(); }
function veThu() { if (battle) return; $('#qua').hidden = !coQua(); if (!dangGoi && (tab === 'quest' || tab === 'home')) lobby(); }
const hopThu = () => !TK.bat || ADMIN ? '' : `<section class="chapter daily hopthu"><div class="bar"><h2>Hộp thư</h2><p>${thu.length ? `${thu.length} thư có quà` : 'Chưa có thư mới'}</p></div>${thu.length ? `<ul class="tasks">${thu.map(q => `<li><div><b>${esc(q.tieu_de)}</b>${q.noi_dung ? `<p>${esc(q.noi_dung)}</p>` : ''}<small>${tenQua(q.qua).join(', ')}. Hạn nhận ${new Date(q.het).toLocaleDateString('vi-VN')}</small></div><button class="cta" data-thu="${q.so}" ${dangNhan ? 'disabled' : ''}>Nhận</button></li>`).join('')}</ul>` : ''}</section>`;
async function nhanThu(so) {
  if (dangNhan) return; dangNhan = true; lobby(); const r = await TK.thu(); dangNhan = false; if (!r.ok) { lobby(); return toast('Chưa kết nối được, hãy thử lại'); }      // hỏi lại máy chủ để chắc thư chưa bị thu hồi
  thu = r.ds.filter(q => !save.thu.includes(q.so)); const t = thu.find(q => q.so === so); if (!t || battle) { lobby(); return battle || toast('Thư này không còn hiệu lực'); }
  const q = t.qua, the = []; save.gems += q.ngoc || 0; for (const i in q.manh) if (byId[i]) { save.manh[i] = (save.manh[i] || 0) + q.manh[i]; the.push([byId[i], `+${q.manh[i]} mảnh`]); }
  for (const i in q.unit) if (byId[i]) for (let k = 0; k < q.unit[i]; k++) { if (i in save.owned) the.push([byId[i], nhanTrung(save, +i).chu]); else { save.owned[i] = 0; if (save.team.length < TEAM) save.team.push(+i); the.push([byId[i], 'Nhân vật mới']); } }
  save.thu.push(so); thu = thu.filter(x => x.so !== so); store(); TK.gui(); net?.refresh(meCard()); sfx('pull'); lobby();
  $('#dialog').innerHTML = `<div class="result"><h2>${esc(t.tieu_de)}</h2>${q.ngoc ? `<p class="gain">+${q.ngoc} ngọc</p>` : ''}${the.length ? `<div class="grid">${the.map(([u, x], i) => `<div class="unit reveal" style="--c:${RARITY[u.rarity].color};--i:${Math.min(i, 9)}">${card(u.id, `<i>${x}</i>`)}</div>`).join('')}</div>` : ''}<button class="cta" data-close>Xong</button></div>`; if (!$('#dialog').open) $('#dialog').showModal();
}
function dailyPage() {
  const duoc = nhanDuoc(save), so = save.dd.so, cay = Math.max(0, GEM.cayMoiNgay - save.ngay.cay);
  ve(tab, `${hopThu()}<section class="chapter daily"><div class="bar"><h2>Điểm danh 7 ngày</h2><p>${duoc ? `Hôm nay nhận quà ngày ${so + 1}` : `Đã nhận hôm nay, ngày mai nhận tiếp ô ${so + 1}`}</p></div>
      <div class="days">${DIEM_DANH.map((g, i) => `<button ${duoc && i === so ? 'data-diemdanh' : 'disabled'} class="${i < so || !duoc && so === 0 && save.dd.cuoi === homNay() ? 'xong' : i === so && duoc ? 'nay' : ''} ${i === 6 ? 'to' : ''}"><small>Ngày ${i + 1}</small><b>${g}</b><i>${i < so || !duoc && so === 0 && save.dd.cuoi === homNay() ? 'Đã nhận' : i === so && duoc ? 'Nhận' : 'ngọc'}</i></button>`).join('')}</div><p class="note">Mỗi ngày nhận một lần, sang ngày mới lúc 0 giờ. Nghỉ vài hôm không mất tiến độ.</p></section>
    <section class="chapter daily"><div class="bar"><h2>Nhiệm vụ hôm nay</h2><p>Tổng ${NHIEM_VU.reduce((a, q) => a + q.gem, 0)} ngọc</p></div><ul class="tasks">${NHIEM_VU.map(q => { const c = Math.min(q.can, save.ngay.nv[q.ma]), x = c >= q.can, n = save.ngay.nhan[q.ma]; return `<li class="${n ? 'xong' : ''}"><div><b>${q.ten}</b><i style="--k:${c / q.can}"></i><small>${c}/${q.can}</small></div><button class="cta" data-nhan="${q.ma}" ${x && !n ? '' : 'disabled'}>${n ? 'Đã nhận' : `${q.gem} ngọc`}</button></li>`; }).join('')}</ul></section>
    <section class="chapter daily"><h2>Cày lại màn cũ</h2><p>Hôm nay còn <b>${cay}/${GEM.cayMoiNgay}</b> trận thắng lại có ngọc (${GEM.cay[0]} ngọc ở World 1, ${GEM.cay[1]} ngọc từ World 2). Hết lượt vẫn có kinh nghiệm.</p></section>`);
}
const viec = (ma, n = 1) => { sangNgay(save); save.ngay.nv[ma] = (save.ngay.nv[ma] || 0) + n; };
// quà theo mốc: Cung Thủ trước màn 1-4, một SR chưa có khi qua World 1. Người chơi cũ đã qua mốc thì nhận khi vào sảnh
function quaMoc() {
  const q = []; if (starOf(0, 2) && !(24 in save.owned)) { save.owned[24] = 0; q.push([byId[24], 'Đánh được quái bay']); }
  if (starOf(0, 9) && !save.quaSR) { save.quaSR = 1; const L = UNITS.filter(u => u.rarity === 'SR' && !(u.id in save.owned)); if (L.length) { const u = L[Math.floor(Math.random() * L.length)]; save.owned[u.id] = 0; q.push([u, 'Quà qua World 1']); } else { save.gems += GEM.buSR; toast(`Bạn đã có đủ SR, quà World 1 đổi thành ${GEM.buSR} ngọc`); } }
  if (!q.length) return; for (const [u] of q) if (save.team.length < TEAM) save.team.push(u.id); store(); net?.refresh(meCard()); sfx('pull');
  $('#dialog').innerHTML = `<div class="result"><h2>Quà tặng</h2><div class="grid">${q.map(([u, t], i) => `<div class="unit reveal" style="--c:${RARITY[u.rarity].color};--i:${i}">${card(u.id, `<i>${t}</i>`)}</div>`).join('')}</div><button class="cta" data-close>Nhận</button></div>`; if (!$('#dialog').open) $('#dialog').showModal();
}
function backup() {
  const code = maSaoLuu(save);
  $('#dialog').innerHTML = `<div class="result back"><h2>Sao lưu tiến trình</h2><p>Game tự lưu trong trình duyệt này. Muốn chuyển sang máy khác, hoặc sợ mất khi xóa dữ liệu trình duyệt, hãy giữ mã dưới đây.</p><textarea id="bk" readonly rows="4">${code}</textarea><button class="cta" data-copybk>Chép mã</button><p>Có mã từ máy khác? Dán vào đây. Tiến trình trên máy này sẽ bị thay thế.</p><textarea id="bkin" rows="3" aria-label="Mã sao lưu"></textarea><div class="row"><button class="ghost" data-loadbk>Nạp mã</button><button class="ghost" data-close>Đóng</button></div></div>`; if (!$('#dialog').open) $('#dialog').showModal();
}
function restore(text) {
  const [n, loi] = docMa(text, save); if (!n) return toast(loi || 'Mã không đúng, hãy chép lại đủ cả mã');
  save = n; sangNgay(save); store(); setMuted(save.muted); $('#dialog').close(); lobby(); toast('Đã nạp tiến trình');
}
// hình kỹ năng trong assets/chieu: d<id> đánh thường, <id> Ultimate, n<id> nội tại hoặc hỗ trợ; hai người đi cặp dùng chung hình nội tại
const hinhKn = ma => `assets/chieu/${ma}.webp`, maNoi = id => `n${KET_HOP[id] ? Math.min(id, KET_HOP[id].voi) : id}`;
function info(id) {                 // chi tiết nhân vật: chỉ số, kỹ năng, nâng sao
  const u = byId[id], co = id in save.owned, d = $('#dialog'), sao = save.owned[id] || 0, g = co ? giaSao(save, id) : 0, m = save.manh[id] || 0, len = co && tangDuoc(save, id), trong = save.team.includes(id), [ten, don, chieu, nam] = MO_TA[id], K = KET_HOP[id], A = chiSo(u, sao), B = len ? chiSo(u, sao + 1) : A;
  const o = (hinh, t, phu, chu, them) => `<div class="kn"><img src="${hinhKn(hinh)}" alt="" draggable="false"><b>${t}</b><small>${phu}</small><p>${chu}</p>${them ? `<p class="nam"><em>Cấp 5</em>${them}</p>` : ''}</div>`;
  d.innerHTML = `<div class="ct" style="${mau(id)}"><div class="ctdau"><h2 tabindex="-1" autofocus>${u.name}</h2><button class="ghost" data-step="-1" aria-label="Nhân vật trước">‹</button><button class="ghost" data-step="1" aria-label="Nhân vật sau">›</button><button class="ghost" data-close aria-label="Đóng">×</button></div><div class="ctcuon">
    <header><div class="anhct">${anhTo(id)}</div><div><p class="rar">${hieu(u.rarity)}${u.rarity} ${RARITY[u.rarity].name}${co ? `<span class="saoto" aria-label="${sao} trên ${MAX_STAR} sao">${stars(sao)}</span>` : '<span class="nhan"><i class="ko">Chưa có</i></span>'}</p>${nhanHang(u)}</div></header>
    <h4>Chỉ số cấp 1</h4><dl>${A.map(([t, v], i) => `<div><dt>${t}</dt><dd>${v}${B[i][1] !== v ? `<ins>${B[i][1]}</ins>` : ''}</dd></div>`).join('')}</dl>
    <p class="dung">${[`Giá đặt ${u.cost} vàng`, { dat: 'đặt dưới đất', buc: 'đặt trên bục', ca: 'đặt dưới đất hoặc trên bục' }[u.dung]].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase())}.</p>
    <h4>Kỹ năng</h4>${o(u.dmg ? `d${id}` : maNoi(id), ten, u.dmg ? 'Đánh thường' : 'Hỗ trợ', don)}${chieu ? o(id, ULT[id].name, `Tuyệt chiêu, hồi ${ULT[id].cd} giây`, chieu, nam) : ''}${K ? o(maNoi(id), K.ten, `Nội tại cùng ${byId[K.voi].name}, cả hai từ cấp 4`, NOI_TAI[id]) : ''}
    </div>${co ? `<div class="nut"><button class="cta ${trong ? 'bo' : ''}" data-team="${id}">${trong ? 'Bỏ khỏi đội' : 'Vào đội'}</button><button class="cta sao" data-sao="${id}" ${len ? '' : 'disabled'}>Tăng sao<small>${g ? `${m}/${g} mảnh` : 'Đủ sao'}</small></button></div>` : ''}</div>`;
  d.dataset.unit = id; if (!d.open) d.showModal(); d.scrollTo(0, 0); $('.ctcuon')?.scrollTo(0, 0);
}
const step = n => { let l = shown(); if (!l.some(u => u.id === +$('#dialog').dataset.unit)) l = UNITS; const i = l.findIndex(u => u.id === +$('#dialog').dataset.unit); info(l[(i + n + l.length) % l.length].id); };
const shown = () => tab === 'units' ? dsNV() : UNITS.filter(u => u.id in save.owned);
async function pull(n) {
  if (dangGoi) return; if (save.gems < TRIEU_HOI.gia[n]) return toast('Không đủ ngọc'); dangGoi = true; loiGoi = ''; document.querySelectorAll('.kq [data-pull]').forEach(b => { b.disabled = true; }); lobby();
  try {
    const { s, kq } = await mayChu.trieuHoi(n, { doc: () => save, ghi }); save = s; let moiTrongDoi = false; for (const q of kq) if (q.moi && save.team.length < TEAM) { save.team.push(q.id); moiTrongDoi = true; } if (moiTrongDoi) store();
    net?.refresh(meCard()); kqCuoi = kq; dangGoi = false; lobby(); hienKq(true);
  } catch (e) { console.error(e); dangGoi = false; loiGoi = `${e.message || 'Triệu hồi thất bại'}. Ngọc chưa bị trừ.`; sfx('no'); if ($('#dialog .kq')) $('#dialog').close(); lobby(); }
}
let luotKq = 0, buoc = null;       // luotKq: số thứ tự lần mở, để hoạt cảnh cũ tự dừng. buoc: gọi thì đi tiếp ngay, không chờ hết giờ
const cho = ms => new Promise(r => { const t = setTimeout(r, ms); buoc = () => { clearTimeout(t); r(); }; });
function hienKq(dien) {            // cổng mở, thẻ úp hiện ra rồi lật lần lượt, gặp SSR hoặc UR thì dừng lại cho nhân vật ra mắt
  const kq = kqCuoi, n = kq.length, cao = ORDER.find(b => kq.some(q => q.bac === b)), tong = k => kq.reduce((a, q) => a + (q.trung?.kieu === k ? q.trung.so : 0), 0), moi = kq.filter(q => q.moi).length, d = $('#dialog'), id = ++luotKq; dien = dien && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  d.innerHTML = `<div class="kq ${dien ? 'dien' : ''}" style="--c:${RARITY[cao].color}"><div class="kq-giua"><h2>Kết quả triệu hồi</h2><div class="ban"><div class="${n > 1 ? 'muoi' : 'mot'}">${kq.map((q, i) => `<button class="the b-${q.bac}" data-info="${q.id}" data-kq style="${mau(q.id)};--i:${i}" aria-label="${byId[q.id].name}, ${q.bac}, ${q.moi ? 'mới' : q.trung.chu}"><span class="lat"><span class="lung"></span><span class="ngua">${ava(q.id)}${hieu(q.bac)}<i>${stars(save.owned[q.id] || 0)}</i>${vien(q.bac)}</span></span>${q.moi ? '<em class="moi">Mới</em>' : `<em>${q.trung.chu}</em>`}<b>${byId[q.id].name}</b></button>`).join('')}</div>
    <dl><div><dt>Nhân vật mới</dt><dd>${moi}</dd></div>${tong('manh') ? `<div><dt>Mảnh nhận được</dt><dd>+${tong('manh')}</dd></div>` : ''}${tong('ngoc') ? `<div><dt>Đổi ra ngọc</dt><dd>+${tong('ngoc')}</dd></div>` : ''}<div><dt>Ngọc còn lại</dt><dd>${save.gems}</dd></div></dl></div>
    <div class="kq-nut"><button class="ghost" data-close>Xong</button><button class="goi-nut ${n > 1 ? 'muoi' : ''}" data-pull="${n}" ${save.gems < TRIEU_HOI.gia[n] ? 'disabled' : ''}><b>Thêm ${n} lượt</b><span>${TRIEU_HOI.gia[n]} ngọc</span></button></div></div>
    <div class="cong" aria-hidden="true"><i></i><i></i><i></i><b></b></div><div class="ramat"></div><button class="ghost boqua" data-boqua>Bỏ qua</button></div>`;
  if (!d.open) d.showModal(); if (dien) dienKq(d.firstChild, kq, cao, id);
}
async function dienKq(g, kq, cao, id) {
  const con = () => id === luotKq && g.isConnected && g.classList.contains('dien'), the = [...g.querySelectorAll('.the')], R = g.querySelector('.ramat'), dau = q => q.bac === 'UR' || q.bac === 'SSR' || kq.length === 1;
  for (const q of kq) if (dau(q)) new Image().src = `assets/to/${String(q.id).padStart(2, '0')}.webp`;
  sfx('pull'); await cho({ R: 1000, SR: 1200, SSR: 1600, UR: 2000 }[cao]); if (!con()) return; g.classList.add('vao'); await cho(kq.length * 45 + 420);
  for (const [i, q] of kq.entries()) {
    if (!con()) return;
    if (dau(q)) {
      const u = byId[q.id]; R.style.cssText = `${mau(q.id)};--u:${u.color}`; R.innerHTML = `<div class="tia"></div>${anhTo(q.id)}<div class="ten"><p>${hieu(q.bac)}${q.bac} ${RARITY[q.bac].name}</p><h3>${u.name}</h3><p>${q.moi ? 'Nhân vật mới' : `Đã có, ${q.trung.chu}`}${q.baoHiem ? ', nhờ bảo hiểm' : ''}</p></div><small>Chạm để tiếp tục</small>`;
      const a = R.querySelector('img'); await Promise.race([a.decode?.().catch(() => 0), new Promise(r => setTimeout(r, 1200))]); if (!con()) return;
      R.classList.add('on'); sfx(q.bac === 'UR' || q.bac === 'SSR' ? 'win' : 'pull'); await cho(q.bac === 'UR' ? 4200 : 3200); R.classList.remove('on'); if (!con()) return;
    }
    the[i].classList.add('mo'); await cho(dau(q) ? 380 : 170);
  }
  await cho(300); if (con()) g.classList.remove('dien', 'vao');
}
$('#dialog').addEventListener('click', e => { if (!e.target.closest('button') && $('#dialog .kq.dien.vao')) buoc?.(); });
// đồng hồ đổi Pool: hết giờ thì tự lấy Pool mới, không tải lại trang
setInterval(() => { if (battle || !daCoGio()) return; const t = dongHo(); document.querySelectorAll('[data-dem]').forEach(e => { if (e.textContent !== t) e.textContent = t; }); if (pool && khung(gio()) !== pool.hienTai.khung) { pool = rotation(gio()); lobby(); toast('Pool triệu hồi đã đổi'); } }, 500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) layGio(); }); layGio().then(() => { if (!battle && tab === 'home') lobby(); });
// tab khác của cùng máy vừa lưu thì lấy theo, để không ghi đè lên nhau
addEventListener('storage', e => { if (ADMIN || e.key !== 'tinh-linh-thu-thanh-v2' || battle || dangGoi) return; if (TK.bat && !TK.dangVao() && !TK.dangKhoa()) return; save = doc()[0]; lobby(); });

/* ---------- Trận đấu ---------- */
const paidOut = () => save.last.includes(matchId), nid = () => Math.random().toString(36).slice(2, 12), meCard = () => ({ name: save.name || 'Bạn', stars: save.owned, av: boDo() });
function start(w, n) {
  if (khoaBT()) return battle ? quit() : lobby();
  if (!save.team.length) return toast('Hãy thêm nhân vật vào đội trước'); khoaNgang();
  if (net && !net.host) return toast('Chủ phòng sẽ chọn màn');
  if (net && !net.playing && !battle && net.chuaXong.length) return toast('Còn người chưa sẵn sàng');
  if (net) net.start(w, n, nid()); enter(w, n, net ? net.playing.id : nid()); if (net && battle) { for (const m of net.list) battle.sim.join(m.pid, m.stars); battle.sim.heads = net.online; net.announce(); }
}
function enter(w, n, id, saved) { tatSan(); boSan();
  if (battle) { battle.destroy(); battle = null; } stage = makeStage(w, n); auto = false; matchId = id; soNguoi = net ? net.list.length : 1;
  document.body.className = 'battle'; $('#dialog').close(); $('#stageName').textContent = stage.title; $('#panel').hidden = true;
  const old = $('#c'), c = old.cloneNode(); old.replaceWith(c), $('#game').classList.toggle('online', !!net);
  try { battle = new Battle(c, $('#fx'), stage, save.owned, { toast, change: hud, over, team: save.team, pad: $('#pad'), ult: cutin, viec: (ma, u) => { if (u.o === battle?.sim.me && !paidOut()) viec(ma); }, out, live: () => !!net, place: (id, x, z) => { if (net && !net.host) { net.act('place', [id, x, z]); return null; } const r = run(meId(), 'place', [id, x, z]); if (r) toast(r); return battle.sim.units.at(-1); } }, meId(), saved, net?.who(net.pid)?.color | 0, boDo()); } catch (e) { console.error(e); battle = null; document.body.className = 'lobby'; return toast('Trình duyệt này không bật được WebGL'); }
  if (net) battle.sim.remote = !net.host; window.__battle = battle; battle.datVfx(coVfx); $('#hand').dataset.t = ''; hud(); if (!Object.keys(save.cleared).length) toast('Đi lại bằng WASD hoặc cần gạt, kéo màn hình để xoay camera');
  if (saved?.v && !net) over(saved.v === 'win'); if (ADMIN) { AD.vaoTran(battle.sim); hud(); }
}
const meId = () => net ? net.pid : 'toi';
/* mọi thao tác trong trận đi qua đây: tự chơi thì làm ngay, ở phòng người khác thì nhờ chủ phòng làm */
function run(pid, k, a) {
  const s = battle?.sim; if (!s || s.over || !Array.isArray(a) || !s.P[pid]) return 'Trận đã kết thúc';
  return s.as(pid, () => {
    const u = ['up', 'sell', 'aim'].includes(k) && s.units.find(u => u.uid === a[0] && u.o === pid);
    if (k === 'place') { const [id, x, z] = a.map(Number); if (!byId[id] || !(id in s.stars) || !Number.isFinite(x + z)) return 'Không đặt được'; return s.placeError(id, x, z) || (s.place(id, x, z), null); }
    if (k === 'up') return u && s.upgrade(u) ? null : 'Chưa nâng cấp được'; if (k === 'sell') return u ? (s.sell(u), null) : 'Không bán được';
    if (k === 'aim') { if (u && TARGET[a[1]]) u.target = a[1]; return null; } if (k === 'ult') return byId[+a[0]] ? s.castUlt(+a[0], +a[1] || 0) : null; if (k === 'wave') { s.startWave(); return null; }
  });
}
const ask = (k, ...a) => { if (net && !net.host) return net.act(k, a); const e = run(meId(), k, a); if (e) { toast(e); sfx('no'); } hud(); };

/* ---------- Phòng online ---------- */
let bag = [], beats = 0;
const packU = u => [u.uid, u.id, u.x, u.z, u.level, u.o], packE = e => [e.uid, e.type, Math.round(e.x * 100) / 100, Math.round(e.z * 100) / 100];
function out(list) { if (!net?.host || !net.conns.size) { bag = []; return; } for (const v of list) { if (v.type === 'hit' && (v.dmg < 1 || bag.length > 60) || bag.length > 160) continue; const { u, e, U, ...r } = v; if (u) r.u = packU(u); if (e) r.e = packE(e); if (r.dmg) r.dmg = Math.round(r.dmg); bag.push(r); } }
function unpack(v) {
  const s = battle.sim, r = { ...v }; if (v.u) { const [uid, id, x, z, level, o] = v.u; if (!byId[id]) return null; r.u = s.units.find(u => u.uid === uid) || { uid, id, d: byId[id], x, z, level, o, s: { range: byId[id].range } }; if (v.type === 'ult') { r.U = ULT[id]; if (!r.U) return null; } }
  if (v.e) { const [uid, type, x, z] = v.e, k = stage.foes[type]; if (!k) return null; r.e = s.known?.get(uid) || { uid, type, k, x, z, d: 0, dx: 1, dz: 0, hp: 1, max: 1, slow: 0, slowT: 0, stunT: 0, dots: new Map(), shield: 0 }; if (v.type === 'spawn' && !s.enemies.includes(r.e)) return null; if (v.type === 'kill' || v.type === 'leak') Object.assign(r.e, { x, z }); } return r;
}
const tenBan = {}, nap = s => { const S = battle.sim, cu = Object.keys(S.P); S.load(s); for (const p of cu) if (!S.P[p] && p !== S.me && tenBan[p]) toast(`${tenBan[p]} đã rời trận`); };      // nhận trạng thái trận từ chủ phòng, ai không còn trong đó là đã rời
const hooks = {
  roiTran() { const t = !!battle; leave(); toast(t ? 'Bạn rớt mạng nên đã rời trận' : 'Bạn đã rời phòng vì rớt mạng', 5000); }, moiRa() { leave(); toast('Chủ phòng đã mời bạn ra khỏi phòng', 4000); },
  room() { for (const m of net.list) tenBan[m.pid] = m.name; xetMan(); giuPhong(); if (battle) { battle.sim.heads = battle.sim.remote ? battle.sim.heads : net.online; for (const [pid] of battle.friends) if (!net.who(pid)?.on) battle.unfriend(pid); hud(); } else lobby(); },
  status(t) { $('#link').textContent = t; $('#link').hidden = !t; }, err(t) { toast(t); sfx('no'); }, state: () => battle.sim.save(), act: run,
  joined(pid) { const m = net.who(pid); if (battle && net.host) { battle.sim.join(pid, m.stars); battle.sim.heads = net.online; } if (!battle) toast(`${m.name} đã vào phòng`); },
  left(pid) { const m = net.who(pid); if (battle) { battle.unfriend(pid); battle.sim.heads = net.online; if (!battle.sim.roi(pid)) return; hud(); } if (m) toast(battle ? `${m.name} đã rời trận` : `${m.name} đã rời phòng`); },
  start(w, n, id, s) { if (!WORLDS[w] || !(n === 'inf' || n >= 0 && n < STAGE_COUNT)) return; if (battle && matchId === id) { battle.sim.remote = true; const da = battle.sim.over; nap(s); hud(); if (s.v && !da) over(s.v === 'win'); return; } enter(w, n, id, s); if (s.v) over(s.v === 'win'); },
  snap(s, ev, x) { if (!battle) return; const b = battle; b.sim.remote = true; nap(s); b.speed = x.sp; auto = x.auto; if (b.sim.events.length < 200) for (const v of ev) { const r = unpack(v); if (r) b.sim.events.push(r); } if (beats++ % 3 === 0) hud(); },
  pos(pid, p) { if (!battle || pid === net.pid || !Array.isArray(p) || p.length !== 5 || !p.every(Number.isFinite)) return; const m = net.who(pid); if (m) battle.friend(pid, m.name, m.color | 0, m.av).p.net(p); },
  lobby() { if (battle) { battle.destroy(); battle = null; } dropMatch(); $('#dialog').close(); tab = 'room'; lobby(); },
  // chủ phòng cũ rời: máy này chạy tiếp trận, xóa Unit của người vừa rời. Trận đã xong thì hiện lại bảng kết quả với các nút của chủ phòng
  promoted(cu) { const m = net.who(cu); if (battle) { const s = battle.sim; s.remote = false; s.heads = Math.max(1, net.list.length - (m ? 1 : 0)); s.roi(cu); for (const [pid] of battle.friends) if (pid === cu || !net.who(pid)?.on) battle.unfriend(pid); if (s.over) over(s.over === 'win'); } toast(`${m && battle ? `${m.name} đã rời trận. ` : ''}Bạn là chủ phòng mới${battle && !battle.sim.over ? ', trận vẫn tiếp tục' : ''}`, 4500); if (battle) hud(); else lobby(); },
  lost() { toast('Không nối lại được phòng'); leave(); },
};
async function connect(code, im) {      // im: ghép nhanh, vào không được thì thử phòng khác chứ không báo lỗi
  if (ADMIN) return toast('Chế độ thử không chơi chung được'), false;
  if (joining) return false; const nick = $('#nick'); if (nick) save.name = nick.value.trim().slice(0, 14); if (!save.name) save.name = 'Khách ' + Math.floor(Math.random() * 90 + 10); store(); joining = true; lobby();
  const x = new Net(hooks); net = x; try { if (code) await x.join(code, meCard()); else await x.create(meCard()); joining = false; codeIn = ''; tab = 'room'; history.replaceState(null, '', `${location.pathname}?${new URLSearchParams([...new URLSearchParams(location.search)].filter(([k]) => k !== 'phong').concat([['phong', x.code]]))}`); if (!battle) lobby(); return true; } catch (e) { net = null; joining = false; lobby(); if (!im) toast(e.message, 4500); return false; }
}
function leave() { if (battle && !battle.sim.over) ghi1(2); baoPhong(null); net?.close(); net = null; manDaXem = ''; hooks.status(''); const q = new URLSearchParams(location.search); q.delete('phong'); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '')); if (battle) { battle.destroy(); battle = null; } $('#dialog').close(); tab = 'home'; lobby(); }
async function resume() {
  if (khoaBT()) return lobby();
  const m = readMatch(); if (!m) return lobby(); khoaNgang(); enter(m.w, m.n, m.id, m.s);
}
async function invite() { const url = `${location.origin}${location.pathname}?phong=${net.code}${new URLSearchParams(location.search).get('peer') ? '&peer=' + +new URLSearchParams(location.search).get('peer') : ''}`, text = `Vào đánh ${tenMan(net.man)} với mình trong Tinh Linh Thủ Thành nhé, mã phòng ${net.code}`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ title: 'Tinh Linh Thủ Thành', text, url }); await navigator.clipboard.writeText(`${text}\n${url}`); toast('Đã chép lời mời, gửi cho bạn bè nhé'); } catch (e) { if (e.name !== 'AbortError') prompt('Chép link này gửi cho bạn', url); } }
const keep = () => { if (ADMIN || !battle || battle.sim.over) return; if (net) return dropMatch();      // chơi chung thì tải lại trang hay rớt mạng là rời trận, không lưu để chơi tiếp
  try { localStorage.setItem(MKEY, JSON.stringify({ w: stage.w, n: stage.n, id: matchId, at: Date.now(), s: battle.sim.save() })); } catch { /* đầy bộ nhớ */ } };
addEventListener('pagehide', keep); addEventListener('pagehide', () => net?.close()); addEventListener('pageshow', e => { if (e.persisted && net?.gone) leave(); });      // đóng tab hay tải lại trang: báo cho cả phòng ngay, khỏi đợi mất tín hiệu
/* ---------- Chạy ngầm: chuyển tab, thu nhỏ hay sang ứng dụng khác thì trận vẫn chạy ----------
 Máy tính: nhịp 10 lần/giây chạy trong worker nên không bị trình duyệt làm chậm khi chuyển tab.
 Điện thoại đóng băng cả trang khi sang ứng dụng khác, nên lúc quay lại thì chạy bù đúng bấy nhiêu giây, tối đa BU_TOI_DA. Game không có tạm dừng, chơi một mình hay chơi chung đều luôn chạy */
const BU_TOI_DA = 1800; let nhipCuoi = Date.now(), an = document.hidden, bu = 0, vang = 0, nb = 0, buCuaTran = null;
const chayDuoc = () => battle && !battle.sim.over && !battle.sim.remote;
function chayBu(ms) {                // chạy phần còn nợ, mỗi lần không quá ms mili giây để máy không đứng hình
  const t0 = performance.now(); while (bu > .001 && chayDuoc() && buCuaTran === battle && performance.now() - t0 < ms) { const d = Math.min(bu, .1); bu -= d; battle.tick(d); if (!battle) break; if ((battle.nTu = (battle.nTu || 0) + 1) % 3 === 0 && chayDuoc()) autoUlt(); if (battle.nTu % 12 === 0) tuGoi(); }
  if (bu > .001 && chayDuoc() && buCuaTran === battle) return false; bu = 0; if (battle) battle.dangBu = false; return true;
}
function veBu() { if (chayBu(24)) { if (battle) { battle.last = performance.now(); hud(); if (vang >= 10 && !battle.sim.over) toast(`Trận đã chạy tiếp ${vang >= 60 ? Math.floor(vang / 60) + ' phút ' : ''}${Math.round(vang % 60)} giây lúc bạn vắng mặt`); } vang = 0; } else requestAnimationFrame(veBu); }
function nhip() {
  const now = Date.now(), dt = Math.max(0, now - nhipCuoi) / 1000, truoc = an; nhipCuoi = now; an = document.hidden;
  if (truoc && chayDuoc()) { if (buCuaTran !== battle) { buCuaTran = battle; bu = vang = 0; } bu = Math.min(net ? 2 : BU_TOI_DA, bu + dt); vang += dt; if (an) chayBu(80); }
  if (truoc && !an) { if (bu > .001 && chayDuoc()) { battle.dangBu = true; veBu(); } else { vang = bu = 0; if (battle) hud(); } }
}
document.addEventListener('visibilitychange', nhip); addEventListener('pageshow', nhip);
const clock = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'], { type: 'text/javascript' })));
clock.onmessage = () => {
  nb++; nhip(); if (!battle) return; if (nb % 20 === 0) keep();
  if (net?.host && net.conns.size && net.playing) { net.snap(battle.sim.save(nb % 5 === 0), bag, { sp: battle.speed, auto }); bag = []; } if (net) net.pos(battle.where());
  if (nb % 3 === 0 && !an && !battle.dangBu && !battle.sim.over) autoUlt();
};
function cutin(u, U) {               // bảng tên chiêu nép bên trái, không che giữa màn hình
  const c = $('#cut'); c.innerHTML = `${ava(u.id)}<div><small>${u.d.name}</small><b>${U.name}</b></div>`; c.style.setProperty('--c', RARITY[u.d.rarity].color); c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
}
const held = {};                     // tự tung chiêu: chờ có từ 3 quái hoặc trùm, tối đa 3 giây
function autoUlt() {
  const s = battle.sim; if (!s.active) return;
  for (const id in s.ults) {
    if (!save.auto[id] || s.ults[id] > 0) { held[id] = 0; continue; } const u = s.chonUlt(+id); if (!u) continue; const U = ULT[id], l = s.voiToi(u, U);
    if (!l.length && (!U.always || U.dong) || U.can?.(s, u)) continue; held[id] = (held[id] || 0) + .3; if (l.length < 3 && !l.some(e => e.k.boss) && held[id] < 3) continue; held[id] = -1; if (net && !net.host) net.act('ult', [+id]); else run(meId(), 'ult', [+id]);
  }
}
const castUlt = (id, uid) => ask('ult', id, uid);
setInterval(() => { if (battle && battle.selected && !$('#panel').hidden) cool(); }, 150);
function cool() { const b = $('#panel [data-ult]'), u = battle.selected; if (!b || !u) return; const t = battle.sim.P[u.o]?.ults[u.id] ?? 0; b.style.setProperty('--k', Math.max(0, 1 - t / (ULT[u.id].cdU?.(u) ?? ULT[u.id].cd))); b.disabled = t > 0; b.firstChild.textContent = t > 0 ? `Hồi chiêu ${Math.ceil(t)}s` : 'Tung chiêu'; }
let trumNay = 0;                     // thanh máu trùm to ở giữa phía trên
function trum() {
  const s = battle.sim, L = s.enemies.filter(e => e.k.boss && !e.dead && e.hp > 0), h = $('#trum'); $('#conq').textContent = s.enemies.filter(e => !e.dead).length; h.hidden = !L.length; if (!L.length) { trumNay = battle.trumTo = 0; return; }
  const e = L.find(e => e.uid === trumNay) || L.sort((a, b) => b.max - a.max)[0];
  if (e.uid !== trumNay) { trumNay = e.uid; h.innerHTML = `<span class="mat"><img src="assets/trum/${e.k.art}.webp" alt=""></span><div class="phai"><div class="ten"><em>TRÙM</em><b>${e.k.name}</b><i></i></div><div class="mau"><span class="tre"></span><span class="con"></span><span class="giap"></span><span class="vach">${(e.k.pha?.nguong || []).map(n => `<i style="left:${n * 100}%"></i>`).join('')}</span><span class="chu"></span></div></div>`; }
  battle.trumTo = e.uid; h.style.setProperty('--k', Math.max(0, e.hp / e.max)); h.style.setProperty('--g', e.k.khienTran && e.shield > 0 ? Math.min(1, e.shield / (e.max * e.k.khienTran)) : 0);
  const so = v => Math.ceil(v).toLocaleString('vi-VN'); h.querySelector('.chu').textContent = `${so(e.hp)} / ${so(e.max)}`; h.querySelector('.ten i').textContent = L.length > 1 ? `x${L.length}` : e.k.pha ? `Giai đoạn ${e.ph || 1}` : '';
}
setInterval(() => { if (battle) trum(); }, 100);
function hud() {
  if (!battle) return; const s = battle.sim;
  $('#money').textContent = `${s.money.toLocaleString('vi-VN')} vàng`; $('#lives').textContent = `${s.lives}/20`; $('#life').classList.toggle('it', s.lives <= 5); $('#wave').textContent = stage.inf ? s.wave : `${s.wave}/${stage.waves}`;
  $('#go').hidden = s.active || !!s.over; goiDot();
  for (const b of $('#speed').children) b.setAttribute('aria-pressed', battle.speed === +b.dataset.tocdo); $('#auto').setAttribute('aria-pressed', auto);
  $('#party').innerHTML = net ? net.list.filter(m => m.on || s.P[m.pid]).map(m => `<li class="${m.on ? '' : 'off'}"><i style="background:${COLORS[m.color | 0]}"></i>${esc(m.name)} <b>${+s.P[m.pid]?.money || 0}</b></li>`).join('') : '';
  if (!$('#hand').children.length || $('#hand').dataset.t !== save.team.join()) { $('#hand').dataset.t = save.team.join(); $('#hand').innerHTML = save.team.map((id, i) => `<button class="unit" data-place="${id}" aria-label="${byId[id].name}, ${byId[id].cost} vàng" style="--c:${RARITY[byId[id].rarity].color}">${card(id, `<i>${byId[id].cost}</i>`)}<u>${i + 1}</u></button>`).join(''); }
  for (const b of $('#hand').children) { const id = +b.dataset.place; b.classList.toggle('poor', s.money < byId[id].cost); b.setAttribute('aria-pressed', battle.placing === id); }
  $('#view').setAttribute('aria-pressed', battle.overview); $('#vfx').setAttribute('aria-pressed', coVfx); $('#hint').hidden = !battle.placing; $('#hint').textContent = the?.kieu === 'keo' ? 'Thả tay để đặt, kéo về hàng thẻ để hủy' : DT ? 'Kéo trên cỏ để chọn chỗ, thả tay để đặt. Hai ngón để xoay' : 'Bấm lên cỏ để đặt, kéo chuột phải để xoay. Bấm lại thẻ để hủy'; panel();
}
const goiDot = () => { const s = battle.sim, t = !s.wave ? 'Bắt đầu' : s.nghi > 0 ? `Gọi đợt ${s.wave + 1} (${Math.ceil(s.nghi)}s)` : `Gọi đợt ${s.wave + 1}`; if ($('#go').textContent !== t) $('#go').textContent = t; };
setInterval(() => { if (battle && !battle.sim.active && !battle.sim.over) goiDot(); }, 200);
let moMota = false, an1 = null, vuaBam = [0, 0, 0];
function panel() {
  const u = battle.selected, p = $('#panel'); p.hidden = !u; $('#game').classList.toggle('sel', !!u); if (!u) return;
  const s = battle.sim, mine = u.o === s.me, c = s.upCost(u), a = s.stats(u), n = c == null ? null : s.stats(u, u.level + 1), d = u.d, U = ULT[u.id], pct = v => Math.round(v * 100) + '%';
  const noi = KET_HOP[u.id] ? [KET_HOP[u.id].ten, NOI_TAI[u.id]] : d.skill ? [d.skill, d.desc] : d.gold ? MO_TA[u.id] : null;      // nội tại: [tên, mô tả]
  const oChieu = (loai, ten, hinh) => `<div><span class="okn" style="background-image:url(${hinhKn(hinh)})"></span><p><small>${loai}</small><b>${ten}</b></p></div>`;
  const row = (t, f, bom) => `<div${bom ? ' class="bom"' : ''}><dt>${t}</dt><dd>${f(a)}${n && f(n) !== f(a) ? ` <ins>${f(n)}</ins>` : ''}</dd></div>`, owner = net && !mine ? net.who(u.o)?.name : '';
  if (an1 && p.contains(an1.b)) return;      // đang bấm dở thì đừng thay nút dưới ngón tay
  p.style.setProperty('--c', RARITY[d.rarity].color); 
  const html = `<div class="kdau"><em class="bac" title="${RARITY[d.rarity].name}">${d.rarity}</em><h3>${d.name}</h3><button data-mota aria-pressed="${moMota}" aria-label="Xem mô tả kỹ năng">i</button><button data-unselect aria-label="Đóng"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="net" d="M7 7l10 10M17 7 7 17"/></svg></button></div>
    ${moMota ? `<div class="kchu">${U ? `<p class="kmota"><b>${U.name}</b>${U.desc}</p>` : ''}${noi ? `<p class="kmota"><b>${noi[0]}</b>${noi[1]}</p>` : ''}</div>` : ''}
    <div class="kthan" ${moMota ? 'hidden' : ''}><div class="kanh"><div class="face">${ava(u.id)}${vien(d.rarity)}</div><div class="sao">${'★'.repeat(u.level)}<s>${'★'.repeat(MAX_LEVEL - u.level)}</s></div>${owner ? `<small>Của ${esc(owner)}</small>` : ''}${mine && d.dmg ? `<button class="uutien" data-target aria-label="Đổi mục tiêu ưu tiên"><small>Ưu tiên</small>${TARGET[u.target]}</button>` : ''}</div>
    <dl>${d.dmg ? row('Sát thương', x => short(x.dmg * s.boost(u)), s.boost(u) > 1) : ''}${d.dot ? row(d.anMon ? 'Ăn Mòn mỗi giây' : 'Chảy máu mỗi giây', x => short(x.dot)) : ''}${d.chay ? row(d.thieu ? 'Thiêu đốt mỗi giây' : 'Cháy mỗi giây', x => short(x.chay)) : ''}${d.dmg ? `<div${s.nhanh(u) > 1 ? ' class="bom"' : ''}><dt>Tốc đánh</dt><dd>${(s.nhanh(u) / a.cd).toFixed(1)}/giây</dd></div>` : ''}${d.buff ? row('Tăng sát thương', x => pct(x.buff)) : ''}${d.haste ? row('Tăng tốc đánh', x => pct(x.haste)) : ''}${d.gold ? row('Vàng mỗi đợt', x => x.gold) : row(d.dmg ? 'Tầm đánh' : 'Tầm', x => x.range.toFixed(1))}${d.kind === 'support' ? `<div class="aid"><dt>Đang buff cho</dt><dd>${s.units.filter(o => o !== u && o.d.dmg && Math.hypot(o.x - u.x, o.z - u.z) <= a.range).length} đồng đội</dd></div>` : ''}${d.dmg ? `<div><dt>Đã gây</dt><dd>${short(u.dealt)}</dd></div>` : ''}</dl></div>
    <div class="kky" ${moMota ? 'hidden' : ''}>${U ? oChieu('Ultimate', U.name, u.id) : ''}${noi ? oChieu('Nội tại', noi[0], maNoi(u.id)) : ''}</div>
    ${mine ? `${U ? `<div class="khang"><button class="hot" data-ult="${u.id}" title="${U.name}"><span>Tung chiêu</span></button><button class="tog" data-autoult="${u.id}" aria-pressed="${!!save.auto[u.id]}">Tự tung: ${save.auto[u.id] ? 'Bật' : 'Tắt'}</button></div>` : ''}
    <div class="khang"><button class="sell" data-sell>Bán <small>+${s.sellValue(u)}</small></button><button class="up" data-up ${c == null || s.money < c ? 'disabled' : ''}>${c == null ? 'Cấp tối đa' : `Nâng cấp <small>${c}</small>`}</button></div>` : ''}`; if (p.html !== html) p.innerHTML = p.html = html; if (U) cool();
}
const ghi1 = kq => { if (ADMIN || NHAP || !battle) return; try { ghiTran(battle.sim, stage, matchId, kq, save.team, save.owned, soNguoi); } catch (e) { console.warn('thống kê', e); } };
function over(win) {
  const s = battle.sim, { w, n, inf } = stage, done = win ? stage.waves : Math.max(0, s.wave - 1), old = inf ? 0 : starOf(w, n), got = win ? starsFor(s.lives) : 0, rec = inf && done > save.inf[w];
  dropMatch(); const paid = save.last.includes(matchId); if (!paid) ghi1(win ? 1 : 0); if (!paid) save.last = [...save.last, matchId].slice(-20); const wait = net && !net.host;   // mỗi trận chỉ nhận thưởng một lần
  sangNgay(save); const G = [], xp = paid ? 0 : inf ? 20 * done : win ? stage.kn : Math.round(stage.kn * .3 * done / stage.waves), c0 = cap(save.xp).c;   // thua: chỉ có kinh nghiệm, tối đa 30% (số tạm)
  if (!paid) {
    if (win && !old) { G.push([GEM.dau[w], 'thắng lần đầu']); if (n === 9) G.push([GEM.trum[w], 'hạ trùm cuối']); }
    else if (win || inf && done >= 10) { if (save.ngay.cay < GEM.cayMoiNgay) { save.ngay.cay++; G.push([GEM.cay[w], `cày lại, còn ${GEM.cayMoiNgay - save.ngay.cay} lượt hôm nay`]); } else G.push([0, 'hết lượt cày có ngọc hôm nay']); }
    if (got === 3 && old < 3) G.push([GEM.baSao[w], 'đủ 3 sao']); if (win) viec('thang'); viec('diet', s.kills || 0);
  }
  const vg = paid ? 0 : win && !old ? GEM.vang.dau : win || inf && done >= 10 ? GEM.vang.thang : 0; save.vang += vg; const g = G.reduce((a, q) => a + q[0], 0), c1 = cap(save.xp += xp).c;
  save.gems += g; if (inf) save.inf[w] = Math.max(save.inf[w], done); else if (got > old) save.cleared[`${w}-${n}`] = got; store(); sfx(win || rec ? 'win' : 'lose'); hud();
  const next = win && n < STAGE_COUNT - 1 ? [w, n + 1] : win && w < WORLDS.length - 1 ? [w + 1, 0] : null, opened = win && !old && n === 4 && w < WORLDS.length - 1;
  const top = s.units.filter(u => u.o === s.me).sort((a, b) => b.dealt - a.dealt)[0];
  $('#dialog').innerHTML = `<div class="result end"><h2>${inf ? `Trụ được ${done} đợt` : win ? 'Chiến thắng!' : 'Thất thủ'}</h2>${win ? `<div class="big">${'★'.repeat(got)}<s>${'★'.repeat(3 - got)}</s></div>` : ''}
    <p>${inf ? (rec ? 'Kỷ lục mới!' : `Kỷ lục của bạn là ${save.inf[w]} đợt.`) : win ? `${stage.title}: ${stage.core} an toàn, còn ${s.lives} mạng.${got < 3 ? ' Giữ từ 18 mạng để đủ 3 sao.' : ''}` : `Trụ qua ${done}/${stage.waves} đợt. Triệu hồi thêm rồi thử lại nhé.`}${opened ? `<br><b>Đã mở thế giới ${WORLDS[w + 1].name}!</b>` : ''}</p>
    ${top?.dealt ? `<div class="mvp"><img src="${art(top.id)}" alt=""><p>Xuất sắc nhất<br><b>${top.d.name}</b><br>${short(top.dealt)} sát thương</p></div>` : ''}<p class="gain">${g ? `+${g} ngọc` : 'Không có ngọc'}${vg ? `, +${vg} vàng` : ''}, +${xp} kinh nghiệm</p>${G.length ? `<p>${G.map(q => q[0] ? `${q[0]} ${q[1]}` : q[1]).join(', ')}</p>` : ''}${c1 > c0 ? `<p><b>Lên cấp ${c1}!</b></p>` : ''}
    ${wait ? '<p>Chờ chủ phòng: chơi lại, sang màn tiếp theo hoặc về phòng.</p>' : ''}<div class="row">${wait ? '<button class="ghost" data-leave>Rời phòng</button></div></div>' : `${next ? `<button class="cta hot" data-next="${next}">Màn tiếp theo<small>${next[0] + 1}-${next[1] + 1}</small></button>` : ''}<button class="cta" data-again>Chơi lại</button><button class="ghost" data-home>${net ? 'Về phòng' : 'Về sảnh'}</button></div></div>`}`; setTimeout(() => battle && !$('#dialog').open && $('#dialog').showModal(), 700);
}
function quit(next) { if (the) { clearTimeout(the.hen); the = null; } anThe(); $('#game').classList.remove('dangkeo', 'sehuy'); battle?.destroy(); battle = null; $('#panel').hidden = true; $('#dialog').close(); $('#hand').dataset.t = ''; if (next) return next(); if (net?.host) net.lobby(); tab = net ? 'room' : 'battle'; lobby(); }
const tuGoi = () => { if (battle && auto && !battle.sim.remote && !battle.sim.active && !battle.sim.over && battle.sim.wave) battle.sim.startWave(); }; setInterval(() => { if (!an && !battle?.dangBu) tuGoi(); }, 1200);

/* ---------- Sự kiện ---------- */
const speed = n => { if (net && !net.host) return toast('Chủ phòng chỉnh tốc độ'); battle.speed = n; hud(); };
// Thẻ nhân vật trong trận: giữ nửa giây thì hiện thông tin, thả là mất; kéo ra sân thì bóng mờ đi theo tay, thả là đặt, kéo về hàng thẻ là hủy
let the = null, chanBam = 0; const RONG_TAY = 44;      // ngón tay che mất chỗ đặt nên bóng mờ nằm cao hơn đầu ngón một chút
const anThe = () => { $('#xemthe').hidden = true; };
function hienThe(id) {
  const u = byId[id], t = save.owned[id] || 0; $('#xemthe').innerHTML = `<header style="${mau(id)}">${ava(id)}<div><b>${u.name}</b><small>${hieu(u.rarity)}${u.rarity}, ${u.cost} vàng</small></div></header>${nhanHang(u)}<dl>${chiSo(u, t).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`; $('#xemthe').hidden = false;
}
const veHang = e => { const h = $('#hand').getBoundingClientRect(); return e.clientY > h.top - 14; };
function thoiKeo(e, dat) {
  const t = the; the = null; clearTimeout(t.hen); anThe(); $('#game').classList.remove('dangkeo', 'sehuy'); if (!t.kieu) return; chanBam = performance.now(); if (t.kieu !== 'keo' || !battle) return;
  battle.khoaCam = false; if (dat && !veHang(e)) battle.datTai(battle.mouse); battle.setPlacing(null);
}
document.addEventListener('pointerdown', e => {
  if (!battle || the || e.button) return; const b = e.target.closest?.('#hand [data-place]'); if (!b) return; const id = +b.dataset.place;
  the = { p: e.pointerId, id, x: e.clientX, y: e.clientY, cao: e.pointerType === 'mouse' ? 0 : RONG_TAY, kieu: '', hen: setTimeout(() => { if (the?.p === e.pointerId && !the.kieu && battle) { the.kieu = 'xem'; an1 = null; hienThe(id); } }, 450) };
}, true);
document.addEventListener('pointermove', e => {
  if (the?.p !== e.pointerId || !battle) return; const t = the;
  if (t.kieu !== 'keo') { if (Math.hypot(e.clientX - t.x, e.clientY - t.y) < 14) return; if (!veHang(e)) { clearTimeout(t.hen); anThe(); an1 = null; t.kieu = 'keo'; battle.setPlacing(t.id); battle.khoaCam = true; $('#game').classList.add('dangkeo'); hud(); } else return; }
  const ve = veHang(e); $('#game').classList.toggle('sehuy', ve); battle.mouse = ve ? null : [e.clientX, e.clientY - t.cao];
}, true);
document.addEventListener('pointerup', e => { if (the?.p === e.pointerId) thoiKeo(e, true); }, true);
document.addEventListener('pointercancel', e => { if (the?.p === e.pointerId) thoiKeo(e, false); }, true);
document.addEventListener('click', e => { if (performance.now() - chanBam < 350 && e.target.closest?.('#hand')) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
document.addEventListener('dragstart', e => { if (e.target.closest?.('#hand')) e.preventDefault(); });
// Nút trong trận trên màn cảm ứng: ăn ngay lúc nhấc ngón tay, kể cả khi ngón kia đang giữ cần di chuyển (iPhone không tạo click trong trường hợp đó)
document.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' || !battle || an1) return; const b = e.target.closest?.('#game button'); if (b) an1 = { id: e.pointerId, b, x: e.clientX, y: e.clientY }; }, true);
for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => {
  if (an1?.id !== e.pointerId) return; const { b, x, y } = an1; an1 = null;
  if (k === 'pointerup' && b.isConnected && !b.disabled && Math.hypot(e.clientX - x, e.clientY - y) < 26) { vuaBam = [performance.now(), e.clientX, e.clientY]; b.click(); } if (battle && !$('#panel').hidden) panel();
}, true);
document.addEventListener('click', e => { if (e.isTrusted && performance.now() - vuaBam[0] < 600 && Math.hypot(e.clientX - vuaBam[1], e.clientY - vuaBam[2]) < 30) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const D = b.dataset; if (ADMIN && AD.bam(D)) return; if ('phongto' in D) return phongTo(ghiCai()); if ('toanman' in D) return bangHuongDan(ghiCai()); if ('sanh3d' in D) { doi3D(); b.textContent = `${co3D() ? 'Tắt' : 'Bật'} 3D ở sảnh`; toast(co3D() ? 'Đã bật 3D ở sảnh. Máy yếu có thể giật' : 'Đã tắt 3D ở sảnh cho mượt'); return; } if ('vfx' in D) { doiVfx(); b.textContent = `${coVfx ? 'Tắt' : 'Bật'} hiệu ứng chiêu`; return; } if ('dongtm' in D) return $('#dialog').close(); if ('caiandroid' in D) return caiNgay(); { const k = bamTu(D); if (k) { if (k === 'xong') xongAvatar(); return; } } if (battle) b.blur();
  if ('tin' in D) return moTin(); if (D.tab) { oDoi = -1; tab = D.tab; lobby(); xemTin(6e4); if (tab === 'room') taiPhong(); if ((tab === 'quest' || tab === 'home') && Date.now() - lucThu > 15e3) layThu(); scrollTo(0, 0); $('#page').scrollTop = 0; } else if (D.mode) { mode = D.mode; lobby(); } else if (D.world) { world = +D.world; lobby(); } else if (D.n) hoiMan(world, D.n === 'inf' ? 'inf' : +D.n); else if (D.next) { const [w, n] = D.next.split(',').map(Number); world = w; quit(() => start(w, n)); } else if (D.info) { veKq = 'kq' in D ? 'kq' : 'tupool' in D ? 'pool' : ''; info(+D.info); } else if (D.step) step(+D.step);  else if (D.filter) { filter = D.filter; lobby(); }
  else if (D.pull) pull(+D.pull); else if ('diemdanh' in D) { if (!nhanDuoc(save)) return; const g = DIEM_DANH[save.dd.so]; save.gems += g; save.dd = { so: (save.dd.so + 1) % DIEM_DANH.length, cuoi: homNay() }; store(); sfx('coin'); lobby(); toast(`Nhận ${g} ngọc điểm danh`); } else if (D.thu) nhanThu(+D.thu); else if (D.nhan) { const q = NHIEM_VU.find(q => q.ma === D.nhan); if (!q || !xongNV(q) || save.ngay.nhan[q.ma]) return; save.ngay.nhan[q.ma] = 1; save.gems += q.gem; store(); sfx('coin'); lobby(); toast(`Nhận ${q.gem} ngọc`); } else if ('close' in D) $('#dialog').close(); else if (D.vao) { const [w, n] = D.vao.split(',').map(Number); world = w; if (net) hoiMan(w, n); else start(w, n); } else if ('boqua' in D) { $('#dialog .kq').classList.remove('dien', 'vao'); buoc?.(); } else if ('pool' in D) poolDay(); else if ('luat' in D) luat(); else if ('lichsu' in D) lichSu(); else if ('tailai' in D) { loiGoi = ''; pool = null; lobby(); } else if (D.sao) { if (tangSao(save, +D.sao)) { store(); net?.refresh(meCard()); sfx('up'); toast(`${byId[+D.sao].name} lên ${save.owned[+D.sao]} sao`); } lobby(); if ($('#dialog[open] .ct')) info(+D.sao); } else if ('tanghet' in D) { let c = 0; for (const id of Object.keys(save.owned)) while (tangSao(save, +id)) c++; store(); net?.refresh(meCard()); sfx('up'); lobby(); toast(`Đã tăng ${c} sao`); } else if ('caidat' in D) caiDat(); else if ('luuten' in D) { save.name = $('#tenmoi').value.trim().slice(0, 14); store(); net?.refresh(meCard()); $('#dialog').close(); lobby(); } else if ('again' in D) quit(() => start(stage.w, stage.n)); else if ('home' in D) quit();
  else if (D.odoi) { const i = +D.odoi; if (tab !== 'units') { tab = 'units'; oDoi = i; scrollTo(0, 0); $('#page').scrollTop = 0; } else oDoi = oDoi === i ? -1 : i; if (save.team[i]) chonNV = save.team[i]; lobby(); } else if ('raodoi' in D) { save.team.splice(oDoi, 1); oDoi = -1; luuDoi(); lobby(); } else if (D.thay) { const [i, id] = D.thay.split(',').map(Number); toast(`${byId[id].name} thay ${byId[save.team[i]].name}`); save.team[i] = id; luuDoi(); $('#dialog').close(); lobby(); }
  else if (D.chon) { const id = +D.chon; if (oDoi >= 0) { if (id in save.owned) { chonNV = id; vaoO(id); lobby(); } else { xemNV(id); toast(`Bạn chưa có ${byId[id].name}`); } } else xemNV(id); } else if (D.doi) { oDoi = -1; save.doi[save.doiSo] = [...save.team]; save.doiSo = +D.doi; save.team = [...save.doi[save.doiSo]]; store(); net?.refresh(meCard()); lobby(); toast(save.team.length ? `Đang dùng Đội ${save.doiSo + 1}` : `Đội ${save.doiSo + 1} đang trống, hãy thêm nhân vật`); } else if ('botdoi' in D) { oDoi = -1; save.team = []; store(); net?.refresh(meCard()); lobby(); } else if (D.team) { const id = +D.team, i = save.team.indexOf(id); if (i >= 0) save.team.splice(i, 1); else if (save.team.length >= TEAM) return hoiThay(id); else save.team.push(id); oDoi = -1; store(); net?.refresh(meCard()); lobby(); if ($('#dialog[open] .ct')) info(id); }
  else if (D.motminh) { const [w, n] = D.motminh.split(','); $('#dialog').close(); start(+w, n === 'inf' ? n : +n); } else if (D.mophong) { const [w, n] = D.mophong.split(','); moPhong(+w, n === 'inf' ? n : +n); } else if (D.vaophong) connect(D.vaophong).then(r => r || taiPhong()); else if ('ghep' in D) ghepNhanh(); else if ('moisv' in D) moiTatCa(); else if ('dongy' in D) { const p = theMoi; boMoi(); if (p) connect(p.ma); } else if ('tuchoi' in D) boMoi(); else if ('khongmoi' in D) { save.khongMoi = !save.khongMoi; store(); b.textContent = save.khongMoi ? 'Bật lời mời từ server' : 'Tắt lời mời từ server'; } else if ('batdau' in D) net?.man && start(net.man.w, net.man.n); else if (D.sansang) net?.sanSang(+D.sansang); else if (D.cho) net?.host && net.datCho(+D.cho); else if (D.ck) { congKhai = D.ck === '1'; if (net?.host) net.congKhai(congKhai); } else if (D.moira) { const q = net?.who(D.moira); if (q) { net.moiRa(D.moira); toast(`Đã mời ${q.name} ra`); } } else if ('leave' in D) leave(); else if ('invite' in D) invite(); else if ('resume' in D) resume(); else if ('forget' in D) { dropMatch(); lobby(); }
  else if (D.cua) { kieuCua = D.cua; cua(); } else if ('hienma' in D) hienMa(b); else if ('caicua' in D) { $('#dialog').innerHTML = `<div class="result back caidat"><h2 tabindex="-1" autofocus>Cài đặt</h2><div class="row"><button class="ghost" id="mute">${save.muted ? 'Bật tiếng' : 'Tắt tiếng'}</button>${nutVfx()}${nut3D()}${canCai() ? '<button class="ghost" data-toanman>Chơi toàn màn hình</button>' : ''}</div><button class="cta" data-dongtm>Xong</button></div>`; $('#dialog').showModal(); } else if ('dangxuat' in D) { b.disabled = true; b.textContent = 'Đang sao lưu...'; TK.ra().then(r => { if (!r) { b.disabled = false; b.textContent = 'Đăng xuất'; return toast('Chưa sao lưu được, hãy kiểm tra mạng rồi thử lại'); } $('#dialog').close(); save = fresh(); thu = []; ghiMay(save); dropMatch(); tab = 'home'; kieuCua = 'vao'; lobby(); cua(); }); } else if (b.id === 'backup') backup(); else if ('copybk' in D) navigator.clipboard.writeText($('#bk').value).then(() => toast('Đã chép mã'), () => $('#bk').select()); else if ('loadbk' in D) restore($('#bkin').value);
  else if ('giveup' in D) { if (battle && !battle.sim.over && !net) ghi1(2); dropMatch(); quit(); }
  else if (b.id === 'mute') { save.muted = !save.muted; setMuted(save.muted); store(); b.textContent = save.muted ? 'Bật tiếng' : 'Tắt tiếng'; }
  else if (battle) {
    const s = battle.sim, u = battle.selected;
    if (D.ult) castUlt(+D.ult, battle.selected?.uid); else if (D.place) battle.setPlacing(battle.placing === +D.place ? null : +D.place); else if ('up' in D) ask('up', u.uid); else if ('sell' in D) ask('sell', u.uid); else if (D.autoult) { save.auto[D.autoult] = !save.auto[D.autoult]; store(); panel(); } else if ('unselect' in D) battle.select(null);
    else if ('target' in D) { const k = Object.keys(TARGET); const t = k[(k.indexOf(u.target) + 1) % k.length]; ask('aim', u.uid, t); u.target = t; panel(); }
    else if (b.id === 'go') ask('wave'); else if (D.tocdo) speed(+D.tocdo); else if ('mota' in D) { moMota = !moMota; panel(); } else if (b.id === 'vfx') doiVfx(); else if (b.id === 'view') battle.toggleView(); else if (b.id === 'jump') battle.jump(); else if (b.id === 'auto') { if (net && !net.host) return toast('Chủ phòng bật tự gọi đợt'); auto = !auto; hud(); }
    else if (b.id === 'quit') { $('#dialog').innerHTML = net ? `<div class="result"><h2>Rời phòng?</h2><p>Các bạn còn lại vẫn chơi tiếp. Đã rời thì không vào lại trận này được.</p><div class="row"><button class="cta" data-close>Ở lại</button><button class="ghost" data-leave>Rời phòng</button></div></div>` : `<div class="result"><h2>Rời trận?</h2><p>Bỏ trận thì trận này không được lưu lại.</p><div class="row"><button class="cta" data-close>Chơi tiếp</button><button class="ghost" data-giveup>Bỏ trận</button></div></div>`; $('#dialog').showModal(); }
  }
});
$('#dialog').addEventListener('close', () => {
  if (veKq) { const v = veKq; veKq = ''; return v === 'pool' ? poolDay() : hienKq(false); } });
document.addEventListener('submit', e => { if (e.target.id !== 'joinform') return; e.preventDefault(); const c = clean($('#codein').value); if (c.length < 5) return toast('Mã phòng có 5 ký tự'); codeIn = c; connect(c); });
// bấm ra ngoài cửa sổ là đóng. Trừ lúc đang mở quà triệu hồi, kết quả trận, quà vừa nhận và chỗ đang gõ chữ
{ const d = $('#dialog'), ngoai = e => { const b = d.getBoundingClientRect(); return e.target === d && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom); }; let tu = false;
  d.addEventListener('pointerdown', e => { tu = ngoai(e); });
  d.addEventListener('click', e => { if (!tu || !ngoai(e)) return; tu = false; if (battle?.sim.over || d.querySelector('.kq.dien,.kq.vao,.reveal,textarea') || [...d.querySelectorAll('input')].some(i => i.value !== i.defaultValue)) return; d.close(); }); }
$('#dialog').addEventListener('cancel', e => { if (battle?.sim.over) e.preventDefault(); });
addEventListener('keydown', e => {
  if ($('#dialog .ct') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return step(e.key === 'ArrowLeft' ? -1 : 1);
  if (!battle || $('#dialog').open) return; const n = +e.key;
  if (n >= 1 && n <= save.team.length) battle.setPlacing(save.team[n - 1]); else if (e.key === 'Escape') { battle.setPlacing(null); battle.select(null); } else if (e.key === 'Enter') { if (e.target.closest?.('button')) return; if (!battle.sim.active) ask('wave'); } else if (e.code === 'KeyV') battle.toggleView();
  const u = battle?.selected; if (!u || u.o !== battle.sim.me || e.repeat || e.ctrlKey || e.metaKey) return;
  if (e.code === 'KeyU') ask('up', u.uid); else if (e.code === 'KeyX') ask('sell', u.uid); else if (e.code === 'KeyF' && ULT[u.id]) castUlt(u.id, u.uid); else if (e.code === 'KeyZ' && ULT[u.id]) { save.auto[u.id] = !save.auto[u.id]; store(); panel(); }
});
lobby();
if (ADMIN) { document.body.classList.add('admin'); if (DT) $('.top h1').outerHTML = AD.thanhAdmin(); else $('#lobby').insertAdjacentHTML('afterbegin', AD.thanhAdmin());      // điện thoại: thanh thử nằm gọn trong hàng đầu, thay chỗ tên game
  AD.noi({ d: () => $('#dialog'), battle: () => battle, stage: () => stage, save: () => save, dat: s => { save = s; }, lobby, hud, toast, lai: () => enter(stage.w, stage.n, nid()), pool: () => { pool = null; lobby(); } }); }
if (TK.bat && !ADMIN) {
  TK.noi({ layLuu: () => save, coThu: n => { if (n !== thu.length) setTimeout(layThu); }, doi: () => { const e = $('#tkluc'); if (e) e.textContent = lucLuu(); }, hetPhien: tam => { quen(); kieuCua = 'vao'; if (net) leave(); if (battle) quit(); save = fresh(); thu = []; ghiMay(save); dropMatch(); lobby(); cua(tam ? '' : 'Phiên chơi đã hết, thường là do tài khoản vừa đăng nhập ở máy khác. Hãy đăng nhập lại'); } });
TK.hetTam(); choAi(''); cua(TK.canChuyen() && 'Game đã chuyển sang máy chủ mới. Nhập lại mật khẩu (mã số cũ) một lần, tiến trình vẫn giữ nguyên'); if (TK.canChuyen()) $('#tkid').value = TK.canChuyen();
}
// có bản mới thì tự tải lại, trừ lúc đang trong trận, trong phòng, đang triệu hồi hay đang gõ mật khẩu
const hoiBan = () => xemBan(() => !battle && !net && !joining && !dangGoi && !dangNhan && !$('#taoava') && !$('#tkma')?.value && !$('#cuaform .cta:disabled'), () => TK.gui()); hoiBan();
document.addEventListener('visibilitychange', hoiBan); addEventListener('pageshow', hoiBan); setInterval(hoiBan, 3e5);
if (loiNhan) toast(loiNhan); xemTin(0);
// link thử: bỏ tệp khai báo ứng dụng để biểu tượng ngoài màn hình chính vẫn mở đúng link thử, không nhảy về game thường
if (ADMIN) { $('link[rel=manifest]')?.remove(); const t = $('meta[name=apple-mobile-web-app-title]'); if (t) t.content = 'Tinh Linh Thử'; }
if (new URLSearchParams(location.search).has('do')) import('./do-lag.js');
ganNut(); tuHien(() => ranh() && !$('#cua') && !$('.themoi') && !$('#themoi:not([hidden])'), ghiCai);
/* ---------- Điện thoại chơi ngang: cầm dọc thì hiện màn che, trận vẫn chạy ---------- */
Promise.race([Promise.resolve(veNen()), new Promise(r => setTimeout(r, 1500))]).then(() => window.__xong?.());      // có tranh đăng nhập rồi mới cất trang chờ
batXoay(k => {
  if (!battle) return; battle.keys.clear(); battle.stick = { x: 0, y: 0 };
  if (!k) battle.resize();
});
