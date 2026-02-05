import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Lock, User, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (isLogin) {
        await login(formData.phoneNumber, formData.password);
      } else {
        await signup(formData);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass-panel">
        <div className="auth-header">
          <div className="auth-icon-wrapper">
            <ShieldCheck size={32} className="accent-color" />
          </div>
          <h1>{isLogin ? 'Welcome Back' : 'Join the League'}</h1>
          <p>{isLogin ? 'Access your scouting dashboard' : 'Create your athlete account to get started'}</p>
        </div>

        {error && <div className="auth-error-message fade-in">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="input-group">
              <label>Full Name</label>
              <div className="input-wrapper">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  name="fullName"
                  placeholder="Athlete Name"
                  required
                  value={formData.fullName}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          )}

          <div className="input-group">
            <label>Phone Number</label>
            <div className="input-wrapper">
              <Phone size={18} className="input-icon" />
              <input
                type="tel"
                name="phoneNumber"
                placeholder="10-digit mobile number"
                required
                value={formData.phoneNumber}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="input-wrapper">
              <Lock size={18} className="input-icon" />
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                required
                value={formData.password}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <button type="submit" className="auth-submit-btn primary-btn" disabled={isLoading}>
            {isLoading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button 
              type="button" 
              className="auth-toggle-btn" 
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </div>
      </div>

      <div className="auth-branding">
        <div className="branding-content">
          <span className="badge">Next-Gen Scouting</span>
          <h2>Digital Quantification for the Modern Athlete</h2>
          <div className="branding-stats">
            <div className="brand-stat">
              <span className="stat-val">Live</span>
              <span className="stat-label">Auctions</span>
            </div>
            <div className="brand-stat">
              <span className="stat-val">AI</span>
              <span className="stat-label">Grading</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
