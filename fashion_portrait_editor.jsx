import React, { useState, useRef, useEffect } from 'react';
import { Download } from 'lucide-react';

export default function FashionPortraitEditor() {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [bgColor, setBgColor] = useState('#D4C4B8');
  const [exposure, setExposure] = useState(1);
  const [contrast, setContrast] = useState(1.1);
  const [saturation, setSaturation] = useState(1.05);
  const [warmth, setWarmth] = useState(0);
  const [vignette, setVignette] = useState(0.3);
  const canvasRef = useRef(null);
  const imageRef = useRef(null);

  // Background color options that complement warm/medium skin tones
  const backgroundOptions = [
    { name: 'Warm Taupe', value: '#D4C4B8' },
    { name: 'Soft Sage', value: '#B8D4C8' },
    { name: 'Deep Charcoal', value: '#3A3A3A' },
    { name: 'Warm Grey', value: '#9E9E9E' },
    { name: 'Soft Cream', value: '#E8DCC8' },
    { name: 'Deep Teal', value: '#2D5A5A' },
    { name: 'Warm Beige', value: '#C4B8A8' },
    { name: 'Soft Black', value: '#1A1A1A' }
  ];

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      setImageLoaded(true);
      applyEffect(img, bgColor, exposure, contrast, saturation, warmth, vignette);
    };
    img.crossOrigin = 'anonymous';
    img.src = '/mnt/user-data/uploads/1000113185.jpg';
  }, []);

  useEffect(() => {
    if (imageLoaded) {
      applyEffect(imageRef.current, bgColor, exposure, contrast, saturation, warmth, vignette);
    }
  }, [bgColor, exposure, contrast, saturation, warmth, vignette, imageLoaded]);

  const applyEffect = (img, bg, exp, cont, sat, warm, vig) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // Set canvas size - tight head and shoulder composition
    const scale = img.width / img.height;
    canvas.height = 1000;
    canvas.width = canvas.height * scale;

    // Fill background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw image with subtle crop/positioning (tight composition)
    const cropLeft = img.width * 0.15;
    const cropTop = img.height * 0.05;
    const cropWidth = img.width * 0.7;
    const cropHeight = img.height * 0.85;

    ctx.drawImage(
      img,
      cropLeft, cropTop, cropWidth, cropHeight,
      canvas.width * 0.1, 0, canvas.width * 0.8, canvas.height
    );

    // Apply filters via image data manipulation
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];
      const a = data[i + 3];

      // Exposure
      r = Math.min(255, r * exp);
      g = Math.min(255, g * exp);
      b = Math.min(255, b * exp);

      // Warmth (add red/yellow)
      r = Math.min(255, r + warm * 30);
      g = Math.min(255, g + warm * 15);

      // Convert to grayscale for luminance
      const gray = r * 0.299 + g * 0.587 + b * 0.114;

      // Contrast
      r = Math.round((r - 128) * cont + 128);
      g = Math.round((g - 128) * cont + 128);
      b = Math.round((b - 128) * cont + 128);

      // Saturation
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const l = (max + min) / 2;

      if (max !== min) {
        const s = (l < 128 ? (max - min) / (max + min) : (max - min) / (510 - max - min)) * sat;
        const c = s * (max - min) / 255;
        
        if (r === max) {
          r = Math.round(l + c / 2);
          if (g > b) {
            g = Math.round(l - c / 2 * (1 - (g - b) / (max - min)));
            b = Math.round(l - c / 2);
          } else {
            b = Math.round(l - c / 2 * (1 - (b - g) / (max - min)));
            g = Math.round(l - c / 2);
          }
        }
      }

      data[i] = Math.max(0, Math.min(255, r));
      data[i + 1] = Math.max(0, Math.min(255, g));
      data[i + 2] = Math.max(0, Math.min(255, b));
      data[i + 3] = a;
    }

    ctx.putImageData(imageData, 0, 0);

    // Apply vignette effect
    const gradient = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2.2, canvas.width * 0.3,
      canvas.width / 2, canvas.height / 2.2, canvas.width * 0.9
    );
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
    gradient.addColorStop(1, `rgba(0, 0, 0, ${vig})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add subtle directional light overlay (top-left light source)
    const lightGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    lightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
    lightGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
    lightGradient.addColorStop(1, 'rgba(0, 0, 0, 0.08)');
    ctx.fillStyle = lightGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const downloadImage = () => {
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/jpeg', 0.95);
    link.download = 'fashion-portrait.jpg';
    link.click();
  };

  return (
    <div style={{ fontFamily: "'Aptos Narrow', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      {/* Minimal header */}
      <div style={{
        padding: '2rem 2rem 1rem',
        borderBottom: '1px solid #e0e0e0',
        backgroundColor: '#fafafa'
      }}>
        <h1 style={{
          margin: 0,
          fontSize: '1.8rem',
          fontWeight: 300,
          letterSpacing: '0.02em',
          color: '#1a1a1a'
        }}>
          Fashion Studio Portrait
        </h1>
        <p style={{
          margin: '0.5rem 0 0 0',
          fontSize: '0.875rem',
          color: '#666',
          fontWeight: 400
        }}>
          Transform your portrait with studio lighting and editorial color grading
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        gap: '2rem',
        padding: '2rem',
        maxWidth: '1400px',
        margin: '0 auto',
        backgroundColor: '#fff'
      }}>
        {/* Canvas preview */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f5f5f5',
          borderRadius: '8px',
          padding: '2rem',
          minHeight: '600px'
        }}>
          <canvas
            ref={canvasRef}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              display: 'block',
              borderRadius: '4px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
            }}
          />
        </div>

        {/* Controls panel */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem'
        }}>
          {/* Background Colors */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.75rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: '#666',
              marginBottom: '0.75rem'
            }}>
              Background Color
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.5rem'
            }}>
              {backgroundOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setBgColor(opt.value)}
                  style={{
                    padding: '0.75rem',
                    border: bgColor === opt.value ? '2px solid #1a1a1a' : '1px solid #ddd',
                    borderRadius: '6px',
                    backgroundColor: '#fff',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.8rem',
                    transition: 'all 0.2s ease'
                  }}
                  title={opt.name}
                >
                  <div style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '3px',
                    backgroundColor: opt.value,
                    border: '1px solid rgba(0,0,0,0.1)'
                  }} />
                  <span style={{ fontSize: '0.75rem', color: '#666' }}>{opt.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Lighting & Color */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '0.75rem',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: '#666',
              marginBottom: '1rem'
            }}>
              Lighting & Color
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { label: 'Exposure', value: exposure, onChange: setExposure, min: 0.7, max: 1.3, step: 0.05 },
                { label: 'Contrast', value: contrast, onChange: setContrast, min: 0.8, max: 1.4, step: 0.05 },
                { label: 'Saturation', value: saturation, onChange: setSaturation, min: 0.8, max: 1.4, step: 0.05 },
                { label: 'Warmth', value: warmth, onChange: setWarmth, min: -0.3, max: 0.4, step: 0.05 },
                { label: 'Vignette', value: vignette, onChange: setVignette, min: 0, max: 0.6, step: 0.05 }
              ].map((control) => (
                <div key={control.label}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.5rem'
                  }}>
                    <label style={{
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      color: '#1a1a1a'
                    }}>
                      {control.label}
                    </label>
                    <span style={{
                      fontSize: '0.75rem',
                      color: '#999',
                      fontVariantNumeric: 'tabular-nums'
                    }}>
                      {control.value.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={control.min}
                    max={control.max}
                    step={control.step}
                    value={control.value}
                    onChange={(e) => control.onChange(parseFloat(e.target.value))}
                    style={{
                      width: '100%',
                      height: '4px',
                      borderRadius: '2px',
                      background: '#e0e0e0',
                      outline: 'none',
                      cursor: 'pointer',
                      appearance: 'none',
                      WebkitAppearance: 'none'
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Download Button */}
          <button
            onClick={downloadImage}
            disabled={!imageLoaded}
            style={{
              padding: '1rem',
              backgroundColor: imageLoaded ? '#1a1a1a' : '#ccc',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: imageLoaded ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              transition: 'background-color 0.2s ease',
              marginTop: '1rem'
            }}
            onMouseEnter={(e) => {
              if (imageLoaded) e.currentTarget.style.backgroundColor = '#333';
            }}
            onMouseLeave={(e) => {
              if (imageLoaded) e.currentTarget.style.backgroundColor = '#1a1a1a';
            }}
          >
            <Download size={18} />
            Download Portrait
          </button>

          {/* Info */}
          <div style={{
            padding: '1rem',
            backgroundColor: '#f5f5f5',
            borderRadius: '6px',
            fontSize: '0.8rem',
            lineHeight: '1.5',
            color: '#666'
          }}>
            <strong style={{ color: '#1a1a1a' }}>Pro Tip:</strong> Start with background color, then fine-tune lighting. Subtle adjustments create the most polished results.
          </div>
        </div>
      </div>
    </div>
  );
}
