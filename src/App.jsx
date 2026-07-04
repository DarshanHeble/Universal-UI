import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import EditorSidebar from './components/EditorSidebar';
import TemplatePreview from './components/TemplatePreview';
import PreviewPage from './components/PreviewPage';
import { defaultSettings } from './defaultSettings';

export default function App() {
  const [config, setConfig] = useState(defaultSettings);
  const [viewportMode, setViewportMode] = useState('desktop'); // options: 'desktop' | 'tablet' | 'mobile'

  // Dynamic router logic
  const isPreview = window.location.pathname.includes('/preview.html') || window.location.pathname.includes('/preview');

  const primaryColor = config?.theme?.primaryColor;
  const mode = config?.theme?.mode;

  // Inject CSS Variables globally across the DOM context at runtime
  useEffect(() => {
    if (!primaryColor || !mode) return;
    const root = document.documentElement;
    root.style.setProperty('--primary-color', primaryColor);
    
    // Add primary color RGB for transparency styling
    const hexToRgb = (hex) => {
      const cleanHex = hex.replace('#', '');
      const num = parseInt(cleanHex, 16);
      if (isNaN(num)) return '255, 69, 0';
      const r = (num >> 16) & 255;
      const g = (num >> 8) & 255;
      const b = num & 255;
      return `${r}, ${g}, ${b}`;
    };
    root.style.setProperty('--primary-color-rgb', hexToRgb(primaryColor));

    if (mode === 'dark') {
      root.classList.add('dark');
      root.style.backgroundColor = '#09090b';
    } else {
      root.classList.remove('dark');
      root.style.backgroundColor = '#ffffff';
    }
  }, [primaryColor, mode]);

  // Handle publishing configuration to Supabase / Local Storage
  const handlePublish = async (supabaseUrl, supabaseKey) => {
    // If Supabase coordinates are provided, publish to table "websites"
    if (supabaseUrl && supabaseKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const siteId = crypto.randomUUID();

        const { error } = await supabase
          .from('websites')
          .upsert([{ id: siteId, config }]);

        if (error) {
          throw new Error(error.message);
        }
        return siteId;
      } catch (err) {
        console.error('Supabase upload transaction aborted:', err);
        throw err;
      }
    } else {
      // Local Storage mock database transaction fallback
      const localId = `local-${Math.random().toString(36).substring(2, 9)}`;
      localStorage.setItem(`omni-web-${localId}`, JSON.stringify(config));
      // Give a tiny artificial delay to make publishing animation feel realistic
      await new Promise(resolve => setTimeout(resolve, 800));
      return localId;
    }
  };

  // If URL resolves to standalone preview, bypass editing panel entirely
  if (isPreview) {
    return <PreviewPage />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-900 text-zinc-100 font-sans">
      {/* Client-Side Layout Editor Sidebar */}
      <EditorSidebar config={config} setConfig={setConfig} onPublish={handlePublish} />

      {/* Editor Main Canvas */}
      <div className="flex-1 h-full flex flex-col bg-zinc-950">
        
        {/* Workspace Canvas Toolbar */}
        <header className="h-14 border-b border-zinc-800 bg-zinc-900/40 px-6 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Live Viewport Canvas</span>
          </div>

          {/* Viewport Frame Size Selector */}
          <div className="flex items-center bg-zinc-800/80 p-0.5 rounded-lg border border-zinc-700/30 text-xs">
            <button 
              onClick={() => setViewportMode('desktop')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all cursor-pointer ${viewportMode === 'desktop' ? 'bg-orange-600 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="hidden sm:inline">Desktop</span>
            </button>
            <button 
              onClick={() => setViewportMode('tablet')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all cursor-pointer ${viewportMode === 'tablet' ? 'bg-orange-600 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <span className="hidden sm:inline">Tablet</span>
            </button>
            <button 
              onClick={() => setViewportMode('mobile')}
              className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-all cursor-pointer ${viewportMode === 'mobile' ? 'bg-orange-600 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>

          <div className="w-16" /> {/* spacer for balance */}
        </header>

        {/* Viewport Render Area */}
        <div className="flex-1 w-full bg-zinc-900/60 overflow-auto p-4 md:p-8 flex items-center justify-center">
          {viewportMode === 'desktop' && (
            <div className="w-full h-full rounded-xl overflow-hidden shadow-2xl border border-zinc-800/80 bg-zinc-950 transition-all duration-300">
              <TemplatePreview config={config} />
            </div>
          )}

          {viewportMode === 'tablet' && (
            <div 
              className="w-[768px] h-[1024px] max-h-full max-w-full rounded-3xl border-[12px] border-zinc-800 shadow-2xl overflow-hidden bg-zinc-950 transition-all duration-300 relative"
              style={{ contentVisibility: 'auto' }}
            >
              {/* Tablet Camera notch Mock */}
              <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-zinc-900 z-50 border border-zinc-800/50" />
              <div className="w-full h-full overflow-y-auto">
                <TemplatePreview config={config} />
              </div>
            </div>
          )}

          {viewportMode === 'mobile' && (
            <div 
              className="w-[375px] h-[780px] max-h-full max-w-full rounded-[40px] border-[14px] border-zinc-800 shadow-2xl overflow-hidden bg-zinc-950 transition-all duration-300 relative"
              style={{ contentVisibility: 'auto' }}
            >
              {/* Dynamic Speaker Notch Mock */}
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5 rounded-full bg-zinc-900 z-50 border border-zinc-800/50 flex items-center justify-end px-4">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-800/70 border border-zinc-700/30" />
              </div>
              <div className="w-full h-full overflow-y-auto pt-4 pb-2">
                <TemplatePreview config={config} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
