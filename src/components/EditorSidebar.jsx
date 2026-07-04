import { useState } from 'react';

// Preset color swatches
const COLOR_PRESETS = [
  { name: 'Fire Orange', hex: '#ff4500' },
  { name: 'Cyber Purple', hex: '#8b5cf6' },
  { name: 'Emerald Mint', hex: '#10b981' },
  { name: 'Ocean Blue', hex: '#0ea5e9' },
  { name: 'Rose Petal', hex: '#ec4899' },
  { name: 'Gold Leaf', hex: '#f59e0b' }
];

// Preset image collections for testing business niches
const IMAGE_PRESETS = [
  {
    niche: '🏋️ Fitness / Gym',
    url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
    title: 'Transform Your Body',
    subtitle: 'Access premium workout gear, certified coaches, and custom meal plans today.',
    badge: 'Elite Fitness'
  },
  {
    niche: '🧁 Bakery / Sweets',
    url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1200&q=80',
    title: 'Fresh Baked Daily',
    subtitle: 'Sourdough loaves, flaky croissants, and delicate pastries handcrafted every morning.',
    badge: 'Artisanal Bakery'
  },
  {
    niche: '☕ Cafe / Coffee',
    url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80',
    title: 'Fuel Your Morning',
    subtitle: 'Crafted single-origin espresso and pour-overs inside a cozy, productive atmosphere.',
    badge: 'Cozy Roastery'
  },
  {
    niche: '🍕 Restaurant',
    url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    title: 'Authentic Kitchen',
    subtitle: 'Woodfired pizzas, housemade pastas, and a curated selection of natural wines.',
    badge: 'Michelin Starred'
  }
];

