import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Hotels from './pages/Hotels';
import HotelDetail from './pages/HotelDetail';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Requests from './pages/Requests';
import ManageHotels from './pages/enterprise/ManageHotels';
import HotelForm from './pages/enterprise/HotelForm';
import ManageBookings from './pages/enterprise/ManageBookings';
import AdminUsers from './pages/admin/AdminUsers';
import AdminHotels from './pages/admin/AdminHotels';
import AdminNotifications from './pages/admin/AdminNotifications';
import './styles/global.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Navigate to="/hotels" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/hotels" element={<Hotels />} />
            <Route path="/hotel/:id" element={<HotelDetail />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <Notifications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests"
              element={
                <ProtectedRoute>
                  <Requests />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manage-hotels"
              element={
                <ProtectedRoute requiredRole="enterprise">
                  <ManageHotels />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manage-hotels/new"
              element={
                <ProtectedRoute requiredRole="enterprise">
                  <HotelForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manage-hotels/edit/:id"
              element={
                <ProtectedRoute requiredRole="enterprise">
                  <HotelForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manage-bookings"
              element={
                <ProtectedRoute requiredRole="enterprise">
                  <ManageBookings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/hotels"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminHotels />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/notifications"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminNotifications />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

