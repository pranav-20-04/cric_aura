import React, { useState } from 'react';
import { X, User, Calendar, Mail, Phone, Shield, Target, Zap } from 'lucide-react';
import { api } from '../../services/api';
import './RegisterPlayerModal.css';

interface RegisterPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RegisterPlayerModal: React.FC<RegisterPlayerModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    playerType: 'BATTER',
    battingStyle: 'RIGHT_HAND',
    bowlingStyle: 'PACE',
    contactEmail: '',
    contactPhone: '',
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 2) {
      setStep(2);
      return;
    }
    
    try {
      // Prepare data for backend
      const payload = {
        ...formData,
        dateOfBirth: new Date(formData.dateOfBirth).toISOString(),
      };
      
      await api.post('/players', payload);
      alert('Player registered successfully!');
      onClose();
      setStep(1); // Reset for next time
    } catch (error: any) {
      console.error('Registration failed:', error);
      alert(`Registration failed: ${error.message}`);
    }
  };

  const handleBack = () => setStep(1);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel bounce-in" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="header-text">
            <h2>Register Athlete</h2>
            <p>Digital Quantification & Prospect Identification</p>
          </div>
          <button className="close-btn icon-btn" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-stepper">
          <div className={`step ${step === 1 ? 'active' : 'completed'}`}>
            <span className="step-num">1</span>
            <span className="step-label">Identity</span>
          </div>
          <div className="step-line"></div>
          <div className={`step ${step === 2 ? 'active' : ''}`}>
            <span className="step-num">2</span>
            <span className="step-label">Specialization</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="registration-form">
          {step === 1 && (
            <div className="form-section fade-in">
              <div className="section-title">
                <User size={16} /> Identity & Contact
              </div>
              <div className="input-field">
                <label>Full Name</label>
                <div className="input-wrapper">
                  <User className="input-icon" size={18} />
                  <input 
                    type="text" 
                    name="fullName" 
                    placeholder="Enter full name" 
                    required 
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="input-field">
                <label>Date of Birth</label>
                <div className="input-wrapper">
                  <Calendar className="input-icon" size={18} />
                  <input 
                    type="date" 
                    name="dateOfBirth" 
                    required 
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="input-field">
                  <label>Email Address</label>
                  <div className="input-wrapper">
                    <Mail className="input-icon" size={18} />
                    <input 
                      type="email" 
                      name="contactEmail" 
                      placeholder="email@example.com" 
                      required 
                      value={formData.contactEmail}
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div className="input-field">
                  <label>Phone Number</label>
                  <div className="input-wrapper">
                    <Phone className="input-icon" size={18} />
                    <input 
                      type="tel" 
                      name="contactPhone" 
                      placeholder="+1 (555) 000-0000" 
                      value={formData.contactPhone}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="form-section fade-in">
              <div className="section-title">
                <Target size={16} /> Skill Specialization
              </div>
              <div className="input-field">
                <label>Primary Role</label>
                <div className="input-wrapper">
                  <Zap className="input-icon" size={18} />
                  <select name="playerType" value={formData.playerType} onChange={handleChange}>
                    <option value="BATTER">Batter</option>
                    <option value="BOWLER">Bowler</option>
                    <option value="ALL_ROUNDER">All-rounder</option>
                    <option value="WICKET_KEEPER">Wicket Keeper</option>
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="input-field">
                  <label>Batting Style</label>
                  <div className="input-wrapper">
                    <Shield className="input-icon" size={18} />
                    <select name="battingStyle" value={formData.battingStyle} onChange={handleChange}>
                      <option value="RIGHT_HAND">Right-hand</option>
                      <option value="LEFT_HAND">Left-hand</option>
                    </select>
                  </div>
                </div>
                <div className="input-field">
                  <label>Bowling Style</label>
                  <div className="input-wrapper">
                    <Target className="input-icon" size={18} />
                    <select name="bowlingStyle" value={formData.bowlingStyle} onChange={handleChange}>
                      <option value="PACE">Pace</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="SPIN">Spin</option>
                      <option value="NONE">None (Pure Batter)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="disclaimer-panel glass-panel">
                <Shield size={16} />
                <p>Data will be synchronized with ML classification engine for initial grading.</p>
              </div>
            </div>
          )}

          <div className="modal-footer">
            {step === 1 ? (
              <button type="button" className="secondary-btn" onClick={onClose}>Cancel</button>
            ) : (
              <button type="button" className="secondary-btn" onClick={handleBack}>Back</button>
            )}
            <button type="submit" className="primary-btn">
              {step === 1 ? 'Continue' : 'Complete Registration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPlayerModal;
