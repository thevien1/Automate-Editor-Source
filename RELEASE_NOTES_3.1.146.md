# 3.1.146 macOS

- Mặc định nhận màn hình chứa cửa sổ Runtime; lấy lại display/workArea/DPI tại máy đang chạy trước mỗi phiên. Bỏ mặc định tên/kích thước màn hình máy build; cấu hình màn hình cũ tự chuyển sang Auto nếu chưa có chế độ Manual rõ ràng.
- Tự giảm UI scale khi ô quá nhỏ so với minimum toolbar của Chromium. Scale tùy chọn là mức tối đa. Có tính DPI/Retina.
- Windows đo và đặt khung nhìn thấy thật bằng Win32/DWM, bù khung viền và quy đổi desktop DIP ↔ pixel. macOS đọc CoreGraphics để hiệu chỉnh CDP thay vì tin kích thước giả lập của trang.
- Đồng bộ với SV Browser/GPM 1.0.89 qua window_geometry=screen. Hai app dùng cùng helper scripts/window-geometry.cjs / windowGeometry.js.
- Đã đo 10 cửa sổ Chrome thật trên Windows: 5×2 không chồng; CI chạy phép thử tương tự trên Apple Silicon trước phát hành.
- Kèm project thử examples/window-grid-check: chọn 10 profile trống, chờ 90 giây rồi đóng. Phải đóng profile cũ/chạy lại để áp dụng Scale mới.
- Giữ kiểm tra chữ ký/Runtime và giới hạn đã nêu về ký ad-hoc/notarization.

- Sửa đọc CFArray/CFDictionary của CoreGraphics bằng JXA; không deepUnwrap opaque reference.
