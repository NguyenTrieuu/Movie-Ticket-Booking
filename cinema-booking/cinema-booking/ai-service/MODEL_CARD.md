# Model card – Trợ lý CineBook (RAG)

**Mục đích:** trả lời câu hỏi của khách về đặt vé, hủy vé, suất chiếu, phòng chiếu, tài khoản của hệ thống rạp CineBook.

**Cách hoạt động:** tài liệu `data/kb/*.md` được chia đoạn theo tiêu đề `## ` → nhúng bằng `paraphrase-multilingual-MiniLM-L12-v2` → lập chỉ mục FAISS → lấy 3 đoạn gần nhất → LLM `Qwen2.5-Instruct` (1.5B trên GPU, 0.5B trên CPU) trả lời có dẫn nguồn `[tên_file]`.

**Dữ liệu:** 5 tài liệu viết từ chính quy tắc nghiệp vụ trong code (Module 2–5), 24 đoạn. Bộ đánh giá: `data/eval_questions.json` (18 câu, có tài liệu nguồn kỳ vọng).

**Chỉ số:** chạy `python scripts/eval_rag.py` để lấy Hit@1 / Hit@3 (ghi vào `artifacts/rag_metrics_cinema.json`). *Chưa có số đo thật trong repo này: cần chạy trên máy có mô hình; kiểm tra offline chỉ xác nhận tài liệu chứa đủ đáp án (18/18).*

**Giới hạn:** mô hình nhỏ có thể trả lời sai hoặc diễn đạt lệch; chỉ biết nội dung trong tài liệu; không truy cập dữ liệu thật của khách (không biết vé hay suất cụ thể); tài liệu phải cập nhật khi đổi quy tắc trong code (ví dụ thời hạn hủy 60 phút).

**Rủi ro:** tài liệu bị chèn lệnh (prompt injection) — system prompt coi nội dung tài liệu là dữ liệu, không phải mệnh lệnh, nhưng chưa phải biện pháp tuyệt đối. Không dùng để quyết định hoàn tiền hay tranh chấp.

**Dùng đúng:** hỏi quy định chung; kiểm tra nguồn trích dẫn. **Dùng sai:** coi câu trả lời là cam kết của rạp; nhập thông tin cá nhân vào khung chat.
