// frontend/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000, // Frontend development server port
    open: true, // Automatically open browser when dev server starts
    proxy: {
      '/api': { // Proxy requests starting with /api to your backend
        target: 'http://localhost:5000', // Your backend URL (ensure your backend is running on this port)
        changeOrigin: true, // Needed for virtual hosted sites
        // ❌ REMOVE THE REWRITE RULE ❌
        // rewrite: (path) => path.replace(/^\/api/, ''), // This was stripping /api prematurely
      },
    },
  },
});
