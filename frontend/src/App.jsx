import { useState, useEffect } from "react";
import { API_URL } from "./config";
import "./App.css";

function App() {
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(API_URL + "/movies")
      .then((res) => {
        if (!res.ok) throw new Error("Lỗi từ server");
        return res.json();
      })
      .then((data) => setMovies(data))
      .catch(() =>
        setError("Không tải được dữ liệu. Kiểm tra backend đã chạy chưa.")
      );
  }, []);

  return (
    <div className="website">
      <header>
        <h2>MOVIE</h2>
      </header>

      <main>
        <h2>Danh sách phim</h2>
        {error && <p className="error">{error}</p>}

        <div className="movie-list">
          {movies.map((m) => (
            <div className="movie-card" key={m.id}>
              <img src={"/" + m.poster} alt={m.title} />
              <div className="movie-info">
                <h3>{m.title}</h3>
                <p>
                  {m.genre} · {m.duration} phút
                </p>
                <span className="badge">
                  {m.status === "now_showing" ? "Đang chiếu" : "Sắp chiếu"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </main>

      <footer>MOVIE - Website mua vé trực tuyến</footer>
    </div>
  );
}

export default App;