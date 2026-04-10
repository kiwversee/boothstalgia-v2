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
        setError("Akses kamera diblokir. Pastikan mengakses via HTTPS atau localhost.");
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
      setError("Kamera belum diizinkan atau gagal dimuat. Klik tombol di bawah untuk mencoba lagi.");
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

  if (error) {
    return (
      <div className="camera-error flex-center" style={{ flexDirection: 'column', gap: '1rem', padding: '2rem', textAlign: 'center' }}>
        <p className="text-amber-glow">{error}</p>
        {needsTrigger && (
          <button className="btn-3d btn-primary" onClick={initCamera} style={{ fontSize: '1rem', padding: '0.8rem 1.5rem', zIndex: 10 }}>
            <span style={{ fontSize: '1.2rem' }}>📸</span> IZINKAN KAMERA
          </button>
        )}
      </div>
    );
  }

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
    </div>
  );
};

export default CameraViewer;
