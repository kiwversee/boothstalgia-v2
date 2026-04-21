import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { RefreshCcw, ArrowRight, ArrowLeft, Plus } from 'lucide-react';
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
  
  const [showAbortModal, setShowAbortModal] = useState(false);

  const handleBack = () => {
    setShowAbortModal(true);
  };

  const confirmAbort = () => {
    navigate('/booth');
  };

  const progressPercentage = (photos.length / MAX_PHOTOS) * 100;

  return (
    <div className="page-container flex-center">
      <div className="review-glass-panel animate-fade-in">
        
        <header className="review-header">
           <button className="review-glass-btn text-amber-glow" onClick={handleBack}>
            <ArrowLeft size={20} className="mr-2"/> ABORT ROLL
          </button>
          
          <div className="review-title-group">
            <h2 className="review-title text-amber-glow">EXPOSURE REVIEW</h2>
            <p className="review-subtitle">SELECT A FRAME TO RETAKE OR PROCEED</p>
          </div>
          
           <div style={{ width: 140 }} className="hidden-mobile"></div> 
        </header>

        {/* Progress Bar Container */}
        <div className="review-progress-container">
           <div className="progress-bar-track">
             <div className="progress-bar-fill" style={{ width: `${progressPercentage}%` }}></div>
           </div>
           <div className="progress-text text-amber-glow">
             {photos.length} / {MAX_PHOTOS} ASSETS CAPTURED
           </div>
        </div>

        <div className="review-grids">
          {photos.map((src, index) => (
            <div key={index} className="review-frame-card animate-fade-in" style={{ animationDelay: `${index * 0.15}s` }}>
              <div className="frame-image-wrapper">
                <img src={src} alt={`Shot ${index + 1}`} className="frame-preview-image" />
                <div className="frame-overlay">
                  <button 
                    className="retake-glass-btn" 
                    onClick={() => handleRetake(index)}
                  >
                    <RefreshCcw size={16} className="mr-2" /> RETAKE
                  </button>
                </div>
              </div>
              <div className="frame-number-badge">0{index + 1}</div>
            </div>
          ))}
          
          {photos.length < MAX_PHOTOS && (
             <div className="review-frame-card empty-state-card flex-center" onClick={() => navigate('/booth', { state: { photos } })}>
                <div className="empty-reticle">
                  <Plus size={40} className="text-secondary opacity-50" />
                </div>
                <div className="text-secondary mt-3" style={{fontFamily: 'var(--font-logo)', letterSpacing: '2px'}}>ADD EXPOSURE</div>
             </div>
          )}
        </div>

        <div className="review-footer">
          <button 
            className={`btn-3d ${photos.length >= MAX_PHOTOS ? "success glowing-green" : ""}`} 
            disabled={photos.length < MAX_PHOTOS}
            onClick={handleNext}
            style={photos.length >= MAX_PHOTOS ? {background: 'linear-gradient(135deg, #10b981, #059669)', border: '1px solid rgba(255,255,255,0.4)', color: '#fff'} : {}}
          >
            {photos.length >= MAX_PHOTOS ? "NEXT" : "ROLL INCOMPLETE"} <ArrowRight size={20} className="ml-2"/>
          </button>
        </div>
        
      </div>

      {/* Abort Confirmation Modal */}
      {showAbortModal && (
        <div className="abort-overlay animate-overlay-fade">
          <div className="abort-panel glass-panel animate-fade-in">
            <h3 className="abort-title text-amber-glow">ABORT ROLL?</h3>
            <p className="abort-subtitle">Disrupt the current roll and start over?</p>
            <div className="abort-actions">
              <button className="review-glass-btn" onClick={() => setShowAbortModal(false)}>
                CANCEL
              </button>
              <button className="review-glass-btn confirm-abort-btn" onClick={confirmAbort}>
                YES, ABORT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Review;
