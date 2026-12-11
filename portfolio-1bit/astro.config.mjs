import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import { existsSync } from 'node:fs';
import { siteOrigin } from './src/lib/site-origin.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');
const origin = siteOrigin();

export default defineConfig({
  ...(origin ? { site: origin } : {}),
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  // Behind TLS termination the Node adapter sees HTTP. Each form endpoint
  // validates its Origin against SITE_URL before processing the body.
  security: origin ? {
    checkOrigin: false,
    allowedDomains: [{ hostname: new URL(origin).hostname }],
  } : { checkOrigin: true },
  devToolbar: { enabled: false },
});
