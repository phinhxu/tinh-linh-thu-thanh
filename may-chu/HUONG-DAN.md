# Cài máy chủ tài khoản (khoảng 5 phút, làm một lần)

1. Mở https://sheets.new để tạo một Google Sheet mới, đặt tên tùy ý, ví dụ "Tài khoản Tinh Linh".
2. Trên thanh menu chọn **Tiện ích mở rộng**, rồi **Apps Script**.
3. Xóa hết chữ có sẵn, dán toàn bộ nội dung file `Code.gs` vào, bấm biểu tượng lưu.
4. Bấm **Triển khai**, chọn **Tùy chọn triển khai mới**. Bấm bánh răng, chọn **Ứng dụng web**.
   - Thực thi bằng tên: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
5. Bấm **Triển khai**, cho phép quyền khi Google hỏi. Google có thể báo "ứng dụng chưa được xác minh", vì đây là mã của chính bạn: bấm **Nâng cao** rồi đi tiếp.
6. Chép **URL ứng dụng web** (kết thúc bằng `/exec`) và dán vào dòng `MAY_CHU` trong `js/cau-hinh.js`.

Google Sheet này chứa tiến trình của người chơi, đừng chia sẻ cho người khác.

Sửa `Code.gs` về sau: vào **Triển khai**, **Quản lý các bản triển khai**, bấm bút chì, chọn **Phiên bản mới**. Làm vậy thì URL không đổi.

Người chơi quên mã số: xem hàm `datLaiMa` ở cuối `Code.gs`.
