// Mục Chỉnh game: sửa trên bản nháp, chơi thử, cho máy chơi thử, rồi mới áp dụng cho mọi người
import { UNITS, byId } from '../js/data.js';
import { WORLDS, makeStage, DOT } from '../js/worlds.js';
import { BAN_SAN } from './ban-san.js';
import { ULT, SO_CHIEU } from '../js/ult.js';
import { NHAN_MAU, NHAN_TOC, NHAN_VANG, VANG_DAU, NHAN_MAN, NGHI_GOC, QUAI_1, QUAI_2, QUAI_3, TRIEU_HOI, GEM, DIEM_DANH, NHIEM_VU } from '../js/cau-hinh.js';
import { HANG, giaSau } from '../js/avatar-gia.js';
import { oCua, gioiHan, hopLe, loc } from '../js/chinh.js';
import { KHOA_NHAP } from '../js/chinh-xa.js';
import { DOI } from './may-choi.js';
const C = { NHAN_MAU, NHAN_TOC, NHAN_VANG, VANG_DAU, NHAN_MAN, QUAI: [QUAI_1, QUAI_2, QUAI_3], TRIEU_HOI, GEM, DIEM_DANH, NHIEM_VU, UNITS: UNITS.map(u => ({ ...u, range: u.tamO, ...(u.r && { r: u.rO }) })), ULT, DOT, HANG };
const goc = k => k === 'c.nghi' ? NGHI_GOC : oCua(k, C)?.[2], BAC = ['R', 'SR', 'SSR', 'UR'], TRUM = ['trumPhu', 'boss'];
let H, dang = null, nen = 0, nhap = {}, muc = 'kho', w = 0, man = 0, may = null, kq = {}, lich = null;      // dang: bản đang chạy, nen: số của nó, nhap: bản nháp, kq: kết quả máy chơi thử theo world
export const noi = h => { H = h; };
const gt = (ch, k) => ch[k] ?? goc(k), ptram = k => /\.(mau|khien|buff|haste|k|slow|stun|crit|lan)$/.test(k) || /^w\.\d\.(toc|vang)$/.test(k) || k.startsWith('t.tiLe'), tron = v => +(+v).toFixed(6), laK = k => /^x\.\d+\.k$/.test(k), he = k => laK(k) ? SO_CHIEU[k.split('.')[1]] : ptram(k) ? 100 : 1, hien = (k, v) => laK(k) ? +(v * he(k)).toFixed(1) : tron(v * he(k)), laGio = k => /^a\..*den$/.test(k), hai = v => String(v).padStart(2, '0'), oGioV = v => { if (!v) return ''; const d = new Date(v * 1000); return `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}T${hai(d.getHours())}:${hai(d.getMinutes())}`; }, chu = (k, v) => laGio(k) ? v ? `${oGioV(v).slice(11)} ngày ${new Date(v * 1000).getDate()}/${new Date(v * 1000).getMonth() + 1}` : 'không hẹn' : String(hien(k, v)).replace('.', ',') + (ptram(k) || /^a\..*giam$/.test(k) ? '%' : '');      // tuyệt chiêu (x.id.k) lưu dạng tỉ lệ nhưng hiện và nhập đúng con số ghi trong mô tả
const khac = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => goc(k) !== undefined && Math.abs(gt(a, k) - gt(b, k)) > 1e-9), doi = () => dang ? khac(nhap, dang) : [];
const giu = () => { const T = BAC.map(b => `t.tiLe.${b}`), kh = T.some(k => Math.abs(gt(nhap, k) - goc(k)) > 1e-9); for (const k of T) if (kh) nhap[k] = gt(nhap, k); else delete nhap[k];      // tỉ lệ triệu hồi luôn ghi đủ bốn bậc
  try { localStorage.setItem(KHOA_NHAP, JSON.stringify({ nen, ch: nhap })); } catch { /* máy không cho lưu thì chơi thử sẽ không có bản nháp */ } };
