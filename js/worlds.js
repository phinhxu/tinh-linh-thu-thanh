// Ba thế giới của chế độ đi cảnh và chế độ vô tận: đường đi, hình quái, cách xếp màn. Số cân bằng nằm ở js/cau-hinh.js.
import { SPEED_SCALE } from './data.js';
import { CO_BAN_DO } from './tuy-chinh.js';
import { O, VANG_DAU, NGHI, NHAN_MAU, NHAN_VANG, QUAI_1, QUAI_2, SAO } from './cau-hinh.js';
import DOT_1 from './dot-rung.js';
import DOT_2 from './dot-bien.js';

// vai trò quái: basic thường, runner chạy nhanh, tank trâu, fly bay, special có khả năng riêng, boss trùm
const ROLE = {
  basic:   { hp: 1,   spd: 2.1,  gold: 9,   size: .85 },
  runner:  { hp: .6,  spd: 3.6,  gold: 9,   size: .75 },
  tank:    { hp: 3.6, spd: 1.35, gold: 22,  size: 1.15 },
  fly:     { hp: .85, spd: 2.7,  gold: 12,  size: .8, fly: true },
  special: { hp: 1.8, spd: 1.8,  gold: 18,  size: 1 },
  mini:    { hp: .45, spd: 2.8,  gold: 4,   size: .5 },
  boss:    { hp: 24,  spd: 1.15, gold: 160, size: 2, boss: true },
};
const foe = (role, art, name, color, note = '', x = {}) => ({ ...ROLE[role], role, art, name, color, note, ...x, spd: ROLE[role].spd * SPEED_SCALE });

