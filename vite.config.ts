import { defineConfig } from 'vite';

export default defineConfig({
    base: '/antigravity-1945/',
    server: {
        host: true
    },
    build: {
        outDir: 'dist',
        assetsDir: 'assets'
    }
});
