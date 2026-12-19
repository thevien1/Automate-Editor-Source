# Kiểm tra lưới 5×2

1. Cài Editor 3.1.147 trở lên và SV Browser/GPM 1.0.90 trở lên.
2. Dừng phiên cũ và đóng các profile đang mở. Scale cửa sổ chỉ áp dụng khi khởi động trình duyệt.
3. Trong Editor, mở project tại thư mục này (info.svbsln). Kịch bản chỉ chờ 90 giây, không thao tác tài khoản.
4. Chọn Worker = 10, bật Auto Tile Grid, chọn 5×2 và màn hình “Tự động”. Scale 100% là giới hạn tối đa; phần mềm tự giảm nếu ô nhỏ.
5. Chọn 10 profile TRỐNG trong SV Browser và bấm chạy. Không dùng profile tài khoản đang làm việc để thử.
6. Phải thấy 5 cửa sổ hàng trên và 5 hàng dưới, trong vùng màn hình hiện tại, không đè nhau. Sau 90 giây cửa sổ được đóng.
7. Trong Log có “Màn hình thực”, “Tự khớp ô màn hình: Scale …” và “Khung cửa sổ thực khớp ô”. Nếu còn lỗi, gửi ba dòng này kèm ảnh màn hình.

Để thử màn hình khác: chuyển cửa sổ Editor/Runtime sang màn hình đó, đóng phiên thử và chạy lại. Không cần sửa kích thước pixel của project. Để thử màn hình phụ cụ thể, có thể chọn thủ công trong dropdown; cấu hình chỉ lưu lựa chọn khi chủ động chọn.

Gói tool đã xuất trước đây cần đóng gói lại bằng Editor mới để có bản sửa này.

macOS: Chromium có thể giữ kích thước tối thiểu của giao diện. Nếu ô 5×2 nhỏ hơn giới hạn của core, profile được dừng và Log ghi kích thước thực cùng kích thước yêu cầu. Chọn ít cột/hàng hơn hoặc màn hình có vùng làm việc lớn hơn. Không thể đảm bảo 10 cửa sổ trên mọi kích thước màn hình.
