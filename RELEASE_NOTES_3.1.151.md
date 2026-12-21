# 3.1.151

- Read mail code (type 35) kết nối IMAP TLS thật trong cả Run và Test; bỏ mã mẫu và không dùng lại OTP cũ.
- Đọc thư mới nhất đúng From, giải mã MIME/HTML, giữ số 0 đầu; không tách số từ địa chỉ email, URL và màu HTML.
- Có bộ lọc tiêu đề/nội dung, tuổi thư, thư mục và thời gian chờ; dùng BODY_CONTAINS để phân biệt nhiều tài khoản chung hộp thư.
- Hỗ trợ Number, Full và Text với XPath; không chạy script hoặc tải tài nguyên từ HTML mail.
- Chỉ đọc, không đánh dấu/xóa thư; Stop hủy kết nối. Không ghi mật khẩu vào log.
- Kiểm thử thư mẫu và kết nối IMAP thực tế đã qua; không có thông tin đăng nhập hay nội dung hộp thư trong source.
- Chỉ build Editor; GPM không thay đổi.
