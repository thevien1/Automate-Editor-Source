# 3.1.142 macOS

- Windows Build xuất ba gói: EXE độc lập, ZIP macOS ARM64 độc lập kèm Runtime, và .svblaunch dùng với Editor.
- Runtime Mac tải từ Release chính thức cùng phiên bản, xác minh SHA-256 rồi lưu cache để dùng lại.
- ZIP Mac giữ nguyên nội dung app đã ký, executable bits và symlink. File .svblaunch nằm cạnh app; giữ cả hai cùng thư mục khi giải nén/copy. Máy nhận không cần cài Editor.
- Mac Runtime tự nạp companion cùng tên app trước khi tạo cửa sổ: giữ tách cấu hình, tắt cập nhật Editor và kiểm tra license/HWID hiện có.
- Không gửi nội dung kịch bản lên GitHub khi đóng gói; chỉ tải Runtime công khai về máy build.
- CI kiểm tra chữ ký app sau khi tạo lại ZIP và mở tool Runtime trên Apple Silicon native.
- Giữ cơ chế ký ad-hoc; đây không phải Developer ID/notarization và không bảo đảm gỡ cảnh báo XProtect trên máy người dùng.
- TypeScript và 23 bài test cục bộ đã qua.
