# Báo cáo Module 4 – Đặt vé (Booking)

## 1. Mục tiêu
Cho khách hàng chọn suất chiếu và số lượng vé; hệ thống chặn đặt quá sức chứa phòng, tính tổng tiền, cho xem và hủy vé. Admin xem được mọi đơn.

## 2. Liên kết với module khác
- **Module 3:** `user_id` lấy từ token (`req.user.id`) qua middleware `authenticate`, không nhận từ client nên không giả mạo được.
- **Module 2:** `showtime_id` trỏ tới suất chiếu (giá vé, giờ chiếu).
- **Module 5:** sức chứa lấy từ `rooms.capacity` của phòng trong suất chiếu.

## 3. Bảng dữ liệu `bookings`
`id, user_id, showtime_id, quantity, unit_price, total_price, status('confirmed'|'cancelled'), created_at`.
`unit_price` lưu giá tại thời điểm đặt để đổi giá sau này không làm sai tiền vé cũ.

## 4. Kiến trúc 3 tầng
`booking.routes → booking.controller (req/res) → booking.service(.factory) (nghiệp vụ) → booking.repository (SQL)`.
Quy tắc thuần nằm ở `booking.rules.js` (dễ test, không phụ thuộc DB).

## 5. Luồng đặt vé
1. Controller nhận `showtime_id`, `quantity`, lấy `user_id` từ token.
2. Service kiểm tra dữ liệu (số nguyên, 1–10 vé).
3. Mở transaction, **khóa dòng suất chiếu** (`SELECT ... FOR UPDATE`).
4. Kiểm tra suất chưa bắt đầu; chỗ còn = sức chứa − tổng vé `confirmed`.
5. Nếu `quantity > chỗ còn` -> 409; ngược lại ghi đơn, `total = unit_price × quantity`; commit.

## 6. Quy tắc nghiệp vụ
| Quy tắc | Kết quả |
|---|---|
| Số vé không hợp lệ hoặc > 10 | 400 |
| Suất không tồn tại | 404 |
| Suất đã bắt đầu | 400 |
| Vượt chỗ trống / hết chỗ | 409 |
| Chưa đăng nhập | 401 |
| Khách xem danh sách mọi đơn | 403 |
| Khách hủy vé người khác | 404 |
| Khách hủy khi còn < 60 phút | 409 |
| Hủy vé đã hủy | 400 |

## 7. API
`POST /api/bookings` · `GET /api/bookings/my` · `GET /api/bookings/:id` · `PATCH /api/bookings/:id/cancel` · `GET /api/bookings` (admin, lọc `status`, `date`, `showtimeId`).

## 8. Kiểm thử
- Unit test (không cần DB): `cd backend && npm test` – 22 ca: tính tiền, chặn quá chỗ, hủy hoàn chỗ, quyền sở hữu, quy tắc 60 phút, giá cố định, 12 yêu cầu đồng thời vào phòng 5 chỗ.
- Postman: `postman/module4-booking.postman_collection.json` (20 request, chạy Collection Runner).
- Đặt đồng thời trên MySQL thật: `npm run check:concurrency` (kỳ vọng PASS: đúng 5/12 thành công).

## 9. Câu hỏi vấn đáp thường gặp
- **Làm sao hai người cùng đặt chỗ cuối không bị bán đôi?** Transaction + `FOR UPDATE` khóa dòng suất chiếu; người thứ hai phải chờ rồi thấy chỗ đã hết.
- **Vì sao không dùng một biến đếm "đã bán"?** Tính bằng `SUM(quantity)` của vé `confirmed` nên hủy vé tự hoàn chỗ, không cần cập nhật hai nơi.
- **Vì sao lưu `unit_price`?** Giá suất có thể đổi, vé đã bán phải giữ giá cũ.
- **Vì sao `user_id` không gửi từ client?** Client có thể gửi id người khác; lấy từ token mới đáng tin.
- **Vì sao vé người khác trả 404, không phải 403?** Không để lộ vé đó có tồn tại.
- **Vì sao tách `rules` và `factory`?** Để test logic không cần MySQL.
