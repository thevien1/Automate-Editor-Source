# 3.1.124

- Xác thực key qua POST https://api.svbrowser.site/api/v1/software-keys/verify.
- Kiểm tra với consume=false trước khi kích hoạt với consume=true; chặn yêu cầu kích hoạt trùng trong cùng phiên.
- Lưu key đã kích hoạt bằng Electron safeStorage, không trừ thêm lượt khi mở lại ứng dụng hoặc Build.
- Chặn đóng gói trong Electron khi chưa kích hoạt; không còn chấp nhận chuỗi PRO trực tiếp.
- Hiển thị hộp thoại mời nâng cấp PRO với nút mở Cài đặt để nhập key.
- Khi mạng lỗi, không tự gửi lại yêu cầu tiêu thụ lượt; nhắc kiểm tra trạng thái key trước khi thử lại.

macOS universal chưa ký Apple Developer ID / notarize.
