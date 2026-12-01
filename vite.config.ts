import { defineConfig } from 'vite';
import vinext from 'vinext';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

// Cloudflare Vite plugin v2: RSC/SSR both execute in the Workers runtime.
export default defineConfig({
  plugins: [
    vinext(),
    tailwindcss(),
    cloudflare({ viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] } }),
  ],
});
