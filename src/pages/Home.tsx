import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Image as ImageIcon, Info, Anchor } from 'lucide-react';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();

  // TOGGLE SYSTEM MAINTENANCE
  const IS_MAINTENANCE = true;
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
                <p style={{ color: '#fff', fontSize: '1.1rem', fontWeight: '600', letterSpacing: '1px', marginBottom: '0.5rem' }}>
                  SYSTEM UNDER MAINTENANCE
                </p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.7', fontFamily: 'var(--font-body)' }}>
                  The developer is fine-tuning the experience behind the scenes. Service will resume as soon as possible.<br/>
                </p>
              </div>
              <span style={{ textAlign: 'center', color: '#ffffff80', fontWeight: '500' }}>made with love by @standarcangkem</span>
            </div>
          ) : (
            <>
              <button 
                className="primary-capture-btn" 
                onClick={() => navigate('/booth')}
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
    </div>
  );
};

export default Home;
