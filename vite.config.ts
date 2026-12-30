import { defineConfig } from 'vite';

// Relative base: the same build works on GitHub Pages, Netlify or a local folder.
export default defineConfig({ base: './', build: { target: 'es2022' } });
