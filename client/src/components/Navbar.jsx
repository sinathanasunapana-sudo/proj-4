import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  FiChevronDown,
  FiEdit3,
  FiFileText,
  FiLogOut,
  FiMenu,
  FiSearch,
  FiUser,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from './Avatar';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setMobileOpen(false);
    if (q) {
      navigate(`/search?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/search');
    }
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    await logout();
    showToast('You have been signed out.', 'default');
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Left: Brand Logo */}
        <Link
          to="/"
          className="brand-logo"
          onClick={() => setMobileOpen(false)}
        >
          <span className="brand-mark" aria-hidden="true">B</span>
          <span>BLOGSPACE</span>
        </Link>

        {/* Center: Primary Navigation */}
        <nav className="navbar-center" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/explore" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Explore
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            About
          </NavLink>
        </nav>

        {/* Right: Search & Auth / Profile Actions */}
        <div className="navbar-right">
          <form className="nav-search-form" onSubmit={handleSearchSubmit} role="search">
            <input
              type="text"
              className="nav-search-input"
              placeholder="Search stories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search stories"
            />
            <button type="submit" className="nav-search-btn" aria-label="Submit search">
              <FiSearch size={16} />
            </button>
          </form>

          {isAuthenticated ? (
            <div className="nav-user-actions">
              <Link to="/create" className="btn btn-accent btn-sm">
                <FiEdit3 size={15} aria-hidden="true" /> Create Blog
              </Link>
              <Link to="/my-blogs" className="nav-link">
                My Blogs
              </Link>

              <div className="user-dropdown-wrap" ref={dropdownRef}>
                <button
                  type="button"
                  className="user-pill-btn"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                >
                  <Avatar
                    src={user.profileImage}
                    name={user.fullName || user.username}
                    size="sm"
                  />
                  <span>@{user.username}</span>
                  <FiChevronDown size={14} aria-hidden="true" />
                </button>

                {dropdownOpen && (
                  <div className="user-dropdown-menu" role="menu">
                    <div className="dropdown-header">
                      <div className="dropdown-name">{user.fullName}</div>
                      <div className="dropdown-handle">@{user.username}</div>
                    </div>
                    <Link
                      to="/profile"
                      className="dropdown-item"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <FiUser size={15} /> Profile
                    </Link>
                    <Link
                      to="/my-blogs"
                      className="dropdown-item"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <FiFileText size={15} /> My Blogs
                    </Link>
                    <Link
                      to="/create"
                      className="dropdown-item"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <FiEdit3 size={15} /> Create Blog
                    </Link>
                    <button
                      type="button"
                      className="dropdown-item dropdown-item-danger"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      <FiLogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="nav-user-actions">
              <Link to="/login" className="btn btn-ghost btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <form className="nav-search-form" style={{ width: '100%' }} onSubmit={handleSearchSubmit}>
          <input
            type="text"
            className="nav-search-input"
            placeholder="Search blogs, topics, authors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search blogs"
          />
          <button type="submit" className="nav-search-btn" aria-label="Search">
            <FiSearch size={16} />
          </button>
        </form>

        <nav className="mobile-nav-list" aria-label="Mobile navigation">
          <NavLink to="/" end className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/explore" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
            Explore
          </NavLink>
          <NavLink to="/about" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
            About
          </NavLink>

          {isAuthenticated ? (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  marginTop: 6,
                  borderTop: '1px solid var(--border-light)',
                }}
              >
                <Avatar src={user.profileImage} name={user.fullName || user.username} size="sm" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user.fullName}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>@{user.username}</div>
                </div>
              </div>
              <Link to="/create" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
                <FiEdit3 size={16} /> Create Blog
              </Link>
              <Link to="/my-blogs" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
                <FiFileText size={16} /> My Blogs
              </Link>
              <Link to="/profile" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
                <FiUser size={16} /> Profile
              </Link>
              <button
                type="button"
                className="mobile-nav-link"
                style={{ color: 'var(--danger)' }}
                onClick={handleLogout}
              >
                <FiLogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
              <Link
                to="/login"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
