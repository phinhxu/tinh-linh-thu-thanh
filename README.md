# Tinh Linh Thủ Thành

Game thủ thành 3D chạy trên trình duyệt (PC và điện thoại), làm bằng Three.js. Không cần cài đặt hay build.

## Cách chơi

- Triệu hồi nhân vật bằng ngọc, chọn tối đa 5 nhân vật vào đội.
- Vào mục Nhân vật, bấm vào từng con để xem chỉ số, kỹ năng, xếp đội và tăng sao.
- Trong trận bạn điều khiển nhân vật chính đi khắp bản đồ. Chọn thẻ nhân vật, bấm lên cỏ để đặt, rồi gọi đợt quái.
- Bấm vào nhân vật đã đặt để nâng cấp, bán, đổi mục tiêu ưu tiên.
- Trụ hết số đợt của màn để thắng và mở màn tiếp theo.

## Chế độ chơi

- **Đi cảnh:** 3 thế giới, mỗi thế giới 10 màn. Rừng (1-1 đến 1-10), Thủy Cung Lãng Quên (2-1 đến 2-10), Tiệm bánh (3-1 đến 3-10). Hết đợt thì nghỉ 10 giây rồi tự sang đợt mới. Thắng màn 5 là mở thế giới sau.
- **Vô tận:** chơi trên cả 3 thế giới, càng lâu quái càng mạnh, lưu kỷ lục riêng.
- Số sao theo mạng còn lại: từ 18 mạng được 3 sao, từ 10 được 2 sao.
- Muốn thử mọi màn mà không cần mở khóa, thêm `?full` vào cuối link game.

## Chỉnh cân bằng

- `js/cau-hinh.js`: máu, tốc độ, vàng của quái, kỹ năng trùm, ngọc, điểm danh, nhiệm vụ, tỉ lệ triệu hồi, bảo hiểm. `NHAN_MAU` và `NHAN_VANG` chỉnh nhanh cả world.
- `TRIEU_HOI` trong file đó: tỉ lệ, giá, bảo hiểm, giờ đổi Pool, danh sách unit. Luật chạy ở `js/trieu-hoi.js`, unit trùng ở `js/trung-lap.js`. Muốn thêm unit thì thêm dòng mới trong `duLieu` với mốc giờ ở tương lai.
- `js/dot-rung.js`, `js/dot-bien.js`, `js/dot-banh.js`, `js/dot-sa-mac.js`: từng đợt quái của World 1, 2, 3, 4.
- `js/data.js`: chỉ số nhân vật. `js/ult.js`: tuyệt chiêu.

## Chơi với bạn bè (tối đa 3 người)

1. Vào **Chiến đấu**, bấm một màn rồi chọn **Mở phòng**. Phòng luôn hiện rõ là màn nào.
2. Để **Công khai** thì ai cũng thấy phòng trong mục **Chơi với bạn**, để **Riêng tư** thì chỉ vào bằng mã hoặc link mời.
3. Mọi người bấm **Sẵn sàng**, chủ phòng bấm **Bắt đầu**. Vào trận rồi thì phòng khóa, rớt mạng coi như rời trận. Chủ phòng chọn được số người tối đa 1, 2 hoặc 3 và mời người khác ra.

- Mỗi người có đội hình, số sao, vàng và tuyệt chiêu riêng. Đi cảnh giữ nguyên độ khó dù đông người, chỉ vô tận mới trâu thêm 75% cho mỗi người.
- Chủ phòng thoát hoặc rớt mạng: một người khác tự lên thay, trận tiếp tục.
- Các máy nối thẳng với nhau, dùng máy chủ công cộng miễn phí của PeerJS để tìm nhau. Một số mạng công ty hoặc trường học có thể chặn, khi đó hãy đổi sang 4G.

## Tiến trình không bị mất

- Ngọc, nhân vật, sao, màn đã mở tự lưu trong trình duyệt.
- Trận đang chơi tự lưu 2 giây một lần. Lỡ F5 hoặc tắt máy thì mở lại game và bấm **Chơi tiếp**.
- Nút **Sao lưu** cho một đoạn mã để chuyển sang máy khác. Hãy giữ mã này nếu định xóa dữ liệu trình duyệt.

## Điều khiển

| | Máy tính | Điện thoại |
|---|---|---|
| Đi lại | `W A S D` hoặc phím mũi tên | Cần gạt bên trái |
| Chạy nhanh | Giữ `Shift` | Đẩy cần gạt hết cỡ |
| Nhảy | `Space` | Nút Nhảy |
| Xoay camera | Kéo chuột, hoặc `Q` `E` | Vuốt màn hình |
| Phóng to, thu nhỏ | Lăn chuột | Chụm hai ngón |
| Toàn cảnh | `V` | Nút Toàn cảnh |
| Gọi đợt quái | `Enter` | Nút Bắt đầu |

