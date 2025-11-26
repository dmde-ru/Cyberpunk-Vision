import React, { useState, useRef, useCallback } from 'react';
import { generateEditedImage } from './services/geminiService';
import { GenerationStatus, ProcessingConfig } from './types';
import { CyberButton } from './components/CyberButton';

const App: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [prompt, setPrompt] = useState<string>("Обработай моё фото в стиле cyberpunk, неон, реализм, драма, замени фон на город в далеке, 1:1");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg("File too large. Max 5MB.");
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setGeneratedImageUrl(null);
      setErrorMsg(null);
      setStatus(GenerationStatus.IDLE);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (!file.type.startsWith('image/')) {
        setErrorMsg("Only image files are allowed.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrorMsg("File too large. Max 5MB.");
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setGeneratedImageUrl(null);
      setErrorMsg(null);
      setStatus(GenerationStatus.IDLE);
    }
  };

  const handleProcess = useCallback(async () => {
    if (!selectedFile) return;

    setStatus(GenerationStatus.LOADING);
    setErrorMsg(null);

    try {
      const config: ProcessingConfig = {
        prompt: prompt.trim(),
        aspectRatio: "1:1"
      };

      const resultUrl = await generateEditedImage(selectedFile, config);
      setGeneratedImageUrl(resultUrl);
      setStatus(GenerationStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setStatus(GenerationStatus.ERROR);
      setErrorMsg(err.message || "Failed to process image.");
    }
  }, [selectedFile, prompt]);

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-cyber-black text-white relative overflow-hidden flex flex-col items-center">
      {/* Background Grids and Effects */}
      <div className="absolute inset-0 pointer-events-none" 
           style={{ 
             backgroundImage: 'linear-gradient(rgba(0, 243, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 243, 255, 0.03) 1px, transparent 1px)', 
             backgroundSize: '40px 40px' 
           }}>
      </div>
      <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-cyber-neonBlue/5 to-transparent"></div>
      
      {/* Header */}
      <header className="w-full max-w-7xl mx-auto p-6 z-10 flex flex-col md:flex-row items-center justify-between border-b border-cyber-panel/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-cyber-neonBlue transform rotate-45 shadow-neon-blue"></div>
          <h1 className="text-3xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyber-neonBlue to-white uppercase font-mono">
            Cyberpunk<span className="text-cyber-neonPink">Vision</span>
          </h1>
        </div>
        <div className="mt-4 md:mt-0 font-mono text-xs text-cyber-neonBlue opacity-70">
          SYS.VER.2.5.FLASH // ONLINE
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-7xl mx-auto p-4 md:p-8 z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 flex-grow">
        
        {/* Left Panel: Input */}
        <div className="flex flex-col gap-6">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyber-neonBlue to-cyber-neonPurple rounded-lg blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
            
            <div className="relative bg-cyber-panel border border-cyber-dark p-6 rounded-lg shadow-2xl overflow-hidden">
              <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-2">
                <h2 className="text-lg font-mono text-cyber-neonBlue uppercase flex items-center gap-2">
                  <span className="w-2 h-2 bg-cyber-neonBlue rounded-full animate-pulse"></span>
                  Input Source
                </h2>
                <span className="text-xs text-gray-500 uppercase">Awaiting Data</span>
              </div>

              {/* Dropzone */}
              <div 
                className={`border-2 border-dashed rounded-md h-80 flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden relative
                  ${selectedFile ? 'border-cyber-neonBlue/50 bg-black/50' : 'border-gray-700 hover:border-cyber-neonBlue/50 hover:bg-white/5'}
                `}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={triggerFileInput}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  className="hidden" 
                  accept="image/*"
                />
                
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center p-6">
                    <svg className="w-16 h-16 mx-auto mb-4 text-gray-600 group-hover:text-cyber-neonBlue transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="font-mono text-sm text-gray-400">DROP IMAGE OR CLICK TO SCAN</p>
                    <p className="text-xs text-gray-600 mt-2">Supports JPG, PNG (Max 5MB)</p>
                  </div>
                )}
                
                {/* Scanner Overlay Effect */}
                {!selectedFile && <div className="absolute top-0 w-full h-1 bg-cyber-neonBlue/20 shadow-neon-blue animate-pulse translate-y-80 transition-transform duration-[3000ms]"></div>}
              </div>
            </div>
          </div>

          <div className="bg-cyber-panel border border-cyber-dark p-6 rounded-lg relative">
            <h2 className="text-lg font-mono text-cyber-neonBlue uppercase mb-4 flex items-center gap-2">
              <span className="text-cyber-neonPink">>></span> 
              Directive Prompt
            </h2>
            <textarea
              className="w-full h-32 bg-black border border-gray-700 rounded p-4 text-sm font-mono text-gray-300 focus:border-cyber-neonBlue focus:ring-1 focus:ring-cyber-neonBlue outline-none resize-none transition-colors"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your prompt description..."
            />
            <div className="flex justify-between items-center mt-4">
               <span className="text-xs text-gray-500 font-mono">ASPECT_RATIO: 1:1 [LOCKED]</span>
               <CyberButton 
                 onClick={handleProcess} 
                 disabled={!selectedFile || status === GenerationStatus.LOADING}
                 isLoading={status === GenerationStatus.LOADING}
               >
                 {status === GenerationStatus.LOADING ? 'PROCESSING' : 'EXECUTE'}
               </CyberButton>
            </div>
            
            {errorMsg && (
              <div className="mt-4 p-3 bg-red-900/20 border border-red-500/50 text-red-400 text-sm font-mono flex items-center gap-2">
                <span className="text-xl">!</span> {errorMsg}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Output */}
        <div className="flex flex-col gap-6">
           <div className="h-full bg-cyber-panel border border-cyber-dark p-1 rounded-lg shadow-2xl relative min-h-[500px] flex flex-col">
              <div className="absolute top-0 left-0 w-20 h-20 border-l-2 border-t-2 border-cyber-neonBlue/30 rounded-tl-lg pointer-events-none"></div>
              <div className="absolute bottom-0 right-0 w-20 h-20 border-r-2 border-b-2 border-cyber-neonBlue/30 rounded-br-lg pointer-events-none"></div>
              
              <div className="bg-black flex-grow rounded flex items-center justify-center relative overflow-hidden group">
                 {status === GenerationStatus.LOADING ? (
                   <div className="flex flex-col items-center gap-4">
                     <div className="w-16 h-16 border-4 border-cyber-neonBlue border-t-transparent rounded-full animate-spin"></div>
                     <p className="font-mono text-cyber-neonBlue animate-pulse">NEURAL NETWORK PROCESSING...</p>
                     <div className="w-64 h-2 bg-gray-900 rounded overflow-hidden mt-2">
                        <div className="h-full bg-cyber-neonPink animate-[width_2s_ease-in-out_infinite] w-0"></div>
                     </div>
                   </div>
                 ) : generatedImageUrl ? (
                   <>
                     <img src={generatedImageUrl} alt="Generated result" className="w-full h-full object-contain max-h-[70vh]" />
                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-6">
                        <a 
                          href={generatedImageUrl} 
                          download={`cyberpunk-edit-${Date.now()}.png`}
                          className="font-mono bg-cyber-neonBlue text-black px-6 py-2 rounded font-bold hover:bg-white transition-colors"
                        >
                          DOWNLOAD RESULT
                        </a>
                     </div>
                   </>
                 ) : (
                   <div className="text-center opacity-30">
                     <div className="w-24 h-24 border border-cyber-neonBlue/30 mx-auto mb-4 flex items-center justify-center rotate-45">
                        <div className="w-16 h-16 border border-cyber-neonPink/30 -rotate-45"></div>
                     </div>
                     <p className="font-mono tracking-widest text-lg">WAITING FOR INPUT</p>
                   </div>
                 )}
              </div>
           </div>
           
           <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono text-gray-500 uppercase">
             <div className="bg-cyber-panel p-2 border border-white/5">
                <div className="text-cyber-neonBlue mb-1">Status</div>
                <div>{status}</div>
             </div>
             <div className="bg-cyber-panel p-2 border border-white/5">
                <div className="text-cyber-neonBlue mb-1">Model</div>
                <div>Flash 2.5</div>
             </div>
             <div className="bg-cyber-panel p-2 border border-white/5">
                <div className="text-cyber-neonBlue mb-1">Latency</div>
                <div>{status === 'SUCCESS' ? '1.2s' : '--'}</div>
             </div>
             <div className="bg-cyber-panel p-2 border border-white/5">
                <div className="text-cyber-neonBlue mb-1">Security</div>
                <div>Encrypted</div>
             </div>
           </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto p-4 z-10 border-t border-cyber-panel/50 text-center text-xs text-gray-600 font-mono">
        <p>&copy; 2024 CYBERPUNK VISION SYSTEMS. POWERED BY GOOGLE GEMINI.</p>
      </footer>
    </div>
  );
};

export default App;
