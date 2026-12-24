import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const googleFont = (
  name: string,
  cssVariable: `--${string}`,
  weight: string,
  fallback: 'serif' | 'sans-serif' | 'monospace',
) => ({
  provider: fontProviders.google(),
  name,
  cssVariable,
  weights: [weight] as [string],
  styles: ['normal'] as ['normal'],
  subsets: ['latin', 'latin-ext'] as [string, string],
  fallbacks: [fallback],
});

export default defineConfig({
  site: 'https://filipmilo.dev',
  compressHTML: true,
  integrations: [sitemap()],
  markdown: { shikiConfig: { theme: 'vesper' } },
  fonts: [
    googleFont('Bricolage Grotesque', '--font-bricolage', '400 700', 'sans-serif'),
    googleFont('Literata', '--font-literata', '400 600', 'serif'),
    googleFont('JetBrains Mono', '--font-jetbrains', '400 600', 'monospace'),
  ],
});
