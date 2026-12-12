"""Đánh giá bước truy hồi (retrieval) của chatbot trên bộ câu hỏi rạp phim.
Chạy:  python scripts/eval_rag.py          (cần torch + sentence-transformers + faiss, như backend)
       python scripts/eval_rag.py --kb-only (chỉ kiểm tra tài liệu có chứa ý cần trả lời, không cần mô hình)
Kết quả Hit@1 / Hit@3 ghi vào artifacts/rag_metrics_cinema.json
"""
import argparse, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
QUESTIONS = json.loads((ROOT / "data" / "eval_questions.json").read_text(encoding="utf-8"))


def kb_only_check(kb_dir: Path) -> int:
    texts = {p.name: p.read_text(encoding="utf-8") for p in kb_dir.glob("*.md")}
    bad = [x["q"] for x in QUESTIONS if x["must_contain"].lower() not in texts.get(x["source"], "").lower()]
    print(f"{len(QUESTIONS) - len(bad)}/{len(QUESTIONS)} câu hỏi có đáp án trong đúng tài liệu nguồn")
    for q in bad:
        print("  THIẾU:", q)
    return 1 if bad else 0


def full_eval(kb_dir: Path) -> None:
    from core.llm import Retriever, load_chunks  # import muộn vì cần torch/faiss
    retriever = Retriever(load_chunks(kb_dir))
    hit1 = hit3 = 0
    for item in QUESTIONS:
        results = retriever.search(item["q"], 3)
        ok = [r["source"] == item["source"] and item["must_contain"].lower() in r["text"].lower() for r in results]
        hit1 += bool(ok[:1] and ok[0])
        hit3 += any(ok)
    n = len(QUESTIONS)
    metrics = {"n_questions": n, "hit@1": round(hit1 / n, 3), "hit@3": round(hit3 / n, 3)}
    out = ROOT / "artifacts" / "rag_metrics_cinema.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(metrics, ensure_ascii=False, indent=2), encoding="utf-8")
    print(metrics)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--kb-only", action="store_true")
    ap.add_argument("--kb", default=str(ROOT / "data" / "kb"))
    a = ap.parse_args()
    if a.kb_only:
        sys.exit(kb_only_check(Path(a.kb)))
    full_eval(Path(a.kb))
