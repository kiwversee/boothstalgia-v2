import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Sparkles, CheckCircle2 } from 'lucide-react';
import './Share.css';

const Share: React.FC = () => {
  const [searchParams] = useSearchParams();
  const imgUrl = searchParams.get('img');
  const type = searchParams.get('type');
  
  const [downloaded, setDownloaded] = useState(false);

  if (!imgUrl || !imgUrl.startsWith('http')) {
    return (
      <div className="share-error">
        <h2>Link Invalid</h2>
        <p>Gambar tidak ditemukan atau link telah kadaluarsa.</p>
      </div>
    );
  }

  const handleDownload = async () => {
    try {
      const response = await fetch(imgUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `boothstalgia_${type || "photo"}_${Date.now()}.${type === 'gif' ? 'gif' : 'png'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (e) {
      // Fallback
      window.open(imgUrl, '_blank');
    }
  };

  return (
    <div className="share-container flex-center">
      <div className="share-glass-card animate-fade-in">
        <header className="share-header">
           <h1 className="text-amber-glow" style={{ fontFamily: 'var(--font-logo)', fontSize: '2rem' }}>BOOTHSTALGIA</h1>
           <p>Your Memories, Ready to Save <Sparkles size={16} className="inline-icon" /></p>
        </header>

        <div className="share-image-wrapper">
           <img src={imgUrl} alt="Your Photobooth Capture" className="share-image" />
           <div className="share-image-overlay"></div>
        </div>

        <button 
          className={`btn-3d share-download-btn ${downloaded ? 'success' : ''}`}
          onClick={handleDownload}
        >
          {downloaded ? (
             <><CheckCircle2 size={24} /> SAVED TO DEVICE</>
          ) : (
             <><Download size={24} /> DOWNLOAD {type === 'gif' ? 'GIF' : 'PHOTOSTRIP'}</>
          )}
        </button>

        <p className="share-footer-text">
           Hold the image or click the button above to save it to your gallery.
        </p>
      </div>
    </div>
  );
};

export default Share;
