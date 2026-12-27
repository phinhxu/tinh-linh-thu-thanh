// Dữ liệu cân bằng game. Sửa số ở đây là đổi được độ khó, giá, sát thương.
export const RARITY = {
  R:   { name: 'Hiếm',        color: '#4fd67a' },
  SR:  { name: 'Siêu hiếm',   color: '#45a6ff' },
  SSR: { name: 'Cực phẩm',    color: '#ffc83d' },
  UR:  { name: 'Huyền thoại', color: '#ff4d5e' },
};
export const MAX_LEVEL = 5, MAX_STAR = 5, MAX_UNITS = 24, MAX_SAME = 4, TEAM = 5;
export const UP_COST = [0, 0.9, 1.5, 2.4, 3.8];   // nhân với giá gốc
export const UP_DMG  = [1, 1.65, 2.7, 4.4, 7.2];

// Bản đồ rộng nên tầm đánh và tốc độ được nhân lên ở đây
export const RANGE_SCALE = 2.3, SPEED_SCALE = 1.9;

// lan: đòn nổ lan chỉ gây chừng này phần sát thương lên các con đứng quanh mục tiêu chính
// kind: single (1 mục tiêu), splash (nổ lan), chain (lan truyền), line (xuyên thẳng),
//       support (tăng sức đồng đội), farm (tạo vàng)
// dmg: sát thương mỗi đòn, cd: giây giữa 2 đòn, air: đánh được quái bay
const U = (id, name, rarity, kind, color, cost, dmg, cd, range, x, desc) =>
  ({ id, name, rarity, kind, color, cost, dmg, cd, range, air: true, ...x, desc });
