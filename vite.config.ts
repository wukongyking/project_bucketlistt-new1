import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  const isWidget = mode === 'widget';

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': 'http://127.0.0.1:3000',
      },
    },
    define: isWidget
      ? {
          'process.env.NODE_ENV': JSON.stringify('production'),
        }
      : undefined,
    build: isWidget
      ? {
          outDir: 'dist-widget',
          lib: {
            entry: resolve(__dirname, 'src/web-component.tsx'),
            name: 'BucketlisttExplore3D',
            fileName: () => 'explore-3d.iife.js',
            formats: ['iife'],
          },
          cssCodeSplit: false,
        }
      : {
          outDir: 'dist',
        },
  };
});
