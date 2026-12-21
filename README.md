# Movie Ticket Booking

Website bán vé xem phim. React + Node.js/Express + MySQL.

## Cách chạy
1. Bật Apache và MySQL trong XAMPP.
2. Vào localhost/phpmyadmin, Import file database/schema.sql.
3. Backend: cd backend, npm install, node --watch server.js (cổng 3000).
4. Frontend: cd frontend, npm install, npm run dev (cổng 5173).

## Quy ước chung
- API bắt đầu bằng /api, ví dụ /api/movies.
- Vai trò trong CSDL: admin (Quản lý), customer (Khách hàng).
- Mã lỗi: 401 chưa đăng nhập, 403 sai quyền, 409 trùng dữ liệu (trùng ghế).

## Phân công
1. Quản lý danh sách phim: [tên]
2. Quản lý suất chiếu: [tên]
3. Tra cứu phim, suất chiếu: [tên]
4. Đăng ký, đăng nhập, phân quyền: [tên]
5. Đặt vé, tra cứu vé: [tên]
