import { createRoot } from 'react-dom/client';
import '@fontsource/kanit/400.css';
import '@fontsource/kanit/500.css';
import '@fontsource/kanit/700.css';
import '@fontsource/mali/thai-700.css';
import './index.css';
import { ReadyVideos } from './Upload.jsx';

const root = createRoot(document.getElementById('root'));
// The live app only manages finished videos. The video maker is there when the app runs on a computer (npm run dev).
if (import.meta.env.DEV) import('./App.jsx').then(({ default: App }) => root.render(<App />));
else root.render(<main className="app"><ReadyVideos /></main>);

// Covers are upright, except for the wide lessons. Those are shown whole instead of cut to the upright frame.
document.addEventListener('load', ({ target: t }) => { if (t.tagName === 'IMG' && t.naturalWidth > t.naturalHeight && !t.src.includes('ytimg.com')) t.classList.add('wide'); }, true);
