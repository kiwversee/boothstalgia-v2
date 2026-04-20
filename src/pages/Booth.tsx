import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Focus, Disc, Aperture, Camera, Clock, User } from 'lucide-react';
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
  const [timerDuration, setTimerDuration] = useState<number>(3);
  const [isTakingPhoto, setIsTakingPhoto] = useState(false);
  const [flash, setFlash] = useState(false);
  const [iso, setIso] = useState<number>(400);
  const [shutterSpeed, setShutterSpeed] = useState<number>(60);
  const [showReminder, setShowReminder] = useState(false);

  const handleBrightnessChange = useCallback((brightness: number) => {
    let newIso = 400;
    let newShutter = 60;

    if (brightness > 200) {
      newIso = 100 + Math.floor(Math.random() * 20) * 10; // e.g. 100, 110... 290
      newShutter = 125;
    } else if (brightness > 140) {
      newIso = 200 + Math.floor(Math.random() * 20) * 10;
      newShutter = 60;
    } else if (brightness > 90) {
      newIso = 400 + Math.floor(Math.random() * 40) * 10;
      newShutter = 60;
    } else if (brightness > 40) {
      newIso = 800 + Math.floor(Math.random() * 40) * 10;
      newShutter = 30;
    } else {
      newIso = 1600 + Math.floor(Math.random() * 80) * 10;
      newShutter = 15;
    }

    setIso(newIso);
    setShutterSpeed(newShutter);
  }, []);

  const startSequence = () => {
    if (photos.length >= MAX_PHOTOS && retakeIndex === undefined) return;
    
    if (photos.length === 0 && retakeIndex === undefined) {
      setShowReminder(true);
    } else {
      setCountdown(timerDuration);
    }
  };

  const confirmStart = () => {
    setShowReminder(false);
    setCountdown(timerDuration);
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
          setTimeout(() => setCountdown(timerDuration), 800);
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
      <div className="camera-glass-frame animate-fade-in">
        
        {/* HUD Overlay */}
        {isCameraReady && (
          <div className="hud-overlay">
            <div className="hud-header">
              <button className="hud-glass-badge hud-btn" onClick={handleBack}>
                <ChevronLeft size={16} /> BACK
              </button>
              <div className="hud-glass-badge hud-pill text-amber-glow">
                {retakeIndex !== undefined 
                  ? `RETAKING // [0${retakeIndex + 1}]` 
                  : `FILM LEFT // 0${Math.max(0, MAX_PHOTOS - photos.length)}`
                }
              </div>
              <div className="hud-glass-badge hud-pill glowing-red">
                <span className="dot animate-blink"></span> REC
              </div>
            </div>

            <div className="hud-center">
              <div className="crosshair-reticle">
                <Focus size={120} strokeWidth={1} color="rgba(255,255,255,0.3)" />
              </div>
              {countdown !== null && countdown > 0 && (
                <div className="huge-countdown animate-pulse-fast">
                  {countdown}
                </div>
              )}
            </div>

            <div className="hud-footer">
              <div className="hud-glass-badge"><Disc size={14} style={{marginRight: '8px'}}/> ISO {iso}</div>
              <div className="hud-glass-badge border-amber text-amber-glow" style={{fontFamily: 'var(--font-logo)'}}><Aperture size={14} style={{marginRight: '8px'}}/> F/2.8</div>
              <div className="hud-glass-badge">1/{shutterSpeed} SEC</div>
            </div>
          </div>
        )}

        {/* Video feed */}
        <div className="video-stream-container">
          <CameraViewer 
            onCapture={handleCapture}
            isTakingPhoto={isTakingPhoto}
            onCameraReady={() => setIsCameraReady(true)}
            onBrightnessChange={handleBrightnessChange}
          />
        </div>
        
        <div className={`flash-overlay ${flash ? 'flash-active' : ''}`}></div>

        {/* Reminder Popup */}
        {showReminder && (
          <div className="flex-center animate-fade-in reminder-overlay">
            <div className="glass-panel reminder-panel">
              <div className="text-amber-glow text-center reminder-title">
                GET READY
              </div>
              
              <div className="reminder-list">
                <div className="reminder-item">
                  <div className="reminder-icon-box">
                    <Camera className="text-amber-glow reminder-icon" />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                    <span className="reminder-text-label">SEQUENCE</span>
                    <span className="reminder-text-value">3 Auto-Capture Photos</span>
                  </div>
                </div>

                <div className="reminder-item">
                  <div className="reminder-icon-box">
                    <Clock className="text-amber-glow reminder-icon" />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                    <span className="reminder-text-label">INTERVAL</span>
                    <div className="timer-selector" style={{ display: 'flex', gap: '0.5rem' }}>
                      {[3, 5, 7].map(time => (
                        <button 
                          key={time}
                          className={`timer-glass-btn ${timerDuration === time ? 'active' : ''}`}
                          onClick={() => setTimerDuration(time)}
                        >
                          {time}s
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="reminder-item">
                  <div className="reminder-icon-box">
                    <User className="text-amber-glow reminder-icon" />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
                    <span className="reminder-text-label">REMINDER</span>
                    <span className="reminder-text-value">Stay in the frame</span>
                  </div>
                </div>
              </div>

              <button className="btn-3d btn-primary reminder-btn" onClick={confirmStart}>
                START SESSION
              </button>
            </div>
          </div>
        )}

        {/* Shutter Deck */}
        <div className="shutter-control-panel">
          {isCameraReady && countdown === null && !showReminder && (photos.length < MAX_PHOTOS || retakeIndex !== undefined) && (
            <button className="premium-shutter-btn" onClick={startSequence}>
              <div className="shutter-ring"></div>
              <div className="shutter-core"></div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Booth;
