export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Không tìm thấy ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;
  if (err.type === 'entity.parse.failed') { status = 400; message = 'JSON không hợp lệ'; }
  else if (err.code === 'ER_DUP_ENTRY') { status = 409; message = 'Dữ liệu đã tồn tại (trùng)'; }
  else if (err.code === 'ER_ROW_IS_REFERENCED_2') { status = 409; message = 'Không thể xóa vì dữ liệu đang được sử dụng'; }
  else if (err.code === 'ER_NO_REFERENCED_ROW_2') { status = 400; message = 'Mã tham chiếu (movie/room/user/showtime) không tồn tại'; }
  else if (status === 500) { console.error(err); message = 'Lỗi máy chủ'; }
  res.status(status).json({ success: false, message });
}
