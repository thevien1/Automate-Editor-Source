# 3.1.148

- Đóng gói đầy đủ Windows EXE, Mac ARM64 ZIP và .svblaunch.
- Kiểm tra và xác minh Runtime Mac cùng phiên bản trước khi tạo/ghi đè bộ Windows.
- Tránh cache HTTP 404 cũ khi bản Mac vừa phát hành; lỗi thiếu Runtime hướng dẫn cập nhật đúng Editor.
- Giữ nguyên app Mac đã ký, quyền executable và symlink; kiểm tra gói tool thực tế trên Apple Silicon trước khi phát hành.
