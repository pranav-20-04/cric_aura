import React, { useState } from 'react';
import { 
  Target, 
  Play, 
  User, 
  Activity, 
  ClipboardCheck,
  Zap,
  Clock
} from 'lucide-react';
import './TrialPortal.css';

const TrialPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'batting' | 'bowling' | 'fielding'>('batting');

  const activeSessions = [
    { id: '1', player: 'Aiden Smith', location: 'Section A - Pitch 2', duration: '24m', intensity: 'High' },
    { id: '2', player: 'Liam Johnson', location: 'Section B - Nets', duration: '12m', intensity: 'Moderate' },
  ];

  return (
    <div className="trial-portal">
      <div className="portal-header">
        <div className="portal-title">
          <h1>Live Trial Portal</h1>
          <p className="subtitle">Real-time data capture for active scouting sessions.</p>
        </div>
        <div className="portal-actions">
          <button className="secondary-btn flex-center gap-2">
            <Clock size={18} /> View History
          </button>
          <button className="primary-btn flex-center gap-2">
            <Play size={18} /> Start New Session
          </button>
        </div>
      </div>

      <div className="portal-grid">
        <div className="active-sessions-panel glass-panel">
          <div className="section-header">
            <h3>Active Sessions</h3>
            <span className="live-indicator">LIVE</span>
          </div>
          <div className="session-list">
            {activeSessions.map(session => (
              <div key={session.id} className="session-card glass-card">
                <div className="session-user">
                  <div className="avatar">
                    <User size={20} />
                  </div>
                  <div className="session-info">
                    <p className="session-player">{session.player}</p>
                    <p className="session-location">{session.location}</p>
                  </div>
                </div>
                <div className="session-stats">
                  <div className="stat">
                    <Activity size={12} /> {session.intensity}
                  </div>
                  <div className="stat">
                    <Clock size={12} /> {session.duration}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="entry-panel glass-panel">
          <div className="entry-tabs">
            <button 
              className={`tab-item ${activeTab === 'batting' ? 'active' : ''}`}
              onClick={() => setActiveTab('batting')}
            >
              <Zap size={18} /> Batting
            </button>
            <button 
              className={`tab-item ${activeTab === 'bowling' ? 'active' : ''}`}
              onClick={() => setActiveTab('bowling')}
            >
              <Target size={18} /> Bowling
            </button>
            <button 
              className={`tab-item ${activeTab === 'fielding' ? 'active' : ''}`}
              onClick={() => setActiveTab('fielding')}
            >
              <ClipboardCheck size={18} /> Fielding
            </button>
          </div>

          <div className="entry-form">
            <div className="form-group-row">
              <div className="form-group">
                <label>Selected Player</label>
                <select className="premium-input">
                  <option>Select an active athlete...</option>
                  <option>Aiden Smith</option>
                  <option>Liam Johnson</option>
                </select>
              </div>
              <div className="form-group">
                <label>Scout ID</label>
                <input type="text" className="premium-input" value="SCOUT_082" disabled />
              </div>
            </div>

            {activeTab === 'batting' && (
              <div className="metrics-entry animate-fade-in">
                <div className="metrics-grid">
                  <div className="form-group">
                    <label>Runs Scored</label>
                    <input type="number" className="premium-input" placeholder="0" />
                  </div>
                  <div className="form-group">
                    <label>Balls Faced</label>
                    <input type="number" className="premium-input" placeholder="0" />
                  </div>
                  <div className="form-group">
                    <label>Fours</label>
                    <input type="number" className="premium-input" placeholder="0" />
                  </div>
                  <div className="form-group">
                    <label>Sixes</label>
                    <input type="number" className="premium-input" placeholder="0" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Technical Rating (1-10)</label>
                  <input type="range" min="1" max="10" className="premium-range" />
                </div>
              </div>
            )}

            {activeTab === 'bowling' && (
              <div className="metrics-entry animate-fade-in">
                <div className="metrics-grid">
                  <div className="form-group">
                    <label>Deliveries</label>
                    <input type="number" className="premium-input" placeholder="0" />
                  </div>
                  <div className="form-group">
                    <label>Wickets</label>
                    <input type="number" className="premium-input" placeholder="0" />
                  </div>
                  <div className="form-group">
                    <label>Avg. Speed (km/h)</label>
                    <input type="number" className="premium-input" placeholder="0" />
                  </div>
                  <div className="form-group">
                    <label>Accuracy (%)</label>
                    <input type="number" className="premium-input" placeholder="0" />
                  </div>
                </div>
              </div>
            )}

            <div className="form-footer">
              <button className="primary-btn full-width">Submit Trial Record</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrialPortal;
