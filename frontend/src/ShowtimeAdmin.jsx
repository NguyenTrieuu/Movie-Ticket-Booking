import { useState, useEffect } from "react";
import { API_URL } from "./config";
import "./ShowtimeAdmin.css";

// Gọi API, báo lỗi bằng message của backend
async function api(path, { method = "GET", body, token } = {}) {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error("Không kết nối được backend");
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || "Lỗi từ server");
    err.status = res.status;
    throw err;
  }
  return data;
}

const emptyForm = { movie_id: "", room_id: "", start_time: "", price: "" };

function ShowtimeAdmin() {
  const [token, setToken] = useState("");
  const [account, setAccount] = useState({ email: "", password: "" });
  const [movies, setMovies] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [showtimes, setShowtimes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  const loadShowtimes = () =>
    api("/showtimes")
      .then(setShowtimes)
      .catch((err) => setMessage(err.message));

  useEffect(() => {
    Promise.all([api("/movies"), api("/rooms"), api("/showtimes")])
      .then(([m, r, s]) => {
        setMovies(m);
        setRooms(r);
        setShowtimes(s);
      })
      .catch((err) => setMessage(err.message));
  }, []);

  const showError = (err) => {
    if (err.status === 401) setToken("");
    setMessage(err.message);
  };

  const login = async (e) => {
    e.preventDefault();
    try {
      const data = await api("/auth/login", { method: "POST", body: account });
      if (data.user.role !== "admin") {
        setMessage("Tài khoản này không phải Quản lý");
        return;
      }
      setToken(data.token);
      setAccount({ email: "", password: "" });
      setMessage("");
    } catch (err) {
      setMessage(err.message);
    }
  };

  const addShowtime = async (e) => {
    e.preventDefault();
    try {
      await api("/showtimes", {
        method: "POST",
        token,
        body: {
          ...form,
          // input trả về "2027-01-01T19:00", backend cần "2027-01-01 19:00:00"
          start_time: form.start_time.replace("T", " ") + ":00",
          price: Number(form.price),
        },
      });
      setForm(emptyForm);
      setMessage("Đã thêm suất chiếu");
      loadShowtimes();
    } catch (err) {
      showError(err);
    }
  };

  const removeShowtime = async (id) => {
    if (!window.confirm("Xóa suất chiếu này?")) return;
    try {
      await api("/showtimes/" + id, { method: "DELETE", token });
      setMessage("Đã xóa suất chiếu");
      loadShowtimes();
    } catch (err) {
      showError(err);
    }
  };

  const change = (setter, value) => (e) =>
    setter({ ...value, [e.target.name]: e.target.value });

  if (!token) {
    return (
      <section className="showtime-admin">
        <h2>Đăng nhập Quản lý</h2>
        {message && <p className="notice">{message}</p>}
        <form onSubmit={login}>
          <input name="email" type="email" placeholder="Email" required
            value={account.email} onChange={change(setAccount, account)} />
          <input name="password" type="password" placeholder="Mật khẩu" required
            value={account.password} onChange={change(setAccount, account)} />
          <button type="submit">Đăng nhập</button>
        </form>
      </section>
    );
  }

  return (
    <section className="showtime-admin">
      <h2>Quản lý suất chiếu</h2>
      <button type="button" onClick={() => setToken("")}>Đăng xuất</button>
      {message && <p className="notice">{message}</p>}

      <form onSubmit={addShowtime}>
        <select name="movie_id" required value={form.movie_id}
          onChange={change(setForm, form)}>
          <option value="">Chọn phim</option>
          {movies.map((m) => (
            <option key={m.id} value={m.id}>{m.title}</option>
          ))}
        </select>
        <select name="room_id" required value={form.room_id}
          onChange={change(setForm, form)}>
          <option value="">Chọn phòng</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
        <input name="start_time" type="datetime-local" required
          value={form.start_time} onChange={change(setForm, form)} />
        <input name="price" type="number" min="1" step="1" required
          placeholder="Giá vé (đ)" value={form.price}
          onChange={change(setForm, form)} />
        <button type="submit">Thêm suất chiếu</button>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Phim</th><th>Phòng</th><th>Giờ chiếu</th><th>Giá vé</th><th></th></tr>
          </thead>
          <tbody>
            {showtimes.map((s) => (
              <tr key={s.id}>
                <td>{s.movie_title}</td>
                <td>{s.room_name}</td>
                <td>{new Date(s.start_time).toLocaleString("vi-VN")}</td>
                <td>{s.price.toLocaleString("vi-VN")} đ</td>
                <td>
                  <button type="button" onClick={() => removeShowtime(s.id)}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ShowtimeAdmin;
