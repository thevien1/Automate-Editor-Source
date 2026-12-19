# 3.1.144 macOS

- Tự động chia 10 luồng thành 5 cột × 2 hàng. Thêm nút 5×2 và chế độ nhập trực tiếp số cột/số hàng, lưu theo từng project.
- Sửa hình xem trước bị giới hạn 4 cột/8 ô. Xem trước và vị trí thực dùng cùng phép tính; xử lý phần pixel lẻ và gốc màn hình phụ.
- Ô rộng/cao theo % và pixel, scale và số cột/hàng cho phép xóa/gõ nhiều chữ số; chỉ chuẩn hóa khi blur/Enter. Không ép min hoặc chèn giá trị mặc định giữa lúc gõ.
- Chia cửa sổ qua Browser CDP: phục hồi trạng thái normal trước khi resize, đọc lại bounds thực tế và báo Log/toast khi core/OS giới hạn hoặc CDP lỗi. Không báo success giả hoặc dùng JS resizeTo để ghi đè lại kết quả.
- Cảnh báo khi lưới không đủ ô cho số luồng để tránh hiểu nhầm cửa sổ chồng nhau.
- Kiểm tra: 6 bài test mới về lưới 10 cửa sổ, phần trăm/tùy chỉnh, pixel lẻ, gõ số và lỗi/giới hạn CDP; TypeScript.
