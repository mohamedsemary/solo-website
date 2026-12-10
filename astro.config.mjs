// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

// SITE_URL: full origin, e.g. https://username.github.io or https://solo-agency.sa
// BASE_PATH: "/" for a custom domain or user site, "/solo-website" for a project page
const site = env.SITE_URL || 'https://solo-agency.example';
const base = env.BASE_PATH || '/';

const supabaseHost = env.PUBLIC_SUPABASE_URL ? new URL(env.PUBLIC_SUPABASE_URL).hostname : undefined;

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  output: 'static',
  i18n: {
    defaultLocale: 'ar',
    locales: ['ar', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  image: {
    domains: supabaseHost ? [supabaseHost] : [],
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'ar',
        locales: { ar: 'ar-SA', en: 'en' },
      },
      filter: (page) => !page.includes('/404'),
    }),
  ],
});
