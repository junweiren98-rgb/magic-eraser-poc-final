import React, { useState, useEffect, useRef } from 'react';
import { 
  Eraser, Play, Pause, Undo2, Redo2, Settings, Layers, 
  MousePointer2, Brush, Scissors, Wand2, UploadCloud, Loader2, Sparkles 
} from 'lucide-react';

// --- Style Injector ---
const StyleInjector = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400&display=swap');
    :root { --bg-dark: #0f0f10; --bg-panel: #18181b; --accent: #f97316; --text-main: #fafafa; }
    body { background-color: var(--bg-dark); color: var(--text-main); font-family: 'Inter', sans-serif; }
    .compare-handle { box-shadow: 0 0 15px rgba(249, 115, 22, 0.5); }
    .dash-border { background-image: url("data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none' rx='16' ry='16' stroke='%233F3F46FF' stroke-width='2' stroke-dasharray='12%2c 12' stroke-dashoffset='0' stroke-linecap='square'/%3e%3c/svg%3e"); }
  `}</style>
);

const VIDEO_SRC = {
  original: "https://github.com/junweiren98-rgb/AIyunjingdashi/raw/refs/heads/main/Gen-4%20POV%20shot,%20walking%20along%20a%20beautiful%20scenic%20seaside%20promenade%20Blue%20sky%20and%20ocean%20in%20background%20Two%20or%20three%20tourists%20walking%20in%20front%20of%20the%20camera,%20partially%20blocking%20the%20view%20Steady%20handheld.mp4",
  inpainted: "https://github.com/junweiren98-rgb/AIyunjingdashi/raw/refs/heads/main/Remove%20-%20Remove%20the%20two%20people%20and%20their%20shadows%20from%20the%20video..mp4"
};

export default function MagicEraserPOC() {
  const [videoUploaded, setVideoUploaded] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadFileName, setUploadFileName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [processStep, setProcessStep] = useState("");
  const [sliderPos, setSliderPos] = useState(50);
  const [isPlaying, setIsPlaying] = useState(false);
  const [brushSize, setBrushSize] = useState(40);
  const [promptText, setPromptText] = useState("");
  
  const videoOriginalRef = useRef(null);
  const videoResultRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const handleUploadClick = () => fileInputRef.current?.click();
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFileName(file.name);
    setIsUploading(true);
    setTimeout(() => { setIsUploading(false); setVideoUploaded(true); }, 1500);
    e.target.value = null;
  };

  useEffect(() => {
    if (videoUploaded) {
      const handleResize = () => {
        if(canvasRef.current && canvasRef.current.parentElement) {
          canvasRef.current.width = canvasRef.current.parentElement.clientWidth;
          canvasRef.current.height = canvasRef.current.parentElement.clientHeight;
        }
      };
      setTimeout(handleResize, 100); 
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, [videoUploaded]);

  const startDraw = (e) => {
    if (showResult || !videoUploaded) return;
    const ctx = canvasRef.current.getContext('2d');
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.strokeStyle = 'rgba(255, 50, 50, 0.6)'; ctx.lineWidth = brushSize; ctx.lineCap = 'round';
    setIsDrawing(true);
  };
  const draw = (e) => {
    if (!isDrawing || showResult || !videoUploaded) return;
    const ctx = canvasRef.current.getContext('2d');
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top); ctx.stroke();
  };
  const stopDraw = () => setIsDrawing(false);

  const handleProcess = () => {
    setIsProcessing(true);
    setProcessStep("Analyzing Temporal Motion Vectors...");
    setTimeout(() => setProcessStep("Computing Optical Flow (Farneback Algorithm)..."), 1200);
    setTimeout(() => setProcessStep("Propagating Background Pixels..."), 2800);
    setTimeout(() => setProcessStep("Refining Edge Consistency..."), 4000);
    setTimeout(() => {
      setIsProcessing(false); setShowResult(true); setIsPlaying(true);
      if(videoOriginalRef.current) videoOriginalRef.current.play();
      if(videoResultRef.current) videoResultRef.current.play();
    }, 5500);
  };

  const togglePlay = () => {
    if (!videoUploaded) return;
    const nextState = !isPlaying; setIsPlaying(nextState);
    if (nextState) { videoOriginalRef.current?.play(); videoResultRef.current?.play(); } 
    else { videoOriginalRef.current?.pause(); videoResultRef.current?.pause(); }
  };

  useEffect(() => {
    if (showResult && videoOriginalRef.current && videoResultRef.current) {
      const sync = () => {
        if (Math.abs(videoOriginalRef.current.currentTime - videoResultRef.current.currentTime) > 0.1) {
           videoResultRef.current.currentTime = videoOriginalRef.current.currentTime;
        }
      };
      const interval = setInterval(sync, 100); return () => clearInterval(interval);
    }
  }, [showResult]);

  return (
    <div className="min-h-screen bg-[#0f0f10] text-gray-100 flex flex-col overflow-hidden selection:bg-orange-500/30">
      <StyleInjector />
      <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept="video/mp4,video/quicktime,video/webm"/>
      <header className="h-14 border-b border-[#27272a] bg-[#18181b] flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-bold"><Eraser className="w-5 h-5" /></div>
          <span className="font-bold text-lg tracking-tight">Magic Eraser <span className="text-orange-500">Pro</span></span>
          <span className="ml-2 text-[10px] bg-[#27272a] px-2 py-0.5 rounded text-gray-400 border border-[#3f3f46]">POC v0.9.1</span>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium text-gray-400">
          <div className="flex items-center gap-2"><Layers className="w-4 h-4" /> Project: {videoUploaded ? (uploadFileName || "My Vlog.mp4") : "New Project"}</div>
        </div>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-16 bg-[#18181b] border-r border-[#27272a] flex flex-col items-center py-6 gap-6 z-10">
          <button className={`p-3 rounded-xl transition-all ${videoUploaded && !showResult ? 'bg-orange-500 text-white' : 'text-gray-500'}`} disabled={!videoUploaded}><Brush className="w-5 h-5" /></button>
          <button className="p-3 text-gray-500 rounded-xl" disabled={!videoUploaded}><Scissors className="w-5 h-5" /></button>
          <button className="p-3 text-gray-500 rounded-xl"><Settings className="w-5 h-5" /></button>
        </aside>
        <main className="flex-1 flex flex-col relative">
          <div className="h-12 border-b border-[#27272a] bg-[#0f0f10] flex items-center px-6 justify-between shrink-0">
            <div className="flex items-center gap-4">
               {videoUploaded && !showResult && (
                 <>
                   <span className="text-xs text-gray-400 font-mono">BRUSH SIZE</span>
                   <input type="range" min="10" max="100" value={brushSize} onChange={(e) => setBrushSize(e.target.value)} className="w-24 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-500"/>
                   <div className="flex gap-1"><button className="p-1.5 text-gray-400"><Undo2 className="w-4 h-4"/></button><button className="p-1.5 text-gray-400"><Redo2 className="w-4 h-4"/></button></div>
                 </>
               )}
               {showResult && <div className="text-xs text-orange-500 font-bold tracking-wider flex items-center gap-2"><div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>COMPARISON MODE</div>}
            </div>
            <div className="flex items-center gap-2 bg-[#18181b] px-3 py-1 rounded border border-[#27272a]">
                <div className={`w-2 h-2 rounded-full ${showResult ? 'bg-green-500' : 'bg-gray-600'}`}></div>
                <span className="text-xs font-mono text-gray-400">Optical Flow: {showResult ? 'LOCKED' : (videoUploaded ? 'READY' : 'OFFLINE')}</span>
            </div>
          </div>
          <div className="h-14 border-b border-[#27272a] bg-[#0f0f10] flex items-center px-6 gap-4 z-20 shrink-0">
            <div className="flex items-center gap-2 text-orange-500"><Sparkles className="w-4 h-4" /><span className="text-xs font-bold tracking-wider">AI PROMPT</span></div>
            <input type="text" value={promptText} onChange={(e) => setPromptText(e.target.value)} disabled={!videoUploaded || isProcessing || showResult} placeholder={videoUploaded ? "Describe what you want to remove..." : "Upload a video to start..."} className={`flex-1 bg-[#18181b] border border-[#27272a] rounded-lg px-4 py-2 text-sm text-gray-200 focus:outline-none focus:border-orange-500 transition-all ${(!videoUploaded || isProcessing || showResult) ? 'opacity-50 cursor-not-allowed' : ''}`}/>
          </div>
          <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
            {!videoUploaded && (
              <div className="w-full h-full max-w-3xl max-h-[500px] p-8">
                <div className="w-full h-full dash-border rounded-2xl flex flex-col items-center justify-center gap-6 cursor-pointer hover:bg-[#18181b]/50 transition-colors group" onClick={handleUploadClick}>
                  {isUploading ? (
                    <div className="flex flex-col items-center gap-4"><Loader2 className="w-12 h-12 text-orange-500 animate-spin" /><span className="font-mono text-sm text-gray-400 animate-pulse">Uploading {uploadFileName || "Video"}...</span></div>
                  ) : (
                    <><div className="w-20 h-20 rounded-full bg-[#18181b] group-hover:bg-[#27272a] flex items-center justify-center border border-[#27272a]"><UploadCloud className="w-10 h-10 text-gray-400 group-hover:text-orange-500" /></div><div className="text-center space-y-2"><h3 className="text-xl font-bold text-gray-200">Upload Video Footage</h3><p className="text-sm text-gray-500">Click to browse your local files</p></div></>
                  )}
                </div>
              </div>
            )}
            {videoUploaded && (
              <div className="relative aspect-video w-full max-w-5xl shadow-2xl bg-[#000] animate-in fade-in zoom-in duration-500">
                <video ref={videoOriginalRef} src={VIDEO_SRC.original} className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none" muted loop playsInline/>
                {!showResult && <canvas ref={canvasRef} onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw} className="absolute inset-0 w-full h-full cursor-crosshair z-10 opacity-80"/>}
                <div className={`absolute inset-0 transition-opacity duration-500 ${showResult ? 'opacity-100' : 'opacity-0'}`} style={{clipPath: `inset(0 0 0 ${sliderPos}%)`}}>
                  <video ref={videoResultRef} src={VIDEO_SRC.inpainted} className="absolute inset-0 w-full h-full object-contain pointer-events-none" muted loop playsInline/>
                  <div className="absolute top-4 right-4 bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1 rounded text-xs font-bold tracking-wider backdrop-blur-md">INPAINTED</div>
                </div>
                {showResult && <div className="absolute top-4 left-4 bg-red-500/20 text-red-400 border border-red-500/30 px-3 py-1 rounded text-xs font-bold tracking-wider backdrop-blur-md z-20" style={{ opacity: sliderPos > 10 ? 1 : 0 }}>ORIGINAL</div>}
                {showResult && (
                  <div className="absolute inset-y-0 w-1 bg-orange-500 cursor-ew-resize z-30 hover:bg-orange-400 transition-colors" style={{ left: `${sliderPos}%` }} onMouseDown={(e) => {
                      const container = e.currentTarget.parentElement;
                      const handleMove = (moveEvent) => {
                        const rect = container.getBoundingClientRect();
                        let percent = ((moveEvent.clientX - rect.left) / rect.width) * 100;
                        setSliderPos(Math.max(0, Math.min(100, percent)));
                      };
                      const handleUp = () => { window.removeEventListener('mousemove', handleMove); window.removeEventListener('mouseup', handleUp); };
                      window.addEventListener('mousemove', handleMove); window.addEventListener('mouseup', handleUp);
                    }}
                  ><div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-[0_0_20px_rgba(249,115,22,0.6)] flex items-center justify-center compare-handle"><div className="w-1 h-4 bg-gray-300 rounded-full mx-0.5"></div><div className="w-1 h-4 bg-gray-300 rounded-full mx-0.5"></div></div></div>
                )}
                {isProcessing && <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center"><div className="w-64 h-2 bg-[#27272a] rounded-full overflow-hidden mb-4"><div className="h-full bg-gradient-to-r from-orange-500 to-red-500 animate-[loading_2s_ease-in-out_infinite]" style={{width: '60%'}}></div></div><div className="font-mono text-orange-400 text-sm animate-pulse">{processStep}</div></div>}
              </div>
            )}
          </div>
          <div className="h-20 border-t border-[#27272a] bg-[#18181b] px-6 flex items-center gap-6">
            <button onClick={togglePlay} disabled={!videoUploaded} className={`w-10 h-10 rounded-full bg-[#27272a] flex items-center justify-center text-white transition-all ${videoUploaded ? 'hover:bg-[#3f3f46]' : 'opacity-50'}`}>{isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current pl-0.5" />}</button>
            <div className="flex-1 h-12 bg-[#0f0f10] rounded border border-[#27272a] relative overflow-hidden flex items-center px-2">
               <div className="flex gap-1 opacity-30 w-full">{[...Array(20)].map((_, i) => <div key={i} className="flex-1 h-8 bg-[#27272a] rounded-sm"></div>)}</div>
               {videoUploaded && <div className="absolute left-[30%] h-full w-[2px] bg-orange-500 z-10"><div className="absolute top-0 -translate-x-1/2 w-3 h-3 bg-orange-500 rotate-45"></div></div>}
               {videoUploaded && !showResult && <div className="absolute left-[20%] width-[10%] h-6 bg-red-500/20 border border-red-500/50 rounded flex items-center justify-center"><span className="text-[8px] text-red-400 font-bold">MASK</span></div>}
            </div>
            {!showResult ? (
              <button onClick={handleProcess} disabled={!videoUploaded || isProcessing} className={`bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-2.5 rounded-lg font-bold text-sm shadow-lg transition-all flex items-center gap-2 ${(!videoUploaded || isProcessing) ? 'opacity-50 cursor-not-allowed grayscale' : 'hover:from-orange-500'}`}><Wand2 className="w-4 h-4" />{videoUploaded ? "PROCESS INPAINTING" : "UPLOAD FIRST"}</button>
            ) : (
              <button onClick={() => {setShowResult(false); setSliderPos(50);}} className="bg-[#27272a] hover:bg-[#3f3f46] text-white px-6 py-2.5 rounded-lg font-bold text-sm border border-[#3f3f46] transition-all flex items-center gap-2"><Undo2 className="w-4 h-4" />RESET EDIT</button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}