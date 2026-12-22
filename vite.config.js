import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { synthesize } from './api/tts.js';

// Serves /api/tts during development. Vercel serves the same code in production.
function devTts(key) {
  return {
    name: 'dev-tts',
    configureServer(server) {
      server.middlewares.use('/api/tts', async (req, res) => {
        let out;
        try {
          const chunks = [];
          for await (const c of req) chunks.push(c);
          out = await synthesize(JSON.parse(Buffer.concat(chunks).toString() || '{}'), key);
        } catch (e) {
          out = { status: 502, body: { error: `Could not reach the voice service: ${e.message}` } };
        }
        res.statusCode = out.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(out.body));
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), devTts(loadEnv(mode, process.cwd(), '').GOOGLE_TTS_API_KEY)],
}));