export default function EditorSidebar({ config, setConfig, onPublish }) {
  const [activeTab, setActiveTab] = useState('design');
  const [newFeature, setNewFeature] = useState('');
  const [supabaseUrl, setSupabaseUrl] = useState(localStorage.getItem('SUPABASE_URL') || '');
  const [supabaseKey, setSupabaseKey] = useState(localStorage.getItem('SUPABASE_ANON_KEY') || '');
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState('');

  // Update theme settings helper
  const updateTheme = (key, value) => {
    setConfig(prev => ({
      ...prev,
      theme: { ...prev.theme, [key]: value }
    }));
  };

  // Update hero configurations helper
  const updateHero = (key, value) => {
    setConfig(prev => ({
      ...prev,
      hero: { ...prev.hero, [key]: value }
    }));
  };

  // Handle preset image and text changes for quick niches
  const applyNichePreset = (preset) => {
    setConfig(prev => ({
      ...prev,
      hero: {
        ...prev.hero,
        bgImage: preset.url,
        title: preset.title,
        subtitle: preset.subtitle,
        badgeText: preset.badge
      }
    }));
  };

  // Image file uploader handling (Local Object URL fallback)
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const localUrl = URL.createObjectURL(file);
      updateHero('bgImage', localUrl);
    }
  };

  // Feature item handlers
  const addFeature = () => {
    if (newFeature.trim()) {
      const currentFeatures = config.hero.features || [];
      updateHero('features', [...currentFeatures, newFeature.trim()]);
      setNewFeature('');
    }
  };

  const removeFeature = (index) => {
    const currentFeatures = config.hero.features || [];
    updateHero('features', currentFeatures.filter((_, idx) => idx !== index));
  };

  // Local Storage / Supabase publishing handler
  const handlePublish = async () => {
    setIsPublishing(true);
    setPublishedUrl('');
    
    // Save Supabase credentials to localStorage for convenience
    if (supabaseUrl) localStorage.setItem('SUPABASE_URL', supabaseUrl);
    if (supabaseKey) localStorage.setItem('SUPABASE_ANON_KEY', supabaseKey);

    try {
      if (onPublish) {
        const id = await onPublish(supabaseUrl, supabaseKey);
        if (id) {
          setPublishedUrl(`${window.location.origin}/preview.html?id=${id}`);
        }
      }
    } catch (err) {
      console.error(err);
      alert('Failed to publish. Check console logs.');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <aside className="w-80 md:w-96 h-full flex flex-col bg-zinc-950 text-zinc-100 border-r border-zinc-800 shadow-2xl z-10 shrink-0">
      {/* Sidebar Header */}
      <div className="p-5 border-b border-zinc-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center font-bold text-white shadow-md shadow-orange-900/30">
          O
        </div>
        <div>
          <h2 className="font-bold tracking-tight text-white leading-tight">Omni-Web Customizer</h2>
          <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-500">Live Editor Suite</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-900 bg-zinc-950/60 text-xs font-bold text-zinc-400">
        <button 
          onClick={() => setActiveTab('design')}
          className={`flex-1 py-3 text-center transition-all cursor-pointer ${activeTab === 'design' ? 'text-white border-b-2 border-orange-500 bg-zinc-900/40' : 'hover:text-zinc-200'}`}
        >
          Layout & Theme
        </button>
        <button 
          onClick={() => setActiveTab('content')}
          className={`flex-1 py-3 text-center transition-all cursor-pointer ${activeTab === 'content' ? 'text-white border-b-2 border-orange-500 bg-zinc-900/40' : 'hover:text-zinc-200'}`}
        >
          Content
        </button>
        <button 
          onClick={() => setActiveTab('publish')}
          className={`flex-1 py-3 text-center transition-all cursor-pointer ${activeTab === 'publish' ? 'text-white border-b-2 border-orange-500 bg-zinc-900/40' : 'hover:text-zinc-200'}`}
        >
          Publish
        </button>
      </div>

      {/* Scrollable Form Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* DESIGN TAB */}
        {activeTab === 'design' && (
          <div className="space-y-5 animate-fadeIn">
            {/* Layout selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Layout Style</label>
              <div className="grid grid-cols-3 gap-2">
                {['centered', 'split', 'minimal'].map((v) => (
                  <button
                    key={v}
                    onClick={() => updateHero('variant', v)}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border capitalize transition-all cursor-pointer ${config.hero.variant === v ? 'border-orange-500 bg-orange-950/30 text-white' : 'border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-700'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Mode selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Theme Mode</label>
              <div className="grid grid-cols-2 gap-2">
                {['light', 'dark'].map((m) => (
                  <button
                    key={m}
                    onClick={() => updateTheme('mode', m)}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border capitalize transition-all cursor-pointer ${config.theme.mode === m ? 'border-orange-500 bg-orange-950/30 text-white' : 'border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-700'}`}
                  >
                    {m} Mode
                  </button>
                ))}
              </div>
            </div>

            {/* Color Swatcher */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Primary Accent</label>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-zinc-500">{config.theme.primaryColor}</span>
                  <input 
                    type="color" 
                    value={config.theme.primaryColor}
                    onChange={(e) => updateTheme('primaryColor', e.target.value)}
                    className="w-6 h-6 rounded-md border-0 cursor-pointer bg-transparent"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color.hex}
                    onClick={() => updateTheme('primaryColor', color.hex)}
                    className={`flex items-center gap-1.5 p-1.5 rounded-lg border text-[11px] font-medium transition-all cursor-pointer ${config.theme.primaryColor === color.hex ? 'border-zinc-300 bg-zinc-800 text-white' : 'border-zinc-900 bg-zinc-900/30 text-zinc-400 hover:border-zinc-800'}`}
                  >
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color.hex }} />
                    <span className="truncate">{color.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Demo Presets */}
            <div className="space-y-3 pt-4 border-t border-zinc-900">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">Niche Presets</label>
              <div className="grid grid-cols-2 gap-2">
                {IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.niche}
                    onClick={() => applyNichePreset(preset)}
                    className="p-3 text-left rounded-xl border border-zinc-800 bg-zinc-900/40 text-xs font-medium hover:border-zinc-700 hover:bg-zinc-900 transition-all cursor-pointer"
                  >
                    <span className="block font-bold mb-1">{preset.niche}</span>
                    <span className="text-[10px] text-zinc-500 line-clamp-1">{preset.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CONTENT TAB */}
        {activeTab === 'content' && (
          <div className="space-y-5 animate-fadeIn">
            {/* Badge Text */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Badge Tagline</label>
              <input 
                type="text"
                value={config.hero.badgeText}
                onChange={(e) => updateHero('badgeText', e.target.value)}
                placeholder="e.g. New Launch"
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-orange-500 transition-all"
              />
            </div>

            {/* Hero Title */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Hero Title</label>
              <textarea 
                rows={2}
                value={config.hero.title}
                onChange={(e) => updateHero('title', e.target.value)}
                placeholder="Heading Content"
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-orange-500 transition-all resize-none"
              />
            </div>

            {/* Hero Subtitle */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Subtitle Content</label>
              <textarea 
                rows={4}
                value={config.hero.subtitle}
                onChange={(e) => updateHero('subtitle', e.target.value)}
                placeholder="Write description detail..."
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-orange-500 transition-all resize-none leading-relaxed"
              />
            </div>

            {/* Button Text */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">CTA Button Label</label>
              <input 
                type="text"
                value={config.hero.buttonText}
                onChange={(e) => updateHero('buttonText', e.target.value)}
                placeholder="Get Started"
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-white focus:outline-none focus:border-orange-500 transition-all"
              />
            </div>

            {/* Feature Bullets Editor */}
            <div className="space-y-2 pt-4 border-t border-zinc-900">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">Features / Bullets</label>
              <div className="space-y-2">
                {(config.hero.features || []).map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-zinc-900/60 p-2 rounded-lg border border-zinc-800/80">
                    <span className="text-[11px] text-zinc-300 truncate flex-1">{feat}</span>
                    <button 
                      onClick={() => removeFeature(idx)}
                      className="text-zinc-500 hover:text-red-400 p-0.5 cursor-pointer"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
                
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    placeholder="Add key feature..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-orange-500"
                    onKeyDown={(e) => e.key === 'Enter' && addFeature()}
                  />
                  <button 
                    onClick={addFeature}
                    className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-xs font-bold text-white transition-all cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Custom Image Handling */}
            <div className="space-y-3 pt-4 border-t border-zinc-900">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">Image Configuration</label>
              
              <div className="space-y-1.5">
                <span className="text-[10px] text-zinc-500">Image Web Address (URL)</span>
                <input 
                  type="text"
                  value={config.hero.bgImage}
                  onChange={(e) => updateHero('bgImage', e.target.value)}
                  placeholder="Image URL link"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-orange-500 transition-all font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] text-zinc-500">Or Upload Local Image</span>
                <input 
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="w-full text-xs text-zinc-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* PUBLISH TAB */}
        {activeTab === 'publish' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800/80 text-xs leading-relaxed text-zinc-400 space-y-2">
              <h3 className="font-bold text-zinc-200">Supabase Cloud Database</h3>
              <p>
                Optionally insert your Supabase credentials to push configurations to the remote `websites` Postgres table. 
              </p>
              <p>
                If left empty, we fall back to **Local Storage emulation**, which generates your active preview instantly on the client side!
              </p>
            </div>

            {/* Supabase URL */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Supabase URL</label>
              <input 
                type="text"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://your-project.supabase.co"
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-orange-500 transition-all font-mono"
              />
            </div>

            {/* Supabase Key */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Supabase Anon Key</label>
              <input 
                type="password"
                value={supabaseKey}
                onChange={(e) => setSupabaseKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-orange-500 transition-all font-mono"
              />
            </div>

            {/* Publish Action Button */}
            <button
              onClick={handlePublish}
              disabled={isPublishing}
              className="w-full py-3 rounded-lg bg-orange-600 hover:bg-orange-700 text-xs font-bold text-white transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPublishing ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Publishing Website...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 10.742l3.268-3.267m0 0l3.267 3.267M11.952 7.475v12.247m-6.8-6.124h13.6" />
                  </svg>
                  <span>Publish & Generate Link</span>
                </>
              )}
            </button>

            {/* Success URL block */}
            {publishedUrl && (
              <div className="p-3 bg-emerald-950/20 border border-emerald-800/40 rounded-xl space-y-2 animate-fadeIn">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">🎉 Link Generated!</span>
                <input 
                  type="text" 
                  readOnly 
                  value={publishedUrl}
                  onClick={(e) => e.target.select()}
                  className="w-full bg-zinc-900 border border-zinc-800 text-[11px] p-2 rounded text-zinc-300 font-mono focus:outline-none"
                />
                <a 
                  href={publishedUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-block text-[11px] font-bold text-orange-400 hover:text-orange-300 hover:underline"
                >
                  Open Preview Page &rarr;
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-zinc-900 bg-zinc-950/80 text-[10px] text-zinc-500 flex items-center justify-between font-medium">
        <span>v1.0.0 (MVP)</span>
        <span>Made with pure Javascript</span>
      </div>
    </aside>
  );
}
