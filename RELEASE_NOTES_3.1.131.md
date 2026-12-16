# 3.1.131

- Bao gồm API softwareCode mới, kiểm tra key bằng /status và kiểm soát Runtime theo HTTP 200, valid/allowed.
- Bảng Build gọn hơn, bỏ hai tùy chọn đóng gói; Windows xuất một EXE độc lập.
- macOS xuất ZIP chứa .app kèm Runtime và kịch bản, không cần Editor riêng trên máy nhận.
- Sửa lỗi dọn file tạm app.asar trên Mac bằng original-fs.
- Thêm kiểm thử đóng gói Mac độc lập và hướng dẫn đưa bộ cài lên website trong PUBLISH_GUIDE.md.

Giữ nguyên tag 3.1.130 đã dùng khi phát hiện lỗi kiểm thử Mac; phát hành bản sửa bằng tag mới.
macOS ký ad-hoc, chưa ký Apple Developer ID / notarize.
