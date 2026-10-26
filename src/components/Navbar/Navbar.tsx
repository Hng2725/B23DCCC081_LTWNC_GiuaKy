import React from 'react';
import './Navbar.css';
import { Link, useLocation } from 'react-router-dom';
import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import { useTheme } from '../../hooks/useTheme';
import { useAppSelector } from '../../hooks/useAppStore';

const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const borrowedCount = useAppSelector((s) => s.books.borrowedBooks.length);

  return (
    <nav className="navbar">
      <div className="navbar__brand">
        <img src="/logo.jpg" alt="Mini Library logo" className="navbar__logo" />
        <span className="navbar__title">Mini Library</span>
      </div>

      <div className="navbar__links">
        <Link to="/" className={`navbar__link ${location.pathname === '/' ? 'navbar__link--active' : ''}`}>
          Thư viện
        </Link>
        <Link to="/stats" className={`navbar__link ${location.pathname === '/stats' ? 'navbar__link--active' : ''}`}>
          Thống kê
          {borrowedCount > 0 && (
            <span className="navbar__badge">{borrowedCount}</span>
          )}
        </Link>
      </div>

      <button
        className="navbar__theme-btn"
        onClick={toggleTheme}
        aria-label={`Chuyển sang chế độ ${theme === 'light' ? 'tối' : 'sáng'}`}
        title={`Chế độ ${theme === 'light' ? 'tối' : 'sáng'}`}
        id="theme-toggle-btn"
      >
        {theme === 'light' ? <MoonOutlined /> : <SunOutlined />}
      </button>
    </nav>
  );
};

export default Navbar;
