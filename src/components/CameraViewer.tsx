import React, { useRef, useEffect, useState } from 'react';

interface CameraViewerProps {
  onCapture: (imageDataUrl: string) => void;
  isTakingPhoto: boolean;
  onCameraReady: () => void;
}

const CameraViewer: React.FC<CameraViewerProps> = ({ onCapture, isTakingPhoto, onCameraReady }) => {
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
