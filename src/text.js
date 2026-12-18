// So khớp chữ không phân biệt dấu và hoa thường.

// fold('Đỗ Hoàng Yến') -> 'do hoang yen': chữ thường, tách dấu (NFD) rồi bỏ dấu, 'đ' thành 'd'.
function fold(s) {
  return String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd');
}

module.exports = { fold };
