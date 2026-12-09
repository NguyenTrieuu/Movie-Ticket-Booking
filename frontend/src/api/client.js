// Mọi module dùng chung hàm này: tự gắn token, tự ném Error có message từ backend.
export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || 'Có lỗi xảy ra');
  return json.data;
}

export const fmtDateTime = (s) => (s ? s.slice(0, 16).replace('T', ' ') : '');
export const toInputDateTime = (s) => (s ? s.slice(0, 16).replace(' ', 'T') : '');
export const fmtMoney = (n) => Number(n).toLocaleString('vi-VN') + ' đ';

export const toDate = (s) => new Date(String(s).replace(' ', 'T'));
export const MAX_PER_BOOKING = 10;
