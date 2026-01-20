import React, { useEffect, useRef, useState } from 'react';

const HeartEquation = () => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [k, setK] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [showMessage, setShowMessage] = useState(false);
  const [heartScale, setHeartScale] = useState(1);
  const animationRef = useRef(null);
  const messageTimeoutRef = useRef(null);
  
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.offsetWidth;
        const width = Math.min(containerWidth - 32, 1200); 
        const height = Math.min(width * 0.75, 800); 
        setDimensions({ width, height });
      }
    };
    
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = dimensions.width;
    const height = dimensions.height;
  
    const scale = (Math.min(width, height) / 6) * heartScale; 
    const centerX = width / 2;
    const centerY = height / 2;
    
    const toCanvasX = (x) => centerX + x * scale;
    const toCanvasY = (y) => centerY - y * scale; 
    const heartY = (x, freq) => {
      const term1 = Math.pow(Math.abs(x), 2/3);
      const term2 = 0.9 * Math.sin(freq * x) * Math.sqrt(3 - x * x);
      return term1 + term2;
    };
    
    const draw = () => {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);
      
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, width / 800); 
     
      ctx.moveTo(0, centerY);
      ctx.lineTo(width, centerY);
     
      ctx.moveTo(centerX, 0);
      ctx.lineTo(centerX, height);
      ctx.stroke();
      
      ctx.strokeStyle = '#ff4d6d';
      ctx.lineWidth = Math.max(2, width / 400); 
      ctx.beginPath();
      
      const xMin = -Math.sqrt(3);
      const xMax = Math.sqrt(3);
      const step = 0.005;
      
      let firstPoint = true;
      
      for (let x = xMin; x <= xMax; x += step) {
        try {
          const y = heartY(x, k);
          
          if (!isNaN(y) && isFinite(y)) {
            const canvasX = toCanvasX(x);
            const canvasY = toCanvasY(y);
            
            if (firstPoint) {
              ctx.moveTo(canvasX, canvasY);
              firstPoint = false;
            } else {
              ctx.lineTo(canvasX, canvasY);
            }
          }
        } catch (e) {

        }
      }
      
      ctx.stroke();
    };
    
    const animate = () => {
      draw();
      
      setK(prevK => {
        const newK = prevK + 0.1;
        if (newK >= 100) {
          messageTimeoutRef.current = setTimeout(() => {
            setShowMessage(true);
          }, 5000);
          return 100;
        }
        return newK;
      });
      
      if (k < 100) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }
    };
  }, [k, dimensions, heartScale]);
  
  const handleIncrease = () => {
    setHeartScale(prevScale => Math.min(prevScale + 0.2, 3));
    setK(0); 
    setShowMessage(false);
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }
  };
  
  const handleDecrease = () => {
    setHeartScale(prevScale => Math.max(prevScale - 0.2, 0.5));
    setK(0); 
    setShowMessage(false); 
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }
  };
  
  return (
    <div ref={containerRef} className="flex flex-col items-center justify-center min-h-screen px-4 py-8 bg-black">
      <div className="text-center mb-4 max-w-4xl">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2" style={{ color: '#ff4d6d' }}>
          Love Equation
        </h1>
      </div>
      
      {/* Controls */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={handleDecrease}
          disabled={heartScale <= 0.5}
          className="px-4 py-2 text-lg font-bold rounded-lg transition-all hover:opacity-80 disabled:opacity-30"
          style={{ 
            backgroundColor: '#ff4d6d',
            color: '#000000'
          }}
        >
          −
        </button>
        <input
          type="number"
          value={Math.round(heartScale * 100)}
          onChange={(e) => {
            const value = parseInt(e.target.value) || 50;
            const newScale = Math.max(50, Math.min(300, value)) / 100;
            setHeartScale(newScale);
            setK(0); 
            setShowMessage(false); 
            if (messageTimeoutRef.current) {
              clearTimeout(messageTimeoutRef.current);
            }
          }}
          className="w-20 sm:w-24 text-center text-base sm:text-lg md:text-xl font-mono px-2 py-1 rounded border-2 focus:outline-none focus:ring-2"
          style={{ 
            backgroundColor: '#000000',
            color: '#ff4d6d',
            borderColor: '#ff4d6d',
            caretColor: '#ff4d6d'
          }}
          min="50"
          max="300"
        />
        <span className="text-base sm:text-lg md:text-xl font-mono" style={{ color: '#ff4d6d' }}>%</span>
        <button
          onClick={handleIncrease}
          disabled={heartScale >= 5}
          className="px-4 py-2 text-lg font-bold rounded-lg transition-all hover:opacity-80 disabled:opacity-30"
          style={{ 
            backgroundColor: '#ff4d6d',
            color: '#000000'
          }}
        >
          +
        </button>
      </div>
      
      {/* LOVE Value Display */}
      <div className="text-xl sm:text-2xl md:text-3xl font-mono mb-4 px-4" style={{ color: '#ff4d6d' }}>
        LOVE = {k.toFixed(2)}
      </div>
      
      <canvas 
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="border-2 max-w-full h-auto"
        style={{ borderColor: '#ff4d6d' }}
      />
      
      {/* Love Message Popup */}
      {showMessage && (
        <div 
          className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.85)' }}
          onClick={() => setShowMessage(false)}
        >
          <div 
            className="rounded-2xl p-6 sm:p-8 md:p-12 max-w-md sm:max-w-lg md:max-w-2xl text-center animate-fade-in bg-black"
            style={{ 
              border: '4px solid #ff4d6d'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 text-6xl sm:text-7xl md:text-8xl animate-heartbeat">❤️</div>
            <p className="text-lg sm:text-xl md:text-2xl font-light leading-relaxed mb-4" style={{ color: '#ff4d6d' }}>
              You flicker late, but shine the brightest.
            </p>
            <p className="text-lg sm:text-xl md:text-2xl font-light leading-relaxed mb-4" style={{ color: '#ff4d6d' }}>
              Be my forever light.
            </p>
            <p className="text-2xl sm:text-3xl md:text-4xl font-bold mt-6" style={{ color: '#ff4d6d' }}>
              I love you, Tubelight.
            </p>
            <button
              onClick={() => setShowMessage(false)}
              className="mt-8 px-6 py-3 text-sm sm:text-base font-semibold rounded-lg transition-all hover:opacity-80"
              style={{ 
                backgroundColor: '#ff4d6d',
                color: '#000000'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
      
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes heartbeat {
          0%, 100% {
            transform: scale(1);
          }
          10%, 30% {
            transform: scale(1.1);
          }
          20%, 40% {
            transform: scale(1);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        .animate-heartbeat {
          animation: heartbeat 1.5s ease-in-out infinite;
        }
        
        /* Hide number input spinner arrows */
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        
        input[type="number"] {
          -moz-appearance: textfield;
        }
      `}</style>
    </div>
  );
};

export default HeartEquation;