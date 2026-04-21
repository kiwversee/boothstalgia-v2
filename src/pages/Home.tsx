import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Info, Anchor, MonitorSmartphone, X } from 'lucide-react';
import './Home.css';

let hasSeenWarning = false;

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [showDeviceWarning, setShowDeviceWarning] = useState(false);

  // TOGGLE SYSTEM MAINTENANCE
  const IS_MAINTENANCE = false;
  // Ganti `false` menjadi `true` jika Anda ingin mengaktifkan mode offline/maintenance

  return (
    <div className="home-container">
      <div className="home-glass-dashboard">
        <header className="home-header">
          <div className={`status-indicator ${IS_MAINTENANCE ? 'status-offline' : 'status-online'}`}>
            <span className={`dot animate-blink ${IS_MAINTENANCE ? 'offline' : 'online'}`}></span>
            {IS_MAINTENANCE ? "SYSTEM OFFLINE (MAINTENANCE)" : "ALL SYSTEM ONLINE"}
          </div>
          <h1 className="logo-text">
            BOOTH<br/>STALGIA
          </h1>
          <p className="subtitle">VIRTUAL PHOTOBOOTH 2.0</p>
        </header>

        <main className="menu-list">
          {IS_MAINTENANCE ? (
            <div className="maintenance-wrapper animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 1rem', gap: '2rem', marginTop: '-1.5rem', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '16px', border: '1px dashed rgba(255, 255, 255, 0.2)', boxShadow: 'inset 0 0 20px rgba(0,0,0,0.1)' }}>
              <div className="glass-spinner"></div>
              <div style={{ textAlign: 'center' }}>
                <p style={{ color: '#fff', fontSize: 'clamp(0.85rem, 4.5vw, 1.1rem)', fontWeight: '600', letterSpacing: '0.5px', marginBottom: '0.5rem' }}>
                  SYSTEM UNDER MAINTENANCE
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.85rem, 3.5vw, 1rem)', lineHeight: '1.6', fontFamily: 'var(--font-body)' }}>
                  The developer is fine-tuning the experience behind the scenes. Service will resume as soon as possible.<br/>
                </p>
              </div>
              <span style={{ textAlign: 'center', color: '#ffffff80', fontWeight: '500', fontSize: 'clamp(0.7rem, 3.5vw, 0.9rem)' }}>made with love by @standarcangkem</span>
            </div>
          ) : (
            <>
              <button 
                className="primary-capture-btn" 
                onClick={() => {
                  if (hasSeenWarning) navigate('/booth');
                  else setShowDeviceWarning(true);
                }}
              >
                <Camera size={26} />
                BEGIN CAPTURE
              </button>

              <div className="secondary-buttons">
                <button 
                  className="secondary-glass-btn" 
                  onClick={() => navigate('/manual')}
                >
                  <Info size={20} /> HOW TO USE
                </button>
                
                <button 
                  className="secondary-glass-btn" 
                  onClick={() => navigate('/credits')}
                >
                  <Anchor size={20} /> CREDITS
                </button>
              </div>
            </>
          )}
        </main>
        
      </div>

      {/* Device Recommendation Popup */}
      {showDeviceWarning && (
        <div className="animate-overlay-fade warning-overlay">
          <div className="glass-panel warning-panel animate-fade-in">
            <button className="close-warning-btn" onClick={() => setShowDeviceWarning(false)}>
              <X size={24} />
            </button>
            
            <div className="warning-icon-wrapper">
              <MonitorSmartphone size={48} className="text-cyan-glow" />
            </div>
            
            <div className="warning-content">
              <h2 className="warning-title text-cyan-glow">OPTIMAL EXPERIENCE</h2>
              <p className="warning-desc">
                For the best photobooth experience and widest camera angle, we highly recommend using a <strong>Tablet</strong> or <strong>Laptop</strong>.
              </p>
              <p className="warning-desc" style={{ marginTop: '0.8rem' }}>
                While smartphones are supported, they may lack the ideal field of view for capturing group shots nicely.
              </p>
            </div>

            <button 
              className="btn-3d btn-primary proceed-btn" 
              onClick={() => {
                hasSeenWarning = true;
                navigate('/booth');
              }}
            >
              I UNDERSTAND, PROCEED
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
