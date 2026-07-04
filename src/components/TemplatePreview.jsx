export default function TemplatePreview({ config }) {
  if (!config || !config.hero) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-zinc-900 text-gray-400">
        No template configuration provided.
      </div>
    );
  }

  const { variant, title, subtitle, bgImage, buttonText, badgeText, features = [] } = config.hero;
  const isDark = config.theme.mode === 'dark';

  // Styling helper for buttons
  const buttonStyle = {
    backgroundColor: 'var(--primary-color)',
  };

  // Hex to RGB parser for styling transparent overlays or badge colors
  const hexToRgb = (hex) => {
    if (!hex) return '255, 69, 0';
    const cleanHex = hex.replace('#', '');
    const num = parseInt(cleanHex, 16);
    if (isNaN(num)) return '255, 69, 0';
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `${r}, ${g}, ${b}`;
  };

  const primaryRgb = hexToRgb(config.theme.primaryColor);

  // Variant A: Centered Overlay Layout
  if (variant === 'centered') {
    return (
      <div 
        className="relative h-full w-full flex items-center justify-center bg-cover bg-center transition-all duration-500 animate-fadeIn"
        style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.65), rgba(0,0,0,0.75)), url(${bgImage || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48'})` }}
      >
        <div className="text-center max-w-2xl px-6 py-12 flex flex-col items-center">
          {badgeText && (
            <span 
              className="text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-6 border transition-all duration-300 backdrop-blur-sm"
              style={{ 
                backgroundColor: `rgba(${primaryRgb}, 0.15)`,
                color: 'var(--primary-color)',
                borderColor: `rgba(${primaryRgb}, 0.3)`
              }}
            >
              {badgeText}
            </span>
          )}
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight tracking-tight drop-shadow-sm">
            {title}
          </h1>
          <p className="text-lg text-zinc-200 mb-8 leading-relaxed max-w-xl">
            {subtitle}
          </p>

          {/* Features list */}
          {features && features.length > 0 && (
            <div className="flex flex-wrap justify-center gap-4 mb-8 max-w-xl">
              {features.map((feat, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center gap-2 px-3 py-1 rounded-lg bg-zinc-800/40 text-zinc-300 text-sm border border-zinc-700/30 backdrop-blur-xs"
                >
                  <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          )}

          <button 
            className="px-8 py-4 text-white font-semibold rounded-lg shadow-lg hover:shadow-[0_0_20px_rgba(var(--primary-color),0.4)] transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
            style={buttonStyle}
          >
            {buttonText}
          </button>
        </div>
      </div>
    );
  }

  // Variant B: Split Screen Layout
  if (variant === 'split') {
    return (
      <div className={`h-full w-full flex flex-col md:flex-row ${isDark ? 'bg-zinc-950 text-white' : 'bg-white text-zinc-900'} transition-all duration-500 animate-fadeIn`}>
        <div className="flex-1 flex flex-col justify-center p-8 md:p-16 lg:p-24 overflow-y-auto">
          <div className="max-w-md mx-auto w-full">
            {badgeText && (
              <span 
                className="self-start inline-block text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-6 border transition-all duration-300"
                style={{ 
                  backgroundColor: `rgba(${primaryRgb}, 0.15)`,
                  color: 'var(--primary-color)',
                  borderColor: `rgba(${primaryRgb}, 0.3)`
                }}
              >
                {badgeText}
              </span>
            )}
            <h1 className="text-3xl md:text-5xl font-black mb-6 leading-tight tracking-tight">
              {title}
            </h1>
            <p className={`text-base md:text-lg mb-8 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
              {subtitle}
            </p>

            {/* Features list */}
            {features && features.length > 0 && (
              <ul className="space-y-3 mb-8">
                {features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span 
                      className="w-5 h-5 rounded-full flex items-center justify-center mt-0.5 shrink-0"
                      style={{ backgroundColor: `rgba(${primaryRgb}, 0.2)` }}
                    >
                      <svg className="w-3.5 h-3.5" style={{ color: 'var(--primary-color)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span className={isDark ? 'text-zinc-300' : 'text-zinc-700'}>{feat}</span>
                  </li>
                ))}
              </ul>
            )}

            <button 
              className="px-8 py-3.5 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
              style={buttonStyle}
            >
              {buttonText}
            </button>
          </div>
        </div>
        <div 
          className="flex-1 bg-cover bg-center min-h-[300px] md:min-h-0 relative" 
          style={{ backgroundImage: `url(${bgImage || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48'})` }}
        >
          {/* Glassy overlay gradient for premium feel on mobile transition */}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/20 to-transparent md:hidden" />
        </div>
      </div>
    );
  }

  // Variant C: Minimalist Layout
  if (variant === 'minimal') {
    return (
      <div className={`h-full w-full flex items-center justify-center p-6 md:p-12 ${isDark ? 'bg-zinc-900 text-white' : 'bg-slate-50 text-slate-800'} transition-all duration-500 animate-fadeIn`}>
        <div className={`max-w-3xl w-full p-8 md:p-16 rounded-2xl border transition-all duration-500 shadow-xl ${isDark ? 'bg-zinc-950/50 border-zinc-800/80 shadow-black/40' : 'bg-white border-slate-200 shadow-slate-200/50'}`}>
          <div className="flex flex-col items-center text-center">
            {badgeText && (
              <span 
                className="text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-6 border transition-all duration-300"
                style={{ 
                  backgroundColor: `rgba(${primaryRgb}, 0.1)`,
                  color: 'var(--primary-color)',
                  borderColor: `rgba(${primaryRgb}, 0.2)`
                }}
              >
                {badgeText}
              </span>
            )}
            
            <h1 className="text-3xl md:text-5xl font-extrabold mb-6 leading-tight max-w-xl">
              {title}
            </h1>
            
            <p className={`text-base md:text-lg mb-8 leading-relaxed max-w-2xl ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
              {subtitle}
            </p>

            {/* Split layout preview inside the minimal card */}
            {bgImage && (
              <div className="w-full h-48 md:h-64 rounded-xl overflow-hidden mb-8 border border-zinc-700/20 shadow-md">
                <img src={bgImage} alt={title} className="w-full h-full object-cover object-center" />
              </div>
            )}

            {/* Features list */}
            {features && features.length > 0 && (
              <div className="flex flex-wrap justify-center gap-6 mb-8">
                {features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span 
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--primary-color)' }}
                    />
                    <span className={`text-sm font-medium ${isDark ? 'text-zinc-300' : 'text-slate-600'}`}>{feat}</span>
                  </div>
                ))}
              </div>
            )}

            <button 
              className="px-8 py-3.5 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
              style={buttonStyle}
            >
              {buttonText}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
