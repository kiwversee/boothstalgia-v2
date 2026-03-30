import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import CameraViewer from '../components/CameraViewer';
import './Booth.css';

const MAX_PHOTOS = 3;

const Booth: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const retakeIndex = location.state?.retakeIndex as number | undefined;
  
  const [photos, setPhotos] = useState<string[]>(location.state?.photos || []);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [flash, setFlash] = useState(false);

  const startSequence = () => {
    if (photos.length >= MAX_PHOTOS && retakeIndex === undefined) return;
    setCountdown(3);
  };

  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setIsTakingPhoto(true);
    }
  }, [countdown]);

  const playShutterSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContext();
      
      // First click
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      osc1.type = 'square';
      osc1.frequency.setValueAtTime(200, audioCtx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
      gain1.gain.setValueAtTime(1, audioCtx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);
      osc1.start(audioCtx.currentTime);
      osc1.stop(audioCtx.currentTime + 0.05);

      // Mechanical echo "rek"
      setTimeout(() => {
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc2.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.1);
        gain2.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        osc2.start(audioCtx.currentTime);
        osc2.stop(audioCtx.currentTime + 0.1);
      }, 50);
    } catch(e) { console.warn("Audio blocked"); }
  };

  const handleCapture = useCallback((dataUrl: string) => {
    setIsTakingPhoto(false);
    setFlash(true);
    
    // Play the mechanical shutter sound
    playShutterSound();
    
    setTimeout(() => setFlash(false), 150);

    setPhotos(prev => {
      let newPhotos = [...prev];
      if (retakeIndex !== undefined) {
        newPhotos[retakeIndex] = dataUrl;
        setTimeout(() => navigate('/review', { state: { photos: newPhotos } }), 600);
        return newPhotos;
      } else {
        newPhotos = [...newPhotos, dataUrl];
        if (newPhotos.length >= MAX_PHOTOS) {
          setTimeout(() => navigate('/review', { state: { photos: newPhotos } }), 600);
        } else {
          setTimeout(() => setCountdown(3), 800);
        }
        return newPhotos;
      }
    });
    setCountdown(null);
  }, [navigate, retakeIndex]);

  const handleBack = () => {
    if (retakeIndex !== undefined) {
      navigate('/review', { state: { photos } });
    } else {
      navigate('/');
    }
  };

  return (
    <div className="page-container flex-center" style={{padding: '0'}}>
      <div className="viewfinder-wrapper animate-fade-in">
        
        {/* HUD Data */}
        <div className="viewfinder-hud">
          <div className="hud-top">
            <span className="hud-text text-amber-glow" onClick={handleBack} style={{cursor: 'pointer'}}>
              &lt; ABORT
            </span>
            <span className="hud-text text-amber-glow">
              {retakeIndex !== undefined 
                ? `RETAKING [${retakeIndex + 1}]` 
                : `FILM: ${MAX_PHOTOS - photos.length} LEFT`
              }
            </span>
            <span className="hud-text text-red-glow animate-blink" style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
              <div className="dot" style={{width: 8, height: 8}}></div> REC
            </span>
          </div>

          <div className="hud-center">
             <div className="crosshair"></div>
             {countdown !== null && countdown > 0 && (
              <div className="countdown-massive text-red-glow animate-blink">
                {countdown}
              </div>
            )}
          </div>

          <div className="hud-bottom">
            <span className="hud-text">ISO 400</span>
            <span className="hud-text text-amber-glow" style={{fontFamily: 'var(--font-logo)', fontSize: '1.2rem'}}>F/2.8</span>
            <span className="hud-text">1/60</span>
          </div>
        </div>

        {/* Video stream */}
        <CameraViewer 
          onCapture={handleCapture}
          isTakingPhoto={isTakingPhoto}
          onCameraReady={() => setIsCameraReady(true)}
        />
        
        {/* Hardware Shutter Flash */}
        <div className={`flash-overlay ${flash ? 'flash-active' : ''}`}></div>

        {/* Massive Physical Shutter */}
        <div className="shutter-deck">
          {isCameraReady && countdown === null && (photos.length < MAX_PHOTOS || retakeIndex !== undefined) && (
            <button className="shutter-button-physical" onClick={startSequence}>
              <div className="shutter-button-core"></div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Booth;
