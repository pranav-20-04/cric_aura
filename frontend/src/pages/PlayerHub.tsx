import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  MoreHorizontal,
  Mail,
  Phone,
  Calendar
} from 'lucide-react';
import RegisterPlayerModal from '../components/players/RegisterPlayerModal';
import { api } from '../services/api';
import './PlayerHub.css';

const PlayerHub: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlayers = async () => {
    try {
      setLoading(true);
      const result = await api.get('/players');
      setPlayers(result.data.players || []);
      setError(null);
    } catch (err: any) {
      setError('Failed to fetch players');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, []);

  return (
    <div className="player-hub">
      <div className="hub-header">
        <div className="hub-title">
          <h1>Player Hub</h1>
          <p className="subtitle">Manage over {players.length}+ registered athletes and scouting prospects.</p>
        </div>
        <button 
          className="primary-btn flex-center gap-2"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus size={20} /> Register New Player
        </button>
      </div>

      <div className="hub-controls glass-panel">
        <div className="search-box">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Search by name, email, or type..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-actions">
          <button className="secondary-btn flex-center gap-2">
            <Filter size={18} /> Filters
          </button>
          <select className="sort-select">
            <option>Recently Registered</option>
            <option>Highest Score</option>
            <option>Class (A-Z)</option>
          </select>
        </div>
      </div>

      <div className="player-grid">
        {loading ? (
          <div className="flex-center full-width" style={{ padding: 'var(--space-20)' }}>
            <div className="loader"></div>
            <p style={{ marginLeft: 'var(--space-4)', color: 'var(--color-text-muted)' }}>Loading live roster...</p>
          </div>
        ) : error ? (
          <div className="flex-center full-width glass-panel" style={{ padding: 'var(--space-12)' }}>
            <p style={{ color: 'var(--color-danger)' }}>{error}</p>
            <button className="secondary-btn" onClick={fetchPlayers} style={{ marginTop: 'var(--space-4)' }}>Retry</button>
          </div>
        ) : players.length === 0 ? (
          <div className="flex-center full-width glass-panel" style={{ padding: 'var(--space-12)' }}>
            <p style={{ color: 'var(--color-text-muted)' }}>No players registered yet.</p>
          </div>
        ) : (
          players.map(player => (
            <div key={player.id || player._id} className="player-card glass-card">
              <div className="card-header">
                <span className={`badge-class-${(player.class || 'u').toLowerCase()}`}>
                  {player.class || 'Unclassified'}
                </span>
                <button className="icon-btn"><MoreHorizontal size={18} /></button>
              </div>
              
              <div className="player-main">
                <div className="player-avatar-large">
                  {player.fullName.charAt(0)}
                </div>
                <div className="player-info-basic">
                  <h3>{player.fullName}</h3>
                  <p>{player.playerType}</p>
                </div>
              </div>

              <div className="performance-meter">
                <div className="meter-label">
                  <span>Performance Score</span>
                  <span className="score-value">{player.score || 0}%</span>
                </div>
                <div className="meter-track">
                  <div className="meter-fill" style={{ width: `${player.score || 0}%` }}></div>
                </div>
              </div>

              <div className="player-details">
                <div className="detail-item">
                  <Calendar size={14} /> <span>{player.dateOfBirth ? (new Date().getFullYear() - new Date(player.dateOfBirth).getFullYear()) : 'N/A'} Years Old</span>
                </div>
                {player.contactEmail && (
                  <div className="detail-item">
                    <Mail size={14} /> <span>{player.contactEmail}</span>
                  </div>
                )}
                {player.contactPhone && (
                  <div className="detail-item">
                    <Phone size={14} /> <span>{player.contactPhone}</span>
                  </div>
                )}
              </div>

              <div className="card-footer">
                <button className="secondary-btn full-width">View Full Profile</button>
              </div>
            </div>
          ))
        )}
      </div>

      <RegisterPlayerModal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          fetchPlayers(); // Refresh list after modal closes
        }} 
      />
    </div>
  );
};

export default PlayerHub;