// World 1 và 2: số liệu ở js/cau-hinh.js, đợt quái ở js/dot-rung.js và js/dot-bien.js. Ở đây chỉ có tên, hình và cỡ
// [hình, tên, màu, ghi chú, cỡ, thêm]
const HINH_1 = {
  basic: ['ech', 'Ếch Cỏ', '#3fcf95', 'Quái thường', .85], runner: ['tho', 'Thỏ Rừng', '#e9c99a', 'Chạy rất nhanh, ít máu', .75], tank: ['goc', 'Gốc Cây Già', '#8f6236', 'Trâu, đi chậm, khó làm chậm', 1.15], fly: ['ong', 'Ong Vò Vẽ', '#ffb41f', 'Bay trên cao', .8, { fly: true }],
  special: ['namlang', 'Nấm Thầy Lang', '#c86aff', 'Hồi máu cho quái đứng gần', 1, { db: true }], rua: ['rua', 'Rùa Rêu', '#7fae78', 'Khiên bằng 60% máu, phải phá khiên trước', 1.05, { db: true }], nhen: ['nhen', 'Nhện Gai', '#a85aff', 'Phun tơ làm chậm tốc đánh của nhân vật', .95, { db: true }], slime: ['slime', 'Slime Rừng', '#5fe08a', 'Chết thì tách thành 2 Slime con', .95, { db: true }], mini: ['slime', 'Slime Con', '#8ff0a8', '', .55, { role: 'mini' }], dom: ['dom', 'Ma Đom Đóm', '#8a9aff', 'Né 30% đòn đánh đơn mục tiêu', .8, { db: true }],
  basicE: ['ech', 'Ếch Cỏ Tinh Nhuệ', '#ffcf5a', 'Có khiên, máu gấp 3', 1.19], runnerE: ['tho', 'Thỏ Rừng Tinh Nhuệ', '#ff8ac8', 'Chạy nhanh hơn nữa', .95], tankE: ['goc', 'Gốc Cây Già Tinh Nhuệ', '#ffcf5a', 'Giáp đá, giảm 20% sát thương nhận', 1.45], flyE: ['ong', 'Ong Vò Vẽ Tinh Nhuệ', '#ff7a2a', 'Bay nhanh hơn', 1.05, { fly: true }], specialE: ['namlang', 'Nấm Thầy Lang Tinh Nhuệ', '#ff6a8a', 'Hồi 12% máu mỗi lần', 1.3], ruaE: ['rua', 'Rùa Rêu Tinh Nhuệ', '#ffb02e', 'Khiên bằng 100% máu', 1.35],
  boss: ['gauchua', 'Gấu Chúa Rừng Già', '#6fd86a', 'Trùm 3 giai đoạn, không bị đẩy, kéo hay dịch chuyển', 1.75, { boss: true, cao: 2.85 }],
};
const HINH_2 = {
  basic: ['cua', 'Cua Đỏ', '#ff6a4a', 'Quái thường', .85], runner: ['muiten', 'Cá Mũi Tên', '#4fd8ff', 'Lướt rất nhanh', .75], tank: ['ruada', 'Rùa Đá', '#6f9fa8', 'Rất trâu, đi chậm', 1.15], noc: ['noc', 'Cá Nóc Giáp', '#ffc24a', 'Giáp chặn 5 đòn đầu, độc, đốt, chảy máu xuyên giáp', .95, { db: true }], fly: ['sua', 'Sứa Trôi', '#e08aff', 'Trôi trên cao', .9, { fly: true }],
  special: ['sanho', 'San Hô Sống', '#ff7fa8', 'Hồi máu cho quái đứng gần', 1, { db: true }], muc: ['mucoi', 'Mực Khói', '#7a5aff', 'Phun mực làm nhân vật giảm tầm đánh', .95, { db: true }],
  basicE: ['cua', 'Cua Đỏ Tinh Nhuệ', '#ffcf5a', 'Vỏ vàng, giảm 20% sát thương nhận', 1.19], tankE: ['ruada', 'Rùa Đá Tinh Nhuệ', '#ffcf5a', 'Mai phát sáng, giảm 25% sát thương nhận', 1.5], nocE: ['noc', 'Cá Nóc Tinh Nhuệ', '#ff5a4a', 'Giáp đỏ chặn 10 đòn đầu', 1.25],
  trumPhu: ['cuahoang', 'Cua Hoàng Đế', '#ff5a3a', 'Trùm phụ màn 2-5, đập càng làm choáng nhân vật đứng gần', 1.35, { boss: true, cao: 1.75 }], boss: ['bachtuoc', 'Bạch Tuộc Khổng Lồ', '#a05aff', 'Trùm 3 giai đoạn: quật xúc tu, phun mực, quấn nhân vật', 1.75, { boss: true, cao: 2.5 }],
};
const dung = (H, Q, w) => Object.fromEntries(Object.entries(H).map(([k, [art, name, color, note, size, x = {}]]) => { const q = Q[k], E = k.endsWith('E'); return [k, { role: k, art, name, color, note, size, ...(E && { elite: true, db: true }), ...x, goc: 1, hp: q.hp * NHAN_MAU[w], spd: q.toc * O, gold: Math.round(q.vang * NHAN_VANG[w]), mang: q.mang, trong: q.trong || 0, khien: q.khien, shield: q.giap, giam: q.giam, khangCham: q.khangCham, khangChoang: q.khangChoang, ne: q.ne, split: q.tach,
  ...(q.hoi && { heal: q.hoi.muc, healMoi: q.hoi.moi, healR: q.hoi.tam * O }), ...(q.to && { to: { loai: 'cham', muc: q.to.cham, keo: q.to.keo, hoi: q.to.hoi, xa: q.to.tam * O } }), ...(q.mu && { to: { loai: 'tam', muc: q.mu.giam, keo: q.mu.keo, hoi: q.mu.hoi, xa: q.mu.tam * O, ca: 1 } }), ...(q.pha && { pha: { ...q.pha, toc: q.pha.tocPha.map(t => t / q.toc), kn: q.pha.kn.map(l => l.map(n => ({ ...n, r: (n.tam || 0) * O }))) } }) }]; }));

