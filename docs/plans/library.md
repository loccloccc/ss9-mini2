# Plan: thư viện câu lạc bộ đọc sách

**Spec:** `docs/specs/library.md`

Hợp đồng: `docs/contract.md`. Quy ước: `AGENTS.md`. Mọi lệnh kiểm chạy bằng `node scripts/try.js ...` (hôm nay 18/12/2026, chạy trên bản sao dữ liệu). Đọc, ghi dữ liệu chỉ qua `readData`, `writeData` của `src/store.js`; hôm nay lấy bằng `today()` của `src/dates.js`. Không sửa `data/`, `test/`, `docs/contract.md`, `package.json`, không cài gói npm, không commit.

Số ca qua của `npm test` (18 ca) tăng dần theo task: lúc nhận 2, sau Task 1 là 3, Task 2 là 5, Task 3 là 12, Task 4 là 16, Task 5 là 18.

### Task 1: Khung chia lệnh và lệnh books

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` (src/store.js, có sẵn).
- Produces: `run(params)` chia lệnh theo chữ đầu (lệnh lạ hoặc không gõ lệnh thì trả cách dùng, mã thoát 1); `cleanCode(s)` (bỏ khoảng trắng hai đầu, viết hoa); `availableCopies(book, loans)` (số bản còn = `copies` trừ số phiếu chưa trả của sách); `books()`.

Các bước:
1. Thêm `cleanCode`, `availableCopies`.
2. Thêm `books()`: mỗi sách một dòng `<mã> | <tên> | <tác giả> | còn <còn>/<số bản>`, theo thứ tự `books.json`, mã thoát 0.
3. Sửa `run` để gọi `books()` khi lệnh là `books`; các lệnh khác vẫn trả `USAGE`, mã thoát 1.
4. Chạy lệnh kiểm.

Run: `node scripts/try.js books`
Expected:
```text
S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
mã thoát 0
```

Run: `node scripts/try.js abc`
Expected: dòng đầu `Cách dùng:`, dòng cuối `mã thoát 1`.

Run: `npm test`
Expected: `# pass 3`, `# fail 15`.

5. Dừng để người dùng đọc diff.

### Task 2: Lệnh borrow, trường hợp hợp lệ

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `run`, `cleanCode`, `availableCopies` từ Task 1; `writeData` (src/store.js), `today`, `addDays`, `formatDate` (src/dates.js, có sẵn).
- Produces: `borrow(bookCode, readerCode)`; `nextLoanCode(loans)` (số lớn nhất cộng 1, đủ 3 chữ số: PM009 → PM010).

Các bước:
1. Thêm `nextLoanCode`.
2. Thêm `borrow`: tìm sách, bạn đọc theo `cleanCode`; thêm phiếu `{ code, book, reader, borrow_date: today(), due_date: addDays(today(), 14), return_date: null }` vào `loans.json` bằng `writeData`; in `Đã tạo phiếu <mã>: <sách> cho <bạn đọc>, hạn trả <dd/mm/yyyy>`, mã thoát 0. Chưa kiểm lỗi (Task 3).
3. Nối `borrow` vào `run`.
4. Chạy lệnh kiểm.

Run: `node scripts/try.js borrow S03 BD05`
Expected:
```text
Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027
mã thoát 0
```

Run: `node scripts/try.js borrow s03 bd05`
Expected:
```text
Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027
mã thoát 0
```

Run: `node scripts/try.js borrow S03 BD05 + books`
Expected: có dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, dòng cuối `mã thoát 0`.

Run: `git status --short data`
Expected: không in gì (dữ liệu thật không đổi).

Run: `npm test`
Expected: `# pass 5`, `# fail 13`.

5. Dừng để người dùng đọc diff.

### Task 3: Lệnh borrow, sáu lỗi theo đúng thứ tự

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `borrow`, `cleanCode`, `availableCopies` từ Task 2 và Task 1.
- Produces: `borrow` kiểm lỗi theo thứ tự hợp đồng; `isOverdue(loan, day)` (chưa trả và `due_date` trước `day`).

Các bước:
1. Thêm `isOverdue`.
2. Trong `borrow`, trước khi ghi dữ liệu, kiểm lần lượt: thiếu tham số → không có sách → không có bạn đọc → bạn đọc có phiếu quá hạn → đang giữ 3 cuốn → sách hết bản. Gặp lỗi đầu tiên: `console.error` đúng một câu, mã thoát 1, không ghi gì. Câu "Không có ..." in lại chữ người dùng gõ (đã bỏ khoảng trắng hai đầu).
3. Chạy lệnh kiểm.

Run: `node scripts/try.js borrow S03`
Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S99 BD09`
Expected: `Không có sách S99` rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S03 BD09`
Expected: `Không có bạn đọc BD09` rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S02 BD04`
Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S03 BD03`
Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S02 BD05`
Expected: `Sách S02 đã hết bản` rồi `mã thoát 1`.

Run: `node scripts/try.js borrow S03 BD04 + books`
Expected: có dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, dòng cuối `mã thoát 0`.

Run: `npm test`
Expected: `# pass 12`, `# fail 6`.

4. Dừng để người dùng đọc diff.

### Task 4: Lệnh return

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `run`, `cleanCode` từ Task 1; `writeData`, `today`, `daysBetween`, `formatDate` (có sẵn).
- Produces: `returnLoan(loanCode)`.

