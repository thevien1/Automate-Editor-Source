# 3.1.141 macOS

- Nâng Electron 31 lên 44.3.0 và electron-builder lên 26.15.3, cùng phiên bản dùng trong GPMLoginGlobal-v1.
- Build và kiểm tra trên runner Apple Silicon native thay vì cross-build từ Intel.
- Kiểm tra chữ ký của app cuối cùng bằng codesign --verify --deep --strict, xác nhận binary ARM64 và chữ ký ad-hoc.
- Thu báo cáo spctl/syspolicy_check; dừng phát hành nếu công cụ báo malware/revoked. Không thay đổi quarantine hoặc chính sách bảo vệ.
- Thêm smoke test mở chính Editor.app đã đóng gói và xác nhận giao diện/preload.
- Giữ identity=-, hardenedRuntime=false, notarize=false theo cấu hình đã yêu cầu. Bản này chưa có Developer ID/notarization.
- Chưa xác định được nguyên nhân cảnh báo XProtect của 3.1.140 trên máy người dùng. Các kiểm tra CI không bảo đảm cảnh báo ấy đã được giải quyết.
- TypeScript và 19 bài test cục bộ đã qua; phát hành chỉ sau khi CI Mac qua kiểm tra.
