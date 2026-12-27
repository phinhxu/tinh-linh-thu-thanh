// Bốn thế giới của chế độ đi cảnh và chế độ vô tận: đường đi, hình quái, cách xếp màn. Số cân bằng nằm ở js/cau-hinh.js.
import { CO_BAN_DO } from './tuy-chinh.js';
import { O, VANG_DAU, NGHI, NHAN_MAU, NHAN_TOC, NHAN_VANG, NHAN_MAN, QUAI_1, QUAI_2, QUAI_3, QUAI_4, SAO } from './cau-hinh.js';
import DOT_1 from './dot-rung.js';
import DOT_2 from './dot-bien.js';
import DOT_3 from './dot-banh.js';
import DOT_4 from './dot-sa-mac.js';
import { CH } from './chinh-xa.js';
import { datSo } from './chinh.js';

// Số liệu quái ở js/cau-hinh.js, đợt quái ở js/dot-rung.js, js/dot-bien.js, js/dot-banh.js, js/dot-sa-mac.js. Ở đây chỉ có tên, hình và cỡ
// [hình, tên, màu, ghi chú, cỡ, thêm]
const HINH_1 = {
  basic: ['ech', 'Ếch Cỏ', '#3fcf95', 'Quái thường', .85], runner: ['tho', 'Thỏ Rừng', '#e9c99a', 'Chạy rất nhanh, ít máu', .75], tank: ['goc', 'Gốc Cây Già', '#8f6236', 'Trâu, đi chậm, khó làm chậm', 1.15], fly: ['ong', 'Ong Vò Vẽ', '#ffb41f', 'Bay trên cao', .8, { fly: true }],
  special: ['namlang', 'Nấm Thầy Lang', '#c86aff', 'Hồi máu cho quái đứng gần', 1, { db: true }], rua: ['rua', 'Rùa Rêu', '#7fae78', 'Khiên bằng {khien} máu, phải phá khiên trước', 1.05, { db: true }], nhen: ['nhen', 'Nhện Gai', '#a85aff', 'Phun tơ làm chậm tốc đánh của nhân vật', .95, { db: true }], slime: ['slime', 'Slime Rừng', '#5fe08a', 'Chết thì tách thành 2 Slime con', .95, { db: true }], mini: ['slime', 'Slime Con', '#8ff0a8', '', .55, { role: 'mini' }], dom: ['dom', 'Ma Đom Đóm', '#8a9aff', 'Né 30% đòn đánh đơn mục tiêu', .8, { db: true }],
  basicE: ['ech', 'Ếch Cỏ Tinh Nhuệ', '#ffcf5a', 'Có khiên, máu gấp {gap}', 1.19], runnerE: ['tho', 'Thỏ Rừng Tinh Nhuệ', '#ff8ac8', 'Chạy nhanh hơn nữa', .95], tankE: ['goc', 'Gốc Cây Già Tinh Nhuệ', '#ffcf5a', 'Giáp đá, giảm 20% sát thương nhận', 1.45], flyE: ['ong', 'Ong Vò Vẽ Tinh Nhuệ', '#ff7a2a', 'Bay nhanh hơn', 1.05, { fly: true }], specialE: ['namlang', 'Nấm Thầy Lang Tinh Nhuệ', '#ff6a8a', 'Hồi 12% máu mỗi lần', 1.3], ruaE: ['rua', 'Rùa Rêu Tinh Nhuệ', '#ffb02e', 'Khiên bằng {khien} máu', 1.35],
  boss: ['gauchua', 'Gấu Chúa Rừng Già', '#6fd86a', 'Trùm 3 giai đoạn, không bị đẩy, kéo hay dịch chuyển', 1.75, { boss: true, cao: 2.85 }],
};
const HINH_2 = {
  basic: ['cua', 'Cua Đỏ', '#ff6a4a', 'Quái thường', .85], runner: ['muiten', 'Cá Mũi Tên', '#4fd8ff', 'Lướt rất nhanh', .75], tank: ['ruada', 'Rùa Đá', '#6f9fa8', 'Rất trâu, đi chậm', 1.15], noc: ['noc', 'Cá Nóc Giáp', '#ffc24a', 'Giáp chặn 5 đòn đầu, độc, đốt, chảy máu xuyên giáp', .95, { db: true }], fly: ['sua', 'Sứa Trôi', '#e08aff', 'Trôi trên cao', .9, { fly: true }],
  special: ['sanho', 'San Hô Sống', '#ff7fa8', 'Hồi máu cho quái đứng gần', 1, { db: true }], muc: ['mucoi', 'Mực Khói', '#7a5aff', 'Phun mực làm nhân vật giảm tầm đánh', .95, { db: true }],
  basicE: ['cua', 'Cua Đỏ Tinh Nhuệ', '#ffcf5a', 'Vỏ vàng, giảm 20% sát thương nhận', 1.19], tankE: ['ruada', 'Rùa Đá Tinh Nhuệ', '#ffcf5a', 'Mai phát sáng, giảm 25% sát thương nhận', 1.5], nocE: ['noc', 'Cá Nóc Tinh Nhuệ', '#ff5a4a', 'Giáp đỏ chặn 10 đòn đầu', 1.25],
  trumPhu: ['cuahoang', 'Cua Hoàng Đế', '#ff5a3a', 'Trùm phụ màn 2-5, đập càng làm choáng nhân vật đứng gần', 1.35, { boss: true, cao: 1.75 }], boss: ['bachtuoc', 'Bạch Tuộc Khổng Lồ', '#a05aff', 'Trùm 3 giai đoạn: quật xúc tu, phun mực, quấn nhân vật', 1.75, { boss: true, cao: 2.5 }],
};
// World 3: bánh kẹo sống dậy
const HINH_3 = {
  basic: ['quykep', 'Quy Kẹp', '#e0a050', 'Hai chiếc bánh quy kẹp kem, nắp mở ra khép vào như hàm', .85], runner: ['songluan', 'Song Luân Quế', '#e8a860', 'Hai cuộn bánh quế làm bánh xe, lăn rất nhanh', .7], tank: ['phaodai', 'Pháo Đài Bánh Kem', '#ff9ab8', 'Trâu, đi chậm, khó làm chậm', 1.05], fly: ['donutquat', 'Donut Cánh Quạt', '#ff7fb0', 'Bay trên cao', .85, { fly: true }],
  special: ['phuthuy', 'Phù Thủy Cupcake', '#6fdcc4', 'Chết thì ba Bé Cake Pop trên mũ nhảy ra', .95, { db: true }], mini: ['cakepop', 'Bé Cake Pop', '#ff8ab0', '', .55, { role: 'mini' }], keo: ['keoboc', 'Kẹo Bọc Giáp', '#ff5a78', 'Giáp mảnh kẹo bằng {khien} máu, vỡ dần khi trúng đòn', .92, { db: true }], sukem: ['sukem', 'Su Kem Phình', '#ffd486', 'Chết thì nổ kem, nhân vật gần đó đánh chậm 25% trong 3 giây', .95, { db: true }], keoque: ['phapsu', 'Pháp Sư Kẹo Que', '#b07aff', 'Quái trong vòng sáng chạy nhanh hơn 25%', .98, { db: true }],
  basicE: ['quykep', 'Quy Kẹp Tinh Nhuệ', '#ffcf5a', 'Có khiên, máu gấp {gap}', 1.15], runnerE: ['songluan', 'Song Luân Quế Tinh Nhuệ', '#ffb02e', 'Nhanh nhất cả bầy', .92], tankE: ['phaodai', 'Pháo Đài Sô-cô-la', '#c8843a', 'Giáp vàng, giảm 25% sát thương nhận', 1.35], flyE: ['donutquat', 'Donut Hai Tầng Quạt', '#ffd23a', 'Bay nhanh hơn', 1.08, { fly: true }], keoE: ['keoboc', 'Kẹo Hổ Phách', '#ffa02e', 'Giáp mảnh kẹo bằng {khien} máu', 1.2],
  trumPhu: ['beptruong', 'Bếp Trưởng Bột Nhào', '#e8b878', 'Trùm phụ màn 3-5, đập cây cán làm choáng nhân vật đứng gần', 1.45, { boss: true, cao: 2.5 }], boss: ['hoangde', 'Hoàng Đế Bánh Gừng', '#c8603a', 'Trùm 3 giai đoạn: đập gậy kẹo, mưa đường, nhốt nhân vật trong lồng caramel', 1.6, { boss: true, cao: 3.2 }],
};
// World 4: sinh vật sa mạc, sinh vật cổ đại và ma thuật. Hình ở js/quai-sa-mac.js, js/quai-lang-mo.js
const HINH_4 = {
  basic: ['bohung', 'Bọ Hung Sa Mạc', '#d9a64a', 'Nhỏ, tròn, đi thành đàn', .84], runner: ['thanlan', 'Thằn Lằn Cát', '#f0a848', 'Lao rất nhanh, ít máu', .86], bocap: ['bocap', 'Bọ Cạp Độc', '#6fe04a', 'Chết thì để lại vùng độc, nhân vật gần đó đánh chậm 30% trong 4 giây', 1, { db: true }], tank: ['tuongda', 'Tượng Đá Cổ', '#c89a5c', 'Rất trâu, đi chậm, khó làm chậm', 1.1], fly: ['kenken', 'Kền Kền Lửa', '#ff7a2a', 'Bay trên cao', .95, { fly: true }],
  uop: ['xacuop', 'Xác Ướp Cổ Đại', '#e8d8b0', 'Chết thì đứng dậy thêm một lần', .95, { db: true }], uopS: ['xacuop2', 'Xác Ướp Hồi Sinh', '#b07aff', '', .95, { role: 'mini' }], den: ['thanden', 'Thần Đèn Sa Mạc', '#8a5ad0', 'Gọi 2 Bọ Hung mỗi 8 giây, tối đa 3 lần', 1.02, { db: true }], nhen: ['nhenkt', 'Nhện Kim Tự Tháp', '#a86aff', 'Giăng tơ tím, nhân vật gần đó đánh chậm 25% trong 3 giây', 1.02, { db: true }], giap: ['hoangkim', 'Bọ Hung Hoàng Kim', '#ffcf5a', 'Khiên bằng {khien} máu, khó làm choáng', 1.12, { db: true }],
  hoveE: ['hove', 'Hộ Vệ Pharaoh', '#e8c36a', 'Giáp nặng, giảm 25% sát thương nhận, khó làm chậm', 1.3, { cao: 1.95 }], xaE: ['xathan', 'Xà Thần Hoàng Gia', '#49c6be', 'Quái ở gần chạy nhanh hơn 20% và được hồi máu liên tục', 1.3, { cao: 1.95 }],
  boss: ['pharaoh', 'Pharaoh Hắc Ám', '#9a5aff', 'Trùm 3 giai đoạn: đập trượng, bão cát, nhốt nhân vật, lá chắn cổ đại', 1.65, { boss: true, cao: 3.25 }],
};
// ghi chú có {khien}, {gap} thì viết theo số đang áp dụng: phần khiên so với máu, máu gấp mấy lần loài thường
const so = v => String(+v.toFixed(1)).replace('.', ',');
const ghi = (t, q, thuong) => !q.khien && t.includes('{khien}') ? 'Không có khiên' : (q.khien ? t : t.replace('Có khiên, máu', 'Máu')).replace('{khien}', `${so(q.khien * 100)}%`).replace('{gap}', () => so(q.hp / thuong.hp));
const dung = (H, Q, w) => Object.fromEntries(Object.entries(H).map(([k, [art, name, color, note, size, x = {}]]) => { const q = Q[k], E = k.endsWith('E'); return [k, { role: k, art, name, color, note: ghi(note, q, Q[k.slice(0, -1)]), size, ...(E && { elite: true, db: true }), ...x, goc: 1, hp: q.hp * NHAN_MAU[w], spd: q.toc * O * NHAN_TOC[w], gold: Math.round(q.vang * NHAN_VANG[w]), mang: q.mang, trong: q.trong || 0, khien: q.khien, khienTran: q.khien || q.pha?.kn.flat().find(n => n.loai === 'khien')?.muc, hoiSinh: q.hoiSinh, goi: q.goi, shield: q.giap, giam: q.giam, khangCham: q.khangCham, khangChoang: q.khangChoang, ne: q.ne, split: q.tach, ...(q.noKem && { noKem: { ...q.noKem, r: q.noKem.tam * O } }), ...(q.thoi && { thoi: { muc: q.thoi.muc, r: q.thoi.tam * O } }),
  ...(q.hoi && { heal: q.hoi.muc, healMoi: q.hoi.moi, healR: q.hoi.tam * O }), ...(q.to && { to: { loai: 'cham', muc: q.to.cham, keo: q.to.keo, hoi: q.to.hoi, xa: q.to.tam * O, ...(q.to.ca && { ca: 1 }) } }), ...(q.mu && { to: { loai: 'tam', muc: q.mu.giam, keo: q.mu.keo, hoi: q.mu.hoi, xa: q.mu.tam * O, ca: 1 } }), ...(q.pha && { pha: { ...q.pha, toc: q.pha.tocPha.map(t => t / q.toc), kn: q.pha.kn.map(l => l.map(n => ({ ...n, r: (n.tam || 0) * O }))) } }) }]; }));

