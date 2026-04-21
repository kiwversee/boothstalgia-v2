import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Download, Palette, Layout, ArrowLeft, Loader, Video, Smartphone, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import './Finish.css';

const FRAMES = [
  { id: 'glass-light', name: 'Frosted Pearl', bg: '#ffffff', text: '#1e293b', theme: 'minimal-light', font: '"Outfit", sans-serif' },
  { id: 'glass-dark', name: 'Midnight Obsidian', bg: '#0f172a', text: '#ffffff', theme: 'minimal-dark', font: '"Inter", sans-serif' },
  { id: 'glass-blush', name: 'Rose Quartz', bg: '#fff1f2', text: '#881337', theme: 'blush', font: '"Outfit", sans-serif' },
  { id: 'glass-steel', name: 'Brushed Steel', bg: '#e2e8f0', text: '#0f172a', theme: 'steel', font: '"Inter", sans-serif' },
  { id: 'glass-neon', name: 'Cyber Glass', bg: '#171717', text: '#10b981', theme: 'cyber', font: '"Outfit", sans-serif' },
  { id: 'glass-vintage', name: 'Classic Silk', bg: '#fdfbf7', text: '#3f2e26', theme: 'silk', font: '"Inter", sans-serif' },
];

const LAYOUTS = [
  { id: 'vertical', name: 'Classic Strip' },
  { id: 'grid2x2', name: '2x2 Grid' }
];

const FILTERS = [
  { id: 'none', name: 'Original', value: 'none' },
  { id: 'kodak-warm', name: 'Kodak Portra', value: 'sepia(0.15) contrast(1.05) brightness(1.02) saturate(1.2)' },
  { id: 'fuji-pro', name: 'Fuji Pro', value: 'saturate(1.15) contrast(1.1) hue-rotate(-5deg) brightness(1.02)' },
  { id: 'soft-beauty', name: 'Soft Glow', value: 'brightness(1.08) contrast(0.95) saturate(1.05)' },
  { id: 'ilford-bw', name: 'Ilford B&W', value: 'grayscale(1) contrast(1.25) brightness(1.05)' },
  { id: 'vintage-fade', name: 'Vintage Fade', value: 'sepia(0.3) contrast(0.9) brightness(1.1) saturate(0.8)' }
];

