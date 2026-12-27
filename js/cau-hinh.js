// ===== MỌI CON SỐ CÂN BẰNG CỦA QUÁI, VÀNG, NGỌC, TRIỆU HỒI NẰM Ở ĐÂY =====
// Đợt quái từng màn: js/dot-rung.js (World 1), js/dot-bien.js (World 2), js/dot-banh.js (World 3), js/dot-sa-mac.js (World 4). Chỉ số nhân vật: js/data.js. Tuyệt chiêu: js/ult.js.
// Tầm và tốc độ tính bằng ô (1 ô = 2,3 mét trong game). Thời gian tính bằng giây.
export const O = 2.3;

/* ---------- Trận đấu ---------- */
export const VANG_DAU = [300, 300, 350, 350];   // vàng đầu màn của World 1, 2, 3, 4
export const NGHI_GOC = 10;                      // giây nghỉ giữa hai đợt rồi tự sang đợt mới
export const NHAN_MAU = [1, 1, 1, 1];             // nhân máu mọi quái của cả world: 1.1 là trâu hơn 10%
export const NHAN_VANG = [1, 1, 1, 1];            // nhân vàng rơi từ quái của cả world
export const TRUM = { mienCung: 8, chamToiDa: .4 };   // trùm: miễn nhiễm choáng, ngủ, trói, đóng băng 8 giây sau mỗi lần dính; chậm tối đa 40%

export const NHAN_TOC = [1, 1, 1, 1];             // nhân tốc độ mọi quái của cả world
export const NHAN_MAN = Object.fromEntries([0, 1, 2, 3].flatMap(w => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'inf'].map(n => [`${w}-${n}`, 1])));   // nhân máu mọi quái, cả trùm, của riêng một màn: '0-3' là màn 1-4

/* ---------- Quái World 1: Rừng Thì Thầm ----------
 hp: máu gốc (nhân với hệ số máu của đợt), toc: ô mỗi giây, mang: số mạng mất khi lọt cổng, vang: vàng khi diệt
 khien: khiên = bấy nhiêu lần máu, giam: giảm sát thương nhận, khangCham / khangChoang: phần hiệu ứng bị bớt, ne: tỉ lệ né đòn đơn mục tiêu
 hoi: hồi máu { muc: phần máu tối đa, moi: giây, tam: ô }, to: phun tơ { cham, keo, hoi, tam }, tach: số con tách ra, trong: trọng số ở chế độ vô tận */
export const QUAI_1 = {
  basic:    { hp: 50,  toc: 1,   mang: 1, vang: 5,  trong: 100 },
  runner:   { hp: 35,  toc: 1.8, mang: 1, vang: 5,  trong: 70 },
  tank:     { hp: 260, toc: .6,  mang: 3, vang: 15, trong: 30, khangCham: .2 },
  fly:      { hp: 60,  toc: 1.3, mang: 1, vang: 7,  trong: 50 },
  special:  { hp: 110, toc: .8,  mang: 2, vang: 12, trong: 20, hoi: { muc: .08, moi: 4, tam: 2.5 } },
  rua:      { hp: 150, toc: .7,  mang: 2, vang: 14, trong: 20, khien: .6, khangChoang: .2 },
  nhen:     { hp: 90,  toc: 1.1, mang: 2, vang: 12, trong: 20, to: { cham: .3, keo: 3, hoi: 8, tam: 3 } },
  slime:    { hp: 120, toc: .9,  mang: 2, vang: 8,  trong: 30, tach: 2 },
  mini:     { hp: 42,  toc: 1.3, mang: 1, vang: 2 },          // Slime con: 35% máu Slime mẹ
  dom:      { hp: 80,  toc: 1.2, mang: 2, vang: 12, trong: 25, ne: .3 },
  // tinh nhuệ: máu gấp 3 con thường
  basicE:   { hp: 150, toc: 1,   mang: 3, vang: 25, khien: .3 },
  runnerE:  { hp: 105, toc: 2.2, mang: 2, vang: 25 },
  tankE:    { hp: 780, toc: .55, mang: 6, vang: 60, giam: .2, khangCham: .2 },
  flyE:     { hp: 180, toc: 1.7, mang: 2, vang: 35 },
  specialE: { hp: 330, toc: .8,  mang: 4, vang: 50, hoi: { muc: .12, moi: 4, tam: 2.5 } },
  ruaE:     { hp: 450, toc: .65, mang: 4, vang: 55, khien: 1, khangChoang: .2 },
  // trùm: hp là máu thật, không nhân hệ số đợt. nguong: đổi giai đoạn khi còn dưới tỉ lệ máu này, nghi: giây đứng yên lúc đổi, tocPha: tốc độ từng giai đoạn
  // kn: kỹ năng theo giai đoạn. loai: choang (ngừng đánh), cham (giảm tốc đánh), tam (giảm tầm), troi (một người ngừng đánh), goi (gọi quái, không cho vàng). bao: giây báo trước
  boss:     { hp: 10500, toc: .45, mang: 20, vang: 500, pha: { ten: ['Người Canh Rừng', 'Cổ Thụ Thức Tỉnh', 'Vua Của Rừng'], nguong: [.7, .35], nghi: [2.5, 3], tocPha: [.45, .6, .6], kn: [
    [{ ky: 'vuot', loai: 'choang', hoi: 8, tam: 2.5, keo: 1.5, bao: .55 }],
    [{ ky: 're', loai: 'cham', hoi: 12, tam: 4, muc: .3, keo: 4, bao: 1.5 }],
    [{ ky: 'vuot', loai: 'choang', hoi: 6.4, tam: 2.5, keo: 1.5, bao: .55 }, { ky: 're', loai: 'cham', hoi: 9.6, tam: 4, muc: .3, keo: 4, bao: 1.5 }, { ky: 'goi', loai: 'goi', hoi: 20, toi: 2, con: { basic: 4, runner: 3 }, bao: .7 }],
  ] } },
};
/* ---------- Quái World 2: Thủy Cung Lãng Quên ----------
 giap: chặn bấy nhiêu đòn đầu, độc, đốt, chảy máu xuyên qua. mu: phun mực { giam: phần tầm bị giảm, keo, hoi, tam } */
