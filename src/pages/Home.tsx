import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Image as ImageIcon, Info, Anchor } from 'lucide-react';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();

  // TOGGLE SYSTEM MAINTENANCE
  const IS_MAINTENANCE = false;
  // Ganti `false` menjadi `true` jika Anda ingin mengaktifkan mode offline/maintenance

  return (
    <div className="home-container page-container">
      <div className="led-display-wrapper">
        <header className="home-header">
          <div className={`status-indicator ${IS_MAINTENANCE ? 'status-offline' : 'status-online'}`}>
            <span className={`dot animate-blink ${IS_MAINTENANCE ? 'offline' : 'online'}`}></span>
            {IS_MAINTENANCE ? "SYSTEM OFFLINE (MAINTENANCE)" : "SYSTEM ONLINE"}
          </div>
          <h1 className="logo-text text-amber-glow" style={{fontFamily: 'var(--font-logo)'}}>
            BOOTH<br/>STALGIA
          </h1>
          <p className="subtitle text-secondary">VIRTUAL PHOTOBOOTH // VER 2.0</p>
        </header>

        <main className="menu-list">
          <button 
            className="btn-3d btn-primary" 
            style={{ width: '100%', justifyContent: 'space-between', padding: '1.5rem' }}
            onClick={() => navigate('/booth')}
            disabled={IS_MAINTENANCE}
          >
            <span style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
              <Camera size={24} />
              BEGIN CAPTURE
            </span>
            <span className="text-secondary" style={{fontSize: '0.8rem'}}>[ENTER]</span>
          </button>

          <div className="secondary-buttons">
            <button 
              className="btn-3d" 
              style={{ flex: 1 }}
              disabled
            >
              <ImageIcon size={20} /> GALLERY
            </button>

            <button 
              className="btn-3d" 
              style={{ flex: 1 }}
              onClick={() => navigate('/manual')}
            >
              <Info size={20} /> MANUAL
            </button>
            
            <button 
              className="btn-3d" 
              style={{ width: '100%' }}
              onClick={() => navigate('/credits')}
            >
              <Anchor size={20} /> CREDITS
            </button>
          </div>
        </main>
        
        <div className="decor-lines">
          <div className="line"></div>
          <div className="line"></div>
          <div className="line"></div>
        </div>
      </div>
    </div>
  );
};

export default Home;
