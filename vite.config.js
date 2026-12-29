import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  preview: { open: false },
  server: {
    port: 5174,
    open: true,
  },
  build: {
    rollupOptions: {
      input: {
        future: resolve(__dirname, 'pages/workspace.html'),
        'lab': resolve(__dirname, 'pages/lab.html'),
        'recruiter': resolve(__dirname, 'pages/recruiter.html'),
        'case-checker': resolve(__dirname, 'pages/case-checker.html'),
        'case-notes': resolve(__dirname, 'pages/case-notes.html'),
        'case-portfolio': resolve(__dirname, 'pages/case-portfolio.html'),
        main:          resolve(__dirname, 'index.html'),
        about:         resolve(__dirname, 'pages/about.html'),
        skills:        resolve(__dirname, 'pages/skills.html'),
        badges:        resolve(__dirname, 'pages/badges.html'),
        projects:      resolve(__dirname, 'pages/projects.html'),
        activeChecker: resolve(__dirname, 'pages/active-checker.html'),
        notes:         resolve(__dirname, 'pages/notes.html'),
        journey:       resolve(__dirname, 'pages/journey.html'),
        contact:       resolve(__dirname, 'pages/contact.html'),
        notFound:      resolve(__dirname, 'pages/404.html'),
      },
    },
  },
});
