# 🎬 Movie Ticket Booking - Nhóm 2

Website đặt vé xem phim được xây dựng bằng React, Node.js, Express và MySQL.

## 1. Công nghệ sử dụng

- **Frontend:** React, Vite
- **Backend:** Node.js, Express
- **Database:** MySQL
- **Môi trường:** XAMPP

## 2. Chức năng chính

### Khách vãng lai
- Xem phim đang chiếu và sắp chiếu.
- Tìm kiếm phim.
- Xem thông tin phim và suất chiếu.
- Đăng ký, đăng nhập.

### Khách hàng
- Chọn suất chiếu và ghế ngồi.
- Đặt vé xem phim.
- Xem lịch sử đặt vé.

### Quản lý
- Thêm, xóa phim.
- Thêm, xóa suất chiếu.
- Tra cứu vé đã đặt.
- Theo dõi ghế đã đặt và còn trống.

## 3. Hướng dẫn cài đặt

### Yêu cầu
- Node.js và npm
- XAMPP

### Bước 1. Khởi tạo cơ sở dữ liệu

- Mở XAMPP và bật Apache, MySQL.
- Truy cập `http://localhost/phpmyadmin`.
- Import file `database/schema.sql`.
- Kiểm tra cấu hình kết nối MySQL trong backend.

### Bước 2. Chạy Backend

```bash
cd backend
npm install
node --watch server.js
```

Backend chạy tại `http://localhost:3000`.

### Bước 3. Chạy Frontend

Mở terminal mới:

```bash
cd frontend
npm install
npm run dev
```

Truy cập `http://localhost:5173` để sử dụng website.

### Bước 4. Tạo tài khoản Quản lý

Tài khoản đăng ký qua website luôn là Khách hàng. Để tạo tài khoản Quản lý, bật MySQL, hoàn thành Bước 1 rồi chạy:

```bash
node scripts/create-admin.js admin@cinema.com matkhau123
```

- Thay `admin@cinema.com` và `matkhau123` bằng email và mật khẩu của bạn (mật khẩu từ 6 ký tự).
- Nếu email đã tồn tại, tài khoản được nâng thành Quản lý và đặt lại mật khẩu.
- Đăng nhập bằng `POST http://localhost:3000/api/auth/login`.

## 4. Phân công nhiệm vụ

| Module | Nội dung | Thực hiện |
|--------|----------|-----------|
| Module 1 | Dựng khung dự án và quản lý phim |[Nguyễn Công Triệu](https://github.com/NguyenTrieuu)|
| Module 2 | Quản lý suất chiếu |Triệu(BE)/Thắng(FE)|
| Module 3 | Tra cứu phim và suất chiếu |[Vũ Đình Thắng](https://github.com/vuthang06)|
| Module 4 | Đăng ký, đăng nhập và phân quyền |[Lê Đức Thương](https://github.com/leducthuong17022005)|
| Module 5 | Đặt vé và tra cứu vé |Thương(BE)/Triệu(FE)|


## 5. Lưu ý


- Chỉ Quản lý được quản lý phim và suất chiếu.
- Chỉ Khách hàng đã đăng nhập được đặt vé.
- Hệ thống phải kiểm tra để tránh đặt trùng ghế.
- Không được xóa phim có suất chiếu hoặc suất chiếu đã có vé đặt.