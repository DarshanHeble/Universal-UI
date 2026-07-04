# Omni-Web Customizer (MVP Specification)
### Ultra-Fast, Low-Overhead Multi-Purpose Live Template Engine
**Written entirely in pure JavaScript**

A highly scalable, general-purpose web template builder designed to instantly generate custom landing pages across any business niche (e.g., Gyms, Bakeries, Restaurants, Cafes) using a single, centralized layout engine. This project explicitly bypasses heavy server architecture, backend routing models, SEO rendering pipelines, and strict type compilation rules to deliver a live customization engine in record time.

---

## 🏗️ 1. Architecture Overview

The system operates as a lightweight **Single Page Application (SPA)** that pairs a client-side layout editor sidebar with a deterministic template preview container. Instead of compiling unique code structures or creating specific files for different business types, variations are driven entirely by dynamic state object injections.

```
+-------------------------------------------------------------+
|  [⚙️ WORKSPACE EDITOR]       |  [🖥️ LIVE PREVIEW TEMPLATE]    |
|                             |                             |
|  Select Layout Variant:     |  +-----------------------+  |
|  [ Split Screen         v ] |  |    FRESH BAKED DAILY   |  |
|                             |  |                       |  |
|  Heading Content:           |  |     [ Image Space ]   |  |
|  [ Fresh Baked Daily      ] |  +-----------------------+  |
|                             |                             |
|  Primary Color Hex:         |  [🧁 Features]            |
|  [ #FFB6C1        (Color) ] |  - 100% Organic Flours    |
+-----------------------------+-----------------------------+
```

### Core Architecture Pipeline
1. **Mutation:** The user modifies text inputs, selects colors from a swatching tool, or selects files inside the Workspace Editor panel.
2. **State Injection:** Modifications directly alter a single unified schema config object in React state, triggering real-time visual updates inside the template viewport container.
3. **Asset Handling:** Local images uploaded via the dashboard bypass transient local media streams and are pushed straight to cloud object storage. The backend handles media persistence and drops a permanent string URL into the site data payload.
4. **Persistence:** The final configuration object is sent as a pure JSON block to a single database document mapping directly to a unique identifier string (`id`).
5. **Dynamic Resolution:** Accessing a path like `domain.com/preview.html?id=xyz` runs a fast client-side hook that fetches the single matching record by ID and mounts the styled components instantly.

---

## ⚡ 2. The "Speedrun" Tech Stack

The architecture focuses strictly on rapid iteration, low code complexity, and straightforward deployment patterns:

* **Frontend Framework:** `Vite` + `React` (Pure JavaScript). Eliminates TypeScript compile bottlenecks, custom type models, and server-side frame handling overhead for rapid prototype building.
* **Styling Engine:** `Tailwind CSS`. Allows layout modules to bind styling conditions natively to reactive string keys using arbitrary properties like `bg-[var(--primary-color)]`.
* **Backend & Data Layer:** `Supabase`. Removes the need to write an express API server layer by providing direct database access out of the client folder using an open-source JS SDK.
    * **Database:** A single PostgreSQL table named `websites` containing an `id` string (UUID) and a flexible, indexing-free `JSONB` column named `config` to house structural variables.
    * **Storage Buckets:** Built-in public asset bucket to store image files and convert them immediately into permanent string URLs.
* **Hosting Platform:** `Vercel` or `Netlify`. Continuous deployment linked directly to the main GitHub repository for zero-config build triggers.

---

## 📋 3. Standard Data Contract Schema

The complete appearance, structure, and text content of the website are represented by a single flat configuration file. Modifying or expanding template capabilities simply means adding a fallback attribute key to this blueprint:

```javascript
// defaultSettings.js
export const defaultSettings = {
  theme: {
    primaryColor: '#ff4500', // Dynamic Hex binding
    mode: 'dark'            // Options: 'light' | 'dark'
  },
  hero: {
    variant: 'centered',   // Options: 'centered' | 'split' | 'minimal'
    title: 'Transform Your Body',
    subtitle: 'Join the ultimate fitness experience today.',
    bgImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48',
    buttonText: 'Get Started Today',
    badgeText: 'New Launch' // Optional metadata token
  }
};
```

---

## 🛠️ 4. Execution Implementation Code

### A. Core Entry Workflow (`App.jsx`)

Coordinates the app into a side-by-side workspace split, binding layout controls and reactive previews to a central state layer.

