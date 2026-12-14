/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // three.js alone is ~600 kB; keep it in its own long-cached chunk
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three';
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) return 'react';
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true
  },
  test: {
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.claude/**',
      '**/.git/**'
    ]
  }
});

