import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, Code, Sparkles, Terminal, Palette } from 'lucide-react';
import './InfoPages.css';

const Credits: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container page-container" style={{ minHeight: '100vh', justifyContent: 'flex-start' }}>
      <div className="info-wrapper">
        
        <header className="info-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
          <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem', fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', background: 'linear-gradient(90deg, #60a5fa, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', textShadow: 'none', textAlign: 'center' }}>
            SYSTEM CREDITS
          </h1>
          <p style={{ color: 'var(--accent-cyan)', letterSpacing: '4px', marginTop: '0.5rem', fontSize: '0.9rem' }}>DEVELOPMENT DETAILS</p>
        </header>

        <main className="credits-glass-panel animate-fade-in">
          
          <div className="credits-profile">
            <div className="profile-highlight">
              {/* <Sparkles className="sparkle-icon left" size={16} color="#fca5a5" /> */}
              <p className="profile-role">ENGINEERED BY</p>
              {/* <Sparkles className="sparkle-icon right" size={16} color="#86efac" /> */}
            </div>
            <h2 className="developer-name-huge">@standarcangkem</h2>
            <p className="profile-desc">because memories aren’t meant to be rushed or locked behind a price.</p>
          </div>

          <div className="tech-stack-container">
             <h3 className="tech-section-title">TECHNOLOGY USED</h3>
             <div className="tech-grid">
               
               <div className="tech-card">
                 <div className="tech-icon"><Code color="#34d399" size={24}/></div>
                 <div className="tech-info">
                   <span className="tech-label">CORE FRAMEWORK</span>
                   <span className="tech-value" style={{color: '#34d399'}}>REACT.JS</span>
                 </div>
               </div>

               <div className="tech-card">
                 <div className="tech-icon"><Palette color="#60a5fa" size={24}/></div>
                 <div className="tech-info">
                   <span className="tech-label">UI THEME</span>
                   <span className="tech-value" style={{color: '#60a5fa'}}>GLASSMORPHISM</span>
                 </div>
               </div>

               <div className="tech-card">
                 <div className="tech-icon"><Terminal color="#fb923c" size={24}/></div>
                 <div className="tech-info">
                   <span className="tech-label">RENDERING ENGINE</span>
                   <span className="tech-value" style={{color: '#fb923c'}}>HTML5 CANVAS 2D</span>
                 </div>
               </div>

               <div className="tech-card">
                 <div className="tech-icon"><Cpu color="#a78bfa" size={24}/></div>
                 <div className="tech-info">
                   <span className="tech-label">SYSTEM VERSION</span>
                   <span className="tech-value" style={{color: '#a78bfa'}}>BOOTHSTALGIA v2</span>
                 </div>
               </div>

             </div>
          </div>

        </main>

        <div className="nav-actions">
          <button 
            className="btn-3d" 
            onClick={() => navigate('/')}
          >
            &lt; RETURN TO HOME
          </button>
        </div>

      </div>
    </div>
  );
};

export default Credits;
