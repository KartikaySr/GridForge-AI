import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@gridforge/api-client': path.resolve(
        import.meta.dirname,
        'src/contracts/index.ts',
      ),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5174,
    strictPort: true,
    proxy: { '/api': { target: 'http://127.0.0.1:8082', changeOrigin: false } },
  },
  preview: { host: '127.0.0.1', port: 4174 },
});