Bấm vào nhân vật đã đặt để mở khung thông số: `U` nâng cấp, `X` bán, `F` tung chiêu, `Z` tự tung chiêu. Phím khác: `1-5` chọn thẻ, `P` tạm dừng, `Esc` hủy.

## Đưa lên GitHub Pages

1. Tạo repository mới, chọn **Public**.
2. Chọn **uploading an existing file**, kéo toàn bộ nội dung thư mục này vào (file `index.html` phải nằm ngoài cùng), bấm **Commit changes**.
3. Vào **Settings > Pages**, mục Branch chọn `main` và `/ (root)`, bấm **Save**.
4. Chờ 1-2 phút, link game hiện ở đầu trang Pages.

Cập nhật về sau: vào repository, bấm **Add file > Upload files**, kéo các file mới đè lên rồi **Commit changes**. Tiến trình người chơi không mất.

## Chạy thử trên máy

Mở thẳng `index.html` sẽ không chạy, vì trình duyệt chặn module từ file. Hãy mở terminal trong thư mục này:

    python3 -m http.server 8000

rồi vào `http://localhost:8000`.

## Chỉnh sửa

- `js/tuy-chinh.js`: **đổi tên, ảnh nhân vật, cỡ bản đồ và danh sách nhân vật chỉ đánh quái bay (phải đứng trên bục)**, chỉ cần sửa file này.
- `js/data.js`: giá, sát thương, tỉ lệ triệu hồi. `js/ult.js`: tuyệt chiêu.
- `js/worlds.js`: thế giới, đường đi, quái, độ khó, phần thưởng. `js/monsters.js`: model quái.
- `js/models.js`: model 36 nhân vật, riêng số 1 ở `js/phong-linh.js`, số 4 ở `js/vu-thuat.js`, số 13 ở `js/dom-dom.js`, số 21 ở `js/keo-ngot.js`, số 34 ở `js/dia-chan.js`, số 2 ở `js/than-anh.js`, số 24 ở `js/cung-thu.js`, số 28 ở `js/xa-kich.js`, số 33 ở `js/song-xa.js`, số 22 ở `js/nguoi-da.js`, số 11 ở `js/loi-quyen.js`, số 9 ở `js/luc-si.js`, số 5 ở `js/co-moc.js` (tóc, rễ ở `js/vfx-co-moc.js`, bộ chiêu ở `js/vfx-moc-linh.js`), số 10 ở `js/suong-mu.js` (tóc, vải, sương ở `js/vfx-suong-mu.js`, bộ chiêu ở `js/vfx-bien-suong.js`), số 14 ở `js/dau-than.js` (chất liệu và bộ chiêu ở `js/vfx-dau-than.js`), số 15 ở `js/ru-ngu.js` (tóc, váy, bình ở `js/vfx-ru-ngu.js`, bộ chiêu ở `js/vfx-mong-quang.js`), số 16 ở `js/huyen-am.js`, số 17 ở `js/ti-hon.js` (tóc, váy, cánh ở `js/vfx-ti-hon.js`, bộ chiêu ở `js/vfx-bui-tien.js`), số 18 ở `js/guong-soi.js` (vải, mặt gương ở `js/vfx-guong-soi.js`, bộ chiêu ở `js/vfx-kinh.js`), số 25 ở `js/bong-bong.js` (tóc, áo, bong bóng ở `js/vfx-bong-bong.js`, bộ chiêu ở `js/vfx-thuy-phien.js`), số 20 ở `js/da-diep.js` (chất liệu và bộ chiêu ở `js/vfx-da-diep.js`), số 26 ở `js/tuyet-son.js` (chất liệu và bộ chiêu ở `js/vfx-tuyet-son.js`), số 30 ở `js/bao-cat.js` (chất liệu và bộ chiêu ở `js/vfx-bao-cat.js`), số 29 ở `js/mong-du.js` (chất liệu tóc, váy, cổng mộng cảnh ở `js/vfx-mong-du.js`, bộ chiêu ở `js/vfx-ac-mong.js`). `js/vfx.js`: hiệu ứng chiêu.
- `js/thong-ke.js`: gửi kết quả từng trận lên máy chủ, xem ở `quan-tri/thong-ke.js`.
- `js/net.js`: phòng online. `js/sim.js`: luật chơi. `js/forest.js` (xếp cảnh Rừng), `js/rung-ve.js` (hình cây, hoa, cỏ, đá), `js/world.js`: cảnh vật. `js/battle.js`: camera và hiển thị. `js/main.js`: giao diện.

## Ghi nhận

Three.js (giấy phép MIT), phông chữ Baloo 2 (giấy phép OFL). Giấy phép nằm trong `lib/` và `assets/`.
- PeerJS (giấy phép MIT) cho phần chơi online.
