# 3.1.132

- Bảng Build chỉ nhập Mã phần mềm (Code), gửi softwareCode đến POST /api/v1/software-keys/check-code.
- Chỉ đóng gói khi API trả HTTP 200 và valid=true; Code không hợp lệ hoặc lỗi mạng sẽ chặn Build.
- Bộ cài chỉ chứa softwareCode, không chứa key riêng của khách.
- Khách nhập key kích hoạt ở lần mở đầu, API kiểm tra key đúng sản phẩm và gắn HWID.
- Lưu key bằng Electron safeStorage; mỗi lần mở/chạy vẫn phải được máy chủ cho phép.
- Giữ Windows một EXE độc lập và Mac ZIP chứa .app kèm Runtime đã kiểm thử trên macOS.

Backend source đã có /check-code không cần JWT; cần triển khai backend này lên máy chủ trước khi dùng chức năng Build.
macOS ký ad-hoc, chưa ký Apple Developer ID / notarize.
