import React from 'react';
import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar({ title, onMenuClick }) {
  const { user } = useAuth();

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Toggle navigation menu"
        >
          <Menu size={18} />
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>

      <div className="topbar-user">
        <span className={`badge ${user?.role === 'ADMIN' ? 'badge-lavender' : 'badge-mint'}`}>
          {user?.role === 'ADMIN' ? 'Administrator' : 'Demo Simulation'}
        </span>
        <div style={{ textAlign: 'right', display: 'none' }} className="user-meta-desktop">
          <div style={{ fontSize: 13.5, fontWeight: 500 }}>{user?.fullName}</div>
        </div>
        <div className="user-avatar" title={user?.fullName}>
          {initials}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