export const QUAI_2 = {
  basic:    { hp: 70,  toc: 1,   mang: 1, vang: 5,  trong: 100 },
  runner:   { hp: 50,  toc: 2,   mang: 1, vang: 5,  trong: 70 },
  tank:     { hp: 400, toc: .55, mang: 3, vang: 16, trong: 30 },
  noc:      { hp: 130, toc: .9,  mang: 2, vang: 12, trong: 25, giap: 5 },
  fly:      { hp: 90,  toc: 1.1, mang: 1, vang: 8,  trong: 45 },
  special:  { hp: 150, toc: .7,  mang: 2, vang: 14, trong: 20, hoi: { muc: .08, moi: 4, tam: 2.5 } },
  muc:      { hp: 110, toc: 1.1, mang: 2, vang: 13, trong: 20, mu: { giam: .2, keo: 3, hoi: 8, tam: 3 } },
  basicE:   { hp: 210, toc: 1,   mang: 3, vang: 25, giam: .2 },
  tankE:    { hp: 1200, toc: .5, mang: 6, vang: 60, giam: .25 },
  nocE:     { hp: 390, toc: .9,  mang: 4, vang: 50, giap: 10 },
  trumPhu:  { hp: 5700, toc: .6, mang: 10, vang: 200, pha: { ten: ['Càng Sắt', 'Cơn Thịnh Nộ'], nguong: [.5], nghi: [1.2], tocPha: [.6, .6], kn: [
    [{ ky: 'dap', loai: 'choang', hoi: 10, tam: 2, keo: 1.5, bao: .7 }],
    [{ ky: 'dap', loai: 'choang', hoi: 10, tam: 2, keo: 1.5, bao: .7 }, { ky: 'goi', loai: 'goi', hoi: 20, toi: 1, con: { basic: 4 }, bao: .7, dau: .5 }],
  ] } },
  boss:     { hp: 12500, toc: .45, mang: 20, vang: 500, pha: { ten: ['Xúc Tu Vực Thẳm', 'Mực Đen Nuốt Sáng', 'Chúa Tể Thủy Cung'], nguong: [.7, .35], nghi: [2.5, 3], tocPha: [.45, .6, .6], kn: [
    [{ ky: 'quat', loai: 'choang', hoi: 8, tam: 2.5, keo: 1.5, bao: .7 }],
    [{ ky: 'muc', loai: 'tam', hoi: 12, tam: 4, muc: .2, keo: 4, bao: 1.5 }],
    [{ ky: 'quan', loai: 'troi', hoi: 14, tam: 4, keo: 4, bao: .6 }, { ky: 'goi', loai: 'goi', hoi: 20, toi: 2, con: { basic: 6 }, bao: .7 }],
  ] } },
};

/* ---------- Quái World 3: Tiệm Làm Bánh ----------
 noKem: chết thì nổ kem { tam, cham: giảm tốc đánh, keo }, thoi: quái khác trong tam ô chạy nhanh hơn { tam, muc }, không cộng dồn, không tác dụng lên trùm */
