// Tuyệt chiêu của mọi nhân vật, trừ 4 con hỗ trợ (7, 16, 21, 36). m: hệ số nhân với sát thương hiện tại, cd: giây hồi chiêu (dùng chung cho mọi bản của cùng nhân vật).
const boss = e => e.k.boss, stun = (e, t) => { e.stunT = Math.max(e.stunT, boss(e) ? t / 2 : t); e.immune = e.stunT + 1.5; e.mong = 0; };
// đồng minh biết đánh trong phạm vi buff của Thiên Vịnh, không tính chính cô
const banDuoc = (s, u) => s.units.filter(o => o !== u && o.d.dmg && Math.hypot(o.x - u.x, o.z - u.z) <= nhip27(u).R);
const near = (list, c, r) => list.filter(e => Math.hypot(e.x - c.x, e.z - c.z) <= r);
// Vạn Lưu Hải Uyên (3): dang tay, vòng nước hiện, nước bay lên, xoáy hình thành, khối nước giữa xoáy, đẩy tay, sóng bắt đầu dâng, giây sóng dâng xong (dang2), giây sóng quét hết đường, vòng nước khép, vỡ, tan, về thế
export const NHIP3 = { dang: .35, vong: .4, bay: .15, khoi: .75, day: 1.75, nem: 1.85, roi: .4, het: 3.4 };
// cấp 5: ba dòng nước nhập thành thủy long, rồng cuộn thành cầu nước rồi lao xuống. rong: lúc rồng hiện ra
export const NHIP3R = { dang: .35, vong: .4, bay: .1, rong: .35, khoi: 1.45, day: 2.3, nem: 2.45, roi: .5, het: 4.2 }, nhip3 = u => u.level >= 5 ? NHIP3R : NHIP3;
// Long Mạch Thức Tỉnh (34), tính bằng giây từ lúc bấm: vòng ma pháp hiện, cột đá trồi, tay giáng xuống (lúc này mới gây sát thương)
export const NHIP = { vong: .4, cot: 1.0, giang: 2.0 };
// Trấn Nguyên cấp 5: vòng trấn địa, đất nứt, thằn lằn đá chui lên, dựng thân, gầm, giáng xuống, tan rã
export const NHIP34R = { vong: .25, nut: .4, chui: .85, dung: 1.55, gam: 1.95, giang: 2.6, tan: 3.4, het: 4.3 };
// Ngàn Nhát Bóng Đêm (2): hiện ra giữa bầy quái, nhát đầu, khoảng cách giữa các nhát, nhát kết, bán kính vòng
export const NHIP2 = { hien: .35, chem: .8, gian: .11, xong: 1.95, r: 7, cuoi: 1.79 };
// Nguyệt Thực Ngàn Nhát (2, cấp 5): trăng hiện, bóng che dần tới lúc đủ (du), phân thân bóng hiện (than), nhảy lên trước trăng (nhay), nhát thứ mười dồn vào cú bổ trăng khuyết lúc cuoi. Sát thương mỗi nhát như cũ
export const NHIP2R = { trang: .15, hien: .45, than: .75, chem: 1.25, gian: .14, du: 2.55, nhay: 2.5, xong: 3.2, cuoi: 3.2, tan: 3.9, r: 7 }, nhip2 = u => (u === true || u?.level >= 5) ? NHIP2R : NHIP2;
// Mưa Tên (24): bắn lên trời, vòng phép mở, đợt tên đầu, khoảng cách giữa các đợt, lúc vòng phép tan, bán kính vùng
export const NHIP24 = { ban: .3, vong: .55, mua: 1.2, gian: .14, no: 2.65, r: 12 };
// Vạn Vũ Liên Xạ (28): mũi đầu hiện, đủ đội hình, quay về mục tiêu, bắt đầu phóng, khoảng cách giữa các mũi, số mũi nhỏ, mũi lớn chờ thêm, thời gian bay, về thế; m1 m2: hệ số sát thương mũi nhỏ và mũi lớn
export const NHIP28 = { hinh: .12, du: 1.0, huong: 1.15, phong: 1.4, gian: .085, n: 12, lon: .2, bay: .2, het: 3.2, m1: .5, m2: 2 };
// Vũ Điệu Song Xà (33): lao tới, cột xoáy hiện, khoảng cách giữa các nhát, tách ra hai bên, nhát tuyệt sát, về chỗ, bán kính vùng
export const NHIP33 = { lao: .75, xoay: 1.0, gian: .12, tach: 2.6, chem: 3.05, het: 3.75, r: 8.5 };
// Song Xà cấp 5 (Âm Dương Song Xà Trận): sau 12 nhát hai rắn bay lên (bay), đuổi nhau thành vòng âm dương, rồi bổ xuống (bo)
export const NHIP33R = { lao: .75, xoay: 1.0, gian: .12, tach: 2.6, bay: 2.45, bo: 3.4, chem: 3.75, het: 4.55, r: 8.5 }, nhip33 = c5 => c5 ? NHIP33R : NHIP33;
// Thạch Trụ Địa Mạch (22): nắm đấm chạm đất, địa mạch chạy, cột đầu trồi, khoảng cách giữa các cột, cột cuối chờ thêm, bán kính cột thường và cột cuối
export const NHIP22 = { dap: .45, mach: .75, cot: 1.15, gian: .13, cuoi: .22, r: 2.6, rCuoi: 5.5 };
// Bách Lôi Liên Quyền (11): cú đấm đầu, khoảng cách và số cú, thời gian bay, thu tay, cú kết liễu, nổ, về thế, nửa bề ngang đường đấm, bán kính nổ
export const NHIP11 = { dam: .55, gian: .14, n: 7, bay: .17, thu: 1.55, ket: 2.1, no: 2.3, het: 3.0, rong: 2.4, r: 6 };
// Tạ Nện Địa Chấn (9): tạ chạm đất, thời gian sóng lan, về thế, khoảng cách chỗ đập tới chân, bán kính chỗ đập, bán kính sóng
export const NHIP9 = { dap: 1.0, lan: .45, het: 2.0, xa: 3.2, rTam: 3, r: 12 };
// Phong Luân (1): đĩa gió tách khỏi chân, tới đường quái (di) rồi lăn dọc đường (quet), kéo quái, nén, nổ, gió quay về, về thế, bán kính nổ
export const NHIP1 = { tach: 1.15, di: .3, quet: 1.25, tu: 2.35, nen: 2.75, no: 3.15, ve: 3.5, het: 4.35, r: 7 };
// Lồng Đèn Phú Quý (13): nâng đèn, mở nắp, xu hiện ra, xu tới tay người chơi (lúc này cộng vàng), chĩa đèn, vòng sáng lan (lúc này làm chậm), về thế, số giây làm chậm
export const NHIP13 = { nang: .1, mo: .7, xu: 1.25, nhan: 2.35, soi: 2.5, vong: 2.8, het: 3.8, cham: 5 };
// Đại Vũ Châu (4): bắt đầu tụ nước, giọt nước đủ lớn và bay đi, tới trên đầu quái, bắt đầu rơi, chạm đất, về thế, bán kính nổ
export const NHIP4 = { tu: .15, du: 1.05, toi: 1.6, roi: 2.1, dap: 2.35, het: 3.0, r: 6 };
// Ác Mộng Tập Thể (29): vòng ma pháp hiện, cổng mở sau lưng, trói quái (bắt đầu choáng), mắt mở trên trời, năng lượng hội tụ, nổ, cổng bắt đầu khép, về thế, bán kính vùng
export const NHIP29 = { vong: .15, cong: .6, trum: 1.3, mat: 1.45, tu: 2.4, no: 2.8, dong: 3.35, het: 4.1, r: 15 };
// Vĩnh Dạ Mộng Cảnh (29, cấp 5): trời hóa mộng, bầy mắt mở trên cao (mat), nhắm lại từ tu tới no thì mộng vỡ. Sát thương, thời gian trói như cũ
export const NHIP29R = { vong: .15, cong: .55, trum: 1.3, mat: 1.15, tu: 3.0, no: 3.5, dong: 4.35, het: 5.1, r: 15 }, nhip29 = u => (u === true || u?.level >= 5) ? NHIP29R : NHIP29;
// Vạn Tượng Kính Giới (18): gương lớn hiện sau lưng, các gương nhỏ xếp vòng cung, bắt đầu phóng tia, nổ (lúc này mới gây sát thương, một lần), gương tan, về thế
export const NHIP18 = { kinh: .25, nhan: .8, tia: 1.4, no: 2.2, tan: 2.5, het: 3.0 };
// Vạn Mộc Giáng Lâm (5): khép tay, lá xoay quanh người, cổ thụ mọc sau lưng, rễ ngầm phát sáng, rễ trồi lên (lúc này mới gây sát thương, một lần), hoa nở và sóng lan, cổ thụ tan, về thế
export const NHIP5 = { khep: .1, la: .35, cay: .8, re: 1.65, troi: 2.5, hoa: 2.74, tan: 2.95, het: 3.5 };
// Vạn Vật Tiêu Tán (10): vòng ma pháp hiện, sương bùng ra, đợt sát thương đầu, khoảng cách và số đợt, sương co lại thành xoáy, về thế
export const NHIP10 = { vong: .25, bung: .45, dau: .9, gian: .62, n: 5, co: 3.45, het: 4.1 };
// Tinh Linh Bộc Phá (17): hạt sáng hiện trước ngực, đẩy tay phóng cầu, nổ (lúc này mới gây sát thương), về thế
export const NHIP17 = { tu: .2, phong: .95, no: 1.2, het: 1.8 };
// Vĩnh Dạ Miên Ca (15): vòng trăng hiện trên đầu, sao quanh người, mở tay phóng sóng, thời gian sóng lan tới mép, về thế
export const NHIP15 = { trang: .12, sao: .25, song: .7, lan: .45, het: 1.5 };
// Vạn Bọt Thủy Tinh (25): nâng tay, bong bóng bay đi, ba đợt vỡ, về thế
export const NHIP25 = { nang: .7, bay: .95, no: [1.4, 1.7, 2], het: 2.5 };
// Bách Liệt Võ Kỹ (14): giây trúng của 5 đòn, về thế
export const NHIP14 = { no: [.36, .52, .84, 1.1, 1.52], het: 2 };
// Thiên Sa Giáng Thế (30): vân cát, vòng xoáy trên cao, ba cột cát, khép tay, bão bùng, đợt cuối, về thế; dot: giây gây sát thương
export const NHIP30 = { van: .15, xoay: .35, cot: [.6, .8, 1], khep: 1.55, no: 1.95, cuoi: 2.3, het: 3, dot: [.95, 1.4, 1.95, 2.35] };
// Thiên Môn Vạn Lý (23): vòng phép dưới chân, cổng đầu mở, khoảng cách giữa các cổng, đưa tay ra trước và lụa bắt đầu xuyên cổng, giây chạm của 4 đợt, khép tay, về thế, bán kính vùng
export const NHIP23 = { vong: .3, cong: .85, gian: .09, dan: 1.85, dot: [2.5, 2.85, 3.2, 3.55], khep: 3.95, het: 5.1, r: 9 };
// Thiên Môn Khai (23, cấp 5): như trên, thêm giây các cổng bay lên (bay), cổng trời mở (mo), lụa từ tay vào cổng (lua), thác lụa buông (thac)
export const NHIP23R = { vong: .3, cong: .8, gian: .07, bay: 1.75, mo: 2.25, lua: 1.95, thac: 2.6, dan: 3.05, dot: [3.25, 3.6, 3.95, 4.3], khep: 4.75, het: 6.1, r: 9 }, nhip23 = u => u.level >= 5 ? NHIP23R : NHIP23;
// Tuyết Vũ (26): bông tuyết quanh người, vòng băng lan ra, giây chạm của 3 đợt tinh thể, về thế
export const NHIP26 = { bong: .1, vong: .4, dot: [1.05, 1.45, 1.85], het: 2.5 };
// Vạn Điệp Mộng Cảnh (20): bướm lớn hiện, tách đàn, tới nơi, trăng hiện, quái ngủ, bay lên, về thế
export const NHIP20 = { lon: .2, tach: .75, toi: 1.3, trang: 1.2, ngu: 1.6, len: 2.0, het: 2.5 };
// Vạn Thủ Hắc Uyên (6): vòng ma pháp, cầu đen tụ giữa hai tay, cổng mở, bàn tay đầu vươn ra, tất cả tới nơi, úp lòng bàn tay xuống, bắn tia, ngừng tia, bàn tay khổng lồ hiện, bắt đầu khép, nổ (lúc này mới gây sát thương), các bàn tay tan, cổng khép, về thế
export const NHIP6 = { vong: .2, cau: .4, cong: 1.15, ra: 1.35, toi: 2.3, up: 2.35, ban: 2.65, thoi: 3.25, lon: 3.1, khep: 3.5, no: 3.95, tan: 4.05, dong: 4.2, het: 5 };
// Hắc Uyên Chi Chủ (6, cấp 5): như trên tới lúc các bàn tay vươn ra, rồi kéo mép cổng (keo tới rong), bóng khổng lồ nhô lên, mắt sáng, giơ tay, vươn tới, trút hắc quang, ngừng, bắt đầu ép, nổ (lúc này mới gây sát thương), tan, cổng khép, về thế
export const NHIP6R = { vong: .2, cau: .4, cong: 1.15, ra: 1.3, keo: 1.8, rong: 2.15, hien: 2.0, mat: 2.75, gio: 3.05, vuon: 3.6, ban: 3.65, thoi: 4.3, khep: 4.4, no: 4.95, tan: 5.1, dong: 5.45, het: 6.2 }, nhip6 = u => u.level >= 5 ? NHIP6R : NHIP6;
// Vạn Kiếp Hồi Quy (19): vòng phép quanh người, đồng hồ rời tay bay lên, dang tay, đồng hồ lên tới nơi và hóa khổng lồ, kim quay ngược, vòng thời gian dưới đất, các đợt sóng, các lớp bóng quá khứ, bắt đầu hội tụ, khép tay, đồng hồ khựng, vòng co rút, lõi hình thành, nổ (lúc này mới gây sát thương), quái trúng chiêu bị tua ngược về cổng (lui, kéo dài tLui giây), đồng hồ thu nhỏ bay về (ve), tới tay (toi), về thế; r: bán kính vòng thời gian quanh bầy quái
export const NHIP19 = { vong: .1, dong: .4, dang: .65, len: 1.0, nguoc: 1.05, dat: 1.05, song: [1.2, 1.6, 2.0], bong: [1.2, 1.55, 1.9, 2.25], tu: 2.25, khep: 2.45, dung: 2.65, co: 2.65, loi: 2.6, no: 3.1, r: 14, hien: 3.4, lui: 3.55, tLui: .95, ve: 3.85, toi: 4.4, het: 4.5 };
// Cấp 5, Dòng Sông Thời Gian: như trên, thêm giây sông sao đổ từ mặt đồng hồ xuống đường (song2) và khô cạn (can); quái bị sông cuốn về cổng
export const NHIP19R = { ...NHIP19, song2: 3.2, lui: 3.75, tLui: 1.45, ve: 4.75, toi: 5.35, can: 5.6, het: 5.5 }, nhip19 = u => u.level >= 5 ? NHIP19R : NHIP19;
// Giao Hưởng Vĩnh Dạ (27): sân khấu mở, nốt nhạc bay lên, vòng quỹ đạo hiện, dải lụa, các lớp sóng âm, nốt nhạc khổng lồ, hoa nở, vòng sáng bắt đầu quét (lúc này mới có buff), quét hết tầm trong mấy giây, hoa tan, về thế
// R: bán kính buff (12 hoặc 14 ô), keo: giây buff, nhanh: tăng tốc đánh, manh: tăng sát thương
export const NHIP27 = { san: .1, not: .4, quy: .8, lua: 1.0, song: [1.15, 1.6, 2.05], cao: 2.25, hoa: 2.85, buff: 3.4, quet: .75, tan: 4.05, het: 5, R: 12 * 2.3, keo: 12, nhanh: .35, manh: .25 };
export const NHIP27R = { ...NHIP27, R: 14 * 2.3, keo: 15, nhanh: .45, manh: .3 }, nhip27 = u => u.level >= 5 ? NHIP27R : NHIP27;
// Trò Chơi Xóa Sổ (12): khe bắt đầu mở, mở hết, vòng ma pháp, bài bay ra, dựng lồng quanh quái, vết nứt không gian, đồng loạt lật mặt, quái thành hình trên bài, búng tay (lúc này mới gây sát thương), hút mảnh vỡ, khe khép, xoay người, về thế; R: bán kính (12 hoặc 15 ô), manh: hệ số sát thương, tan: quái thường còn dưới tỉ lệ máu này sau khi trúng chiêu thì tan rã luôn, cham: mức làm chậm trong lau giây
export const NHIP12 = { mo: .15, cong: .75, vong: .2, bai: .5, long: 1.3, nut: 1.45, lat: 1.95, hinh: 2.25, xoa: 2.75, hut: 2.85, dong: 3.35, quay: 3.4, het: 4, R: 12 * 2.3, manh: 6, cham: .3, lau: 3, tan: .1 };
// Vạn Vật Vô Danh (12, cấp 5): thêm lúc khe tách thành nhiều khe trời (tach), bài khổng lồ rơi xuống (lon); búng tay thành động tác xé bài
export const NHIP12R = { mo: .15, cong: .75, vong: .2, tach: .75, bai: .85, lon: 1.1, long: 1.85, nut: 2.0, lat: 2.35, hinh: 2.65, xoa: 3.25, hut: 3.38, dong: 4.15, quay: 4.35, het: 5, R: 15 * 2.3, manh: 10, cham: .4, lau: 4, tan: .25 }, nhip12 = u => (u?.level >= 5 || u === true) ? NHIP12R : NHIP12;
// Vĩnh Hằng Tĩnh Lặng (8, cấp 1-3): đồng hồ hiện sau lưng, xoay cổ tay, thời gian ngưng (quái đứng khựng), năng lượng tụ, khép tay, giải phóng (lúc này mới gây sát thương), về thế; giu, giuB: giây đóng băng quái thường, trùm và quái đặc biệt; R: bán kính, manh: hệ số sát thương, cd: hồi chiêu
export const NHIP8 = { kieu: 1, dong: .08, xoay: .3, ngung: .5, tu: 1.2, khep: 2.0, no: 2.5, het: 3, giu: 2, giuB: .5, R: 10 * 2.3, manh: 4, cd: 50 };
// Vòng Xoay Vĩnh Cửu (8, cấp 4): đồng hồ trên trời, vòng phép dưới chân quái, dư ảnh, đảo chiều kim và kéo dư ảnh về (dao), ngưng đọng, hạ tay (ha), đồng hồ nứt thành vòng (nut), các vòng co lại (co), giải phóng
export const NHIP8B = { kieu: 2, troi: .1, dat: .35, bong: .5, dao: 1.15, ngung: 1.4, ha: 2.35, khep: 2.35, nut: 2.5, co: 3.0, no: 3.4, het: 4, giu: 2.5, giuB: .75, R: 13 * 2.3, manh: 6.5, cd: 50 };
// Khởi Nguyên Và Tận Thế (8, cấp 5): trời tối, hệ đồng hồ mở ra, mọi kim dừng (ngung), ba bước chân (buoc), quá khứ hiện tại tương lai (bong), kim quay ngược (dao), khép hai tay, đồng hồ vỡ thành vòng xoáy (vo), giải phóng, trời sáng lại (sang)
export const NHIP8C = { kieu: 3, dong: .15, dat: .7, ngung: 1.1, buoc: [1.25, 1.6, 1.95], bong: 1.7, dao: 2.45, khep: 3.1, vo: 3.3, no: 4.1, sang: 4.3, het: 5, giu: 3, giuB: 1, R: 16 * 2.3, manh: 10, cd: 55 }, nhip8 = u => { const l = u?.level || 1; return l >= 5 ? NHIP8C : l >= 4 ? NHIP8B : NHIP8; };
// tầm của tuyệt chiêu tính từ người tung: xa(u) là bán kính cố định, không thì theo tầm đánh
export const tamUlt = (U, u) => U.xa ? U.xa(u) : u.s.range * (U.tam || 1);
export const ULT = {
  2:  { name: 'Ngàn Nhát Bóng Đêm', cd: 40, m: 2, tint: '#1a0830', desc: 'Lặn vào bóng tối, hiện ra cạnh con quái nhiều máu nhất và chém 10 nhát, mỗi nhát gấp 2 sát thương. Quái khác trong vòng nhận một phần tư. Cấp 5, Nguyệt Thực Ngàn Nhát: trời hóa đêm, bốn phân thân bóng cùng chém, trăng bị che khuất thì bổ trăng khuyết khổng lồ xuống.',
        run: (s, u, D, all, c) => { const p = { x: c.x, z: c.z }; const N = nhip2(u); u.t = Math.max(u.t || 0, N.xong + 1.1); for (let i = 0; i < 10; i++) s.after(i === 9 ? N.cuoi : N.chem + i * N.gian, () => { const t = c.dead ? s.strongest() : c; if (t) s.hit(t, D * 2, u); near(s.alive(), p, N.r).forEach(e => e !== t && s.hit(e, D * .5, u)); }); } },
  3:  { name: 'Vạn Lưu Hải Uyên', cd: 55, tint: '#0e6fa8', local: true, tam: 10 / 11, desc: 'Nước xoắn quanh người bay lên tụ thành cầu nước khổng lồ, rơi xuống bầy quái gây 350% sát thương trong tầm chiêu, cả quái bay, rồi dội thành một đợt sóng đẩy lùi quái và làm chậm 50% trong 4 giây (trùm lùi ít hơn, chậm 20% trong 2 giây). Cấp 5: dòng nước hóa thành thủy long.',
        run: (s, u, D, all, c, at) => { const N = nhip3(u), c5 = u.level >= 5, R = u.s.range * 10 / 11; u.t = Math.max(u.t || 0, N.het + .1); u.huy = (u.huy || 0) + 1; s.after(N.nem, () => {
          // cầu nước rơi ngay trước con dẫn đầu, nên sóng dội ra là đẩy cả bầy ngược về phía sau
          const l = near(s.alive(), u, R), dau = l.length ? l.reduce((a, b) => b.d > a.d ? b : a) : null, q = dau ? s.path.at(Math.min(s.path.len, dau.d + dau.k.spd * (1 - (dau.slow || 0)) * N.roi + 1.2)) : at, p = { x: q.x, z: q.z };
          s.emit('songThan', { uid: u.uid, x: p.x, z: p.z, nem: true });
          s.after(N.roi, () => {
            const v = near(s.alive(), u, R), r = v.map(e => Math.hypot(e.x - p.x, e.z - p.z)), L = Math.max(13, ...r.map(k => k + 3)), T = Math.min(1.05, .5 + L / 60), luc = r.map(k => k < 4 ? 0 : +(T * (1 - (1 - k / L) ** (1 / 1.6))).toFixed(3));
            s.emit('songThan', { uid: u.uid, c5, x: p.x, z: p.z, ux: u.x, uz: u.z, L, T, ai: v.map((e, i) => [e.uid, luc[i]]) });
            v.forEach((e, i) => s.after(luc[i], () => { if (e.dead) return; const b = boss(e), m = b ? .2 : .5; if (m >= e.slow || e.slowT <= 0) { e.slow = m; e.slowT = b ? 2 : 4; } s.hit(e, D * 3.5, u); if (!e.dead) s.pull(e, e.d - (b ? 3 : 9), .8); }));
          });
        }); } },
  6:  { name: 'Vạn Thủ Hắc Uyên', cd: 60, m: 4, tint: '#0d0818', local: true, tam: 10 / 12, don: u => nhip6(u).no, desc: 'Mở cổng bóng tối gọi vô số bàn tay ma thuật bắn hắc quang, rồi một bàn tay khổng lồ bóp nghẹt vùng mục tiêu: 400% sát thương lên mọi quái trong tầm chiêu, cả quái bay, làm chậm 40% trong 3 giây (trùm 15% trong 2 giây). Cấp 5: chúa tể bóng tối khổng lồ bước ra từ cổng, tự tay ép nát vùng mục tiêu.',
        run: (s, u, D, all, c, at) => { const N = nhip6(u), R = u.s.range * 10 / 12, p = { x: at.x, z: at.z }; u.t = Math.max(u.t || 0, N.het + .1); u.huy = (u.huy || 0) + 1;
          // sát thương tới từng con đúng lúc vòng sóng đen lan qua nó
          s.after(N.no, () => near(s.alive(), u, R).forEach(e => s.after(Math.min(.35, Math.hypot(e.x - p.x, e.z - p.z) / 55), () => { if (e.dead) return; const b = boss(e), m = b ? .15 : .4; if (m >= e.slow || e.slowT <= 0) { e.slow = m; e.slowT = b ? 2 : 3; } s.hit(e, D * 4, u); }))); } },
  8:  { name: 'Vĩnh Hằng Tĩnh Lặng', cd: 50, cdU: u => nhip8(u).cd, m: 4, tint: '#33457c', local: true, xa: u => nhip8(u).R, desc: 'Cả vùng rơi vào ngưng đọng: đóng băng thời gian mọi quái trong phạm vi 10 ô trong 2 giây (trùm và quái đặc biệt 0,5 giây), rồi giải phóng sóng thời gian gây 400% sát thương, cả quái bay. Cấp 4, Vòng Xoay Vĩnh Cửu: phạm vi 13 ô, 650% sát thương, đóng băng 2,5 giây (trùm và quái đặc biệt 0,75 giây). Cấp 5, Khởi Nguyên Và Tận Thế: phạm vi 16 ô, 1000% sát thương, đóng băng 3 giây (trùm và quái đặc biệt 1 giây), hồi chiêu 55 giây.',
        run: (s, u, D) => { const N = nhip8(u), giu = new Set(), trong = () => s.alive().filter(e => giu.has(e) || Math.hypot(e.x - u.x, e.z - u.z) <= N.R); u.t = Math.max(u.t || 0, N.het + .1); u.huy = (u.huy || 0) + 1;
          // con nào đã bị ngưng đọng thì vẫn trúng dù sau đó đi ra ngoài phạm vi
          s.after(N.ngung, () => { const l = trong().map(e => { giu.add(e); const t = boss(e) || e.type === 'special' ? N.giuB : N.giu; e.stunT = Math.max(e.stunT, t); e.immune = Math.max(e.immune || 0, e.stunT + 1.5); e.mong = 0; return [e.uid, t]; }); s.emit('ngungTG', { ai: l }); }); s.after(N.no, () => trong().forEach(e => s.hit(e, D * N.manh, u))); } },
  12: { name: 'Trò Chơi Xóa Sổ', cd: 55, m: 6, tint: '#2a1160', local: true, xa: u => nhip12(u).R, don: u => nhip12(u).xoa, desc: 'Khe hư không mở thành cổng, hàng trăm lá bài nhốt từng con quái, biến chúng thành hình vẽ trên bài rồi búng tay xóa sổ: 600% sát thương lên mọi quái trong phạm vi 12 ô, cả quái bay, làm chậm 30% trong 3 giây (trùm một nửa). Quái thường còn dưới 10% máu tan rã luôn. Cấp 5, Vạn Vật Vô Danh: phạm vi 15 ô, 1000% sát thương, làm chậm 40% trong 4 giây, quái thường còn dưới 25% máu tan rã luôn.',
        run: (s, u, D) => { const N = nhip12(u), giu = new Set(), trong = () => s.alive().filter(e => giu.has(e) || Math.hypot(e.x - u.x, e.z - u.z) <= N.R); u.t = Math.max(u.t || 0, N.het + .1); u.huy = (u.huy || 0) + 1;
          // con nào đã bị lồng bài nhốt thì vẫn trúng dù sau đó đi ra ngoài phạm vi
          s.after(N.long, () => trong().forEach(e => giu.add(e))); s.after(N.xoa, () => trong().forEach(e => { const m = N.cham * (boss(e) ? .5 : 1); if (m >= e.slow || e.slowT <= 0) { e.slow = m; e.slowT = N.lau; } s.hit(e, D * N.manh, u); if (!e.dead && !boss(e) && e.hp < e.max * N.tan) { u.dealt += e.hp; s.kill(e); } })); } },
  19: { name: 'Vạn Kiếp Hồi Quy', cd: 55, m: 4, tint: '#1d1648', local: true, tam: 10 / 12, don: u => nhip19(u).no, desc: 'Gọi đồng hồ ma pháp khổng lồ quay ngược, tua lại quá khứ của bầy quái rồi dồn tất cả vào một điểm và bùng nổ: 400% sát thương lên mọi quái trong tầm chiêu, cả quái bay, làm chậm 40% trong 3 giây (trùm 20% trong 2 giây). Hết chiêu, mọi quái trúng đòn bị tua ngược về cổng xuất hiện, máu đã mất vẫn mất. Cấp 5: dòng sông sao cuốn quái về cổng rồi làm chậm 50% trong 3 giây (trùm 20% trong 2 giây).',
        run: (s, u, D, all, c, at) => { const dinh = new Set(), c5 = u.level >= 5, N = nhip19(u), R = u.s.range * 10 / 12, p = { x: at.x, z: at.z }; const giu = new Set(),
          // trúng chiêu: quái trong tầm chiêu, quái đứng trong vòng thời gian (vẽ quanh bầy quái), và quái đã bị vòng bắt từ lúc mở ra dù sau đó chạy đi
          trung = () => s.alive().filter(e => giu.has(e) || Math.hypot(e.x - u.x, e.z - u.z) <= R || Math.hypot(e.x - p.x, e.z - p.z) <= N.r); u.t = Math.max(u.t || 0, N.het + .1); u.huy = (u.huy || 0) + 1;
          // sát thương tới từng con lúc vòng xung kích lan qua nó
          s.after(N.dat, () => trung().forEach(e => giu.add(e)));
          s.after(N.no, () => trung().forEach(e => s.after(Math.min(.35, Math.hypot(e.x - p.x, e.z - p.z) / 55), () => { if (e.dead) return; const b = boss(e), m = b ? .2 : .4; if (m >= e.slow || e.slowT <= 0) { e.slow = m; e.slowT = b ? 2 : 3; } dinh.add(e); s.hit(e, D * 4, u); })));
          // tua ngược cả bầy dọc đường đi về cổng; con đi trước dừng cách cổng một chút để không chồng lên nhau
          s.after(N.lui, () => { const l = [...dinh].filter(e => !e.dead).sort((a, b) => a.d - b.d); if (!l.length) return; const g = Math.min(1.1, 8 / l.length); l.forEach((e, i) => s.tuaVe(e, Math.min(e.d, i * g), N.tLui)); const q = s.path.at(0); s.emit('tuaVe', { x: q.x, z: q.z, T: N.tLui, c5, ai: l.map(e => e.uid) });
            if (c5) s.after(N.tLui, () => l.forEach(e => { if (e.dead) return; const b = boss(e), m = b ? .2 : .5; if (m >= e.slow || e.slowT <= 0) { e.slow = m; e.slowT = b ? 2 : 3; } })); });
          // sông sao chảy từ trước mặt con dẫn đầu, theo đúng đường đi, ngược về cổng
          if (c5) s.after(N.song2, () => { const v = trung(), d1 = Math.min(s.path.len, Math.max(8, ...v.map(e => e.d)) + 5), n = Math.ceil(d1 / 1.5), pts = []; for (let i = 0; i <= n; i++) { const q = s.path.at(d1 * (1 - i / n)); pts.push([+q.x.toFixed(1), +q.z.toFixed(1)]); } s.emit('songSao', { pts, x: p.x, z: p.z, T: N.can - N.song2 }); }); } },
  23: { name: 'Thiên Môn Vạn Lý', cd: 45, m: 10, tint: '#12403f', don: u => nhip23(u).dot[0], desc: 'Mở chín cánh cổng không gian quanh bầy quái, lụa cam xuyên cổng đánh 4 đợt lên mọi quái trong vùng, cả quái bay: mỗi đợt 250% sát thương, tổng 1000%, giữ chân 1,5 giây (trùm 0,75 giây). Cấp 5: các cổng ghép thành cổng trời khổng lồ, lụa buông xuống như thác.',
        run: (s, u, D, all, c, at) => { const N = nhip23(u), p = { x: at.x, z: at.z }; u.t = Math.max(u.t || 0, N.het + .1); u.huy = (u.huy || 0) + 1; N.dot.forEach((t, i) => s.after(t, () => near(s.alive(), p, N.r).forEach(e => { if (!i) stun(e, 1.5); s.hit(e, D * 2.5, u); }))); } },
  27: { name: 'Giao Hưởng Vĩnh Dạ', cd: 55, tint: '#5e1f58', always: true, dong: true, can: (s, u) => banDuoc(s, u).length ? null : 'Chưa có đồng minh nào trong tầm chiêu', desc: 'Màn giao hưởng buff mọi đồng minh trong phạm vi 12 ô: tăng 35% tốc đánh và 25% sát thương trong 12 giây. Không gây sát thương. Cấp 5, Thiên Khúc Giáng Lâm: phạm vi 14 ô, tăng 45% tốc đánh và 30% sát thương trong 15 giây.',
        run: (s, u) => { const N = nhip27(u); u.t = Math.max(u.t || 0, N.het + .1); u.huy = (u.huy || 0) + 1;
          s.after(N.buff, () => { if (!s.units.includes(u)) return; const l = banDuoc(s, u).map(o => [o, +(Math.hypot(o.x - u.x, o.z - u.z) / N.R * N.quet).toFixed(2)]); s.emit('giaoHuong', { uid: u.uid, x: u.x, z: u.z, c5: u.level >= 5, nhanh: N.nhanh, manh: N.manh, hetHoa: +(N.tan - N.buff).toFixed(2), ai: l.map(([o, q]) => [o.uid, q]) });
            // cùng nguồn Thiên Vịnh thì không cộng dồn: lấy mức mạnh hơn, làm mới thời gian
            l.forEach(([o, q]) => s.after(q, () => { const con = o.vkT > 0; o.vkH = Math.max(con ? o.vkH : 0, N.nhanh); o.vkD = Math.max(con ? o.vkD : 0, N.manh); o.vkT = Math.max(con ? o.vkT : 0, N.keo); })); }); } },
  29: { name: 'Ác Mộng Tập Thể', cd: 50, m: 6, tint: '#1c0838', don: u => nhip29(u).trum, desc: 'Mở cổng mộng cảnh, trói mọi quái trong vùng rộng 4 giây (trùm 2 giây) rồi nổ gấp 6 sát thương, trúng cả quái bay. Cấp 5, Vĩnh Dạ Mộng Cảnh: con mắt khổng lồ mở giữa trời đêm, nhốt quái trong bong bóng mộng, mắt nhắm lại thì mộng vỡ thành sen.',
        run: (s, u, D, all, c, at) => { const N = nhip29(u), p = { x: at.x, z: at.z }; u.t = Math.max(u.t || 0, N.het + .1); s.after(N.trum, () => { const l = near(s.alive(), p, N.r); l.forEach(e => stun(e, 4)); s.emit('acMong', { u, ai: l.map(e => e.uid) }); }); s.after(N.no, () => near(s.alive(), p, N.r).forEach(e => s.hit(e, D * 6, u))); } },
  31: { name: 'Nguyệt Thực', cd: 60, m: 1.5, tint: '#08030f', desc: 'Bóng tối phủ cả bản đồ, mọi quái mất 1,5 lần sát thương mỗi giây trong 8 giây.', run: (s, u, D, all) => all.forEach(e => e.dots.set('ult31', { dps: D * 1.5, t: 8, u })) },
  32: { name: 'Mặt Trời Giáng Thế', cd: 60, m: 12, tint: '#ffb020', desc: 'Thả mặt trời xuống giữa đàn quái: gấp 12 sát thương ở tâm nổ, gấp 4 ở phần còn lại của bản đồ.',
        run: (s, u, D, all, c) => { const p = { x: c.x, z: c.z }; s.after(.9, () => s.alive().forEach(e => s.hit(e, D * (Math.hypot(e.x - p.x, e.z - p.z) < 14 ? 12 : 4), u))); } },
  33: { name: 'Vũ Điệu Song Xà', cd: 40, m: 10, tint: '#0f4a38', desc: 'Song xà xoắn thành cột xoáy cuốn quái vào giữa: 12 nhát, mỗi nhát bằng 1 đòn đánh, rồi hai luồng kiếm khí giao nhau nổ gấp 10 sát thương. Cấp 5: Âm Dương Song Xà Trận, hai rắn bay lên hóa vòng âm dương rồi cùng bổ xuống.',
        run: (s, u, D, all, c) => { const p = { x: c.x, z: c.z }, N = nhip33(u.level >= 5), trong = () => near(s.alive(), p, N.r); u.t = Math.max(u.t || 0, N.het + .5); s.after(N.xoay, () => trong().forEach(e => { if (!boss(e)) s.pull(e, c.dead ? e.d : c.d + (e.d - c.d) * .45, 1.2); })); for (let i = 0; i < 12; i++) s.after(N.xoay + .1 + i * N.gian, () => trong().forEach(e => s.hit(e, D, u))); s.after(N.chem, () => trong().forEach(e => s.hit(e, D * 10, u))); } },
  34: { name: 'Long Mạch Thức Tỉnh', cd: 50, m: 6, tint: '#7a4a10', desc: 'Cột đá trồi lên từ lòng đất rồi nổ tung cả bản đồ: gấp 6 sát thương và choáng 2 giây mọi quái dưới đất (trùm 1 giây). Cấp 5: thằn lằn đá Địa Tích phá đất chui lên bổ xuống cùng cú giáng.',
        run: (s, u, D) => { const g = u.level >= 5 ? NHIP34R.giang : NHIP.giang; u.t = Math.max(u.t || 0, g + 1.9); s.after(g, () => s.alive().filter(e => !e.k.fly).forEach(e => { s.hit(e, D * 6, u); if (!e.dead) stun(e, 2); })); } }, // chờ vụ nổ tan hẳn mới đánh thường lại
  35: { name: 'Hố Đen Tận Thế', cd: 60, m: 9, tint: '#0c0218', desc: 'Hút quái trong vùng rộng vào một điểm rồi nổ, gấp 9 sát thương.',
        run: (s, u, D, all, c) => { const d = c.d; near(all, c, 20).forEach(e => { s.pull(e, boss(e) ? e.d : d, 1.3); s.after(1.3, () => s.hit(e, D * 9, u)); }); } },
  1:  { name: 'Phong Luân', cd: 40, m: 6, tint: '#1f3f66', desc: 'Cơn gió dưới chân lớn thành bánh xe gió lăn dọc đường quái, trúng 4 nhát mỗi nhát nửa đòn đánh, rồi nén lại và nổ gấp 6 sát thương.',
        run: (s, u, D, all, c) => { const N = NHIP1, P = s.path, dc = Math.max(3, Math.min(P.len - 2, c.d + (c.stunT > 0 ? 0 : c.k.spd * (1 - (c.slow || 0)) * 2))), o = d => { const p = P.at(d); return { x: p.x, z: p.z }; }, tam = o(dc), dem = new Map(), n = 25, cho = k => k < .667 ? dc + 9 - 18 * k / .667 : dc - 9 + 9 * (k - .667) / .333; u.t = Math.max(u.t || 0, N.het + .1);
          s.emit('phongLuan', { u, duong: Array.from({ length: 46 }, (_, i) => o(cho(i / 45))).filter((p, i, a) => !i || Math.hypot(p.x - a[i - 1].x, p.z - a[i - 1].z) > .05), c: tam });
          for (let i = 0; i <= n; i++) s.after(N.tach + N.di + i / n * N.quet, () => { const d = cho(i / n); s.alive().forEach(e => { const k = dem.get(e) || 0; if (k < 4 && Math.abs(e.d - d) < 2.4) { dem.set(e, k + 1); if (!k) s.emit('cuon', { uid: e.uid }); s.hit(e, D * .5, u); } }); });
          s.after(N.tu, () => s.alive().forEach(e => { if (e.d > dc && e.d < dc + 11) s.pull(e, Math.max(dc, e.d - (boss(e) ? 1.2 : 5)), .7); })); s.after(N.no, () => near(s.alive(), tam, N.r).forEach(e => s.hit(e, D * 6, u))); } },
  4:  { name: 'Đại Vũ Châu', cd: 11, m: 6, tint: '#24406e', local: true, don: NHIP4.dap, desc: 'Gom nước thành giọt mưa khổng lồ rồi thả xuống chỗ đông quái: gấp 6 sát thương mọi quái trong vùng nổ nước.',
        run: (s, u, D, all, c, at) => { const N = NHIP4; u.t = Math.max(u.t || 0, N.het + .1); s.after(N.dap, () => near(s.alive(), at, N.r).forEach(e => s.hit(e, D * 6, u))); } },
  5:  { name: 'Vạn Mộc Giáng Lâm', cd: 45, m: 6.4, tint: '#123f22', don: NHIP5.troi, desc: 'Gọi cổ thụ khổng lồ, rễ gai đồng loạt trồi lên dưới chân quái rồi nở hoa ngọc: gấp 6,4 sát thương lên mọi quái đất trên bản đồ, một lần duy nhất. Không trúng quái bay.',
        run: (s, u, D) => { const N = NHIP5; u.t = Math.max(u.t || 0, N.het + .1); s.after(N.troi, () => s.alive().filter(e => !e.k.fly).forEach(e => s.hit(e, D * 6.4, u))); } },
  9:  { name: 'Tạ Nện Địa Chấn', cd: 40, m: 10, tint: '#3a2416', local: true, tam: 1.25, desc: 'Nện tạ xuống đất: gấp 10 sát thương ngay chỗ đập, sóng nửa vòng lan ra trước gấp 5. Không trúng quái bay.',
        run: (s, u, D, all, c) => { const N = NHIP9, l = Math.hypot(c.x - u.x, c.z - u.z) || 1, dx = (c.x - u.x) / l, dz = (c.z - u.z) / l, tam = { x: u.x + dx * N.xa, z: u.z + dz * N.xa }, da = new Set(); u.t = Math.max(u.t || 0, N.het + .1); const dat = () => s.alive().filter(e => !e.k.fly && !da.has(e));
          s.after(N.dap, () => near(dat(), tam, N.rTam).forEach(e => { da.add(e); s.hit(e, D * 10, u); })); for (let i = 1; i <= 6; i++) s.after(N.dap + i / 6 * N.lan, () => dat().forEach(e => { const x = e.x - u.x, z = e.z - u.z; if (Math.hypot(x, z) <= N.xa + (N.r - N.xa) * i / 6 && x * dx + z * dz > .25 * Math.hypot(x, z)) { da.add(e); s.hit(e, D * 5, u); } })); } },
  10: { name: 'Vạn Vật Tiêu Tán', cd: 50, m: 5 / 3, tint: '#2c2140', desc: 'Tan thành biển sương phủ kín bản đồ: 5 đợt sương xuyên qua mọi quái đất và quái bay, mỗi đợt gấp 1,67 sát thương, kèm Ăn Mòn 4 giây.',
        run: (s, u, D) => { const N = NHIP10, a = u.s.dot * s.boost(u); u.t = Math.max(u.t || 0, N.het + .1); for (let i = 0; i < N.n; i++) s.after(N.dau + i * N.gian, () => s.alive().forEach(e => { s.anMon(e, a, u.d.dotT, u); s.hit(e, D * 5 / 3, u); })); } },
  11: { name: 'Bách Lôi Liên Quyền', cd: 45, m: 8, tint: '#0c2f5c', local: true, tam: 1.5, desc: 'Bảy cú đấm điện xuyên cả hàng quái phía trước, mỗi cú bằng 1 đòn đánh, rồi một cú kết liễu nổ gấp 8 sát thương và choáng 1 giây.',
        run: (s, u, D, all, c) => { const N = NHIP11, p = { x: c.x, z: c.z }, l = Math.hypot(c.x - u.x, c.z - u.z) || 1, dx = (c.x - u.x) / l, dz = (c.z - u.z) / l, xa = Math.max(4, l) + N.r * .55; u.t = Math.max(u.t || 0, N.het + .2);
          for (let i = 0; i < N.n; i++) s.after(N.dam + i * N.gian + N.bay * .8, () => s.alive().forEach(e => { const k = (e.x - u.x) * dx + (e.z - u.z) * dz; if (k > -.5 && k < xa + 1 && Math.abs((e.x - u.x) * dz - (e.z - u.z) * dx) < N.rong) s.hit(e, D, u); })); s.after(N.no, () => near(s.alive(), p, N.r).forEach(e => { s.hit(e, D * 8, u); if (!e.dead) stun(e, 1); })); } },
  13: { name: 'Lồng Đèn Phú Quý', cd: 60, tint: '#141a4a', always: true, desc: 'Mở lồng đèn thả đom đóm: nhận thêm vàng bằng 1,5 lần mức tạo mỗi đợt, rồi ánh sáng níu chân mọi quái, chậm 35% trong 5 giây (trùm 17%).',
        run: (s, u) => { const N = NHIP13, g = Math.round(u.s.gold * 1.5); s.after(N.nhan, () => { if (s.P[u.o]) s.P[u.o].money += g; s.emit('gold', { u, gold: g }); });
          s.after(N.vong, () => { const l = s.alive(); for (const e of l) { e.slow = Math.max(e.slow, boss(e) ? .17 : .35); e.slowT = Math.max(e.slowT, N.cham); } s.emit('niuChan', { u, ai: l.map(e => e.uid), T: N.cham }); }); } },
  14: { name: 'Bách Liệt Võ Kỹ', cd: 40, tint: '#24508f', local: true, tam: 1, desc: 'Lao vào con quái đất khỏe nhất trong tầm, tung chuỗi 5 đòn quyền cước: mỗi đòn 50% sát thương, tổng 250%.',
        run: (s, u, D, all, c) => { const N = NHIP14; u.t = Math.max(u.t || 0, N.het + .1); N.no.forEach(t => s.after(t, () => { const e = c.dead ? near(s.alive(), c, 4).find(e => !e.k.fly) : c; if (e) s.hit(e, D * .5, u); })); } },
  15: { name: 'Vĩnh Dạ Miên Ca', cd: 45, tint: '#6a58a8', local: true, tam: 1, desc: 'Tỏa làn sóng ru ngủ trong tầm đánh: mọi quái trúng sóng ngủ gục 3 giây (trùm 1,5 giây), cả quái bay. Không gây sát thương, không tác dụng lên quái đang miễn nhiễm khống chế.',
        run: (s, u) => { const N = NHIP15, R = u.s.range, da = new Set(); u.t = Math.max(u.t || 0, N.het + .1); for (let i = 1; i <= 6; i++) s.after(N.song + i / 6 * N.lan, () => { const r = R * (1 - (1 - i / 6) ** 1.6), l = near(s.alive(), u, r).filter(e => !da.has(e)); l.forEach(e => da.add(e)); const ai = l.filter(e => !(e.immune > 0)); ai.forEach(e => stun(e, 3)); if (ai.length) s.emit('ngu', { u, ai: ai.map(e => [e.uid, boss(e) ? 1.5 : 3]) }); }); } },
  17: { name: 'Tinh Linh Bộc Phá', cd: 35, m: 100 / 18, tint: '#5f9a34', desc: 'Dồn bụi tiên thành quả cầu ánh sáng rồi phóng vào con quái nhiều máu nhất, nổ hình ngôi sao: gấp 5,6 sát thương lên đúng 1 mục tiêu, trúng cả quái bay.',
        run: (s, u, D, all, c) => { const N = NHIP17; u.t = Math.max(u.t || 0, N.het + .1); s.after(N.no, () => { const t = c.dead ? s.alive().sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0] : c; if (t) s.hit(t, D * 100 / 18, u); }); } },
  18: { name: 'Vạn Tượng Kính Giới', cd: 40, m: 6, tint: '#0c4a38', don: NHIP18.no, desc: 'Gọi các gương phản chiếu chính mình cùng phóng tia sáng, hội tụ thành vụ nổ pha lê: gấp 6 sát thương lên mọi quái trên bản đồ, cả quái bay, một lần duy nhất.',
        run: (s, u, D) => { const N = NHIP18; u.t = Math.max(u.t || 0, N.het + .1); s.after(N.no, () => s.alive().forEach(e => s.hit(e, D * 6, u))); } },
  20: { name: 'Vạn Điệp Mộng Cảnh', cd: 50, tint: '#3a1a6a', local: true, tam: 1, desc: 'Đàn bướm đen tím bay tới mọi quái trong tầm đánh, cả quái bay: 150% sát thương rồi ru ngủ 3 giây. Quái đang ngủ trúng đòn khác sẽ tỉnh ngay, trùm không bị ngủ.',
        run: (s, u, D) => { const N = NHIP20; u.t = Math.max(u.t || 0, N.het + .1); s.after(N.ngu, () => { const l = near(s.alive(), u, u.s.range); l.forEach(e => s.hit(e, D * 1.5, u)); const ai = l.filter(e => !e.dead && !boss(e) && !(e.immune > 0)); ai.forEach(e => { stun(e, 3); e.mong = 1; }); if (ai.length) s.emit('ngu', { u, ai: ai.map(e => [e.uid, 3]) }); }); } },
  22: { name: 'Thạch Trụ Địa Mạch', cd: 45, m: 2, tint: '#123f3a', desc: 'Nện hai nắm đấm, gọi 9 cột đá trồi dọc đường quái đi: mỗi cột gấp 2 sát thương, cột cuối gấp 5 và choáng 1,5 giây quanh nó.',
        run: (s, u, D, all, c) => { const N = NHIP22, L = s.path.len, giu = d => Math.max(1, Math.min(L - 1, d)), d0 = c.d - 9, pts = Array.from({ length: 9 }, (_, i) => { const p = s.path.at(giu(d0 + i * 2.35)); return { x: p.x, z: p.z }; }), dai = Array.from({ length: 33 }, (_, i) => { const p = s.path.at(giu(d0 + i * .6)); return { x: p.x, z: p.z }; }); u.t = Math.max(u.t || 0, N.cot + 8 * N.gian + N.cuoi + 1.3); s.emit('cotDa', { u, pts, dai });
          pts.forEach((p, i) => { const last = i === 8; s.after(N.cot + i * N.gian + (last ? N.cuoi : 0) + .05, () => near(s.alive(), p, last ? N.rCuoi : N.r).filter(e => !e.k.fly).forEach(e => { s.hit(e, D * (last ? 5 : 2), u); if (last && !e.dead) stun(e, 1.5); })); }); } },
  24: { name: 'Mưa Tên', cd: 40, m: .8, tint: '#1f4a24', desc: 'Trút mưa tên xuống một vùng: 10 đợt, mỗi đợt 80% sát thương.',
        run: (s, u, D, all, c) => { const p = { x: c.x, z: c.z }; u.t = Math.max(u.t || 0, NHIP24.no + .4); for (let i = 0; i < 10; i++) s.after(NHIP24.mua + i * NHIP24.gian, () => near(s.alive(), p, NHIP24.r).forEach(e => s.hit(e, D * .8, u))); } },
  25: { name: 'Vạn Bọt Thủy Tinh', cd: 40, tint: '#4f9cc4', local: true, tam: 1, desc: 'Thả hàng chục bong bóng xà phòng vỡ thành 3 đợt lên mọi quái trong tầm đánh, cả quái bay: mỗi đợt 40% sát thương, tổng 120%.',
        run: (s, u, D) => { const N = NHIP25; u.t = Math.max(u.t || 0, N.het + .1); N.no.forEach(t => s.after(t, () => near(s.alive(), u, u.s.range).forEach(e => s.hit(e, D * .4, u)))); } },
  26: { name: 'Tuyết Vũ', cd: 45, tint: '#7fa6bf', local: true, tam: 1, desc: 'Tinh thể băng rơi thành 3 đợt lên mọi quái trong tầm đánh, cả quái bay: mỗi đợt 70% sát thương, tổng 210%.',
        run: (s, u, D) => { const N = NHIP26; u.t = Math.max(u.t || 0, N.het + .1); N.dot.forEach(t => s.after(t, () => near(s.alive(), u, u.s.range).forEach(e => s.hit(e, D * .7, u)))); } },
  28: { name: 'Vạn Vũ Liên Xạ', cd: 40, m: 8, tint: '#5c0f38', local: true, tam: 1.5, desc: 'Gọi 13 lưỡi lông vũ hồng kim xòe thành quạt rồi phóng liên tiếp vào con quái nhiều máu nhất trong tầm chiêu: 12 lưỡi, mỗi lưỡi 50% sát thương, lưỡi cuối lớn hơn gây 200%, tổng 800%. Mục tiêu gục thì các lưỡi còn lại chuyển sang con gần nhất, trúng cả quái bay.',
        run: (s, u, D, all, c) => { const N = NHIP28, R = u.s.range * 1.5; let m = c; u.t = Math.max(u.t || 0, N.het + .1);
          for (let i = 0; i <= N.n; i++) s.after(N.phong + i * N.gian + (i === N.n ? N.lon : 0), () => { if (m.dead) { const p = m; m = near(s.alive(), u, R).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] || p; } if (m.dead) { s.emit('phongMui', { uid: u.uid, i, het: 1 }); return; } const e = m; s.emit('phongMui', { uid: u.uid, i, m: e.uid, x: e.x, z: e.z, fly: !!e.k.fly }); s.after(N.bay, () => { if (!e.dead) s.hit(e, D * (i === N.n ? N.m2 : N.m1), u); }); }); } },
  30: { name: 'Thiên Sa Giáng Thế', cd: 50, tint: '#9a6a28', local: true, tam: 1, desc: 'Gọi vòng xoáy và cột cát rồi dồn thành bão: 4 đợt lên mọi quái trong tầm đánh, cả quái bay, mỗi đợt 65% sát thương, tổng 260%.',
        run: (s, u, D) => { const N = NHIP30; u.t = Math.max(u.t || 0, N.het + .1); N.dot.forEach(t => s.after(t, () => near(s.alive(), u, u.s.range).forEach(e => s.hit(e, D * .65, u)))); } },
};
