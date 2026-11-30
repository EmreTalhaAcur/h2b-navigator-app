import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    sourcemap: true
  },
  server: {
    port: 5173
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.js']
  }
});