export const QUAI_3 = {
  basic:    { hp: 90,  toc: 1.7, mang: 1, vang: 5,  trong: 100 },
  runner:   { hp: 65,  toc: 2.9, mang: 1, vang: 5,  trong: 70 },
  tank:     { hp: 480, toc: 1.1, mang: 3, vang: 17, trong: 30, khangCham: .2 },
  fly:      { hp: 115, toc: 2.1, mang: 1, vang: 8,  trong: 45 },
  special:  { hp: 170, toc: 1.5, mang: 2, vang: 10, trong: 25, tach: 3 },
  mini:     { hp: 45,  toc: 2.2, mang: 1, vang: 2 },
  keo:      { hp: 190, toc: 1.4, mang: 2, vang: 14, trong: 20, khien: .8, khangChoang: .3 },
  sukem:    { hp: 130, toc: 1.7, mang: 2, vang: 13, trong: 25, noKem: { tam: 2.5, cham: .25, keo: 3 } },
  keoque:   { hp: 170, toc: 1.5, mang: 2, vang: 15, trong: 20, thoi: { tam: 3, muc: .25 } },
  basicE:   { hp: 270, toc: 1.7, mang: 3, vang: 25, khien: .4 },
  runnerE:  { hp: 195, toc: 3.3, mang: 2, vang: 25 },
  tankE:    { hp: 1440, toc: 1,  mang: 6, vang: 60, giam: .25, khangCham: .3 },
  flyE:     { hp: 345, toc: 2.5, mang: 2, vang: 35 },
  keoE:     { hp: 570, toc: 1.3, mang: 4, vang: 55, khien: 1.2, khangChoang: .4 },
  trumPhu:  { hp: 9500, toc: 1.15, mang: 10, vang: 200, pha: { ten: ['Ca Nướng Đêm', 'Lửa Lò Bùng Cháy'], nguong: [.5], nghi: [1.5], tocPha: [1.15, 1.3], kn: [
    [{ ky: 'can', loai: 'choang', hoi: 10, tam: 2.2, keo: 1.5, bao: .8 }],
    [{ ky: 'can', loai: 'choang', hoi: 9, tam: 2.2, keo: 1.5, bao: .8 }, { ky: 'goi', loai: 'goi', hoi: 18, toi: 2, con: { basic: 4 }, bao: .7 }],
  ] } },
  boss:     { hp: 17000, toc: .95, mang: 20, vang: 500, pha: { ten: ['Ngai Vàng Đường', 'Mứt Đỏ Sôi Trào', 'Vương Miện Rực Lửa'], nguong: [.7, .35], nghi: [2.5, 3], tocPha: [.95, 1.1, 1.2], kn: [
    [{ ky: 'gay', loai: 'choang', hoi: 8, tam: 2.5, keo: 1.5, bao: .7 }],
    [{ ky: 'mua', loai: 'cham', hoi: 11, tam: 4, muc: .3, keo: 4, bao: 1.5 }, { ky: 'goi', loai: 'goi', hoi: 20, toi: 1, con: { runner: 5 }, bao: .7 }],
    [{ ky: 'nhot', loai: 'troi', hoi: 13, tam: 4, keo: 4, bao: .6 }, { ky: 'gay', loai: 'choang', hoi: 7, tam: 2.5, keo: 1.5, bao: .7 }, { ky: 'goi', loai: 'goi', hoi: 20, toi: 2, con: { basic: 5, keo: 1 }, bao: .7 }],
  ] } },
};

/* ---------- Quái World 4: Sa Mạc Cổ Đại ----------
 noKem có doc: vùng độc của Bọ Cạp, hoiSinh: chết thì đứng dậy thành loài này đúng một lần, goi: gọi quái { con, hoi: giây giữa hai lần, toi: số lần tối đa, bao: giây báo trước }, không cho vàng
 to có ca: mọi nhân vật trong tầm cùng dính, kỹ năng 'khien' của trùm: lá chắn bằng muc lần máu tối đa, một lần */
