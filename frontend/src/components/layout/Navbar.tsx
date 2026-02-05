import { Bell, Search, User as UserIcon, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="navbar glass-panel">
      <div className="search-bar">
        <Search size={18} color="var(--color-text-muted)" />
        <input type="text" placeholder="Search players, auctions, or metrics..." />
      </div>

      <div className="nav-actions">
        {user ? (
          <>
            <div className="icon-badge">
              <Bell size={20} />
              <span className="badge">3</span>
            </div>
            
            <div className="user-profile">
              <div className="user-info">
                <p className="user-name">{user.fullName}</p>
                <p className="user-role">{user.role}</p>
              </div>
              <div className="avatar">
                <UserIcon size={20} />
              </div>
            </div>
            
            <button className="nav-logout-btn" onClick={logout} title="Logout">
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <Link to="/login" className="login-link primary-btn">Login / Sign Up</Link>
        )}
      </div>
    </header>
  );
};

export default Navbar;
