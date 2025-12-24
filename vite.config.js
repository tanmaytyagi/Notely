import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

// Copy background/content as-is so they stay simple, non-bundled scripts.
const copyStaticScripts = () => ({
  name: 'copy-static-scripts',
  closeBundle() {
    const files = ['background.js', 'content.js'];
    for (const file of files) {
      const srcPath = path.resolve(__dirname, 'src', file);
      const outPath = path.resolve(__dirname, 'dist', file);
      fs.copyFileSync(srcPath, outPath);
    }
  },
});

export default defineConfig({
  plugins: [react(), copyStaticScripts()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: path.resolve(__dirname, 'popup.html'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
  },
});

