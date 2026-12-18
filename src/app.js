// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả',
];

const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');
const { fold } = require('./text');

// Mã gõ vào: bỏ khoảng trắng hai đầu, viết hoa (' s03 ' -> 'S03').
function cleanCode(s) {
  return String(s).trim().toUpperCase();
}

// Số bản còn của một sách = copies trừ số phiếu chưa trả của sách đó.
function availableCopies(book, loans) {
  return book.copies - loans.filter(loan => loan.book === book.code && loan.return_date === null).length;
}

// books: mỗi sách một dòng theo thứ tự trong books.json.
function books() {
  const loans = readData('loans');
  const lines = readData('books').map(book =>
    `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`);
  return { code: 0, lines };
}

// Mã phiếu mới = số lớn nhất đang có cộng 1, đủ 3 chữ số (PM009 -> PM010).
function nextLoanCode(loans) {
  const max = loans.reduce((m, loan) => Math.max(m, Number(loan.code.slice(2)) || 0), 0);
  return 'PM' + String(max + 1).padStart(3, '0');
}

// Phiếu quá hạn: chưa trả và due_date trước ngày day (hạn đúng hôm nay chưa quá hạn).
function isOverdue(loan, day) {
  return loan.return_date === null && loan.due_date < day;
}

// Một câu lỗi do người dùng gõ: in bằng console.error, mã thoát 1.
function fail(message) {
  return { code: 1, errors: [message] };
}

// borrow <mã sách> <mã bạn đọc>: thêm phiếu mới, hạn trả sau 14 ngày.
// Kiểm lỗi theo đúng thứ tự của hợp đồng; gặp lỗi đầu tiên thì dừng, không ghi dữ liệu.
function borrow(bookParam, readerParam) {
  const bookText = String(bookParam || '').trim();
  const readerText = String(readerParam || '').trim();
  if (!bookText || !readerText) return fail('Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>');
  const book = readData('books').find(b => b.code === cleanCode(bookText));
  if (!book) return fail(`Không có sách ${bookText}`);
  const reader = readData('readers').find(r => r.code === cleanCode(readerText));
  if (!reader) return fail(`Không có bạn đọc ${readerText}`);
  const loans = readData('loans');
  const day = today();
  const readerLoans = loans.filter(l => l.reader === reader.code && l.return_date === null);
  if (readerLoans.some(l => isOverdue(l, day))) return fail(`${reader.code} có sách quá hạn, cần trả trước khi mượn`);
  if (readerLoans.length >= 3) return fail(`${reader.code} đang mượn 3 cuốn, không mượn thêm được`);
  if (availableCopies(book, loans) <= 0) return fail(`Sách ${book.code} đã hết bản`);
  const loan = {
    code: nextLoanCode(loans),
    book: book.code,
    reader: reader.code,
    borrow_date: day,
    due_date: addDays(day, 14),
    return_date: null,
  };
  loans.push(loan);
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${loan.code}: ${loan.book} cho ${loan.reader}, hạn trả ${formatDate(loan.due_date)}`] };
}

// return <mã phiếu>: ghi ngày trả là hôm nay; trả sau hạn thì báo số ngày trễ.
function returnLoan(loanParam) {
  const loanText = String(loanParam || '').trim();
  if (!loanText) return fail('Cách dùng: node src/app.js return <mã phiếu>');
  const loans = readData('loans');
  const loan = loans.find(l => l.code === cleanCode(loanText));
  if (!loan) return fail(`Không có phiếu ${loanText}`);
  if (loan.return_date !== null) return fail(`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`);
  const day = today();
  loan.return_date = day;
  writeData('loans', loans);
  const late = daysBetween(loan.due_date, day);
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}` + (late > 0 ? ` (trễ ${late} ngày)` : '')] };
}

// overdue: phiếu chưa trả đã quá hạn, hạn sớm trước (cùng hạn thì theo mã phiếu).
function overdue() {
  const day = today();
  const lines = readData('loans')
    .filter(loan => isOverdue(loan, day))
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code))
    .map(loan => `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, day)} ngày`);
  return { code: 0, lines: lines.length ? lines : ['Không có phiếu quá hạn'] };
}

// search <từ khóa>: sách có tên hoặc tác giả chứa từ khóa (không phân biệt dấu, hoa thường), kèm còn hay hết bản.
function search(words) {
  const keyword = words.join(' ').trim();
  if (!keyword) return fail('Cách dùng: node src/app.js search <từ khóa>');
  const key = fold(keyword);
  const loans = readData('loans');
  const lines = readData('books')
    .filter(book => fold(book.name).includes(key) || fold(book.author).includes(key))
    .map(book => {
      const left = availableCopies(book, loans);
      const state = left > 0 ? `còn ${left}/${book.copies}` : `hết (0/${book.copies})`;
      return `${book.code} | ${book.name} | ${book.author} | ${state}`;
    });
  return { code: 0, lines: lines.length ? lines : [`Không có sách nào khớp "${keyword}"`] };
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
// Không gõ lệnh hoặc lệnh không có: trả cách dùng, mã thoát 1.
function run(params) {
  const [command] = params;
  if (command === 'books') return books();
  if (command === 'borrow') return borrow(params[1], params[2]);
  if (command === 'return') return returnLoan(params[1]);
  if (command === 'overdue') return overdue();
  if (command === 'search') return search(params.slice(1));
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE, cleanCode, availableCopies, nextLoanCode, isOverdue };
