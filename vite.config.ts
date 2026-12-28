import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const ALLOWED_OLLAMA_PATHS = new Set(['/api/ollama/api/tags', '/api/ollama/api/chat']);

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'ollama-security-guard',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && req.url.startsWith('/api/ollama')) {
            const pathOnly = req.url.split('?')[0];
            if (!ALLOWED_OLLAMA_PATHS.has(pathOnly)) {
              res.statusCode = 403;
              res.end('Forbidden');
              return;
            }
          }
          next();
        });
      },
    },
  ],
  server: {
    host: '127.0.0.1',
    port: 5175,
    strictPort: true,
    allowedHosts: true,
    proxy: {
      '/api/ollama': {
        target: 'http://127.0.0.1:11434',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ollama/, ''),
      },
    },
  },
});