export const QUAI_4 = {
  basic:    { hp: 130, toc: 1.8, mang: 1, vang: 6,  trong: 100 },
  runner:   { hp: 95,  toc: 3,   mang: 1, vang: 6,  trong: 70 },
  bocap:    { hp: 230, toc: 1.6, mang: 2, vang: 13, trong: 30, noKem: { tam: 2.5, cham: .3, keo: 4, doc: 1 } },
  tank:     { hp: 700, toc: 1.1, mang: 3, vang: 20, trong: 25, khangCham: .2 },
  fly:      { hp: 170, toc: 2.2, mang: 1, vang: 9,  trong: 45 },
  uop:      { hp: 220, toc: 1.5, mang: 2, vang: 11, trong: 30, hoiSinh: 'uopS' },
  uopS:     { hp: 130, toc: 1.6, mang: 1, vang: 3 },          // Xác Ướp đã hồi sinh, chết là hết
  den:      { hp: 420, toc: 1.4, mang: 2, vang: 18, trong: 12, goi: { con: { basic: 2 }, hoi: 8, toi: 3, bao: .9 } },
  nhen:     { hp: 260, toc: 1.6, mang: 2, vang: 15, trong: 20, to: { cham: .25, keo: 3, hoi: 8, tam: 3, ca: 1 } },
  giap:     { hp: 300, toc: 1.4, mang: 2, vang: 17, trong: 20, khien: 1, khangChoang: .3 },
  hoveE:    { hp: 2100, toc: 1,  mang: 6, vang: 70, giam: .25, khangCham: .3 },
  xaE:      { hp: 900, toc: 1.3, mang: 5, vang: 65, thoi: { tam: 3.5, muc: .2 }, hoi: { muc: .05, moi: 1.2, tam: 3 } },
  boss:     { hp: 22000, toc: .95, mang: 20, vang: 600, pha: { ten: ['Cát Thức Tỉnh', 'Lời Nguyền Cổ Đại', 'Lá Chắn Pharaoh'], nguong: [.7, .35], nghi: [2.5, 3], tocPha: [.95, 1.05, 1.15], kn: [
    [{ ky: 'truong', loai: 'choang', hoi: 8, tam: 2.5, keo: 1.5, bao: .8 }],
    [{ ky: 'bao', loai: 'cham', hoi: 11, tam: 4, muc: .3, keo: 4, bao: 1.5 }, { ky: 'goi', loai: 'goi', hoi: 18, toi: 2, con: { uop: 3 }, bao: .7 }],
    [{ ky: 'khien', loai: 'khien', muc: .1, bao: .8, dau: .5 }, { ky: 'mo', loai: 'troi', hoi: 13, tam: 4, keo: 3, bao: .7 }, { ky: 'truong', loai: 'choang', hoi: 7, tam: 2.5, keo: 1.5, bao: .8 }, { ky: 'goi', loai: 'goi', hoi: 20, toi: 2, con: { basic: 6, giap: 1 }, bao: .7 }],
  ] } },
};

