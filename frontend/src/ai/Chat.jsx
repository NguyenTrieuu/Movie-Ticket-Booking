import { useRef, useState } from 'react';
import { streamChat } from './api.js';

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const abortRef = useRef(null);

  const SUGGESTIONS = ['Hủy vé trước giờ chiếu bao lâu?', 'Mỗi lần đặt được tối đa mấy vé?', 'Mật khẩu cần bao nhiêu ký tự?'];

  async function send(e, preset) {
    e?.preventDefault?.();
    const text = (preset ?? input).trim();
    if (!text || busy) return;
    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((m) => [...m, { role: 'user', content: text }, { role: 'assistant', content: '', sources: [] }]);
    setInput('');
    setBusy(true);
    abortRef.current = new AbortController();
    const patchLast = (fn) => setMessages((m) => [...m.slice(0, -1), fn(m[m.length - 1])]);
    try {
      await streamChat({
        message: text,
        history,
        signal: abortRef.current.signal,
        onSources: (items) => patchLast((last) => ({ ...last, sources: items })),
        onToken: (t) => patchLast((last) => ({ ...last, content: last.content + t })),
      });
    } catch (err) {
      if (err.name !== 'AbortError') patchLast((last) => ({ ...last, content: `Lỗi: ${err.message}` }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="chat">
      <h2>Trợ lý CineBook (RAG)</h2>
      <p className="muted">Bạn đang trò chuyện với AI. Câu trả lời dựa trên tài liệu quy định đặt vé của rạp và có thể sai.</p>
      <div className="messages" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`ai-msg ${m.role}`}>
            <p>{m.content || (busy && i === messages.length - 1 ? '…' : '')}</p>
            {m.sources?.length > 0 && (
              <details><summary>Nguồn ({m.sources.length})</summary>
                {m.sources.map((s, j) => <p key={j} className="muted"><b>{s.source}</b> · {s.score}: {s.text.slice(0, 160)}…</p>)}
              </details>
            )}
          </div>
        ))}
      </div>
      <div className="ai-row">
        {SUGGESTIONS.map((s) => <button key={s} type="button" className="button" disabled={busy} onClick={() => send(null, s)}>{s}</button>)}
      </div>
      <form className="ai-row" onSubmit={send}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Hủy vé trước giờ chiếu bao lâu?" aria-label="Câu hỏi" />
        {busy
          ? <button type="button" className="button" onClick={() => abortRef.current?.abort()}>Dừng</button>
          : <button type="submit" className="button">Gửi</button>}
      </form>
    </section>
  );
}
