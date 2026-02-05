import React, { useState } from 'react';
import { 
  BrainCircuit, 
  Info, 
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Award
} from 'lucide-react';
import './AIHub.css';

const AIHub: React.FC = () => {
  const [selectedPlayer, setSelectedPlayer] = useState('1');

  // Dummy data for AI Hub
  const suggestions = [
    { 
      id: '1', 
      playerName: 'Aiden Smith', 
      suggestedClass: 'A', 
      confidence: 94, 
      metrics: { batAvg: 45.2, strikeRate: 138, consistency: 88, potential: 95 },
      reasoning: 'Exceptional strike rate combined with high technical rating in power-hitting scenarios.'
    },
    { 
      id: '2', 
      playerName: 'Liam Johnson', 
      suggestedClass: 'B', 
      confidence: 76, 
      metrics: { ecoRate: 6.8, wickets: 14, dotBallPct: 42, potential: 82 },
      reasoning: 'Solid consistency in death overs, but requires improvement in early wicket-taking ability.'
    }
  ];

  const active = suggestions.find(s => s.id === selectedPlayer) || suggestions[0];

  return (
    <div className="ai-hub">
      <div className="hub-header">
        <div className="hub-title">
          <h1>AI Classification Hub</h1>
          <p className="subtitle">Machine learning driven insights for talent grading and auction valuation.</p>
        </div>
        <div className="status-badge glass-panel">
          <BrainCircuit size={18} color="var(--color-primary)" />
          <span>ML Model v2.4 Active</span>
        </div>
      </div>

      <div className="hub-grid">
        <div className="player-selector-panel glass-panel">
          <h3>Pending Classifications</h3>
          <div className="pending-list">
            {suggestions.map(s => (
              <div 
                key={s.id} 
                className={`pending-item ${selectedPlayer === s.id ? 'active' : ''}`}
                onClick={() => setSelectedPlayer(s.id)}
              >
                <div className="pending-info">
                  <p className="p-name">{s.playerName}</p>
                  <p className="p-meta">Confidence: {s.confidence}%</p>
                </div>
                <div className={`class-indicator class-${s.suggestedClass.toLowerCase()}`}>
                  {s.suggestedClass}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="analysis-panel">
          <div className="analysis-main glass-panel">
            <div className="analysis-header">
              <div className="p-profile">
                <div className="p-avatar">{active.playerName.charAt(0)}</div>
                <div>
                  <h2>{active.playerName}</h2>
                  <p className="subtitle">Derived Performance Analysis</p>
                </div>
              </div>
              <div className="ml-verdict">
                <p className="label">ML SUGGESTION</p>
                <h2 className={`class-${active.suggestedClass.toLowerCase()}`}>CLASS {active.suggestedClass}</h2>
              </div>
            </div>

            <div className="metrics-visualization">
              <h3>Core Metric Performance</h3>
              <div className="radar-placeholder glass-card">
                <TrendingUp size={48} color="var(--color-primary)" style={{ opacity: 0.2 }} />
                <div className="metrics-stats">
                  {Object.entries(active.metrics).map(([key, val]) => (
                    <div key={key} className="stat-box">
                      <p className="stat-label">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                      <p className="stat-val">{val}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="ai-reasoning glass-card">
              <div className="reasoning-title">
                <Info size={16} color="var(--color-secondary)" />
                <h4>Automated Reasoning</h4>
              </div>
              <p>{active.reasoning}</p>
            </div>

            <div className="action-footer">
              <div className="override-notice">
                <AlertTriangle size={16} color="var(--color-accent)" />
                <span>Manual override requires detailed justification.</span>
              </div>
              <div className="action-btns">
                <button className="secondary-btn">Request Manual Review</button>
                <button className="primary-btn flex-center gap-2">
                  <CheckCircle2 size={18} /> Confirm Class {active.suggestedClass}
                </button>
              </div>
            </div>
          </div>

          <div className="market-valuation glass-panel">
            <div className="section-header">
              <h3><Award size={20} color="var(--color-accent)" /> Estimated Market Value</h3>
            </div>
            <div className="valuation-content">
              <div className="valuation-main">
                <h1 className="valuation-price">$1.2M - $1.8M</h1>
                <p className="subtitle">Based on Class {active.suggestedClass} trends & historical data</p>
              </div>
              <div className="valuation-factors">
                <p>• High Demand for {active.playerName.split(' ')[1]}</p>
                <p>• Scarcity in Class {active.suggestedClass} pool</p>
                <p>• High Potential Score (95+)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIHub;