Các bước:
1. Thêm `returnLoan`: kiểm lần lượt thiếu mã phiếu → không có phiếu → phiếu đã trả (`Phiếu <mã> đã trả ngày <dd/mm/yyyy>`). Hợp lệ: ghi `return_date` là hôm nay, in `Đã trả phiếu <mã>: <sách> của <bạn đọc>`, thêm ` (trễ <n> ngày)` khi hôm nay sau `due_date`, mã thoát 0.
2. Nối `return` vào `run`.
3. Chạy lệnh kiểm.

Run: `node scripts/try.js return PM004`
Expected: `Đã trả phiếu PM004: S03 của BD03` rồi `mã thoát 0`.

Run: `node scripts/try.js return pm003`
Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` rồi `mã thoát 0`.

Run: `node scripts/try.js return`
Expected: `Cách dùng: node src/app.js return <mã phiếu>` rồi `mã thoát 1`.

Run: `node scripts/try.js return PM999`
Expected: `Không có phiếu PM999` rồi `mã thoát 1`.

Run: `node scripts/try.js return PM001`
Expected: `Phiếu PM001 đã trả ngày 02/12/2026` rồi `mã thoát 1`.

Run: `npm test`
Expected: `# pass 16`, `# fail 2`.

4. Dừng để người dùng đọc diff.

### Task 5: Lệnh overdue

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `isOverdue` từ Task 3; `run` từ Task 1; `today`, `daysBetween`, `formatDate` (có sẵn).
- Produces: `overdue()`.

Các bước:
1. Thêm `overdue`: lọc phiếu quá hạn bằng `isOverdue(loan, today())`, sắp hạn sớm trước, cùng hạn thì theo mã phiếu; mỗi phiếu một dòng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày`. Không có phiếu nào: `Không có phiếu quá hạn`. Mã thoát 0.
2. Nối `overdue` vào `run`.
3. Chạy lệnh kiểm.

Run: `node scripts/try.js overdue`
Expected:
```text
PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
mã thoát 0
```

Run: `node scripts/try.js return PM003 + return PM009 + overdue`
Expected: sau dòng `$ node src/app.js overdue` là `Không có phiếu quá hạn` rồi `mã thoát 0`.

Run: `npm test`
Expected: `# pass 18`, `# fail 0`.

4. Dừng để người dùng đọc diff.

### Task 6: Hàm bỏ dấu và lệnh search, có kết quả

**Files:**
- Create: `src/text.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `run`, `availableCopies` từ Task 1.
- Produces: `fold(s)` trong `src/text.js` (chữ thường, `normalize('NFD')`, bỏ dấu, `đ` thành `d`): `fold('Đỗ Hoàng Yến')` là `do hoang yen`; `search(words)` trong `src/app.js`.

Các bước:
1. Tạo `src/text.js` với `fold`, xuất bằng `module.exports`.
2. Thêm `search(words)`: từ khóa là các chữ nối bằng một dấu cách, bỏ khoảng trắng hai đầu; sách khớp khi `fold(name)` hoặc `fold(author)` chứa `fold(từ khóa)`; mỗi sách một dòng theo thứ tự `books.json`: còn bản `<mã> | <tên> | <tác giả> | còn <còn>/<số bản>`, hết bản `<mã> | <tên> | <tác giả> | hết (0/<số bản>)`; mã thoát 0.
3. Nối `search` vào `run`.
4. Chạy lệnh kiểm.

Run: `node -e "console.log(require('./src/text.js').fold('Đỗ Hoàng Yến'))"`
Expected: `do hoang yen`

Run: `node scripts/try.js search mang`
Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` rồi `mã thoát 0`.

Run: `node scripts/try.js search HUNG`
Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` rồi `mã thoát 0`.

Run: `node scripts/try.js search du lieu`
Expected:
```text
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
mã thoát 0
```

Run: `node scripts/try.js search Đỗ`
Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1` rồi `mã thoát 0`.

Run: `node scripts/try.js borrow S03 BD05 + search mang`
Expected: sau dòng `$ node src/app.js search mang` là `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` rồi `mã thoát 0`.

Run: `npm test`
Expected: `# pass 18`, `# fail 0`.

5. Dừng để người dùng đọc diff.

### Task 7: search không có kết quả, thiếu từ khóa, khối cách dùng

**Files:**
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `search` từ Task 6; `USAGE` từ Task 1.
- Produces: `search` xử lý không kết quả và thiếu từ khóa; dòng `search` trong `USAGE`.

Các bước:
1. Trong `search`: không sách nào khớp thì `console.log` `Không có sách nào khớp "<từ khóa>"`, mã thoát 0; thiếu từ khóa thì `console.error` `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1.
2. Thêm vào `USAGE` dòng `  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả`.
3. Thêm vào mục `## Lệnh` của `AGENTS.md` dòng chạy app `node scripts/try.js search mang`.
4. Chạy lệnh kiểm.

Run: `node scripts/try.js search python`
Expected: `Không có sách nào khớp "python"` rồi `mã thoát 0`.

Run: `node scripts/try.js search`
Expected: `Cách dùng: node src/app.js search <từ khóa>` rồi `mã thoát 1`.

Run: `node scripts/try.js abc`
Expected: dòng đầu `Cách dùng:`, có dòng chứa `search <từ khóa>`, dòng cuối `mã thoát 1`.

Run: `npm test`
Expected: `# pass 18`, `# fail 0`.

5. Dừng để người dùng đọc diff.
