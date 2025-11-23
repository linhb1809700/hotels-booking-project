import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { logoutUser } from '../firebase/auth';
import './Navbar.css';

const Navbar = () => {
  const { user, userData } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logoutUser();
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const getRoleLinks = () => {
    if (!userData) return [];

    const links = [];

    // Add "Request" link for all authenticated users
    links.push({ path: '/requests', label: 'Request' });

    if (userData.role === 'enterprise') {
      links.push(
        { path: '/manage-hotels', label: 'Manage Hotels' },
        { path: '/manage-bookings', label: 'Manage Bookings' }
      );
    }

    if (userData.role === 'admin') {
      links.push(
        { path: '/admin/users', label: 'Users' },
        { path: '/admin/hotels', label: 'Hotels' },
        { path: '/admin/notifications', label: 'Notifications' }
      );
    }

    return links;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Hotel Booking
        </Link>

        <div className="navbar-menu">
          <Link to="/hotels" className="navbar-link">
            Hotels
          </Link>

          {user ? (
            <>
              <Link to="/notifications" className="navbar-link">
                Notifications
              </Link>
              <Link to="/profile" className="navbar-link">
                Profile
              </Link>

              <div className="navbar-dropdown">
                <button
                  className="navbar-account-btn"
                  onClick={() => setMenuOpen(!menuOpen)}
                >
                  {userData?.avatarUrl ? (
                    <img
                      src={userData.avatarUrl}
                      alt={userData.name}
                      className="navbar-avatar"
                    />
                  ) : (
                    <div className="navbar-avatar-placeholder">
                      {userData?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  <span className="navbar-account-name">
                    {userData?.name || 'Account'}
                  </span>
                  <span className="navbar-dropdown-arrow">▼</span>
                </button>

                {menuOpen && (
                  <div className="navbar-dropdown-menu">
                    <div className="navbar-dropdown-header">
                      <div className="navbar-dropdown-role">
                        Role: {userData?.role || 'user'}
                      </div>
                    </div>
                    {getRoleLinks().map((link) => (
                      <Link
                        key={link.path}
                        to={link.path}
                        className="navbar-dropdown-item"
                        onClick={() => setMenuOpen(false)}
                      >
                        {link.label}
                      </Link>
                    ))}
                    <div className="navbar-dropdown-divider"></div>
                    <button
                      className="navbar-dropdown-item navbar-dropdown-item-danger"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

