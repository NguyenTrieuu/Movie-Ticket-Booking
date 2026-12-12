import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <header className="topbar">
        <NavLink to="/" className="brand">Rạp phim</NavLink>
        <nav>
          <NavLink to="/">Phim</NavLink>
          <NavLink to="/book">Đặt vé</NavLink>
          <NavLink to="/ai">Trợ lý AI</NavLink>
          {user && <NavLink to="/my-tickets">Vé của tôi</NavLink>}
          {isAdmin && <NavLink to="/admin/showtimes">Suất chiếu</NavLink>}
          {isAdmin && <NavLink to="/admin/bookings">Đơn đặt vé</NavLink>}
          {isAdmin && <NavLink to="/admin/rooms">Phòng chiếu</NavLink>}
        </nav>
        <div className="auth">
          {user ? (
            <>
              <span>{user.name}{isAdmin && ' (admin)'}</span>
              <button className="btn ghost" onClick={() => { logout(); navigate('/login'); }}>Đăng xuất</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Đăng nhập</NavLink>
              <NavLink to="/register">Đăng ký</NavLink>
            </>
          )}
        </div>
      </header>
      <main className="container"><Outlet /></main>
    </>
  );
}
