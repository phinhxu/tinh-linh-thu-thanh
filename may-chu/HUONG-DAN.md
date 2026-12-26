# Cài máy chủ tài khoản trên Supabase (làm một lần)

1. Vào https://supabase.com, tạo tài khoản, bấm **New project**.
   - Region: **Southeast Asia (Singapore)**
   - Database password: để Supabase tạo giúp, tự cất ở nơi an toàn. Không gửi cho ai.
2. Mở **SQL Editor**, bấm **New query**, dán toàn bộ nội dung file `supabase.sql`, bấm **Run**. Hiện "Success" là xong.
3. Mở **Project Settings**, **API Keys**, chép khóa công khai (**publishable**, hoặc **anon**). Địa chỉ dự án có dạng `https://....supabase.co`.
4. Dán hai giá trị đó vào dòng `MAY_CHU` trong `js/cau-hinh.js`.

Khóa **secret** và **service_role** mở được toàn bộ dữ liệu: không dán vào game, không gửi cho ai.

## Chuyển tài khoản từ máy chủ Google Sheet cũ

Không phải làm gì. Người chơi nhập ID và mã số như cũ, game tự hỏi máy chủ cũ rồi mang tiến trình sang. Giữ bản triển khai Apps Script chạy tới khi mọi người đã đăng nhập lại, sau đó xóa địa chỉ ở dòng `MAY_CHU_CU`.

## Việc hay gặp

- Người chơi quên mã số: xem dòng cuối của `supabase.sql`.
- Xem người chơi: **Table Editor**, chọn schema `rieng`, bảng `tai_khoan`.
- Khôi phục bản lưu cũ: bảng `rieng.ban_luu` giữ 10 bản gần nhất của mỗi người, cách nhau ít nhất 6 giờ.
- Gói miễn phí tự tạm dừng dự án sau 7 ngày ít hoạt động: vào trang Supabase bấm **Resume project**.

`Code.gs` là mã của máy chủ Google Sheet cũ.
