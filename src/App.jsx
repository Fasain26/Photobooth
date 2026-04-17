import React, { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import html2canvas from 'html2canvas';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Download, RotateCcw, ArrowLeft, Settings2 } from 'lucide-react';

const FRAME_COLORS = [
  { name: 'Sky Blue', value: '#87CEEB', text: 'text-slate-900' },
  { name: 'Navy Blue', value: '#0F172A', text: 'text-white' },
  { name: 'Pastel Blue', value: '#BFDBFE', text: 'text-slate-900' },
  { name: 'White', value: '#FFFFFF', text: 'text-slate-900' },
  { name: 'Black', value: '#000000', text: 'text-white' },
  { name: 'Vintage Cream', value: '#FDFBF7', text: 'text-slate-900' },
];

export default function Photobooth() {
  const [step, setStep] = useState('landing'); // landing, settings, camera, result
  const [photoCount, setPhotoCount] = useState(4);
  const [photos, setPhotos] = useState([]);
  const [frameColor, setFrameColor] = useState(FRAME_COLORS[0]);
  const [customText, setCustomText] = useState('Photobooth Memories');
  
  // Camera States
  const webcamRef = useRef(null);
  const [countdown, setCountdown] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [flash, setFlash] = useState(false);
  const captureInterval = useRef(null);

  // Result State
  const printRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // --- CAMERA LOGIC ---
  const startCapture = useCallback(() => {
    setIsCapturing(true);
    setPhotos([]);
    let count = 3;
    let photosTaken = 0;
    setCountdown(count);

    captureInterval.current = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
      } else if (count === 0) {
        // Trigger Flash and Capture
        setFlash(true);
        const imageSrc = webcamRef.current.getScreenshot();
        setPhotos(prev => [...prev, imageSrc]);
        photosTaken += 1;
        setCountdown(null);
        
        setTimeout(() => setFlash(false), 150);

        if (photosTaken >= photoCount) {
          clearInterval(captureInterval.current);
          setTimeout(() => {
            setIsCapturing(false);
            setStep('result');
          }, 1000);
        } else {
          // Reset for next photo
          count = 4; // Set to 4 so it visually shows 3 next tick
        }
      }
    }, 1000);
  }, [photoCount]);

  // Clean up interval on unmount
  useEffect(() => {
    return () => clearInterval(captureInterval.current);
  }, []);

  // --- DOWNLOAD LOGIC ---
  const handleDownload = async () => {
    if (!printRef.current) return;
    setIsDownloading(true);
    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 3, // High quality
        useCORS: true,
        backgroundColor: null,
      });
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `photobooth-${new Date().getTime()}.png`;
      link.click();
    } catch (err) {
      console.error('Error downloading image', err);
    }
    setIsDownloading(false);
  };

  // --- RENDER HELPERS ---
  const getGridClass = (count) => {
    if (count === 2) return 'grid-cols-1 grid-rows-2';
    if (count === 4) return 'grid-cols-2 grid-rows-2';
    return 'grid-cols-2 grid-rows-3';
  };

  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans overflow-x-hidden selection:bg-blue-500/30">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-cyan-600/10 blur-[120px]" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 min-h-screen flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          
          {/* STEP 1: LANDING */}
          {step === 'landing' && (
            <motion.div key="landing" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="text-center">
              <div className="inline-block mb-4 p-4 rounded-full bg-blue-500/10 border border-blue-500/20 backdrop-blur-md">
                <Camera className="w-12 h-12 text-blue-400" />
              </div>
              <h1 className="text-5xl md:text-7xl font-bold mb-4 tracking-tight">
                Photobooth <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Memories</span>
              </h1>
              <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-lg mx-auto">
                Capture your best moments instantly. High-quality digital photobooth experience right from your browser.
              </p>
              <button
                onClick={() => setStep('settings')}
                className="group relative px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-semibold text-lg transition-all duration-300 shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] flex items-center justify-center mx-auto space-x-2"
              >
                <span>Start Photobooth</span>
                <ArrowLeft className="w-5 h-5 rotate-180 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {/* STEP 2: SETTINGS */}
          {step === 'settings' && (
            <motion.div key="settings" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="w-full max-w-2xl">
              <div className="flex items-center space-x-4 mb-8">
                <button onClick={() => setStep('landing')} className="p-2 rounded-full hover:bg-slate-800 transition-colors">
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <h2 className="text-3xl font-bold">Choose Layout</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {[2, 4, 6].map((num) => (
                  <button
                    key={num}
                    onClick={() => setPhotoCount(num)}
                    className={`p-6 rounded-2xl border backdrop-blur-md transition-all duration-300 flex flex-col items-center space-y-4 ${
                      photoCount === num 
                        ? 'bg-blue-900/40 border-blue-400 shadow-[0_0_15px_rgba(96,165,250,0.2)]' 
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="text-4xl font-bold text-blue-400">{num}</div>
                    <div className="text-slate-300 font-medium">Photos</div>
                    {/* Tiny visual representation of layout */}
                    <div className={`grid gap-1 w-12 h-16 bg-slate-900/50 p-1 rounded-md ${getGridClass(num)}`}>
                      {Array.from({ length: num }).map((_, i) => (
                        <div key={i} className="bg-slate-700 rounded-sm w-full h-full" />
                      ))}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setStep('camera')}
                  className="px-8 py-3 bg-white text-slate-950 hover:bg-slate-200 rounded-full font-semibold transition-colors flex items-center space-x-2"
                >
                  <span>Open Camera</span>
                  <Camera className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: CAMERA */}
          {step === 'camera' && (
            <motion.div key="camera" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="w-full max-w-4xl flex flex-col items-center">
              <div className="w-full flex justify-between items-center mb-6">
                <button onClick={() => !isCapturing && setStep('settings')} className="p-2 rounded-full hover:bg-slate-800 transition-colors disabled:opacity-50" disabled={isCapturing}>
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="text-blue-400 font-medium px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                  {photos.length} / {photoCount} Captured
                </div>
              </div>

              <div className="relative w-full aspect-[4/3] md:aspect-video rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  mirrored={true}
                  screenshotFormat="image/jpeg"
                  className="w-full h-full object-cover"
                />
                
                {/* Flash Overlay */}
                <AnimatePresence>
                  {flash && (
                    <motion.div 
                      initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
                      className="absolute inset-0 bg-white z-20"
                    />
                  )}
                </AnimatePresence>

                {/* Countdown Overlay */}
                <AnimatePresence>
                  {countdown !== null && (
                    <motion.div 
                      key={countdown} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.5, opacity: 0 }}
                      className="absolute inset-0 flex items-center justify-center z-10"
                    >
                      <span className="text-9xl font-bold text-white drop-shadow-[0_0_20px_rgba(0,0,0,0.8)]">
                        {countdown}
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-8">
                {!isCapturing ? (
                  <button
                    onClick={startCapture}
                    className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center border-4 border-slate-950 outline outline-2 outline-blue-500 hover:scale-105 transition-transform shadow-[0_0_20px_rgba(37,99,235,0.5)]"
                  >
                    <Camera className="w-8 h-8 text-white" />
                  </button>
                ) : (
                  <div className="text-xl font-medium animate-pulse text-blue-400">
                    Capturing memories... Smile!
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* STEP 4: CUSTOMIZE & RESULT */}
          {step === 'result' && (
            <motion.div key="result" variants={pageVariants} initial="initial" animate="animate" exit="exit" className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              
              {/* Left Col: Customization Panel */}
              <div className="lg:col-span-4 space-y-8 bg-slate-900/50 p-6 rounded-3xl border border-slate-800 backdrop-blur-xl">
                <div>
                  <h3 className="text-xl font-bold flex items-center mb-4">
                    <Settings2 className="w-5 h-5 mr-2 text-blue-400" />
                    Customize Frame
                  </h3>
                  
                  <div className="space-y-6">
                    {/* Text Input */}
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-2">Bottom Text</label>
                      <input
                        type="text"
                        value={customText}
                        onChange={(e) => setCustomText(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                        placeholder="Enter text..."
                        maxLength={30}
                      />
                    </div>

                    {/* Color Picker */}
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-2">Frame Color</label>
                      <div className="flex flex-wrap gap-3">
                        {FRAME_COLORS.map((color) => (
                          <button
                            key={color.name}
                            onClick={() => setFrameColor(color)}
                            className={`w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 ${
                              frameColor.name === color.name ? 'border-blue-500 scale-110 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'border-transparent'
                            }`}
                            style={{ backgroundColor: color.value }}
                            title={color.name}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-800 space-y-4">
                  <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                  >
                    <Download className="w-5 h-5" />
                    <span>{isDownloading ? 'Processing...' : 'Download Image'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setPhotos([]);
                      setStep('camera');
                    }}
                    className="w-full py-4 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl font-medium flex items-center justify-center space-x-2 transition-all"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span>Retake Photos</span>
                  </button>
                </div>
              </div>

              {/* Right Col: Live Preview / Print Area */}
              <div className="lg:col-span-8 flex justify-center bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] rounded-3xl p-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 to-slate-950/90" />
                
                {/* The actual photobooth strip to be downloaded */}
                <div 
                  ref={printRef}
                  className="relative z-10 shadow-2xl rounded-sm p-4 md:p-6 transition-colors duration-300"
                  style={{ backgroundColor: frameColor.value }}
                >
                  <div className={`grid gap-4 ${getGridClass(photoCount)} w-[280px] md:w-[350px]`}>
                    {photos.map((src, index) => (
                      <div key={index} className="aspect-[4/3] bg-black rounded-sm overflow-hidden">
                        <img 
                          src={src} 
                          alt={`Capture ${index + 1}`} 
                          className="w-full h-full object-cover scale-x-[-1]" 
                        />
                      </div>
                    ))}
                  </div>
                  
                  <div className={`mt-6 text-center ${frameColor.text}`}>
                    <h2 className="font-serif text-2xl tracking-wide mb-1">{customText}</h2>
                    <p className="text-xs tracking-[0.2em] uppercase opacity-70">
                      {new Date().toLocaleDateString('en-GB').replace(/\//g, '.')}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}