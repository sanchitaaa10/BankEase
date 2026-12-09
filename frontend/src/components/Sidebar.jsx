import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  SendHorizontal,
  ArrowLeftRight,
  UserCircle,
  Users,
  ShieldCheck,
  LogOut,
  Landmark,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'ADMIN';

  const customerLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/account', label: 'My Account', icon: Wallet },
    { to: '/transfer', label: 'Fund Transfer', icon: SendHorizontal },
    { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
    { to: '/profile', label: 'Profile', icon: UserCircle },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck, end: true },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/transactions', label: 'Transactions', icon: ArrowLeftRight },
  ];

  const links = isAdmin ? adminLinks : customerLinks;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${open ? 'open' : ''}`}
        onClick={onClose}
      />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">
            <div className="brand-icon">
              <Landmark size={18} />
            </div>
            <span>BankEase</span>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-link"
            onClick={handleLogout}
            data-testid="logout-button"
          >
            <LogOut size={18} strokeWidth={1.8} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
