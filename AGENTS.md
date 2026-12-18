
# AGENTS.md

## Lệnh
- Cài đặt dependencies: `npm install`
- Chạy kiểm thử: `npm test`
- Chạy ứng dụng trên bản sao dữ liệu: `node scripts/try.js books`
- Thử lệnh tìm sách trên bản sao dữ liệu: `node scripts/try.js search mang`

## Cấu trúc thư mục
- `src/`: Chứa mã nguồn ứng dụng.
- `data/`: Chứa dữ liệu của ứng dụng.
- `docs/`: Chứa tài liệu và đặc tả.
- `test/`: Chứa các bài kiểm thử.
- `scripts/`: Chứa các script hỗ trợ.

## Quy ước code
- Tuân thủ cấu trúc và kiến trúc hiện có.
- Tách biệt business logic và xử lý dữ liệu.
- Đọc và ghi dữ liệu thông qua các hàm được quy định.
- Xử lý lỗi rõ ràng, nhất quán.
- Không thay đổi định dạng đầu ra đã được đặc tả.
- Viết code dễ đọc, dễ bảo trì.

## Không được làm
- Không tự ý thay đổi yêu cầu trong spec.
- Không sửa dữ liệu mẫu nếu chưa được cho phép.
- Không tự ý thêm thư viện hoặc dependency.
- Không sửa test để làm cho kiểm thử vượt qua.
- Không tự ý commit hoặc push code.
- Không thay đổi các API/hợp đồng đã thống nhất.
