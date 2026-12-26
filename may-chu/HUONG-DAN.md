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

## Trang quản trị

Địa chỉ: `/quan-tri/` ngay sau địa chỉ game. Thêm người quản trị:

1. Supabase, **Authentication**, **Users**, **Add user**, **Create new user**. Nhập email, mật khẩu mạnh, đánh dấu **Auto Confirm User**.
2. SQL Editor: chạy dòng cuối của `supabase.sql` với email đó. Vai trò: `chu` toàn quyền, `van_hanh` gửi quà, khóa, khôi phục, `ho_tro` chỉ xem và đặt lại mã số.

Mức trần quà nằm ở ba dòng `TRAN_MOT`, `TRAN_TAT`, `LAN_TAT` trong `supabase.sql`.

## Việc hay gặp

- Người chơi quên mã số: trang quản trị, mở hồ sơ, **Đặt lại mã số**.
- Xem người chơi: **Table Editor**, chọn schema `rieng`, bảng `tai_khoan`.
- Khôi phục bản lưu cũ: bảng `rieng.ban_luu` giữ 10 bản gần nhất của mỗi người, cách nhau ít nhất 6 giờ.
- Gói miễn phí tự tạm dừng dự án sau 7 ngày ít hoạt động: vào trang Supabase bấm **Resume project**.

`Code.gs` là mã của máy chủ Google Sheet cũ.

Thẻ Tủ đồ trong Chỉnh game: sửa giá, phần trăm giảm, giờ hết giảm, giờ hết bán của từng món avatar. Thẻ Triệu hồi, ngọc, vàng: vàng tài khoản mỗi trận thắng.

Mục Chỉnh game: chỉ vai trò `chu` áp dụng được. Mỗi lần áp dụng là một bản mới trong `rieng.cau_hinh`, game lấy bản số lớn nhất. Máy chủ sập thì game dùng bản nhớ trên máy hoặc số trong code.

Mục Thông báo: chu và van_hanh đăng tin được, chỉ chu bật bảo trì. Lỡ kẹt bảo trì mà không vào được trang quản trị thì chạy trong SQL Editor: `delete from rieng.bao_tri;`
