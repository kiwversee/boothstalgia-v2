import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Download, Palette, Layout, ArrowLeft, Loader, Video } from 'lucide-react';
import './Finish.css';

const FRAMES = [
  { id: 'film-dark', name: 'Noir 400', bg: '#080808', text: '#e0e0e0', theme: 'basic' },
  { id: 'film-light', name: 'Polaris White', bg: '#e8e8e8', text: '#121212', theme: 'basic' },
  { id: 'film-sepia', name: 'Amber Aged', bg: '#2b2118', text: '#ffb300', theme: 'basic' },
  { id: 'film-35mm', name: '35mm Negative', bg: '#111111', text: '#ffb300', theme: '35mm' },
  { id: 'film-cyber', name: 'Cyber Grid', bg: '#020208', text: '#00ff41', theme: 'cyber' },
  { id: 'film-starry', name: 'Starry Night', bg: '#12122b', text: '#ffb6c1', theme: 'starry' },
  { id: 'film-y2k', name: 'Y2K Checker', bg: '#ffffff', text: '#ff00aa', theme: 'y2k' },
];

const LAYOUTS = [
  { id: 'vertical', name: 'Classic Strip' },
  { id: 'grid2x2', name: '2x2 Grid' }
];

const FILTERS = [
  { id: 'none', name: 'Standard Dev', value: 'none' },
  { id: 'bw', name: 'Ilford B&W', value: 'grayscale(100%) contrast(120%)' },
  { id: 'sepia', name: 'Caffenol', value: 'sepia(80%) contrast(110%) brightness(90%)' },
  { id: 'cool', name: 'Cyanotype', value: 'saturate(120%) hue-rotate(180deg) contrast(120%) brightness(90%)' },
  { id: 'warm', name: 'Kodak Gold', value: 'sepia(30%) saturate(140%) contrast(110%) brightness(105%)' }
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
    if (frame.theme === 'cyber') {
      ctx.strokeStyle = '#00ff4130';
      ctx.lineWidth = 2;
      for (let x = 0; x <= canvas.width; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y <= canvas.height; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }
    } else if (frame.theme === 'y2k') {
      const size = 30;
      ctx.fillStyle = '#ff00aa';
      for (let x = 0; x < canvas.width; x += size) {
        if (Math.floor(x / size) % 2 === 0) {
          ctx.fillRect(x, 0, size, size); 
          ctx.fillRect(x, canvas.height - size, size, size); 
        }
      }
      for (let y = 0; y < canvas.height; y += size) {
        if (Math.floor(y / size) % 2 === 0) {
          ctx.fillRect(0, y, size, size); 
          ctx.fillRect(canvas.width - size, y, size, size); 
        }
      }
    } else if (frame.theme === 'starry') {
      for (let i = 0; i < 150; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        ctx.fillStyle = '#ffffff40';
        ctx.beginPath(); ctx.arc(x, y, Math.random()*2, 0, Math.PI*2); ctx.fill();
      }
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
          
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#00000060';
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
      if (frame.theme === '35mm') {
        ctx.fillStyle = '#050505';
        const holeWidth = 25;
        const holeHeight = 45;
        const holeSpacing = 70;
        const holeXLeft = 10;
        const holeXRight = canvas.width - holeWidth - 10;
        
        for (let y = 30; y < canvas.height - 30; y += holeSpacing) {
          ctx.beginPath();
          if ((ctx as any).roundRect) {
            (ctx as any).roundRect(holeXLeft, y, holeWidth, holeHeight, 5);
            (ctx as any).roundRect(holeXRight, y, holeWidth, holeHeight, 5);
          } else {
            ctx.rect(holeXLeft, y, holeWidth, holeHeight);
            ctx.rect(holeXRight, y, holeWidth, holeHeight);
          }
          ctx.fill();
        }
      } else if (frame.theme === 'cyber') {
        ctx.fillStyle = '#00ff41';
        ctx.font = 'bold 24px monospace';
        ctx.fillText('REC // 1080P', 80, 50);
        
        const corners = [
          { x: padding/2, y: padding/2 },
          { x: canvas.width - padding/2, y: padding/2 },
          { x: padding/2, y: canvas.height - padding/2 },
          { x: canvas.width - padding/2, y: canvas.height - padding/2 },
          { x: padding/2, y: canvas.height / 2 },
          { x: canvas.width - padding/2, y: canvas.height / 2 },
        ];
        
        ctx.strokeStyle = '#00ff41';
        ctx.lineWidth = 3;
        corners.forEach(c => {
          ctx.beginPath();
          ctx.arc(c.x, c.y, 20, 0, Math.PI * 2);
          ctx.moveTo(c.x - 30, c.y); ctx.lineTo(c.x + 30, c.y);
          ctx.moveTo(c.x, c.y - 30); ctx.lineTo(c.x, c.y + 30);
          ctx.stroke();
        });
      } else if (frame.theme === 'starry') {
        const colors = ['#ffffff', '#ffb6c1', '#add8e6', '#fffacd'];
        const drawStar = (x: number, y: number, radius: number, ci: number) => {
          ctx.fillStyle = colors[ci % colors.length];
          ctx.shadowBlur = 15;
          ctx.shadowColor = ctx.fillStyle;
          ctx.beginPath();
          ctx.moveTo(x, y - radius);
          ctx.quadraticCurveTo(x, y, x + radius, y);
          ctx.quadraticCurveTo(x, y, x, y + radius);
          ctx.quadraticCurveTo(x, y, x - radius, y);
          ctx.quadraticCurveTo(x, y, x, y - radius);
          ctx.fill();
          ctx.shadowBlur = 0;
        };

        // Draw stars along the left border
        for (let y = 80; y < canvas.height; y += 180) {
            drawStar(padding/2 + Math.sin(y)*15, y, 12 + Math.abs(Math.cos(y)*8), y);
        }
        // Draw stars along the right border
        for (let y = 140; y < canvas.height; y += 180) {
            drawStar(canvas.width - padding/2 + Math.cos(y)*15, y, 12 + Math.abs(Math.sin(y)*8), y+1);
        }
        // Draw stars along top border
        for (let x = 120; x < canvas.width; x += 180) {
            drawStar(x, padding/2 + Math.cos(x)*10, 14, x);
        }
      } else if (frame.theme === 'y2k') {
        const drawFlower = (cx: number, cy: number, color: string, scale: number, rotation: number) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(scale, scale);
          ctx.rotate(rotation);
          ctx.fillStyle = color;
          for (let key = 0; key < 5; key++) {
            const angle = (key * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.arc(Math.cos(angle)*20, Math.sin(angle)*20, 15, 0, Math.PI*2);
            ctx.fill();
          }
          ctx.fillStyle = '#ffff00';
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI*2);
          ctx.fill();
          ctx.restore();
        };
        
        const bPad = layout.id === 'vertical' ? 240 : padding;
        const positions = [
          { x: padding, y: padding, c: '#00ffff', r: 0.2 },
          { x: canvas.width - padding, y: padding, c: '#ff00ff', r: 0.5 },
          { x: padding, y: (imgHeight + padding) * 1.5, c: '#ffaa00', r: Math.PI / 4 },
          { x: canvas.width - padding, y: (imgHeight + padding) * 1.5, c: '#00ffaa', r: Math.PI / 6 },
          { x: padding, y: canvas.height - bPad, c: '#00ffff', r: 0.8 },
          { x: canvas.width - padding, y: canvas.height - bPad, c: '#ff00ff', r: 1.2 }
        ];

        if (layout.id === 'grid2x2') {
           positions[2] = { x: canvas.width / 2, y: padding, c: '#ffaa00', r: Math.PI / 4 }; 
           positions[3] = { x: canvas.width / 2, y: canvas.height / 2, c: '#00ffaa', r: Math.PI / 6 }; 
           positions[4] = { x: padding, y: canvas.height - padding, c: '#00ffff', r: 0.8 }; 
           positions[5] = { x: canvas.width - padding, y: canvas.height - padding, c: '#ff00ff', r: 1.2 }; 
        }
        
        positions.forEach(p => drawFlower(p.x, p.y, p.c, 1.2, p.r));
      }

      ctx.fillStyle = frame.text;
      ctx.textAlign = 'center';
      
      if (layout.id === 'vertical') {
        ctx.font = 'bold 80px "Courier Prime", monospace';
        const textY = canvas.height - 120;
        ctx.fillText('BOOTHSTALGIA', canvas.width / 2, textY);
        
        ctx.font = '300 30px "Jura", sans-serif';
        ctx.fillText(`C-${Date.now().toString().slice(-6)} // ${new Date().toLocaleDateString()}`, canvas.width / 2, textY + 60);
      } else {
        const cellCenter_X = padding + imgWidth + padding + (imgWidth / 2);
        const cellCenter_Y = padding + imgHeight + padding + (imgHeight / 2);
        
        ctx.font = 'bold 90px "Courier Prime", monospace';
        ctx.fillText('BOOTH', cellCenter_X, cellCenter_Y - 40);
        ctx.fillText('STALGIA', cellCenter_X, cellCenter_Y + 50);
        
        ctx.font = '300 24px "Jura", sans-serif';
        ctx.fillText(`C-${Date.now().toString().slice(-6)}`, cellCenter_X, cellCenter_Y + 130);
        ctx.fillText(`DATE: ${new Date().toLocaleDateString()}`, cellCenter_X, cellCenter_Y + 170);
      }

      setFinalImage(canvas.toDataURL('image/png'));
      setIsGenerating(false);
    };

    drawAll();
  }, [photos, frame, filter, layout]);

  useEffect(() => {
    if (photos.length > 0) {
      generateImage();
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

  const handleGenerateGif = async () => {
    if (photos.length === 0) return;
    setIsGeneratingGif(true);

    try {
      const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
      
      const width = 600;
      const height = 450; // 4:3 Ratio
      const gif = GIFEncoder();

      // Boomerang style: 1 -> 2 -> 3 -> 2
      const frameIndices = [0, 1, 2, 1];
      
      const offscreenCanvas = document.createElement('canvas');
      offscreenCanvas.width = width;
      offscreenCanvas.height = height;
      const oCtx = offscreenCanvas.getContext('2d', { willReadFrequently: true });
      if (!oCtx) throw new Error("Canvas context failed");

      // Preload images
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

        // Crop center aspect fill
        if (imgRatio > canvasRatio) {
           sWidth = img.height * canvasRatio;
           sX = (img.width - sWidth) / 2;
        } else {
           sHeight = img.width / canvasRatio;
           sY = (img.height - sHeight) / 2;
        }

        oCtx.drawImage(img, sX, sY, sWidth, sHeight, 0, 0, width, height);
        
        // Add minimal watermark
        oCtx.filter = 'none';
        oCtx.fillStyle = '#ffffff90';
        oCtx.textAlign = 'right';
        oCtx.font = 'bold 16px "Courier Prime", monospace';
        oCtx.fillText('BOOTHSTALGIA', width - 20, height - 20);

        oCtx.restore();

        const imageData = oCtx.getImageData(0, 0, width, height);
        const palette = quantize(imageData.data, 256, { format: 'rgba4444' });
        const index = applyPalette(imageData.data, palette, 'rgba4444');

        gif.writeFrame(index, width, height, { palette, delay: 250 }); // 250ms per frame
      }

      gif.finish();
      const buffer = gif.bytesView();
      
      const blob = new Blob([buffer], { type: 'image/gif' });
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

  return (
    <div className="finish-container flex-center">
      <div className="darkroom-workspace">
        <div className="drying-rack animate-fade-in">
          {(isGenerating || isGeneratingGif) ? (
            <div className="processing-indicator flex-center">
              <Loader className="animate-spin text-amber-glow" size={48} />
              <p className="text-amber-glow" style={{fontFamily: 'var(--font-logo)', textAlign: 'center'}}>
                {isGeneratingGif ? 'BUILDING GIF...' : 'DEVELOPING FILM...'}
              </p>
            </div>
          ) : (
            <div className="print-preview">
              {finalImage && <img src={finalImage} alt="Final Print" className="final-print-img" />}
            </div>
          )}
          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>

        <div className="control-panel terminal-panel animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <header className="panel-header">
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
                  className={`btn-3d toggle-switch ${layout.id === l.id ? 'active' : ''}`}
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
                  className={`btn-3d toggle-switch ${filter.id === f.id ? 'active' : ''}`}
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
                  className={`btn-3d toggle-switch ${frame.id === fr.id ? 'active' : ''}`}
                  onClick={() => setFrame(fr)}
                >
                  <span className="color-indicator" style={{backgroundColor: fr.bg}}></span>
                  {fr.name}
                </button>
              ))}
            </div>
          </div>

          <div className="export-actions">
            <button className="btn-3d btn-primary" onClick={handleDownload} disabled={isGenerating || isGeneratingGif}>
              <Download size={20} /> PHOTOSTRIP
            </button>
            <button className="btn-3d btn-primary" onClick={handleGenerateGif} disabled={isGenerating || isGeneratingGif} style={{marginTop: '1rem'}}>
              <Video size={20} /> EXPORT TO GIF
            </button>
            <button className="btn-3d" onClick={() => navigate('/')} disabled={isGenerating || isGeneratingGif} style={{marginTop: '1rem'}}>
              NEW ROLL
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Finish;
