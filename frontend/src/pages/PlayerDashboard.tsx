import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Activity, 
  DollarSign, 
  PlayCircle, 
  Calendar, 
  UserPlus, 
  LogOut,
  ChevronRight,
  Trophy,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import RegisterPlayerModal from '../components/players/RegisterPlayerModal';
import './PlayerDashboard.css';

interface DashboardStats {
  totalPlayersRegistered: number;
  trialsConducted: number;
  auctionRevenue: number;
  activeAuctions: number;
  upcomingEvents: Array<{
    id: string;
    name: string;
    date: string;
  }>;
}

const PlayerDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/players/dashboard-stats');
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch dashboard stats', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) {
    return <div className="loading-screen">Loading Player Ecosystem...</div>;
  }

  return (
    <div className="dashboard-wrapper">
      <header className="dashboard-header">
        <div className="user-profile-brief">
          <div className="avatar">{user?.fullName?.charAt(0)}</div>
          <div className="user-meta">
            <h1>Welcome, {user?.fullName}</h1>
            <span className="player-id-badge">Player ID: {user?.id.slice(-6).toUpperCase()}</span>
          </div>
        </div>
        <button className="logout-btn icon-btn" onClick={logout} title="Logout">
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </header>

      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon-bg"><Users size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Total Registered</span>
            <span className="stat-value">{stats?.totalPlayersRegistered || 0}</span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon-bg"><Activity size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Trials Conducted</span>
            <span className="stat-value">{stats?.trialsConducted || 0}</span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon-bg"><DollarSign size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Auction Revenue</span>
            <span className="stat-value">${(stats?.auctionRevenue || 0).toLocaleString()}</span>
          </div>
        </div>
        <div className="stat-card glass-panel">
          <div className="stat-icon-bg"><PlayCircle size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Active Auctions</span>
            <span className="stat-value">{stats?.activeAuctions || 0}</span>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="main-actions section-panel glass-panel">
          <h3>Quick Actions</h3>
          <div className="action-buttons">
            <button 
              className="action-card primary"
              onClick={() => setIsRegisterModalOpen(true)}
            >
              <div className="action-icon"><UserPlus size={32} /></div>
              <div className="action-text">
                <h4>Register Athlete Profile</h4>
                <p>Complete your personal details for manual scouting</p>
              </div>
              <ChevronRight size={20} />
            </button>
            <div className="action-card info">
              <div className="action-icon"><Info size={32} /></div>
              <div className="action-text">
                <h4>System Documentation</h4>
                <p>Learn about our AI grading system and auction rules</p>
              </div>
              <ChevronRight size={20} />
            </div>
          </div>
        </div>

        <div className="upcoming-list section-panel glass-panel">
          <div className="section-header">
            <h3>Upcoming Events</h3>
            <Trophy size={20} className="accent-color" />
          </div>
          <div className="events-container">
            {stats && stats.upcomingEvents.length > 0 ? (
              stats.upcomingEvents.map((event) => (
                <div key={event.id} className="event-item">
                  <div className="event-date">
                    <Calendar size={16} />
                    <span>{new Date(event.date).toLocaleDateString()}</span>
                  </div>
                  <div className="event-info">
                    <h4>{event.name}</h4>
                    <span className="event-status">Pending Listing</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="no-events text-muted">No upcoming auctions scheduled.</p>
            )}
          </div>
        </div>
      </div>

      <RegisterPlayerModal 
        isOpen={isRegisterModalOpen} 
        onClose={() => setIsRegisterModalOpen(false)} 
      />
    </div>
  );
};

export default PlayerDashboard;
