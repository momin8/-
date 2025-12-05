import React, { useState } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ComparisonSlider } from './components/ComparisonSlider';
import { Button } from './components/Button';
import { removeWatermark } from './services/geminiService';
import { ImageState, ProcessingState, RemovalMode } from './types';

function App() {
  const [images, setImages] = useState<ImageState>({ original: null, processed: null });
  const [processing, setProcessing] = useState<ProcessingState>({ isProcessing: false, error: null });
  const [mode, setMode] = useState<RemovalMode>(RemovalMode.AUTO);
  const [customPrompt, setCustomPrompt] = useState<string>("");

  const handleImageSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImages({ original: e.target.result as string, processed: null });
        setProcessing({ isProcessing: false, error: null });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    setImages({ original: null, processed: null });
    setProcessing({ isProcessing: false, error: null });
    setCustomPrompt("");
    setMode(RemovalMode.AUTO);
  };

  const handleProcess = async () => {
    if (!images.original) return;

    setProcessing({ isProcessing: true, error: null });

    try {
      const resultImage = await removeWatermark(images.original, mode, customPrompt);
      setImages(prev => ({ ...prev, processed: resultImage }));
      setProcessing({ isProcessing: false, error: null });
    } catch (err: any) {
      setProcessing({ isProcessing: false, error: err.message || "处理失败，请重试。" });
    }
  };

  const handleDownload = () => {
    if (!images.processed) return;
    const link = document.createElement('a');
    link.href = images.processed;
    link.download = `watermark-removed-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-black text-slate-100 selection:bg-cyan-500/30">
      
      {/* Header / Navbar */}
      <header className="border-b border-slate-800/60 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              AI 去水印大师
            </h1>
          </div>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="text-sm text-slate-400 hover:text-cyan-400 transition-colors">
            关于我们
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Intro Section (only show if no image selected) */}
        {!images.original && (
          <div className="text-center mb-16 space-y-4 animate-fade-in-up">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              <span className="block text-white mb-2">智能消除图片水印</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                还原图片本真之美
              </span>
            </h2>
            <p className="max-w-2xl mx-auto text-lg text-slate-400">
              使用最先进的 Gemini AI 视觉大模型，一键去除 Logo、文字、时间戳。无损画质，自然修补。
            </p>
          </div>
        )}

        {/* Workspace */}
        <div className="bg-slate-800/20 border border-slate-700/50 rounded-2xl p-6 md:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
          {/* Decorative glows */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>

          {!images.original ? (
            <ImageUploader onImageSelect={handleImageSelect} />
          ) : (
            <div className="space-y-8">
              
              {/* Controls Section */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-slate-700/50">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex bg-slate-900/50 p-1 rounded-lg border border-slate-700/50">
                    <button
                      onClick={() => setMode(RemovalMode.AUTO)}
                      className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                        mode === RemovalMode.AUTO 
                          ? 'bg-cyan-500 text-slate-900 shadow-lg shadow-cyan-500/20' 
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      AI 自动清除
                    </button>
                    <button
                      onClick={() => setMode(RemovalMode.CUSTOM)}
                      className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                        mode === RemovalMode.CUSTOM 
                          ? 'bg-cyan-500 text-slate-900 shadow-lg shadow-cyan-500/20' 
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      文本指令清除
                    </button>
                  </div>
                  
                  {mode === RemovalMode.CUSTOM && (
                    <input
                      type="text"
                      placeholder="例如：去除右下角的红色日期..."
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      className="bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-2 text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none w-full md:w-64 placeholder-slate-500"
                    />
                  )}
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <Button variant="ghost" onClick={handleReset} disabled={processing.isProcessing}>
                    重新上传
                  </Button>
                  <Button 
                    variant="primary" 
                    onClick={handleProcess} 
                    isLoading={processing.isProcessing}
                    disabled={images.processed !== null && processing.isProcessing === false && (mode === RemovalMode.AUTO || customPrompt === "")} 
                    icon={
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    }
                  >
                    {images.processed ? '再次处理' : '开始去水印'}
                  </Button>
                </div>
              </div>

              {/* Error Message */}
              {processing.error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg flex items-start gap-3">
                   <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                   </svg>
                   <span className="break-words">{processing.error}</span>
                </div>
              )}

              {/* Display Area */}
              <div className="w-full bg-slate-900/50 rounded-xl overflow-hidden min-h-[400px] flex items-center justify-center relative">
                {processing.isProcessing && (
                  <div className="absolute inset-0 z-30 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center">
                    <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4 shadow-[0_0_15px_rgba(6,182,212,0.5)]"></div>
                    <p className="text-cyan-400 font-mono animate-pulse">正在利用 AI 消除水印...</p>
                  </div>
                )}
                
                {images.processed ? (
                  <div className="w-full space-y-4">
                     <ComparisonSlider 
                       beforeImage={images.original} 
                       afterImage={images.processed} 
                     />
                     <div className="flex justify-center pt-4">
                        <Button 
                          variant="secondary" 
                          onClick={handleDownload}
                          className="w-full md:w-auto"
                          icon={
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                          }
                        >
                          下载无水印图片
                        </Button>
                     </div>
                  </div>
                ) : (
                  <img 
                    src={images.original} 
                    alt="Original" 
                    className="max-h-[500px] max-w-full object-contain"
                  />
                )}
              </div>
              
            </div>
          )}
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          {[
            {
              title: "智能识别",
              desc: "自动检测图片中的文字、Logo和杂物，无需繁琐的手动选区。",
              icon: "M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            },
            {
              title: "无损修复",
              desc: "利用生成式 AI 技术填补被移除区域，保持背景纹理自然连贯。",
              icon: "M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
            },
            {
              title: "隐私安全",
              desc: "所有图片仅用于实时处理，不在服务器永久保存，保障您的数据安全。",
              icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            }
          ].map((feature, idx) => (
            <div key={idx} className="bg-slate-800/20 border border-slate-800 p-6 rounded-xl hover:bg-slate-800/40 hover:border-cyan-900 transition-colors">
              <div className="w-10 h-10 bg-cyan-900/30 rounded-lg flex items-center justify-center mb-4 text-cyan-400">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={feature.icon} />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;