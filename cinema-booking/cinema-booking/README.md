# Cinema Booking – React + Express + MySQL

## Chạy dự án
1. MySQL: chạy file `backend/schema.sql` (tạo DB `cinema`, bảng và dữ liệu mẫu).
2. Backend:
   ```
   cd backend
   npm install
   # sửa .env (DB_USER, DB_PASSWORD, JWT_SECRET)
   npm run seed:admin     # tạo admin@cinema.com / admin123
   npm run dev            # http://localhost:5000
   ```
3. Frontend:
   ```
   cd frontend
   npm install
   npm run dev            # http://localhost:5173 (proxy /api -> :5000)
   ```

## Cấu trúc 3 tầng (mỗi module copy theo `movie`)
`routes -> controller (req/res) -> service (validate, nghiệp vụ) -> repository (SQL)`

## Phân quyền (Module 3)
```js
router.post('/', authenticate, authorize('admin'), controller.create);
```

## API (dùng cho Postman)
Header với API cần đăng nhập: `Authorization: Bearer <token>`. Mọi response: `{ success, data }` hoặc `{ success:false, message }`.

| Method | URL | Quyền | Body / Query |
|---|---|---|---|
| POST | /api/auth/register | public | name, email, password |
| POST | /api/auth/login | public | email, password |
| GET | /api/auth/me | login | |
| GET | /api/movies?search=abc | public | tìm theo tên |
| GET/POST/PUT/DELETE | /api/movies[/:id] | GET public, còn lại admin | title, duration_minutes, genre, release_date, description |
| GET/POST/PUT/DELETE | /api/rooms[/:id] | GET public, còn lại admin | name, capacity |
| GET | /api/showtimes?date=YYYY-MM-DD&movieId=1 | public | |
| POST/PUT/DELETE | /api/showtimes[/:id] | admin | movie_id, room_id, start_time, price |
| POST | /api/bookings | login | showtime_id, quantity |
| GET | /api/bookings/my | login | |
| PATCH | /api/bookings/:id/cancel | chủ vé | |

## Ca kiểm thử gợi ý (Module 5 viết báo cáo)
- Đăng ký trùng email -> 409. Đăng nhập sai mật khẩu -> 401.
- Customer gọi POST /api/movies -> 403. Không token -> 401.
- Thêm movie thiếu title -> 400. Tìm `?search=` không có kết quả -> mảng rỗng.
- Tạo 2 suất cùng phòng giao nhau về giờ -> 409. Khác phòng hoặc nối tiếp nhau -> 201.
- Phòng 50 ghế: đặt 30 rồi đặt 30 -> lần 2 báo "Chỉ còn 20 chỗ trống" (409).
- Hủy vé xong, số chỗ trống được hoàn lại. Xóa phim/phòng đang có suất chiếu -> 409.

---
## Module 4 – Đặt vé (chi tiết)

**Quy tắc nghiệp vụ** (`backend/src/modules/booking/booking.rules.js`, có unit test: `cd backend && npm test`)
- Chỗ trống = sức chứa phòng − tổng vé `confirmed` của suất. Đặt vượt chỗ -> 409, hết chỗ -> 409.
- Mỗi lần đặt 1–10 vé. Không đặt được suất đã bắt đầu.
- Tổng tiền = `unit_price × quantity`; `unit_price` được lưu lúc đặt nên đổi giá suất sau đó không ảnh hưởng vé cũ.
- Khách chỉ hủy được vé của mình, trước giờ chiếu ≥ 60 phút. Admin hủy được mọi vé. Hủy xong chỗ được hoàn lại.
- Đặt đồng thời: transaction + `SELECT ... FOR UPDATE` trên dòng suất chiếu, nên 2 người cùng đặt chỗ cuối thì chỉ 1 người thành công.
- Mỗi vé có mã `BK000123` và cờ `can_cancel` do backend trả về.

**API**: `POST /api/bookings`, `GET /api/bookings/my`, `GET /api/bookings/:id` (chủ vé hoặc admin), `PATCH /api/bookings/:id/cancel`, `GET /api/bookings?status=&date=&showtimeId=` (admin).

**Frontend**: `/book` (lọc phim/ngày, thanh chỗ còn, nút +/−, tiền cập nhật trực tiếp, bước xác nhận), `/my-tickets` (tab Sắp chiếu / Đã xem / Đã hủy), `/admin/bookings` (thống kê + hủy đơn).

**Nâng cấp DB cũ**: chạy `backend/migrations/002_booking_unit_price.sql`.

**Postman**: import `postman/module4-booking.postman_collection.json`, chạy bằng Collection Runner (20 request, có assert 201/400/401/403/404/409 và kiểm tra tiền, chỗ trống).

---
## Phần AI (từ notebook AI Web Apps)
Xem `docs/ai-tich-hop.md`. Thêm dịch vụ `ai-service/` (FastAPI) và trang `/ai` trong web: Trợ lý CineBook (RAG trả lời quy định đặt vé), tìm ảnh, phân loại, phát hiện đối tượng. Chạy `cd ai-service && ENABLED_MODELS=llm uvicorn api.main:app --port 8000` song song với backend Express.