const ten = k => { const [a, b, c, d] = k.split('.'), W = i => `World ${+i + 1}`, cot = { hp: 'máu', toc: 'tốc độ', vang: 'vàng khi diệt', mang: 'mạng trừ', khien: 'khiên', cost: 'giá đặt', dmg: 'sát thương', cd: 'giây mỗi đòn', range: 'tầm đánh', dot: 'chảy máu mỗi giây', dotT: 'giây chảy máu', slow: 'làm chậm', slowT: 'giây làm chậm', stun: 'tỉ lệ choáng', stunT: 'giây choáng', crit: 'tỉ lệ chí mạng', r: 'bán kính nổ (ô)', lan: 'sát thương nổ lan', buff: 'tăng sát thương', haste: 'tăng tốc đánh', gold: 'vàng mỗi đợt' };
  if (a === 'a') return `${HANG[b][c].ten}, ${{ gia: 'giá', giam: 'giảm giá', gden: 'giảm tới', den: 'bán tới' }[d]}`; if (b === 'vang' && a === 'g') return c === 'dau' ? 'Vàng thắng lần đầu mỗi màn' : 'Vàng mỗi trận thắng lại';
  if (a === 'w') return `${W(b)}, ${{ mau: 'máu mọi quái', toc: 'tốc độ mọi quái', vang: 'vàng rơi', dau: 'vàng đầu trận' }[c]}`; if (a === 'c') return 'Giây nghỉ giữa hai đợt'; if (a === 'm') { const [x, n] = b.split('-'); return `Màn ${+x + 1}-${n === 'inf' ? 'vô tận' : +n + 1}, máu quái`; }
  if (a === 'd') { const [x, n] = b.split('-'); return `Màn ${+x + 1}-${+n + 1}, đợt ${c}, hệ số máu`; }
  if (a === 'q') return `${WORLDS[b].foes[c].name} (${W(b)}), ${cot[d]}`; if (a === 'u') return `${byId[b].name}, ${cot[c]}`; if (a === 'x') return `${byId[b].name}, ${c === 'cd' ? 'hồi tuyệt chiêu' : 'sát thương tuyệt chiêu'}`;
  if (a === 't') return b === 'tiLe' ? `Tỉ lệ ra ${c}` : b === 'gia' ? `Giá ${c} lượt` : `Bảo hiểm ${c}`; return b === 'cayNgay' ? 'Số trận cày có ngọc mỗi ngày' : b === 'dd' ? `Điểm danh ngày ${+c + 1}` : b === 'nv' ? `Nhiệm vụ: ${NHIEM_VU.find(q => q.ma === c).ten}` : `${W(c)}, ngọc ${{ dau: 'thắng lần đầu', baSao: 'đủ 3 sao', trum: 'hạ trùm cuối', cay: 'cày lại' }[b]}`; };
