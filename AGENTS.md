# Quy ước build do người dùng yêu cầu

- Khi người dùng nói “build”, build cả Windows và macOS, trừ khi họ chỉ định nền tảng khác.
- Đẩy mã nguồn lên `thevien1/Automate-Editor-Source`, tạo tag phiên bản đúng commit và chạy GitHub Actions build macOS; theo dõi đến khi có bộ cài trong Release.
- Không ghi đè hoặc di chuyển tag đã tồn tại. Nếu phiên bản đã được dùng cho commit khác, chọn số phiên bản mới và thông báo.
- Gom bộ cài theo `release/<version>/windows`, `portable`, `mac`. Kiểm tra checksum trước khi giao file.
- Sau khi bản mới build thành công và đã xác minh checksum, dọn các bộ cài, blockmap và thư mục build của phiên bản cũ trong `D:\Phần mềm\GPMAutomateEditor\release`; chỉ giữ bộ phát hành mới nhất. Không dọn trước khi bản mới được xác minh. Kiểm tra đường dẫn tuyệt đối nằm trong thư mục release này trước khi xóa; không xóa source, cache ngoài release hoặc GitHub Releases/tags.
- Chỉ build `D:\Phần mềm\GPMLoginGlobal-v1` khi source hoặc cấu hình build của GPM có thay đổi cần phát hành, hoặc khi người dùng yêu cầu rõ ràng build lại GPM. Nếu chỉ sửa/build Editor và GPM không thay đổi thì không build lại GPM, không tăng phiên bản GPM và không kích hoạt workflow build GPM.
- Nút Search trước/sau cần gọn, cân đối với ô nhập (32 × 32 px, icon 20 px), tránh phóng lớn quá mức.
- Tên workflow, artifact và Release macOS không dùng chữ test; tiêu đề Release là <version> macOS.
