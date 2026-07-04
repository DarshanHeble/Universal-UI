import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import TemplatePreview from './TemplatePreview';

export default function PreviewPage() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;

    const resolveConfig = async () => {
      // Defer execution to avoid synchronous state updates inside the effect body
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (!active) return;

      const urlParams = new URLSearchParams(window.location.search);
      const siteId = urlParams.get('id');

      if (!siteId) {
        setErrorMsg('No website identifier (ID) specified in URL search parameters.');
        setLoading(false);
        return;
      }

      // Local Storage Mock Persistence Fallback
      if (siteId.startsWith('local-')) {
        try {
          const saved = localStorage.getItem(`omni-web-${siteId}`);
          if (saved) {
            const data = JSON.parse(saved);
            setConfig(data);
            // Set dynamic primary color for standalone page
            document.documentElement.style.setProperty('--primary-color', data.theme.primaryColor);
          } else {
            setErrorMsg(`Local configuration for ID "${siteId}" not found.`);
          }
        } catch (err) {
          console.error(err);
          setErrorMsg('Error loading local mock database record.');
        }
        setLoading(false);
        return;
      }

      // Supabase Live Persistence
      const supabaseUrl = localStorage.getItem('SUPABASE_URL');
      const supabaseKey = localStorage.getItem('SUPABASE_ANON_KEY');

      if (!supabaseUrl || !supabaseKey) {
        setErrorMsg('Supabase credentials not configured. Please use local ID mode or input credentials in the editor tab.');
        setLoading(false);
        return;
      }

      try {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const { data, error } = await supabase
          .from('websites')
          .select('config')
          .eq('id', siteId)
          .single();

        if (!active) return;

        if (error) {
          setErrorMsg(`Supabase Error: ${error.message}`);
        } else if (data && data.config) {
          setConfig(data.config);
          
          // Set dynamic primary color for standalone page
          document.documentElement.style.setProperty('--primary-color', data.config.theme.primaryColor);
        } else {
          setErrorMsg('Website configuration details returned empty.');
        }
      } catch (err) {
        if (active) {
          console.error(err);
          setErrorMsg(`Network Connection Failed: ${err ? err.message || JSON.stringify(err) : 'Unknown error'}`);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    resolveConfig();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-white p-6">
        <div className="flex items-center gap-3">
          <svg className="animate-spin h-6 w-6 text-orange-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="text-zinc-300 font-medium">Resolving Template Stream...</span>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-white p-8">
        <div className="max-w-md w-full text-center space-y-4 bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-xl">
          <div className="w-12 h-12 rounded-full bg-red-950/40 border border-red-800/40 flex items-center justify-center mx-auto text-red-500">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-white">Preview Resolution Failed</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">{errorMsg}</p>
          <button 
            onClick={() => window.close()} 
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-200 rounded-lg transition-all"
          >
            Close Tab
          </button>
        </div>
      </div>
    );
  }

  return <TemplatePreview config={config} />;
}
