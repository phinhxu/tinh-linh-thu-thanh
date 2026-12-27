import { byId } from './data.js';
import { ULT, ghiChieu } from './ult.js';
// Mô tả ngắn cho màn chi tiết nhân vật: [tên đòn thường, đòn thường, tuyệt chiêu, tuyệt chiêu ở cấp 5 nếu có khác]. Số lấy từ js/data.js và js/ult.js; {600}% là sát thương chiêu, tự nhân theo số đang áp dụng.
const so = v => String(Math.round(v * 100) / 100).replace('.', ','), U = byId;
const pt = v => String(Math.round(v * 1000) / 10).replace('.', ',') + '%';
export const MO_TA = {
  1: ['Phong Nhận Xuyên Kích', 'Đánh xuyên cả hàng quái.', 'Vòng xoáy gió nằm ngang, 8 đợt, tổng {480}% sát thương.', 'Bão gió 8 đợt mỗi đợt {65}%, rồi sóng xung kích nổ {500}% sát thương.'],
  2: ['Bóng Kiếm', `Đánh 1 mục tiêu, ${pt(U[2].crit)} chí mạng gấp đôi.`, 'Chém con quái nhiều máu nhất 10 nhát, tổng {1400}% sát thương.'],
  3: ['Thủy Lưu', `Nổ lan, quái xung quanh chịu ${pt(U[3].lan)} sát thương.`, 'Cầu nước gây {390}% sát thương, đẩy lùi và làm chậm 50% trong 4 giây.'],
  4: ['Mây Mưa', 'Trút mưa lên cả nhóm quái.', 'Thả giọt mưa khổng lồ vào chỗ đông quái, gây {600}% sát thương.'],
  5: ['Mộc Linh Xuyên Kích', 'Phóng gai vào 1 quái dưới đất.', 'Rễ gai trồi khắp bản đồ, gây {640}% sát thương lên mọi quái đất.'],
  6: ['Hắc Quang', 'Tia sáng xuyên tối đa 2 mục tiêu.', 'Bàn tay bóng tối gây {400}% sát thương, làm chậm 40% trong 3 giây.'],
  7: ['Hoa Vũ Chúc Phúc', `Tăng sát thương đồng đội trong tầm, ${pt(byId[7].buff)} mỗi cấp. Không tấn công.`],
  8: ['Thời Luân', 'Nổ vùng nhỏ, mọi quái trong vùng chịu trọn sát thương.', 'Đóng băng thời gian 2 giây rồi gây {400}% sát thương.', '{1000}% sát thương, đóng băng 3 giây.'],
  9: ['Quyền Hoa', 'Đánh gần, lan nhẹ sang quái sát bên.', 'Mọi Lực Sĩ gần quái cùng nện đất, mỗi con {500}%, sóng lan ra trước {250}%.'],
  10: ['Thực Vụ Ăn Mòn', `Đánh 1 mục tiêu, gây thêm Ăn Mòn trong ${so(U[10].dotT)} giây.`, '5 đợt sương phủ kín bản đồ, mỗi đợt {167}% sát thương, kèm Ăn Mòn.'],
  11: ['Quyền Điện', 'Đấm 1 con rồi lan sang 3 con gần đó.', '7 cú đấm xuyên hàng, rồi cú kết liễu nổ {800}% và choáng 1 giây.'],
  12: ['Phiến Bài Hư Vô', `Đánh 1 mục tiêu, gây chảy máu ${so(U[12].dotT)} giây.`, 'Gây {600}% sát thương, chậm 30%. Quái thường dưới 10% máu bị xóa luôn.', '{1000}% sát thương, xóa quái thường dưới 25% máu.'],
  13: ['Gom Ánh Đèn', `Tạo ${byId[13].gold} vàng mỗi cấp sau mỗi đợt quái. Không tấn công.`, 'Nhận ngay 1,5 lần vàng một đợt và làm chậm mọi quái 35% trong 5 giây.'],
  14: ['Liên Hoàn Quyền', 'Đánh gần 1 quái dưới đất.', 'Tung 5 đòn vào con quái đất khỏe nhất, tổng {500}% sát thương.'],
  15: ['Mộng Quang', 'Đánh 1 mục tiêu.', 'Ru ngủ mọi quái trong tầm 3 giây, trùm 1,5 giây. Không gây sát thương.'],
  16: ['Khúc Nhạc Tăng Tốc', `Tăng tốc đánh đồng đội trong tầm, từ ${pt(byId[16].haste)} tới ${pt(byId[16].haste * 2.2)} theo cấp. Không tấn công.`],
  17: ['Hạt Nắng', 'Đánh 1 mục tiêu.', 'Ép nhỏ con quái nhiều máu nhất rồi cho nổ, gây {560}% sát thương.'],
  18: ['Kính Quang Phản Xạ', 'Đánh 1 con rồi bật sang 2 con gần đó, 60% sát thương.', 'Gương phản chiếu gây {600}% sát thương lên mọi quái trên bản đồ.'],
  19: ['Thời Khắc Đảo Chiều', `Nổ lan, quái xung quanh chịu ${pt(U[19].lan)} sát thương.`, 'Gây {400}% sát thương, làm chậm 40%, rồi tua quái về cổng. Trùm không bị tua.'],
  20: ['Mộng Điệp', 'Thả bướm vào 1 mục tiêu.', 'Bầy bướm gây {150}% sát thương rồi ru ngủ 3 giây. Trùm không bị ngủ.'],
  21: ['Tiệc Ngọt Sức Mạnh', `Tăng sát thương đồng đội trong tầm, ${pt(byId[21].buff)} mỗi cấp. Không tấn công.`],
  22: ['Tinh Thể Trồi', 'Pha lê đâm lên, trúng cả quái đứng gần.', '9 trụ pha lê mọc dọc đường, mỗi trụ {200}%, trụ cuối {500}% và choáng 1,5 giây.'],
  23: ['Vũ Lụa Xuyên Ảnh', 'Dải lụa xuyên tối đa 2 mục tiêu.', 'Lụa đánh 4 đợt cả vùng, tổng {1260}% sát thương, giữ chân 1,5 giây.'],
  24: ['Bắn Tên', 'Bắn xa 1 mục tiêu.', 'Mưa tên 10 đợt xuống một vùng, mỗi đợt {80}% sát thương.'],
  25: ['Thủy Phiến', `Nổ lan, quái xung quanh chịu ${pt(U[25].lan)} sát thương.`, 'Bong bóng vỡ 3 đợt trong tầm, tổng {400}% sát thương.'],
  26: ['Băng Tiễn', `Đánh 1 mục tiêu, làm chậm ${pt(U[26].slow)} trong ${so(U[26].slowT)} giây.`, 'Tuyết rơi 3 đợt trong tầm, tổng {240}% sát thương.'],
  27: ['Âm Ba Hồng Ngọc', 'Đánh 1 mục tiêu.', 'Đồng đội quanh mình tăng 35% tốc đánh, 25% sát thương trong 12 giây.', 'Tăng 45% tốc đánh, 30% sát thương trong 15 giây.'],
  28: ['Hồng Kim Xạ Kích', 'Đánh 1 mục tiêu.', '13 lưỡi lông vũ nhắm con quái nhiều máu nhất, tổng {800}% sát thương.'],
  29: ['Mộng Ảnh', `Nổ vùng nhỏ, ${pt(U[29].stun)} gây choáng ${so(U[29].stunT)} giây.`, 'Trói quái cả vùng 4 giây rồi nổ {600}% sát thương.'],
  30: ['Sa Tiễn', `Nổ lan, quái xung quanh chịu ${pt(U[30].lan)} sát thương.`, 'Bão cát 4 đợt trong tầm, tổng {300}% sát thương.'],
  31: ['Nguyệt Nhận', 'Chém 1 mục tiêu, gây chảy máu, dồn tối đa 3 tầng.', 'Quái trong vùng quay đầu đánh lẫn nhau 5 giây, mỗi nhát {80}% sát thương, tỉnh lại bị choáng. Trùm chịu sát thương thay thế.', 'Vùng rộng hơn, 7,5 giây, hết đêm nổ ít nhất {400}% sát thương.'],
  32: ['Thiên Quang', `Đánh 1 mục tiêu, thiêu đốt ${so(U[32].chayT)} giây và để lại Nhật Ấn.`, 'Mặt trời nổ {700}% sát thương quanh mình, thiêu đốt <t4> giây.', '{1400}% sát thương, thiêu đốt <t6> giây, choáng 1,5 giây.'],
  33: ['Song Kiếm', 'Đánh rất nhanh 1 mục tiêu.', 'Cuốn quái vào giữa, chém 12 nhát rồi nổ {1000}% sát thương.'],
  34: ['Thạch Tinh Xuyên Kích', 'Đánh xuyên tối đa 2 mục tiêu trên cùng đường bay.', 'Cột đá trồi lên giữ chân quái đất 2,4 giây rồi đổ sập, gây {600}% sát thương.', 'Đại trụ giữ chân 3,6 giây, gãy 4 đợt mỗi đợt {120}%, đợt cuối {650}% sát thương.'],
  35: ['Khuyết Điểm', 'Đánh 1 con rồi nứt sang 2 con gần nhất, 70% và 50%.', 'Hư vô gây {600}% sát thương chỗ đông quái nhất, làm chậm 30%.', '{1400}% sát thương, xóa quái thường dưới 20% máu.'],
  36: ['Tâm Quang', 'Đánh 1 mục tiêu.', 'Trả 10 giây hồi chiêu cho đồng đội đang chờ lâu nhất.', 'Trả 25 giây cho 3 đồng đội.'],
  37: ['Hỏa Diệm Xuyên Kích', 'Đánh 1 mục tiêu.', 'Mưa lông vũ lửa 5 đợt, tổng {450}% sát thương, thiêu đốt <t4> giây.', 'Phượng hoàng lửa lao xuống nổ {900}% sát thương, thiêu đốt <t5> giây.'],
};
export const NOI_TAI = {
  31: 'Sau khi Thái Dương tung tuyệt chiêu, tuyệt chiêu kế tiếp của Dạ Nguyệt gây thêm {150}% sát thương.',
  32: 'Sau khi Dạ Nguyệt tung tuyệt chiêu, tuyệt chiêu kế tiếp của Thái Dương gây thêm {150}% sát thương.',
  35: 'Đứng gần nhau: tuyệt chiêu của Hư Không gây thêm {200}% sát thương.',
  36: 'Đứng gần nhau: tuyệt chiêu của Hi Vọng trả thêm cho Hư Không 10 giây hồi chiêu.',
};
// hiệu ứng được gắn thêm từ trang quản trị cho nhân vật vốn không có: viết nối vào câu đòn thường
const CO_SAN = { 2: 'crit', 10: 'dot', 12: 'dot', 26: 'slow', 29: 'stun', 31: 'dot', 32: 'chay' };
for (const id in MO_TA) { const u = U[id], c = k => u[k] && CO_SAN[id] !== k, T = [c('crit') && `${pt(u.crit)} chí mạng gấp đôi`, c('slow') && `làm chậm ${pt(u.slow)} trong ${so(u.slowT)} giây`, c('stun') && `${pt(u.stun)} gây choáng ${so(u.stunT)} giây`, c('dot') && `gây chảy máu ${so(u.dotT)} giây`, c('chay') && `gây cháy ${so(u.chayT)} giây`].filter(Boolean).join(', '); if (u.dmg && T) MO_TA[id][1] += ` ${T[0].toUpperCase() + T.slice(1)}.`; }
for (const id in MO_TA) for (const i of [2, 3]) if (MO_TA[id][i]) MO_TA[id][i] = ghiChieu(id, MO_TA[id][i]);
for (const id in NOI_TAI) NOI_TAI[id] = ghiChieu(id, NOI_TAI[id]);
ULT[10].desc = ULT[10].desc.replace('Ăn Mòn 4 giây', `Ăn Mòn ${so(U[10].dotT)} giây`);
