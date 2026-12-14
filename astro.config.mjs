import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
export default defineConfig({
  site: 'https://tateana1978.github.io',
  base: '/sawara-gunshi',
  integrations: [starlight({
    title: '早良郡志 現代語訳',
    description: '大正12年刊『早良郡志』（福岡県早良郡役所編）の現代語訳デジタル版（試作）',
    defaultLocale: 'root',
    locales: { root: { label: '日本語', lang: 'ja' } },
    customCss: ['./src/styles/custom.css'],
    head: [
      { tag: 'script', attrs: { src: '/sawara-gunshi/genpon.js', defer: true } },
      { tag: 'script', attrs: { src: '/sawara-gunshi/toc-toggle.js' } },
      { tag: 'script', attrs: { src: '/sawara-gunshi/reader.js', defer: true } },
    ],
    social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/tateana1978/sawara-gunshi' }],
    sidebar: [
      { label: 'はじめに', link: '/' },
      { label: '前付', items: [{ autogenerate: { directory: 'front' } }] },
      { label: '前編', items: [
        { label: '第一章 総説', items: [{ autogenerate: { directory: 'zenpen/ch01' } }] },
        { label: '第二章 行政（準備中）', link: '/coming-soon/' },
      ]},
      { label: '後編（準備中）', link: '/coming-soon/' },
    ],
    lastUpdated: false,
    pagination: true,
  })],
});
