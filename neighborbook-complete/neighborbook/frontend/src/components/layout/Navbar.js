import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useState } from 'react';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          <span className="navbar__logo">N</span>
          <span className="navbar__name">NeighborBook</span>
        </Link>

        <div className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
          <Link to="/services" onClick={() => setMenuOpen(false)}>Browse</Link>
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <Link to="/bookings" onClick={() => setMenuOpen(false)}>Bookings</Link>
              {user.role === 'provider' && <Link to="/services/new" onClick={() => setMenuOpen(false)}>+ List service</Link>}
              <Link to="/profile" onClick={() => setMenuOpen(false)}>Profile</Link>
              <button className="btn btn--ghost btn--sm" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="btn btn--primary btn--sm">Sign up</Link>
            </>
          )}
          <button className="theme-toggle" onClick={toggle} title="Toggle theme" aria-label="Toggle dark mode">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>

        <button className="navbar__hamburger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
          <span /><span /><span />
        </button>
      </div>
    </nav>
  );
}
