# 3.1.136 — Windows test

- Thêm quản lý lịch riêng từng project: thêm/xóa/đặt tên, lặp sau giờ-phút-giây hoặc chọn nhiều giờ trong ngày.
- Mặc định tắt lịch và chạy theo đợt; chưa chọn lịch. Cấu hình tự lưu vào runtimeConfig/runtime.json của project, dùng chung cho Editor và app đóng gói.
- Chạy theo đợt: nhập số profile mỗi đợt và thời gian nghỉ (giây). Worker trong Session Configuration giới hạn số luồng đồng thời. Chờ hết đợt rồi mới nghỉ; không nghỉ sau đợt cuối.
- Đếm ngược chờ lịch/nghỉ; Stop All hủy chờ. Lịch không chạy chồng phiên; lịch lặp tính từ lúc phiên trước kết thúc. Cần giữ app mở.
- Windows test only theo yêu cầu; không kích hoạt CI macOS. Tag dự kiến win-test-3.1.136.
- Kiểm tra: TypeScript; 8 tests về lịch, đợt, hủy nghỉ và application inputs.
