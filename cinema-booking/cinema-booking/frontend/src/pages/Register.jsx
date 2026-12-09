import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Message from '../components/Message.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try { await register(form.name, form.email, form.password); navigate('/'); }
    catch (e) { setError(e.message); }
  };

  return (
    <div className="card narrow">
      <h1>Đăng ký</h1>
      <Message error={error} />
      <form onSubmit={submit}>
        <label>Họ tên<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label>Mật khẩu (tối thiểu 6 ký tự)<input type="password" minLength="6" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
        <button className="btn" type="submit">Tạo tài khoản</button>
      </form>
      <p>Đã có tài khoản? <Link to="/login"><b>Đăng nhập</b></Link></p>
    </div>
  );
}
