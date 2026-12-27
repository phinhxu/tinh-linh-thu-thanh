// ===== CHỖ DUY NHẤT BẠN CẦN SỬA ĐỂ ĐỔI TÊN, HÌNH VÀ CỠ BẢN ĐỒ =====
// Số bên trái là id nhân vật (1 đến 37). Mỗi dòng kết thúc bằng dấu phẩy.
export const TEN = {
  4: 'Vũ Thuật',
};
// Ảnh đại diện (ava) trên thẻ, khung thông số và bảng tên chiêu. Ảnh vuông, bỏ vào assets/ava rồi ghi đường dẫn.
// Nhân vật nào không ghi thì dùng ảnh chụp model có sẵn.
export const ANH = {
  1: 'assets/ava/01.webp',
  2: 'assets/ava/02.webp',
  3: 'assets/ava/03.webp',
  4: 'assets/ava/04.webp',
  5: 'assets/ava/05.webp',
  6: 'assets/ava/06.webp',
  7: 'assets/ava/07.webp',
  9: 'assets/ava/09.webp',
  10: 'assets/ava/10.webp',
  8: 'assets/ava/8.webp',
  11: 'assets/ava/11.webp',
  12: 'assets/ava/12.webp',
  13: 'assets/ava/13.webp',
  14: 'assets/ava/14.webp',
  15: 'assets/ava/15.webp',
  16: 'assets/ava/16.webp',
  17: 'assets/ava/17.webp',
  18: 'assets/ava/18.webp',
  19: 'assets/ava/19.webp',
  20: 'assets/ava/20.webp',
  21: 'assets/ava/21.webp',
  22: 'assets/ava/22.webp',
  23: 'assets/ava/23.webp',
  24: 'assets/ava/24.webp',
  25: 'assets/ava/25.webp',
  26: 'assets/ava/26.webp',
  27: 'assets/ava/27.webp',
  28: 'assets/ava/28.webp',
  29: 'assets/ava/29.webp',
  30: 'assets/ava/30.webp',
  31: 'assets/ava/31.webp',
  32: 'assets/ava/32.webp',
  33: 'assets/ava/33.webp',
  34: 'assets/ava/34.webp',
  35: 'assets/ava/35.webp',
  36: 'assets/ava/36.webp',
  37: 'assets/ava/37.webp',
};
// Độ rộng bản đồ: Rừng, Thủy Cung, Tiệm bánh, Sa mạc. 1 là cỡ gốc, tối đa 1.6
export const CO_BAN_DO = [1.5, 1.5, 1.5, 1.5];

// Chỗ đứng ở bản đồ có bục đá (cả bốn thế giới), tự suy ra từ loại quái đánh được:
//   chỉ đánh quái đất: bắt buộc đứng dưới đất; đánh cả đất và bay (hoặc hỗ trợ): đứng đâu cũng được; chỉ đánh quái bay: bắt buộc đứng trên bục.
// Ghi số id vào đây để nhân vật đó CHỈ đánh quái bay, ví dụ [20, 24]
export const CHI_BAY = [];
// Nhân vật tấn công đứng trên bục thì tầm đánh nhân với số này
export const TAM_BUC = 1.2;
