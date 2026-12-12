import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import MovieList from './pages/MovieList.jsx';
import RoomList from './pages/RoomList.jsx';
import ShowtimeAdmin from './pages/ShowtimeAdmin.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import BookTicket from './pages/BookTicket.jsx';
import MyTickets from './pages/MyTickets.jsx';
import AdminBookings from './pages/AdminBookings.jsx';
import AILab from './pages/AILab.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<MovieList />} />
        <Route path="/ai" element={<AILab />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/book" element={<BookTicket />} />
        <Route path="/my-tickets" element={<ProtectedRoute><MyTickets /></ProtectedRoute>} />
        <Route path="/admin/showtimes" element={<ProtectedRoute roles={['admin']}><ShowtimeAdmin /></ProtectedRoute>} />
        <Route path="/admin/bookings" element={<ProtectedRoute roles={['admin']}><AdminBookings /></ProtectedRoute>} />
        <Route path="/admin/rooms" element={<ProtectedRoute roles={['admin']}><RoomList /></ProtectedRoute>} />
      </Route>
    </Routes>
  );
}
