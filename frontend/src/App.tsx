import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import PlayerHub from './pages/PlayerHub';
import TrialPortal from './pages/TrialPortal';
import AIHub from './pages/AIHub';
import AuctionFloor from './pages/AuctionFloor';

import { AuthProvider } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import PlayerDashboard from './pages/PlayerDashboard';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/signup" element={<AuthPage />} />
            <Route path="/dashboard" element={<PlayerDashboard />} />
            <Route path="/players" element={<PlayerHub />} />
            <Route path="/trials" element={<TrialPortal />} />
            <Route path="/ai-hub" element={<AIHub />} />
            <Route path="/auction" element={<AuctionFloor />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
};

export default App;
