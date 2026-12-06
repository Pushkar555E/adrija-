import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5174,
    open: true,
  },
  build: {
    rollupOptions: {
      input: {
        main:     resolve(__dirname, 'index.html'),
        about:    resolve(__dirname, 'pages/about.html'),
        skills:   resolve(__dirname, 'pages/skills.html'),
        badges:   resolve(__dirname, 'pages/badges.html'),
        projects: resolve(__dirname, 'pages/projects.html'),
        journey:  resolve(__dirname, 'pages/journey.html'),
        contact:  resolve(__dirname, 'pages/contact.html'),
        notFound: resolve(__dirname, 'pages/404.html'),
      },
    },
  },
});
