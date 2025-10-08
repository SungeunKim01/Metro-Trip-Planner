import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/stations': { target: 'http://localhost:3000' },
      '/sameline': { target: 'http://localhost:3000'},
      '/path': { target: 'http://localhost:3000' },
    },
  },
});