# Đưa ứng dụng Runtime lên website

## Tạo bộ cài

1. Cài Editor phiên bản có luồng đóng gói mới. Bật bản quyền PRO trong SV Browser.
2. Trong website quản lý, tạo sản phẩm và lấy Code của sản phẩm (softwareCode), ví dụ SV-BROWSER. Tạo key kích hoạt riêng để cấp cho khách.
3. Trong Editor, nhập Code vào ô **Mã phần mềm (Code)** rồi Build. Không nhập hoặc nhúng key kích hoạt của khách vào bộ cài. Build gửi POST /api/v1/software-keys/check-code với {softwareCode}, không cần JWT. Chỉ tiếp tục khi HTTP 200 và valid=true. Backend source mới cần được triển khai lên máy chủ trước khi sử dụng.
4. Windows xuất một `.exe` chứa Runtime. Để tạo bản Mac, chạy Editor trên macOS và Build: nhận file `Tên ứng dụng-mac.zip`, chứa một `.app` và Runtime. Khách Mac giải nén, chuyển `.app` vào Applications rồi mở.

Windows không tạo được ứng dụng Mac chỉ bằng cách đổi đuôi EXE. GitHub Actions build bộ cài Editor Mac; bạn dùng Editor đó trên Mac để đóng gói kịch bản.

## Upload và tạo nút tải

- Tải EXE Windows và ZIP Mac lên GitHub Release hoặc kho file HTTPS của website. Không đưa source backend, thư mục dự án gốc hoặc file cấu hình bí mật lên thư mục tải công khai.
- Trên trang sản phẩm, tạo hai nút **Tải Windows** và **Tải macOS**, trỏ trực tiếp đến các file tương ứng. Ví dụ với GitHub: `https://github.com/OWNER/REPO/releases/download/VERSION/TEN_FILE.exe` và tương tự cho ZIP.
- Website dùng để giới thiệu và tải bộ cài. Ứng dụng vẫn chạy trên máy khách; upload EXE không biến ứng dụng thành chương trình chạy trong trình duyệt.
- Bộ cài chỉ chứa Code sản phẩm, có thể dùng làm bản tải chung. Khách nhập key riêng lần đầu; key đã kích hoạt được lưu an toàn theo máy để kiểm tra lại các lần sau.

## Kích hoạt

Lần đầu nhập đúng mật khẩu: POST `/api/v1/software-keys/verify` với `password`, `softwareCode`, `consume: true`, HWID, tên máy, tên phần mềm và nền tảng. Chỉ chấp nhận HTTP 200 và `valid: true`.

Mỗi lần mở/chạy: POST `/api/v1/software-keys/authorize` với key khách đã kích hoạt, softwareCode và HWID. Chỉ chạy khi HTTP 200 và `allowed: true`. Lỗi mạng hoặc máy bị từ chối sẽ chặn workflow.

Production dùng `https://api.svbrowser.site/api/v1/software-keys`. Địa chỉ local tương ứng là `http://localhost:5080/api/v1/software-keys`; localhost chỉ dùng thử trên máy có backend, không dùng cho file phát cho khách.

## Phát hành macOS

Gói Mac được ký ad-hoc để bundle nhất quán. Phát hành công khai thuận tiện cần ký Apple Developer ID và notarize trên Mac trước khi upload ZIP. Ký ad-hoc không tương đương chứng nhận Apple và không bảo đảm Gatekeeper tự cho phép mở. Quy trình CI có kiểm tra đóng gói/giải nén ZIP, wrapper và chữ ký bundle trên macOS.
