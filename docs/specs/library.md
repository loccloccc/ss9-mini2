# Spec: thư viện câu lạc bộ đọc sách (hợp đồng 4 lệnh + lệnh tìm sách)

Người duyệt: Lê Trung Chiến · Trạng thái: đã duyệt

## User story

- Là chị Ngọc, người phụ trách thư viện câu lạc bộ Đọc sách, mình muốn ghi mượn, trả sách và xem phiếu quá hạn bằng chương trình theo đúng quy định của câu lạc bộ, để không phải dò sổ tay mỗi cuối tuần.
- Là chị Ngọc, mình muốn gõ một chữ (có dấu hay không dấu, hoa hay thường) để tìm sách theo tên sách hoặc tác giả và biết ngay sách còn hay hết bản, để trả lời các bạn hỏi "có sách về mạng không", "có sách của thầy Hùng không" mà không phải mở sổ.

## Thiết kế đã chốt

- Bốn lệnh `books`, `borrow`, `return`, `overdue` làm đúng `docs/contract.md` (câu in ra, câu lỗi, thứ tự kiểm lỗi, mã thoát). Mã gõ vào không phân biệt hoa thường, bỏ khoảng trắng hai đầu; báo lỗi thì dữ liệu giữ nguyên.
- Lệnh mới `search <từ khóa>`:
  - Từ khóa là mọi chữ sau `search`, nối bằng một dấu cách, bỏ khoảng trắng hai đầu.
  - So khớp một phần chữ trong `name` hoặc `author`, không phân biệt dấu và hoa thường, "đ" coi như "d" (chuẩn hóa NFD, bỏ dấu, chữ thường).
  - Có kết quả: mỗi sách một dòng theo thứ tự trong `books.json`, mã thoát 0. Còn bản: `<mã> | <tên> | <tác giả> | còn <còn>/<số bản>`; hết bản: `<mã> | <tên> | <tác giả> | hết (0/<số bản>)`. Số bản còn tính theo quy định 2 của hợp đồng.
  - Không có kết quả: in `Không có sách nào khớp "<từ khóa>"` bằng `console.log`, mã thoát 0.
  - Thiếu từ khóa: in `Cách dùng: node src/app.js search <từ khóa>` bằng `console.error`, mã thoát 1.
  - Thêm một dòng `search` vào khối cách dùng. Lệnh chỉ đọc dữ liệu qua `readData`, không ghi gì.

## Tiêu chí chấp nhận

Hôm nay là 18/12/2026 (mặc định của `scripts/try.js`); mọi lệnh chạy trên bản sao dữ liệu.

### Lệnh `books`

1. `node scripts/try.js books` → in 8 dòng theo thứ tự `books.json`, có `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.

### Lệnh `borrow`

2. `node scripts/try.js borrow S03 BD05` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. `node scripts/try.js borrow s03 bd05` (mã viết thường) → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
4. `node scripts/try.js borrow S03 BD05 + books` → sau khi mượn, `books` in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
5. `node scripts/try.js borrow S03` (thiếu mã bạn đọc) → in `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
6. `node scripts/try.js borrow S99 BD09` (sách và bạn đọc đều không có: kiểm sách trước) → in `Không có sách S99` → mã thoát 1.
7. `node scripts/try.js borrow S03 BD09` → in `Không có bạn đọc BD09` → mã thoát 1.
8. `node scripts/try.js borrow S02 BD04` (BD04 có phiếu quá hạn, S02 cũng hết bản: kiểm quá hạn trước) → in `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
9. `node scripts/try.js borrow S03 BD03` → in `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
10. `node scripts/try.js borrow S02 BD05` → in `Sách S02 đã hết bản` → mã thoát 1.
11. `node scripts/try.js borrow S03 BD04 + books` (mượn lỗi thì dữ liệu giữ nguyên) → `books` vẫn in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.

### Lệnh `return`

12. `node scripts/try.js return PM004` → in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
13. `node scripts/try.js return pm003` (trả sau hạn, mã viết thường) → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
14. `node scripts/try.js return` → in `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
15. `node scripts/try.js return PM999` → in `Không có phiếu PM999` → mã thoát 1.
16. `node scripts/try.js return PM001` → in `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.

### Lệnh `overdue`

17. `node scripts/try.js overdue` → in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` rồi `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` (hạn sớm trước; PM008 hạn đúng hôm nay không có) → mã thoát 0.
18. `node scripts/try.js return PM003 + return PM009 + overdue` → `overdue` in `Không có phiếu quá hạn` → mã thoát 0.

### Lệnh mới `search`

19. `node scripts/try.js search mang` (không dấu) → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
20. `node scripts/try.js search HUNG` (tìm theo tác giả, chữ hoa) → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
21. `node scripts/try.js search du lieu` (nhiều chữ, nhiều kết quả, có sách hết bản) → in `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)` rồi `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.
22. `node scripts/try.js search Đỗ` ("đ" coi như "d") → in `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` → mã thoát 0.
23. `node scripts/try.js search python` → in `Không có sách nào khớp "python"` → mã thoát 0.
24. `node scripts/try.js search` → in `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.
25. `node scripts/try.js borrow S03 BD05 + search mang` (số bản còn cập nhật sau khi mượn) → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.

### Cách dùng

26. `node scripts/try.js abc` (lệnh không có) → in khối cách dùng có dòng đầu `Cách dùng:` và có dòng chứa `search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Thêm sách mới, sửa tên sách, thêm bạn đọc bằng lệnh (chị Ngọc tự sửa tệp).
- Sắp xếp, phân trang kết quả `search` (thư viện chỉ vài chục cuốn).
- Tìm theo nhiều từ rời nhau ("mạng Bảo") hoặc tìm gần đúng khi gõ sai chính tả.
- Tìm theo mã sách hay theo trường "chủ đề" riêng (dữ liệu không có trường này, không sửa `data/`).
- Gia hạn phiếu mượn, tính tiền phạt trả trễ.
