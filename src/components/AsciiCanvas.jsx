import React, { useRef, useEffect } from 'react';

const AsciiCanvas = ({ videoRef, settings }) => {
  const canvasRef = useRef(null);
  const hiddenCanvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { alpha: false });
    const hiddenCanvas = hiddenCanvasRef.current;
    const hiddenCtx = hiddenCanvas.getContext('2d', { willReadFrequently: true });
    
    let animationFrameId;
    let lastRender = 0;

    const renderFrame = (timestamp) => {
      // FPS limiting
      const throttleMs = 1000 / settings.fpsLimit;
      if (timestamp - lastRender < throttleMs) {
        animationFrameId = requestAnimationFrame(renderFrame);
        return;
      }
      lastRender = timestamp;

      const video = videoRef.current;
      if (!video || video.readyState < 2) {
        animationFrameId = requestAnimationFrame(renderFrame);
        return;
      }

      // Sync canvas sizes with video intrinsic size
      if (canvas.width !== video.videoWidth) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        hiddenCanvas.width = video.videoWidth;
        hiddenCanvas.height = video.videoHeight;
      }

      const { resolutionMs, asciiSet, brightness, contrast, filter, colorMode } = settings;
      const width = canvas.width;
      const height = canvas.height;

      // Draw video to hidden canvas
      hiddenCtx.drawImage(video, 0, 0, width, height);

      // Get image data
      const imageDataWrapper = hiddenCtx.getImageData(0, 0, width, height);
      const data = imageDataWrapper.data;

      // Prepare contrast factor
      const contrastFactor = (259 * (contrast + 255)) / (255 * (259 - contrast));
      
      // Clear main canvas matching the background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      
      // Setup text rendering
      ctx.font = `bold ${resolutionMs}px monospace`;
      ctx.textBaseline = 'top';

      let textOutput = ""; // for text export

      for (let y = 0; y < height; y += resolutionMs) {
        for (let x = 0; x < width; x += resolutionMs) {
          const i = (y * width + x) * 4;
          
          let r = data[i];
          let g = data[i + 1];
          let b = data[i + 2];

          // Apply Contrast
          r = contrastFactor * (r - 128) + 128;
          g = contrastFactor * (g - 128) + 128;
          b = contrastFactor * (b - 128) + 128;

          // Apply Brightness
          r += brightness;
          g += brightness;
          b += brightness;

          // Clamp
          r = Math.max(0, Math.min(255, r));
          g = Math.max(0, Math.min(255, g));
          b = Math.max(0, Math.min(255, b));

          if (filter === 'inverted') {
            r = 255 - r;
            g = 255 - g;
            b = 255 - b;
          } else if (filter === 'sepia') {
            const tr = (r * 0.393) + (g * 0.769) + (b * 0.189);
            const tg = (r * 0.349) + (g * 0.686) + (b * 0.168);
            const tb = (r * 0.272) + (g * 0.534) + (b * 0.131);
            r = Math.min(255, tr);
            g = Math.min(255, tg);
            b = Math.min(255, tb);
          } else if (filter === 'neon') {
              // Edge-like effect with high contrast and neon mapping (psuedo-edge by clamping)
              const avg = (r + g + b) / 3;
              r = avg > 120 ? 57 : 0;
              g = avg > 120 ? 255 : 0;
              b = avg > 120 ? 20 : 0;
          }

          // Grayscale calculation for ASCII mapping (luminance)
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          
          // Map to ASCII
          const charIndex = Math.floor((gray / 255) * (asciiSet.length - 1));
          const char = asciiSet[charIndex];
          textOutput += char;

          if (colorMode === 'color') {
             ctx.fillStyle = `rgb(${r},${g},${b})`;
          } else {
             // Matrix Green
             const glow = gray > 200 ? 255 : 150;
             ctx.fillStyle = filter === 'neon' ? `rgb(57,255,20)` : `rgba(0, ${glow}, 50, ${gray/255})`; 
             // Pure monochrome green matrix
             ctx.fillStyle = `rgb(0, ${gray}, 0)`;
             if (filter === 'neon') ctx.fillStyle = `rgb(${r},${g},${b})`;
          }

          ctx.fillText(char, x, y);
        }
        textOutput += '\n';
      }
      
      // Store current text on canvas DOM element for export
      canvas.setAttribute('data-ascii', textOutput);

      animationFrameId = requestAnimationFrame(renderFrame);
    };

    animationFrameId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [videoRef, settings]);

  useEffect(() => {
    // Attach download handlers
    const btnPng = document.getElementById('download-png-btn');
    const btnTxt = document.getElementById('download-txt-btn');
    
    if(!btnPng || !btnTxt) return;

    const handleDownloadPng = () => {
      if(!canvasRef.current) return;
      const dataUrl = canvasRef.current.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `ascii-art-${Date.now()}.png`;
      a.click();
    };

    const handleDownloadTxt = () => {
      if(!canvasRef.current) return;
      const text = canvasRef.current.getAttribute('data-ascii');
      if(!text) return;
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ascii-art-${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    };

    btnPng.addEventListener('click', handleDownloadPng);
    btnTxt.addEventListener('click', handleDownloadTxt);

    return () => {
      btnPng.removeEventListener('click', handleDownloadPng);
      btnTxt.removeEventListener('click', handleDownloadTxt);
    };
  }, []);

  return (
    <>
      <canvas ref={hiddenCanvasRef} className="hidden" />
      <canvas 
        ref={canvasRef} 
        className="max-h-full max-w-full object-contain"
        style={{ width: '100%', height: '100%' }}
      />
    </>
  );
};

export default AsciiCanvas;
