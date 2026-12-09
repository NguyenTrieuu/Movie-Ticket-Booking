#!/usr/bin/env bash
# Đẩy dự án lần đầu lên GitHub theo từng commit nhỏ, rõ ràng (đúng tinh thần tài liệu Git của nhóm).
#   Trưởng nhóm : ./git-first-push.sh https://github.com/ten-nhom/ten-repo.git
#   Thành viên  : ./git-first-push.sh https://github.com/ten-nhom/ten-repo.git nguyen-van-a
# Chạy trong Git Bash (Windows) hoặc terminal (macOS/Linux), tại thư mục gốc của dự án.
set -e
REMOTE="$1"; BRANCH="${2:-main}"
if [ -z "$REMOTE" ]; then echo "Cách dùng: $0 <url-repo> [ten-nhanh]"; exit 1; fi
if [ -z "$(git config user.name)" ] || [ -z "$(git config user.email)" ]; then
  echo 'Chưa cấu hình tên/email. Chạy trước:'
  echo '  git config --global user.name "Nguyen Van A"'
  echo '  git config --global user.email "email-github-cua-ban@email.com"'
  exit 1
fi

[ -d .git ] || git init -q -b main
if [ "$BRANCH" != "main" ]; then git checkout -q -B "$BRANCH"; fi

# commit "msg" path...   (bỏ qua đường dẫn không tồn tại, không tạo commit rỗng)
commit() {
  msg="$1"; shift
  for p in "$@"; do [ -e "$p" ] && git add -- "$p"; done
  if ! git diff --cached --quiet; then git commit -q -m "$msg"; echo "✔ $msg"; fi
}

commit "Thêm .gitignore, README, CI và script đẩy Git" .gitignore README.md .github git-first-push.sh
commit "Dựng khung backend Express, kết nối MySQL, xử lý lỗi chung và middleware phân quyền" \
  backend/package.json backend/.env.example backend/schema.sql backend/migrations \
  backend/src/app.js backend/src/server.js backend/src/seedAdmin.js backend/src/config backend/src/middlewares backend/src/utils
commit "Thêm module Phim: repository, service, controller, API tìm kiếm theo tên" backend/src/modules/movie
commit "Thêm module Phòng chiếu: repository, service, controller" backend/src/modules/room
commit "Thêm module Suất chiếu có kiểm tra trùng lịch cùng phòng" backend/src/modules/showtime
commit "Thêm module Người dùng: đăng ký, đăng nhập, mã hóa mật khẩu, token" backend/src/modules/user
commit "Thêm module Đặt vé: chặn quá chỗ, tính tiền, hủy vé, transaction" backend/src/modules/booking
commit "Thêm test và công cụ kiểm thử cho module Đặt vé (unit test, Postman, kiểm tra đồng thời)" \
  backend/tests backend/scripts postman
commit "Dựng khung React: Vite, router, layout chung, AuthContext, ProtectedRoute" \
  frontend/package.json frontend/vite.config.js frontend/index.html frontend/src/main.jsx frontend/src/App.jsx \
  frontend/src/api frontend/src/context frontend/src/components frontend/src/styles.css
commit "Thêm màn hình CRUD Phim có ô tìm kiếm" frontend/src/pages/MovieList.jsx
commit "Thêm màn hình CRUD Phòng chiếu" frontend/src/pages/RoomList.jsx
commit "Thêm màn hình quản lý Suất chiếu theo ngày và theo phim" frontend/src/pages/ShowtimeAdmin.jsx
commit "Thêm form đăng ký, đăng nhập" frontend/src/pages/Login.jsx frontend/src/pages/Register.jsx
commit "Thêm màn hình đặt vé, Vé của tôi và quản lý đơn đặt vé" \
  frontend/src/pages/BookTicket.jsx frontend/src/pages/MyTickets.jsx frontend/src/pages/AdminBookings.jsx
commit "Thêm dịch vụ AI (FastAPI): phân loại ảnh, phát hiện đối tượng, tìm ảnh, chatbot RAG" ai-service
commit "Thêm trang Trợ lý AI vào giao diện React" frontend/src/ai frontend/src/pages/AILab.jsx
commit "Thêm tài liệu báo cáo Module 4 và hướng dẫn tích hợp AI" docs
git add -A && ! git diff --cached --quiet && git commit -q -m "Cập nhật các file còn lại" && echo "✔ Cập nhật các file còn lại" || true

git remote remove origin 2>/dev/null || true
git remote add origin "$REMOTE"
git push -u origin "$BRANCH"
echo "Xong! Nhánh '$BRANCH' đã lên GitHub."
[ "$BRANCH" != "main" ] && echo "Bước tiếp: vào GitHub bấm 'Compare & pull request' để trưởng nhóm review."
