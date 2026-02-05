import React from 'react';
import { 
  Users, 
  Target, 
  TrendingUp, 
  Calendar,
  ChevronRight
} from 'lucide-react';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  // Dummy data for production-level look
  const stats = [
    { title: 'Total Players', value: '1,280', icon: <Users />, color: 'var(--color-secondary)' },
    { title: 'Trials Conducted', value: '3,450', icon: <Target />, color: 'var(--color-primary)' },
    { title: 'Auction Revenue', value: '$84.2M', icon: <TrendingUp />, color: 'var(--color-accent)' },
    { title: 'Active Auctions', value: '12', icon: <Calendar />, color: 'var(--color-error)' },
  ];

  const upcomingAuctions = [
    { id: 1, name: 'T20 Premier Draft', date: 'Oct 15, 2026', players: 450, pool: '$25M' },
    { id: 2, name: 'Regional Scouting Auction', date: 'Oct 22, 2026', players: 120, pool: '$5M' },
    { id: 3, name: 'Legends Invitation', date: 'Nov 02, 2026', players: 40, pool: '$12M' },
  ];

  const recentPlayers = [
    { id: '1', name: 'James Anderson', type: 'Bowler', class: 'A', score: 92, status: 'scouted' },
    { id: '2', name: 'Virat Singh', type: 'Batsman', class: 'B', score: 78, status: 'trial' },
    { id: '3', name: 'Ben Stokes', type: 'All-rounder', class: 'A', score: 95, status: 'scouted' },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Global Overview</h1>
          <p className="subtitle">Welcome back, Admin. Here's what's happening today.</p>
        </div>
        <button className="primary-btn">Generate Report</button>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="glass-card stat-card">
            <div className="stat-icon" style={{ backgroundColor: `rgba(${stat.color}, 0.1)`, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-info">
              <p className="stat-label">{stat.title}</p>
              <h3 className="stat-value">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="dashboard-section glass-panel">
          <div className="section-header">
            <h3>Upcoming Auctions</h3>
            <button className="text-btn">View All <ChevronRight size={16} /></button>
          </div>
          <div className="auction-list">
            {upcomingAuctions.map(auction => (
              <div key={auction.id} className="auction-item">
                <div className="auction-info">
                  <p className="auction-name">{auction.name}</p>
                  <p className="auction-meta">{auction.date} • {auction.players} Players</p>
                </div>
                <p className="auction-pool">{auction.pool}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-section glass-panel">
          <div className="section-header">
            <h3>Recent Player Evaluations</h3>
            <button className="text-btn">View Hub <ChevronRight size={16} /></button>
          </div>
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Player</th>
                <th>Type</th>
                <th>Class</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              {recentPlayers.map(player => (
                <tr key={player.id}>
                  <td>{player.name}</td>
                  <td>{player.type}</td>
                  <td><span className={`badge-class-${player.class.toLowerCase()}`}>{player.class}</span></td>
                  <td>
                    <div className="progress-bar-container">
                      <div className="progress-bar" style={{ width: `${player.score}%` }}></div>
                      <span>{player.score}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