export const UNITS = [
  U(1,'Phong Thần','SSR','line','#f0d58c',270,44,1.2,8,{wind:.34},'Phong Nhận Xuyên Kích: ngưng gió trong lòng bàn tay thành lưỡi gió bán nguyệt rồi phóng thẳng, xuyên qua mọi quái trên đường bay, trúng cả quái bay.'),
  U(2,'Thần Ảnh','SSR','single','#8a5cff',260,70,1.5,6,{crit:.3},'Đòn đơn cực mạnh, 30% chí mạng gấp đôi.'),
  U(3,'Thủy Triều','SSR','splash','#5cc8ff',270,58,1.4,11,{r:1.5,lan:.5,wind:.6,huyDon:true},'Thủy Lưu: xoắn nước thành mũi nhọn phóng thẳng, chạm mục tiêu thì vỡ thành đợt sóng tròn gây 50% sát thương cho quái quanh đó, trúng cả quái bay.'),
  U(4,'Vũ Thuật','R','splash','#7fb4ff',120,11,1.2,5.6,{r:1.7,wind:.55,don:true},'Gọi đám mây nhỏ bay tới trút mưa lên nhóm quái.'),
  U(5,'Thanh Đằng','SR','single','#5fbf4a',150,34,1.8,8,{air:false,wind:.4},'Mộc Linh Xuyên Kích: gọi dây leo mọc dưới chân quái, phóng gai gỗ vào 1 mục tiêu mặt đất.'),
  U(6,'Lặng Thinh','SSR','line','#a99be0',250,75,1.5,12,{xuyen:2,wind:.7,kieu:'Xuyên 2 mục tiêu'},'Hắc Quang: tụ ma lực trong lòng bàn tay rồi phóng tia đen tím, xuyên tối đa 2 mục tiêu trên cùng đường bay, trúng cả quái bay.'),
  U(7,'Bách Hoa','SR','support','#ff8fc0',220,0,1,5,{buff:.06,even:true,skill:'Hoa Vũ Chúc Phúc'},'Xoay một vòng thả cánh hoa bay tới đồng đội trong tầm, tăng sát thương: 6% mỗi cấp, cấp 5 là 30%. Không đánh, không có tuyệt chiêu.'),
  U(8,'Lão Thời Gian','UR','splash','#e6bf74',420,75,2.0,10,{r:2.5,wind:.9,don:true,huyDon:true},'Thời Luân: tạo đồng hồ ma thuật trước lòng bàn tay, phóng viên năng lượng thời gian bay cong tới mục tiêu, để lại vòng đồng hồ xoay nhanh rồi vỡ, trúng mọi quái trong vùng nhỏ, cả quái bay.'),
  U(9,'Lực Sĩ','R','splash','#ff7d9f',110,30,1.6,4,{r:1.4,air:false,wind:.36},'Đấm tay không tầm gần, lan nhẹ sang quái sát bên, không đánh quái bay.'),
  U(10,'Vụ Ảnh','SR','single','#c3cbd9',170,22,2,9,{wind:.5,dot:8,dotT:4,anMon:true},'Thực Vụ Ăn Mòn: phóng luồng sương quấn lấy 1 mục tiêu, để lại vết ăn mòn tiếp tục gây sát thương.'),
  U(11,'Lôi Quyền','SR','chain','#28c8ff',180,22,1.2,5,{n:4,wind:.32},'Cú đấm điện nện một con rồi lan sang 3 con gần đó.'),
  U(12,'Xóa Sổ','SSR','single','#b06bff',280,60,1.8,9,{wind:.6,dot:12,dotT:4,riMau:true},'Phiến Bài Hư Vô: rút một lá bài ngọc từ khe hư không, phóng xuyên qua 1 mục tiêu và để lại dấu ấn lá rô, gây chảy máu 20% sát thương mỗi giây trong 4 giây, trúng cả quái bay.'),
  U(13,'Đom Đóm','SR','farm','#e3d23c',150,0,1,2,{gold:32},'Tinh linh bồ công anh, gom hạt sáng thành vàng sau mỗi đợt quái: 32 vàng mỗi cấp, cấp 5 là 160.'),
  U(14,'Đấu Thần','R','single','#3f86e0',90,28,1.4,3,{air:false,wind:.5},'Liên Hoàn Quyền: lướt tới đấm thẳng rồi xoay hông đá thấp vào 1 mục tiêu mặt đất.'),
  U(15,'Mộng Linh','R','single','#8cc8f2',120,18,1.8,8,{wind:.4},'Mộng Quang: phóng ngôi sao giấc mơ vào 1 mục tiêu, trúng cả quái bay.'),
  U(16,'Huyền Âm Nhạc Sư','SR','support','#f58cc4',230,0,1,5,{haste:.15,skill:'Khúc Nhạc Tăng Tốc'},'Nữ ca sư áo lông vũ cất tiếng hát trong trẻo, tăng tốc độ đánh cho đồng đội trong tầm: 15% ở cấp 1 tới 33% ở cấp 5.'),
  U(17,'Tí Hon','R','single','#ffc93c',70,18,1.5,8,{wind:.35},'Hạt Nắng: ném hạt nắng tí hon bay nhanh vào 1 mục tiêu, trúng cả quái bay.'),
  U(18,'Lưu Ly','SR','chain','#5fcfc0',170,35,1.6,8,{n:3,phan:.6,wind:.35,kieu:'Phản xạ'},'Kính Quang Phản Xạ: bắn đạn ngọc vào 1 con, tia sáng bật sang tối đa 2 con gần đó với 60% sát thương.'),
  U(19,'Hồi Quy','SSR','splash','#a78bd0',260,65,1.5,12,{r:2.5,lan:.6,wind:.7,don:true},'Thời Khắc Đảo Chiều: tạo vòng thời gian trước lòng bàn tay, phóng luồng năng lượng tím trắng làm quanh mục tiêu tua ngược rồi nổ thành vòng xung kích, mục tiêu chính chịu trọn sát thương, quái quanh đó chịu 60%, trúng cả quái bay.'),
  U(20,'Dạ Điệp','SR','single','#b79bff',150,35,1.5,9,{wind:.6},'Mộng Điệp: thả một con bướm đen tím bay tới 1 mục tiêu, trúng cả quái bay.'),
  U(21,'Kẹo Ngọt','R','support','#ff9ab5',140,0,1,4.2,{buff:.035,even:true,tiec:true,skill:'Tiệc Ngọt Sức Mạnh'},'Cô tiên bông gòn tí hon bay lơ lửng, mở tiệc đầu mỗi đợt quái, tăng sát thương đồng đội trong tầm: 3,5% mỗi cấp, cấp 5 là 17,5%.'),
  U(22,'Khổng Lồ','SR','splash','#4fd3dc',190,40,1.9,4.4,{r:2.2,air:false,wind:.4},'Gọi pha lê khổng lồ đâm lên từ mặt đất, đau cả quái đứng gần, không đánh quái bay.'),
  U(23,'Xuyên Thấu','SSR','line','#f0b45a',270,46,1.5,7.5,{xuyen:2,wind:.62,kieu:'Xuyên 2 mục tiêu'},'Vũ Lụa Xuyên Ảnh: đưa dải lụa cam chui qua cổng không gian, vọt ra xuyên thẳng qua tối đa 2 mục tiêu trên cùng đường bay, trúng cả quái bay.'),
  U(24,'Cung Thủ','R','single','#f0b93f',100,22,1.3,7.5,{},'Bắn xa, đánh được quái bay.'),
  U(25,'Bong Bóng','R','splash','#79d4ff',110,17,1.5,8,{r:2,lan:.6,wind:.4},'Thủy Phiến: thổi bong bóng xà phòng vào 1 mục tiêu, vỡ ra gây 60% sát thương cho quái quanh đó, trúng cả quái bay.'),
  U(26,'Tuyết Sơn','SR','single','#a9d8ff',180,45,1.8,9,{wind:.7,slow:.25,slowT:2},'Băng Tiễn: kết tinh thể băng thành mũi nhọn, phóng vào 1 mục tiêu và phủ băng làm chậm 25% trong 2 giây, trúng cả quái bay.'),
  U(27,'Thiên Vịnh','SSR','single','#ff8fd2',260,34,1.5,8,{wind:.6},'Âm Ba Hồng Ngọc: ngân một nốt cao, hóa thành cầu âm thanh hồng bay vào 1 mục tiêu rồi tỏa vòng cộng hưởng, trúng cả quái bay.'),
  U(28,'Xạ Kích','R','single','#ff4f9a',130,18,1.3,6,{wind:.56},'Hồng Kim Xạ Kích: tạo một lưỡi lông vũ hồng kim trước lòng bàn tay rồi phóng thẳng vào 1 mục tiêu, trúng cả quái bay.'),
  U(29,'Mộng Yểm','SSR','splash','#8b4dff',280,40,1.8,6,{r:2,stun:.4,stunT:1.4,wind:.8,don:true},'Mộng Ảnh: ném cầu ác mộng nổ thành hoa tím, trúng cả quái bay, có thể gây choáng.'),
  U(30,'Sa Thần','SR','splash','#e8bd62',170,34,1.6,10,{r:1.5,lan:.5,wind:.6},'Sa Tiễn: kết cát thành mũi lao vàng phóng vào 1 mục tiêu, chạm đích thì bùng thành bão cát nhỏ gây 50% sát thương cho quái quanh đó, trúng cả quái bay.'),
  U(31,'Dạ Nguyệt','UR','single','#a48bff',450,130,1.4,7,{wind:.5,dot:18,dotT:4,nguyet:3},'Nguyệt Nhận: phóng lưỡi trăng khuyết chém 1 mục tiêu, trúng cả quái bay, để lại vết cắt ánh trăng gây chảy máu, cộng dồn tối đa 3 tầng. Nội tại Nhật Nguyệt Luân Phiên khi cùng Thái Dương đạt cấp 4.'),
  U(32,'Thái Dương','UR','single','#ffd75e',460,115,1.1,7,{wind:.5,chay:30,chayT:4,thieu:true,an:8},'Thiên Quang: gọi một tia nắng từ trời chiếu thẳng xuống 1 mục tiêu, trúng cả quái bay, gây thiêu đốt và để lại Nhật Ấn. Nội tại Nhật Nguyệt Luân Phiên khi cùng Dạ Nguyệt đạt cấp 4.'),
  U(33,'Song Xà','SSR','single','#4fd08a',250,30,.55,6,{},'Bạch xà và thanh xà thay nhau vung kiếm.'),
  U(34,'Thổ Thần','SSR','line','#e0a52e',280,80,1.6,9,{xuyen:2,wind:.58,kieu:'Xuyên 2 mục tiêu',air:false},'Thạch Tinh Xuyên Kích: kéo khối đá từ mặt đất lên, tinh thể vàng mọc xuyên ra rồi phóng thẳng, xuyên tối đa 2 mục tiêu trên đường bay, không trúng quái bay.'),
  U(35,'Hư Không','UR','chain','#b4bbd6',470,110,1.8,6.5,{n:3,wind:.4,khuyet:[.7,.5],kieu:'Khuyết không gian, tối đa 3 mục tiêu'},'Khuyết Điểm: xóa một mảnh không gian ngay trên thân mục tiêu chính (100% sát thương), vết nứt lan sang hai con gần nhất (70% và 50%), trúng cả quái bay. Nội tại Song Sinh Nguyên Thủy khi cùng Hi Vọng đạt cấp 4 và đứng gần nhau.'),
  U(36,'Hi Vọng','UR','single','#f4a6c6',420,45,1.6,7,{wind:.5},'Tâm Quang: gửi một trái tim năng lượng bay tới 1 mục tiêu, trúng cả quái bay. Tuyệt chiêu trả lại thời gian hồi tuyệt chiêu cho đồng minh. Nội tại Song Sinh Nguyên Thủy khi cùng Hư Không đạt cấp 4 và đứng gần nhau.'),
  U(37,'Hỏa Thần','SSR','single','#ff8a1e',280,62,1.6,9,{wind:.56},'Hỏa Diệm Xuyên Kích: lửa xoắn quanh tay ngưng thành mũi lao, phóng thẳng vào 1 mục tiêu rồi bùng cháy, trúng cả quái bay.'),
];
// số do trang quản trị chỉnh, đặt trước khi nhân tầm
import { CH } from './chinh-xa.js';
import { datSo, HIEU_UNG } from './chinh.js';
datSo(CH, 'u', { UNITS });
for (const u of UNITS) { for (const k of ['dot', 'chay', 'slow', 'stun']) if (u[k]) u[k + 'T'] ??= HIEU_UNG[k + 'T']; u.tamO = u.range; if (u.r) u.rO = u.r; u.range = +(u.range * RANGE_SCALE).toFixed(1); if (u.r) u.r *= RANGE_SCALE; if (u.push) u.push *= RANGE_SCALE; }
export const byId = Object.fromEntries(UNITS.map(u => [u.id, u]));
export const STARTERS = [17, 24, 4];
import { TEN, CHI_BAY } from './tuy-chinh.js';
// air: true đánh cả đất và bay, false chỉ đất, 'chi' chỉ bay. dung: chỗ đứng ở map có bục đá, 'dat' | 'buc' | 'ca' (đâu cũng được)
for (const u of UNITS) { if (CHI_BAY.includes(u.id)) u.air = 'chi'; u.dung = !u.dmg ? 'ca' : u.air === 'chi' ? 'buc' : u.air ? 'ca' : 'dat'; }
export const trung = (d, e) => d.air === 'chi' ? !!e.k.fly : d.air || !e.k.fly;   // nhân vật d có đánh được quái e không
for (const u of UNITS) if (TEN[u.id]) u.name = TEN[u.id];
// câu mô tả có số thì viết theo số đang áp dụng
{ const p = v => String(Math.round(v * 1000) / 10).replace('.', ',') + '%', [a, b, c, d] = [7, 13, 16, 21].map(i => byId[i]);
  a.desc = `Xoay một vòng thả cánh hoa bay tới đồng đội trong tầm, tăng sát thương: ${p(a.buff)} mỗi cấp, cấp 5 là ${p(a.buff * 5)}. Không đánh, không có tuyệt chiêu.`; b.desc = `Thầy đom đóm đội mũ sao, gom ánh đèn thành vàng sau mỗi đợt quái: ${b.gold} vàng mỗi cấp, cấp 5 là ${b.gold * 5}. Tạo hình gốc: @roly_wwc.`;
  c.desc = `Nữ ca sư áo lông vũ cất tiếng hát trong trẻo, tăng tốc độ đánh cho đồng đội trong tầm: ${p(c.haste)} ở cấp 1 tới ${p(c.haste * 2.2)} ở cấp 5.`; d.desc = `Nữ hoàng pudding tí hon, mở tiệc đầu mỗi đợt quái, tăng sát thương đồng đội trong tầm: ${p(d.buff)} mỗi cấp, cấp 5 là ${p(d.buff * 5)}.`; }
