# 3.1.127

- Runtime kích hoạt mật khẩu theo HWID qua software-keys/verify; máy mới chỉ được chạy nếu mật khẩu đúng và còn lượt.
- Lưu xác nhận kích hoạt bằng Electron safeStorage; mỗi lần mở và bắt đầu chạy đều kiểm tra quyền máy với software-keys/authorize.
- Không trừ lượt khi Build. Lượt được ghi nhận khi kích hoạt máy chạy Runtime.
- Thông báo rõ khi API trả OK nhưng không cung cấp cổng CDP; profile Mullvad không hỗ trợ workflow Chromium CDP.
- Không xóa các file dự án cạnh gói khi mở .svblaunch.

Cần đóng gói lại ứng dụng bằng Editor mới; gói cũ chưa có cơ chế Runtime mới.
Backend cần triển khai API HWID /verify và /authorize cùng database tương ứng.
macOS universal chưa ký Apple Developer ID / notarize.
