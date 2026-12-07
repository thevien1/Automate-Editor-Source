# 3.1.128

- Windows Portable tạo một EXE chứa Runtime nén và gói kịch bản; máy nhận không cần cài Editor.
- Lần mở đầu giải nén Runtime vào dữ liệu ứng dụng; các lần sau dùng cache theo checksum Runtime.
- Tạo file trung gian trong thư mục tạm, chỉ chép EXE hoàn chỉnh ra thư mục xuất.
- Kiểm tra đủ app.asar và file Runtime, không bỏ qua lỗi sao chép.
- Mặc định bật chế độ một EXE trên Windows; cập nhật hướng dẫn trong bảng Build.
- Giữ kiểm tra mật khẩu và HWID khi kích hoạt Runtime.

macOS vẫn dùng gói Runtime với Editor đã cài; cơ chế một EXE dành cho Windows.
macOS universal chưa ký Apple Developer ID / notarize.
