import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Message from '../components/Message.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try { await login(form.email, form.password); navigate('/'); }
    catch (e) { setError(e.message); }
  };

  return (
    <div className="card narrow">
      <h1>Đăng nhập</h1>
      <Message error={error} />
      <form onSubmit={submit}>
        <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
        <label>Mật khẩu<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
        <button className="btn" type="submit">Đăng nhập</button>
      </form>
      <p>Chưa có tài khoản? <Link to="/register"><b>Đăng ký</b></Link></p>
    </div>
  );
}
