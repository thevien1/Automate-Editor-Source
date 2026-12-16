# 3.1.134

- App Runtime đã đóng gói không kiểm tra, tải hoặc cài cập nhật Editor; bỏ hộp thoại và phần cập nhật Editor trong giao diện Runtime.
- Tách thư mục dữ liệu theo app_id và softwareCode trên Windows/macOS, không dùng dữ liệu chung của Editor hay app khác.
- Khi đóng gói, bỏ danh sách profile đã chọn của người tạo; lần chạy đầu của khách không chọn sẵn profile.
- Cấu hình Runtime do khách lưu được ưu tiên riêng theo từng app, không lấy lại lựa chọn của người tạo ở lần mở sau.
- Tiêu đề Runtime chỉ hiện tên và phiên bản ứng dụng đã đóng gói.

Cần cài Editor mới và đóng gói lại ứng dụng để nhận thay đổi này.
macOS ký ad-hoc, chưa ký Apple Developer ID / notarize.