export const WORLDS = [
  { name: 'Rừng', full: 'Rừng Thì Thầm', core: "Tinh thể rừng", theme: 'forest', gems: 0, ground: '#86d95c', hill: '#5fbf45', path: '#f6dc9c', edge: '#e0a868', sky: '#d4f4ff', zenith: '#4fb4f5', fog: [170, 520], foes: dung(HINH_1, QUAI_1, 0) },
  { name: 'Thủy Cung', full: 'Thủy Cung Lãng Quên', core: "Viên ngọc trai", theme: 'ocean', gems: 40, ground: '#e2d3a0', hill: '#4a8fa8', path: '#b98f5c', edge: '#8a6a44', sky: '#3f9cc8', zenith: '#0d3f7a', fog: [55, 190], foes: dung(HINH_2, QUAI_2, 1) },
  { name: 'Tiệm bánh', full: 'Tiệm Làm Bánh', core: "Bánh kem dâu", theme: 'bakery', gems: 80, ground: '#fff0dc', hill: '#f6c8cf', path: '#7a4a30', edge: '#e8b070', sky: '#ffe6e0', zenith: '#ffc4cf', fog: [130, 330],
    foes: { basic: foe('basic', 'cookie', 'Bánh Quy', '#c98a4a', 'Quái thường'), runner: foe('runner', 'baguette', 'Bánh Mì Chạy', '#e8b05a', 'Chạy rất nhanh'), tank: foe('tank', 'cake', 'Bánh Kem Tầng', '#ff9ab8', 'Trâu, đi chậm'), fly: foe('fly', 'donut', 'Donut Bay', '#ff7fb0', 'Bay'),
      special: foe('special', 'cupcake', 'Cupcake Mẹ', '#8fe0d0', 'Chết thì tách thành 3 cupcake con', { split: 3 }), mini: foe('mini', 'cupcake', 'Cupcake Con', '#8fe0d0'), boss: foe('boss', 'gingerbread', 'Vua Bánh Gừng', '#a8622e', 'Trùm') } },
];

// 10 kiểu đường đi, từ ngắn tới dài. Mỗi thế giới lật hoặc đảo chiều để không trùng nhau
const LAYOUT = [
  [[-46,-14],[-10,-14],[-10,14],[46,14]],
  [[-46,16],[-20,16],[-20,-16],[20,-16],[20,16],[46,16]],
  [[-46,-18],[-24,-18],[-24,12],[-4,12],[-4,-14],[18,-14],[18,14],[46,14]],
  [[-46,0],[-30,0],[-30,22],[-8,22],[-8,-22],[12,-22],[12,10],[30,10],[30,-12],[46,-12]],
  [[-46,20],[-32,20],[-32,-18],[-12,-18],[-12,6],[8,6],[8,-20],[30,-20],[30,18],[46,18]],
  [[-46,0],[-34,0],[-34,-22],[-14,-22],[-14,22],[14,22],[14,-22],[34,-22],[34,0],[46,0]],
  [[-46,22],[-8,22],[-8,4],[-32,4],[-32,-18],[10,-18],[10,18],[32,18],[32,-6],[46,-6]],
  [[-46,-22],[30,-22],[30,0],[-28,0],[-28,22],[46,22]],
  [[-46,-14],[-36,-14],[-36,20],[-20,20],[-20,-22],[-4,-22],[-4,20],[12,20],[12,-22],[28,-22],[28,14],[46,14]],
  [[-46,-24],[36,-24],[36,22],[-30,22],[-30,-8],[16,-8],[16,6],[-8,6]],
];
const variant = p => [...p].reverse().map(([x, z]) => [-x, z]);
// World 1 và 2: đường tính thẳng bằng mét, dài 36 tới 62 ô, luôn có đoạn gấp khúc để trùm nằm trong tầm đánh hơn 30 giây. Hai đoạn song song cách nhau ít nhất 11 mét để đặt được nhân vật ở giữa
const DUONG_1 = [
  [[-30,-9],[6,-9],[6,9],[32,9]],
  [[-32,11],[-13,11],[-13,-9],[11,-9],[11,11],[28,11]],
  [[-32,-13],[-17,-13],[-17,9],[1,9],[1,-9],[19,-9],[19,9],[32,9]],
  [[-34,0],[-20,0],[-20,13],[-4,13],[-4,-12],[12,-12],[12,8],[30,8]],
  [[-24,-13],[20,-13],[20,0],[-12,0],[-12,13],[12,13]],
  [[-32,0],[-20,0],[-20,-13],[-5,-13],[-5,12],[11,12],[11,-9],[28,-9]],
  [[-30,13],[-3,13],[-3,1],[-22,1],[-22,-12],[8,-12],[8,8],[24,8]],
  [[-28,-15],[17,-15],[17,-2],[-18,-2],[-18,11],[14,11]],
  [[-32,-6],[-22,-6],[-22,12],[-9,12],[-9,-12],[4,-12],[4,12],[17,12],[17,-6],[28,-6]],
  [[-27,-15],[20,-15],[20,-2],[-16,-2],[-16,12],[16,12]],
];
const DUONG_2 = [
  [[-32,8],[-6,8],[-6,-10],[30,-10]],
  [[-32,-10],[-12,-10],[-12,10],[12,10],[12,-8],[30,-8]],
  [[-30,-14],[-8,-14],[-8,2],[-24,2],[-24,15],[10,15],[10,0],[26,0]],
  [[-32,12],[-18,12],[-18,-10],[0,-10],[0,10],[18,10],[18,-8],[30,-8]],
  [[-28,14],[18,14],[18,1],[-15,1],[-15,-12],[14,-12]],
  [[-32,-4],[-20,-4],[-20,13],[-4,13],[-4,-13],[12,-13],[12,8],[28,8]],
  [[-34,13],[-14,13],[-14,0],[4,0],[4,13],[20,13],[20,-6],[32,-6]],
  [[-32,-14],[-12,-14],[-12,0],[6,0],[6,-14],[22,-14],[22,8],[32,8]],
  [[-34,-13],[-20,-13],[-20,2],[-2,2],[-2,-12],[14,-12],[14,10],[30,10]],
  [[-27,14],[20,14],[20,1],[-16,1],[-16,-13],[16,-13]],
];
// lối vào thứ hai của màn 2-7, 2-8, 2-9: đi riêng một đoạn rồi nhập vào đường chính ở đỉnh thứ mấy
const LOI_B = { 6: [[[-34,-14],[-14,-14]], 2], 7: [[[-32,14],[-12,14]], 2], 8: [[[-34,16],[-20,16]], 2] };
export const STAGE_COUNT = 10;
const WAVE_N = [5, 6, 7, 8, 10, 10, 11, 12, 13, 15];
// World 3: hệ số máu quái từng màn, cân bằng bằng máy chơi tự động (World 1 và 2 lấy trong js/dot-*.js)
export const HP = [
  [],
  [],
  [3.6, 3.5, 7, 6.5, 3.2, 8, 10, 9.5, 11, 2.4],
];
export const HP_INF = [1, 1.2, 1.4];