const o = (k, nhan = '') => { if (goc(k) === undefined) return ''; const v = gt(nhap, k), d = Math.abs(v - gt(dang, k)) > 1e-9, g = gioiHan(k); return `<span class="os ${d ? 'moi' : ''} ${v ? '' : 'k0'}"><input ${laGio(k) ? `type="datetime-local" value="${oGioV(v)}"` : `type="number" step="any" inputmode="decimal" value="${hien(k, v)}" min="${hien(k, g[0])}" max="${hien(k, g[1])}"`} data-k="${k}" aria-label="${H.esc(nhan || ten(k))}"><small>đang là ${chu(k, gt(dang, k))}</small></span>`; };
const MUC = { kho: 'Độ khó', dot: 'Từng đợt', quai: 'Quái', unit: 'Nhân vật', hieu: 'Hiệu ứng', goi: 'Triệu hồi, ngọc, vàng', tudo: 'Tủ đồ', lich: 'Các bản' }, chonW = () => `<div class="chonw">${WORLDS.map((x, i) => `<button data-w="${i}" aria-pressed="${i === w}">World ${i + 1}, ${x.name}</button>`).join('')}</div>`;
export async function ve() {
  const r = await H.goi('dang', {}, 'quan_tri_chinh'); if (!r.ok) return H.hong(r);
  const moi = loc(r.ch), lan1 = !dang; if (lan1) { let b = null; try { b = JSON.parse(localStorage.getItem(KHOA_NHAP)); } catch { /* chưa có nháp */ } nhap = b?.ch && b.nen === r.so ? loc(b.ch) : { ...moi }; } else if (r.so !== nen && !doi().length) nhap = { ...moi }; dang = moi; nen = r.so; giu();
  if (muc === 'lich') { const l = await H.goi('ds', {}, 'quan_tri_chinh'); if (!l.ok) return H.hong(l); lich = l.ds; }
  return khung();
}
const khung = () => `<div class="hang dau2"><h2>Chỉnh game</h2></div><p class="nho">Sửa thoải mái: mọi thay đổi chỉ nằm ở bản nháp trên máy này. Người chơi chỉ bị ảnh hưởng khi bạn bấm Áp dụng.</p><div class="mucs">${Object.entries(MUC).map(([k, t]) => `<button data-muc="${k}" aria-pressed="${k === muc}">${t}</button>`).join('')}</div><div id="chinh">${{ kho, dot, quai, unit, hieu, goi, tudo, lich: banCu }[muc]()}</div><div class="thanh" id="thanh">${thanh()}</div>`;
const thanh = () => { const n = doi().length; return `<b>${n ? `${n} chỗ đã sửa, chưa áp dụng` : 'Chưa sửa gì'}</b><span class="hang"><button data-bonhap ${n ? '' : 'disabled'}>Bỏ sửa</button><button data-choithu>Tự chơi thử</button><button class="chinh" data-apdung ${n ? '' : 'disabled'}>Áp dụng</button></span>`; };
const luoi = L => `<div class="luoio">${L.map(([t, k]) => `<label>${t}${o(k, t)}</label>`).join('')}</div>`;
const maus = v => v === undefined ? '' : v >= .9 ? 'de' : v >= .5 ? 'vua' : v > 0 ? 'khokhan' : 'thua';
function kho() {
  const K = kq[w];
  return `${chonW()}<section class="muc"><h3>Cả World ${w + 1}</h3>${luoi([['Máu quái (%)', `w.${w}.mau`], ['Tốc độ quái (%)', `w.${w}.toc`], ['Vàng rơi (%)', `w.${w}.vang`], ['Vàng đầu trận', `w.${w}.dau`], ['Giây nghỉ giữa hai đợt, mọi world', 'c.nghi']])}<p class="nho">100% là mức gốc. 120% máu nghĩa là trâu hơn 20%.</p></section>
    <section class="muc"><div class="hang dau2"><h3>Từng màn</h3>${may ? `<span class="hang"><span class="nho" id="tiendo">Máy đang chơi...</span><button data-dungmay>Dừng</button></span>` : '<button data-maychoi>Cho máy chơi thử 10 màn</button>'}</div>
    <div class="bang cuon"><table><thead><tr><th>Màn</th><th>Máu quái (%)</th>${DOI.map(d => `<th>${d.ten}</th>`).join('')}</tr></thead><tbody>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'inf'].map(n => `<tr><td><b>${n === 'inf' ? 'Vô tận' : `${w + 1}-${n + 1}`}</b><br><span class="nho">${n === 'inf' ? '' : H.esc(makeStage(w, n).title.split(': ')[1])}</span></td><td>${o(`m.${w}-${n}.mau`)}</td>${DOI.map((_, d) => { const q = K?.o[`${n}.${d}`]; return `<td>${q ? `<span class="kqm ${maus(q.t / q.c)}">${q.t}/${q.c}</span> <span class="nho">${q.t ? `còn ${Math.round(q.m / q.t)} mạng` : `tới đợt ${Math.round(q.dot / q.c)}/${q.tong}`}</span>` : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="nho">${K ? `Số thắng trên 3 lượt máy chơi${K.cu !== chuKy() ? '. <b>Bạn đã sửa số sau lần chơi này, hãy chơi thử lại</b>' : ''}. ` : 'Máy chơi thử dùng đúng số ở bản nháp, chơi như người trung bình với bốn kiểu đội. '}Máy không khéo bằng người chơi giỏi, nên xem kết quả để so các màn với nhau.</p></section>`;
}
const TEN_TRUM = { 4: 'trumPhu', 9: 'boss' };
function dot() {
  const F = WORLDS[w].foes, D = DOT[w][man], t = TEN_TRUM[man], nhom = L => { const m = new Map(); for (const [x] of L) m.set(x, (m.get(x) || 0) + 1); return [...m].map(([x, n]) => `${n} ${F[x].name}`).join(', '); };
  return `${chonW()}<div class="chonw">${DOT[w].map((_, i) => { const n = doi().filter(k => k.startsWith(`d.${w}-${i}.`)).length; return `<button data-man="${i}" aria-pressed="${i === man}">${w + 1}-${i + 1}${n ? ' <i class="cham" title="Đã sửa"></i>' : ''}</button>`; }).join('')}</div>
    <p class="nho">Máu mỗi con quái bằng máu gốc của loài nhân hệ số của đợt. Muốn dán cả cột từ Excel thì bấm vào ô của đợt đầu rồi dán.</p>
    ${t && F[t] ? `<section class="muc"><h3>Máu trùm màn này</h3>${luoi([[F[t].name, `q.${w}.${t}.hp`]])}<p class="nho">Hệ số đợt không tác động lên trùm.</p></section>` : ''}
    <div class="bang cuon"><table class="tdot"><thead><tr><th>Đợt</th><th>Hệ số máu</th><th>Quái ra</th></tr></thead><tbody>${D.dot.map((q, i) => `<tr><td><b>Đợt ${i + 1}</b></td><td>${o(`d.${w}-${man}.${i + 1}`)}</td><td class="quaira">${nhom(q.L)}</td></tr>`).join('')}</tbody></table></div>`;
}
function quai() {
  const F = WORLDS[w].foes;
  return `${chonW()}<div class="bang cuon"><table><thead><tr><th>Quái</th><th>Máu</th><th>Tốc độ (ô/giây)</th><th>Vàng khi diệt</th><th>Mạng trừ khi lọt</th><th>Khiên (% máu)</th></tr></thead><tbody>${Object.entries(F).map(([m, f]) => `<tr><td><span class="tenq"><img src="../assets/foes/${f.art}.webp" alt="" loading="lazy"><span><b>${f.name}</b>${TRUM.includes(m) ? '<br><span class="nhan do">Trùm</span>' : f.elite ? '<br><span class="nhan">Tinh nhuệ</span>' : ''}</span></span></td>${['hp', 'toc', 'vang', 'mang', 'khien'].map(c => `<td>${o(`q.${w}.${m}.${c}`)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="nho">Máu thường và tinh nhuệ còn nhân thêm hệ số của từng đợt. Máu trùm là số thật.</p>`;
}
const xep = () => [...UNITS].sort((a, b) => BAC.indexOf(b.rarity) - BAC.indexOf(a.rarity) || a.id - b.id), oTen = u => `<td><span class="tenq"><img src="../assets/ava/${u.id === 8 ? 8 : String(u.id).padStart(2, '0')}.webp" alt="" loading="lazy"><span><b>${u.name}</b><br><span class="nhan b${u.rarity}">${u.rarity}</span></span></span></td>`;
function unit() {
  const L = xep(), t = oTen, c = (u, a) => a.map(k => `<td>${k === 'x.k' && !u.dmgUlt ? '' : o(k[0] === 'x' ? `x.${u.id}.${k.slice(2)}` : `u.${u.id}.${k}`)}</td>`).join(''), A = L.filter(u => u.dmg).map(u => ({ ...u, dmgUlt: ![15, 27, 36].includes(u.id) })), B = L.filter(u => !u.dmg);
  return `<div class="bang cuon"><table><thead><tr><th>Nhân vật</th><th>Giá đặt</th><th>Sát thương</th><th>Giây mỗi đòn</th><th>Tầm (ô)</th><th>Hồi tuyệt chiêu (giây)</th><th>Sát thương tuyệt chiêu (%)</th></tr></thead><tbody>${A.map(u => `<tr>${t(u)}${c(u, ['cost', 'dmg', 'cd', 'range', 'x.cd', 'x.k'])}</tr>`).join('')}</tbody></table></div>
    <h3 class="cach">Hỗ trợ và tạo vàng</h3><div class="bang cuon"><table><thead><tr><th>Nhân vật</th><th>Giá đặt</th><th>Tầm (ô)</th><th>Tăng sát thương (%)</th><th>Tăng tốc đánh (%)</th><th>Vàng mỗi đợt</th><th>Hồi tuyệt chiêu (giây)</th></tr></thead><tbody>${B.map(u => `<tr>${t(u)}${c(u, ['cost', 'range', 'buff', 'haste', 'gold', 'x.cd'])}</tr>`).join('')}</tbody></table></div><p class="nho">Mọi số là ở cấp 1, 0 sao. Cấp và sao nhân lên như cũ. Sát thương tuyệt chiêu là đúng con số ghi trong mô tả: đang 600, muốn thêm 150 thì gõ 750, mô tả trong game đổi thành 750%. Số khác của cùng chiêu (cấp cao, từng nhát) đổi theo cùng tỉ lệ.</p>`;
}
function hieu() {
  const doi2 = (u, a, b, don) => `<td><span class="cap">${o(`u.${u.id}.${a}`)}<i>${don}</i>${o(`u.${u.id}.${b}`)}<i>giây</i></span></td>`;
  return `<p class="nho cach">Hiệu ứng của đòn đánh thường. Ô đầu ghi 0 là bỏ hiệu ứng đó, ô giây không cần sửa. Gõ số vào ô đầu là gắn thêm cho nhân vật.</p>
    <div class="bang cuon"><table class="thieu"><thead><tr><th>Nhân vật</th><th>Chảy máu, đốt (mỗi giây)</th><th>Làm chậm</th><th>Choáng (tỉ lệ)</th><th>Chí mạng</th><th>Nổ lan (bán kính, sát thương)</th></tr></thead><tbody>${xep().filter(u => u.dmg).map(u => `<tr>${oTen(u)}${doi2(u, 'dot', 'dotT', 'trong')}${doi2(u, 'slow', 'slowT', '%, trong')}${doi2(u, 'stun', 'stunT', '%, trong')}<td><span class="cap">${o(`u.${u.id}.crit`)}<i>%</i></span></td><td>${u.kind === 'splash' ? `<span class="cap">${o(`u.${u.id}.r`)}<i>ô</i>${o(`u.${u.id}.lan`)}<i>%</i></span>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <p class="nho">Chảy máu là số ở cấp 1, mạnh lên theo cấp và sao. Chí mạng gây gấp đôi sát thương. Trùm chỉ bị chậm tối đa 40%, khó bị choáng hơn quái thường, và choáng xong thì miễn choáng 8 giây. Quái vừa hết choáng thì 1,5 giây sau mới choáng lại được. Đổi bán kính nổ thì vùng trúng đòn đổi theo, còn hình nổ giữ nguyên cỡ. Hiệu ứng riêng của tuyệt chiêu chưa sửa được ở đây.</p>`;
}
const tongTL = () => BAC.reduce((a, b) => a + gt(nhap, `t.tiLe.${b}`), 0);
const goi = () => `<section class="muc"><h3>Tỉ lệ triệu hồi (%)</h3>${luoi(BAC.map(b => [b, `t.tiLe.${b}`]))}<p id="tongtl" class="${Math.abs(tongTL() - 1) > 1e-6 ? 'loi' : 'nho'}">${chuTL()}</p></section>
  <section class="muc"><h3>Giá và bảo hiểm</h3>${luoi([['Giá 1 lượt (ngọc)', 't.gia.1'], ['Giá 10 lượt (ngọc)', 't.gia.10'], ['Chắc chắn ra SSR ở lượt', 't.bh.SSR'], ['Chắc chắn ra UR ở lượt', 't.bh.UR']])}</section>
  <section class="muc"><h3>Ngọc từ trận đấu</h3><div class="bang cuon"><table><thead><tr><th></th><th>World 1</th><th>World 2</th><th>World 3</th></tr></thead><tbody>${[['dau', 'Thắng lần đầu mỗi màn'], ['baSao', 'Lần đầu đủ 3 sao'], ['trum', 'Hạ trùm cuối lần đầu'], ['cay', 'Cày lại mỗi trận']].map(([k, t]) => `<tr><td>${t}</td>${[0, 1, 2].map(i => `<td>${o(`g.${k}.${i}`)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${luoi([['Số trận cày có ngọc mỗi ngày', 'g.cayNgay.0']])}</section>
  <section class="muc"><h3>Vàng tài khoản từ trận đấu</h3>${luoi([['Thắng lần đầu mỗi màn', 'g.vang.dau'], ['Mỗi trận thắng lại', 'g.vang.thang']])}<p class="nho">Dùng để mua đồ cho avatar.</p></section>
  <section class="muc"><h3>Điểm danh 7 ngày (ngọc)</h3>${luoi(DIEM_DANH.map((_, i) => [`Ngày ${i + 1}`, `g.dd.${i}`]))}</section><section class="muc"><h3>Nhiệm vụ mỗi ngày (ngọc)</h3>${luoi(NHIEM_VU.map(q => [q.ten, `g.nv.${q.ma}`]))}</section>`;
const NGAN = { toc: 'Tóc', do: 'Đồ', phukien: 'Phụ kiện' }, giaBan = k0 => { const v = c => gt(nhap, `${k0}.${c}`), t = Date.now() / 1000, g = v('giam') && (!v('gden') || t < v('gden')) ? v('giam') : 0; return `<b>${giaSau(v('gia'), g).toLocaleString('vi-VN')}</b> vàng${v('den') ? t >= v('den') ? '<br><span class="nhan do">Đã hết hạn bán</span>' : '<br><span class="nhan">Giới hạn</span>' : ''}`; };
const tudo = () => `<p class="nho cach">Giá tính bằng vàng tài khoản. Ghi phần trăm vào ô Giảm là món đó có nhãn giảm giá và giá cũ bị gạch. Chọn giờ ở ô Bán tới là món đó có nhãn Giới hạn kèm đồng hồ đếm ngược, hết giờ thì người chưa mua không thấy nữa, người đã mua vẫn giữ. Để trống ô giờ là không hẹn.</p>
  ${Object.entries(NGAN).map(([n, t]) => `<section class="muc"><h3>${t}</h3><div class="bang cuon"><table class="ttudo"><thead><tr><th>Món</th><th>Giá (vàng)</th><th>Giảm (%)</th><th>Giảm tới</th><th>Bán tới</th><th>Người chơi thấy</th></tr></thead><tbody>${Object.entries(HANG[n]).map(([ma, h]) => { const k = `a.${n}.${ma}`; return `<tr><td><b>${h.ten}</b></td>${['gia', 'giam', 'gden', 'den'].map(c => `<td>${o(`${k}.${c}`)}</td>`).join('')}<td data-thay="${k}">${giaBan(k)}</td></tr>`; }).join('')}</tbody></table></div></section>`).join('')}`;
const chuTL = () => Math.abs(tongTL() - 1) > 1e-6 ? `Bốn số phải cộng lại bằng 100, đang là ${String(tron(tongTL() * 100)).replace('.', ',')}` : 'Cộng lại đúng 100%.';
function banCu() {
  const san = BAN_SAN.map((b, i) => { const n = khac({ ...nhap, ...b.ch }, nhap).length; return `<section class="muc hang dau2 ban"><div><b>${b.ten}</b><br><span class="nho">${b.phu}</span><br><span class="nho">${n ? `Sẽ sửa ${n} chỗ, các số khác giữ nguyên` : 'Đã có đủ trong bản nháp'}</span></div>${n ? `<button data-bansan="${i}">Đưa vào bản nháp</button>` : ''}</section>`; }).join('');
  const hang = (so, ch, tt, phu) => { const L = khac(ch, dang); return `<section class="muc hang dau2 ban"><div><b>${tt}</b><br><span class="nho">${phu}</span><br>${so === nen ? '<span class="nhan xanh">Đang chạy</span>' : `<span class="nho">Khác bản đang chạy ${L.length} chỗ${L.length ? `: ${H.esc(L.slice(0, 3).map(ten).join('; '))}${L.length > 3 ? '...' : ''}` : ''}</span>`}</div>${so === nen ? '' : `<button data-dungban="${so}">Đưa vào bản nháp</button>`}</section>`; };
  return `<h3 class="cach">Bản soạn sẵn</h3>${san}<h3 class="cach">Bản đã áp dụng</h3><p class="nho">Đưa một bản cũ vào bản nháp, xem lại, rồi bấm Áp dụng là quay về bản đó.</p>${lich.map(b => hang(b.so, loc(b.ch), `Bản ${b.so}, ${H.gio(b.luc)}`, `${H.esc(b.ly_do)} (${H.esc(b.email)})`)).join('')}${hang(0, {}, 'Số gốc trong code', 'Lúc chưa chỉnh gì')}`;
}
const veLai = () => { const m = document.querySelector('#chinh'); if (m) { const x = m.querySelector('.cuon')?.scrollLeft; m.innerHTML = { kho, dot, quai, unit, hieu, goi, tudo, lich: banCu }[muc](); if (x && m.querySelector('.cuon')) m.querySelector('.cuon').scrollLeft = x; } veThanh(); }, veThanh = () => { const t = document.querySelector('#thanh'); if (t) t.innerHTML = thanh(); };

/* ---------- máy chơi thử ---------- */
const chuKy = () => JSON.stringify(Object.entries(nhap).filter(([k]) => 'wmquxcd'.includes(k[0])).sort());
function dungMay() { may?.forEach(t => t.terminate()); may = null; }
// luồng riêng không đọc được bảng phiên bản, nên làm mới các file của nó trước để máy chơi đúng bản game đang chạy
let moiFile = null; const lamMoi = () => moiFile ||= Promise.all(['./tho-choi.js', ...Object.keys(JSON.parse(document.querySelector('script[type=importmap]')?.textContent || '{"imports":{}}').imports)].map(f => fetch(f, { cache: 'no-cache' }).catch(() => {})));
async function mayChoi() {
  H.bao('Máy bắt đầu chơi thử'); await lamMoi(); if (may) return;
  const W0 = w, viec = [], K = kq[W0] = { cu: chuKy(), o: {} }; for (let i = 0; i < 3; i++) for (let n = 0; n < 10; n++) for (let d = 0; d < DOI.length; d++) viec.push({ w: W0, n, d, i }); const tong = viec.length; let xong = 0;
  may = Array.from({ length: Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) }, () => { const t = new Worker(new URL('./tho-choi.js', import.meta.url), { type: 'module', name: JSON.stringify({ ch: nhap }) }), giao = () => viec.length && t.postMessage(viec.shift());
    t.onerror = () => { if (!may) return; dungMay(); delete kq[W0]; H.bao('Trình duyệt này không chạy được máy chơi thử'); veLai(); };
    t.onmessage = e => { if (!may?.includes(t)) return; const r = e.data; if (!r.san) { const q = K.o[`${r.n}.${r.d}`] ||= { c: 0, t: 0, m: 0, dot: 0, tong: r.tong }; q.c++; q.t += r.thang; q.m += r.mang; q.dot += r.dot; xong++; const p = document.querySelector('#tiendo'); if (p) p.textContent = `Máy đang chơi ${xong}/${tong}`; if (xong === tong) { dungMay(); H.bao('Máy đã chơi thử xong'); } if (xong === tong || xong % 12 === 0) if (muc === 'kho' && !document.activeElement?.dataset?.k) veLai(); } giao(); }; return t; }); veLai();
}
/* ---------- sự kiện ---------- */
// các đợt của cùng một màn gộp thành một dòng cho dễ đọc
function gom(L) {
  const M = new Map(), r = []; for (const k of L) { const g = k[0] === 'd' ? k.split('.')[1] : k; if (!M.has(g)) { M.set(g, []); r.push(g); } M.get(g).push(k); }
  return r.map(g => { const l = M.get(g), v = (ch, k) => chu(k, gt(ch, k)), day = ch => [...new Set([l[0], l.at(-1)])].map(k => v(ch, k)).join(' tới '); if (l.length === 1) return [ten(l[0]), v(dang, l[0]), v(nhap, l[0])]; l.sort((a, b) => a.split('.')[2] - b.split('.')[2]); const [x, n] = g.split('-'); return [`Màn ${+x + 1}-${+n + 1}, hệ số máu ${l.length} đợt`, day(dang), day(nhap)]; });
}
// dán cả cột số từ Excel vào các đợt nối tiếp
export function dan(e) {
  const k = e.target.dataset?.k; if (!k?.startsWith('d.')) return; const V = e.clipboardData.getData('text').trim().split(/\r?\n/).map(x => x.trim()); if (V.length < 2) return; e.preventDefault();
  const [, m, dau] = k.split('.'), O = V.map((_, i) => document.querySelector(`[data-k="d.${m}.${+dau + i}"]`)), S = V.map(x => /^\d+([.,]\d+)?$/.test(x) ? +x.replace(',', '.') : NaN); if (O.includes(null)) return H.bao(`Bạn dán ${V.length} số nhưng từ đợt ${dau} chỉ còn ${O.indexOf(null)} đợt, chưa dán gì`); if (S.some(v => !hopLe(k, v))) return H.bao('Có dòng không phải số hợp lệ, chưa dán gì');
  O.forEach((x, i) => { x.value = S[i]; sua({ target: x }); }); H.bao(`Đã dán ${V.length} đợt`);
}
export function sua(e) {      // đang gõ trong một ô số
  const k = e.target.dataset.k; if (!k) return false; const v = laGio(k) ? e.target.value ? Math.floor(new Date(e.target.value) / 1000) : 0 : laK(k) ? e.target.value / he(k) : tron(e.target.value / he(k)), hop = e.target.closest('.os'), dung = laGio(k) ? !e.target.validity.badInput && hopLe(k, v) : e.target.value !== '' && hopLe(k, v), g = gioiHan(k); hop.classList.toggle('hong', !dung);
  // ô giây của một hiệu ứng đang tắt (ô đầu bằng 0) thì ghi gì cũng được, coi như số gốc
  const cap = k.match(/^(u\.\d+\.(?:dot|slow|stun))(T?)$/); if (cap) { const oT = document.querySelector(`[data-k="${cap[1]}T"]`), tat = cap[2] ? !gt(nhap, cap[1]) : dung && !v; if (cap[2] && !dung && tat) { delete nhap[k]; hop.classList.remove('hong', 'moi'); giu(); veThanh(); return true; } if (!cap[2] && oT && dung) { const h = oT.closest('.os'); if (tat) { delete nhap[`${cap[1]}T`]; h.classList.remove('hong', 'moi'); oT.value = hien(`${cap[1]}T`, goc(`${cap[1]}T`)); } else if (+oT.value === 0) { oT.value = hien(`${cap[1]}T`, gt(nhap, `${cap[1]}T`)); h.classList.remove('hong'); } } }
  if (!dung) { hop.querySelector('small').textContent = `từ ${chu(k, g[0])} tới ${chu(k, g[1])}${g[2] ? ', số tròn' : ''}`; return true; } if (Math.abs(v - goc(k)) < 1e-9) delete nhap[k]; else nhap[k] = v; hop.classList.toggle('k0', !v); hop.classList.toggle('moi', Math.abs(v - gt(dang, k)) > 1e-9); hop.querySelector('small').textContent = `đang là ${chu(k, gt(dang, k))}`;
  if (k[0] === 'a') { const h = k.slice(0, k.lastIndexOf('.')), p = document.querySelector(`[data-thay="${h}"]`); if (p) p.innerHTML = giaBan(h); }
  if (k.startsWith('t.tiLe')) { const p = document.querySelector('#tongtl'); p.textContent = chuTL(); p.className = Math.abs(tongTL() - 1) > 1e-6 ? 'loi' : 'nho'; } giu(); veThanh(); return true;
}
export function bam(D) {
  if (D.muc) { muc = D.muc; if (muc === 'lich') H.ve(); else { document.querySelectorAll('[data-muc]').forEach(b => b.setAttribute('aria-pressed', b.dataset.muc === muc)); veLai(); } } else if (D.w) { w = +D.w; veLai(); } else if (D.man) { man = +D.man; veLai(); } else if (D.bansan) { nhap = loc({ ...nhap, ...BAN_SAN[D.bansan].ch }); giu(); veLai(); H.bao('Đã đưa vào bản nháp, chưa áp dụng'); } else if ('maychoi' in D) mayChoi(); else if ('dungmay' in D) { dungMay(); veLai(); }
  else if ('choithu' in D) { giu(); window.open('../?nhap', '_blank', 'noopener'); }
  else if ('bonhap' in D) H.hoi('<h2>Bỏ hết chỗ đã sửa?</h2><p>Bản nháp quay về giống bản đang chạy.</p>', 'Bỏ hết', async () => { nhap = { ...dang }; giu(); veLai(); }, 1);
  else if (D.dungban) { nhap = D.dungban === '0' ? {} : loc(lich.find(b => b.so === +D.dungban).ch); giu(); veLai(); H.bao('Đã đưa vào bản nháp, chưa áp dụng'); }
  else if ('apdung' in D) {
    if (document.querySelector('.os.hong')) return H.bao('Có ô ghi số chưa đúng, hãy sửa ô viền đỏ trước') || true; if (Math.abs(tongTL() - 1) > 1e-6) return H.bao('Tỉ lệ triệu hồi chưa cộng lại đủ 100%') || true; const dong = gom(doi());
    H.hoi(`<h2>Áp dụng cho mọi người chơi?</h2><ul class="dsdoi">${dong.map(([t, a, b]) => `<li>${H.esc(t)}: ${a} thành <b>${b}</b></li>`).join('')}</ul><p>Người đang trong trận chơi nốt với số cũ. Lần sau họ vào sảnh là có số mới.</p><label>Lý do <small>ghi vào nhật ký</small><input name="ly_do" maxlength="200" autocomplete="off"></label>`, 'Áp dụng', async d => { const r = await H.goi('ap_dung', { ch: nhap, nen, ly_do: d.ly_do, doi: dong.slice(0, 60) }, 'quan_tri_chinh'); if (!r.ok) return H.loiChu(r); dang = { ...nhap }; nen = r.so; giu(); H.bao(`Đã áp dụng bản ${r.so}`); H.ve(); });
  } else return false; return true;
}
export const dungLai = () => { dungMay(); };