```jsx
import { useState, useEffect } from 'react';
import EditorSidebar from './components/EditorSidebar';
import TemplatePreview from './components/TemplatePreview';
import { defaultSettings } from './defaultSettings';

export default function App() {
  const [config, setConfig] = useState(defaultSettings);

  // Inject CSS Variables globally across the DOM context at runtime
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', config.theme.primaryColor);
    
    if (config.theme.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [config.theme]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50 text-gray-900">
      <EditorSidebar config={config} setConfig={setConfig} />
      <main className="flex-1 h-full overflow-y-auto bg-zinc-900">
        <TemplatePreview config={config} />
      </main>
    </div>
  );
}
```

### B. The Conditional Layout Parser (`TemplatePreview.jsx`)

Evaluates the database-backed configuration keys and displays the matching pre-coded component interface structure on the fly.

```jsx
export default function TemplatePreview({ config }) {
  const { variant, title, subtitle, bgImage, buttonText, badgeText } = config.hero;

  // Variant A: Centered Overlay Layout
  if (variant === 'centered') {
    return (
      <div 
        className="h-full w-full flex items-center justify-center bg-cover bg-center transition-all duration-300"
        style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${bgImage})` }}
      >
        <div className="text-center max-w-xl px-6">
          <h1 className="text-5xl font-black text-white mb-4">{title}</h1>
          <p className="text-gray-200 mb-6">{subtitle}</p>
          <button className="px-6 py-3 text-white font-medium rounded bg-[var(--primary-color)] transition-transform hover:scale-105">
            {buttonText}
          </button>
        </div>
      </div>
    );
  }

  // Variant B: Split Screen Layout
  if (variant === 'split') {
    return (
      <div className="h-full w-full flex flex-col md:flex-row bg-white text-zinc-900 animate-fadeIn">
        <div className="flex-1 flex flex-col justify-center p-12 max-w-xl">
          {badgeText && (
            <span className="self-start text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-full mb-4 text-white bg-[var(--primary-color)]">
              {badgeText}
            </span>
          )}
          <h1 className="text-4xl font-extrabold mb-4">{title}</h1>
          <p className="text-gray-600 mb-6">{subtitle}</p>
          <button className="self-start px-6 py-3 text-white font-medium rounded bg-[var(--primary-color)]">
            {buttonText}
          </button>
        </div>
        <div className="flex-1 bg-cover bg-center hidden md:block" style={{ backgroundImage: `url(${bgImage})` }} />
      </div>
    );
  }

  return null;
}
```

### C. Pure JS Client-Side Router Page (`PreviewPage.jsx`)

Deploys on a separate endpoint (e.g., `/preview.html`). It reads the specific site URL search token directly from the window parameters, requests the data map from Supabase, and runs the view cleanly without the sidebar.

```jsx
import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import TemplatePreview from './components/TemplatePreview';

const supabase = createClient('YOUR_SUPABASE_URL', 'YOUR_SUPABASE_ANON_KEY');

export default function PreviewPage() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const siteId = urlParams.get('id');

    if (siteId) {
      supabase
        .from('websites')
        .select('config')
        .eq('id', siteId)
        .single()
        .then(({ data, error }) => {
          if (data) {
            setConfig(data.config);
            
            // Set dynamic primary color for standalone page
            document.documentElement.style.setProperty('--primary-color', data.config.theme.primaryColor);
          }
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) return <div className="p-8 text-white">Loading template config...</div>;
  if (!config) return <div className="p-8 text-white">Website configuration not found.</div>;

  return <TemplatePreview config={config} />;
}
```

---

## 🚀 5. Roadmap Blueprint

1. **Phase 1 (Base Engine Build):** Spin up the structural scaffolding using Vite (`npm create vite@latest -- --template react`). Setup Tailwind layers and link your global CSS file to look up `--primary-color`.
2. **Phase 2 (Workspace Mapping):** Assemble the sidebar workspace input boxes (textareas, selectors, color inputs) and tie them down directly to a centralized React configuration hook.
3. **Phase 3 (Cloud Storage Integration):** Create a standard Supabase target bucket. Configure file drop event hooks to pass inputs directly to the storage client API, returning a persistent public asset web address.
4. **Phase 4 (Dynamic Persistence Routing):** Set up an upsert database sequence map. Wire up the workspace layout to redirect users over to your clean client parameters path once the row transaction finishes (`/preview.html?id=ID_STRING`).
