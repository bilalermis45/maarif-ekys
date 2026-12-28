import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1800,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/lucide-react')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/@supabase')) {
            return 'vendor-supabase';
          }
          if (id.includes('/data/mev_')) {
            return 'bank-mevzuat';
          }
          if (id.includes('/data/m1_') || id.includes('/data/m2_') || id.includes('/data/m3_') || id.includes('/data/m4_') || id.includes('/data/m5_') || id.includes('/data/m6_')) {
            return 'bank-tymm';
          }
          if (id.includes('/data/eb_')) {
            return 'bank-eb';
          }
          if (id.includes('/data/gk_')) {
            return 'bank-gk';
          }
          if (id.includes('/data/ink_')) {
            return 'bank-ink';
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    watch: {
      ignored: [
        '**/pdf kaynaklar/**',
        '**/kaynaklar/**',
        '**/knowledge_base/**',
      ],
    },
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
