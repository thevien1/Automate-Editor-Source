# 3.1.123

- Chỉ key đúng `PRO` (bỏ khoảng trắng hai đầu) mới mở được bảng Build .svblaunch.
- Kiểm tra lại key khi bắt đầu đóng gói và trong Electron IPC trước khi xử lý file.
- Sửa Settings: key bất kỳ không còn được hiển thị là PRO; xóa key sẽ trở về Free.
- Đây là kiểm tra key cục bộ, chưa xác thực qua máy chủ bản quyền.

macOS universal chưa ký Apple Developer ID / notarize.