function waveOf(w, power, last, boss) {   // power: độ sâu trong hành trình, mở dần loại quái
  const out = [], add = (t, n, gap) => { for (let i = 0; i < n; i++) out.push([t, gap]); };
  if (boss) add('boss', Math.min(3, boss), 2);
  if (power >= 3 && w >= 4 && w % 2 === 0) add('tank', Math.min(9, 1 + Math.floor(w / 4)), 1.2);
  add('basic', Math.min(18, 4 + Math.floor(w * .9)), .75);
  if (power >= 5 && w >= 4 && w % 3 !== 0) add('special', Math.min(7, 1 + Math.floor(w / 5)), 1.1);
  if (power >= 2 && w >= 3) add('runner', Math.min(14, 2 + Math.floor(w * .6)), .5);
  if (power >= 4 && w >= 3 && w % 2) add('fly', Math.min(12, 2 + Math.floor(w / 2)), .7);
  if (last && !boss) add('tank', 2 + Math.floor(power / 4), 1);
  return out;
}
// đọc một đợt trong js/dot-*.js thành { k: hệ số máu, v: vàng thưởng, L: [[loài, giây chờ sau khi con này ra, lối vào]] }
const docDot = s => { const [dau, sau] = s.split(' | '), [k, v] = dau.split(' ').map(Number), T = []; for (const q of sau.split('; ')) { const [t, n, g, b, l] = q.split(' '); for (let i = 0; i < +n; i++) T.push([+b + i * +g, t, l === 'B' ? 1 : 0]); } T.sort((a, b) => a[0] - b[0]); return { k, v, dau: T[0][0], L: T.map(([t, x, l], i) => [x, +((T[i + 1]?.[0] ?? t) - t).toFixed(3), l]) }; };
const DOT = [DOT_1, DOT_2].map(D => D.map(m => ({ ...m, dot: m.dot.map(docDot) })));
// vô tận của World 1 và 2: mỗi đợt bốc quái theo trọng số trong js/cau-hinh.js, loài khó mở dần; cứ 5 đợt có tinh nhuệ, cứ 10 đợt có trùm. Cùng số đợt thì luôn ra cùng một bầy
const MO = { basic: 1, runner: 2, tank: 3, fly: 4, noc: 4, special: 6, rua: 7, nhen: 8, muc: 8, slime: 9, dom: 10 };
const voTan = (foes, k) => { let sd = k * 7919 + 13; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, L = Object.entries(foes).filter(([t, f]) => f.trong && k >= MO[t]), tong = L.reduce((a, [, f]) => a + f.trong, 0), g = Math.max(.55, 1.5 - k * .05), out = [], tn = Object.keys(foes).filter(t => foes[t].elite); if (k % 10 === 0) out.push(['boss', 2, 0]); if (k % 5 === 0) for (let i = 0; i < 1 + Math.floor(k / 15); i++) out.push([tn[(k / 5 + i) % tn.length], 1.6, 0]); for (let i = 0, n = Math.min(30, 9 + k); i < n; i++) { let r = rnd() * tong; out.push([L.find(([, f]) => (r -= f.trong) <= 0)?.[0] || 'basic', g, 0]); } return out; };
const heSoInf = k => .8 * Math.pow(1.17, Math.min(k, 20) - 1) * Math.pow(1.1, Math.max(0, k - 20));
// n: 0..9 là màn đi cảnh, 'inf' là vô tận
export function makeStage(w, n) {
  const W = WORLDS[w], inf = n === 'inf', M = Math.max(1, Math.min(1.6, CO_BAN_DO[w] || 1)), vang = VANG_DAU[w];
  if (w < 2) {
    const D = DOT[w][inf ? 9 : n], pts = (w ? DUONG_2 : DUONG_1)[inf ? 8 : n], b = w === 1 && !inf && LOI_B[n], at = k => D.dot[Math.min(k, D.dot.length) - 1];
    return { ...W, M, w, n, inf, vang, nghi: NGHI, goc: 1, waves: inf ? Infinity : D.dot.length, seed: 11 + w * 97 + (inf ? 77 : n * 13), title: inf ? `${W.name}, Vô tận` : `${W.name} ${w + 1}-${n + 1}: ${D.ten}`, kn: inf ? 0 : D.kn, pts, pts2: b ? [...b[0], ...pts.slice(b[1])] : null,
      list: k => inf ? voTan(W.foes, k) : at(k).L, thuong: k => inf ? 20 + 5 * Math.min(k, 20) : at(k).v, hpAt: k => inf ? heSoInf(k) : at(k).k, trumK: k => inf ? heSoInf(k) / heSoInf(12) : 1, bossHp: 1 };
  }
  const waves = inf ? Infinity : WAVE_N[n], power = inf ? 9 : n + 1 + w * 2, hp = inf ? HP_INF[w] : HP[w][n], ease = 1 - (M - 1) * .34;   // đường dài hơn nên quái đi nhanh hơn, ít máu hơn một chút
  const foes = Object.fromEntries(Object.entries(W.foes).map(([k, f]) => [k, { ...f, spd: f.spd * (1 + (M - 1) * .5) }]));
  return { ...W, foes, M, w, n, inf, vang, nghi: NGHI, waves, seed: 11 + w * 97 + (inf ? 77 : n * 13), title: inf ? `${W.name}, Vô tận` : `${W.name} ${w + 1}-${n + 1}`, kn: inf ? 0 : 700 + 30 * n, pts: variant(LAYOUT[inf ? 4 + w : n]).map(([x, z]) => [x * M, z * M]),
    list: k => waveOf(k, power, k === waves, inf ? (k % 5 ? 0 : 1 + Math.floor(k / 20)) : k === waves && (n === 4 || n === 9) ? 1 : 0),
    hpAt: k => NHAN_MAU[w] * ease * 30 * hp * (inf ? Math.pow(1.21, Math.min(k, 20) - 1) * Math.pow(1.13, Math.max(0, k - 20)) : Math.pow(1.22, k - 1)), bossHp: n === 9 ? 1.6 : n === 4 ? .8 : 1 };
}
export const starsFor = lives => lives >= SAO[0] ? 3 : lives >= SAO[1] ? 2 : 1;
