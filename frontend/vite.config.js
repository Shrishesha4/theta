import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const isolationHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'credentialless',
  'Service-Worker-Allowed': '/'
};

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    headers: isolationHeaders,
    proxy: {
      '/api': {
        target: 'http://localhost:5005',
        changeOrigin: true
      }
    }
  },
  preview: {
    headers: isolationHeaders
  }
});
