import { defineConfig } from 'vite';

// Relative base so the built app (and its service worker) works from any folder or host.
export default defineConfig({ base: './' });