/* ---------- Ngọc ---------- */
export const GEM = {
  buSR: 100,                                     // đã có đủ SR khi qua World 1 thì quà đổi thành ngọc
  dau: [30, 40, 40, 40],                         // thắng lần đầu mỗi màn, theo world
  baSao: [20, 25, 25, 25],                       // lần đầu đủ 3 sao mỗi màn
  trum: [100, 150, 150, 150],                    // thưởng thêm lần đầu hạ trùm cuối (màn 10)
  vang: { dau: 200, thang: 50 },                 // vàng tài khoản để mua đồ avatar: thắng lần đầu mỗi màn, và mỗi trận thắng lại (gồm cả vô tận từ 10 đợt)
  cay: [10, 14, 14, 14], cayMoiNgay: 5,              // mỗi trận thắng lại, và số trận cày có ngọc mỗi ngày (tính chung mọi world, gồm cả vô tận từ 10 đợt)
};
export const SAO = [18, 10];                     // còn từ 18 mạng là 3 sao, từ 10 mạng là 2 sao, còn lại 1 sao
export const DIEM_DANH = [80, 100, 120, 120, 150, 180, 250];
export const NHIEM_VU = [                        // tổng 100 ngọc mỗi ngày
  { ma: 'thang', ten: 'Thắng 2 trận', can: 2, gem: 30 },
  { ma: 'diet', ten: 'Diệt 200 quái', can: 200, gem: 25 },
  { ma: 'ulti', ten: 'Tung 10 tuyệt chiêu', can: 10, gem: 25 },
  { ma: 'cap', ten: 'Nâng cấp nhân vật 15 lần trong trận', can: 15, gem: 20 },
];
/* ---------- Triệu hồi: mọi con số của hệ thống nằm ở đây, luật chạy ở js/trieu-hoi.js ---------- */
export const TRIEU_HOI = {
  tiLe: { R: .6, SR: .3, SSR: .09, UR: .01 },    // cộng lại phải bằng 1
  gia: { 1: 50, 10: 450 },                       // ngọc cho 1 lượt, 10 lượt
  baoHiem: { SSR: 50, UR: 100 },                 // đếm riêng: SSR về 0 khi ra SSR hoặc UR, UR chỉ về 0 khi ra UR
  chuKy: 2,                                      // giờ, tính theo mốc UTC 00:00, 02:00, 04:00...
  trungToiDa: 2,                                 // Pool mới trùng tối đa bấy nhiêu unit với mỗi Pool trong 2 lần trước, tính riêng từng phẩm chất
  // Danh sách unit được triệu hồi theo ID, và số unit mỗi lần đổi. Bậc nào không ghi trong "so" thì luôn có mặt đủ.
  // Muốn thêm unit hoặc đổi số lượng: thêm một dòng mới có mốc giờ "tu" ở tương lai, đừng sửa dòng cũ, để Pool đang chạy trên mọi máy không bị đổi giữa chừng.
  // Để luôn giữ được luật chống trùng thì so <= (số unit cùng phẩm chất + 4) / 3
  duLieu: [
    { tu: '2026-12-26T00:00:00Z', so: { R: 4, SR: 5, SSR: 4 }, R: [4, 9, 14, 15, 17, 21, 24, 25, 28], SR: [1, 5, 7, 10, 11, 13, 16, 18, 20, 22, 26, 30], SSR: [2, 3, 6, 12, 19, 23, 27, 29, 33, 34], UR: [8, 31, 32, 35, 36] },
    { tu: '2026-12-26T12:00:00Z', so: { R: 4, SR: 3, SSR: 2, UR: 1 }, R: [4, 9, 14, 15, 17, 21, 24, 25, 28], SR: [1, 5, 7, 10, 11, 13, 16, 18, 20, 22, 26, 30], SSR: [2, 3, 6, 12, 19, 23, 27, 29, 33, 34], UR: [8, 31, 32, 35, 36] },   // banner 1 UR, 2 SSR, 3 SR
    { tu: '2026-12-27T12:00:00Z', so: { R: 4, SR: 3, SSR: 2, UR: 1 }, R: [4, 9, 14, 15, 17, 21, 24, 25, 28], SR: [5, 7, 10, 11, 13, 16, 18, 20, 22, 26, 30], SSR: [1, 2, 3, 6, 12, 19, 23, 27, 29, 33, 34], UR: [8, 31, 32, 35, 36] },   // Phong Thần lên bậc SSR
    { tu: '2026-12-28T00:00:00Z', so: { R: 4, SR: 3, SSR: 2, UR: 1 }, R: [4, 9, 14, 15, 17, 21, 24, 25, 28], SR: [5, 7, 10, 11, 13, 16, 18, 20, 22, 26, 30], SSR: [1, 2, 3, 6, 12, 19, 23, 27, 29, 33, 34, 37], UR: [8, 31, 32, 35, 36] },   // thêm Hỏa Thần
  ],
  lichSu: 100,                                   // số lượt gần nhất được lưu
};
/* ---------- Unit trùng: đổi thành mảnh của chính unit đó, dùng mảnh để tăng sao. Luật ở js/trung-lap.js ---------- */
export const TRUNG = {
  manh: { R: 10, SR: 10, SSR: 10, UR: 10 },          // mảnh nhận được mỗi lần trùng
  giaSao: { R: [10, 20, 30, 40, 50], SR: [10, 10, 20, 30, 30], SSR: [10, 10, 10, 20, 20], UR: [10, 10, 10, 10, 10] },   // mảnh cần để lên sao 1, 2, 3, 4, 5
  ngocDuSao: { R: 10, SR: 20, SSR: 60, UR: 200 },    // trùng khi đã đủ mảnh cho 5 sao
  moiSao: { danh: .12, hoTro: .06 },                 // sức mạnh thêm mỗi sao: nhân vật đánh, nhân vật hỗ trợ hoặc kiếm vàng
};
export { MAY_CHU, MAY_CHU_CU } from './may-chu.js';
/* ---------- Số do trang quản trị chỉnh, đè lên số ở trên. Ý nghĩa từng khóa ở js/chinh.js ---------- */
import { CH } from './chinh-xa.js';
import { datSo } from './chinh.js';
datSo(CH, 'wmqtg', { NHAN_MAU, NHAN_TOC, NHAN_VANG, VANG_DAU, NHAN_MAN, QUAI: [QUAI_1, QUAI_2, QUAI_3, QUAI_4], TRIEU_HOI, GEM, DIEM_DANH, NHIEM_VU });
export const NGHI = CH['c.nghi'] ?? NGHI_GOC;       // giây nghỉ giữa hai đợt đang áp dụng
