import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Mọi request /api sẽ được chuyển sang Express (cổng 5000) -> không bị lỗi CORS khi dev
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: {
      '/api': 'http://localhost:5000', // Express + MySQL (đặt vé)
      // FastAPI + mô hình AI (ai-service): /ai/api/chat -> http://localhost:8000/api/chat
      '/ai': { target: 'http://localhost:8000', changeOrigin: true, rewrite: (p) => p.replace(/^\/ai/, '') },
    } },
});
