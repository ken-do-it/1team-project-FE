import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://www.genbox.kro.kr',
        changeOrigin: true,
        secure: true,
      },
      '/video-api': {
        target: 'https://shorts-artlion.duckdns.org',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/video-api/, ''),
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
  },
});