export const WORLDS = [
  { name: 'Rừng', full: 'Rừng Thì Thầm', core: "Tinh thể rừng", theme: 'forest', gems: 0, ground: '#86d95c', hill: '#5fbf45', path: '#f6dc9c', edge: '#e0a868', sky: '#d4f4ff', zenith: '#4fb4f5', fog: [170, 520], foes: dung(HINH_1, QUAI_1, 0) },
  { name: 'Thủy Cung', full: 'Thủy Cung Lãng Quên', core: "Viên ngọc trai", theme: 'ocean', gems: 40, ground: '#3aa893', hill: '#4a8fa8', path: '#d2e2dc', edge: '#8a6a44', sky: '#6fd2e2', zenith: '#1f6fb8', fog: [95, 330], foes: dung(HINH_2, QUAI_2, 1) },
  { name: 'Tiệm bánh', full: 'Tiệm Làm Bánh', core: "Bánh kem dâu", theme: 'bakery', gems: 80, ground: '#ffc4d6', hill: '#f6c8cf', path: '#8a4c2e', edge: '#e8b070', sky: '#ffe2ee', zenith: '#7cbcf8', fog: [150, 480], foes: dung(HINH_3, QUAI_3, 2) },
  { name: 'Sa mạc', full: 'Sa Mạc Cổ Đại', core: "Trụ ngọc lam", theme: 'desert', gems: 120, ground: '#d9a64a', hill: '#b9824b', path: '#e8c36a', edge: '#493326', sky: '#c8f0ea', zenith: '#49a8c6', fog: [150, 500], foes: dung(HINH_4, QUAI_4, 3) },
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
const DUONG_4 = [
  [[-32,-8],[-6,-8],[-6,10],[30,10]],
  [[-32,10],[-12,10],[-12,-10],[12,-10],[12,8],[30,8]],
  [[-30,14],[-8,14],[-8,-2],[-24,-2],[-24,-15],[10,-15],[10,0],[26,0]],
  [[-32,-12],[-18,-12],[-18,10],[0,10],[0,-10],[18,-10],[18,8],[30,8]],
  [[-28,-14],[18,-14],[18,-1],[-15,-1],[-15,12],[14,12]],
  [[-32,4],[-20,4],[-20,-13],[-4,-13],[-4,13],[12,13],[12,-8],[28,-8]],
  [[-34,-13],[-14,-13],[-14,0],[4,0],[4,-13],[20,-13],[20,6],[32,6]],
  [[-32,14],[-12,14],[-12,0],[6,0],[6,14],[22,14],[22,-8],[32,-8]],
  [[-34,13],[-20,13],[-20,-2],[-2,-2],[-2,12],[14,12],[14,-10],[30,-10]],
  [[-27,-14],[20,-14],[20,-1],[-16,-1],[-16,13],[16,13]],
];
const LOI_B4 = { 6: [[[-34,14],[-14,14]], 2], 7: [[[-32,-14],[-12,-14]], 2], 8: [[[-34,-16],[-20,-16]], 2] };
// trời World 4 theo màn: [chân trời, đỉnh trời], xanh ngọc nhạt sang cam rồi tím
const TROI_4 = [['#cdf3ec', '#4fb0cc'], ['#d8f2e2', '#58b0c4'], ['#f6dcb4', '#d8885a'], ['#fbe3b4', '#5fb2c0'], ['#ffcf96', '#ee7f3c'], ['#f3b27e', '#7a3f56'], ['#c8f0e6', '#7f7fd0'], ['#dcb4e8', '#5b3a9a'], ['#ffd08a', '#b8568a'], ['#e09ac8', '#3f1f6a']];
export const STAGE_COUNT = 10;
// đọc một đợt trong js/dot-*.js thành { k: hệ số máu, v: vàng thưởng, L: [[loài, giây chờ sau khi con này ra, lối vào]] }
const docDot = s => { const [dau, sau] = s.split(' | '), [k, v] = dau.split(' ').map(Number), T = []; for (const q of sau.split('; ')) { const [t, n, g, b, l] = q.split(' '); for (let i = 0; i < +n; i++) T.push([+b + i * +g, t, l === 'B' ? 1 : 0]); } T.sort((a, b) => a[0] - b[0]); return { k, v, dau: T[0][0], L: T.map(([t, x, l], i) => [x, +((T[i + 1]?.[0] ?? t) - t).toFixed(3), l]) }; };
export const DOT = [DOT_1, DOT_2, DOT_3, DOT_4].map(D => D.map(m => ({ ...m, dot: m.dot.map(docDot) })));
datSo(CH, 'd', { DOT });      // hệ số máu từng đợt do trang quản trị chỉnh
// vô tận: mỗi đợt bốc quái theo trọng số trong js/cau-hinh.js, loài khó mở dần; cứ 5 đợt có tinh nhuệ, cứ 10 đợt có trùm. Cùng số đợt thì luôn ra cùng một bầy
const MO = { basic: 1, runner: 2, tank: 3, fly: 4, noc: 4, special: 6, rua: 7, nhen: 8, muc: 8, slime: 9, dom: 10, keo: 7, sukem: 8, keoque: 9, bocap: 3, uop: 6, giap: 8, den: 9 };
const voTan = (foes, k) => { let sd = k * 7919 + 13; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, L = Object.entries(foes).filter(([t, f]) => f.trong && k >= MO[t]), tong = L.reduce((a, [, f]) => a + f.trong, 0), g = Math.max(.55, 1.5 - k * .05), out = [], tn = Object.keys(foes).filter(t => foes[t].elite); if (k % 10 === 0) out.push(['boss', 2, 0]); if (k % 5 === 0) for (let i = 0; i < 1 + Math.floor(k / 15); i++) out.push([tn[(k / 5 + i) % tn.length], 1.6, 0]); for (let i = 0, n = Math.min(30, 9 + k); i < n; i++) { let r = rnd() * tong; out.push([L.find(([, f]) => (r -= f.trong) <= 0)?.[0] || 'basic', g, 0]); } return out; };
const heSoInf = k => .8 * Math.pow(1.17, Math.min(k, 20) - 1) * Math.pow(1.1, Math.max(0, k - 20));
// n: 0..9 là màn đi cảnh, 'inf' là vô tận
export function makeStage(w, n) {
  const W = WORLDS[w], inf = n === 'inf', M = Math.max(1, Math.min(1.6, CO_BAN_DO[w] || 1)), vang = VANG_DAU[w], X = NHAN_MAN[`${w}-${n}`];
  const D = DOT[w][inf ? 9 : n], pts = w === 2 ? variant(LAYOUT[inf ? 6 : n]) : [DUONG_1, DUONG_2, , DUONG_4][w][inf ? 8 : n], b = !inf && (w === 1 ? LOI_B : w === 3 ? LOI_B4 : {})[n], at = k => D.dot[Math.min(k, D.dot.length) - 1];
  return { ...W, ...(w === 3 && (([sky, zenith]) => ({ sky, zenith }))(TROI_4[inf ? 3 : n])), M, w, n, inf, vang, nghi: NGHI, goc: 1, waves: inf ? Infinity : D.dot.length, seed: 11 + w * 97 + (inf ? 77 : n * 13), title: inf ? `${W.name}, Vô tận` : `${W.name} ${w + 1}-${n + 1}: ${D.ten}`, kn: inf ? 0 : D.kn, pts, pts2: b ? [...b[0], ...pts.slice(b[1])] : null,
    list: k => inf ? voTan(W.foes, k) : at(k).L, thuong: k => inf ? 20 + 5 * Math.min(k, 20) : at(k).v, hpAt: k => X * (inf ? heSoInf(k) : at(k).k), trumK: k => X * (inf ? heSoInf(k) / heSoInf(12) : 1), bossHp: 1 };
}
export const starsFor = lives => lives >= SAO[0] ? 3 : lives >= SAO[1] ? 2 : 1;
