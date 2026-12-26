// Địa chỉ máy chủ. Cách cài ở may-chu/HUONG-DAN.md
// url: địa chỉ dự án Supabase, khoa: khóa CÔNG KHAI (publishable hoặc anon). Không bao giờ dán khóa secret hay service_role vào đây.
// Để trống url thì game dùng máy chủ cũ MAY_CHU_CU; trống cả hai thì game không bắt đăng nhập
export const MAY_CHU = { url: 'https://ibmqyihzypibuolbtdjl.supabase.co', khoa: 'sb_publishable_alM2nGrvpb3GCrEdUIL0GA_hK4gwDeh' };
// Máy chủ Apps Script cũ, chỉ để chuyển tài khoản cũ sang: ai đăng nhập lần đầu thì tiến trình tự được mang theo. Khi mọi người đã chuyển xong thì xóa địa chỉ này
export const MAY_CHU_CU = 'https://script.google.com/macros/s/AKfycbzpCdLkhixA2g4rU0acisNzUKpnO-_WKG20pv-Aizfg_5iU_wZ3wn-xtKuaBcuncdpF/exec';
