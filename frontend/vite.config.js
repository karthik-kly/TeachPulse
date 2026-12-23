import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // strictPort: the backend's CORS_ORIGINS must match the origin exactly.
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.js', env: { VITE_API_BASE_URL: 'http://api.test' } },
});
