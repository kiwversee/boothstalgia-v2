import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal, Code, Cpu, Shield, Globe } from 'lucide-react';
import './InfoPages.css';

const Credits: React.FC = () => {
  const navigate = useNavigate();
  const [booting, setBooting] = useState(true);

  // Simulate a terminal boot sequence
  useEffect(() => {
    const timer = setTimeout(() => {
      setBooting(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="home-container page-container" style={{ minHeight: '100vh', justifyContent: 'flex-start' }}>
      <div className="info-wrapper">
        
        <header className="info-header">
          <h1 className="text-red-glow" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Terminal size={40} /> SYSTEM.DAT
          </h1>
          <p>AUTHORIZED PERSONEL ONLY</p>
        </header>

        <main className="credits-terminal">
          {booting ? (
            <div className="terminal-boot" style={{ fontFamily: 'var(--font-body)', fontSize: '1.1rem' }}>
              <div className="terminal-line" style={{ animationDelay: '0.1s' }}>&gt; INITIALIZING BIOS ROM... OK</div>
              <div className="terminal-line" style={{ animationDelay: '0.4s' }}>&gt; LOADING KERNEL MODULES... OK</div>
              <div className="terminal-line" style={{ animationDelay: '0.7s' }}>&gt; MOUNTING VFS... OK</div>
              <div className="terminal-line" style={{ animationDelay: '1.0s' }}>&gt; ALL SYSTEM... OK</div>
              <div className="terminal-line amber" style={{ animationDelay: '1.3s' }}>&gt; REVEALING CREDENTIALS...</div>
              <div className="terminal-line animate-blink" style={{ animationDelay: '1.6s', marginTop: '1rem' }}>_</div>
            </div>
          ) : (
            <div className="terminal-content">
              <div className="terminal-line" style={{ opacity: 1, marginBottom: '2rem' }}>
                <span className="text-secondary">[root@boothstalgia v2 ~]#</span> cat ./authors.txt
              </div>
              
              <div className="developer-wrapper" style={{ margin: '4rem 0' }}>
                <p className="text-center text-secondary" style={{ marginBottom: '0.5rem', letterSpacing: '3px' }}>
                  PROGRAMMED & DIRECTED BY
                </p>
                <div className="developer-name text-red-glow">
                  @standarcangkem
                </div>
              </div>

              <div className="sys-specs">
                <div className="spec-item">
                  <span className="spec-key"><Code size={14} className="inline mr-2"/> FRAMEWORK</span>
                  <span className="text-amber-glow">REACT.JS</span>
                </div>
                <div className="spec-item">
                  <span className="spec-key"><Cpu size={14} className="inline mr-2"/> UI CONCEPT</span>
                  <span className="text-amber-glow">BOOTHSTALGIA v2</span>
                </div>
                <div className="spec-item">
                  <span className="spec-key"><Shield size={14} className="inline mr-2"/> THEME</span>
                  <span className="text-amber-glow">RETRO DARKROOM</span>
                </div>
                <div className="spec-item">
                  <span className="spec-key"><Globe size={14} className="inline mr-2"/> RENDER ENGINE</span>
                  <span className="text-amber-glow">HTML5 CANVAS 2D</span>
                </div>
              </div>

              <div className="terminal-line" style={{ opacity: 1, marginTop: '2rem' }}>
                <span className="text-secondary">[root@boothstalgia v2 ~]#</span> <span className="animate-blink">_</span>
              </div>
            </div>
          )}
        </main>

        <div className="nav-actions">
          <button 
            className="btn-3d" 
            onClick={() => navigate('/')}
          >
            &lt; CLOSE TERMINAL
          </button>
        </div>

      </div>
    </div>
  );
};

export default Credits;
