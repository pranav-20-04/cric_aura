import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Target, 
  Gavel, 
  BrainCircuit, 
  Settings, 
  LogOut,
  Trophy
} from 'lucide-react';
import './Sidebar.css';

const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar glass-panel">
      <div className="logo-container">
        <div className="logo-icon">
          <Trophy size={24} color="var(--color-primary)" />
        </div>
        <h2 className="logo-text">CRIC<span>PRO</span></h2>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/players" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Users size={20} />
          <span>Player Hub</span>
        </NavLink>
        <NavLink to="/trials" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Target size={20} />
          <span>Trial Portal</span>
        </NavLink>
        <NavLink to="/ai-hub" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <BrainCircuit size={20} />
          <span>AI Insights</span>
        </NavLink>
        <NavLink to="/auction" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Gavel size={20} />
          <span>Live Auction</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="nav-item">
          <Settings size={20} />
          <span>Settings</span>
        </div>
        <div className="nav-item logout">
          <LogOut size={20} />
          <span>Logout</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
