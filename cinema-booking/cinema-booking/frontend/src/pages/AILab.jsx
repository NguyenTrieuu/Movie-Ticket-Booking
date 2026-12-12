import { useEffect, useState } from 'react';
import { getHealth } from '../ai/api.js';
import Classify from '../ai/Classify.jsx';
import Detect from '../ai/Detect.jsx';
import Search from '../ai/Search.jsx';
import Chat from '../ai/Chat.jsx';
import '../ai/ai.css';

// 4 ứng dụng AI từ notebook, gọi tới backend FastAPI (thư mục ai-service/) qua proxy /ai
const TABS = [
  { id: 'chat', label: 'Trợ lý CineBook', model: 'llm', Component: Chat },
  { id: 'search', label: 'Tìm kiếm ảnh', model: 'retrieval', Component: Search },
  { id: 'classify', label: 'Phân loại ảnh', model: 'classifier', Component: Classify },
  { id: 'detect', label: 'Phát hiện đối tượng', model: 'detector', Component: Detect },
];

export default function AILab() {
  const [tab, setTab] = useState('chat');
  const [health, setHealth] = useState(null);
  useEffect(() => { getHealth().then(setHealth).catch(() => setHealth({ status: 'down', models: {} })); }, []);

  const current = TABS.find((t) => t.id === tab);
  const down = health && health.status !== 'ok';
  return (
    <div className="ai-lab">
      <h1>Trợ lý AI</h1>
      <p className="muted">
        Dịch vụ AI: {health ? (down ? 'chưa kết nối (hãy chạy ai-service ở cổng 8000)' : `đang chạy (${health.device})`) : 'đang kiểm tra…'}
      </p>
      <nav className="ai-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'active' : ''} onClick={() => setTab(t.id)}>
            {t.label}{health && !down && !health.models?.[t.model] ? ' (tắt)' : ''}
          </button>
        ))}
      </nav>
      <div className="card">
        {health && !down && !health.models?.[current.model] && <p className="error">Mô hình “{current.model}” chưa được nạp ở backend AI.</p>}
        <current.Component />
      </div>
    </div>
  );
}
