import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { RefreshCcw, ArrowRight, ArrowLeft } from 'lucide-react';
import './Review.css';

const MAX_PHOTOS = 3;

const Review: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const photos = location.state?.photos as string[] || [];

  if (!photos || photos.length === 0) {
    navigate('/booth');
    return null;
  }

  const handleRetake = (index: number) => {
    navigate('/booth', { state: { photos, retakeIndex: index } });
  };

  const handleNext = () => {
    navigate('/finish', { state: { photos } });
  };
  
  const handleBack = () => {
    if (window.confirm("Buang hasil foto ini dan mulai sesi baru dari awal?")) {
      navigate('/booth');
    }
  };

  return (
    <div className="page-container flex-center">
      <div className="lightbox-table animate-fade-in">
        <header className="lightbox-header">
           <button className="btn-icon text-amber-glow" onClick={handleBack} style={{background: 'transparent', border: 'none', cursor: 'pointer'}}>
            <ArrowLeft size={28} />
          </button>
          <h2 className="text-amber-glow" style={{fontFamily: 'var(--font-logo)', margin: 0, letterSpacing: '4px'}}>
            EXPOSURE REVIEW
          </h2>
           <div style={{ width: 44 }}></div>
        </header>

        <div className="film-strip-grid">
          {photos.map((src, index) => (
            <div key={index} className="film-frame animate-fade-in" style={{ animationDelay: `${index * 0.15}s` }}>
              <div className="film-tape"></div>
              <img src={src} alt={`Shot ${index + 1}`} className="film-preview" />
              <button 
                className="btn-3d btn-primary" 
                style={{ position: 'absolute', bottom: '-20px', padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                onClick={() => handleRetake(index)}
              >
                <RefreshCcw size={14} style={{marginRight: '8px'}} /> RETAKE
              </button>
            </div>
          ))}
          
          {photos.length < MAX_PHOTOS && (
             <div className="film-frame empty-frame flex-center" onClick={() => navigate('/booth', { state: { photos } })}>
                <div className="film-tape"></div>
                <div className="text-secondary" style={{fontFamily: 'var(--font-logo)'}}>NO EXPOSURE</div>
             </div>
          )}
        </div>

        <div className="lightbox-footer">
          <p className="status-text text-amber-glow" style={{fontFamily: 'var(--font-logo)'}}>
            STATUS: {photos.length === MAX_PHOTOS ? "READY TO DEVELOP" : "INCOMPLETE ROLL"}
          </p>
          <button 
            className="btn-3d" 
            style={{background: 'var(--accent-red)', color: '#fff'}}
            disabled={photos.length < MAX_PHOTOS}
            onClick={handleNext}
          >
            DEVELOP <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Review;
