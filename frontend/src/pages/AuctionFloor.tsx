import React, { useState, useEffect } from 'react';
import { 
  Gavel, 
  Users, 
  Zap, 
  TrendingUp, 
  History,
  Timer,
  ChevronUp,
  Award,
  Circle
} from 'lucide-react';
import './AuctionFloor.css';

const AuctionFloor: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(45);
  const [currentBid, setCurrentBid] = useState(850000);
  const [bidHistory, setBidHistory] = useState([
    { team: 'Mumbai Titans', amount: '$850k', time: '2s ago' },
    { team: 'Chennai Chargers', amount: '$800k', time: '12s ago' },
    { team: 'Bangalore Blasters', amount: '$750k', time: '25s ago' },
  ]);

  // Simulate countdown
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  // Handle dummy bid
  const placeBid = () => {
    const nextBid = currentBid + 50000;
    setCurrentBid(nextBid);
    setBidHistory(prev => [
      { team: 'User Team', amount: `$${(nextBid/1000).toFixed(0)}k`, time: 'Just now' },
      ...prev.slice(0, 4)
    ]);
    setTimeLeft(45); // Reset timer on bid
  };

  const teams = [
    { name: 'Mumbai Titans', budget: '$18.5M', players: 18, color: '#0369a1' },
    { name: 'Chennai Chargers', budget: '$12.2M', players: 21, color: '#eab308' },
    { name: 'Delhi Dynamos', budget: '$24.0M', players: 15, color: '#be123c' },
    { name: 'Kolkata Knights', budget: '$9.8M', players: 24, color: '#7c3aed' },
  ];

  return (
    <div className="auction-floor">
      <div className="floor-header">
        <div className="floor-title">
          <div className="live-pill">
            <Circle size={10} fill="var(--color-error)" stroke="none" />
            LIVE AUCTION
          </div>
          <h1>Premier Draft 2026</h1>
          <p className="subtitle">Round 4: Elite Batsmen Category</p>
        </div>
        <div className="auction-timer glass-panel">
          <Timer size={24} color={timeLeft < 10 ? 'var(--color-error)' : 'var(--color-primary)'} />
          <span className={`timer-val ${timeLeft < 10 ? 'pulse' : ''}`}>00:{timeLeft.toString().padStart(2, '0')}</span>
        </div>
      </div>

      <div className="floor-grid">
        <div className="player-spotlight glass-panel">
          <div className="spotlight-content">
            <div className="p-badge class-a">CLASS A</div>
            <div className="p-photo-placeholder">
              <Users size={80} style={{ opacity: 0.1 }} />
              <div className="p-stats-overlay">
                <div className="overlay-stat"><Zap size={14} /> 142.5 SR</div>
                <div className="overlay-stat"><TrendingUp size={14} /> 48.2 AVG</div>
              </div>
            </div>
            <div className="p-info">
              <h2>Aiden Smith</h2>
              <p>Opening Batsman • Right Handed</p>
            </div>
            <div className="base-price">
              <p>BASE PRICE</p>
              <h3>$500,000</h3>
            </div>
          </div>
        </div>

        <div className="bidding-control glass-panel">
          <div className="current-bid-display">
            <p>CURRENT HIGHEST BID</p>
            <h1 className="bid-amount">${(currentBid/1000).toFixed(0)},000</h1>
            <p className="bid-team">Mumbai Titans in the lead</p>
          </div>

          <div className="bid-actions">
            <div className="bid-increment">Next increment: $50,000</div>
            <button className="primary-btn bid-btn" onClick={placeBid}>
              <Gavel size={24} /> PLACE BID
            </button>
            <div className="action-row">
              <button className="secondary-btn">Set Auto-bid</button>
              <button className="secondary-btn">Request Evaluation</button>
            </div>
          </div>
        </div>

        <div className="bid-history glass-panel">
          <h3><History size={18} /> Bidding History</h3>
          <div className="history-list">
            {bidHistory.map((bid, i) => (
              <div key={i} className={`history-item ${i === 0 ? 'highlight' : ''}`}>
                <div className="h-info">
                  <p className="h-team">{bid.team}</p>
                  <p className="h-time">{bid.time}</p>
                </div>
                <div className="h-amount">{bid.amount}</div>
                {i === 0 && <ChevronUp size={16} color="var(--color-primary)" />}
              </div>
            ))}
          </div>
        </div>

        <div className="team-budgets glass-panel">
          <h3><Award size={18} /> Team Budgets</h3>
          <div className="team-list">
            {teams.map(team => (
              <div key={team.name} className="team-budget-item">
                <div className="team-id">
                  <div className="team-dot" style={{ backgroundColor: team.color }}></div>
                  <div className="team-details">
                    <p className="t-name">{team.name}</p>
                    <p className="t-meta">{team.players} Squad Size</p>
                  </div>
                </div>
                <div className="t-budget">{team.budget}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionFloor;
