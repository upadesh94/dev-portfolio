import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-three': ['three', '@react-three/fiber', 'three-stdlib', 'camera-controls'],
          'vendor-motion': ['motion', 'lenis'],
          'vendor-gsap': ['gsap'],
          'vendor-matter': ['matter-js'],
        },
      },
    },
  },
});
