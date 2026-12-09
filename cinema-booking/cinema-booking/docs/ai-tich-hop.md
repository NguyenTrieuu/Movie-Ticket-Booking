# Tích hợp nội dung notebook "AI Web Apps – Streamlit & React"

Toàn bộ code trong notebook được trích nguyên vẹn vào `ai-service/` (32 file, kèm notebook gốc ở `ai-service/notebook/`), rồi nối vào dự án rạp phim.

| Mục notebook | Nội dung | Nằm ở đâu |
|---|---|---|
| 0 | Cấu hình tập trung bằng biến môi trường | `ai-service/config.py` (thêm `KB_DIR`) |
| 1 | Dữ liệu (Flowers, COCO128, KB) | tải trong notebook; KB rạp phim ở `ai-service/data/kb/`, KB ShopLite gốc giữ ở `data/kb_shoplite/` |
| 2 | Phân loại ảnh (ResNet-18) | `core/classifier.py`; giao diện `frontend/src/ai/Classify.jsx` |
| 3 | Phát hiện đối tượng (YOLO11n) | `core/detector.py`; `Detect.jsx` |
| 4 | Tìm ảnh (CLIP + FAISS) | `core/retrieval.py`; `Search.jsx` |
| 5 | Chatbot RAG (Qwen + MiniLM + FAISS) | `core/llm.py` – **đã chuyển sang tài liệu CineBook**; `Chat.jsx` |
| 6 | FastAPI + test pytest | `api/main.py`, `tests/test_api.py` |
| 7 | Giao diện Streamlit | `streamlit_app.py` |
| 8 | Giao diện React | `ai-service/web/` (bản gốc) và `frontend/src/pages/AILab.jsx` (nhúng vào web rạp phim, route `/ai`) |
| 9 | Triển khai | `Dockerfile`, `.dockerignore`, `requirements*.txt` |
| 10 | Nhiệm vụ C1–C6 | C1 README · C4 `tests/` + `.github/workflows/ci.yml` · C6 `ai-service/MODEL_CARD.md` · C2, C3, C5 cần làm trên máy/nền tảng triển khai |
| 11 | Xử lý sự cố | trong notebook |

## Kiến trúc sau khi ghép
```
Trình duyệt ─► React (5173) ─┬─ /api → Express (5000) → MySQL     (phim, suất, user, đặt vé)
                             └─ /ai  → FastAPI (8000) → 4 mô hình (chatbot, tìm ảnh, phân loại, phát hiện)
```
Hai backend độc lập: sập dịch vụ AI không ảnh hưởng đặt vé.

## Chạy dịch vụ AI
```
cd ai-service
pip install -r requirements.txt
ENABLED_MODELS=llm uvicorn api.main:app --port 8000      # chỉ bật chatbot cho nhẹ
python scripts/eval_rag.py                                # Hit@1/Hit@3
```
Mô hình classifier/detector cần được huấn luyện hoặc tải bằng notebook (`artifacts/` không kèm trọng số). Muốn dùng, chạy notebook trên Colab rồi chép `artifacts/` về, hoặc để `ENABLED_MODELS=llm,retrieval` nếu chỉ cần chatbot.
