// Ba thế giới của chế độ đi cảnh và chế độ vô tận. Quái, bản đồ, độ khó đều chỉnh ở đây.
import { SPEED_SCALE } from './data.js';
import { CO_BAN_DO } from './tuy-chinh.js';
import { MAN_RUNG, dotRung, voTanRung } from './rung-dot.js';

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

// Rừng: chỉ số từng loài. hp là hệ số nhân với máu của đợt, spd là tốc độ, khien: khiên bằng bấy nhiêu lần máu tối đa (đốt, độc, chảy máu xuyên qua được)
// to: Nhện Gai phun tơ {xa: tầm mét, cham: mức giảm tốc đánh, keo: giây, hoi: giây hồi, so: số nhân vật}, ne: tỉ lệ né đòn đánh thường, ao: [giây giữa hai lần tàng hình, giây tàng hình]
// pha: Gấu Chúa. nguong: đổi giai đoạn khi còn dưới tỉ lệ máu này, toc: tốc độ từng giai đoạn, vuot / re / goi: ba kỹ năng
const nhue = (g, ten, note, x = {}) => ({ ...g, name: ten, note, elite: true, db: true, hp: +(g.hp * 2.8).toFixed(2), size: +(g.size * 1.3).toFixed(2), gold: g.gold * 3, ...x });
const R0 = { basic: foe('basic', 'ech', 'Ếch Cỏ', '#3fcf95', 'Quái thường', { gold: 7 }), runner: foe('runner', 'tho', 'Thỏ Rừng', '#e9c99a', 'Chạy rất nhanh, ít máu', { gold: 7 }), tank: foe('tank', 'goc', 'Gốc Cây Già', '#8f6236', 'Trâu, đi chậm', { gold: 18 }), fly: foe('fly', 'ong', 'Ong Vò Vẽ', '#ffb41f', 'Bay trên cao', { gold: 10 }),
  special: foe('special', 'namlang', 'Nấm Thầy Lang', '#c86aff', 'Hồi máu cho quái đứng gần', { heal: .05, db: true, gold: 16 }), rua: foe('special', 'rua', 'Rùa Rêu', '#7fae78', 'Có khiên hấp thụ sát thương', { hp: 1.7, spd: 1.5 * SPEED_SCALE, size: 1.05, khien: .8, db: true, gold: 18 }),
  nhen: foe('special', 'nhen', 'Nhện Gai', '#a85aff', 'Phun tơ làm chậm tốc đánh của nhân vật', { hp: 1.5, spd: 2 * SPEED_SCALE, size: .95, to: { xa: 15, cham: .35, keo: 3.5, hoi: 6, so: 1 }, db: true, gold: 17 }), slime: foe('special', 'slime', 'Slime Rừng', '#5fe08a', 'Chết thì tách thành 2 Slime con', { hp: 1.4, spd: 1.9 * SPEED_SCALE, size: .95, split: 2, db: true, gold: 11 }), mini: foe('mini', 'slime', 'Slime Con', '#8ff0a8', '', { hp: .4, spd: 3 * SPEED_SCALE, size: .55, gold: 3 }),
  dom: foe('special', 'dom', 'Ma Đom Đóm', '#8a9aff', 'Né đòn và tàng hình trong chốc lát', { hp: 1.05, spd: 2.5 * SPEED_SCALE, size: .8, ne: .2, ao: [5, 1.3], db: true, gold: 13 }) };
const RUNG = { ...R0, basicE: nhue(R0.basic, 'Ếch Cỏ Tinh Nhuệ', 'Máu dày, to hơn', { hp: 3.4 }), runnerE: nhue(R0.runner, 'Thỏ Rừng Tinh Nhuệ', 'Chạy nhanh hơn nữa', { spd: R0.runner.spd * 1.2 }), tankE: nhue(R0.tank, 'Gốc Cây Già Tinh Nhuệ', 'Có thêm lớp giáp', { khien: .5 }), flyE: nhue(R0.fly, 'Ong Vò Vẽ Tinh Nhuệ', 'Bay nhanh hơn', { spd: R0.fly.spd * 1.2 }),
  specialE: nhue(R0.special, 'Nấm Thầy Lang Tinh Nhuệ', 'Hồi máu mạnh gần gấp đôi', { heal: .09 }), ruaE: nhue(R0.rua, 'Rùa Rêu Tinh Nhuệ', 'Khiên dày hơn', { khien: 1.1, hp: 4 }), nhenE: nhue(R0.nhen, 'Nhện Gai Tinh Nhuệ', 'Phun tơ trúng 2 nhân vật', { to: { ...R0.nhen.to, so: 2 }, hp: 4 }),
  boss: foe('boss', 'gauchua', 'Gấu Chúa Rừng Già', '#6fd86a', 'Trùm 3 giai đoạn, không bị đẩy, kéo hay dịch chuyển', { size: 1.75, cao: 2.85, gold: 260, pha: { ten: ['Forest Guardian', 'Ancient Awakening', 'King of the Forest'], nguong: [.7, .35], toc: [1, 1.3, 1.3], nghi: 1.9, vuot: { xa: 16, cham: .3, keo: 3, hoi: 6 }, re: { r: 14, cham: .4, keo: 4, hoi: 9 }, goi: { con: ['basic', 'basic', 'basic', 'runner', 'runner'], hoi: 12, toi: 4 } } }) };

