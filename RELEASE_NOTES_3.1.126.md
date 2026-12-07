# 3.1.126

- Bắt buộc nhập mật khẩu phần mềm khi Build; bổ sung link tạo mã tại https://svbrowser.site/software-keys.
- Sửa cách đọc `valid` ở cấp ngoài cùng trong kết quả API, tránh từ chối mã hợp lệ.
- Kiểm tra mật khẩu bằng consume=false trước khi đóng gói; chỉ gửi consume=true sau khi tạo thành công gói và trình khởi chạy.
- Không tự gửi lại yêu cầu trừ lượt khi mạng lỗi; thông báo kiểm tra trạng thái mã trước khi thử lại.
- Giữ cơ chế kiểm tra bản quyền PRO từ SV Browser, độc lập với mật khẩu phần mềm.

Backend tương ứng: thevien1/SV-Browser-web commit 001be60 (cần triển khai backend để áp dụng kiểm soát lượt đồng thời).
macOS universal chưa ký Apple Developer ID / notarize.
