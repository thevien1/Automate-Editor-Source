# 3.1.130

- Tách softwareCode cố định SV-BROWSER và mật khẩu phần mềm; gửi đúng thông tin sản phẩm khi kích hoạt và kiểm tra quyền chạy.
- Kiểm tra key bằng POST /software-keys/status khi Build, không tiêu hao lượt.
- Runtime chỉ chấp nhận kích hoạt khi HTTP 200 và valid=true; chỉ chạy khi HTTP 200 và allowed=true.
- Bỏ hai tùy chọn đóng gói trong bảng Build; Windows mặc định tạo một EXE độc lập.
- Thêm đóng gói Runtime macOS thành ZIP chứa .app kèm engine và kịch bản; Mac nhận không cần cài Editor riêng.
- Bổ sung kiểm tra đóng gói, giải nén và chữ ký ad-hoc của Runtime Mac trong GitHub Actions.
- Có hướng dẫn đưa bộ cài lên website tại PUBLISH_GUIDE.md.

Gói macOS ký ad-hoc, chưa có Apple Developer ID / notarize. Phát hành công khai thuận tiện cần ký và notarize phù hợp.
