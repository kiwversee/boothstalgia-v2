import React, { useRef, useEffect, useState } from 'react';

interface CameraViewerProps {
  onCapture: (imageDataUrl: string) => void;
  isTakingPhoto: boolean;
  onCameraReady: () => void;
  onBrightnessChange?: (brightness: number) => void;
}

const CameraViewer: React.FC<CameraViewerProps> = ({ onCapture, isTakingPhoto, onCameraReady, onBrightnessChange }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsTrigger, setNeedsTrigger] = useState<boolean>(false);

  const initCamera = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Camera access blocked. Please ensure you are using HTTPS or localhost.");
        return;
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: "user",
          width: { ideal: 1280 }, 
          height: { ideal: 720 } 
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setError(null);
      setNeedsTrigger(false);
    } catch (err: any) {
      console.error("Camera access denied or unavailable:", err);
      setNeedsTrigger(true);
      setError("Camera access denied or failed to load. Please click the button below to try again.");
    }
  };

  useEffect(() => {
    initCamera();

    return () => {
      if (videoRef.current?.srcObject) {
         const stream = videoRef.current.srcObject as MediaStream;
         stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleVideoCanPlay = () => {
    onCameraReady();
  };

  useEffect(() => {
    if (isTakingPhoto && videoRef.current && canvasRef.current) {
      // Capture the frame
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw the video frame
        // Flip the context horizontally to match the unmirrored preview
        ctx.save();
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();
        
        const dataUrl = canvas.toDataURL('image/png');
        onCapture(dataUrl);
      }
    }
  }, [isTakingPhoto, onCapture]);

  useEffect(() => {
    if (!onBrightnessChange || error) return;
    
    // Create a tiny canvas for fast pixel sampling
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 16;
    sampleCanvas.height = 16;
    const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    
    if (!ctx) return;

    let animationFrameId: number;
    let lastSampleTime = 0;

    const sampleVideo = (timestamp: number) => {
      // Sample approximately 4 times a second
      if (timestamp - lastSampleTime > 250) {
        if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
          try {
            ctx.drawImage(videoRef.current, 0, 0, 16, 16);
            const imageData = ctx.getImageData(0, 0, 16, 16);
            const data = imageData.data;
            let sum = 0;
            
            for (let i = 0; i < data.length; i += 4) {
              const r = data[i];
              const g = data[i+1];
              const b = data[i+2];
              // relative luminance
              sum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
            }
            
            const avgBrightness = sum / (16 * 16);
            onBrightnessChange(avgBrightness);
          } catch(e) {
            // Ignore temporary draw errors
          }
        }
        lastSampleTime = timestamp;
      }
      animationFrameId = requestAnimationFrame(sampleVideo);
    };

    animationFrameId = requestAnimationFrame(sampleVideo);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [onBrightnessChange, error]);

  return (
    <div className="camera-container">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted 
        onCanPlay={handleVideoCanPlay}
        className="camera-video"
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      
      {error && (
        <div className="flex-center animate-fade-in reminder-overlay" style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', padding: '1rem' }}>
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem', padding: '2rem', maxWidth: '400px', textAlign: 'center', width: '100%', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
            <div style={{ background: 'rgba(255,186,8,0.1)', padding: '1rem', borderRadius: '50%', marginBottom: '-0.5rem' }}>
              <span style={{ fontSize: '2.5rem' }}>📸</span>
            </div>
            <h3 className="text-amber-glow" style={{ margin: 0, fontSize: '1.25rem', fontFamily: 'var(--font-logo)', letterSpacing: '2px' }}>CAMERA ACCESS</h3>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', lineHeight: 1.5, margin: 0 }}>
              {error}
            </p>
            {needsTrigger && (
              <button className="btn-3d btn-primary" onClick={initCamera} style={{ marginTop: '0.5rem', width: '100%', padding: '0.9rem', fontSize: '1rem', fontWeight: 'bold', letterSpacing: '1px' }}>
                ALLOW CAMERA
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CameraViewer;