export const WORLDS = [
  { name: 'Rừng', full: 'Rừng Thì Thầm', core: "Tinh thể rừng", theme: 'forest', gems: 0, ground: '#86d95c', hill: '#5fbf45', path: '#f6dc9c', edge: '#e0a868', sky: '#d4f4ff', zenith: '#4fb4f5', fog: [170, 520],
    foes: RUNG },
  { name: 'Ocean', full: 'Đáy Ocean', core: "Viên ngọc trai", theme: 'ocean', gems: 40, ground: '#e2d3a0', hill: '#4a8fa8', path: '#b98f5c', edge: '#8a6a44', sky: '#3f9cc8', zenith: '#0d3f7a', fog: [55, 190],
    foes: { basic: foe('basic', 'crab', 'Cua Đỏ', '#ef5a45', 'Quái thường'), runner: foe('runner', 'fish', 'Cá Mũi Tên', '#3fc4e8', 'Bơi rất nhanh'), tank: foe('tank', 'turtle', 'Rùa Đá', '#5a9a6a', 'Trâu, đi chậm'), fly: foe('fly', 'jelly', 'Sứa Trôi', '#e89aff', 'Bay'),
      special: foe('special', 'puffer', 'Cá Nóc Giáp', '#ffb84a', 'Có giáp chặn 5 đòn đầu, độc xuyên được giáp', { shield: 5 }), boss: foe('boss', 'octopus', 'Bạch Tuộc Khổng Lồ', '#a03fc0', 'Trùm') } },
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
const variant = (w, p) => w === 0 ? p : w === 1 ? p.map(([x, z]) => [x, -z]) : [...p].reverse().map(([x, z]) => [-x, z]);
export const STAGE_COUNT = 10;
const WAVE_N = [5, 6, 7, 8, 10, 10, 11, 12, 13, 15];
// hệ số máu quái từng màn, cân bằng bằng máy chơi tự động
export const HP = [
  [1.85, 2, 2.1, 2.9, 1.95, 1.7, 1.75, 2.1, 2.1, .96],
  [2.8, 2.9, 4, 5.5, 2, 5, 5.3, 7, 5.8, 1.8],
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
// n: 0..9 là màn đi cảnh, 'inf' là vô tận
export function makeStage(w, n) {
  const W = WORLDS[w], inf = n === 'inf', rung = w === 0, waves = inf ? Infinity : rung ? MAN_RUNG[n].dot.length : WAVE_N[n], power = inf ? 9 : n + 1 + w * 2, hp = inf ? HP_INF[w] : HP[w][n];
  const M = Math.max(1, Math.min(1.6, CO_BAN_DO[w] || 1)), ease = 1 - (M - 1) * .34;   // đường dài hơn nên quái đi nhanh hơn, ít máu hơn một chút
  const foes = Object.fromEntries(Object.entries(W.foes).map(([k, f]) => [k, { ...f, spd: f.spd * (1 + (M - 1) * .5) }]));
  return { ...W, foes, M, w, n, inf, waves, seed: 11 + w * 97 + (inf ? 77 : n * 13), title: inf ? `${W.name}, Vô tận` : `${W.name} ${w + 1}-${n + 1}${rung ? ': ' + MAN_RUNG[n].ten : ''}`, pts: variant(w, LAYOUT[inf ? 4 + w : n]).map(([x, z]) => [x * M, z * M]),
    list: k => rung ? inf ? voTanRung(k, k % 5 ? 0 : 1 + Math.floor(k / 20)) : dotRung(MAN_RUNG[n].dot[k - 1]) : waveOf(k, power, k === waves, inf ? (k % 5 ? 0 : 1 + Math.floor(k / 20)) : k === waves && n === 4 ? 1 : k === waves && n === 9 ? 1 : 0),
    hpAt: k => ease * 30 * hp * (inf ? Math.pow(1.21, Math.min(k, 20) - 1) * Math.pow(1.13, Math.max(0, k - 20)) : Math.pow(1.22, k - 1)), bossHp: n === 9 ? 1.6 : n === 4 ? .8 : 1 };
}
// ngọc: lần đầu thắng, chơi lại, và mỗi sao mới
export const reward = { first: (w, n) => 90 + n * 12 + w * 40, again: (w, n) => 25 + n * 3 + w * 10, star: 15, inf: (w, waves) => Math.round(waves * (5 + w * 2) + Math.floor(waves / 5) * 20) };
// sao: 3 sao khi còn từ 18 mạng (mất tối đa 2), 2 sao từ 10 mạng, còn lại 1 sao. Trùm lọt qua cổng mất 10 mạng
export const starsFor = lives => lives >= 18 ? 3 : lives >= 10 ? 2 : 1;