const Finish: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const photos = location.state?.photos as string[] || [];

  const [layout, setLayout] = useState(LAYOUTS[0]);
  const [frame, setFrame] = useState(FRAMES[0]);
  const [filter, setFilter] = useState(FILTERS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingGif, setIsGeneratingGif] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [finalImage, setFinalImage] = useState<string | null>(null);
  
  const [showQrModal, setShowQrModal] = useState(false);
  const [activeQrTab, setActiveQrTab] = useState<'photostrip' | 'gif'>('photostrip');
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [qrGifUrl, setQrGifUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingGif, setIsUploadingGif] = useState(false);

  useEffect(() => {
    if (!photos || photos.length === 0) {
      navigate('/');
    }
  }, [photos, navigate]);

  const generateImage = useCallback(() => {
    if (!canvasRef.current || photos.length === 0) return;
    setIsGenerating(true);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgWidth = 800; 
    const imgHeight = 600; 
    const padding = 60;

    if (layout.id === 'vertical') {
      const bottomPadding = 240;
      canvas.width = imgWidth + (padding * 2);
      canvas.height = (imgHeight * 3) + (padding * 4) + bottomPadding;
    } else {
      const columns = 2;
      const rows = 2;
      canvas.width = (imgWidth * columns) + (padding * (columns + 1));
      canvas.height = (imgHeight * rows) + (padding * (rows + 1));
    }

    ctx.fillStyle = frame.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // BASE BACKGROUND THEMES (Under photos)
    if (frame.theme === 'minimal-light' || frame.theme === 'minimal-dark') {
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      if (frame.theme === 'minimal-light') {
        gradient.addColorStop(0, '#ffffff'); gradient.addColorStop(1, '#f1f5f9');
      } else {
        gradient.addColorStop(0, '#0f172a'); gradient.addColorStop(1, '#1e293b');
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (frame.theme === 'blush') {
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#fff1f2'); grad.addColorStop(1, '#ffe4e6');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (frame.theme === 'steel') {
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#f8fafc'); grad.addColorStop(0.5, '#e2e8f0'); grad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (frame.theme === 'cyber') {
      ctx.fillStyle = '#171717'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Subtle grid
      ctx.strokeStyle = '#262626'; ctx.lineWidth = 1;
      for (let x = 0; x <= canvas.width; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke(); }
      for (let y = 0; y <= canvas.height; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
    } else if (frame.theme === 'silk') {
      ctx.fillStyle = '#fdfbf7'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    const loadAndDrawImage = (src: string, index: number) => {
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          let xPos = padding;
          let yPos = padding + (index * (imgHeight + padding));
          
          if (layout.id === 'grid2x2') {
             const col = index % 2;
             const row = Math.floor(index / 2);
             xPos = padding + (col * (imgWidth + padding));
             yPos = padding + (row * (imgHeight + padding));
          }

          ctx.save();
          if (filter.value !== 'none') {
            ctx.filter = filter.value;
          }
          
          const dWidth = imgWidth;
          const dHeight = imgHeight;
          const imgRatio = img.width / img.height;
          const canvasRatio = dWidth / dHeight;

          let sWidth = img.width;
          let sHeight = img.height;
          let sX = 0;
          let sY = 0;

          if (imgRatio > canvasRatio) {
            sWidth = img.height * canvasRatio;
            sX = (img.width - sWidth) / 2;
          } else {
            sHeight = img.width / canvasRatio;
            sY = (img.height - sHeight) / 2;
          }

          ctx.drawImage(img, sX, sY, sWidth, sHeight, xPos, yPos, dWidth, dHeight);
          
          ctx.lineWidth = (frame.theme === 'minimal-dark' || frame.theme === 'cyber') ? 1 : 2;
          ctx.strokeStyle = (frame.theme === 'minimal-dark' || frame.theme === 'cyber') ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
          ctx.strokeRect(xPos, yPos, imgWidth, imgHeight);
          ctx.restore();
          resolve();
        };
        img.src = src;
      });
    };

    const drawAll = async () => {
      for (let i = 0; i < photos.length; i++) {
        await loadAndDrawImage(photos[i], i);
      }

      // OVERLAY DECORATIONS (Over photos, fixed positions along borders)
      if (frame.theme === 'minimal-light' || frame.theme === 'minimal-dark') {
        // Minimalist thin border inside padding
        ctx.strokeStyle = (frame.theme === 'minimal-light') ? '#e2e8f0' : '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
      } else if (frame.theme === 'blush') {
        // Rose gold accents
        ctx.strokeStyle = '#fecdd3'; ctx.lineWidth = 4;
        ctx.strokeRect(15, 15, canvas.width - 30, canvas.height - 30);
      } else if (frame.theme === 'steel') {
        // Steel brackets
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
        const corner = 60;
        [[20,20], [canvas.width-20,20], [20,canvas.height-20], [canvas.width-20,canvas.height-20]].forEach(([x,y]) => {
           ctx.beginPath();
           ctx.moveTo(x + (x < canvas.width/2 ? corner : -corner), y);
           ctx.lineTo(x, y);
           ctx.lineTo(x, y + (y < canvas.height/2 ? corner : -corner));
           ctx.stroke();
        });
      } else if (frame.theme === 'cyber') {
        // Neon corners
        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(10, 50); ctx.lineTo(10, 10); ctx.lineTo(50, 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(canvas.width - 50, 10); ctx.lineTo(canvas.width - 10, 10); ctx.lineTo(canvas.width - 10, 50); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(10, canvas.height - 50); ctx.lineTo(10, canvas.height - 10); ctx.lineTo(50, canvas.height - 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(canvas.width - 50, canvas.height - 10); ctx.lineTo(canvas.width - 10, canvas.height - 10); ctx.lineTo(canvas.width - 10, canvas.height - 50); ctx.stroke();
      } else if (frame.theme === 'silk') {
        // Double fine lines
        ctx.strokeStyle = '#3f2e26'; ctx.lineWidth = 2;
        ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);
        ctx.lineWidth = 1;
        ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
      }

      ctx.fillStyle = frame.text;
      ctx.textAlign = 'center';
      
      const dynamicFont = (frame as any).font || '"Outfit", sans-serif';

      if (layout.id === 'vertical') {
        ctx.font = `600 60px ${dynamicFont}`;
        const textY = canvas.height - 120;
        ctx.fillText('BOOTHSTALGIA', canvas.width / 2, textY);
        
        ctx.font = `300 30px ${dynamicFont}`;
        ctx.fillText(`${new Date().toLocaleDateString()} / ${new Date().toLocaleTimeString()} • ${filter.name.toUpperCase()}`, canvas.width / 2, textY + 50);
      } else {
        const cellCenter_X = padding + imgWidth + padding + (imgWidth / 2);
        const cellCenter_Y = padding + imgHeight + padding + (imgHeight / 2);
        
        ctx.font = `600 80px ${dynamicFont}`;
        ctx.fillText('BOOTH', cellCenter_X, cellCenter_Y - 40);
        ctx.fillText('STALGIA', cellCenter_X, cellCenter_Y + 50);
        
        ctx.font = `300 24px ${dynamicFont}`;
        ctx.fillText(`CAPTURED: ${new Date().toLocaleDateString()} / EST`, cellCenter_X, cellCenter_Y + 120);
        ctx.fillText(`STYLE: ${filter.name.toUpperCase()}`, cellCenter_X, cellCenter_Y + 160);
        ctx.fillText(`EDITION: ${frame.name.toUpperCase()}`, cellCenter_X, cellCenter_Y + 200);
      }

      setFinalImage(canvas.toDataURL('image/png'));
      setIsGenerating(false);
    };

    drawAll();
  }, [photos, frame, filter, layout]);

  useEffect(() => {
    if (photos.length > 0) {
      // Allow button animations/UI to reflect the tab click before performing heavy synchronous canvas drawing
      const timer = setTimeout(() => {
        generateImage();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [frame, filter, layout, generateImage, photos.length]);

  const handleDownload = async () => {
    if (!finalImage) return;
    try {
      const response = await fetch(finalImage);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `boothstalgia_film_${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      const link = document.createElement('a');
      link.href = finalImage;
      link.download = `boothstalgia_film_${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const generateGifBlob = async (): Promise<Blob | null> => {
    if (photos.length === 0) return null;
    const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
    
    const width = 600;
    const height = 450;
    const gif = GIFEncoder();

    const frameIndices = [0, 1, 2, 1];
    
    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = width;
    offscreenCanvas.height = height;
    const oCtx = offscreenCanvas.getContext('2d', { willReadFrequently: true });
    if (!oCtx) throw new Error("Canvas context failed");

    const loadedImages: HTMLImageElement[] = await Promise.all(
      photos.map(src => {
        return new Promise<HTMLImageElement>((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.src = src;
        });
      })
    );

    for (const idx of frameIndices) {
      const img = loadedImages[idx];
      
      oCtx.save();
      oCtx.fillStyle = '#111';
      oCtx.fillRect(0, 0, width, height);

      if (filter.value !== 'none') {
        oCtx.filter = filter.value;
      }

      const imgRatio = img.width / img.height;
      const canvasRatio = width / height;

      let sWidth = img.width;
      let sHeight = img.height;
      let sX = 0;
      let sY = 0;

      if (imgRatio > canvasRatio) {
         sWidth = img.height * canvasRatio;
         sX = (img.width - sWidth) / 2;
      } else {
         sHeight = img.width / canvasRatio;
         sY = (img.height - sHeight) / 2;
      }

      oCtx.drawImage(img, sX, sY, sWidth, sHeight, 0, 0, width, height);
      
      oCtx.filter = 'none';
      oCtx.fillStyle = '#ffffff90';
      oCtx.textAlign = 'right';
      oCtx.font = 'bold 16px "Courier Prime", monospace';
      oCtx.fillText('BOOTHSTALGIA', width - 20, height - 20);

      oCtx.restore();

      const imageData = oCtx.getImageData(0, 0, width, height);
      const palette = quantize(imageData.data, 256, { format: 'rgba4444' });
      const index = applyPalette(imageData.data, palette, 'rgba4444');

      gif.writeFrame(index, width, height, { palette, delay: 250 });
    }

    gif.finish();
    const buffer = gif.bytesView();
    return new Blob([buffer], { type: 'image/gif' });
  };

  const handleGenerateGif = async () => {
    setIsGeneratingGif(true);
    try {
      const blob = await generateGifBlob();
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `boothstalgia_boomerang_${Date.now()}.gif`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert('Failed to construct GIF.');
    } finally {
      setIsGeneratingGif(false);
    }
  };

  const uploadBlobToCloudinary = async (blobData: Blob | string): Promise<string> => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    
    if (!cloudName || !uploadPreset) {
      throw new Error("Cloudinary credentials are not configured in .env.local");
    }

    const formData = new FormData();
    formData.append('file', blobData);
    formData.append('upload_preset', uploadPreset);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    if (data.secure_url) {
      return data.secure_url;
    } else {
      throw new Error(data.error?.message || "Failed to upload to Cloudinary");
    }
  };

  const handleUploadPhotostrip = async () => {
    if (!finalImage || qrUrl) return;
    setIsUploading(true);
    try {
      const url = await uploadBlobToCloudinary(finalImage);
      const shareUrl = `${window.location.origin}/share?img=${encodeURIComponent(url)}&type=photostrip`;
      setQrUrl(shareUrl);
    } catch (error) {
      console.error(error);
      alert("Error generating photostrip QR code.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleUploadGif = async () => {
    if (qrGifUrl) return;
    setIsUploadingGif(true);
    try {
      const blob = await generateGifBlob();
      if (!blob) throw new Error("Could not generate GIF");
      const url = await uploadBlobToCloudinary(blob);
      const shareUrl = `${window.location.origin}/share?img=${encodeURIComponent(url)}&type=gif`;
      setQrGifUrl(shareUrl);
    } catch (error) {
      console.error(error);
      alert("Error generating GIF QR code.");
    } finally {
      setIsUploadingGif(false);
    }
  };

  useEffect(() => {
    if (!showQrModal) return;
    if (activeQrTab === 'photostrip' && !qrUrl && !isUploading) {
      handleUploadPhotostrip();
    } else if (activeQrTab === 'gif' && !qrGifUrl && !isUploadingGif) {
      handleUploadGif();
    }
  }, [showQrModal, activeQrTab, qrUrl, qrGifUrl]);

  return (
    <div className="finish-container flex-center">
      <div className="finish-glass-workspace">
        <div className={`canvas-glass-panel animate-fade-in ${layout.id === 'vertical' ? 'vertical-panel' : ''}`}>
          {(isGenerating || isGeneratingGif) && (
            <div className="processing-indicator flex-center" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 10, background: 'rgba(253, 251, 247, 0.85)', padding: '2rem', borderRadius: 'var(--border-radius-crayon)' }}>
              <Loader className="animate-spin text-amber-glow" size={48} />
              <p className="text-amber-glow" style={{fontFamily: 'var(--font-logo)', textAlign: 'center', margin: 0}}>
                {isGeneratingGif ? 'BUILDING GIF...' : 'DEVELOPING FILM...'}
              </p>
            </div>
          )}
          <div className="print-preview" style={{ opacity: (isGenerating || isGeneratingGif) ? 0 : 1, transition: 'opacity 0.6s ease', minHeight: '300px' }}>
            {finalImage && <img src={finalImage} alt="Final Print" className={`final-print-img ${layout.id === 'vertical' ? 'vertical-strip' : ''}`} />}
          </div>
          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>

        <div className="control-glass-panel animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <header className="glass-panel-header">
            <button className="btn-icon text-amber-glow" onClick={() => navigate('/review', { state: { photos } })} style={{background: 'transparent', border: 'none', cursor: 'pointer', padding: 0}}>
              <ArrowLeft size={28} />
            </button>
            <h2 className="text-amber-glow" style={{ margin: 0, fontFamily: 'var(--font-logo)', letterSpacing: '2px' }}>DASHBOARD</h2>
            <div style={{ width: 28 }}></div>
          </header>

          <div className="switch-group">
            <div className="group-title text-secondary">
              <Layout size={16}/> CANVAS FORMAT
            </div>
            <div className="switches-scroll">
              {LAYOUTS.map(l => (
                <button 
                  key={l.id} 
                  className={`toggle-switch ${layout.id === l.id ? 'active' : ''}`}
                  onClick={() => setLayout(l)}
                >
                  {l.name}
                </button>
              ))}
            </div>
          </div>

          <div className="switch-group">
            <div className="group-title text-secondary">
              <Palette size={16}/> CHEMICAL BATH (FILTER)
            </div>
            <div className="switches-scroll">
              {FILTERS.map(f => (
                <button 
                  key={f.id} 
                  className={`toggle-switch ${filter.id === f.id ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          <div className="switch-group">
            <div className="group-title text-secondary">
              <Layout size={16}/> PAPER STOCK (FRAME)
            </div>
            <div className="switches-scroll">
              {FRAMES.map(fr => (
                <button 
                  key={fr.id} 
                  className={`toggle-switch ${frame.id === fr.id ? 'active' : ''}`}
                  onClick={() => setFrame(fr)}
                >
                  <span className="color-indicator" style={{backgroundColor: fr.bg}}></span>
                  {fr.name}
                </button>
              ))}
            </div>
          </div>

          <div className="export-actions">
            <button className="btn-3d btn-primary" onClick={handleDownload} disabled={isGenerating || isGeneratingGif || isUploading}>
              <Download size={20} /> PHOTOSTRIP
            </button>
            <button className="btn-3d btn-primary" onClick={handleGenerateGif} disabled={isGenerating || isGeneratingGif || isUploading} style={{marginTop: '1rem'}}>
              <Video size={20} /> EXPORT TO GIF
            </button>
            <button className="btn-3d btn-primary" onClick={() => setShowQrModal(true)} style={{marginTop: '1rem', backgroundImage: 'linear-gradient(135deg, #10b981, #059669)', border: '1px solid rgba(255,255,255,0.4)', color: '#fff', boxShadow: '0 8px 25px rgba(16, 185, 129, 0.4)'}}>
              <Smartphone size={20} /> SHARE WITH FRIENDS
            </button>
            <button className="btn-3d" onClick={() => navigate('/')} disabled={isGenerating || isGeneratingGif || isUploading} style={{marginTop: '1rem', backgroundImage: 'linear-gradient(135deg, #ef4444, #dc2626)', border: '1px solid rgba(255,255,255,0.4)', color: '#fff', boxShadow: '0 8px 25px rgba(239, 68, 68, 0.4)'}}>
              NEW ROLL
            </button>
          </div>
        </div>
      </div>

      {/* QR Code Modal Overlay */}
      {showQrModal && (
        <div className="qr-modal-wrapper animate-fade-in" onClick={() => setShowQrModal(false)}>
          <div className="qr-glass-card" onClick={e => e.stopPropagation()}>
            <button className="close-qr-btn" onClick={() => setShowQrModal(false)}>
              <X size={24} />
            </button>
            <h3 className="qr-title">SCAN TO DOWNLOAD</h3>
            
            <div className="qr-tabs">
              <button className={`qr-tab-btn ${activeQrTab === 'photostrip' ? 'active' : ''}`} onClick={() => setActiveQrTab('photostrip')}>
                PHOTOSTRIP
              </button>
              <button className={`qr-tab-btn ${activeQrTab === 'gif' ? 'active' : ''}`} onClick={() => setActiveQrTab('gif')}>
                GIF ANIMATION
              </button>
            </div>

            <div className="qr-code-container">
              {activeQrTab === 'photostrip' && (
                isUploading ? (
                  <div className="qr-loading">
                     <div className="qr-animation-spinner"></div>
                     <p>GENERATE QR, PLEASE WAIT...</p>
                  </div>
                ) : qrUrl ? (
                  <QRCodeSVG value={qrUrl} size={220} bgColor={"#ffffff"} fgColor={"#1e293b"} level={"L"} includeMargin={true} />
                ) : (
                  <div className="qr-loading"><p>Failed to load.</p></div>
                )
              )}

              {activeQrTab === 'gif' && (
                isUploadingGif ? (
                  <div className="qr-loading">
                     <div className="qr-animation-spinner"></div>
                     <p>GENERATE QR, PLEASE WAIT...</p>
                  </div>
                ) : qrGifUrl ? (
                  <QRCodeSVG value={qrGifUrl} size={220} bgColor={"#ffffff"} fgColor={"#1e293b"} level={"L"} includeMargin={true} />
                ) : (
                  <div className="qr-loading"><p>Failed to load.</p></div>
                )
              )}
            </div>

            <p className="qr-desc">
              Point your phone camera to scan the <strong style={{color: '#fff'}}>QR Code</strong><br/> and download your requested format directly.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Finish;
