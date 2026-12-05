import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: fileURLToPath(new URL('../../assets/starter', import.meta.url)),
  plugins: [react()],
  resolve: { alias: { '@topic': fileURLToPath(new URL('./topic', import.meta.url)), '@core': fileURLToPath(new URL('../../assets/starter/src', import.meta.url)) } },
  server: { host: '127.0.0.1', fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
  build: { outDir: fileURLToPath(new URL('../../dist/software-architecture', import.meta.url)), emptyOutDir: true },
});
