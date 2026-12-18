import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
export default defineConfig({
  site: 'https://tateana1978.github.io',
  base: '/sawara-gunshi',
  integrations: [starlight({
    title: '早良郡志 現代語訳',
    description: '大正12年刊『早良郡志』（福岡県早良郡役所編）の現代語訳デジタル版',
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
      { label: '前編 郡の部', items: [
        { label: '第一章 総説', collapsed: true, items: [{ autogenerate: { directory: 'zenpen/ch01' } }] },
        { label: '第二章 行政', collapsed: true, items: [{ autogenerate: { directory: 'zenpen/ch02' } }] },
        { label: '第三章 交通水利', collapsed: true, items: [{ autogenerate: { directory: 'zenpen/ch03' } }] },
        { label: '第四章 産業', collapsed: true, items: [{ autogenerate: { directory: 'zenpen/ch04' } }] },
        { label: '第五章 教化', collapsed: true, items: [{ autogenerate: { directory: 'zenpen/ch05' } }] },
        { label: '第六章 防衛賑恤', collapsed: true, items: [{ autogenerate: { directory: 'zenpen/ch06' } }] },
        { label: '第七章 社寺史蹟名勝', collapsed: true, items: [{ autogenerate: { directory: 'zenpen/ch07' } }] },
      ]},
      { label: '後編 町村の部', items: [
        { label: '樋井川村', collapsed: true, items: [{ autogenerate: { directory: 'kohen/hiikawa' } }] },
        { label: '原村', collapsed: true, items: [{ autogenerate: { directory: 'kohen/hara' } }] },
        { label: '田隈村', collapsed: true, items: [{ autogenerate: { directory: 'kohen/taguma' } }] },
        { label: '入部村', collapsed: true, items: [{ autogenerate: { directory: 'kohen/irube' } }] },
        { label: '脇山村', collapsed: true, items: [{ autogenerate: { directory: 'kohen/wakiyama' } }] },
        { label: '内野村', collapsed: true, items: [{ autogenerate: { directory: 'kohen/uchino' } }] },
        { label: '金武村', collapsed: true, items: [{ autogenerate: { directory: 'kohen/kanatake' } }] },
        { label: '壱岐村', collapsed: true, items: [{ autogenerate: { directory: 'kohen/iki' } }] },
        { label: '姪浜町', collapsed: true, items: [{ autogenerate: { directory: 'kohen/meinohama' } }] },
        { label: '残島村', collapsed: true, items: [{ autogenerate: { directory: 'kohen/nokonoshima' } }] },
        { label: '西新町', collapsed: true, items: [{ autogenerate: { directory: 'kohen/nishijin' } }] },
      ]},
    ],
    lastUpdated: false,
    pagination: true,
  })],
});
